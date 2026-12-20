import { WaitlistForm } from "../components/WaitlistForm";
import { siteConfig } from "../config/site";
import type { WaitlistCreateResponse } from "../types/waitlist";

interface FinalCtaSectionProps {
  onSuccess: (result: WaitlistCreateResponse) => void;
}

export function FinalCtaSection({ onSuccess }: FinalCtaSectionProps) {
  return (
    <section
      id="join"
      className="relative border-t border-line-subtle px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-2xl">
        <div data-reveal className="text-center">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-blue">
            {siteConfig.finalCta.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-primary sm:text-5xl">
            {siteConfig.finalCta.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-ink-secondary">
            {siteConfig.finalCta.description}
          </p>
        </div>

        <div data-reveal className="glass-panel relative mt-10 rounded-3xl p-6 sm:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-px left-1/2 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-accent-blue/65 to-transparent"
          />
          <WaitlistForm onSuccess={onSuccess} submitLabel="Join the Waitlist" />
        </div>
      </div>
    </section>
  );
}
