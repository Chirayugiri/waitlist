/**
 * Single source of truth for brand copy, navigation, benefits, steps, and links.
 * Edit this file to customize the waitlist page for any product or startup.
 */

export const INTEREST_OPTIONS = [
  "Engineering",
  "Product Management",
  "Design",
  "Founder / Executive",
  "Operations",
  "Marketing & Growth",
  "Other",
] as const;

export type InterestOption = (typeof INTEREST_OPTIONS)[number];

export const siteConfig = {
  brand: {
    name: "Kestrel",
    legalName: "Kestrel Labs, Inc.",
    domain: "kestrel.app",
    contactEmail: "hello@kestrel.app",
    statusLabel: "Coming Soon",
    copyrightYear: 2026,
  },
  navLinks: [
    { label: "Benefits", href: "#benefits" },
    { label: "How it works", href: "#how-it-works" },
    { label: "Early Access", href: "#join" },
  ],
  hero: {
    badge: "Private Beta · Q1 2027",
    headlineLine1: "Work at the speed",
    headlineLine2: "of clear thought.",
    description:
      "A calm, precision-built workspace where product specs, architectural decisions, and releases stay in sync—without the noise of legacy trackers.",
    emailPlaceholder: "name@company.com",
    ctaLabel: "Get Early Access",
    privacyNote: "No spam. Invites roll out weekly in small cohorts. Unsubscribe anytime.",
  },
  benefits: {
    eyebrow: "Why join early",
    heading: "Built for teams who value signal over noise.",
    subheading:
      "Founding members receive direct access to the team, locked-in pricing, and priority onboarding.",
    items: [
      {
        id: "priority-access",
        icon: "Zap" as const,
        title: "Priority cohort invites",
        description:
          "Skip the public queue. Waitlist members enter our private beta first in weekly guided cohorts.",
        tag: "Batch 01",
      },
      {
        id: "founding-pricing",
        icon: "ShieldCheck" as const,
        title: "Locked founding rate",
        description:
          "Early workspaces keep 40% off team plans for the first 24 months after general availability.",
        tag: "Founders",
      },
      {
        id: "direct-influence",
        icon: "Compass" as const,
        title: "Shape the roadmap",
        description:
          "Direct Slack channel with product and engineering. Your workflows inform what ships every sprint.",
        tag: "Co-design",
      },
      {
        id: "white-glove",
        icon: "Layers" as const,
        title: "Zero-friction migration",
        description:
          "One-click import from Linear, Jira, and Notion—assisted personally by our onboarding engineers.",
        tag: "Included",
      },
    ],
  },
  howItWorks: {
    eyebrow: "How it works",
    heading: "Three quiet steps to your workspace.",
    steps: [
      {
        index: "01",
        title: "Join the waitlist",
        description:
          "Reserve your spot in under 30 seconds with your email and optional team context.",
      },
      {
        index: "02",
        title: "Receive early updates",
        description:
          "Get concise engineering changelogs and beta previews—only when we ship something worth reading.",
      },
      {
        index: "03",
        title: "Get exclusive early access",
        description:
          "Claim your personal workspace invite as soon as your cohort opens, with founding perks intact.",
      },
    ],
  },
  finalCta: {
    eyebrow: "Reserve your seat",
    heading: "Ready to build with more clarity?",
    description:
      "Leave your details below. We review every cohort carefully to keep onboarding personal and fast.",
  },
  socials: [
    { label: "X (Twitter)", href: "https://x.com", icon: "Twitter" as const },
    { label: "GitHub", href: "https://github.com", icon: "Github" as const },
    { label: "LinkedIn", href: "https://linkedin.com", icon: "Linkedin" as const },
  ],
  privacyPolicy: {
    updatedAt: "December 20, 2026",
    sections: [
      {
        title: "What we collect",
        body: "When you join the Kestrel waitlist, we store your full name, email address, and any optional phone number or role information you choose to provide.",
      },
      {
        title: "How we use your data",
        body: "We use this information solely to manage your waitlist position, send occasional product updates, and deliver your early access invitation. We never sell, rent, or broker personal data.",
      },
      {
        title: "Storage & security",
        body: "Submissions are stored in an encrypted PostgreSQL database protected by transport-layer security, strict access controls, and row-level security policies.",
      },
      {
        title: "Your choices",
        body: "You may request export or permanent deletion of your waitlist record at any time by writing to hello@kestrel.app.",
      },
    ],
  },
} as const;
