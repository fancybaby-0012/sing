import os
import tempfile

from fastapi import APIRouter, Depends, File, Form, UploadFile
from result_response import ApiResponse, ApiResponseModel, create_param_format_error, create_validation_error

from depends.auth import get_current_user
from models import UserModel
from schemas.api.pitch_schema import AnalyzeSingleNoteResponseDataSchema
from services.pitch_analysis_service import PitchAnalysisService


router = APIRouter(prefix="/pitch", tags=["pitch"])

ALLOWED_EXTENSIONS = {".wav", ".webm", ".ogg", ".m4a", ".mp3"}
MAX_AUDIO_BYTES = 10 * 1024 * 1024


@router.post("/analyze-single-note")
async def analyze_single_note(
    target_midi: int = Form(..., description="Expected MIDI note, e.g. 60"),
    audio_file: UploadFile = File(..., description="Short singing recording"),
    current_user: UserModel = Depends(get_current_user),
) -> ApiResponseModel[AnalyzeSingleNoteResponseDataSchema]:
    original_filename = audio_file.filename or "recording.wav"
    _, extension = os.path.splitext(original_filename)
    extension = extension.lower()
    if extension not in ALLOWED_EXTENSIONS:
        return ApiResponse.error(create_param_format_error("audio_file", "wav, webm, ogg, m4a, or mp3"))

    content = await audio_file.read()
    if len(content) == 0:
        return ApiResponse.error(create_validation_error("Audio file is empty", "audio_file"))
    if len(content) > MAX_AUDIO_BYTES:
        return ApiResponse.error(create_validation_error("Audio file exceeds 10MB", "audio_file"))

    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=extension) as temp_file:
            temp_file.write(content)
            temp_path = temp_file.name

        result = await PitchAnalysisService.analyze_single_note(
            file_path=temp_path,
            target_midi=target_midi,
        )
        if not result.is_success:
            return ApiResponse.error(result.error)

        response_data = AnalyzeSingleNoteResponseDataSchema(**result.data)
        return ApiResponse.success(data=response_data, detail="Single note analyzed")
    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)
