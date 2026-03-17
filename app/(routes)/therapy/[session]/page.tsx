import { notFound } from "next/navigation";
import { BodyScanScreen } from "@/src/screens/therapy_sessions/body_scan_screen";
import { BreathingSessionScreen } from "@/src/screens/therapy_sessions/breathing_session_screen";
import { CbtSessionScreen } from "@/src/screens/therapy_sessions/cbt_session_screen";
import { JournalSessionScreen } from "@/src/screens/therapy_sessions/journal_session_screen";
import { MindfulWalkScreen } from "@/src/screens/therapy_sessions/mindful_walk_screen";
import { SoundTherapyScreen } from "@/src/screens/therapy_sessions/sound_therapy_screen";

const sessionMap = {
  breathing: BreathingSessionScreen,
  "body-scan": BodyScanScreen,
  cbt: CbtSessionScreen,
  journal: JournalSessionScreen,
  sound: SoundTherapyScreen,
  "mindful-walk": MindfulWalkScreen
} as const;

export default async function Page({ params }: { params: Promise<{ session: string }> }) {
  const { session } = await params;
  const Component = sessionMap[session as keyof typeof sessionMap];
  if (!Component) return notFound();
  return <Component />;
}
