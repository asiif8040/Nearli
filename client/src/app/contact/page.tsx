import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the NEARLI team.",
};

export default function ContactPage() {
  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
          Contact
        </p>
        <h1 className="font-display text-4xl font-medium text-plum">
          Say hello to NEARLI
        </h1>
        <p className="text-base leading-relaxed text-muted">
          Have a game idea, partnership inquiry, or feedback on your experience? Email us at{" "}
          <a
            href="mailto:hello@nearli.app"
            className="font-semibold text-plum underline decoration-coral underline-offset-4"
          >
            hello@nearli.app
          </a>
          .
        </p>
        <p className="text-sm text-muted">
          Before reaching out, you might also find quick answers in our{" "}
          <Link href="/#faq" className="font-semibold text-plum underline">
            FAQ section
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
