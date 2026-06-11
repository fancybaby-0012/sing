"use client"

import { useEffect, useRef, useState } from "react"
import { Loader2, MessageCircle, Mic, MicOff, Send, Sparkles } from "lucide-react"
import { apiChat } from "@/lib/api"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

function AIPet({ isListening, isSpeaking }: { isListening: boolean; isSpeaking: boolean }) {
  return (
    <div className="relative inline-flex">
      <div
        className={cn(
          "absolute inset-0 rounded-full blur-lg transition-all duration-500",
          isListening ? "bg-primary/40 scale-110" : "bg-primary/20 scale-100"
        )}
      />

      <div
        className={cn(
          "relative w-16 h-16 rounded-full bg-gradient-to-br from-primary to-primary/60",
          "flex items-center justify-center",
          "shadow-lg shadow-primary/30"
        )}
      >
        <div className="relative w-full h-full flex items-center justify-center scale-[0.4] origin-center">
          <div className="absolute top-1/3 flex gap-6">
            <div
              className={cn(
                "w-4 h-4 bg-card rounded-full transition-all duration-300",
                isSpeaking && "animate-pulse"
              )}
            >
              <div className="w-2 h-2 bg-foreground rounded-full mt-1 ml-1" />
            </div>
            <div
              className={cn(
                "w-4 h-4 bg-card rounded-full transition-all duration-300",
                isSpeaking && "animate-pulse"
              )}
            >
              <div className="w-2 h-2 bg-foreground rounded-full mt-1 ml-1" />
            </div>
          </div>

          <div
            className={cn(
              "absolute top-1/2 mt-2 w-8 h-3 bg-card rounded-full transition-all",
              isSpeaking && "h-5 rounded-lg animate-pulse"
            )}
          />

          <div className="absolute top-1/2 -translate-y-1 flex gap-14">
            <div className="w-5 h-3 bg-[#E8B4D4]/50 rounded-full" />
            <div className="w-5 h-3 bg-[#E8B4D4]/50 rounded-full" />
          </div>
        </div>
      </div>

      {(isListening || isSpeaking) && (
        <>
          <Sparkles className="absolute -top-1 -right-1 w-4 h-4 text-[var(--star-gold)] animate-pulse" />
          <Sparkles
            className="absolute -bottom-0.5 -left-2 w-3 h-3 text-accent animate-pulse"
            style={{ animationDelay: "0.5s" }}
          />
        </>
      )}
    </div>
  )
}

const SUGGESTIONS = [
  { icon: "🎵", text: "我唱歌总是跑调怎么办？" },
  { icon: "🎤", text: "如何找到自己的音域？" },
  { icon: "📘", text: "什么是音准？" },
  { icon: "🎼", text: "教我认识五线谱" },
]

const createMessage = (role: Message["role"], content: string): Message => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
  role,
  content,
  timestamp: new Date(),
})

export function AIMentorTab() {
  const [messages, setMessages] = useState<Message[]>([
    createMessage(
      "assistant",
      "你好，我是你的 AI 音乐导师。你可以直接输入问题，我会结合唱歌、音准、音域和练习方法给你建议。"
    ),
  ])
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [inputText, setInputText] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const pressTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isSpeaking])

  const handleSend = async (text: string) => {
    const trimmedText = text.trim()
    if (!trimmedText || isSpeaking) return

    const userMessage = createMessage("user", trimmedText)
    const history = messages
      .filter((message) => message.role === "user" || message.role === "assistant")
      .slice(-8)
      .map((message) => ({
        role: message.role.toUpperCase(),
        content: message.content,
      }))

    setMessages((prev) => [...prev, userMessage])
    setInputText("")
    setIsSpeaking(true)

    try {
      const response = await apiChat(trimmedText, history)
      setMessages((prev) => [...prev, createMessage("assistant", response)])
    } catch (error) {
      const detail = error instanceof Error ? error.message : "AI 服务暂时不可用"
      setMessages((prev) => [
        ...prev,
        createMessage("assistant", `我现在还连不上 AI 服务：${detail}。请确认后端已启动，并且 DEEPSEEK_API_KEY 已配置。`),
      ])
    } finally {
      setIsSpeaking(false)
    }
  }

  const handlePressStart = () => {
    pressTimerRef.current = setTimeout(() => {
      setIsListening(true)
    }, 200)
  }

  const handlePressEnd = () => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current)
    }

    if (isListening) {
      setIsListening(false)
      handleSend("我想问一下关于音准的问题")
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 px-4 pt-4 pb-2">
        <div className="flex-shrink-0">
          <AIPet isListening={isListening} isSpeaking={isSpeaking} />
        </div>
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-foreground">AI 导师</h1>
          <p className="text-muted-foreground text-xs">你的私人音乐教练，随时回答练唱问题</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-2">
        <div className="space-y-3">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
            >
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5",
                  message.role === "user"
                    ? "bg-primary text-primary-foreground rounded-br-md"
                    : "bg-secondary text-foreground rounded-bl-md"
                )}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                <p className="text-xs opacity-60 mt-1">
                  {message.timestamp.toLocaleTimeString("zh-CN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          ))}

          {isSpeaking && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl rounded-bl-md px-4 py-2.5 bg-secondary text-foreground">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  AI 导师正在思考...
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {messages.length <= 2 && (
          <div className="flex flex-wrap gap-2 pb-3 mt-3">
            {SUGGESTIONS.map((suggestion, index) => (
              <button
                key={index}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary hover:bg-secondary/80 transition-colors text-xs text-muted-foreground"
                onClick={() => handleSend(suggestion.text)}
                disabled={isSpeaking}
              >
                <span>{suggestion.icon}</span>
                <span>{suggestion.text}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 pb-20 glass-card border-t">
        <div className="flex items-center gap-3">
          <div className="flex-1 flex items-center gap-2 bg-secondary rounded-full px-4 py-2">
            <MessageCircle className="w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && handleSend(inputText)}
              placeholder="输入问题..."
              disabled={isSpeaking}
              className="flex-1 bg-transparent text-sm outline-none disabled:opacity-70"
            />
            {inputText && (
              <button onClick={() => handleSend(inputText)} disabled={isSpeaking} aria-label="发送">
                {isSpeaking ? (
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                ) : (
                  <Send className="w-4 h-4 text-primary" />
                )}
              </button>
            )}
          </div>

          <button
            onMouseDown={handlePressStart}
            onMouseUp={handlePressEnd}
            onMouseLeave={handlePressEnd}
            onTouchStart={handlePressStart}
            onTouchEnd={handlePressEnd}
            disabled={isSpeaking}
            className={cn(
              "w-12 h-12 rounded-full flex items-center justify-center transition-all disabled:opacity-60",
              isListening
                ? "bg-destructive scale-110 shadow-lg shadow-destructive/30"
                : "bg-primary hover:scale-105"
            )}
            aria-label={isListening ? "停止语音输入" : "开始语音输入"}
          >
            {isListening ? (
              <MicOff className="w-5 h-5 text-destructive-foreground" />
            ) : (
              <Mic className="w-5 h-5 text-primary-foreground" />
            )}
          </button>
        </div>

        <p className="text-xs text-center text-muted-foreground mt-2">长按麦克风可快速提问音准问题</p>
      </div>
    </div>
  )
}
