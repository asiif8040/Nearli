"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { useRoomSession } from "./room/RoomSessionContext";
import { useAuth } from "./auth/AuthContext";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  dropdown?: { label: string; href: string; meta: string }[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Explore",
    href: "/explore",
    dropdown: [
      { label: "All Experiences", href: "/explore", meta: "Full catalog" },
      { label: "Games for Two", href: "/explore?category=All#games", meta: "8 playable" },
      { label: "Virtual Dates", href: "/virtual-dates", meta: "Spin & ask" },
      { label: "Shared Memories", href: "/memories", meta: "Studio tools" },
    ],
  },
  { label: "Games", href: "/explore?category=All#games" },
  { label: "Dates", href: "/virtual-dates" },
  { label: "Memories", href: "/memories" },
  { label: "Friends", href: "/for-friends" },
  { label: "How It Works", href: "/how-it-works" },
];

export function Header() {
  const pathname = usePathname();
  const { session, getRoomHref } = useRoomSession();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const threshold = pathname === "/" ? Math.max(420, window.innerHeight * 0.72) : 28;
      setScrolled(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDrop(null);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  if (pathname === "/border-beam") return null;

  const isActive = (href: string) => {
    const base = href.split("?")[0].split("#")[0];
    if (base === "/") return pathname === "/";
    return pathname === base || pathname.startsWith(base + "/");
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 overflow-visible transition-all duration-300",
          scrolled || pathname !== "/"
            ? "py-3 shadow-sm border-b border-sand/50 bg-warm-ivory/82 backdrop-blur-md"
            : "py-5 bg-transparent"
        )}
      >
        <div className="relative z-10 mx-auto flex max-w-[1400px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link href="/" aria-label="NEARLI Home" className="focus:outline-none">
            <BrandLogo tone="dark" />
          </Link>

          {/* Swiss Minimal Desktop Nav */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              const hasDrop = Boolean(item.dropdown?.length);

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => hasDrop && setOpenDrop(item.label)}
                  onMouseLeave={() => hasDrop && setOpenDrop(null)}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "group relative inline-flex items-center gap-1 py-1.5 text-[13px] font-medium tracking-[0.02em] transition-colors",
                      active ? "text-[#C91670]" : "text-muted-brown hover:text-espresso"
                    )}
                  >
                    <span>{item.label}</span>
                    {hasDrop && (
                      <ChevronDown
                        className={cn(
                          "h-3 w-3 transition-transform duration-200",
                          openDrop === item.label && "rotate-180"
                        )}
                      />
                    )}
                    {/* Active / Hover hairline underline */}
                    <span
                      className={cn(
                        "absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#C91670] origin-left transition-transform duration-300",
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      )}
                    />
                  </Link>

                  <AnimatePresence>
                    {hasDrop && openDrop === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="absolute left-0 top-full pt-3 w-[240px]"
                      >
                        <div className="border border-sand bg-warm-ivory p-2 shadow-editorial">
                          {item.dropdown!.map((sub) => (
                            <Link
                              key={sub.label}
                              href={sub.href}
                              className="group flex items-center justify-between px-3 py-2.5 text-[13px] text-espresso transition-colors hover:bg-soft-nude/70"
                            >
                              <span className="font-medium">{sub.label}</span>
                              <span className="text-[10px] uppercase tracking-[0.12em] text-muted-brown">
                                {sub.meta}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Primary Action */}
          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <button
                type="button"
                onClick={() => void logout()}
                className="text-[12.5px] font-medium text-muted-brown hover:text-espresso transition"
                title={`Signed in as ${user.email}`}
              >
                Sign out ({user.name.split(" ")[0]})
              </button>
            ) : (
              <Link
                href="/login"
                className="text-[12.5px] font-medium text-muted-brown hover:text-espresso transition"
              >
                Sign in
              </Link>
            )}
            <Link
              href={session ? getRoomHref() : "/start"}
              className="group inline-flex items-center gap-2 rounded-full bg-[#C91670] px-5 py-2.5 text-[12.5px] font-medium tracking-[0.03em] text-pure-white shadow-[0_10px_24px_-12px_rgba(201,22,112,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A6115B] active:scale-[0.98]"
            >
              {session && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#A9E8EE] animate-pulse" />
              )}
              <span>{session ? "Enter Your Room" : "Start Together"}</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-full border border-sand text-espresso"
          >
            <div className="flex w-4 flex-col gap-[5px]">
              <span
                className={cn(
                  "block h-[1.5px] w-full bg-espresso transition-transform duration-300 origin-center",
                  mobileOpen && "translate-y-[6.5px] rotate-45"
                )}
              />
              <span
                className={cn(
                  "block h-[1.5px] w-full bg-espresso transition-transform duration-300 origin-center",
                  mobileOpen && "-translate-y-[0.5px] -rotate-45"
                )}
              />
            </div>
          </button>
        </div>
      </header>

      {/* Mobile Full-Height Swiss Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-40 flex flex-col bg-warm-ivory pt-24 pb-8 px-6 lg:hidden"
          >
            <nav className="flex flex-1 flex-col divide-y divide-sand/60 border-t border-b border-sand/60">
              {[{ label: "Home", href: "/" }, ...NAV_ITEMS].map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * idx }}
                >
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between py-5 font-display text-2xl font-medium text-espresso"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-5 w-5 text-taupe" />
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="mt-8 space-y-3">
              <Link
                href="/start"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C91670] py-4 text-sm font-medium text-pure-white shadow-sm"
              >
                <span>Start Together</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <p className="text-center text-[11px] uppercase tracking-[0.14em] text-muted-brown">
                Couple &amp; Friends Mode · Made for two
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
