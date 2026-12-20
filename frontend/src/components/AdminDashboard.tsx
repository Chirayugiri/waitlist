import { useState, type FormEvent } from "react";
import { ArrowLeft, LogOut, RefreshCw, ShieldCheck, Users } from "lucide-react";
import { ApiClientError, fetchAdminWaitlist } from "../services/api";
import type { AdminWaitlistEntry } from "../types/waitlist";
import { BrandMark } from "./BrandMark";

const PAGE_SIZE = 30;

export function AdminDashboard() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [entries, setEntries] = useState<AdminWaitlistEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadPage = async (offset = 0, append = false) => {
    setLoading(true);
    setError("");
    try {
      const page = await fetchAdminWaitlist(username, password, offset, PAGE_SIZE);
      setEntries((current) => append ? [...current, ...page.entries] : page.entries);
      setTotal(page.total);
      setAuthenticated(true);
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.status === 401) {
        setAuthenticated(false);
        setEntries([]);
        setError("Those credentials didn’t match. Please try again.");
      } else {
        setError(caught instanceof Error ? caught.message : "Unable to load the dashboard.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await loadPage();
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setEntries([]);
    setTotal(0);
    setUsername("");
    setPassword("");
    setError("");
  };

  if (!authenticated) {
    return (
      <main className="flex min-h-svh items-center justify-center bg-[#070709] px-5 py-10 text-mist">
        <section className="w-full max-w-sm">
          <a href="/" className="mb-10 inline-flex items-center gap-2 text-xs text-ash transition-colors hover:text-mist">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Revvault
          </a>
          <div className="rv-panel rounded-2xl p-6 sm:p-8">
            <BrandMark className="h-8 w-8" />
            <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.2em] text-hot">Private access</p>
            <h1 className="mt-2 font-display text-2xl font-semibold">Waitlist dashboard</h1>
            <p className="mt-2 text-sm leading-relaxed text-ash">Sign in with the dashboard credentials configured on the backend.</p>
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-username" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ash">Username</label>
                <input
                  id="admin-username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  required
                  className="rv-input w-full rounded-lg px-3 py-3 text-sm text-mist outline-none"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ash">Password</label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  className="rv-input w-full rounded-lg px-3 py-3 text-sm text-mist outline-none"
                />
              </div>
              {error && <p role="alert" className="rounded-lg border border-hot/40 bg-hot/10 px-3 py-2 text-xs text-red-200">{error}</p>}
              <button type="submit" disabled={loading} className="rv-cta flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-60">
                <ShieldCheck className="h-4 w-4" /> {loading ? "Checking…" : "Sign in"}
              </button>
            </form>
          </div>
          <p className="mt-4 text-center text-[10px] text-muted">Credentials are kept in memory only for this tab.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-svh bg-[#070709] px-4 pb-10 pt-5 text-mist sm:px-6 sm:pt-8">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between border-b border-white/10 pb-5">
          <a href="/" className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <span className="font-display text-xs font-bold tracking-wordmark">REVVAULT</span>
          </a>
          <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-2 text-xs text-ash transition-colors hover:border-hot/60 hover:text-mist">
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </header>

        <section className="py-7">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-hot">Admin / Drop 01</p>
          <div className="mt-2 flex items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-semibold sm:text-3xl">Waitlist</h1>
              <p className="mt-1 text-xs text-ash">Private subscriber details</p>
            </div>
            <button type="button" onClick={() => void loadPage()} disabled={loading} aria-label="Refresh waitlist" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-ash hover:border-white/30 hover:text-mist disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-hot/15 text-hot"><Users className="h-5 w-5" /></span>
            <div><p className="font-display text-xl font-semibold tabular-nums">{total}</p><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ash">Total signups</p></div>
          </div>
        </section>

        {error && <p role="alert" className="mb-4 rounded-lg border border-hot/40 bg-hot/10 px-3 py-2.5 text-xs text-red-200">{error}</p>}

        <section aria-label="Waitlist subscribers" className="space-y-3">
          {entries.map((entry) => (
            <article key={entry.id} className="rounded-xl border border-white/10 bg-[#0c0c10] p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-display text-sm font-semibold">{entry.full_name}</h2>
                  <a href={`mailto:${entry.email}`} className="mt-1 block truncate text-xs text-ash hover:text-mist">{entry.email}</a>
                </div>
                <time dateTime={entry.created_at} className="shrink-0 font-mono text-[9px] text-muted">
                  {new Date(entry.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </time>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-white/[0.07] pt-3 sm:grid-cols-4">
                <Detail label="Instagram" value={entry.instagram_handle} href={`https://instagram.com/${entry.instagram_handle.replace(/^@/, "")}`} />
                <Detail label="WhatsApp" value={entry.whatsapp_number} href={`https://wa.me/${entry.whatsapp_number.replace(/\D/g, "")}`} />
                <Detail label="Waist" value={entry.waist_size_inches ? `${entry.waist_size_inches} in` : "—"} />
                <Detail label="Wants" value={entry.desired_items.join(", ")} />
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.07] pt-3">
                <span className={`rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider ${entry.drop_consent ? "bg-emerald-400/10 text-emerald-300" : "bg-white/[0.06] text-ash"}`}>
                  {entry.drop_consent ? "Updates: yes" : "Updates: no"}
                </span>
                <span className="font-mono text-[9px] uppercase text-muted">{entry.status}</span>
              </div>
            </article>
          ))}
          {entries.length === 0 && !loading && <div className="rounded-xl border border-dashed border-white/15 px-4 py-10 text-center text-sm text-ash">No waitlist entries yet.</div>}
        </section>

        {entries.length < total && (
          <button type="button" onClick={() => void loadPage(entries.length, true)} disabled={loading} className="mt-5 w-full rounded-lg border border-white/15 px-4 py-3 text-xs font-medium text-mist transition-colors hover:border-hot/60 disabled:opacity-50">
            {loading ? "Loading…" : `Load more (${total - entries.length} left)`}
          </button>
        )}
        <p className="mt-6 text-center font-mono text-[9px] text-muted">{entries.length} of {total} records · private admin view</p>
      </div>
    </main>
  );
}

function Detail({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[9px] uppercase tracking-wider text-muted">{label}</p>
      {href ? <a href={href} target="_blank" rel="noreferrer" className="mt-1 block truncate text-xs text-mist/85 hover:text-white">{value}</a> : <p className="mt-1 truncate text-xs text-mist/85">{value}</p>}
    </div>
  );
}
