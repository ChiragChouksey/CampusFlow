"use client";

import { useState, useEffect, useRef } from "react";
import { Bot, Send, Sparkles, Loader2, ShieldCheck } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: string[];
}

const QUICK_QUESTIONS = [
  "What are the school fees?",
  "What is the admission process?",
  "When are the examinations?",
  "What is today's homework?",
  "When is the next PTM?",
  "What are the school timings?",
  "What transport facilities are available?",
];

export function ChatbotWidget({
  schoolId,
  compact = false,
}: {
  schoolId?: string;
  compact?: boolean;
}) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hello! I am the EduPulse AI School Assistant. I answer questions strictly using verified school database records. Ask me about fees, admissions, homework, exam schedules, PTM dates, timings, or transport.",
      sources: ["Verified School Database"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/chatbot")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.conversations?.length > 0) {
          const latest = data.conversations[0];
          setConversationId(latest.id);
          if (latest.messages?.length > 0) {
            setMessages(
              latest.messages.map((m: { id: string; role: "user" | "assistant"; content: string; sources?: string[] }) => ({
                id: m.id,
                role: m.role,
                content: m.content,
                sources: Array.isArray(m.sources) ? m.sources : undefined,
              }))
            );
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function askQuestion(text: string) {
    const q = text.trim();
    if (!q || loading) return;

    const userMsg: Message = { id: `u_${Date.now()}`, role: "user", content: q };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, conversationId, schoolId }),
      });
      const data = await res.json();
      if (data.conversationId) setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: data.answer || data.error || "Unable to fetch answer.",
          sources: data.sources,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: "assistant",
          content: "Network error. Please try again or contact school administration.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className={`flex flex-col rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden ${
        compact ? "h-[480px]" : "h-[600px]"
      }`}
    >
      <div className="flex items-center justify-between border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-zinc-900 shadow-sm">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900">AI School Assistant</h3>
            <p className="flex items-center gap-1 text-[11px] text-zinc-500">
              <ShieldCheck className="h-3 w-3 text-lime-600" />
              Grounded in verified school database
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-lime-100 px-2.5 py-0.5 text-[11px] font-medium text-lime-800">
          <Sparkles className="h-3 w-3" /> Live DB
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                m.role === "user"
                  ? "bg-zinc-900 text-white rounded-br-sm"
                  : "bg-zinc-100 text-zinc-800 rounded-bl-sm"
              }`}
            >
              {m.content}
            </div>
            {m.sources && m.sources.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {m.sources.map((src) => (
                  <span
                    key={src}
                    className="rounded-md bg-lime-50 border border-lime-200 px-2 py-0.5 text-[10px] font-medium text-lime-800"
                  >
                    Source: {src}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <Loader2 className="h-4 w-4 animate-spin text-lime-600" />
            Checking verified school records...
          </div>
        )}
      </div>

      <div className="border-t border-zinc-100 bg-zinc-50/50 px-4 py-2.5">
        <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
          {QUICK_QUESTIONS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => askQuestion(q)}
              className="shrink-0 rounded-full border border-zinc-200 bg-white px-3 py-1 text-[11px] font-medium text-zinc-700 hover:border-lime-400 hover:bg-lime-50 transition"
            >
              {q}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about fees, homework, exams, PTM, timings..."
            className="flex-1 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-lime-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400 text-zinc-900 hover:bg-lime-500 disabled:opacity-50 transition"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
