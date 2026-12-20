/**
 * Single source of truth for REVVAULT brand copy, drop categories,
 * policies, and social links. Edit this file to customize the site.
 */

export const DROP_ITEMS = ["Tees", "Jeans", "Shirts"] as const;
export type DropItem = (typeof DROP_ITEMS)[number];

export const siteConfig = {
  brand: {
    name: "REVVAULT",
    legalName: "Revvault",
    contactEmail: "hello@revvault.co",
    statusLabel: "DROP 01 · BEFORE FEBRUARY",
    copyrightYear: 2026,
    launchTargetIso: "2027-02-01T00:00:00+05:30",
  },
  navLinks: [
    { label: "The Drop", href: "#drops" },
    { label: "How it works", href: "#how-it-works" },
  ],
  hero: {
    badge: "Launching before February",
    headlineStart: "Welcome to the",
    headlineAccent: "Revvault.",
    headlineEnd: "Built for the next drop.",
    description:
      "Limited-run heavyweight tees, structured jeans, and tailored shirts. Join the waitlist now—we only message you about our drops.",
    ctaLabel: "Join the waitlist",
    secondaryLabel: "About the drop",
    privacyNote: "No spam. Only drop alerts and early access before February.",
  },
  marqueeItems: [
    "DROP 01",
    "TEES",
    "JEANS",
    "SHIRTS",
    "LIMITED QUANTITIES",
    "LAUNCHING BEFORE FEBRUARY",
    "EARLY ACCESS ONLY",
  ],
  drops: {
    eyebrow: "Drop 01 · Lineup",
    heading: "Pick what you're waiting for.",
    subheading:
      "Tap any piece below to pre-select it on your waitlist entry. Every silhouette ships in small numbered runs.",
    items: [
      {
        id: "Tees" as DropItem,
        code: "RV—01",
        title: "Tees",
        subtitle: "280 GSM Heavyweight",
        description:
          "Boxy, structured drop-shoulder cuts with reinforced collar ribbing and washed matte finishes.",
        tag: "Core Piece",
      },
      {
        id: "Jeans" as DropItem,
        code: "RV—02",
        title: "Jeans",
        subtitle: "14 oz Raw & Washed Denim",
        description:
          "Relaxed straight-leg silhouettes engineered to stack clean over boots or low-profile sneakers.",
        tag: "Signature Fit",
      },
      {
        id: "Shirts" as DropItem,
        code: "RV—03",
        title: "Shirts",
        subtitle: "Structured Overshirts & Button-Downs",
        description:
          "Crisp woven textures built for layering—minimal hardware, clean lines, zero loud branding.",
        tag: "Limited Run",
      },
    ],
  },
  howItWorks: {
    eyebrow: "How it works",
    heading: "Get in before the vault opens.",
    steps: [
      {
        index: "01",
        title: "Join the waitlist",
        description:
          "Drop your name, email, Instagram, WhatsApp, and the pieces you want most from Drop 01.",
      },
      {
        index: "02",
        title: "Receive drop alerts only",
        description:
          "No daily newsletters or filler. We message you only when previews, sizing, or launch dates go live.",
      },
      {
        index: "03",
        title: "Early access before February",
        description:
          "Waitlist members get the private link first so you can lock your size before public release.",
      },
    ],
  },
  form: {
    eyebrow: "Drop 01 Waitlist",
    heading: "Reserve your early access.",
    description:
      "Welcome to the revvault. We will only message you about our drops.",
    submitLabel: "Join the waitlist",
    privacyLine: "No spam. We only message you about Revvault drops.",
    successTitle: "You're on the list.",
    successBody:
      "We'll reach out personally before the February drop opens. Until then, keep watching.",
  },
  about: {
    eyebrow: "About Revvault",
    heading: "Small batches. Zero noise.",
    paragraphs: [
      "Revvault was built for people who care about cut, weight, and silhouette more than chasing every fast trend.",
      "Instead of mass-producing endless restocks, we release focused seasonal drops—starting with Tees, Jeans, and Shirts before this February.",
      "Joining the waitlist gives you first look, direct WhatsApp & Instagram drop notifications, and priority access when the doors unlock.",
    ],
    stats: [
      { value: "01", label: "Debut drop batch" },
      { value: "03", label: "Core silhouettes" },
      { value: "FEB", label: "Launch window" },
    ],
  },
  socials: [
    { label: "Revvault Instagram", handle: "@revvault", href: "https://instagram.com" },
  ],
  disclaimer:
    "Not affiliated with or endorsed by Meta, Instagram, or WhatsApp. Drop dates and quantities are limited.",
  privacyPolicy: {
    updatedAt: "December 20, 2026",
    sections: [
      {
        title: "Information we collect",
        body: "When you join the Revvault launch waitlist, we collect your name, email address, Instagram handle, WhatsApp number, preferred drop categories (Tees, Jeans, Shirts), and your message consent preference.",
      },
      {
        title: "How we use your details",
        body: "We only use your information to manage the waitlist and send updates about Revvault drops and early access. We never sell or share your personal details with third-party marketers.",
      },
      {
        title: "Security & storage",
        body: "Your submission is stored securely in PostgreSQL over encrypted connections with row-level access controls and server-side validation.",
      },
      {
        title: "Opt-out & deletion",
        body: "You can unsubscribe or request deletion of your waitlist record at any time by replying to any drop message or emailing hello@revvault.co.",
      },
    ],
  },
  termsOfService: {
    updatedAt: "December 20, 2026",
    sections: [
      {
        title: "Waitlist membership",
        body: "Joining the Revvault waitlist notifies you about upcoming drops and grants priority link access when available. It does not guarantee purchase availability or reserve inventory.",
      },
      {
        title: "Drop communications",
        body: "If you select Yes to receive drop messages, we may contact you via WhatsApp, email, or Instagram strictly regarding Revvault launches and updates.",
      },
      {
        title: "Changes & launch timing",
        body: "Drop silhouettes, pricing, quantities, and release timing before February may be adjusted to maintain product quality.",
      },
    ],
  },
} as const;
