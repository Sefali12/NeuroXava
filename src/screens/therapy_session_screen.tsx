"use client";

import { GlassCard } from "@/src/widgets/glass_card";

interface TherapySessionScreenProps {
  title: string;
  description: string;
  duration: string;
}

export function TherapySessionScreen({ title, description, duration }: TherapySessionScreenProps) {
  return (
    <section className="page">
      <GlassCard>
        <h1 className="title">{title}</h1>
        <p className="subtitle">{description}</p>
        <span className="badge">{duration}</span>
      </GlassCard>
    </section>
  );
}
