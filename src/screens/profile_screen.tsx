"use client";

import { EmotionType, emotionEmojis, emotionLabels } from "@/src/models/emotion-model";
import { useAuth } from "@/src/providers/auth_provider";
import { useEmotion } from "@/src/providers/emotion_provider";
import { useThemeMode } from "@/src/providers/theme_provider";
import { GlassCard } from "@/src/widgets/glass_card";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

type PanelKey = "analytics" | "history" | "achievements" | "support" | "privacy" | "help" | "about" | null;

const achievements = [
  { icon: "🏆", title: "First Scan", desc: "Completed your first emotion scan" },
  { icon: "🔥", title: "7-Day Streak", desc: "Used NeuroXava 7 days in a row" },
  { icon: "🧘", title: "Zen Master", desc: "Completed 10 therapy sessions" },
  { icon: "❤️", title: "Happy Heart", desc: "Reached 80+ wellness score" },
  { icon: "⚡", title: "Power User", desc: "Tried all therapy categories" },
  { icon: "🌟", title: "Premium Member", desc: "Joined NeuroXava Premium" }
];

const supportMembers = [
  { name: "Alex K.", status: "Feeling better today", color: "#6C63FF" },
  { name: "Priya M.", status: "Meditation helped", color: "#FF6B9D" },
  { name: "Jordan R.", status: "Proud of my progress", color: "#00E676" },
  { name: "Sam T.", status: "Anyone up for group therapy?", color: "#FFAB40" }
];

const faqs = [
  {
    q: "How does emotion detection work?",
    a: "MediaPipe Face Landmarker analyzes facial blendshapes from your webcam in real time."
  },
  {
    q: "Are my face images uploaded?",
    a: "No raw camera frames are uploaded by default in this app. Detection runs locally in the browser."
  },
  {
    q: "How are therapy suggestions generated?",
    a: "Suggestions are mapped from your detected emotion and recent emotional history patterns."
  }
];

const menu: Array<{ label: string; key: Exclude<PanelKey, null> }> = [
  { label: "Analytics", key: "analytics" },
  { label: "Emotion History", key: "history" },
  { label: "Achievements", key: "achievements" },
  { label: "Support Circle", key: "support" },
  { label: "Privacy & Security", key: "privacy" },
  { label: "Help & Support", key: "help" },
  { label: "About NeuroXava", key: "about" }
];

export function ProfileScreen() {
  const { signOut } = useAuth();
  const { isDark, toggleTheme } = useThemeMode();
  const { emotionHistory, wellnessScore, streakDays } = useEmotion();
  const router = useRouter();

  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("English");
  const [activePanel, setActivePanel] = useState<PanelKey>(null);
  const [shareResearch, setShareResearch] = useState(false);
  const [personalizedInsights, setPersonalizedInsights] = useState(true);
  const [localOnly, setLocalOnly] = useState(true);

  useEffect(() => {
    const load = async () => {
      const settings = await fetch("/api/user/settings").then((r) => r.json());
      setNotifications(Boolean(settings.notifications));
      setLanguage(settings.language ?? "English");
    };
    void load();
  }, []);

  const saveSettings = async (next: { notifications?: boolean; language?: string; isDark?: boolean }) => {
    await fetch("/api/user/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next)
    });
  };

  const topMood = useMemo(() => {
    const counts = new Map<EmotionType, number>();
    for (const item of emotionHistory) {
      counts.set(item.type, (counts.get(item.type) ?? 0) + 1);
    }
    let winner: EmotionType = "neutral";
    let max = 0;
    for (const [key, value] of counts.entries()) {
      if (value > max) {
        max = value;
        winner = key;
      }
    }
    return winner;
  }, [emotionHistory]);

  return (
    <section className="page profile-page">
      <GlassCard>
        <div className="profile-head">
          <div className="profile-avatar">👤</div>
          <h1 className="title" style={{ fontSize: 28 }}>Sarah Johnson</h1>
          <p className="subtitle">AI wellness member since 2026</p>
        </div>
      </GlassCard>

      <div className="grid grid-2">
        <GlassCard>
          <h3 className="title" style={{ fontSize: 22 }}>{Math.round(wellnessScore)}</h3>
          <p className="subtitle">Wellness Score</p>
        </GlassCard>
        <GlassCard>
          <h3 className="title" style={{ fontSize: 22 }}>{streakDays}</h3>
          <p className="subtitle">Day Streak</p>
        </GlassCard>
      </div>

      <GlassCard>
        <h3 className="title" style={{ fontSize: 22 }}>Menu</h3>
        <div className="grid" style={{ marginTop: 10 }}>
          {menu.map((item) => (
            <button className="profile-menu-item" key={item.label} onClick={() => setActivePanel(item.key)}>
              {item.label}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <h3 className="title" style={{ fontSize: 22 }}>Settings</h3>
        <div className="profile-setting-row">
          <span>Dark Theme</span>
          <button
            className="button secondary"
            onClick={() => {
              toggleTheme();
              void saveSettings({ isDark: !isDark });
            }}
          >
            {isDark ? "On" : "Off"}
          </button>
        </div>
        <div className="profile-setting-row">
          <span>Notifications</span>
          <button
            className="button secondary"
            onClick={() => {
              const next = !notifications;
              setNotifications(next);
              void saveSettings({ notifications: next });
            }}
          >
            {notifications ? "On" : "Off"}
          </button>
        </div>
        <div className="profile-setting-row">
          <span>Language</span>
          <select
            className="select"
            value={language}
            onChange={(e) => {
              const next = e.target.value;
              setLanguage(next);
              void saveSettings({ language: next });
            }}
            style={{ maxWidth: 180 }}
          >
            <option>English</option>
            <option>Hindi</option>
            <option>Spanish</option>
            <option>French</option>
            <option>German</option>
          </select>
        </div>
      </GlassCard>

      <button
        className="button"
        style={{ width: "100%", background: "#FF5252" }}
        onClick={() => {
          signOut();
          router.replace("/login");
        }}
      >
        Log Out
      </button>

      {activePanel ? (
        <div className="profile-modal-backdrop" onClick={() => setActivePanel(null)}>
          <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
            <div className="row">
              <h3 className="title" style={{ fontSize: 22 }}>{menu.find((m) => m.key === activePanel)?.label}</h3>
              <button className="button secondary" onClick={() => setActivePanel(null)}>Close</button>
            </div>

            {activePanel === "analytics" ? (
              <div className="grid" style={{ marginTop: 12 }}>
                <p>Total Sessions: 142</p>
                <p>Most Frequent Mood: {emotionEmojis[topMood]} {emotionLabels[topMood]}</p>
                <p>Average Wellness: {Math.round(wellnessScore)}/100</p>
                <p>Current Streak: {streakDays} days</p>
              </div>
            ) : null}

            {activePanel === "history" ? (
              <div className="grid" style={{ marginTop: 12 }}>
                {emotionHistory.length === 0 ? <p className="subtitle">No scans yet.</p> : null}
                {emotionHistory.slice(0, 8).map((item) => (
                  <div key={`${item.timestamp}-${item.type}`} className="profile-list-row">
                    <span>{emotionEmojis[item.type]} {emotionLabels[item.type]}</span>
                    <small>{Math.round(item.intensity * 100)}%</small>
                  </div>
                ))}
              </div>
            ) : null}

            {activePanel === "achievements" ? (
              <div className="profile-achievement-grid">
                {achievements.map((item) => (
                  <div key={item.title} className="profile-achievement-card">
                    <span style={{ fontSize: 28 }}>{item.icon}</span>
                    <strong>{item.title}</strong>
                    <small>{item.desc}</small>
                  </div>
                ))}
              </div>
            ) : null}

            {activePanel === "support" ? (
              <div className="grid" style={{ marginTop: 10 }}>
                {supportMembers.map((member) => (
                  <div key={member.name} className="profile-list-row">
                    <span style={{ color: member.color }}>{member.name}</span>
                    <small>{member.status}</small>
                  </div>
                ))}
                <button className="button">Invite a Friend</button>
              </div>
            ) : null}

            {activePanel === "privacy" ? (
              <div className="grid" style={{ marginTop: 10 }}>
                <label className="profile-check"><input type="checkbox" checked={shareResearch} onChange={(e) => setShareResearch(e.target.checked)} /> Share emotion data for research</label>
                <label className="profile-check"><input type="checkbox" checked={personalizedInsights} onChange={(e) => setPersonalizedInsights(e.target.checked)} /> Allow personalized insights</label>
                <label className="profile-check"><input type="checkbox" checked={localOnly} onChange={(e) => setLocalOnly(e.target.checked)} /> Face data stored locally only</label>
                <button className="button" style={{ background: "#FF5252" }}>Delete All My Data</button>
              </div>
            ) : null}

            {activePanel === "help" ? (
              <div className="grid" style={{ marginTop: 10 }}>
                {faqs.map((item) => (
                  <details key={item.q} className="profile-faq">
                    <summary>{item.q}</summary>
                    <p className="subtitle">{item.a}</p>
                  </details>
                ))}
              </div>
            ) : null}

            {activePanel === "about" ? (
              <div className="grid" style={{ marginTop: 10 }}>
                <p><strong>NeuroXava v1.0.0</strong></p>
                <p className="subtitle">AI-powered mental wellness companion for emotion detection and guided therapy.</p>
                <p className="subtitle">Powered by MediaPipe + Next.js.</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
