import { useState } from "react";
import type { Session } from "../types";

export const FOCAL_USERNAME = "focal";
export const DEFAULT_PASSWORD = "admin123";
const SESSION_KEY = "edu:session";
const PASSWORD_KEY = "edu:focalPassword";

export function getFocalPassword(): string {
  try {
    return localStorage.getItem(PASSWORD_KEY) || DEFAULT_PASSWORD;
  } catch {
    return DEFAULT_PASSWORD;
  }
}

export function setFocalPassword(pw: string): void {
  localStorage.setItem(PASSWORD_KEY, pw);
}

export function isFocalPasswordDefault(): boolean {
  return getFocalPassword() === DEFAULT_PASSWORD;
}

export function useAuth() {
  const [session, setSession] = useState<Session | null>(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  });

  const login = (s: Session) => {
    setSession(s);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    } catch {
      // ignore
    }
  };

  const logout = () => {
    setSession(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // ignore
    }
  };

  return { session, login, logout };
}
