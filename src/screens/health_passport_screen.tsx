"use client";

import { useEmotion } from "@/src/providers/emotion_provider";
import { EmotionChip } from "@/src/widgets/emotion_chip";
import { GlassCard } from "@/src/widgets/glass_card";
import { motion } from "framer-motion";
import { useState } from "react";

export function HealthPassportScreen() {
  const { isBlockchainSynced, emotionHistory, wellnessScore, streakDays } = useEmotion();
  const [flipped, setFlipped] = useState(false);

  return (
    <section className="page passport-page">
      <div className="row">
        <div>
          <h1 className="title" style={{ fontSize: 34 }}>Health Passport</h1>
          <p className="subtitle">Your secure emotional identity</p>
        </div>
        <button className="button secondary">Scan QR</button>
      </div>

      <motion.button className="passport-card" onClick={() => setFlipped((v) => !v)} animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: 0.55 }}>
        {!flipped ? (
          <div className="passport-face">
            <div className="row">
              <strong style={{ letterSpacing: "0.14em" }}>NEUROXAVA</strong>
              <span className="badge">Verified</span>
            </div>
            <div className="row" style={{ marginTop: 20, justifyContent: "flex-start", gap: 16 }}>
              <div className="passport-avatar">👤</div>
              <div>
                <p style={{ margin: 0, color: "#FFFFFF99", fontSize: 11, letterSpacing: "0.12em" }}>DIGITAL EMOTIONAL PASSPORT</p>
                <h3 className="title" style={{ color: "#fff", marginTop: 6 }}>Sarah Johnson</h3>
                <p style={{ margin: 0, color: "#FFFFFFCC", fontFamily: "monospace" }}>ID: NX-2026-0042891</p>
              </div>
            </div>
            <div className="passport-stats">
              <div><strong>{Math.round(wellnessScore)}</strong><small>Wellness</small></div>
              <div><strong>142</strong><small>Sessions</small></div>
              <div><strong>{streakDays}</strong><small>Streak</small></div>
            </div>
            <p className="subtitle" style={{ color: "#FFFFFF88", textAlign: "center" }}>Tap to view QR code</p>
          </div>
        ) : (
          <div className="passport-face back">
            <p style={{ letterSpacing: "0.2em", fontSize: 11, color: "#FFFFFFBB" }}>SCAN TO VERIFY</p>
            <div className="passport-qr">
              {Array.from({ length: 100 }, (_, i) => (
                <span key={i} style={{ background: (i * 7 + Math.floor(i / 10) * 3) % 3 ? "#000" : "#fff" }} />
              ))}
            </div>
            <p style={{ margin: 0, color: "#FFFFFFAA", fontSize: 12 }}>Blockchain Hash</p>
            <p style={{ margin: "6px 0 0", color: "#fff", fontFamily: "monospace" }}>0x7f3e...b2c4d8</p>
            <p className="subtitle" style={{ color: "#FFFFFF88", textAlign: "center" }}>Tap to flip back</p>
          </div>
        )}
      </motion.button>

      <GlassCard>
        <h3 className="title">Verification Status</h3>
        <p className="subtitle">Blockchain sync: {isBlockchainSynced ? "Active" : "Pending"}</p>
      </GlassCard>

      <GlassCard>
        <h3 className="title">Recent Emotion History</h3>
        <div className="grid" style={{ marginTop: 10 }}>
          {emotionHistory.slice(0, 6).map((item) => (
            <EmotionChip key={`${item.type}-${item.timestamp}`} emotion={item} />
          ))}
        </div>
      </GlassCard>
    </section>
  );
}
