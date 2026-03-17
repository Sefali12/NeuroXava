"use client";

import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const particles = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: (i * 37) % 100,
  top: (i * 53) % 100,
  size: 4 + (i % 7)
}));

export function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const id = window.setTimeout(() => router.replace("/onboarding"), 3000);
    return () => window.clearTimeout(id);
  }, [router]);

  return (
    <section className="splash-screen">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="splash-particle"
          style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.size, height: p.size }}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.1, 0.5, 0.15] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: p.id * 0.08 }}
        />
      ))}

      <motion.div className="splash-core" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: "easeOut" }}>
        <motion.div className="splash-logo" animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>
          🧠
        </motion.div>

        <h1 className="title" style={{ fontSize: 42, marginTop: 30 }}>NeuroXava</h1>
        <p className="subtitle" style={{ letterSpacing: "0.15em" }}>AI-POWERED MENTAL WELLNESS</p>

        <div className="splash-progress-shell">
          <motion.div className="splash-progress-fill" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 2.4 }} />
        </div>
        <p className="subtitle" style={{ marginTop: 12 }}>Initializing AI Engine...</p>
      </motion.div>
    </section>
  );
}
