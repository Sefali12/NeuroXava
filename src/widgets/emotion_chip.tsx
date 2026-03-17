import { EmotionData, emotionEmojis, emotionLabels } from "@/src/models/emotion-model";

function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min}m ago`;
  const hrs = Math.floor(min / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function EmotionChip({ emotion }: { emotion: EmotionData }) {
  return (
    <div className={`emotion-chip emotion-${emotion.type}`}>
      <span className="emoji">{emotionEmojis[emotion.type]}</span>
      <span>{emotionLabels[emotion.type]}</span>
      <span className="time">{relativeTime(emotion.timestamp)}</span>
    </div>
  );
}
