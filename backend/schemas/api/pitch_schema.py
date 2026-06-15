from all_enums import AccuracyLevelEnum
from pydantic import BaseModel, ConfigDict, Field


class AnalyzeSingleNoteResponseDataSchema(BaseModel):
    """Single-note pitch analysis result for tutorial follow-singing."""

    model_config = ConfigDict(arbitrary_types_allowed=True)

    target_midi: int = Field(..., description="Expected MIDI note")
    detected_midi: float = Field(..., description="Detected sung MIDI note")
    deviation_cents: float = Field(..., description="Absolute deviation from target in cents")
    signed_deviation_cents: float = Field(..., description="Signed deviation from target in cents")
    accuracy_level: AccuracyLevelEnum = Field(..., description="Pitch accuracy bucket")
    score: int = Field(..., description="Pitch score from 0 to 100")
    direction: str = Field(..., description="low, accurate, or high")
    confidence: float = Field(..., description="Mean pYIN voiced probability for stable frames")
    voiced_frame_count: int = Field(..., description="Number of stable voiced frames used")
