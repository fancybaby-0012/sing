const API_BASE = process.env.NEXT_PUBLIC_API_URL || ""
const API_PREFIX = "/api/v1"

function getToken(): string | null {
  try {
    return localStorage.getItem("auth_token")
  } catch {
    return null
  }
}

async function parseApiResponse(res: Response) {
  try {
    return await res.json()
  } catch {
    throw new Error("服务返回格式异常")
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${API_PREFIX}${path}`, {
    ...options,
    headers,
  })

  const body = await parseApiResponse(res)
  if (body.code !== 0) {
    throw new Error(body.detail || "请求失败")
  }
  return body.data
}

// ========== Auth ==========

export async function apiLogin(email: string, password: string) {
  const res = await fetch(`${API_BASE}${API_PREFIX}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  const body = await parseApiResponse(res)
  if (body.code !== 0) throw new Error(body.detail || "登录失败")
  const token = body.data.token.access_token
  localStorage.setItem("auth_token", token)
  return body.data.user
}

export async function apiRegister(email: string, password: string) {
  const res = await fetch(`${API_BASE}${API_PREFIX}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  const body = await parseApiResponse(res)
  if (body.code !== 0) throw new Error(body.detail || "注册失败")
  const token = body.data.token.access_token
  localStorage.setItem("auth_token", token)
  return body.data.user
}

// ========== User ==========

export async function apiGetUser() {
  return apiRequest("/users/me")
}

export async function apiUpdateUser(data: { nickname?: string; avatar_url?: string }) {
  return apiRequest("/users/me", {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function apiSaveQuestionnaire(answers: Record<string, string | string[]>) {
  return apiRequest("/users/me/questionnaire", {
    method: "POST",
    body: JSON.stringify({ answers }),
  })
}

export async function apiSaveVocalRange(lowest: string, highest: string) {
  return apiRequest("/users/me/vocal-range", {
    method: "POST",
    body: JSON.stringify({ lowest_note: lowest, highest_note: highest }),
  })
}

export async function apiGetLevelProgress() {
  return apiRequest("/users/me/level-progress")
}

export async function apiResetProgress() {
  return apiRequest("/users/me/progress", { method: "DELETE" })
}

// ========== Quiz Sessions ==========

export interface QuizSessionQuestion {
  question_id: number
  question_data: Record<string, unknown>
  difficulty: string
  is_from_wrong_book: boolean
}

export interface QuizSession {
  session_id: number
  questions: QuizSessionQuestion[]
}

export interface SubmitAnswerResult {
  is_correct: boolean
  correct_answer: string
  feedback: string
  hearts_remaining: number
  combo_count: number
}

export async function apiCreateSession(moduleType: string): Promise<QuizSession> {
  return apiRequest<QuizSession>("/quiz-sessions", {
    method: "POST",
    body: JSON.stringify({ module_type: moduleType }),
  })
}

export async function apiGetSession(sessionId: number) {
  return apiRequest<QuizSession>(`/quiz-sessions/${sessionId}`)
}

export async function apiSubmitAnswer(sessionId: number, questionId: number, answer: string): Promise<SubmitAnswerResult> {
  return apiRequest<SubmitAnswerResult>(`/quiz-sessions/${sessionId}/answers`, {
    method: "POST",
    body: JSON.stringify({ question_id: questionId, answer }),
  })
}

export async function apiCompleteSession(sessionId: number) {
  return apiRequest(`/quiz-sessions/${sessionId}/complete`, {
    method: "POST",
  })
}

// ========== Songs ==========

export async function apiListSongs(params?: { difficulty?: string; page?: number; limit?: number }) {
  const query = new URLSearchParams()
  if (params?.difficulty) query.set("difficulty", params.difficulty)
  if (params?.page) query.set("page", String(params.page))
  if (params?.limit) query.set("limit", String(params.limit))
  const qs = query.toString()
  return apiRequest(`/songs${qs ? `?${qs}` : ""}`)
}

// ========== Singing Records ==========

export async function apiUploadRecording(songId: number, audioBlob: Blob) {
  const token = getToken()
  const formData = new FormData()
  formData.append("song_id", String(songId))
  formData.append("audio_file", audioBlob, "recording.wav")

  const res = await fetch(`${API_BASE}${API_PREFIX}/singing-records`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })
  const body = await parseApiResponse(res)
  if (body.code !== 0) throw new Error(body.detail || "上传失败")
  return body.data
}

export interface SingleNotePitchAnalysis {
  target_midi: number
  detected_midi: number
  deviation_cents: number
  signed_deviation_cents: number
  accuracy_level: "ACCURATE" | "SLIGHTLY_OFF" | "OFF"
  score: number
  direction: "low" | "accurate" | "high"
  confidence: number
  voiced_frame_count: number
}

export async function apiAnalyzeSingleNote(targetMidi: number, audioBlob: Blob): Promise<SingleNotePitchAnalysis> {
  const token = getToken()
  const formData = new FormData()
  const extension = audioBlob.type.includes("webm") ? "webm" : audioBlob.type.includes("ogg") ? "ogg" : "wav"
  formData.append("target_midi", String(targetMidi))
  formData.append("audio_file", audioBlob, `single-note.${extension}`)

  const res = await fetch(`${API_BASE}${API_PREFIX}/pitch/analyze-single-note`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })
  const body = await parseApiResponse(res)
  if (body.code !== 0) throw new Error(body.detail || "音高识别失败")
  return body.data
}

// ========== AI Chat ==========

export async function apiChat(message: string, history: { role: string; content: string }[] = []) {
  const token = getToken()
  const res = await fetch(`${API_BASE}${API_PREFIX}/ai-chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      message,
      conversation_history: history,
    }),
  })
  const body = await parseApiResponse(res)
  if (body.code !== 0) throw new Error(body.detail || "AI 服务不可用")
  return body.data.response as string
}
