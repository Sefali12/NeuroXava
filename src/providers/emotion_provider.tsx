"use client";

import { EmotionData, EmotionType } from "@/src/models/emotion-model";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

interface EmotionContextValue {
  currentEmotion: EmotionData | null;
  emotionHistory: EmotionData[];
  isAnalyzing: boolean;
  wellnessScore: number;
  streakDays: number;
  isBlockchainSynced: boolean;
  startAnalyzing: () => void;
  stopAnalyzing: () => void;
  setCurrentEmotion: (emotion: EmotionData) => void;
  detectEmotion: () => Promise<EmotionData>;
  getEmotionDistribution: () => Record<EmotionType, number>;
  getMostFrequentEmotion: () => EmotionType;
}

const EmotionContext = createContext<EmotionContextValue | null>(null);

const defaultEmotion: EmotionData = {
  type: "neutral",
  intensity: 0.7,
  timestamp: new Date().toISOString()
};

export function EmotionProvider({ children }: { children: ReactNode }) {
  const [currentEmotion, setCurrentEmotionState] = useState<EmotionData | null>(defaultEmotion);
  const [emotionHistory, setEmotionHistory] = useState<EmotionData[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [wellnessScore, setWellnessScore] = useState(78);
  const [streakDays, setStreakDays] = useState(7);
  const [isBlockchainSynced] = useState(true);

  useEffect(() => {
    const init = async () => {
      const [history, wellness, streak] = await Promise.all([
        fetch("/api/emotions/history").then((r) => r.json()),
        fetch("/api/wellness-score").then((r) => r.json()),
        fetch("/api/user/streak").then((r) => r.json())
      ]);
      setEmotionHistory(history.items ?? []);
      setWellnessScore(wellness.score ?? 78);
      setStreakDays(streak.days ?? 7);
    };

    void init();
  }, []);

  const startAnalyzing = () => setIsAnalyzing(true);
  const stopAnalyzing = () => setIsAnalyzing(false);

  const setCurrentEmotion = (emotion: EmotionData) => {
    setCurrentEmotionState(emotion);
    setEmotionHistory((prev) => [emotion, ...prev].slice(0, 30));
  };

  const detectEmotion = async () => {
    setIsAnalyzing(true);
    const result = await fetch("/api/emotions/scan", { method: "POST" }).then((r) => r.json());
    const emotion = result.item as EmotionData;
    setCurrentEmotion(emotion);
    setWellnessScore(result.wellnessScore ?? wellnessScore);
    setIsAnalyzing(false);
    return emotion;
  };

  const getEmotionDistribution = (): Record<EmotionType, number> => {
    const base: Record<EmotionType, number> = {
      happy: 0,
      sad: 0,
      anxious: 0,
      calm: 0,
      stressed: 0,
      neutral: 0,
      excited: 0,
      angry: 0
    };

    for (const item of emotionHistory) base[item.type] += 1;
    return base;
  };

  const getMostFrequentEmotion = (): EmotionType => {
    const distribution = getEmotionDistribution();
    let winner: EmotionType = "neutral";
    let max = -1;
    for (const key of Object.keys(distribution) as EmotionType[]) {
      if (distribution[key] > max) {
        max = distribution[key];
        winner = key;
      }
    }
    return winner;
  };

  const value = useMemo(
    () => ({
      currentEmotion,
      emotionHistory,
      isAnalyzing,
      wellnessScore,
      streakDays,
      isBlockchainSynced,
      startAnalyzing,
      stopAnalyzing,
      setCurrentEmotion,
      detectEmotion,
      getEmotionDistribution,
      getMostFrequentEmotion
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentEmotion, emotionHistory, isAnalyzing, wellnessScore, streakDays, isBlockchainSynced]
  );

  return <EmotionContext.Provider value={value}>{children}</EmotionContext.Provider>;
}

export function useEmotion() {
  const context = useContext(EmotionContext);
  if (!context) throw new Error("useEmotion must be used inside EmotionProvider");
  return context;
}
