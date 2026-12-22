import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How NEARLI handles private rooms, camera permissions, and local browser storage transparently.",
};

export default function PrivacyPage() {
  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
          Legal
        </p>
        <h1 className="font-display text-4xl font-medium text-plum">
          Privacy Policy
        </h1>
        <div className="space-y-5 text-sm leading-relaxed text-muted">
          <p>
            NEARLI is built with a transparent, minimal-data approach. Here is accurately how this application handles your data:
          </p>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-plum">
              1. Private rooms
            </h2>
            <p>
              Private rooms are generated with a random 6-character code and a cryptographically random invitation token checked using timing-safe comparison. Room capacity is strictly capped at two participants on the server. Rooms automatically expire after 24 hours.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-plum">
              2. Camera &amp; Photobooth
            </h2>
            <p>
              Your browser only requests camera access when you click &ldquo;Enable Camera&rdquo; inside the Photobooth. Video streams are rendered locally inside your browser tab and snapshots are exported directly to your device as PNG files — nothing is uploaded to a remote server in the default setup.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-plum">
              3. Scrapbook, Countdown &amp; Letters
            </h2>
            <p>
              In the default local configuration, Digital Scrapbook entries, Meeting Countdowns, and Open When Letters are saved in your browser&apos;s <code className="font-mono text-xs text-plum">localStorage</code>. Clearing your browser site data removes them.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-display text-xl font-medium text-plum">
              4. Encryption accuracy
            </h2>
            <p>
              Always deploy behind HTTPS in production so transport traffic is TLS-encrypted. We do not claim end-to-end encryption (E2EE) on server-mediated room chat unless dedicated client-side key exchange is added.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
