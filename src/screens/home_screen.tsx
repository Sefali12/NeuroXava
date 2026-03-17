"use client";

import { emotionEmojis, emotionLabels } from "@/src/models/emotion-model";
import { useEmotion } from "@/src/providers/emotion_provider";
import { EmotionChip } from "@/src/widgets/emotion_chip";
import { GlassCard } from "@/src/widgets/glass_card";
import { WellnessChart } from "@/src/widgets/wellness_chart";
import Link from "next/link";
import { useMemo } from "react";

const quickActions = [
  { href: "/scan", label: "Scan\nEmotion", icon: "🙂", gradient: "linear-gradient(135deg, #6C63FF 0%, #00D9FF 100%)" },
  { href: "/therapy", label: "Start\nTherapy", icon: "🧘", gradient: "linear-gradient(135deg, #FF6B9D 0%, #6C63FF 100%)" },
  { href: "/ai-journal", label: "AI\nChatbot", icon: "💬", gradient: "linear-gradient(135deg, #00D9FF 0%, #00E676 100%)" }
];

export function HomeScreen() {
  const { currentEmotion, emotionHistory, wellnessScore, streakDays, isBlockchainSynced } = useEmotion();
  const mood = currentEmotion?.type ?? "neutral";
  const dailyTip = useMemo(() => {
    const tips = {
      happy: "Capture one good moment in writing so your future self can return to it.",
      sad: "Reduce pressure today: choose one gentle task and one supportive person.",
      anxious: "Write the worry in one sentence, then separate facts from prediction.",
      calm: "Protect what is working today by keeping one quiet transition between tasks.",
      stressed: "Pick the single most urgent task, then intentionally defer the rest for one hour.",
      neutral: "Use this balanced state to plan the next part of your day clearly.",
      excited: "Channel the energy into one concrete action before it scatters.",
      angry: "Pause before responding and write the boundary you want to communicate."
    };
    return tips[mood];
  }, [mood]);

  return (
    <section className="page home-page">
      <div className="home-header row">
        <div>
          <p className="subtitle">Welcome back,</p>
          <h1 className="title" style={{ fontSize: 34 }}>Sarah 👋</h1>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <span className="badge">{isBlockchainSynced ? "Synced" : "Pending"}</span>
          <span className="notif-dot">🔔</span>
        </div>
      </div>

      <GlassCard>
        <div className="row" style={{ alignItems: "center" }}>
          <div className="wellness-circle">
            <strong>{Math.round(wellnessScore)}</strong>
            <small>Score</small>
          </div>
          <div style={{ flex: 1 }}>
            <h3 className="title" style={{ fontSize: 22 }}>Wellness Score</h3>
            <p className="subtitle">Your mental wellness is looking strong. Keep the rhythm going.</p>
            <p style={{ color: "#FFAB40", fontWeight: 600, margin: "10px 0 0" }}>🔥 {streakDays} Day Streak</p>
          </div>
        </div>
      </GlassCard>

      <div className="mood-card">
        <div className="mood-emoji">{emotionEmojis[mood]}</div>
        <div>
          <p className="subtitle" style={{ color: "#FFFFFFCC" }}>Current Mood</p>
          <h2 className="title" style={{ fontSize: 28, color: "#fff" }}>{emotionLabels[mood]}</h2>
          <p className="subtitle" style={{ color: "#FFFFFFAA" }}>Detected recently</p>
        </div>
      </div>

      <div>
        <h3 className="title" style={{ fontSize: 24 }}>Quick Actions</h3>
        <div className="grid grid-2" style={{ marginTop: 12, gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
          {quickActions.map((item) => (
            <Link href={item.href} key={item.href} className="quick-action" style={{ background: item.gradient }}>
              <span>{item.icon}</span>
              <strong>{item.label}</strong>
            </Link>
          ))}
        </div>
      </div>

      <GlassCard>
        <div className="row">
          <h3 className="title" style={{ fontSize: 22 }}>Recent Emotions</h3>
        </div>
        <div className="grid" style={{ marginTop: 10 }}>
          {emotionHistory.slice(0, 5).map((item) => (
            <EmotionChip key={`${item.timestamp}-${item.type}`} emotion={item} />
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <h3 className="title" style={{ fontSize: 22 }}>Mood Trends</h3>
        <WellnessChart history={emotionHistory} />
      </GlassCard>

      <GlassCard>
        <h3 className="title" style={{ fontSize: 20 }}>Daily Tip</h3>
        <p className="subtitle">{dailyTip}</p>
      </GlassCard>
    </section>
  );
}
