import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for using the NEARLI platform.",
};

export default function TermsPage() {
  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
          Legal
        </p>
        <h1 className="font-display text-4xl font-medium text-plum">
          Terms of Service
        </h1>
        <div className="space-y-4 text-sm leading-relaxed text-muted">
          <p>
            By using NEARLI, you agree to use private rooms, games, and shared tools respectfully and lawfully. Only invite people you know and trust to your private room link.
          </p>
          <p>
            NEARLI is provided &ldquo;as is&rdquo; without warranties of uninterrupted uptime. In this starter configuration, in-memory rooms reset when the server restarts or after 24 hours.
          </p>
        </div>
      </div>
    </div>
  );
}
