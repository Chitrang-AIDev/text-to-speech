import os
import time
from collections import defaultdict
from pathlib import Path
from fastapi import APIRouter, HTTPException, Request
from database import get_connection
from schemas.tts_schema import TTSRequest, TTSResponse
from services.tts_service import (
    SUPPORTED_LANGUAGES,
    cleanup_expired_audio,
    generate_speech_file,
    get_voice_metadata,
    is_valid_audio_tuning,
)

router = APIRouter(prefix="/api", tags=["Text-to-Speech"])

MAX_TEXT_LENGTH = int(os.getenv("MAX_TEXT_LENGTH", "500"))
AUDIO_DIR = Path(__file__).resolve().parent.parent / "generated_audio"

RATE_LIMIT_MAX = 15
RATE_LIMIT_WINDOW = 60
_request_log: dict[str, list[float]] = defaultdict(list)


def check_rate_limit(client_ip: str) -> None:
    now = time.time()
    recent = [ts for ts in _request_log[client_ip] if now - ts < RATE_LIMIT_WINDOW]
    if len(recent) >= RATE_LIMIT_MAX:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait a minute before generating more audio.",
        )
    recent.append(now)
    _request_log[client_ip] = recent


@router.get("/health")
async def health_check():
    return {"status": "ok"}


@router.get("/voices")
async def get_voices():
    return {"languages": SUPPORTED_LANGUAGES}


@router.post("/tts", response_model=TTSResponse)
async def create_speech(payload: TTSRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    cleaned_text = payload.text.strip()
    if not cleaned_text:
        raise HTTPException(status_code=400, detail="Text must not be empty.")

    if len(cleaned_text) > MAX_TEXT_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Text exceeds the maximum limit of {MAX_TEXT_LENGTH} characters.",
        )

    if payload.language not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail="Unsupported language selected.")

    meta = get_voice_metadata(payload.language, payload.voice)
    if not meta:
        raise HTTPException(
            status_code=400,
            detail="Selected voice does not belong to the chosen language.",
        )

    if not is_valid_audio_tuning(payload.rate, payload.pitch):
        raise HTTPException(
            status_code=400,
            detail="Invalid speaking rate or pitch format.",
        )

    try:
        filename = await generate_speech_file(
            cleaned_text, payload.voice, AUDIO_DIR, payload.rate, payload.pitch
        )
        audio_url = f"/audio/{filename}"

        with get_connection() as conn:
            cursor = conn.execute(
                """
                INSERT INTO speech_history
                (text, language, language_name, voice, voice_name, rate, pitch, audio_url)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    cleaned_text,
                    payload.language,
                    meta["language_name"],
                    payload.voice,
                    meta["voice_name"],
                    payload.rate,
                    payload.pitch,
                    audio_url,
                ),
            )
            record_id = cursor.lastrowid
            fav_rows = conn.execute(
                "SELECT audio_url FROM speech_history WHERE is_favorite = 1"
            ).fetchall()
            conn.commit()

        protected = {row["audio_url"] for row in fav_rows}
        cleanup_expired_audio(AUDIO_DIR, protected)

        return TTSResponse(success=True, id=record_id, audio_url=audio_url)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Text-to-Speech service failed: {str(exc)}",
        ) from exc


@router.get("/history")
async def list_history(favorites_only: bool = False):
    query = "SELECT * FROM speech_history"
    if favorites_only:
        query += " WHERE is_favorite = 1"
    query += " ORDER BY id DESC LIMIT 50"

    with get_connection() as conn:
        rows = conn.execute(query).fetchall()
    return {"items": [dict(row) for row in rows]}


@router.patch("/history/{item_id}/favorite")
async def toggle_favorite(item_id: int):
    with get_connection() as conn:
        row = conn.execute(
            "SELECT id, is_favorite FROM speech_history WHERE id = ?", (item_id,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="History record not found.")

        new_val = 0 if row["is_favorite"] else 1
        conn.execute(
            "UPDATE speech_history SET is_favorite = ? WHERE id = ?", (new_val, item_id)
        )
        conn.commit()
    return {"id": item_id, "is_favorite": bool(new_val)}


@router.delete("/history/{item_id}")
async def delete_history_item(item_id: int):
    with get_connection() as conn:
        row = conn.execute(
            "SELECT audio_url FROM speech_history WHERE id = ?", (item_id,)
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="History record not found.")

        conn.execute("DELETE FROM speech_history WHERE id = ?", (item_id,))
        conn.commit()

    filename = Path(row["audio_url"]).name
    (AUDIO_DIR / filename).unlink(missing_ok=True)
    return {"deleted": True, "id": item_id}
