"use client";

import { GlassCard } from "@/src/widgets/glass_card";
import { useEffect, useMemo, useState } from "react";

type PatternId = "box" | "calm478" | "energize";

const patterns: Record<PatternId, { name: string; desc: string; phases: number[]; color: string }> = {
  box: { name: "Box Breathing", desc: "4-4-4-4 stress reset", phases: [4, 4, 4, 4], color: "#00D9FF" },
  calm478: { name: "4-7-8 Calm", desc: "Deep relaxation flow", phases: [4, 7, 8, 0], color: "#6C63FF" },
  energize: { name: "6-2-6 Energize", desc: "Focus and alertness", phases: [6, 2, 6, 0], color: "#FF6B9D" }
};

const labels = ["Inhale", "Hold", "Exhale", "Hold"];

export function BreathingSessionScreen() {
  const [patternId, setPatternId] = useState<PatternId>("box");
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [phase, setPhase] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(patterns.box.phases[0]);
  const [cycles, setCycles] = useState(0);
  const totalCycles = 5;

  const pattern = useMemo(() => patterns[patternId], [patternId]);

  useEffect(() => {
    setPhase(0);
    setSecondsLeft(pattern.phases[0] || 1);
    setCycles(0);
    setRunning(false);
    setPaused(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patternId, pattern]);

  useEffect(() => {
    if (!running || paused) return;

    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        let next = phase + 1;
        while (next < 4 && pattern.phases[next] === 0) next += 1;

        if (next >= 4) {
          if (cycles + 1 >= totalCycles) {
            setRunning(false);
            setPaused(false);
            setCycles(totalCycles);
            return 0;
          }
          setCycles((c) => c + 1);
          setPhase(0);
          return pattern.phases[0] || 1;
        }

        setPhase(next);
        return pattern.phases[next] || 1;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [running, paused, phase, pattern, cycles]);

  const reset = () => {
    setRunning(false);
    setPaused(false);
    setCycles(0);
    setPhase(0);
    setSecondsLeft(pattern.phases[0] || 1);
  };

  return (
    <section className="page">
      <GlassCard>
        <div className="row">
          <h1 className="title">Breathing Session</h1>
          <span className="badge">{cycles}/{totalCycles} cycles</span>
        </div>
        <p className="subtitle">Pattern-guided breathing with live phase timer.</p>
      </GlassCard>

      <GlassCard>
        <div className="therapy-categories" style={{ marginBottom: 10 }}>
          {(Object.keys(patterns) as PatternId[]).map((id) => (
            <button key={id} className={`therapy-chip ${id === patternId ? "active" : ""}`} onClick={() => setPatternId(id)}>
              {patterns[id].name}
            </button>
          ))}
        </div>
        <p className="subtitle">{pattern.desc}</p>
      </GlassCard>

      <GlassCard>
        <div className="session-ring" style={{ borderColor: pattern.color }}>
          <div>
            <strong style={{ color: pattern.color }}>{running ? secondsLeft : "▶"}</strong>
            <small>{running ? labels[phase] : "Ready"}</small>
          </div>
        </div>

        <div className="row" style={{ marginTop: 16, justifyContent: "center", gap: 10 }}>
          {!running ? (
            <button
              className="button"
              onClick={() => {
                setRunning(true);
                setPaused(false);
              }}
            >
              Start
            </button>
          ) : (
            <button className="button" onClick={() => setPaused((v) => !v)}>{paused ? "Resume" : "Pause"}</button>
          )}
          <button className="button secondary" onClick={reset}>Reset</button>
        </div>

        {!running && cycles >= totalCycles ? <p className="subtitle" style={{ textAlign: "center", marginTop: 12 }}>Session complete. Great work.</p> : null}
      </GlassCard>
    </section>
  );
}
