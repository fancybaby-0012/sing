# Local Change Log

This file records local Codex-assisted changes made after cloning the GitHub repository.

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
