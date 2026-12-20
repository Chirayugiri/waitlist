import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EDITORIAL_EASE = "power3.out";

/**
 * Sets up editorial GSAP entrance and scroll animations for Revvault.
 * Automatically disables motion when prefers-reduced-motion is active.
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
          "[data-hero-item], [data-reveal], [data-drop-card], [data-step-item]",
          { opacity: 1, y: 0, scale: 1, clearProps: "transform" }
        );
        gsap.set("[data-step-line]", { scaleX: 1 });
        return;
      }

      gsap.fromTo(
        "[data-hero-item]",
        { opacity: 0, y: 22 },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          stagger: 0.085,
          ease: EDITORIAL_EASE,
          clearProps: "transform",
          delay: 0.06,
        }
      );

      gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            ease: EDITORIAL_EASE,
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true,
            },
          }
        );
      });

      const dropsGrid = root.querySelector("[data-drops-grid]");
      if (dropsGrid) {
        gsap.fromTo(
          "[data-drop-card]",
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: EDITORIAL_EASE,
            clearProps: "transform",
            scrollTrigger: {
              trigger: dropsGrid,
              start: "top 84%",
              once: true,
            },
          }
        );
      }

      const stepsContainer = root.querySelector("[data-steps-container]");
      if (stepsContainer) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stepsContainer,
            start: "top 84%",
            once: true,
          },
        });

        tl.fromTo(
          "[data-step-line]",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            ease: "power2.inOut",
            transformOrigin: "left center",
          },
          0
        ).fromTo(
          "[data-step-item]",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.14,
            ease: EDITORIAL_EASE,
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

export function animateSuccessReveal(element: HTMLElement | null): void {
  if (!element) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.set(element, { opacity: 1, y: 0, scale: 1 });
    return;
  }

  gsap.fromTo(
    element,
    { opacity: 0, y: 12, scale: 0.985 },
    { opacity: 1, y: 0, scale: 1, duration: 0.48, ease: EDITORIAL_EASE, clearProps: "transform" }
  );
}

export function attachMagneticHover(
  element: HTMLElement,
  strength = 0.18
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
