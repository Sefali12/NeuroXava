"use client";

import { GlassCard } from "@/src/widgets/glass_card";
import { useState } from "react";

const distortions = [
  "All-or-nothing thinking",
  "Overgeneralization",
  "Mental filter",
  "Disqualifying positives",
  "Mind reading",
  "Catastrophizing",
  "Emotional reasoning",
  "Should statements",
  "Labeling",
  "Personalization"
];

export function CbtSessionScreen() {
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [activatingEvent, setActivatingEvent] = useState("");
  const [belief, setBelief] = useState("");
  const [consequence, setConsequence] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [evidenceFor, setEvidenceFor] = useState("");
  const [evidenceAgainst, setEvidenceAgainst] = useState("");
  const [balancedThought, setBalancedThought] = useState("");

  const toggle = (item: string) => {
    setSelected((prev) => (prev.includes(item) ? prev.filter((p) => p !== item) : [...prev, item]));
  };

  const canContinue =
    step === 0
      ? activatingEvent.trim().length > 0
      : step === 1
      ? belief.trim().length > 0
      : step === 2
      ? consequence.trim().length > 0
      : step === 3
      ? true
      : step === 4
      ? evidenceFor.trim().length > 0 || evidenceAgainst.trim().length > 0
      : balancedThought.trim().length > 0;

  const save = async () => {
    await fetch("/api/therapy/cbt-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activatingEvent,
        belief,
        consequence,
        distortions: selected,
        evidenceFor,
        evidenceAgainst,
        balancedThought
      })
    });
    setSaved(true);
  };

  return (
    <section className="page">
      <GlassCard>
        <h1 className="title">CBT Session</h1>
        <p className="subtitle">Thought reframing with the ABC model.</p>
        <p className="subtitle">Step {Math.min(step + 1, 6)} / 6</p>
      </GlassCard>

      {!saved ? (
        <>
          <GlassCard>
            {step === 0 ? (
              <>
                <p>Activating Event</p>
                <textarea className="textarea" value={activatingEvent} onChange={(e) => setActivatingEvent(e.target.value)} />
              </>
            ) : null}
            {step === 1 ? (
              <>
                <p>Belief / Automatic Thought</p>
                <textarea className="textarea" value={belief} onChange={(e) => setBelief(e.target.value)} />
              </>
            ) : null}
            {step === 2 ? (
              <>
                <p>Consequence / Feelings</p>
                <textarea className="textarea" value={consequence} onChange={(e) => setConsequence(e.target.value)} />
              </>
            ) : null}
            {step === 3 ? (
              <>
                <p>Cognitive Distortions</p>
                <div className="grid" style={{ marginTop: 8 }}>
                  {distortions.map((item) => (
                    <label key={item}>
                      <input type="checkbox" checked={selected.includes(item)} onChange={() => toggle(item)} /> {item}
                    </label>
                  ))}
                </div>
              </>
            ) : null}
            {step === 4 ? (
              <>
                <p>Evidence For</p>
                <textarea className="textarea" value={evidenceFor} onChange={(e) => setEvidenceFor(e.target.value)} />
                <p>Evidence Against</p>
                <textarea className="textarea" value={evidenceAgainst} onChange={(e) => setEvidenceAgainst(e.target.value)} />
              </>
            ) : null}
            {step === 5 ? (
              <>
                <p>Balanced Thought</p>
                <textarea className="textarea" value={balancedThought} onChange={(e) => setBalancedThought(e.target.value)} />
              </>
            ) : null}
          </GlassCard>

          <div className="row" style={{ justifyContent: "space-between" }}>
            <button className="button secondary" onClick={() => setStep((s) => Math.max(s - 1, 0))} disabled={step === 0}>
              Back
            </button>
            {step < 5 ? (
              <button className="button" disabled={!canContinue} onClick={() => setStep((s) => Math.min(s + 1, 5))}>
                Next
              </button>
            ) : (
              <button className="button" disabled={!canContinue} onClick={() => void save()}>
                Save Session
              </button>
            )}
          </div>
        </>
      ) : (
        <GlassCard>
          <h3 className="title">Reframing Complete</h3>
          <p className="subtitle">Your CBT session has been saved successfully.</p>
          <button className="button" style={{ marginTop: 10 }} onClick={() => setSaved(false)}>
            Start Another Session
          </button>
        </GlassCard>
      )}
    </section>
  );
}
