import React from "react";
import type { Metadata } from "next";
import { SignupClient } from "@/components/auth/SignupClient";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a NEARLI account to keep your shared memories, letters, and artworks.",
  robots: { index: false, follow: false },
};

export default function SignupPage() {
  return <SignupClient />;
}
