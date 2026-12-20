import { ArrowRight, Lock, Users } from "lucide-react";
import { useState, type FormEvent } from "react";
import { MagneticButton } from "../components/MagneticButton";
import { ProductPreview } from "../components/ProductPreview";
import { siteConfig } from "../config/site";

interface HeroSectionProps {
  waitlistCount: number | null;
  onStartSignup: (email: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function HeroSection({ waitlistCount, onStartSignup }: HeroSectionProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Enter your email to reserve early access.");
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    onStartSignup(trimmed);
  };

  return (
    <section id="top" className="relative px-5 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
      <div className="mx-auto max-w-4xl text-center">
        {/* Announcement Badge */}
        <div data-hero-item className="mb-7 flex justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-line-subtle bg-white/[0.03] px-3.5 py-1 text-xs text-ink-secondary backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-blue" />
            <span className="font-mono tracking-wide">{siteConfig.hero.badge}</span>
          </div>
        </div>

        {/* Display Headline */}
        <h1
          data-hero-item
          className="font-display text-[clamp(2.5rem,6.8vw,5.25rem)] font-semibold leading-[1.03] tracking-tightest text-ink-primary"
        >
          <span className="block">{siteConfig.hero.headlineLine1}</span>
          <span className="block bg-gradient-to-b from-white via-white/95 to-white/55 bg-clip-text text-transparent">
            {siteConfig.hero.headlineLine2}
          </span>
        </h1>

        {/* Supporting Description */}
        <p
          data-hero-item
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg"
        >
          {siteConfig.hero.description}
        </p>

        {/* Inline Email Capture */}
        <form
          data-hero-item
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-9 max-w-lg"
        >
          <div
            className="input-shell flex flex-col gap-2 rounded-2xl p-1.5 sm:flex-row sm:items-center"
            data-invalid={Boolean(error)}
          >
            <label htmlFor="hero-email" className="sr-only">
              Email address
            </label>
            <input
              id="hero-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (error) setError(null);
              }}
              placeholder={siteConfig.hero.emailPlaceholder}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "hero-email-error" : "hero-privacy-note"}
              className="w-full flex-1 rounded-xl bg-transparent px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted focus:outline-none"
            />
            <MagneticButton
              type="submit"
              className="w-full shrink-0 rounded-xl bg-ink-primary px-5 py-2.5 text-sm font-semibold text-canvas shadow-[0_8px_24px_-8px_rgba(79,124,255,0.5)] transition-colors hover:bg-white sm:w-auto"
            >
              <span>{siteConfig.hero.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </MagneticButton>
          </div>

          {error && (
            <p id="hero-email-error" role="alert" className="mt-2 text-left text-xs text-red-400 sm:pl-2">
              {error}
            </p>
          )}

          {/* Privacy note + Optional live DB counter */}
          <div
            id="hero-privacy-note"
            className="mt-4 flex flex-col items-center justify-center gap-2 text-xs text-ink-muted sm:flex-row sm:gap-4"
          >
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3 w-3" />
              {siteConfig.hero.privacyNote}
            </span>
          </div>

          {waitlistCount !== null && (
            <div className="mt-5 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-line-subtle bg-white/[0.025] px-3 py-1 font-mono text-[11px] tabular-nums text-ink-secondary">
                <Users className="h-3.5 w-3.5 text-accent-blue" />
                {waitlistCount > 0
                  ? `${waitlistCount.toLocaleString()} ${waitlistCount === 1 ? "builder" : "builders"} on the waitlist`
                  : "Be among the first to join"}
              </span>
            </div>
          )}
        </form>
      </div>

      {/* Tasteful architectural UI frame preview */}
      <ProductPreview />
    </section>
  );
}
