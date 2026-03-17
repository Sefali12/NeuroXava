"use client";

import { GlassCard } from "@/src/widgets/glass_card";
import { useEffect, useState } from "react";

const checkpoints = [
  { sense: "Sight 👁️", duration: 60, instruction: "Notice 5 visual details around you.", prompt: "What did you see that you normally ignore?", color: "#00D9FF" },
  { sense: "Sound 👂", duration: 60, instruction: "Identify 4 layers of sound, near and far.", prompt: "What is the quietest sound you can hear?", color: "#9C27B0" },
  { sense: "Touch 🖐️", duration: 60, instruction: "Feel textures and your contact with the ground.", prompt: "Which sensation feels grounding right now?", color: "#FF9800" },
  { sense: "Smell 👃", duration: 60, instruction: "Take slow breaths and identify 2 scents.", prompt: "Does any smell trigger a memory?", color: "#00E676" },
  { sense: "Presence 🌿", duration: 90, instruction: "Focus on breath and body rhythm while walking.", prompt: "How does this moment feel in your body?", color: "#6C63FF" }
];

export function MindfulWalkScreen() {
  const [started, setStarted] = useState(false);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(checkpoints[0].duration);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSeconds((prev) => {
        if (prev > 1) return prev - 1;
        setRunning(false);
        return 0;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [running]);

  const current = checkpoints[index];

  const startCheckpoint = (nextIndex: number) => {
    setIndex(nextIndex);
    setSeconds(checkpoints[nextIndex].duration);
    setRunning(true);
    setStarted(true);
  };

  const nextCheckpoint = () => {
    if (index + 1 >= checkpoints.length) {
      setDone(true);
      return;
    }
    startCheckpoint(index + 1);
  };

  return (
    <section className="page">
      <GlassCard>
        <div className="row">
          <h1 className="title">Mindful Walk</h1>
          <span className="badge">{done ? "Complete" : `${Math.min(index + 1, checkpoints.length)}/${checkpoints.length}`}</span>
        </div>
        <p className="subtitle">5-sense outdoor grounding routine with timed checkpoints.</p>
      </GlassCard>

      {!started ? (
        <GlassCard>
          <h3 className="title">About This Walk</h3>
          <p className="subtitle">You will move through {checkpoints.length} checkpoints: sight, sound, touch, smell, and presence.</p>
          <button className="button" style={{ marginTop: 12 }} onClick={() => startCheckpoint(0)}>Begin Walk</button>
        </GlassCard>
      ) : null}

      {started ? (
        <GlassCard>
          <div className="session-ring" style={{ borderColor: current.color }}>
            <div>
              <strong style={{ color: current.color }}>{running ? seconds : done ? "✓" : "Done"}</strong>
              <small>{current.sense}</small>
            </div>
          </div>
          <p className="subtitle" style={{ marginTop: 12, textAlign: "center" }}>{current.instruction}</p>

          {!running ? (
            <div className="therapy-suggestion" style={{ marginTop: 10 }}>
              <strong>Reflect</strong>
              <p className="subtitle">{current.prompt}</p>
            </div>
          ) : null}

          <div className="row" style={{ marginTop: 14, justifyContent: "center", gap: 10 }}>
            {!running && !done ? <button className="button" onClick={nextCheckpoint}>{index + 1 >= checkpoints.length ? "Complete Walk" : "Next Checkpoint"}</button> : null}
            {running ? <button className="button secondary" onClick={() => setRunning(false)}>Pause</button> : null}
            {!done ? <button className="button secondary" onClick={() => startCheckpoint(index)}>Restart Step</button> : null}
          </div>

          {done ? <p className="subtitle" style={{ textAlign: "center", marginTop: 12 }}>Walk complete. Carry this awareness forward.</p> : null}
        </GlassCard>
      ) : null}
    </section>
  );
}
