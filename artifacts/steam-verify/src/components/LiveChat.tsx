import { useState, useRef, useEffect, useCallback } from "react";
import { X, Send, Loader2, ImagePlus, MessageCircle } from "lucide-react";

function SteamIcon({ className }: { className?: string }) {
  return (
    <img
      src="https://store.steampowered.com/favicon.ico"
      alt="Steam"
      className={className}
      style={{ objectFit: "contain" }}
    />
  );
}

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

function fmt(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

const SESSION_KEY = "steam_chat_session";

export function LiveChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [steamId, setSteamId] = useState("");
  const [sending, setSending] = useState(false);
  const [step, setStep] = useState<"info" | "chat">("info");
  const [sessionId, setSessionId] = useState<string | null>(() => sessionStorage.getItem(SESSION_KEY));
  const bottomRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const scrollBottom = () => bottomRef.current?.scrollIntoView({ behavior: "smooth" });

  const pollMessages = useCallback(async (sid: string) => {
    try {
      const res = await fetch(`/api/steam/livechat/${sid}/messages`);
      if (!res.ok) return;
      const data: ChatMessage[] = await res.json();
      setMessages(data);
    } catch {}
  }, []);

  // Load existing session on mount
  useEffect(() => {
    if (sessionId) {
      pollMessages(sessionId);
      setStep("chat");
    }
  }, []);

  // Poll every 4s when chat is open and we have a session
  useEffect(() => {
    if (open && sessionId) {
      pollMessages(sessionId);
      pollRef.current = setInterval(() => pollMessages(sessionId), 4000);
    }
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [open, sessionId, pollMessages]);

  useEffect(() => { if (open) scrollBottom(); }, [messages, open]);

  const startSession = async () => {
    if (!name.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/steam/livechat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim() || undefined, steamId: steamId.trim() || undefined, message: "Hello, I need help." }),
      });
      if (res.ok) {
        const { sessionId: sid } = await res.json();
        sessionStorage.setItem(SESSION_KEY, sid);
        setSessionId(sid);
        setStep("chat");
        await pollMessages(sid);
      }
    } catch {}
    setSending(false);
  };

  const sendMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || sending || !sessionId) return;
    if (!overrideText) setInput("");
    setSending(true);
    try {
      await fetch(`/api/steam/livechat/${sessionId}/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      await pollMessages(sessionId);
    } catch {}
    setSending(false);
  };

  const sendTyping = useCallback(() => {
    if (!sessionId) return;
    fetch(`/api/steam/livechat/${sessionId}/typing`, { method: "POST" }).catch(() => {});
  }, [sessionId]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !sessionId) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      sendMessage(`[img]${base64}`);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const hasUnread = !open && messages.some((m) => m.sender === "support");

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-[#4c9be8] to-blue-600 shadow-xl shadow-blue-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-200"
        aria-label="Live chat"
      >
        {open ? <X className="w-6 h-6 text-white" /> : <SteamIcon className="w-7 h-7" />}
        {hasUnread && (
          <span className="absolute top-1 right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-[#1b2838]" />
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 flex flex-col rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10" style={{ maxHeight: "520px" }}>

          {/* Header */}
          <div className="bg-gradient-to-r from-[#1b2838] to-[#1e3a5f] px-4 py-3 flex items-center gap-3 border-b border-white/10">
            <div className="w-9 h-9 rounded-full bg-[#4c9be8]/20 flex items-center justify-center overflow-hidden">
              <SteamIcon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-white text-sm font-semibold leading-none">Steam Support</p>
              <p className="text-[#4c9be8] text-xs mt-0.5">● Online</p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto bg-[#1b2838]/95 px-4 py-3 space-y-3" style={{ minHeight: "220px", maxHeight: "340px" }}>
            {step === "chat" && messages.length === 0 && (
              <div className="flex items-start">
                <div className="bg-white/10 px-3 py-2 rounded-2xl rounded-bl-sm text-sm text-[#c6d4df] max-w-[80%]">
                  Hi {name || "there"}! Our support team will respond shortly.
                </div>
              </div>
            )}
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === "user" ? "flex-col items-end" : "flex-row items-end gap-2"}`}>
                {msg.sender === "support" && (
                  <div className="w-7 h-7 rounded-full bg-[#4c9be8]/20 flex items-center justify-center flex-shrink-0 overflow-hidden mb-4">
                    <SteamIcon className="w-5 h-5" />
                  </div>
                )}
                <div className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}>
                  <div className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[#4c9be8] text-white rounded-br-sm"
                      : "bg-white/10 text-[#c6d4df] rounded-bl-sm"
                  }`}>
                    {renderMessage(msg.message)}
                  </div>
                  <span className="text-[10px] text-[#8ba3b8] mt-1 px-1">{fmt(msg.createdAt)}</span>
                </div>
              </div>
            ))}
            {sending && step === "chat" && (
              <div className="flex items-start">
                <div className="bg-white/10 px-3 py-2 rounded-2xl rounded-bl-sm flex items-center gap-1">
                  <Loader2 className="w-3 h-3 text-[#8ba3b8] animate-spin" />
                  <span className="text-xs text-[#8ba3b8]">Sending...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Info step */}
          {step === "info" && (
            <div className="bg-[#1e2d3d] border-t border-white/10 px-4 py-3 space-y-2">
              <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && startSession()}
                placeholder="Your name (required)"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm focus:outline-none focus:border-[#4c9be8]/50" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email (optional)"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm focus:outline-none focus:border-[#4c9be8]/50" />
              <input type="text" value={steamId} onChange={(e) => setSteamId(e.target.value.replace(/[^0-9]/g, "").slice(0, 17))}
                placeholder="Steam ID (optional)"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm font-mono focus:outline-none focus:border-[#4c9be8]/50" />
              <button onClick={startSession} disabled={!name.trim() || sending}
                className="w-full py-2 rounded-xl bg-[#4c9be8] text-white text-sm font-semibold hover:bg-[#3d8bd8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {sending ? "Connecting..." : "Start Chat"}
              </button>
            </div>
          )}

          {/* Chat input */}
          {step === "chat" && (
            <div className="bg-[#1e2d3d] border-t border-white/10 px-3 py-3 flex gap-2 items-end">
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              <button onClick={() => fileRef.current?.click()} disabled={sending}
                title="Send screenshot"
                className="w-9 h-9 flex-shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 disabled:opacity-40 transition-colors">
                <ImagePlus className="w-4 h-4 text-[#8ba3b8]" />
              </button>
              <textarea value={input} onChange={(e) => { setInput(e.target.value); sendTyping(); }}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                placeholder="Type a message…" rows={1}
                className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm focus:outline-none focus:border-[#4c9be8]/50 resize-none leading-relaxed"
                style={{ maxHeight: "80px", overflowY: "auto" }} />
              <button onClick={() => sendMessage()} disabled={!input.trim() || sending}
                className="w-9 h-9 flex-shrink-0 rounded-xl bg-[#4c9be8] flex items-center justify-center hover:bg-[#3d8bd8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
