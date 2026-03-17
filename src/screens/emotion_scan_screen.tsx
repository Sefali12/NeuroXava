"use client";

import { EmotionData, EmotionType, emotionEmojis, emotionLabels } from "@/src/models/emotion-model";
import { useEmotion } from "@/src/providers/emotion_provider";
import { getLastWebEmotion, startWebScanner, stopWebScanner } from "@/src/services/web-scanner";
import { GlassCard } from "@/src/widgets/glass_card";
import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const COLOR_MAP: Record<EmotionType, string> = {
  happy: "#00E676",
  sad: "#5C6BC0",
  angry: "#F44336",
  anxious: "#9C27B0",
  calm: "#00D9FF",
  stressed: "#FF9800",
  neutral: "#6C63FF",
  excited: "#FF6B9D"
};

const THERAPY_SUGGESTIONS: Record<EmotionType, Array<{ icon: string; title: string; desc: string; href: string; cta: string }>> = {
  happy: [
    { icon: "🎵", title: "Sound Therapy", desc: "Amplify your positive mood with uplifting music.", href: "/therapy/sound", cta: "Open Sound Therapy" },
    { icon: "📝", title: "Guided Journal", desc: "Capture this positive moment in writing.", href: "/therapy/journal", cta: "Open Guided Journal" },
    { icon: "🚶", title: "Mindful Walk", desc: "Enjoy a walk while savoring your happiness.", href: "/therapy/mindful-walk", cta: "Open Mindful Walk" }
  ],
  sad: [
    { icon: "🫁", title: "Deep Breathing", desc: "Calm your body with a 4-7-8 breathing sequence.", href: "/therapy/breathing", cta: "Open Deep Breathing" },
    { icon: "📝", title: "Guided Journal", desc: "Process your feelings through structured writing.", href: "/therapy/journal", cta: "Open Guided Journal" },
    { icon: "🎵", title: "Sound Therapy", desc: "Listen to soothing frequencies and ambient tones.", href: "/therapy/sound", cta: "Open Sound Therapy" }
  ],
  anxious: [
    { icon: "🫁", title: "Box Breathing", desc: "Activate calm with steady 4-4-4-4 breathing.", href: "/therapy/breathing", cta: "Open Box Breathing" },
    { icon: "🧘", title: "Body Scan", desc: "Ground yourself in physical sensations.", href: "/therapy/body-scan", cta: "Open Body Scan" },
    { icon: "🚶", title: "Mindful Walk", desc: "Reduce anxiety through gentle motion.", href: "/therapy/mindful-walk", cta: "Open Mindful Walk" }
  ],
  calm: [
    { icon: "🧘", title: "Body Scan", desc: "Deepen your calm with guided stillness.", href: "/therapy/body-scan", cta: "Open Body Scan" },
    { icon: "📝", title: "Guided Journal", desc: "Write what helped you feel centered today.", href: "/therapy/journal", cta: "Open Guided Journal" },
    { icon: "🎵", title: "Sound Therapy", desc: "Enhance tranquility with ambient soundscapes.", href: "/therapy/sound", cta: "Open Sound Therapy" }
  ],
  stressed: [
    { icon: "🫁", title: "Deep Breathing", desc: "Reset your nervous system with paced breath.", href: "/therapy/breathing", cta: "Open Deep Breathing" },
    { icon: "🧠", title: "CBT Reframing", desc: "Challenge pressure-heavy thought patterns.", href: "/therapy/cbt", cta: "Open CBT Reframing" },
    { icon: "🧘", title: "Body Scan", desc: "Release tension across your whole body.", href: "/therapy/body-scan", cta: "Open Body Scan" }
  ],
  neutral: [
    { icon: "🧠", title: "CBT Session", desc: "Build better thought habits from a stable baseline.", href: "/therapy/cbt", cta: "Open CBT Session" },
    { icon: "📝", title: "Guided Journal", desc: "Reflect and set your intention for the day.", href: "/therapy/journal", cta: "Open Guided Journal" },
    { icon: "🎵", title: "Sound Therapy", desc: "Use focus frequencies to stay balanced.", href: "/therapy/sound", cta: "Open Sound Therapy" }
  ],
  excited: [
    { icon: "📝", title: "Guided Journal", desc: "Channel excitement into mindful gratitude.", href: "/therapy/journal", cta: "Open Guided Journal" },
    { icon: "🧘", title: "Body Scan", desc: "Center and sustain your elevated mood.", href: "/therapy/body-scan", cta: "Open Body Scan" },
    { icon: "🚶", title: "Mindful Walk", desc: "Use the energy in a focused movement break.", href: "/therapy/mindful-walk", cta: "Open Mindful Walk" }
  ],
  angry: [
    { icon: "🫁", title: "Cooling Breath", desc: "Lower arousal with slow controlled exhales.", href: "/therapy/breathing", cta: "Open Cooling Breath" },
    { icon: "🧠", title: "CBT Reframe", desc: "Re-evaluate trigger thoughts with structure.", href: "/therapy/cbt", cta: "Open CBT Reframe" },
    { icon: "🧘", title: "Body Scan", desc: "Let physical tension drop before reacting.", href: "/therapy/body-scan", cta: "Open Body Scan" }
  ]
};

export function EmotionScanScreen() {
  const { setCurrentEmotion } = useEmotion();
  const [scannerActive, setScannerActive] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [seconds, setSeconds] = useState(6);
  const [liveEmotion, setLiveEmotion] = useState<EmotionType>("neutral");
  const [liveConfidence, setLiveConfidence] = useState(0.65);
  const [result, setResult] = useState<EmotionData | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const latestSnapshotRef = useRef<{ emotion: EmotionType; confidence: number; hasFace: boolean }>({
    emotion: "neutral",
    confidence: 0,
    hasFace: false
  });

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      void stopWebScanner();
    };
  }, []);

  const captureColor = COLOR_MAP[liveEmotion];

  const startScan = async () => {
    setScanError(null);
    setResult(null);
    setCapturing(true);
    setScannerActive(true);
    setSeconds(6);

    try {
      await startWebScanner("neuroxava-scanner-container");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to access camera";
      setScanError(message);
      setScannerActive(false);
      setCapturing(false);
      return;
    }

    let ticks = 0;
    let faceFrames = 0;
    const voteBucket: Record<EmotionType, number> = {
      happy: 0,
      sad: 0,
      anxious: 0,
      calm: 0,
      stressed: 0,
      neutral: 0,
      excited: 0,
      angry: 0
    };
    const confidenceBucket: Record<EmotionType, number[]> = {
      happy: [],
      sad: [],
      anxious: [],
      calm: [],
      stressed: [],
      neutral: [],
      excited: [],
      angry: []
    };

    timerRef.current = window.setInterval(async () => {
      const snapshot = await getLastWebEmotion();
      latestSnapshotRef.current = snapshot;

      if (snapshot.hasFace) {
        faceFrames += 1;
        setLiveEmotion(snapshot.emotion);
        setLiveConfidence(snapshot.confidence);
        voteBucket[snapshot.emotion] += Math.max(snapshot.confidence, 0.01);
        confidenceBucket[snapshot.emotion].push(snapshot.confidence);
      }

      ticks += 1;
      setSeconds((prev) => Math.max(prev - 1, 0));

      if (ticks >= 20) {
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }

        if (faceFrames < 4) {
          await stopWebScanner();
          setScannerActive(false);
          setCapturing(false);
          setScanError("No face detected. Center your face in frame and try again.");
          return;
        }

        const ranked = (Object.keys(voteBucket) as EmotionType[])
          .map((emotion) => ({ emotion, score: voteBucket[emotion] }))
          .sort((a, b) => b.score - a.score);

        const winner = ranked[0]?.emotion ?? latestSnapshotRef.current.emotion;
        const winnerScores = confidenceBucket[winner];
        const winnerConfidence = winnerScores.length
          ? winnerScores.reduce((sum, value) => sum + value, 0) / winnerScores.length
          : latestSnapshotRef.current.confidence;

        await finishScan(winner, winnerConfidence);
      }
    }, 300);
  };

  const finishScan = async (emotion: EmotionType, confidence: number) => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }

    await stopWebScanner();
    setScannerActive(false);
    setCapturing(false);

    if (confidence < 0.6) {
      setResult(null);
      setSeconds(6);
      setScanError("Emotion signal was not stable enough. Please keep your face centered, well lit, and scan again.");
      return;
    }

    const detected: EmotionData = {
      type: emotion,
      intensity: Math.min(Math.max(confidence, 0.5), 0.99),
      timestamp: new Date().toISOString()
    };

    setCurrentEmotion(detected);
    setResult(detected);
    setSeconds(6);
  };

  const cancelScan = async () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    await stopWebScanner();
    setScannerActive(false);
    setCapturing(false);
    setSeconds(6);
    setScanError("Scan cancelled.");
  };

  return (
    <section className="page scan-page">
      <div className="row">
        <h1 className="title">Emotion Scan</h1>
        {capturing ? (
          <button className="button secondary" onClick={() => void cancelScan()}>
            Cancel
          </button>
        ) : null}
      </div>

      <p className="subtitle">Live MediaPipe face analysis with 52+ facial blendshapes.</p>

      <div className="scan-frame" style={{ borderColor: capturing ? captureColor : "#2D2E4A" }}>
        {scannerActive ? <div id="neuroxava-scanner-container" className="scan-container" /> : <div className="scan-placeholder">📷</div>}
        {capturing ? <span className="live-badge">LIVE</span> : null}
      </div>

      <GlassCard>
        <div className="row">
          <strong>{capturing ? "Analyzing..." : result ? "Scan Complete" : "Ready to Scan"}</strong>
          <span className="badge" style={{ background: `${captureColor}22`, color: captureColor }}>
            {capturing ? `${seconds}s` : `${Math.round((result?.intensity ?? liveConfidence) * 100)}%`}
          </span>
        </div>
        <p className="subtitle" style={{ marginTop: 10 }}>
          {result
            ? `${emotionEmojis[result.type]} ${emotionLabels[result.type]} confidence ${result.intensity.toFixed(2)}`
            : "Start scan to detect emotion and get targeted therapy suggestions."}
        </p>
        {scanError ? <p className="subtitle" style={{ marginTop: 8, color: "#FF8A80" }}>{scanError}</p> : null}
        {!capturing ? (
          <motion.button whileTap={{ scale: 0.96 }} className="button" style={{ marginTop: 14 }} onClick={() => void startScan()}>
            Start 6s Scan
          </motion.button>
        ) : null}
      </GlassCard>

      <GlassCard>
        <h3 className="title" style={{ fontSize: 20 }}>Suggested Therapy</h3>
        <div className="grid" style={{ marginTop: 14 }}>
          {!result ? <p className="subtitle">Therapy recommendations appear after a successful face-based emotion scan.</p> : null}
          {result
            ? THERAPY_SUGGESTIONS[result.type].map((item) => (
                <motion.div key={item.title} className="therapy-suggestion" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="row">
                    <strong>{item.icon} {item.title}</strong>
                    <Link href={item.href} className="button secondary" style={{ padding: "10px 14px" }}>
                      Open
                    </Link>
                  </div>
                  <p className="subtitle">{item.desc}</p>
                  <p className="subtitle" style={{ marginTop: 8, color: "#BEB6FF" }}>{item.cta}</p>
                </motion.div>
              ))
            : null}
        </div>
      </GlassCard>
    </section>
  );
}
