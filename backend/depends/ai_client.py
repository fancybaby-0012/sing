from typing import AsyncGenerator
import os

import httpx

AI_API_BASE_URL = os.getenv("DEEPSEEK_API_BASE", "https://api.deepseek.com")
AI_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
AI_SYSTEM_PROMPT = (
    "你是 SingSingSing 的 AI 音乐导师，专门帮助觉得自己五音不全、音准不稳的学员学习唱歌。"
    "回答时要温暖、具体、简洁，优先给出可执行的练习建议。"
    "如果用户的问题和音准、音域、节奏、乐理、练声或歌曲练习有关，请结合初学者视角解释。"
    "不要假装已经看到了用户未提供的数据；需要数据时直接说明还需要什么。"
)


async def get_ai_client() -> AsyncGenerator[httpx.AsyncClient, None]:
    """Provide configured async HTTP client for AI API calls."""
    async with httpx.AsyncClient(
        base_url=AI_API_BASE_URL,
        headers={
            "Authorization": f"Bearer {AI_API_KEY}",
            "Content-Type": "application/json",
        },
        timeout=60.0,
    ) as client:
        yield client
