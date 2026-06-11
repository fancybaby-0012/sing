from typing import Optional, List, Dict, Any
import os

from all_enums import MessageRoleEnum
from result_response import Result, create_service_unavailable_error, create_internal_error
import httpx
import uuid

from schemas.api.ai_chat_schema import ConversationHistoryItemSchema

class AiChatService:
    """AI chat service for interacting with DeepSeek's chat completions API."""
    AI_API_ENDPOINT = "/chat/completions"
    AI_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-v4-flash")
    @staticmethod
    async def send_message_to_ai(
        ai_client: httpx.AsyncClient,
        system_prompt: str,
        user_message: str,
        conversation_history: Optional[List[ConversationHistoryItemSchema]] = None
    ) -> Result[Dict[str, Any]]:
        """
        Send message to DeepSeek and get response.
        Constructs messages array with system prompt, conversation history, and user message.
        Calls an OpenAI-compatible chat completions API.
        Extracts response content from AI API response.
        Returns dict with keys:
        - response (str): AI generated response
        - conversation_id (Optional[str]): UUID v4 format or None
        """
        try:
            messages = []
            messages.append({
                "role": "system",
                "content": system_prompt
            })
            if conversation_history:
                for history_item in conversation_history:
                    role_value = "user" if history_item.role == MessageRoleEnum.USER else "assistant"
                    messages.append({
                        "role": role_value,
                        "content": history_item.content
                    })
            messages.append({
                "role": "user",
                "content": user_message
            })
            api_key = os.getenv("DEEPSEEK_API_KEY")
            if not api_key:
                return Result.from_error(
                    create_internal_error("DEEPSEEK_API_KEY is not configured")
                )
            request_body = {
                "model": AiChatService.AI_MODEL,
                "messages": messages,
                "temperature": 0.7,
                "stream": False,
            }
            response = await ai_client.post(
                AiChatService.AI_API_ENDPOINT,
                json=request_body,
                timeout=60.0
            )
            if response.status_code != 200:
                error_detail = response.text[:500]
                return Result.from_error(
                    create_service_unavailable_error(f"DeepSeek AI service ({response.status_code}: {error_detail})")
                )
            response_data = response.json()
            if not response_data.get("choices") or len(response_data["choices"]) == 0:
                return Result.from_error(
                    create_internal_error("Invalid AI API response structure")
                )
            ai_response_content = response_data["choices"][0].get("message", {}).get("content", "")
            if not ai_response_content:
                return Result.from_error(
                    create_internal_error("Empty AI response content")
                )
            conversation_id = str(uuid.uuid4())
            result_dict = {
                "response": ai_response_content,
                "conversation_id": conversation_id
            }
            return Result.success(result_dict)
        except httpx.TimeoutException:
            return Result.from_error(
                create_service_unavailable_error("AI service (timeout)")
            )
        except httpx.RequestError as e:
            return Result.from_error(
                create_service_unavailable_error(f"AI service (network error: {str(e)})")
            )
        except Exception as e:
            return Result.from_error(
                create_internal_error(f"AI chat error: {str(e)}")
            )
