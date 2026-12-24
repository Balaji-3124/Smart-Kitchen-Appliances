"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { kikoApi } from "@/lib/api/kiko";
import { ApiError } from "@/lib/api/client";

type Message = { role: "user" | "assistant"; content: string };

export default function KikoChat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hello! I’m KIKO. Tell me what appliance you’re looking for." },
  ]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [conversationId, setConversationId] = useState<string>();
  const [conversationToken, setConversationToken] = useState<string>();
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const message = input.trim();
    if (!message || pending) return;
    setInput("");
    setPending(true);
    setError("");
    setMessages((current) => [...current, { role: "user", content: message }]);
    try {
      const response = await kikoApi.chat({
        message,
        conversation_id: conversationId,
        conversation_token: conversationToken,
      });
      setConversationId(response.conversation_id);
      if (response.conversation_token) setConversationToken(response.conversation_token);
      setMessages((current) => [...current, { role: "assistant", content: response.reply }]);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "KIKO is unavailable.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="flex min-h-[650px] flex-col overflow-hidden rounded-3xl border border-border bg-surface shadow-[var(--shadow)]">
      <header className="bg-foreground px-5 py-4 text-white">
        <h2 className="font-bold">Ask KIKO</h2>
        <p className="text-xs text-white/65">Your kitchen appliance assistant</p>
      </header>
      <div className="flex-1 space-y-4 overflow-y-auto p-5" aria-live="polite">
        {messages.map((message, index) => (
          <p key={`${message.role}-${index}`} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-brand text-white" : "bg-surface-secondary"}`}>
            {message.content}
          </p>
        ))}
        {pending && <p className="text-sm text-text-secondary">KIKO is typing...</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div ref={endRef} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-border p-4">
        <textarea
          id="kiko-composer"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={1}
          required
          aria-label="Message KIKO"
          placeholder="Ask about an appliance..."
          className="min-h-11 flex-1 resize-none rounded-xl border border-border px-4 py-3"
        />
        <button disabled={pending} className="rounded-xl bg-brand px-5 font-semibold text-white disabled:opacity-60">Send</button>
      </form>
    </section>
  );
}
