import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, Calendar } from "lucide-react";
import AuraAvatar from "@/assets/Aara-avatar.png";
import AaraDaughter from "./AaraDaugther";
import {
  getMessages,
  saveMessage,
  getProfile,
  getSchedule,
  type Message,
} from "@/lib/store";
import { generateResponse, generateGreeting } from "@/ai/messageHandler";

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 mb-4">
      <img src={AuraAvatar} alt="Aura" className="w-8 h-8 rounded-full flex-shrink-0" />
      <div className="bg-bubble-ai text-bubble-ai-foreground px-4 py-3 rounded-bubble rounded-bl-md">
        <div className="flex gap-1.5">
          <div className="w-2 h-2 rounded-full bg-muted-foreground/50 typing-dot" />
          <div className="w-2 h-2 rounded-full bg-muted-foreground/50 typing-dot" />
          <div className="w-2 h-2 rounded-full bg-muted-foreground/50 typing-dot" />
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-end gap-2 mb-3 ${isUser ? "flex-row-reverse" : ""}`}
    >
      {!isUser && (
        <img src={AuraAvatar} alt="Aura" className="w-8 h-8 rounded-full flex-shrink-0" />
      )}
      <div className="flex flex-col gap-0.5" style={{ maxWidth: "75%" }}>
        <div
          className={`px-4 py-2.5 text-sm leading-relaxed ${
            isUser
              ? "bg-bubble-user text-bubble-user-foreground rounded-bubble rounded-br-md"
              : "bg-bubble-ai text-bubble-ai-foreground rounded-bubble rounded-bl-md"
          }`}
        >
          {message.content}
        </div>
        <span
          className={`text-[10px] text-muted-foreground px-1 ${
            isUser ? "text-right" : ""
          }`}
        >
          {time}
        </span>
      </div>
    </motion.div>
  );
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const profile = getProfile()!;
  const schedule = getSchedule();

  useEffect(() => {
    const stored = getMessages();
    if (stored.length === 0) {
      // First message from Aura
      const greeting: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `Hey ${profile.name}! 🎉 I'm so excited to get to know you! I see you're into ${profile.interests.slice(0, 2).join(" and ")}. That's awesome! How are you feeling right now?`,
        timestamp: Date.now(),
      };
      saveMessage(greeting);
      setMessages([greeting]);
    } else {
      setMessages(stored);
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };
    saveMessage(userMsg);
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setIsTyping(true);

    const response = await generateResponse(input.trim(), profile, updated.slice(-10));

    const aiMsg: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: response,
      timestamp: Date.now(),
    };
    saveMessage(aiMsg);
    setMessages((prev) => [...prev, aiMsg]);
    setIsTyping(false);
  };

  return (
    <div className="flex h-screen">
  <AaraDaughter />

  
    <div className="app-shell flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-border bg-background/80 backdrop-blur-sm">
        <img src={AuraAvatar} alt="Aura" className="w-10 h-10 rounded-full" />
        <div className="flex-1">
          <h2 className="font-display font-bold text-foreground text-base">Aura</h2>
          <p className="text-xs text-muted-foreground">My Girl</p>
        </div>
        </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto hide-scrollbar px-4 py-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isTyping && <TypingIndicator />}
      </div>

      {/* Input */}
      <div className="p-4 pb-8 border-t border-border bg-background">
        <div className="flex items-center gap-2 bg-card rounded-full border border-border px-4 py-1">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Message Aura..."
            className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground py-2.5 font-body"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground disabled:opacity-40 transition-opacity flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
    </div>
  );
}
