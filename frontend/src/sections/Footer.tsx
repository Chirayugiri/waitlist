import { Github, Linkedin, Twitter } from "lucide-react";
import { BrandMark } from "../components/BrandMark";
import { siteConfig } from "../config/site";

interface FooterProps {
  onOpenPrivacy: () => void;
}

const socialIcons = {
  Twitter,
  Github,
  Linkedin,
} as const;

export function Footer({ onOpenPrivacy }: FooterProps) {
  return (
    <footer className="border-t border-line-subtle px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
          <a
            href="#top"
            className="flex items-center gap-2 text-ink-primary transition-opacity hover:opacity-85"
          >
            <BrandMark className="h-5 w-5" />
            <span className="font-display text-sm font-semibold tracking-tight">
              {siteConfig.brand.name}
            </span>
          </a>
          <span className="hidden h-3.5 w-px bg-line-subtle sm:inline-block" aria-hidden="true" />
          <p className="text-xs text-ink-muted">
            © {siteConfig.brand.copyrightYear} {siteConfig.brand.legalName}
          </p>
        </div>

        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="text-xs text-ink-secondary transition-colors hover:text-ink-primary"
          >
            Privacy Policy
          </button>

          <div className="flex items-center gap-3">
            {siteConfig.socials.map((social) => {
              const Icon = socialIcons[social.icon];
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-white/[0.06] hover:text-ink-primary"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </footer>
  );
}
