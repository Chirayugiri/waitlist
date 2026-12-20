import { Menu, X } from "lucide-react";
import { useState } from "react";
import { BrandMark } from "../components/BrandMark";
import { siteConfig } from "../config/site";
import { useScrolled } from "../hooks/useScrolled";

interface NavbarProps {
  onJoinClick: () => void;
}

export function Navbar({ onJoinClick }: NavbarProps) {
  const scrolled = useScrolled(16);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-line-subtle bg-canvas/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8"
      >
        {/* Left: Brand + Coming Soon indicator */}
        <div className="flex items-center gap-3.5">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-ink-primary transition-opacity hover:opacity-90"
          >
            <BrandMark className="h-6 w-6" />
            <span className="font-display text-base font-semibold tracking-tight">
              {siteConfig.brand.name}
            </span>
          </a>

          <span className="hidden h-4 w-px bg-line-subtle sm:inline-block" aria-hidden="true" />

          <span className="hidden items-center gap-1.5 rounded-full border border-line-subtle bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-ink-secondary sm:inline-flex">
            <span className="status-dot-pulse h-1.5 w-1.5 rounded-full bg-accent-blue" />
            {siteConfig.brand.statusLabel}
          </span>
        </div>

        {/* Center: Minimal links */}
        <ul className="hidden items-center gap-7 md:flex">
          {siteConfig.navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-sm text-ink-secondary transition-colors hover:text-ink-primary"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right: CTA + mobile toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onJoinClick}
            className="rounded-lg border border-line-strong bg-white/[0.06] px-3.5 py-1.5 text-sm font-medium text-ink-primary transition-all hover:border-white/25 hover:bg-white/[0.11]"
          >
            Join Waitlist
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-lg p-1.5 text-ink-secondary transition-colors hover:bg-white/[0.06] hover:text-ink-primary md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-b border-line-subtle bg-canvas/95 px-5 pb-5 pt-2 backdrop-blur-xl md:hidden">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-line-subtle bg-white/[0.03] px-2.5 py-0.5 font-mono text-[11px] text-ink-secondary">
            <span className="status-dot-pulse h-1.5 w-1.5 rounded-full bg-accent-blue" />
            {siteConfig.brand.statusLabel}
          </div>
          <ul className="space-y-1">
            {siteConfig.navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm text-ink-secondary transition-colors hover:bg-white/[0.05] hover:text-ink-primary"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}
