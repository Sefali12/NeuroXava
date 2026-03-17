export type EmotionType =
  | "happy"
  | "sad"
  | "anxious"
  | "calm"
  | "stressed"
  | "neutral"
  | "excited"
  | "angry";

export interface EmotionData {
  type: EmotionType;
  intensity: number;
  timestamp: string;
  note?: string;
}

export const emotionLabels: Record<EmotionType, string> = {
  happy: "Happy",
  sad: "Sad",
  anxious: "Anxious",
  calm: "Calm",
  stressed: "Stressed",
  neutral: "Neutral",
  excited: "Excited",
  angry: "Angry"
};

export const emotionEmojis: Record<EmotionType, string> = {
  happy: "😊",
  sad: "😢",
  anxious: "😰",
  calm: "😌",
  stressed: "😵",
  neutral: "😐",
  excited: "🤩",
  angry: "😠"
};

export const emotionSignals: Record<EmotionType, string[]> = {
  happy: ["Smile curve", "Relaxed brow", "Open eyes"],
  sad: ["Downturned lips", "Low gaze", "Tense eyelids"],
  anxious: ["Raised brows", "Tight jaw", "Fast blinking"],
  calm: ["Soft gaze", "Relaxed jaw", "Balanced breath"],
  stressed: ["Forehead tension", "Compressed lips", "Jaw pressure"],
  neutral: ["Minimal expression", "Balanced brow", "Steady eyes"],
  excited: ["Wide eyes", "Energetic smile", "Lifted cheeks"],
  angry: ["Brow contraction", "Lip compression", "Tight muscles"]
};

export function clampIntensity(value: number): number {
  return Math.max(0.5, Math.min(0.99, value));
}
