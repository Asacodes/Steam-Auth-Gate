import { useState, useEffect, useRef } from "react";
import { useRoute } from "wouter";
import { Send, Loader2, ImagePlus } from "lucide-react";

function renderMessage(text: string) {
  if (text.startsWith("[img]")) {
    const src = text.slice(5);
    return <img src={src} alt="screenshot" className="max-w-full rounded-xl mt-1 cursor-pointer" onClick={() => window.open(src, "_blank")} />;
  }
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return (
    <>
      {parts.map((part, i) =>
        urlRegex.test(part) ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer"
            className="underline text-blue-300 break-all hover:text-blue-200">{part}</a>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

interface ChatMessage {
  id: string;
  sender: "user" | "support";
  message: string;
  createdAt: string;
}

interface Session {
  id: string;
  name: string;
  email?: string;
  steamId?: string;
  createdAt: string;
}

function fmt(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function AdminReply() {
  const [, params] = useRoute("/admin/reply/:sessionId");
  const sessionId = params?.sessionId;
  const token = new URLSearchParams(window.location.search).get("token") || "";

  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const res = await fetch(`/api/steam/livechat/${sessionId}?token=${token}`);
      if (!res.ok) { setError("Invalid or expired reply link."); return; }
      const data = await res.json();
      setSession(data.session);
      setMessages(data.messages);
      setIsTyping(!!data.isTyping);
    } catch { setError("Failed to load chat."); }
  };

  useEffect(() => { if (sessionId && token) load(); }, [sessionId, token]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  // Poll every 5s
  useEffect(() => {
    const interval = setInterval(() => { if (sessionId && token) load(); }, 5000);
    return () => clearInterval(interval);
  }, [sessionId, token]);

  const sendReply = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/steam/livechat/${sessionId}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, token }),
      });
      if (res.ok) {
        if (!overrideText) setInput("");
        setSent(true);
        setTimeout(() => setSent(false), 3000);
        await load();
      } else {
        setError("Failed to send reply.");
      }
    } catch { setError("Network error."); }
    setSending(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => sendReply(`[img]${reader.result as string}`);
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0e1a27]">
        <div className="text-center p-8 bg-[#1b2838] rounded-2xl border border-white/10 max-w-sm">
          <p className="text-red-400 font-semibold mb-2">Access Denied</p>
          <p className="text-[#8ba3b8] text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0e1a27]">
        <Loader2 className="w-8 h-8 text-[#4c9be8] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0e1a27] flex items-center justify-center p-4">
      <div className="w-full max-w-lg flex flex-col rounded-2xl overflow-hidden border border-white/10 shadow-2xl" style={{ height: "600px" }}>

        {/* Header */}
        <div className="bg-gradient-to-r from-[#1b2838] to-[#1e3a5f] px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#4c9be8]/20 flex items-center justify-center overflow-hidden">
              <img src="https://store.steampowered.com/favicon.ico" alt="Steam" className="w-7 h-7 object-contain" />
            </div>
            <div>
              <p className="text-white font-semibold">{session.name}</p>
              <p className="text-[#8ba3b8] text-xs">
                {session.email && <span>{session.email} · </span>}
                {session.steamId && <span className="font-mono">{session.steamId}</span>}
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto bg-[#1b2838] px-5 py-4 space-y-3">
          {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.sender === "support" ? "items-end" : "items-start"}`}>
              <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                msg.sender === "support"
                  ? "bg-[#4c9be8] text-white rounded-br-sm"
                  : "bg-white/10 text-[#c6d4df] rounded-bl-sm"
              }`}>
                {renderMessage(msg.message)}
              </div>
              <span className="text-[10px] text-[#8ba3b8] mt-1 px-1">
                {msg.sender === "support" ? "You · " : `${session.name} · `}{fmt(msg.createdAt)}
              </span>
            </div>
          ))}
          {isTyping && (
            <div className="flex items-end gap-2">
              <div className="px-4 py-2 rounded-2xl rounded-bl-sm bg-white/10 text-[#8ba3b8] text-sm flex gap-1 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8ba3b8] animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[#8ba3b8] animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-[#8ba3b8] animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
              <span className="text-[10px] text-[#8ba3b8] mb-1">{session?.name} is typing…</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="bg-[#1e2d3d] border-t border-white/10 px-4 py-3 flex gap-2 items-end">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          <button onClick={() => fileRef.current?.click()} disabled={sending} title="Send screenshot"
            className="w-10 h-10 flex-shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 disabled:opacity-40 transition-colors">
            <ImagePlus className="w-5 h-5 text-[#8ba3b8]" />
          </button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendReply(); } }}
            placeholder="Type your reply…"
            rows={2}
            className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm focus:outline-none focus:border-[#4c9be8]/50 resize-none"
          />
          <button
            onClick={() => sendReply()}
            disabled={!input.trim() || sending}
            className="h-10 px-4 rounded-xl bg-[#4c9be8] text-white text-sm font-semibold flex items-center gap-2 hover:bg-[#3d8bd8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {sent ? "Sent!" : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}
