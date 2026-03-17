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

type JournalTab = "write" | "history";

type PromptCategory = {
  label: string;
  icon: string;
  color: string;
  prompts: string[];
};

const promptCategories: PromptCategory[] = [
  {
    label: "Gratitude",
    icon: "💗",
    color: "#FF6B9D",
    prompts: [
      "List 3 small things that brought you a moment of peace today.",
      "Who made you feel supported recently, and how did that affect you?",
      "Describe a simple pleasure you experienced this week."
    ]
  },
  {
    label: "Reflection",
    icon: "🧘",
    color: "#6C63FF",
    prompts: [
      "What emotion am I feeling most strongly right now, and why?",
      "What challenge did I face today, and what did it teach me?",
      "Is there something I need to forgive myself for?"
    ]
  },
  {
    label: "Growth",
    icon: "📈",
    color: "#00E676",
    prompts: [
      "What is one mindset shift I want to practise this week?",
      "What would my future self thank me for doing today?",
      "Describe a fear I am willing to face and why it matters."
    ]
  },
  {
    label: "Free Write",
    icon: "✍️",
    color: "#FFD700",
    prompts: ["Write whatever is on your mind with no filter and no judgement."]
  }
];

const moodOptions: EmotionType[] = ["calm", "happy", "sad", "anxious", "angry", "neutral", "excited", "stressed"];

export function JournalSessionScreen() {
  const { currentEmotion } = useEmotion();
  const detectedMood = currentEmotion?.type ?? "neutral";
  const [tab, setTab] = useState<JournalTab>("write");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [promptIndex, setPromptIndex] = useState(0);
  const [selectedMood, setSelectedMood] = useState<EmotionType>(detectedMood);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const category = promptCategories[categoryIndex];
  const prompt = category.prompts[promptIndex];
  const canCyclePrompt = category.prompts.length > 1;

  const savedEntries = useMemo(
    () => entries.filter((entry) => entry.category !== "AI Chat Journal"),
    [entries]
  );

  const loadEntries = async () => {
    const data = await fetch("/api/therapy/journal-entry").then((response) => response.json());
    setEntries(data.items ?? []);
  };

  useEffect(() => {
    void loadEntries();
  }, []);

  useEffect(() => {
    setSelectedMood(detectedMood);
  }, [detectedMood]);

  const saveEntry = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setSaving(true);
    const payload = `Prompt: ${prompt}\n\nReflection: ${trimmed}`;
    await fetch("/api/therapy/journal-entry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: payload,
        mood: selectedMood,
        category: category.label
      })
    });

    await loadEntries();
    setText("");
    setSaving(false);
    setSaved(true);
    setTab("history");
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <section className="page">
      <GlassCard>
        <div className="row">
          <div>
            <h1 className="title">Guided Journal</h1>
            <p className="subtitle">Prompt-based therapy journaling with mood tagging and saved history.</p>
          </div>
          <div className="therapy-categories">
            <button className={`therapy-chip ${tab === "write" ? "active" : ""}`} onClick={() => setTab("write")}>Write</button>
            <button className={`therapy-chip ${tab === "history" ? "active" : ""}`} onClick={() => setTab("history")}>History</button>
          </div>
        </div>
        <p className="subtitle">Detected mood: {emotionEmojis[detectedMood]} {emotionLabels[detectedMood]}</p>
      </GlassCard>

      {tab === "write" ? (
        <>
          <GlassCard>
            <div className="therapy-categories" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
              {promptCategories.map((item, index) => (
                <button
                  key={item.label}
                  className={`therapy-chip ${index === categoryIndex ? "active" : ""}`}
                  onClick={() => {
                    setCategoryIndex(index);
                    setPromptIndex(0);
                  }}
                  style={index === categoryIndex ? { borderColor: item.color, color: item.color, background: `${item.color}22` } : undefined}
                >
                  {item.icon} {item.label}
                </button>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <div
              className="therapy-suggestion"
              style={{
                background: `${category.color}14`,
                borderColor: `${category.color}66`
              }}
            >
              <div className="row" style={{ alignItems: "flex-start" }}>
                <div>
                  <p className="subtitle" style={{ margin: 0 }}>Today&apos;s Prompt</p>
                  <strong style={{ color: category.color }}>{category.icon} {category.label}</strong>
                </div>
                {canCyclePrompt ? (
                  <button
                    className="button secondary"
                    onClick={() => setPromptIndex((current) => (current + 1) % category.prompts.length)}
                    style={{ padding: "10px 14px" }}
                  >
                    New Prompt
                  </button>
                ) : null}
              </div>
              <p className="subtitle" style={{ marginTop: 10, color: "#FFFFFFDE" }}>{prompt}</p>
            </div>
          </GlassCard>

          <GlassCard>
            <p className="subtitle" style={{ marginBottom: 12 }}>How are you feeling?</p>
            <div className="therapy-categories" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
              {moodOptions.map((mood) => (
                <button
                  key={mood}
                  className={`therapy-chip ${selectedMood === mood ? "active" : ""}`}
                  onClick={() => setSelectedMood(mood)}
                >
                  {emotionEmojis[mood]} {emotionLabels[mood]}
                </button>
              ))}
            </div>
            <textarea
              className="textarea"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Write your response here..."
              style={{ marginTop: 16, minHeight: 180 }}
            />
            <div className="row" style={{ marginTop: 12, justifyContent: "space-between" }}>
              <span className="subtitle">{saved ? "Saved to journal history." : "Your entry is stored locally in the app history."}</span>
              <button className="button" onClick={() => void saveEntry()} disabled={!text.trim() || saving}>
                {saving ? "Saving..." : "Save Entry"}
              </button>
            </div>
          </GlassCard>
        </>
      ) : (
        <GlassCard>
          <h3 className="title">Journal History</h3>
          <div className="grid" style={{ marginTop: 12, gap: 12 }}>
            {savedEntries.length === 0 ? <p className="subtitle">No guided journal entries saved yet.</p> : null}
            {savedEntries.map((entry) => (
              <div key={entry.id} className="therapy-suggestion">
                <div className="row">
                  <strong>{entry.category}</strong>
                  <small>{new Date(entry.timestamp).toLocaleString()}</small>
                </div>
                <p className="subtitle" style={{ marginTop: 6 }}>
                  {emotionEmojis[entry.mood]} {emotionLabels[entry.mood]}
                </p>
                <pre style={{ margin: 0, whiteSpace: "pre-wrap", fontFamily: "inherit", color: "#FFFFFFDE" }}>{entry.text}</pre>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </section>
  );
}
