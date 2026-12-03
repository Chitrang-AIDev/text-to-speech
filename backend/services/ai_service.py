import json
import os
import re
import urllib.request

VALID_MODES = {"grammar", "summarize", "conversational"}


def _local_enhance(text: str, mode: str) -> str:
    cleaned = " ".join(text.strip().split())
    if mode == "grammar":
        # Capitalize sentence starts, fix standalone 'i', and ensure terminal punctuation
        cleaned = re.sub(r"\bi\b", "I", cleaned)
        sentences = re.split(r"([.!?]\s+)", cleaned)
        rebuilt = "".join(
            part[0].upper() + part[1:] if part and i % 2 == 0 else part
            for i, part in enumerate(sentences)
        )
        if rebuilt and rebuilt[-1] not in ".!?":
            rebuilt += "."
        return rebuilt

    if mode == "summarize":
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+", cleaned) if s.strip()]
        if len(sentences) <= 2:
            return cleaned
        return " ".join(sentences[:2])

    # conversational mode
    intro = "Here is a quick overview: " if len(cleaned) > 120 else ""
    conversational = cleaned.replace(";", ",").replace(" - ", ", ")
    if conversational and conversational[-1] not in ".!?":
        conversational += "."
    return f"{intro}{conversational}"


def enhance_text(text: str, mode: str, max_chars: int) -> tuple[str, str]:
    if mode not in VALID_MODES:
        raise ValueError("Invalid enhancement mode. Choose grammar, summarize, or conversational.")

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if api_key:
        prompts = {
            "grammar": "Fix grammar, spelling, and punctuation while keeping the original meaning. Return only the corrected text:\n\n",
            "summarize": "Summarize this text concisely into 2-3 clear spoken sentences. Return only the summary:\n\n",
            "conversational": "Rewrite this text so it sounds natural, warm, and engaging when read aloud by a voice assistant. Return only the rewritten text:\n\n",
        }
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
            body = json.dumps(
                {"contents": [{"parts": [{"text": prompts[mode] + text}]}]}
            ).encode("utf-8")
            req = urllib.request.Request(
                url, data=body, headers={"Content-Type": "application/json"}, method="POST"
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                ai_out = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                return ai_out[:max_chars], "gemini-cloud"
        except Exception:
            pass

    return _local_enhance(text, mode)[:max_chars], "built-in"
