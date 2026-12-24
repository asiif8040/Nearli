"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, Lock } from "lucide-react";
import { useAuth } from "./AuthContext";

export function RequireAuth({
  children,
  title = "Sign in to access your private Memories",
  description = "Your saved photos, scrapbook notes, letters, and artworks are protected by your NEARLI account.",
}: {
  children: React.ReactNode;
  title?: string;
  description?: string;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const loginHref = `/login?next=${encodeURIComponent(pathname || "/memories")}`;

  useEffect(() => {
    if (!loading && !user) {
      router.replace(loginHref);
    }
  }, [loading, user, router, loginHref]);

  if (loading) {
    return (
      <div className="pt-32 pb-24 flex min-h-[55vh] flex-col items-center justify-center gap-3 text-espresso">
        <Loader2 className="h-6 w-6 animate-spin text-[#C91670]" />
        <p className="text-sm text-[#756356]">Checking your session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-32 pb-24 px-4 flex min-h-[55vh] items-center justify-center">
        <div className="max-w-md w-full rounded-[28px] border border-sand bg-pure-white p-8 text-center shadow-editorial space-y-4">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5D5E5] text-[#C91670]">
            <Lock className="h-5 w-5" />
          </span>
          <h1 className="font-display text-2xl font-semibold text-espresso">{title}</h1>
          <p className="text-sm text-[#756356] leading-relaxed">{description}</p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2 justify-center">
            <Link
              href={loginHref}
              className="rounded-full bg-[#C91670] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#A6115B]"
            >
              Sign in
            </Link>
            <Link
              href={`/signup?next=${encodeURIComponent(pathname || "/memories")}`}
              className="rounded-full border border-sand bg-warm-ivory px-6 py-2.5 text-xs font-semibold text-espresso hover:border-[#C91670]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
