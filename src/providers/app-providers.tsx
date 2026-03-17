"use client";

import { ReactNode } from "react";
import { AuthProvider } from "@/src/providers/auth_provider";
import { EmotionProvider } from "@/src/providers/emotion_provider";
import { ThemeProvider } from "@/src/providers/theme_provider";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <EmotionProvider>{children}</EmotionProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
