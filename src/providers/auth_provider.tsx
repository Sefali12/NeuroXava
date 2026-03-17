"use client";

import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

type AuthStatus = "initial" | "authenticated" | "unauthenticated" | "authenticating" | "error";

interface AuthContextValue {
  status: AuthStatus;
  isGuest: boolean;
  continueAsGuest: () => Promise<void>;
  signOut: () => void;
  checkAuthStatus: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("initial");
  const [isGuest, setIsGuest] = useState(false);

  const checkAuthStatus = () => {
    const value = window.localStorage.getItem("isGuest") === "true";
    setIsGuest(value);
    setStatus(value ? "authenticated" : "unauthenticated");
  };

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const continueAsGuest = async () => {
    setStatus("authenticating");
    try {
      await fetch("/api/auth/guest", { method: "POST" });
      window.localStorage.setItem("isGuest", "true");
      setIsGuest(true);
      setStatus("authenticated");
    } catch {
      setStatus("error");
    }
  };

  const signOut = () => {
    window.localStorage.removeItem("isGuest");
    setIsGuest(false);
    setStatus("unauthenticated");
  };

  const value = useMemo(
    () => ({ status, isGuest, continueAsGuest, signOut, checkAuthStatus }),
    [status, isGuest]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
