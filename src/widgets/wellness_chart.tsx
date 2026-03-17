"use client";

import { EmotionData } from "@/src/models/emotion-model";
import { Area, AreaChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type WellnessChartProps = {
  history: EmotionData[];
};

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function WellnessChart({ history }: WellnessChartProps) {
  const now = new Date();
  const points = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (6 - index));

    const dayEntries = history.filter((item) => {
      const itemDate = new Date(item.timestamp);
      return itemDate.toDateString() === date.toDateString();
    });

    const avg = dayEntries.length
      ? dayEntries.reduce((sum, item) => sum + item.intensity * 100, 0) / dayEntries.length
      : 68 + index * 2;

    return {
      day: days[date.getDay()],
      score: Math.round(avg)
    };
  });

  return (
    <div className="chart-shell">
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={points}>
          <defs>
            <linearGradient id="wellness" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6C63FF" stopOpacity={0.5} />
              <stop offset="100%" stopColor="#00D9FF" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="day" stroke="#78909C" />
          <YAxis domain={[0, 100]} stroke="#78909C" />
          <Tooltip />
          <Area type="monotone" dataKey="score" fill="url(#wellness)" stroke="none" />
          <Line type="monotone" dataKey="score" stroke="#6C63FF" strokeWidth={3} dot={{ r: 4, fill: "#6C63FF", stroke: "#fff", strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
