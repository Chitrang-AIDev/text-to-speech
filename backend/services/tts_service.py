import re
import time
import uuid
from pathlib import Path
import edge_tts

SUPPORTED_LANGUAGES = {
    "en-US": {
        "name": "English (US)",
        "voices": [
            {"id": "en-US-JennyNeural", "name": "Jenny (Female)", "gender": "Female"},
            {"id": "en-US-GuyNeural", "name": "Guy (Male)", "gender": "Male"},
            {"id": "en-US-AvaMultilingualNeural", "name": "Ava (Multilingual Female)", "gender": "Female"},
        ],
    },
    "en-GB": {
        "name": "English (UK)",
        "voices": [
            {"id": "en-GB-SoniaNeural", "name": "Sonia (Female)", "gender": "Female"},
            {"id": "en-GB-AlfieNeural", "name": "Alfie (Male)", "gender": "Male"},
        ],
    },
    "hi-IN": {
        "name": "Hindi",
        "voices": [
            {"id": "hi-IN-SwaraNeural", "name": "Swara (Female)", "gender": "Female"},
            {"id": "hi-IN-MadhurNeural", "name": "Madhur (Male)", "gender": "Male"},
        ],
    },
    "gu-IN": {
        "name": "Gujarati",
        "voices": [
            {"id": "gu-IN-DhwaniNeural", "name": "Dhwani (Female)", "gender": "Female"},
            {"id": "gu-IN-NiranjanNeural", "name": "Niranjan (Male)", "gender": "Male"},
        ],
    },
    "mr-IN": {
        "name": "Marathi",
        "voices": [
            {"id": "mr-IN-AarohiNeural", "name": "Aarohi (Female)", "gender": "Female"},
            {"id": "mr-IN-ManoharNeural", "name": "Manohar (Male)", "gender": "Male"},
        ],
    },
    "bn-IN": {
        "name": "Bengali",
        "voices": [
            {"id": "bn-IN-TanishaaNeural", "name": "Tanishaa (Female)", "gender": "Female"},
            {"id": "bn-IN-BashkarNeural", "name": "Bashkar (Male)", "gender": "Male"},
        ],
    },
    "ta-IN": {
        "name": "Tamil",
        "voices": [
            {"id": "ta-IN-PallaviNeural", "name": "Pallavi (Female)", "gender": "Female"},
            {"id": "ta-IN-ValluvarNeural", "name": "Valluvar (Male)", "gender": "Male"},
        ],
    },
    "te-IN": {
        "name": "Telugu",
        "voices": [
            {"id": "te-IN-ShrutiNeural", "name": "Shruti (Female)", "gender": "Female"},
            {"id": "te-IN-MohanNeural", "name": "Mohan (Male)", "gender": "Male"},
        ],
    },
    "kn-IN": {
        "name": "Kannada",
        "voices": [
            {"id": "kn-IN-SapnaNeural", "name": "Sapna (Female)", "gender": "Female"},
            {"id": "kn-IN-GaganNeural", "name": "Gagan (Male)", "gender": "Male"},
        ],
    },
    "ml-IN": {
        "name": "Malayalam",
        "voices": [
            {"id": "ml-IN-SobhanaNeural", "name": "Sobhana (Female)", "gender": "Female"},
            {"id": "ml-IN-MidhunNeural", "name": "Midhun (Male)", "gender": "Male"},
        ],
    },
    "es-ES": {
        "name": "Spanish",
        "voices": [
            {"id": "es-ES-ElviraNeural", "name": "Elvira (Female)", "gender": "Female"},
            {"id": "es-ES-AlvaroNeural", "name": "Alvaro (Male)", "gender": "Male"},
        ],
    },
    "fr-FR": {
        "name": "French",
        "voices": [
            {"id": "fr-FR-DeniseNeural", "name": "Denise (Female)", "gender": "Female"},
            {"id": "fr-FR-HenriNeural", "name": "Henri (Male)", "gender": "Male"},
        ],
    },
    "de-DE": {
        "name": "German",
        "voices": [
            {"id": "de-DE-KatjaNeural", "name": "Katja (Female)", "gender": "Female"},
            {"id": "de-DE-ConradNeural", "name": "Conrad (Male)", "gender": "Male"},
        ],
    },
    "it-IT": {
        "name": "Italian",
        "voices": [
            {"id": "it-IT-ElsaNeural", "name": "Elsa (Female)", "gender": "Female"},
            {"id": "it-IT-DiegoNeural", "name": "Diego (Male)", "gender": "Male"},
        ],
    },
    "pt-BR": {
        "name": "Portuguese",
        "voices": [
            {"id": "pt-BR-FranciscaNeural", "name": "Francisca (Female)", "gender": "Female"},
            {"id": "pt-BR-AntonioNeural", "name": "Antonio (Male)", "gender": "Male"},
        ],
    },
    "nl-NL": {
        "name": "Dutch",
        "voices": [
            {"id": "nl-NL-ColetteNeural", "name": "Colette (Female)", "gender": "Female"},
            {"id": "nl-NL-FennaNeural", "name": "Fenna (Female - Alt)", "gender": "Female"},
        ],
    },
    "ja-JP": {
        "name": "Japanese",
        "voices": [
            {"id": "ja-JP-NanamiNeural", "name": "Nanami (Female)", "gender": "Female"},
            {"id": "ja-JP-KeitaNeural", "name": "Keita (Male)", "gender": "Male"},
        ],
    },
    "ko-KR": {
        "name": "Korean",
        "voices": [
            {"id": "ko-KR-SunHiNeural", "name": "SunHi (Female)", "gender": "Female"},
            {"id": "ko-KR-InJoonNeural", "name": "InJoon (Male)", "gender": "Male"},
        ],
    },
    "zh-CN": {
        "name": "Chinese (Mandarin)",
        "voices": [
            {"id": "zh-CN-XiaoxiaoNeural", "name": "Xiaoxiao (Female)", "gender": "Female"},
            {"id": "zh-CN-YunxiNeural", "name": "Yunxi (Male)", "gender": "Male"},
        ],
    },
}

RATE_PATTERN = re.compile(r"^[+-]\d{1,2}%$")
PITCH_PATTERN = re.compile(r"^[+-]\d{1,2}Hz$")


def get_voice_metadata(language: str, voice_id: str) -> dict | None:
    lang_entry = SUPPORTED_LANGUAGES.get(language)
    if not lang_entry:
        return None
    for voice in lang_entry["voices"]:
        if voice["id"] == voice_id:
            return {"language_name": lang_entry["name"], "voice_name": voice["name"]}
    return None


def is_valid_audio_tuning(rate: str, pitch: str) -> bool:
    return bool(RATE_PATTERN.match(rate) and PITCH_PATTERN.match(pitch))


def cleanup_expired_audio(output_dir: Path, protected_urls: set[str], max_age_seconds: int = 86400) -> None:
    if not output_dir.exists():
        return
    now = time.time()
    for mp3_file in output_dir.glob("*.mp3"):
        rel_url = f"/audio/{mp3_file.name}"
        if rel_url in protected_urls:
            continue
        if now - mp3_file.stat().st_mtime > max_age_seconds:
            mp3_file.unlink(missing_ok=True)


async def generate_speech_file(
    text: str, voice: str, output_dir: Path, rate: str = "+0%", pitch: str = "+0Hz"
) -> str:
    output_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}.mp3"
    file_path = output_dir / filename

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
    await communicate.save(str(file_path))
    return filename
