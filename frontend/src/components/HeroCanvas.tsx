import { useEffect, useRef } from "react";

interface MeshNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  crimson: boolean;
}

/**
 * Dedicated full-bleed HTML5 <canvas> animated background rendered strictly
 * inside the Hero section:
 * - Flowing multi-layered crimson & steel-blue energy ribbons
 * - Drifting interactive node constellation with hairline links
 * - Soft luminous aurora pockets responding subtly to pointer movement
 * Respects prefers-reduced-motion and pauses when tab is hidden.
 */
export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = parent.clientWidth || window.innerWidth;
    let height = parent.clientHeight || 560;
    let rafId = 0;
    let time = 0;
    let pointerX = width * 0.5;
    let pointerY = height * 0.45;
    let pointerActive = false;

    const createNodes = (w: number, h: number): MeshNode[] => {
      const count = Math.min(42, Math.max(20, Math.floor((w * h) / 24000)));
      return Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.34,
        radius: i % 4 === 0 ? 2.1 : 1.35,
        crimson: i % 2 === 0,
      }));
    };

    let nodes = createNodes(width, height);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth || window.innerWidth;
      height = parent.clientHeight || 560;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes(width, height);
    };

    resize();

    const drawRibbon = (
      t: number,
      baseYRatio: number,
      amplitude: number,
      freq: number,
      speed: number,
      phase: number,
      strokeColor: string,
      glowColor: string,
      lineWidth: number
    ) => {
      ctx.save();
      ctx.beginPath();
      const step = Math.max(12, Math.floor(width / 80));
      for (let x = 0; x <= width + step; x += step) {
        const norm = x / width;
        const y =
          height * baseYRatio +
          Math.sin(norm * freq * Math.PI * 2 + t * speed + phase) * amplitude +
          Math.cos(norm * (freq * 0.6) * Math.PI * 2 - t * (speed * 0.7)) * (amplitude * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      // Soft ribbon fill fading downward
      const linePathEndX = width + step;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 22;
      ctx.stroke();

      ctx.lineTo(linePathEndX, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      const fill = ctx.createLinearGradient(0, height * (baseYRatio - 0.18), 0, height);
      fill.addColorStop(0, glowColor.replace(/[\d.]+\)$/, "0.14)"));
      fill.addColorStop(0.55, glowColor.replace(/[\d.]+\)$/, "0.04)"));
      fill.addColorStop(1, "rgba(0,0,0,0)");
      ctx.shadowBlur = 0;
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    };

    const drawFrame = (t: number) => {
      // Base ink-black surface and soft vignette.
      ctx.fillStyle = "#050507";
      ctx.fillRect(0, 0, width, height);

      // Bold, slow-moving pools of crimson and cold steel light.
      ctx.save();
      ctx.globalCompositeOperation = "screen";

      const glowRadius = Math.max(width, height) * 0.58;
      const p1x = width * (0.24 + Math.sin(t * 0.22) * 0.09);
      const p1y = height * (0.37 + Math.cos(t * 0.19) * 0.07);
      const g1 = ctx.createRadialGradient(p1x, p1y, 0, p1x, p1y, glowRadius);
      g1.addColorStop(0, "rgba(240, 32, 46, 0.92)");
      g1.addColorStop(0.34, "rgba(182, 8, 24, 0.58)");
      g1.addColorStop(0.68, "rgba(132, 1, 1, 0.2)");
      g1.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const p2x = width * (0.79 + Math.cos(t * 0.18) * 0.08);
      const p2y = height * (0.36 + Math.sin(t * 0.2) * 0.08);
      const g2 = ctx.createRadialGradient(p2x, p2y, 0, p2x, p2y, glowRadius * 0.92);
      g2.addColorStop(0, "rgba(36, 124, 180, 0.78)");
      g2.addColorStop(0.38, "rgba(25, 84, 125, 0.48)");
      g2.addColorStop(0.7, "rgba(25, 64, 91, 0.16)");
      g2.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // A low, warm horizon anchors the composition behind the call to action.
      const horizon = ctx.createLinearGradient(0, height * 0.48, 0, height);
      horizon.addColorStop(0, "rgba(132, 1, 1, 0)");
      horizon.addColorStop(0.72, "rgba(132, 1, 1, 0.12)");
      horizon.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = horizon;
      ctx.fillRect(0, height * 0.46, width, height * 0.54);

      // Subtle cursor glow when hovering
      if (pointerActive) {
        const gp = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, 220);
        gp.addColorStop(0, "rgba(255, 78, 84, 0.18)");
        gp.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = gp;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.restore();

      // Layered luminous threads, drawn wide and softly out of focus.
      drawRibbon(
        t,
        0.52,
        Math.min(112, height * 0.23),
        0.9,
        0.34,
        0.2,
        "rgba(255, 76, 89, 0.78)",
        "rgba(214, 18, 35, 0.82)",
        2.4
      );
      drawRibbon(
        t,
        0.63,
        Math.min(80, height * 0.16),
        1.35,
        -0.28,
        1.8,
        "rgba(94, 185, 238, 0.64)",
        "rgba(25, 92, 140, 0.72)",
        1.8
      );
      drawRibbon(
        t,
        0.73,
        Math.min(54, height * 0.11),
        0.72,
        0.22,
        3.4,
        "rgba(255, 196, 198, 0.4)",
        "rgba(194, 20, 27, 0.48)",
        1.4
      );

      // Interactive constellation node mesh
      const maxLinkDist = width < 640 ? 86 : 118;

      for (const n of nodes) {
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
        }
      }

      ctx.lineWidth = 0.75;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxLinkDist) {
            const alpha = (1 - dist / maxLinkDist) * 0.2;
            ctx.strokeStyle =
              a.crimson || b.crimson
                ? `rgba(225, 64, 70, ${alpha})`
                : `rgba(190, 210, 228, ${alpha * 0.85})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        if (pointerActive) {
          const pd = Math.hypot(a.x - pointerX, a.y - pointerY);
          if (pd < 150) {
            const pa = (1 - pd / 150) * 0.42;
            ctx.strokeStyle = `rgba(255, 110, 114, ${pa})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointerX, pointerY);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.fillStyle = n.crimson
          ? "rgba(255, 104, 110, 0.7)"
          : "rgba(221, 221, 221, 0.48)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = parent.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive = true;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const handleVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!document.hidden && !reducedMotion && !rafId) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const loop = () => {
      time += 0.014;
      drawFrame(time);
      rafId = requestAnimationFrame(loop);
    };

    drawFrame(0.6);

    if (!reducedMotion) {
      parent.addEventListener("pointermove", handlePointerMove, { passive: true });
      parent.addEventListener("pointerleave", handlePointerLeave);
      document.addEventListener("visibilitychange", handleVisibility);
      rafId = requestAnimationFrame(loop);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(parent);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      parent.removeEventListener("pointermove", handlePointerMove);
      parent.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="hero-vault absolute inset-0" />
      <div className="rv-grid absolute inset-0 opacity-90" />
      {/* Subtle grain overlay */}
      <div className="rv-grain absolute inset-0" />
      <div className="hero-vignette pointer-events-none absolute inset-0" />
      <div className="hero-beam pointer-events-none absolute -inset-y-1/4 left-[-35%] w-[42%]" />
      {/* Seamless melt into pure black form section below */}
      <div
        className="absolute inset-x-0 bottom-0 h-32 sm:h-40"
        style={{
          background: "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.85) 75%, #000000 100%)",
        }}
      />
    </div>
  );
}
