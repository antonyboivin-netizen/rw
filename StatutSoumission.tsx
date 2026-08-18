"use client";

import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const nouveauxMessages: Message[] = [...messages, { role: "user", content: input }];
    setMessages(nouveauxMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nouveauxMessages }),
      });
      const data = await res.json();
      if (res.ok && data.reply) {
        setMessages([...nouveauxMessages, { role: "assistant", content: data.reply }]);
      } else {
        setMessages([
          ...nouveauxMessages,
          { role: "assistant", content: "Erreur : " + (data.error ?? "inconnue") },
        ]);
      }
    } catch {
      setMessages([...nouveauxMessages, { role: "assistant", content: "Erreur de connexion." }]);
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-20 w-12 h-12 rounded-full bg-org text-slate-950 shadow-lg flex items-center justify-center text-xl font-semibold"
        aria-label="Ouvrir l'assistant"
      >
        ✨
      </button>
    );
  }

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-20 w-[calc(100vw-2rem)] max-w-sm h-[28rem] card flex flex-col shadow-2xl">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <p className="font-display text-sm text-slate-100">Assistant ChantierPro</p>
        <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-200 text-sm">
          ✕
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <p className="text-xs text-slate-600">
            Demandez-moi d&apos;aider à rédiger une description de soumission, répondre à une question sur les matériaux, ou tout autre coup de main.
          </p>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`text-sm rounded-lg px-3 py-2 max-w-[85%] ${
              m.role === "user"
                ? "bg-org/15 text-slate-100 ml-auto"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            {m.content}
          </div>
        ))}
        {loading && <p className="text-xs text-slate-600">L&apos;assistant réfléchit...</p>}
      </div>

      <form onSubmit={envoyer} className="p-3 border-t border-slate-800 flex gap-2">
        <input
          className="input flex-1"
          placeholder="Écrire un message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" disabled={loading} className="btn-primary text-sm px-3">
          →
        </button>
      </form>
    </div>
  );
}
