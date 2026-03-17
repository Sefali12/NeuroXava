"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

const pages = [
  {
    icon: "😊",
    title: "AI Emotion Detection",
    description: "Our advanced AI analyzes facial blendshapes in real time to estimate emotional state with precision.",
    gradient: "linear-gradient(135deg, #6C63FF 0%, #00D9FF 100%)"
  },
  {
    icon: "🧘",
    title: "Personalized Therapy",
    description: "Get instant wellness techniques matched to your detected emotional pattern and history.",
    gradient: "linear-gradient(135deg, #FF6B9D 0%, #6C63FF 100%)"
  },
  {
    icon: "🔒",
    title: "Blockchain Protected",
    description: "Your emotional record is secured with trusted verification and private-first identity controls.",
    gradient: "linear-gradient(135deg, #00D9FF 0%, #00E676 100%)"
  },
  {
    icon: "🪪",
    title: "Digital Health Passport",
    description: "Create a verified Emotional Health Passport to track long-term mental wellness progress.",
    gradient: "linear-gradient(135deg, #FF6B9D 0%, #FFD700 100%)"
  }
];

export function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const current = useMemo(() => pages[index], [index]);

  const next = () => {
    if (index < pages.length - 1) {
      setIndex((v) => v + 1);
      return;
    }
    router.replace("/home");
  };

  return (
    <section className="onboarding-screen">
      <div className="onboarding-topbar">
        <button className="button secondary" onClick={() => router.replace("/home")}>Skip</button>
      </div>

      <motion.div key={index} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="onboarding-content">
        <div className="onboarding-icon" style={{ background: current.gradient }}>
          <span>{current.icon}</span>
        </div>

        <h1 className="title" style={{ fontSize: 32, textAlign: "center" }}>{current.title}</h1>
        <p className="subtitle" style={{ fontSize: 16, textAlign: "center", maxWidth: 620 }}>{current.description}</p>
      </motion.div>

      <div className="onboarding-indicators">
        {pages.map((_, i) => (
          <span key={i} className={`onboard-dot ${i === index ? "active" : ""}`} />
        ))}
      </div>

      <button className="button onboarding-next" onClick={next}>
        {index === pages.length - 1 ? "Get Started" : "Next"}
      </button>
    </section>
  );
}
