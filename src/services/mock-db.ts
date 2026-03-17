import { EmotionData, EmotionType } from "@/src/models/emotion-model";

export interface JournalEntry {
  id: string;
  text: string;
  mood: EmotionType;
  category: string;
  timestamp: string;
}

export interface CbtSession {
  id: string;
  activatingEvent: string;
  belief: string;
  consequence: string;
  distortions: string[];
  evidenceFor: string;
  evidenceAgainst: string;
  balancedThought: string;
  timestamp: string;
}

const now = Date.now();

export const emotionHistoryStore: EmotionData[] = [
  { type: "calm", intensity: 0.81, timestamp: new Date(now - 3600_000).toISOString() },
  { type: "happy", intensity: 0.85, timestamp: new Date(now - 7200_000).toISOString() },
  { type: "anxious", intensity: 0.68, timestamp: new Date(now - 10800_000).toISOString() },
  { type: "neutral", intensity: 0.7, timestamp: new Date(now - 14400_000).toISOString() },
  { type: "stressed", intensity: 0.62, timestamp: new Date(now - 18000_000).toISOString() }
];

export const journalStore: JournalEntry[] = [];
export const cbtStore: CbtSession[] = [];

export const userSettings = {
  isDark: true,
  notifications: true,
  language: "English"
};

export function wellnessScore(): number {
  if (!emotionHistoryStore.length) return 78;
  const avg = emotionHistoryStore.reduce((s, e) => s + e.intensity, 0) / emotionHistoryStore.length;
  return Math.round(avg * 100);
}

export function streakDays(): number {
  return 7;
}

export const therapyByEmotion: Record<EmotionType, string[]> = {
  happy: ["mindful-walk", "journal"],
  sad: ["sound", "journal", "cbt"],
  anxious: ["breathing", "body-scan", "sound"],
  calm: ["mindful-walk", "body-scan"],
  stressed: ["breathing", "body-scan", "cbt"],
  neutral: ["journal", "mindful-walk"],
  excited: ["mindful-walk", "breathing"],
  angry: ["breathing", "cbt", "body-scan"]
};
