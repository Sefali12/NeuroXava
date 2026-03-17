"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Category = "All" | "Breathing" | "Meditation" | "CBT" | "Journaling" | "Music";

const categories: Category[] = ["All", "Breathing", "Meditation", "CBT", "Journaling", "Music"];

const therapies = [
  { id: "breathing", title: "Deep Breathing", description: "Calm your mind with guided breathing.", duration: "5 min", category: "Breathing", difficulty: "Beginner", icon: "🫁", gradient: "linear-gradient(135deg, #00D9FF 0%, #00E676 100%)" },
  { id: "body-scan", title: "Body Scan Meditation", description: "Relax each body region systematically.", duration: "10 min", category: "Meditation", difficulty: "Intermediate", icon: "🧘", gradient: "linear-gradient(135deg, #6C63FF 0%, #FF6B9D 100%)" },
  { id: "cbt", title: "Thought Reframing", description: "Challenge unhelpful thought patterns.", duration: "15 min", category: "CBT", difficulty: "Advanced", icon: "🧠", gradient: "linear-gradient(135deg, #FF6B9D 0%, #FFD700 100%)" },
  { id: "journal", title: "Guided Journal", description: "Write with structured prompts for gratitude, reflection, growth, or free writing.", duration: "5 min", category: "Journaling", difficulty: "Beginner", icon: "📝", gradient: "linear-gradient(135deg, #00E676 0%, #00D9FF 100%)" },
  { id: "sound", title: "Calming Sounds", description: "Ambient sound and focus frequencies.", duration: "20 min", category: "Music", difficulty: "Beginner", icon: "🎵", gradient: "linear-gradient(135deg, #9C27B0 0%, #6C63FF 100%)" },
  { id: "mindful-walk", title: "Mindful Walking", description: "Use movement as active meditation.", duration: "15 min", category: "Meditation", difficulty: "Intermediate", icon: "🚶", gradient: "linear-gradient(135deg, #FF9800 0%, #FFEB3B 100%)" }
] as const;

export function TherapyScreen() {
  const [category, setCategory] = useState<Category>("All");

  const filtered = useMemo(() => {
    if (category === "All") return therapies;
    return therapies.filter((item) => item.category === category);
  }, [category]);

  return (
    <section className="page therapy-page">
      <h1 className="title" style={{ fontSize: 34 }}>Therapy Sessions</h1>
      <p className="subtitle">Personalized for your current emotional state</p>

      <div className="therapy-hero">
        <div>
          <span className="hero-pill">AI Recommended</span>
          <h2 className="title" style={{ fontSize: 28, color: "#fff", marginTop: 10 }}>Calm Mind Session</h2>
          <p className="subtitle" style={{ color: "#FFFFFFCC" }}>Based on your current mood, this guided session can help regulate stress.</p>
          <Link href="/therapy/breathing" className="hero-cta">Start Now</Link>
        </div>
        <div className="hero-icon">🌿</div>
      </div>

      <div className="therapy-categories">
        {categories.map((item) => (
          <button key={item} onClick={() => setCategory(item)} className={`therapy-chip ${item === category ? "active" : ""}`}>
            {item}
          </button>
        ))}
      </div>

      <div className="grid" style={{ gap: 14 }}>
        {filtered.map((item) => (
          <Link href={`/therapy/${item.id}`} key={item.id} className="therapy-card">
            <div className="therapy-card-icon" style={{ background: item.gradient }}>{item.icon}</div>
            <div style={{ flex: 1 }}>
              <h3 className="title" style={{ fontSize: 19 }}>{item.title}</h3>
              <p className="subtitle">{item.description}</p>
              <div className="row" style={{ marginTop: 8, justifyContent: "flex-start", gap: 8 }}>
                <span className="badge">{item.duration}</span>
                <span className="badge" style={{ background: "#6C63FF33", color: "#BEB6FF" }}>{item.difficulty}</span>
              </div>
            </div>
            <span style={{ color: "#78909C" }}>→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
