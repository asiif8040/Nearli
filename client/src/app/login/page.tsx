import React from "react";
import type { Metadata } from "next";
import { LoginClient } from "@/components/auth/LoginClient";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to access your saved NEARLI memories, letters, and artworks.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return <LoginClient />;
}
