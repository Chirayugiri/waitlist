import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, ChevronRight, Users } from "lucide-react";
import { initLandingAnimations } from "./animations/motion";
import { BrandMark } from "./components/BrandMark";
import { HeroCanvas } from "./components/HeroCanvas";
import { MagneticButton } from "./components/MagneticButton";
import { WaitlistForm } from "./components/WaitlistForm";
import { AdminDashboard } from "./components/AdminDashboard";
import { siteConfig, type DropItem } from "./config/site";
import { useWaitlistCount } from "./hooks/useWaitlistCount";
import type { WaitlistCreateResponse } from "./types/waitlist";

function LandingPage() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { count, setCount } = useWaitlistCount();
  const [selectedItems, setSelectedItems] = useState<DropItem[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    return initLandingAnimations(root);
  }, []);

  const scrollToForm = useCallback(() => {
    const el = document.getElementById("waitlist-form");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleToggleItem = useCallback((item: DropItem) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }, []);

  const handleSignupSuccess = useCallback(
    (result: WaitlistCreateResponse) => {
      setCount(result.position);
    },
    [setCount]
  );

  return (
    <div ref={rootRef} className="min-h-svh overflow-x-clip bg-black text-mist">
      <header className="absolute inset-x-0 top-0 z-20 px-3 pt-3 sm:px-8 sm:pt-7">
        <nav className="mx-auto flex max-w-7xl items-center justify-between" aria-label="Main navigation">
          <a href="#hero" className="flex items-center gap-2" aria-label="Revvault home">
            <BrandMark className="h-6 w-6 sm:h-7 sm:w-7" />
            <span className="font-display text-[10px] font-bold tracking-[0.1em] text-mist sm:text-xs">REVVAULT</span>
          </a>
          <div className="flex items-center gap-5">
            <button type="button" onClick={scrollToForm} className="min-h-10 rounded-full border border-white/20 px-3 py-2 font-mono text-[9px] uppercase tracking-[0.1em] text-mist transition-colors hover:border-hot/70 hover:bg-hot/10 sm:px-4 sm:text-[10px]">
              Get early access <ArrowUpRight className="ml-1 inline h-3 w-3" />
            </button>
          </div>
        </nav>
      </header>

      {/* Full-bleed hero with animated canvas atmosphere */}
      <section
        id="hero"
        className="relative flex min-h-[82svh] flex-col items-center justify-center px-4 pb-10 pt-20 text-center sm:min-h-[92svh] sm:px-8 sm:pb-16 sm:pt-24"
      >
        <HeroCanvas />

        <div className="relative z-10 mx-auto max-w-5xl">
          <div data-hero-item className="mb-6 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-mist backdrop-blur-md">
              <span className="status-dot-pulse h-1.5 w-1.5 rounded-full bg-hot" />
              {siteConfig.hero.badge} <span className="text-white/35">/</span> Drop 01
            </span>
          </div>

          <h1
            data-hero-item
            className="mt-5 font-display text-[clamp(2.15rem,11vw,6.6rem)] font-bold leading-[1.02] tracking-tightest text-mist sm:mt-6 sm:leading-[0.99]"
          >
            <span className="block">{siteConfig.hero.headlineStart}</span>
            <span className="block bg-gradient-to-r from-[#ff5258] via-[#C2141B] to-[#ff8589] bg-clip-text text-transparent">
              {siteConfig.hero.headlineAccent}
            </span>
          </h1>

          <p
            data-hero-item
            className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-mist/75 sm:text-base"
          >
            Limited-run essentials. Designed with intention, released in small batches.
            <span className="mt-1 block text-mist">Get in before the vault opens.</span>
          </p>

          <div
            data-hero-item
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          >
            <MagneticButton
              type="button"
              onClick={scrollToForm}
              className="rv-cta w-full rounded-full px-7 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.1em] text-white sm:w-auto"
            >
              <span>Join the waitlist</span>
              <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </MagneticButton>

            {count !== null && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3.5 py-2.5 font-mono text-[11px] tabular-nums text-mist backdrop-blur-md">
                <Users className="h-3.5 w-3.5 text-hot" />
                {count > 0 ? `${count.toLocaleString()}+ waiting` : "Early access open"}
              </span>
            )}
          </div>
        </div>

        {/* Subtle scroll-down hint */}
        <button
          type="button"
          onClick={scrollToForm}
          aria-label="Scroll to waitlist form"
          className="relative z-10 mt-12 inline-flex flex-col items-center gap-1 font-mono text-[10px] uppercase tracking-[0.18em] text-mist/60 transition-colors hover:text-mist"
        >
          <span>Scroll</span>
          <ChevronDown className="h-4 w-4" />
        </button>
      </section>

      <div className="rv-marquee overflow-hidden border-y border-white/10 bg-white/[0.025] py-3.5" aria-hidden="true">
        <div className="rv-marquee-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-7 pr-7">
              {siteConfig.marqueeItems.map((item) => (
                <span key={`${copy}-${item}`} className="flex items-center gap-7 font-mono text-[10px] uppercase tracking-[0.2em] text-mist/60">
                  {item}<span className="text-hot">✳</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <main>
      {/* Waitlist form */}
      <section
        id="waitlist-form"
        aria-label="Waitlist registration form"
        className="relative bg-black px-3 py-12 sm:px-6 sm:py-24"
      >
        <div className="mx-auto max-w-lg">
          <div data-reveal className="mb-6 text-center">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-hot">
              Drop 01 Waitlist
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-mist sm:text-3xl">
              Reserve your spot
            </h2>
            <p className="mt-1.5 text-xs text-ash sm:text-sm">
              Welcome to the revvault. We will only message you about our drops.
            </p>
          </div>

          <div data-reveal className="rv-panel relative rounded-2xl p-3 sm:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-px left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-hot/90 to-transparent"
            />
            <WaitlistForm
              selectedItems={selectedItems}
              onToggleItem={handleToggleItem}
              onSuccess={handleSignupSuccess}
            />
          </div>
        </div>
      </section>
      </main>

      <footer className="border-t border-white/10 px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <a href="#hero" className="flex items-center gap-2.5">
            <BrandMark className="h-5 w-5" />
            <span className="font-display text-[10px] font-bold tracking-wordmark text-mist">REVVAULT</span>
          </a>
          <p className="text-[11px] text-ash">© {siteConfig.brand.copyrightYear} Revvault. Built for the ones who know.</p>
          <a href="https://instagram.com/revvault" target="_blank" rel="noreferrer" className="font-mono text-[10px] uppercase tracking-[0.14em] text-mist/65 transition-colors hover:text-mist">Instagram <ArrowUpRight className="ml-1 inline h-3 w-3" /></a>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  if (window.location.pathname.replace(/\/$/, "") === "/dashboard") {
    return <AdminDashboard />;
  }

  return <LandingPage />;
}

export default App;
