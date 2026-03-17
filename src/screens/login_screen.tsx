"use client";

import { useAuth } from "@/src/providers/auth_provider";
import { GlassCard } from "@/src/widgets/glass_card";
import { useRouter } from "next/navigation";

export function LoginScreen() {
  const { continueAsGuest, status } = useAuth();
  const router = useRouter();

  return (
    <section className="centered page">
      <GlassCard style={{ width: "min(520px, 100%)", textAlign: "center" }}>
        <h1 className="title">NeuroXava</h1>
        <p className="subtitle">Continue as guest to begin emotional wellness tracking.</p>
        <button
          className="button"
          onClick={async () => {
            await continueAsGuest();
            router.replace("/home");
          }}
          style={{ marginTop: 16, width: "100%" }}
          disabled={status === "authenticating"}
        >
          {status === "authenticating" ? "Signing in..." : "Continue as Guest"}
        </button>
      </GlassCard>
    </section>
  );
}
