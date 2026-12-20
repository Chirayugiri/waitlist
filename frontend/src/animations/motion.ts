import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const PREMIUM_EASE = "power3.out";

/**
 * Sets up intentional, restrained GSAP entrance and scroll animations.
 * Automatically disables motion when the user prefers reduced motion.
 */
export function initLandingAnimations(root: HTMLElement): () => void {
  const mm = gsap.matchMedia();

  mm.add(
    {
      reduceMotion: "(prefers-reduced-motion: reduce)",
      allowMotion: "(prefers-reduced-motion: no-preference)",
    },
    (context) => {
      const { reduceMotion } = context.conditions ?? {};

      if (reduceMotion) {
        gsap.set(
          "[data-hero-item], [data-hero-preview], [data-reveal], [data-benefit-card], [data-step-item], [data-bg-glow]",
          { opacity: 1, y: 0, scale: 1, clearProps: "transform" }
        );
        gsap.set("[data-step-line]", { scaleX: 1 });
        return;
      }

      const heroTimeline = gsap.timeline({ defaults: { ease: PREMIUM_EASE } });

      heroTimeline
        .fromTo(
          "[data-bg-glow]",
          { opacity: 0, scale: 0.94 },
          { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" },
          0
        )
        .fromTo(
          "[data-hero-item]",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.085,
            clearProps: "transform",
          },
          0.08
        )
        .fromTo(
          "[data-hero-preview]",
          { opacity: 0, y: 28, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.9,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.34
        );

      // Section heading reveals
      gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: PREMIUM_EASE,
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      // Staggered benefit cards
      const benefitsGrid = root.querySelector("[data-benefits-grid]");
      if (benefitsGrid) {
        gsap.fromTo(
          "[data-benefit-card]",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.62,
            stagger: 0.08,
            ease: PREMIUM_EASE,
            clearProps: "transform",
            scrollTrigger: {
              trigger: benefitsGrid,
              start: "top 82%",
              once: true,
            },
          }
        );
      }

      // How-it-works connecting line + steps
      const stepsContainer = root.querySelector("[data-steps-container]");
      if (stepsContainer) {
        const stepsTl = gsap.timeline({
          scrollTrigger: {
            trigger: stepsContainer,
            start: "top 82%",
            once: true,
          },
        });

        stepsTl
          .fromTo(
            "[data-step-line]",
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.85,
              ease: "power2.inOut",
              transformOrigin: "left center",
            },
            0
          )
          .fromTo(
            "[data-step-item]",
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.58,
              stagger: 0.14,
              ease: PREMIUM_EASE,
              clearProps: "transform",
            },
            0.12
          );
      }
    },
    root
  );

  return () => {
    mm.revert();
  };
}

/**
 * Animates a success panel entrance with subtle spring-free settle.
 */
export function animateSuccessReveal(element: HTMLElement | null): void {
  if (!element) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.set(element, { opacity: 1, y: 0, scale: 1 });
    return;
  }

  gsap.fromTo(
    element,
    { opacity: 0, y: 10, scale: 0.98 },
    { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: PREMIUM_EASE, clearProps: "transform" }
  );
}

/**
 * Attaches a subtle, GPU-friendly magnetic hover pull to primary buttons.
 * Respects reduced motion and touch devices automatically.
 */
export function attachMagneticHover(
  element: HTMLElement,
  strength = 0.22
): () => void {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (prefersReduced || !finePointer) {
    return () => undefined;
  }

  const xTo = gsap.quickTo(element, "x", { duration: 0.32, ease: "power3.out" });
  const yTo = gsap.quickTo(element, "y", { duration: 0.32, ease: "power3.out" });

  const handleMove = (event: PointerEvent) => {
    const rect = element.getBoundingClientRect();
    const relX = event.clientX - (rect.left + rect.width / 2);
    const relY = event.clientY - (rect.top + rect.height / 2);
    xTo(relX * strength);
    yTo(relY * strength);
  };

  const handleLeave = () => {
    xTo(0);
    yTo(0);
  };

  element.addEventListener("pointermove", handleMove);
  element.addEventListener("pointerleave", handleLeave);

  return () => {
    element.removeEventListener("pointermove", handleMove);
    element.removeEventListener("pointerleave", handleLeave);
    gsap.set(element, { x: 0, y: 0 });
  };
}
