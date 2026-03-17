"use client";

import { GlassCard } from "@/src/widgets/glass_card";
import { useEffect, useState } from "react";

const steps = [
  { group: "Feet & Toes", icon: "🦶", tense: 7, relax: 15, tenseInstruction: "Curl your toes and hold the tension.", relaxInstruction: "Release and let your feet soften." },
  { group: "Calves", icon: "🦵", tense: 7, relax: 15, tenseInstruction: "Point your feet and tense your calves.", relaxInstruction: "Release and feel the heaviness." },
  { group: "Thighs", icon: "🩲", tense: 7, relax: 15, tenseInstruction: "Squeeze your thigh muscles firmly.", relaxInstruction: "Release and notice the warmth." },
  { group: "Abdomen", icon: "🫁", tense: 7, relax: 15, tenseInstruction: "Pull your core inward and hold.", relaxInstruction: "Let your belly soften with breath." },
  { group: "Shoulders", icon: "🧍", tense: 7, relax: 15, tenseInstruction: "Lift shoulders to ears and hold.", relaxInstruction: "Drop shoulders and relax your neck." },
  { group: "Face & Jaw", icon: "😬", tense: 7, relax: 15, tenseInstruction: "Clench jaw and scrunch face lightly.", relaxInstruction: "Unclench and smooth facial muscles." }
];

export function BodyScanScreen() {
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"Tense" | "Relax">("Tense");
  const [seconds, setSeconds] = useState(steps[0].tense);

  useEffect(() => {
    if (!running) return;

    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev > 1) return prev - 1;

        if (phase === "Tense") {
          setPhase("Relax");
          return steps[index].relax;
        }

        if (index + 1 >= steps.length) {
          setRunning(false);
          setDone(true);
          return 0;
        }

        setIndex((v) => v + 1);
        setPhase("Tense");
        return steps[index + 1].tense;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [running, phase, index]);

  const reset = () => {
    setRunning(false);
    setDone(false);
    setIndex(0);
    setPhase("Tense");
    setSeconds(steps[0].tense);
  };

  const current = steps[index];

  return (
    <section className="page">
      <GlassCard>
        <div className="row">
          <h1 className="title">Body Scan & PMR</h1>
          <span className="badge">{Math.min(index + 1, steps.length)}/{steps.length}</span>
        </div>
        <p className="subtitle">Progressive muscle relaxation with guided tense and release phases.</p>
      </GlassCard>

      <GlassCard>
        <div className="session-ring" style={{ borderColor: phase === "Tense" ? "#FF6B9D" : "#00E676" }}>
          <div>
            <span style={{ fontSize: 44 }}>{current.icon}</span>
            <strong>{running ? seconds : "▶"}</strong>
            <small>{running ? phase : "Ready"}</small>
          </div>
        </div>

        <h3 className="title" style={{ textAlign: "center", marginTop: 12 }}>{current.group}</h3>
        <p className="subtitle" style={{ textAlign: "center" }}>
          {phase === "Tense" ? current.tenseInstruction : current.relaxInstruction}
        </p>

        <div className="row" style={{ marginTop: 14, justifyContent: "center", gap: 10 }}>
          {!running ? <button className="button" onClick={() => setRunning(true)}>{done ? "Restart" : "Start"}</button> : null}
          {running ? <button className="button secondary" onClick={() => setRunning(false)}>Pause</button> : null}
          <button className="button secondary" onClick={reset}>Reset</button>
        </div>
      </GlassCard>
    </section>
  );
}
