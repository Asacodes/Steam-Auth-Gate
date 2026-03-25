import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";

interface ChatMessage {
  from: "user" | "support";
  text: string;
  time: string;
}

function now() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function LiveChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: "support",
      text: "Hi! How can we help you today? Send us your message and we'll get back to you shortly.",
      time: now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [steamId, setSteamId] = useState("");
  const [sending, setSending] = useState(false);
  const [step, setStep] = useState<"info" | "chat">("info");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const handleStartChat = () => {
    if (!name.trim()) return;
    setStep("chat");
    setMessages((prev) => [
      ...prev,
      {
        from: "support",
        text: `Thanks, ${name.trim()}! Go ahead and type your message below.`,
        time: now(),
      },
    ]);
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;

    setMessages((prev) => [...prev, { from: "user", text, time: now() }]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/steam/livechat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, name: name.trim(), email: email.trim() || undefined, steamId: steamId.trim() || undefined }),
      });

      if (res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            from: "support",
            text: "Message received! Our team will get back to you via email or Steam as soon as possible.",
            time: now(),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { from: "support", text: "Sorry, we couldn't deliver your message. Please try again.", time: now() },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { from: "support", text: "Network error. Please check your connection and try again.", time: now() },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-[#4c9be8] to-blue-600 shadow-xl shadow-blue-500/30 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-200"
        aria-label="Live chat"
      >
        {open ? <X className="w-6 h-6 text-white" /> : <MessageCircle className="w-6 h-6 text-white" />}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 flex flex-col rounded-2xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10"
          style={{ maxHeight: "520px" }}>

          {/* Header */}
          <div className="bg-gradient-to-r from-[#1b2838] to-[#1e3a5f] px-4 py-3 flex items-center gap-3 border-b border-white/10">
            <div className="w-9 h-9 rounded-full bg-[#4c9be8]/20 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-[#4c9be8]" />
            </div>
            <div>
              <p className="text-white text-sm font-semibold leading-none">Steam Support</p>
              <p className="text-[#4c9be8] text-xs mt-0.5">● Online</p>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto bg-[#1b2838]/95 px-4 py-3 space-y-3" style={{ minHeight: "220px", maxHeight: "340px" }}>
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.from === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.from === "user"
                      ? "bg-[#4c9be8] text-white rounded-br-sm"
                      : "bg-white/10 text-[#c6d4df] rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[10px] text-[#8ba3b8] mt-1 px-1">{msg.time}</span>
              </div>
            ))}
            {sending && (
              <div className="flex items-start">
                <div className="bg-white/10 px-3 py-2 rounded-2xl rounded-bl-sm flex items-center gap-1">
                  <Loader2 className="w-3 h-3 text-[#8ba3b8] animate-spin" />
                  <span className="text-xs text-[#8ba3b8]">Sending...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Info step — collect name + optional Steam ID */}
          {step === "info" && (
            <div className="bg-[#1e2d3d] border-t border-white/10 px-4 py-3 space-y-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleStartChat()}
                placeholder="Your name (required)"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm focus:outline-none focus:border-[#4c9be8]/50"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email (optional, for reply)"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm focus:outline-none focus:border-[#4c9be8]/50"
              />
              <input
                type="text"
                value={steamId}
                onChange={(e) => setSteamId(e.target.value.replace(/[^0-9]/g, "").slice(0, 17))}
                placeholder="Steam ID (optional)"
                className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm font-mono focus:outline-none focus:border-[#4c9be8]/50"
              />
              <button
                onClick={handleStartChat}
                disabled={!name.trim()}
                className="w-full py-2 rounded-xl bg-[#4c9be8] text-white text-sm font-semibold hover:bg-[#3d8bd8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Start Chat
              </button>
            </div>
          )}

          {/* Chat input */}
          {step === "chat" && (
            <div className="bg-[#1e2d3d] border-t border-white/10 px-3 py-3 flex gap-2 items-end">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Type a message…"
                rows={1}
                className="flex-1 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-[#8ba3b8] text-sm focus:outline-none focus:border-[#4c9be8]/50 resize-none leading-relaxed"
                style={{ maxHeight: "80px", overflowY: "auto" }}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || sending}
                className="w-9 h-9 flex-shrink-0 rounded-xl bg-[#4c9be8] flex items-center justify-center hover:bg-[#3d8bd8] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
