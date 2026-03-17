"use client";

import { EmotionType, emotionEmojis, emotionLabels } from "@/src/models/emotion-model";
import { useEmotion } from "@/src/providers/emotion_provider";
import { GlassCard } from "@/src/widgets/glass_card";
import { useEffect, useMemo, useState } from "react";

type Entry = {
  id: string;
  text: string;
  mood: EmotionType;
  category: string;
  timestamp: string;
};

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

const assistantOpeners: Record<EmotionType, string[]> = {
  happy: ["You seem upbeat today. What made this moment feel good?", "What would you like to preserve from this positive mood?"],
  sad: ["It looks like this day feels heavy. What happened just before this feeling?", "What feels hardest to carry right now?"],
  anxious: ["Your scan suggests anxiety. What thought is looping most right now?", "What feels uncertain or out of your control today?"],
  calm: ["You seem relatively calm. What helped you get here?", "What part of today felt grounded or steady?"],
  stressed: ["Stress may be elevated. What is demanding the most attention from you?", "If you named the top stressor in one sentence, what would it be?"],
  neutral: ["You look fairly neutral. What has been occupying your mind today?", "Would you like to reflect on your day or plan your next step?"],
  excited: ["There is a lot of energy here. What are you most looking forward to?", "How can you use this excitement well today?"],
  angry: ["It seems like frustration is present. What crossed a boundary for you?", "What would help you respond instead of react?"]
};

export function AIJournalScreen() {
  const { currentEmotion } = useEmotion();
  const mood = currentEmotion?.type ?? "neutral";
  const [tab, setTab] = useState<"chat" | "history">("chat");
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const starter = useMemo(() => assistantOpeners[mood][0], [mood]);

  const loadEntries = async () => {
    const data = await fetch("/api/therapy/journal-entry").then((response) => response.json());
    setEntries((data.items ?? []).filter((entry: Entry) => entry.category === "AI Chat Journal"));
  };

  useEffect(() => {
    void loadEntries();
  }, []);

  useEffect(() => {
    setMessages([{ id: crypto.randomUUID(), role: "assistant", text: starter }]);
    setChatError(null);
  }, [starter]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || sending) return;

    setChatError(null);
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", text: trimmed };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");

    try {
      setSending(true);
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, messages: nextMessages })
      });
      const data = await response.json();
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error ?? "Failed to get Groq response.");
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        text: String(data.reply ?? "")
      };
      setMessages((current) => [...current, assistantMessage]);
    } catch (error) {
      setChatError(error instanceof Error ? error.message : "Unable to reach Groq right now.");
    } finally {
      setSending(false);
    }
  };

  const resetChat = () => {
    setMessages([{ id: crypto.randomUUID(), role: "assistant", text: starter }]);
    setChatError(null);
  };

  const saveConversation = async () => {
    const transcript = messages.map((message) => `${message.role === "assistant" ? "AI" : "You"}: ${message.text}`).join("\n\n");
    setSaving(true);
    await fetch("/api/therapy/journal-entry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: transcript, mood, category: "AI Chat Journal" })
    });
    await loadEntries();
    setSaving(false);
    setTab("history");
  };

  return (
    <section className="page">
      <GlassCard>
        <div className="row">
          <div>
            <h1 className="title">NeuroXava Wellness Chat</h1>
            <p className="subtitle">Chat with NeuroXava, your AI wellness companion for emotional support and wellness guidance.</p>
          </div>
          <div className="therapy-categories">
            <button className={`therapy-chip ${tab === "chat" ? "active" : ""}`} onClick={() => setTab("chat")}>Chat</button>
            <button className={`therapy-chip ${tab === "history" ? "active" : ""}`} onClick={() => setTab("history")}>History</button>
          </div>
        </div>
        <p className="subtitle">Current mood: {emotionEmojis[mood]} {emotionLabels[mood]}</p>
      </GlassCard>

      {tab === "chat" ? (
        <>
          <GlassCard>
            <div className="grid" style={{ gap: 10 }}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className="therapy-suggestion"
                  style={{
                    marginLeft: message.role === "assistant" ? 0 : "auto",
                    background: message.role === "assistant" ? "rgba(45, 46, 74, 0.85)" : "rgba(0, 217, 255, 0.12)",
                    maxWidth: "88%"
                  }}
                >
                  <strong>{message.role === "assistant" ? "NeuroXava" : "You"}</strong>
                  <p className="subtitle" style={{ color: message.role === "assistant" ? undefined : "#CFEFFF" }}>{message.text}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            {chatError ? <p className="subtitle" style={{ color: "#FF8A80", marginBottom: 10 }}>{chatError}</p> : null}
            <textarea
              className="textarea"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type how you feel or what happened..."
            />
            <div className="row" style={{ marginTop: 12, justifyContent: "space-between" }}>
              <button className="button secondary" onClick={resetChat}>Reset Chat</button>
              <div className="row" style={{ gap: 10 }}>
                <button className="button secondary" onClick={() => void saveConversation()} disabled={messages.length < 2 || saving}>{saving ? "Saving..." : "Save Chat"}</button>
                <button className="button" onClick={() => void sendMessage()} disabled={!input.trim() || sending}>{sending ? "Thinking..." : "Send"}</button>
              </div>
            </div>
          </GlassCard>
        </>
      ) : (
        <GlassCard>
          <h3 className="title">AI Chat History</h3>
          <div className="grid" style={{ marginTop: 10 }}>
            {entries.length === 0 ? <p className="subtitle">No saved AI chatbot conversations yet.</p> : null}
            {entries.map((entry) => (
              <div key={entry.id} className="therapy-suggestion">
                <div className="row">
                  <strong>{entry.category}</strong>
                  <small>{new Date(entry.timestamp).toLocaleString()}</small>
                </div>
                <p className="subtitle">{emotionEmojis[entry.mood]} {emotionLabels[entry.mood]}</p>
                <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit" }}>{entry.text}</pre>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </section>
  );
}