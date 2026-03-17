import { EmotionData, EmotionType, clampIntensity } from "@/src/models/emotion-model";

const pool: EmotionType[] = ["happy", "sad", "anxious", "calm", "stressed", "neutral", "excited", "angry"];

export async function analyzeFaceFrame(): Promise<EmotionData> {
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const intensity = clampIntensity(0.55 + Math.random() * 0.4);

  return {
    type: picked,
    intensity,
    timestamp: new Date().toISOString()
  };
}
