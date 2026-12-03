from pydantic import BaseModel, Field


class TTSRequest(BaseModel):
    text: str = Field(..., description="Written text to convert into speech")
    language: str = Field(..., description="Language code such as en-US or hi-IN")
    voice: str = Field(..., description="Voice ID belonging to the selected language")
    rate: str = Field(default="+0%", description="Speaking rate adjustment, e.g. -25%, +0%, +25%")
    pitch: str = Field(default="+0Hz", description="Pitch adjustment, e.g. -10Hz, +0Hz, +10Hz")


class TTSResponse(BaseModel):
    success: bool
    id: int
    audio_url: str
