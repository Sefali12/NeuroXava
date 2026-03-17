"use client";

import { GlassCard } from "@/src/widgets/glass_card";
import { useEffect, useRef, useState } from "react";

type Track = {
  name: string;
  freq: string;
  desc: string;
  icon: string;
  color: string;
  hz?: number;
  carrierHz?: number;
  ambient?: "rain" | "ocean" | "forest";
};

const tracks: Track[] = [
  { name: "Delta Waves", freq: "0.5-4Hz", desc: "Deep sleep and calm recovery", icon: "🌙", color: "#5C6BC0", hz: 2, carrierHz: 180 },
  { name: "Theta Waves", freq: "4-8Hz", desc: "Meditative and creative focus", icon: "🌊", color: "#AB47BC", hz: 6, carrierHz: 190 },
  { name: "Alpha Waves", freq: "8-13Hz", desc: "Relaxed alertness and stress relief", icon: "☁️", color: "#00BCD4", hz: 10, carrierHz: 200 },
  { name: "Beta Waves", freq: "13-30Hz", desc: "Active focus and concentration", icon: "⚡", color: "#66BB6A", hz: 18, carrierHz: 220 },
  { name: "Gamma Waves", freq: "30-100Hz", desc: "Cognitive boost and clarity", icon: "✨", color: "#FFB74D", hz: 40, carrierHz: 240 },
  { name: "Calming Rain", freq: "Ambient", desc: "Soft rain texture for relaxation", icon: "🌧️", color: "#81C784", ambient: "rain" },
  { name: "Ocean Drift", freq: "Ambient", desc: "Slow wave-like wash for calming focus", icon: "🌊", color: "#64B5F6", ambient: "ocean" },
  { name: "Forest Air", freq: "Ambient", desc: "Gentle filtered noise with natural movement", icon: "🌲", color: "#4DB6AC", ambient: "forest" }
];

const durations = [300, 600, 900, 1800];

function formatTime(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function SoundTherapyScreen() {
  const [selected, setSelected] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(600);
  const [bars, setBars] = useState<number[]>(Array.from({ length: 28 }, () => 10));

  const audioRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioNode | null>(null);
  const noiseCleanupRef = useRef<(() => void) | null>(null);
  const toneCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setBars(Array.from({ length: 28 }, () => 8 + Math.floor(Math.random() * 42)));
      setElapsed((prev) => {
        const next = prev + 1;
        if (next >= duration) {
          stopAudio();
          return duration;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [playing, duration]);

  useEffect(() => {
    return () => stopAudio();
  }, []);

  const stopAudio = () => {
    if (noiseCleanupRef.current) {
      noiseCleanupRef.current();
      noiseCleanupRef.current = null;
    }
    if (toneCleanupRef.current) {
      toneCleanupRef.current();
      toneCleanupRef.current = null;
    }
    if (sourceRef.current) {
      try {
        if ("stop" in sourceRef.current && typeof (sourceRef.current as OscillatorNode).stop === "function") {
          (sourceRef.current as OscillatorNode).stop();
        }
      } catch {
        // no-op
      }
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (audioRef.current) {
      void audioRef.current.close();
      audioRef.current = null;
    }
    setPlaying(false);
  };

  const startAudio = async () => {
    stopAudio();

    const track = tracks[selected];
    const ctx = new AudioContext();
    audioRef.current = ctx;

    const gain = ctx.createGain();
    gain.gain.value = 0.08;
    gain.connect(ctx.destination);

    if (track.ambient) {
      noiseCleanupRef.current = startAmbientSound(ctx, gain, track.ambient);
    } else {
      toneCleanupRef.current = startBinauralBeat(ctx, gain, track.carrierHz ?? 200, track.hz ?? 10);
    }

    setElapsed(0);
    setPlaying(true);
  };

  const track = tracks[selected];

  return (
    <section className="page">
      <GlassCard>
        <div className="row">
          <h1 className="title">Sound Therapy</h1>
          <span className="badge">{playing ? formatTime(elapsed) : "Ready"}</span>
        </div>
        <p className="subtitle">Binaural frequencies and ambient therapy tracks with playback controls.</p>
      </GlassCard>

      <GlassCard>
        <div className="therapy-categories" style={{ marginBottom: 12 }}>
          {tracks.map((item, i) => (
            <button key={item.name} className={`therapy-chip ${selected === i ? "active" : ""}`} onClick={() => setSelected(i)}>
              {item.icon} {item.name}
            </button>
          ))}
        </div>

        <h3 className="title">{track.name}</h3>
        <p className="subtitle">{track.freq} · {track.desc}</p>

        <div className="row" style={{ alignItems: "end", height: 90, marginTop: 16 }}>
          {bars.map((h, i) => (
            <span key={i} style={{ width: 6, borderRadius: 99, background: track.color, height: h }} />
          ))}
        </div>

        <div className="therapy-categories" style={{ marginTop: 12 }}>
          {durations.map((d) => (
            <button key={d} className={`therapy-chip ${duration === d ? "active" : ""}`} onClick={() => setDuration(d)}>
              {d / 60} min
            </button>
          ))}
        </div>

        <div className="row" style={{ marginTop: 14, justifyContent: "center", gap: 10 }}>
          {!playing ? <button className="button" onClick={() => void startAudio()}>Play</button> : null}
          {playing ? <button className="button" style={{ background: "#FF5252" }} onClick={stopAudio}>Stop</button> : null}
        </div>
      </GlassCard>
    </section>
  );
}

function startBinauralBeat(audioContext: AudioContext, output: GainNode, carrierHz: number, beatHz: number): () => void {
  const merger = audioContext.createChannelMerger(2);
  const leftOsc = audioContext.createOscillator();
  const rightOsc = audioContext.createOscillator();
  const leftGain = audioContext.createGain();
  const rightGain = audioContext.createGain();

  leftOsc.type = "sine";
  rightOsc.type = "sine";
  leftOsc.frequency.value = carrierHz - beatHz / 2;
  rightOsc.frequency.value = carrierHz + beatHz / 2;
  leftGain.gain.value = 0.12;
  rightGain.gain.value = 0.12;

  leftOsc.connect(leftGain);
  rightOsc.connect(rightGain);
  leftGain.connect(merger, 0, 0);
  rightGain.connect(merger, 0, 1);
  merger.connect(output);

  leftOsc.start();
  rightOsc.start();

  return () => {
    try {
      leftOsc.stop();
      rightOsc.stop();
    } catch {
      // no-op
    }
    leftOsc.disconnect();
    rightOsc.disconnect();
    leftGain.disconnect();
    rightGain.disconnect();
    merger.disconnect();
  };
}

function startAmbientSound(audioContext: AudioContext, output: GainNode, type: "rain" | "ocean" | "forest"): () => void {
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < buffer.length; i += 1) {
    const white = Math.random() * 2 - 1;
    if (type === "rain") {
      data[i] = white * 0.55;
    } else if (type === "ocean") {
      data[i] = white * 0.35;
    } else {
      data[i] = white * 0.2;
    }
  }

  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const filter = audioContext.createBiquadFilter();
  filter.type = type === "forest" ? "bandpass" : "lowpass";
  filter.frequency.value = type === "rain" ? 3200 : type === "ocean" ? 900 : 1800;
  filter.Q.value = type === "forest" ? 0.7 : 0.1;

  const lfo = audioContext.createOscillator();
  const lfoGain = audioContext.createGain();
  lfo.type = "sine";
  lfo.frequency.value = type === "ocean" ? 0.12 : type === "forest" ? 0.2 : 0.35;
  lfoGain.gain.value = type === "ocean" ? 420 : type === "forest" ? 240 : 160;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);

  source.connect(filter);
  filter.connect(output);
  source.start();
  lfo.start();

  return () => {
    try {
      source.stop();
      lfo.stop();
    } catch {
      // no-op
    }
    source.disconnect();
    filter.disconnect();
    lfo.disconnect();
    lfoGain.disconnect();
  };
}
