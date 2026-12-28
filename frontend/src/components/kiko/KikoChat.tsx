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
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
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
    <section className="flex h-full min-h-0 flex-col overflow-hidden bg-[#FAF7EF]">
      <header className="border-b border-[#E85629]/20 bg-[#FFFCF5] px-5 py-4">
        <p className="text-[10px] font-bold uppercase tracking-[2px] text-[#C7441C]">Kitchen assistant</p>
        <h2 className="mt-1 text-lg font-bold text-[#29231F]">Ask KIKO</h2>
        <p className="text-xs text-[#665C55]">Your kitchen appliance assistant</p>
      </header>
      <div ref={listRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {messages.map((message, index) => (
          <p key={`${message.role}-${index}`} className={`w-fit max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${message.role === "user" ? "ml-auto rounded-br-sm bg-[#E85629] text-white" : "rounded-bl-sm border border-[#E9DFD3] bg-white text-[#29231F]"}`}>
            {message.content}
          </p>
        ))}
        {pending && <p className="text-sm text-[#665C55]">KIKO is typing...</p>}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-[#E9DFD3] bg-[#FFFCF5] p-3">
        <textarea
          id="kiko-composer"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          rows={1}
          required
          aria-label="Message KIKO"
          placeholder="Ask about an appliance..."
          className="min-h-11 min-w-0 flex-1 resize-none rounded-xl border border-[#E9DFD3] bg-white px-3 py-3 text-sm text-[#29231F] focus:border-[#E85629] focus:outline-none"
        />
        <button disabled={pending || !input.trim()} className="rounded-xl bg-[#E85629] px-4 font-semibold text-white disabled:opacity-60">Send</button>
      </form>
    </section>
  );
}
