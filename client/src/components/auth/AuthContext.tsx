"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiFetch, parseApiJson } from "@/lib/apiClient";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  city?: string;
  avatarUrl?: string;
  emailVerified: boolean;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<AuthUser | null>;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (payload: {
    email: string;
    password: string;
    name: string;
    city?: string;
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const res = await apiFetch("/api/auth/session", { method: "GET", cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const { data } = await parseApiJson<{ authenticated?: boolean; user?: AuthUser | null }>(res);
      const nextUser = data?.user ?? null;
      setUser(nextUser);
      return nextUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      const { data } = await parseApiJson<{ user?: AuthUser; error?: string }>(res);
      if (!res.ok || !data?.user) {
        return { ok: false, error: data?.error || "Invalid email or password." };
      }
      setUser(data.user);
      return { ok: true };
    } catch {
      return { ok: false, error: "Could not reach the NEARLI server. Please try again." };
    }
  }, []);

  const signup = useCallback(
    async (payload: {
      email: string;
      password: string;
      name: string;
      city?: string;
    }): Promise<AuthResult> => {
      try {
        const res = await apiFetch("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        const { data } = await parseApiJson<{ user?: AuthUser; error?: string }>(res);
        if (!res.ok || !data?.user) {
          return { ok: false, error: data?.error || "Could not create your account." };
        }
        setUser(data.user);
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not reach the NEARLI server. Please try again." };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors when clearing local auth state
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
