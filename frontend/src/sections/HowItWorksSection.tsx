import { siteConfig } from "../config/site";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative border-t border-line-subtle px-5 py-24 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div data-reveal className="max-w-xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-blue">
            {siteConfig.howItWorks.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
            {siteConfig.howItWorks.heading}
          </h2>
        </div>

        <div data-steps-container className="relative mt-14">
          {/* Thin horizontal animated connector on desktop */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[19px] hidden h-px bg-line-subtle md:block"
          />
          <div
            data-step-line
            aria-hidden="true"
            className="absolute left-0 right-0 top-[19px] hidden h-px bg-gradient-to-r from-accent-blue/80 via-accent-violet/60 to-transparent md:block"
          />

          <ol className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {siteConfig.howItWorks.steps.map((step) => (
              <li key={step.index} data-step-item className="relative">
                <div className="flex items-center gap-4 md:block">
                  <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-surface font-mono text-xs font-medium text-ink-primary">
                    {step.index}
                  </span>
                  <div className="h-px flex-1 bg-line-subtle md:hidden" aria-hidden="true" />
                </div>

                <h3 className="mt-5 font-display text-xl font-medium tracking-tight text-ink-primary">
                  {step.title}
                </h3>
                <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-ink-secondary">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
