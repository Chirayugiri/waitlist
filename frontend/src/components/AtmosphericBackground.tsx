export function AtmosphericBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Subtle architectural grid */}
      <div className="bg-grid-pattern absolute inset-0" />

      {/* Restrained directional top atmospheric light */}
      <div
        data-bg-glow
        className="absolute left-1/2 top-[-180px] h-[540px] w-[min(1080px,130vw)] -translate-x-1/2 rounded-full opacity-90 blur-[110px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(79,124,255,0.15) 0%, rgba(139,123,255,0.08) 42%, transparent 72%)",
        }}
      />

      {/* Soft lower vignette glow near final CTA */}
      <div
        className="absolute bottom-[-220px] left-1/2 h-[420px] w-[min(920px,120vw)] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(79,124,255,0.09) 0%, rgba(139,123,255,0.04) 48%, transparent 75%)",
        }}
      />

      {/* Fine tactile grain */}
      <div className="bg-noise-overlay absolute inset-0" />
    </div>
  );
}
