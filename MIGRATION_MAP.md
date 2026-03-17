# NeuroXava Dart -> Next.js Migration Map

This folder contains a one-to-one stack migration from Flutter/Dart to React + Next.js (App Router), preserving logic flow and structure as closely as web compatibility allows.

## File Mapping

| Dart file | Next.js / React target |
|---|---|
| `lib/main.dart` | `app/layout.tsx`, `app/page.tsx`, `src/providers/app-providers.tsx` |
| `lib/firebase_options.dart` | `.env.example` (NEXT_PUBLIC_FIREBASE_* variables) |
| `lib/models/emotion_model.dart` | `src/models/emotion-model.ts` |
| `lib/providers/auth_provider.dart` | `src/providers/auth_provider.tsx` |
| `lib/providers/emotion_provider.dart` | `src/providers/emotion_provider.tsx` |
| `lib/providers/theme_provider.dart` | `src/providers/theme_provider.tsx` |
| `lib/theme/app_theme.dart` | `src/theme/app-theme.ts`, `app/globals.css` |
| `lib/services/face_analyzer.dart` | `src/services/face-analyzer.ts` |
| `lib/services/web_scanner.dart` | `src/services/web-scanner.ts` |
| `lib/services/web_scanner_stub.dart` | Integrated fallback logic in `src/services/web-scanner.ts` |
| `lib/widgets/glass_card.dart` | `src/widgets/glass_card.tsx` |
| `lib/widgets/emotion_chip.dart` | `src/widgets/emotion_chip.tsx` |
| `lib/widgets/wellness_chart.dart` | `src/widgets/wellness_chart.tsx` |
| `lib/screens/splash_screen.dart` | `src/screens/splash_screen.tsx`, `app/splash/page.tsx` |
| `lib/screens/onboarding_screen.dart` | `src/screens/onboarding_screen.tsx`, `app/onboarding/page.tsx` |
| `lib/screens/login_screen.dart` | `src/screens/login_screen.tsx`, `app/login/page.tsx` |
| `lib/screens/main_navigation.dart` | `src/widgets/main_navigation.tsx` |
| `lib/screens/home_screen.dart` | `src/screens/home_screen.tsx`, `app/(routes)/home/page.tsx` |
| `lib/screens/emotion_scan_screen.dart` | `src/screens/emotion_scan_screen.tsx`, `app/(routes)/scan/page.tsx` |
| `lib/screens/therapy_screen.dart` | `src/screens/therapy_screen.tsx`, `app/(routes)/therapy/page.tsx` |
| `lib/screens/therapy_session_screen.dart` | `src/screens/therapy_session_screen.tsx` |
| `lib/screens/health_passport_screen.dart` | `src/screens/health_passport_screen.tsx`, `app/(routes)/passport/page.tsx` |
| `lib/screens/profile_screen.dart` | `src/screens/profile_screen.tsx`, `app/(routes)/profile/page.tsx` |
| `lib/screens/therapy_sessions/breathing_session_screen.dart` | `src/screens/therapy_sessions/breathing_session_screen.tsx`, `app/(routes)/therapy/[session]/page.tsx` |
| `lib/screens/therapy_sessions/body_scan_screen.dart` | `src/screens/therapy_sessions/body_scan_screen.tsx`, `app/(routes)/therapy/[session]/page.tsx` |
| `lib/screens/therapy_sessions/cbt_session_screen.dart` | `src/screens/therapy_sessions/cbt_session_screen.tsx`, `app/(routes)/therapy/[session]/page.tsx` |
| `lib/screens/therapy_sessions/journal_session_screen.dart` | `src/screens/therapy_sessions/journal_session_screen.tsx`, `app/(routes)/therapy/[session]/page.tsx` |
| `lib/screens/therapy_sessions/sound_therapy_screen.dart` | `src/screens/therapy_sessions/sound_therapy_screen.tsx`, `app/(routes)/therapy/[session]/page.tsx` |
| `lib/screens/therapy_sessions/mindful_walk_screen.dart` | `src/screens/therapy_sessions/mindful_walk_screen.tsx`, `app/(routes)/therapy/[session]/page.tsx` |

## API Route Mapping

| Behavior | Next.js API route |
|---|---|
| Guest auth | `app/api/auth/guest/route.ts` |
| Scan emotion | `app/api/emotions/scan/route.ts` |
| Emotion history | `app/api/emotions/history/route.ts` |
| Save CBT session | `app/api/therapy/cbt-session/route.ts` |
| Save/List journal | `app/api/therapy/journal-entry/route.ts` |
| Wellness score | `app/api/wellness-score/route.ts` |
| Streak days | `app/api/user/streak/route.ts` |
| Blockchain sync | `app/api/blockchain/sync-status/route.ts` |
| User settings | `app/api/user/settings/route.ts` |

## Run

```bash
npm install
npm run dev
```

## Vercel

`vercel.json` is included with framework set to Next.js.
