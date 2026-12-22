import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Preferences",
  description: "Cookie and local storage preferences on NEARLI.",
};

export default function CookiesPage() {
  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
          Legal
        </p>
        <h1 className="font-display text-4xl font-medium text-plum">
          Cookie Preferences
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-muted">
          <p>
            NEARLI does not use third-party advertising trackers or cross-site marketing cookies in this build.
          </p>
          <p>
            We use essential browser storage (<code className="font-mono text-xs text-plum">sessionStorage</code> and <code className="font-mono text-xs text-plum">localStorage</code>) strictly to remember your active room seat, Digital Scrapbook entries, Meeting Countdown date, and Open When Letters on your own device.
          </p>
        </div>
      </div>
    </div>
  );
}
