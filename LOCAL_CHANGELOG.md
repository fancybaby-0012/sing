# Local Change Log

This file records local Codex-assisted changes made after cloning the GitHub repository.

## 2026-06-15 - tutorial-single-note-pitch-analysis

- Created local branch `codex/pitch-detection-repair` for pitch-detection repair work.
- Added an isolated backend `POST /api/v1/pitch/analyze-single-note` endpoint for tutorial follow-singing.
- Implemented single-note analysis with `librosa.pyin`, voiced-frame confidence filtering, stable-region median pitch, octave-near-target correction, cents deviation, score, and low/accurate/high direction.
- Replaced the tutorial follow-singing random pitch feedback with real microphone recording upload and backend scoring.
- Converted browser `MediaRecorder` output to mono WAV before upload so backend analysis does not depend on WebM decoding support.
- Left AI singing and existing `/singing-records` behavior unchanged.

## 2026-06-09 - local-runtime-consolidation

- Kept `Sing-sing-sing-github` as the single project directory.
- Synced the more complete local backend into `Sing-sing-sing-github/backend`, including rhythm routes, services, scripts, and static audio assets.
- Switched local backend default database to SQLite for development.
- Added SQLite-compatible integer primary keys while preserving PostgreSQL `BigInteger` behavior.
- Started backend from `Sing-sing-sing-github/backend` on `127.0.0.1:8000`.
- Imported 660 question-bank records into `backend/app.db`.
- Started frontend from `Sing-sing-sing-github/frontend` on `127.0.0.1:3000`.
- Deleted the duplicate `Sing-sing-sing-main` directory after verifying frontend and backend health.

## 2026-06-09 - onboarding-vocal-range-result-arrow

- Added a fixed top-right next arrow to the onboarding vocal-range result screen.
- The arrow uses the existing completion handler, so it saves the detected range and advances through the existing onboarding flow.

## 2026-06-09 - onboarding-vocal-range-pause-finish-flow

- Updated `PitchMeter` tracking mode so pressing pause no longer collapses the controls back to a single microphone button.
- After pausing, users now stay in the vocal-range test control state and can either continue testing or complete the test.
- Completion still uses the existing `onComplete(lowest, highest)` callback and does not change backend or global app state logic.

## 2026-06-11 - deepseek-ai-mentor-api

- Switched the backend AI chat integration from the Creo4U proxy to DeepSeek's OpenAI-compatible chat completions API.
- Added `DEEPSEEK_API_KEY`, `DEEPSEEK_API_BASE`, and `DEEPSEEK_MODEL` environment-based configuration support.
- Replaced the frontend AI mentor's local simulated responses with real `/api/v1/ai-chat` calls.
- Added AI mentor loading and connection-error states so API configuration problems are visible in the product instead of silently falling back to demo behavior.
- Cleaned the shared frontend API client error handling while keeping the existing exported API functions unchanged.

## 2026-06-11 - demo-user-quick-login

- Added a fixed local demo login: username `1` and password `1`.
- The demo login maps to `demo-1@singsingsing.local`, creating that user automatically if needed.
- Kept protected APIs, including the AI mentor, behind authenticated requests.
- Updated the onboarding login screen to accept username/email and show the local test account hint.
- Removed frontend local-login fallback so protected features only unlock after receiving a real backend token.

## 2026-06-11 - product-aware-ai-mentor-prompt

- Rewrote the AI mentor system prompt as a SingSingSing product mentor prompt.
- Added product capability grounding for onboarding, vocal range testing, pitch training, rhythm training, theory learning, and AI singing.
- Added routing rules so questions about vocal range, pitch, rhythm, and theory are answered with product-internal next steps first.
- Added guardrails against recommending external apps by default, overstating unfinished AI singing capability, or pretending to know user data that has not been injected yet.

## 2026-06-11 - honest-product-ai-mentor-prompt

- Revised the AI mentor prompt to prioritize honesty about missing user data before product guidance.
- Kept product-first guidance, but added instructions to provide concrete practice or feature-use steps when useful.
- Added explicit vocal-range guidance requiring users to provide the displayed lowest/highest notes before the AI analyzes suitable ranges or song directions.
- Clarified that external tools should only be suggested when the product cannot solve the request or the user explicitly asks for them.

## 2026-06-11 - ai-mentor-product-map-prompt

- Added a PRD-grounded product map to the AI mentor system prompt.
- Documented the five bottom navigation tabs: Tutorial, Theory, AI Mentor, AI Singing, and Profile.
- Added the exact vocal-range test paths for first-time onboarding and later retesting from the Profile vocal-range card.
- Added guardrails against inventing uncertain navigation such as "home or practice area" when the product path is known.
- Reiterated current MVP limits: questionnaire, vocal-range, and practice data are not yet automatically injected into AI mentor conversations.
