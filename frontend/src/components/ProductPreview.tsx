import { ArrowUpRight, CheckCircle2, GitBranch, Layers3, Sparkles } from "lucide-react";

const previewRows = [
  {
    id: "KES-104",
    title: "Unified decision log across specs and PRs",
    owner: "Product",
    status: "In review",
    tone: "bg-accent-blue",
  },
  {
    id: "KES-108",
    title: "Zero-config import from Linear & Notion",
    owner: "Integrations",
    status: "Ready",
    tone: "bg-emerald-400",
  },
  {
    id: "KES-112",
    title: "Weekly release brief digest for stakeholders",
    owner: "Core",
    status: "Scheduled",
    tone: "bg-accent-violet",
  },
] as const;

export function ProductPreview() {
  return (
    <div
      data-hero-preview
      aria-label="Illustrative preview of the Kestrel workspace interface"
      className="relative mx-auto mt-14 w-full max-w-4xl sm:mt-16"
    >
      {/* Subtle rim glow behind top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-px left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-accent-blue/60 to-transparent"
      />

      <div className="glass-panel overflow-hidden rounded-2xl">
        {/* Top window chrome */}
        <div className="flex items-center justify-between border-b border-line-subtle px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="ml-3 font-mono text-[11px] tracking-wide text-ink-muted">
              kestrel / q1-launch-cycle
            </span>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-line-subtle bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-ink-secondary sm:inline-flex">
            <Sparkles className="h-3 w-3 text-accent-blue" />
            Preview
          </span>
        </div>

        {/* Workspace body */}
        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr]">
          {/* Sidebar */}
          <aside className="hidden border-r border-line-subtle bg-white/[0.015] p-4 md:block">
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-white/[0.06] px-2.5 py-2 text-ink-primary">
                <span className="flex items-center gap-2 font-medium">
                  <Layers3 className="h-3.5 w-3.5 text-accent-blue" />
                  Active cycle
                </span>
                <span className="font-mono text-[10px] text-ink-muted">3</span>
              </div>
              <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-ink-secondary">
                <GitBranch className="h-3.5 w-3.5 text-ink-muted" />
                Decisions
              </div>
              <div className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-ink-secondary">
                <CheckCircle2 className="h-3.5 w-3.5 text-ink-muted" />
                Releases
              </div>
            </div>

            <div className="mt-6 border-t border-line-subtle pt-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                Cycle health
              </p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-accent-blue to-accent-violet" />
              </div>
              <p className="mt-2 font-mono text-[11px] tabular-nums text-ink-secondary">
                80% aligned · 0 blockers
              </p>
            </div>
          </aside>

          {/* Main stream */}
          <div className="divide-y divide-line-subtle p-4 sm:p-5">
            {previewRows.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${row.tone}`} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-ink-muted">{row.id}</span>
                      <p className="truncate text-sm font-medium text-ink-primary">
                        {row.title}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="hidden shrink-0 items-center gap-3 sm:flex">
                  <span className="text-xs text-ink-muted">{row.owner}</span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-line-subtle bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
                    {row.status}
                    <ArrowUpRight className="h-3 w-3 text-ink-muted" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom fade into page canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-canvas to-transparent"
      />
    </div>
  );
}
