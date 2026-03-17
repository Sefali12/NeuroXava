import { EmotionType } from "@/src/models/emotion-model";
import { emotionHistoryStore, therapyByEmotion, wellnessScore } from "@/src/services/mock-db";
import { NextResponse } from "next/server";

const pool: EmotionType[] = ["happy", "sad", "anxious", "calm", "stressed", "neutral", "excited", "angry"];

export async function POST() {
  const emotion = pool[Math.floor(Math.random() * pool.length)];
  const intensity = Math.min(0.99, Math.max(0.5, 0.55 + Math.random() * 0.4));
  const item = {
    type: emotion,
    intensity,
    timestamp: new Date().toISOString()
  };
  emotionHistoryStore.unshift(item);
  return NextResponse.json({ item, wellnessScore: wellnessScore(), suggestions: therapyByEmotion[emotion] ?? [] });
}
