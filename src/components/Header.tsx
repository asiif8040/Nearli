"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Sparkles, ArrowRight, Camera, Heart, Users, Compass, Gamepad2 } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  dropdown?: {
    title: string;
    description: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Explore",
    href: "/explore",
    dropdown: [
      {
        title: "All Activities",
        description: "Browse every game, prompt, and shared experience.",
        href: "/explore",
        icon: Compass,
      },
      {
        title: "Playable Games",
        description: "Ludo, Secret Word, Dots & Boxes, Tic-Tac-Toe & more.",
        href: "/explore?category=Competitive",
        icon: Gamepad2,
      },
      {
        title: "Virtual Dates",
        description: "Date wheel, questions, and evening rituals.",
        href: "/virtual-dates",
        icon: Heart,
      },
      {
        title: "Shared Memories",
        description: "Photobooth, drawing canvas, scrapbook & letters.",
        href: "/memories",
        icon: Camera,
      },
    ],
  },
  { label: "Games", href: "/explore?category=All#games" },
  { label: "Virtual Dates", href: "/virtual-dates" },
  { label: "Memories", href: "/memories" },
  { label: "For Friends", href: "/for-friends" },
  { label: "How It Works", href: "/how-it-works" },
];

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
  }, [pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    const base = href.split("?")[0].split("#")[0];
    if (base === "/") return pathname === "/";
    return pathname === base || pathname.startsWith(base + "/");
  };

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-ivory/92 backdrop-blur-md border-b border-border-warm shadow-[0_8px_30px_-20px_rgba(53,35,63,0.28)] py-3"
            : "bg-transparent py-5"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="NEARLI Home" className="focus:outline-none">
            <BrandLogo tone="dark" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 rounded-full bg-white/70 border border-border-warm/80 px-2 py-1.5 backdrop-blur-sm shadow-[0_4px_18px_-12px_rgba(53,35,63,0.2)]"
          >
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              const hasDropdown = Boolean(item.dropdown?.length);

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => hasDropdown && setActiveDropdown(item.label)}
                  onMouseLeave={() => hasDropdown && setActiveDropdown(null)}
                >
                  <Link
                    href={item.href}
                    className={cn(
                      "relative inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-200",
                      active
                        ? "text-plum"
                        : "text-muted hover:text-plum"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-blush/85 -z-10"
                      />
                    )}
                    <span>{item.label}</span>
                    {hasDropdown && (
                      <ChevronDown
                        className={cn(
                          "h-3.5 w-3.5 transition-transform duration-200",
                          activeDropdown === item.label && "rotate-180"
                        )}
                      />
                    )}
                  </Link>

                  <AnimatePresence>
                    {hasDropdown && activeDropdown === item.label && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.97 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                        className="absolute left-1/2 top-full pt-3 -translate-x-1/2 w-[340px]"
                      >
                        <div className="rounded-2xl border border-border-warm bg-white/98 p-2.5 shadow-float backdrop-blur-md">
                          {item.dropdown!.map((sub) => {
                            const Icon = sub.icon;
                            return (
                              <Link
                                key={sub.title}
                                href={sub.href}
                                className="group flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-ivory"
                              >
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blush/70 text-plum transition-colors group-hover:bg-plum group-hover:text-ivory">
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="flex flex-col">
                                  <span className="text-sm font-semibold text-plum">
                                    {sub.title}
                                  </span>
                                  <span className="text-xs leading-relaxed text-muted">
                                    {sub.description}
                                  </span>
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Right CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/start"
              className="group inline-flex items-center gap-2 rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-ivory shadow-[0_12px_28px_-14px_rgba(53,35,63,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-midnight active:translate-y-0"
            >
              <Sparkles className="h-3.5 w-3.5 text-coral transition-transform duration-300 group-hover:rotate-12" />
              <span>Start Together</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden relative flex h-11 w-11 items-center justify-center rounded-full border border-border-warm bg-white/85 text-plum shadow-sm backdrop-blur-sm transition hover:bg-blush/50"
          >
            <span className="sr-only">Toggle navigation</span>
            <div className="flex w-5 flex-col gap-[5px]">
              <span
                className={cn(
                  "block h-[1.8px] w-full rounded-full bg-plum transition-transform duration-300 origin-center",
                  mobileOpen && "translate-y-[6.8px] rotate-45"
                )}
              />
              <span
                className={cn(
                  "block h-[1.8px] w-full rounded-full bg-plum transition-opacity duration-200",
                  mobileOpen && "opacity-0"
                )}
              />
              <span
                className={cn(
                  "block h-[1.8px] w-full rounded-full bg-plum transition-transform duration-300 origin-center",
                  mobileOpen && "-translate-y-[6.8px] -rotate-45"
                )}
              />
            </div>
          </button>
        </div>
      </header>

      {/* Mobile Slide-In Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-midnight/40 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              aria-label="Mobile navigation"
              className="fixed right-0 top-0 bottom-0 z-50 flex w-[88%] max-w-sm flex-col bg-ivory border-l border-border-warm p-6 shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between pb-6 border-b border-border-warm">
                <BrandLogo tone="dark" showTagline />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border-warm bg-white text-plum"
                >
                  ✕
                </button>
              </div>

              <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * idx }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-medium transition-colors",
                        isActive(item.href)
                          ? "bg-blush text-plum"
                          : "text-plum/85 hover:bg-ivory-deep"
                      )}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 opacity-50" />
                    </Link>
                  </motion.div>
                ))}

                <div className="mt-6 rounded-2xl border border-border-warm bg-white/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                    Choose your vibe
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    <Link
                      href="/start?mode=couple"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-blush/80 px-3 py-2.5 text-xs font-semibold text-plum"
                    >
                      <Heart className="h-3.5 w-3.5 text-coral-deep" />
                      Couple Mode
                    </Link>
                    <Link
                      href="/start?mode=friends"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-lavender/45 px-3 py-2.5 text-xs font-semibold text-plum"
                    >
                      <Users className="h-3.5 w-3.5 text-plum" />
                      Friends Mode
                    </Link>
                  </div>
                </div>
              </nav>

              <div className="pt-5 border-t border-border-warm">
                <Link
                  href="/start"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-plum py-3.5 text-sm font-semibold text-ivory shadow-md"
                >
                  <Sparkles className="h-4 w-4 text-coral" />
                  <span>Start Together</span>
                </Link>
                <p className="mt-3 text-center text-xs text-muted">
                  Free to start · No installation · Made for two
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
