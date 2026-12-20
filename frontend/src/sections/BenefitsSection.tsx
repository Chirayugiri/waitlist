import { Compass, Layers, ShieldCheck, Zap } from "lucide-react";
import { SpotlightCard } from "../components/SpotlightCard";
import { siteConfig } from "../config/site";

const iconMap = {
  Zap,
  ShieldCheck,
  Compass,
  Layers,
} as const;

export function BenefitsSection() {
  return (
    <section
      id="benefits"
      className="relative border-t border-line-subtle px-5 py-24 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div data-reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-blue">
            {siteConfig.benefits.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-primary sm:text-4xl">
            {siteConfig.benefits.heading}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">
            {siteConfig.benefits.subheading}
          </p>
        </div>

        <div
          data-benefits-grid
          className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4"
        >
          {siteConfig.benefits.items.map((item) => {
            const Icon = iconMap[item.icon];
            return (
              <div key={item.id} data-benefit-card className="h-full">
                <SpotlightCard className="group h-full p-6">
                  <div className="flex h-full flex-col">
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-subtle bg-white/[0.04] text-accent-blue transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-4 w-4" strokeWidth={1.8} />
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                        {item.tag}
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-lg font-medium tracking-tight text-ink-primary">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                      {item.description}
                    </p>
                  </div>
                </SpotlightCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
