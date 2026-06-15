import math
import os

from all_enums import AccuracyLevelEnum
import librosa
import numpy as np
from result_response import Result, create_internal_error, create_validation_error


class PitchAnalysisService:
    """Short singing pitch analysis helpers for tutorial follow-singing."""

    MIN_VOICED_FRAMES = 5
    VOICED_PROBABILITY_THRESHOLD = 0.6

    @staticmethod
    async def analyze_single_note(file_path: str, target_midi: int) -> Result[dict]:
        try:
            if not os.path.exists(file_path):
                return Result.from_error(create_validation_error(f"Audio file not found: {file_path}"))
            if not (21 <= target_midi <= 108):
                return Result.from_error(create_validation_error("target_midi must be between 21 and 108", "target_midi"))

            try:
                y, sr = librosa.load(file_path, sr=22050, mono=True)
            except Exception as e:
                return Result.from_error(create_internal_error(f"Failed to load audio: {str(e)}"))

            if y.size == 0:
                return Result.from_error(create_validation_error("Audio file is empty"))

            y, _ = librosa.effects.trim(y, top_db=35)
            if y.size < int(sr * 0.15):
                return Result.from_error(create_validation_error("Recording is too short for pitch analysis"))

            rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=256)[0]
            if float(np.max(rms)) < 0.005:
                return Result.from_error(create_validation_error("Recording is too quiet for pitch analysis"))

            try:
                f0, voiced_flag, voiced_probs = librosa.pyin(
                    y,
                    fmin=librosa.note_to_hz("C2"),
                    fmax=librosa.note_to_hz("C7"),
                    sr=sr,
                    frame_length=2048,
                    hop_length=256,
                )
            except Exception as e:
                return Result.from_error(create_internal_error(f"Failed to extract pitch: {str(e)}"))

            valid_mask = (
                voiced_flag
                & np.isfinite(f0)
                & (voiced_probs >= PitchAnalysisService.VOICED_PROBABILITY_THRESHOLD)
            )
            valid_f0 = f0[valid_mask]
            valid_probs = voiced_probs[valid_mask]

            if len(valid_f0) < PitchAnalysisService.MIN_VOICED_FRAMES:
                return Result.from_error(create_validation_error("No stable sung pitch was detected"))

            stable_f0, stable_probs = PitchAnalysisService._middle_voiced_region(valid_f0, valid_probs)
            detected_midi = float(librosa.hz_to_midi(np.median(stable_f0)))
            detected_midi = PitchAnalysisService._correct_octave_near_target(detected_midi, target_midi)

            signed_cents = float((detected_midi - target_midi) * 100.0)
            deviation_cents = abs(signed_cents)
            score = PitchAnalysisService._score_from_deviation(deviation_cents)
            accuracy_level = PitchAnalysisService._accuracy_level(deviation_cents)
            direction = PitchAnalysisService._direction(signed_cents)

            return Result.success({
                "target_midi": target_midi,
                "detected_midi": detected_midi,
                "deviation_cents": deviation_cents,
                "signed_deviation_cents": signed_cents,
                "accuracy_level": accuracy_level,
                "score": score,
                "direction": direction,
                "confidence": float(np.mean(stable_probs)),
                "voiced_frame_count": int(len(stable_f0)),
            })
        except Exception as e:
            return Result.from_error(create_internal_error(f"Pitch analysis failed: {str(e)}"))

    @staticmethod
    def _middle_voiced_region(valid_f0: np.ndarray, valid_probs: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        if len(valid_f0) < 10:
            return valid_f0, valid_probs
        start = math.floor(len(valid_f0) * 0.15)
        end = math.ceil(len(valid_f0) * 0.85)
        return valid_f0[start:end], valid_probs[start:end]

    @staticmethod
    def _correct_octave_near_target(detected_midi: float, target_midi: int) -> float:
        candidates = [detected_midi + shift for shift in (-24, -12, 0, 12, 24)]
        return min(candidates, key=lambda midi: abs(midi - target_midi))

    @staticmethod
    def _accuracy_level(deviation_cents: float) -> AccuracyLevelEnum:
        if deviation_cents < 50:
            return AccuracyLevelEnum.ACCURATE
        if deviation_cents < 100:
            return AccuracyLevelEnum.SLIGHTLY_OFF
        return AccuracyLevelEnum.OFF

    @staticmethod
    def _score_from_deviation(deviation_cents: float) -> int:
        if deviation_cents <= 50:
            return int(round(100 - deviation_cents * 0.4))
        if deviation_cents <= 150:
            return int(round(80 - (deviation_cents - 50) * 0.6))
        return max(0, int(round(20 - (deviation_cents - 150) * 0.2)))

    @staticmethod
    def _direction(signed_cents: float) -> str:
        if signed_cents > 35:
            return "high"
        if signed_cents < -35:
            return "low"
        return "accurate"
