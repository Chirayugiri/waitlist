import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, LogOut, RefreshCw, Search, ShieldCheck, Users } from "lucide-react";
import { ApiClientError, fetchAdminWaitlist } from "../services/api";
import type { AdminWaitlistEntry } from "../types/waitlist";
import { BrandMark } from "./BrandMark";

const PAGE_SIZE = 100;
const SESSION_KEY = "revvault_dashboard_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

interface DashboardSession {
  username: string;
  password: string;
  expiresAt: number;
}

export function AdminDashboard() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [entries, setEntries] = useState<AdminWaitlistEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [consentFilter, setConsentFilter] = useState<"all" | "yes" | "no">("all");
  const [waistFilter, setWaistFilter] = useState("all");
  const [itemFilter, setItemFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (!stored) return;

    try {
      const session = JSON.parse(stored) as DashboardSession;
      if (!session.username || !session.password || !session.expiresAt || session.expiresAt <= Date.now()) {
        sessionStorage.removeItem(SESSION_KEY);
        return;
      }

      setUsername(session.username);
      setPassword(session.password);
      setLoading(true);
      fetchAdminWaitlist(session.username, session.password, 0, PAGE_SIZE)
        .then((page) => {
          setEntries(page.entries);
          setTotal(page.total);
          setAuthenticated(true);
        })
        .catch((caught) => {
          sessionStorage.removeItem(SESSION_KEY);
          setAuthenticated(false);
          setError(caught instanceof Error ? caught.message : "Your saved session could not be restored.");
        })
        .finally(() => setLoading(false));
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, []);

  const saveSession = (adminUsername: string, adminPassword: string) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      username: adminUsername,
      password: adminPassword,
      expiresAt: Date.now() + SESSION_DURATION_MS,
    }));
  };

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
        sessionStorage.removeItem(SESSION_KEY);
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
    setLoading(true);
    setError("");
    try {
      const page = await fetchAdminWaitlist(username, password, 0, PAGE_SIZE);
      saveSession(username, password);
      setEntries(page.entries);
      setTotal(page.total);
      setAuthenticated(true);
    } catch (caught) {
      if (caught instanceof ApiClientError && caught.status === 401) {
        setError("Invalid username or password. Please try again.");
      } else {
        setError(caught instanceof Error ? caught.message : "Unable to log in. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUsername("");
    setPassword("");
    setAuthenticated(false);
    setEntries([]);
    setError("");
    sessionStorage.removeItem(SESSION_KEY);
  };

  const filteredEntries = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesSearch = !query || [
        entry.full_name,
        entry.email,
        entry.instagram_handle,
        entry.whatsapp_number,
      ].some((value) => value.toLowerCase().includes(query));
      const matchesConsent = consentFilter === "all" || (consentFilter === "yes" ? entry.drop_consent : !entry.drop_consent);
      const matchesWaist = waistFilter === "all" || (entry.waist_size_inches !== null && String(entry.waist_size_inches) === waistFilter);
      const matchesItem = itemFilter === "all" || entry.desired_items.some((item) => item.toLowerCase() === itemFilter.toLowerCase());
      const matchesStatus = statusFilter === "all" || entry.status === statusFilter;

      return matchesSearch && matchesConsent && matchesWaist && matchesItem && matchesStatus;
    });
  }, [entries, search, consentFilter, waistFilter, itemFilter, statusFilter]);

  const sortedEntries = useMemo(() => {
    return filteredEntries.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();

      return sort === "newest" ? dateB - dateA : dateA - dateB;
    });
  }, [filteredEntries, sort]);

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
                <input id="admin-username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required className="rv-input w-full rounded-lg px-3 py-3 text-sm text-mist outline-none" />
              </div>
              <div>
                <label htmlFor="admin-password" className="mb-1.5 block font-mono text-[10px] uppercase tracking-wider text-ash">Password</label>
                <input id="admin-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required className="rv-input w-full rounded-lg px-3 py-3 text-sm text-mist outline-none" />
              </div>
              {error && <p role="alert" className="rounded-lg border border-hot/40 bg-hot/10 px-3 py-2 text-xs text-red-200">{error}</p>}
              <button type="submit" disabled={loading} className="rv-cta flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-60">
                <ShieldCheck className="h-4 w-4" /> {loading ? "Checking…" : "Sign in"}
              </button>
            </form>
          </div>
          <p className="mt-4 text-center text-[10px] text-muted">Secure session is retained for 7 days in this browser tab.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#0c0c10] px-3 py-4 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-4xl">
        <header className="flex items-center justify-between">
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

        <section aria-label="Dashboard filters and insights" className="mb-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="font-display text-lg font-semibold tabular-nums">{filteredEntries.length}</p>
              <p className="font-mono text-[8px] uppercase tracking-wider text-ash">Filtered</p>
            </article>
            <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="font-display text-lg font-semibold tabular-nums">{entries.filter((entry) => entry.drop_consent).length}</p>
              <p className="font-mono text-[8px] uppercase tracking-wider text-ash">Consent yes</p>
            </article>
            <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="font-display text-lg font-semibold tabular-nums">{entries.filter((entry) => entry.desired_items.length > 0).length}</p>
              <p className="font-mono text-[8px] uppercase tracking-wider text-ash">Item selections</p>
            </article>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0c0c10] p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, Instagram, WhatsApp" className="rv-input w-full rounded-lg py-2.5 pl-9 pr-3 text-xs text-mist outline-none" />
            </div>
            <div className="mt-2 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:grid-cols-3">
              <FilterSelect label="Order" value={sort} onChange={(value) => setSort(value as "newest" | "oldest")}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </FilterSelect>
              <FilterSelect label="Consent" value={consentFilter} onChange={(value) => setConsentFilter(value as "all" | "yes" | "no")}>
                <option value="all">All consent</option>
                <option value="yes">Yes only</option>
                <option value="no">No only</option>
              </FilterSelect>
              <FilterSelect label="Waist" value={waistFilter} onChange={setWaistFilter}>
                <option value="all">All waist sizes</option>
                {[26, 28, 30, 32, 34, 36].map((size) => <option key={size} value={String(size)}>{size} inches</option>)}
              </FilterSelect>
              <FilterSelect label="Item" value={itemFilter} onChange={setItemFilter}>
                <option value="all">All items</option>
                <option value="Tees">Tees</option>
                <option value="Jeans">Jeans</option>
                <option value="Shirts">Shirts</option>
              </FilterSelect>
              <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter}>
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="invited">Invited</option>
                <option value="joined">Joined</option>
                <option value="unsubscribed">Unsubscribed</option>
              </FilterSelect>
              <button type="button" onClick={() => { setSearch(""); setSort("newest"); setConsentFilter("all"); setWaistFilter("all"); setItemFilter("all"); setStatusFilter("all"); }} className="mt-4 rounded-lg border border-white/15 px-3 py-2 text-[10px] text-ash hover:border-hot/60 hover:text-mist">
                Clear filters
              </button>
            </div>
          </div>
        </section>

        <section aria-label="Waitlist subscribers" className="space-y-3">
          {sortedEntries.map((entry) => (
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
          {sortedEntries.length === 0 && !loading && <div className="rounded-xl border border-dashed border-white/15 px-4 py-10 text-center text-sm text-ash">No waitlist entries yet.</div>}
        </section>

        {entries.length < total && (
          <button type="button" onClick={() => void loadPage(entries.length, true)} disabled={loading} className="mt-5 w-full rounded-lg border border-white/15 px-4 py-3 text-xs font-medium text-mist transition-colors hover:border-hot/60 disabled:opacity-50">
            {loading ? "Loading…" : `Load more (${total - entries.length} left)`}
          </button>
        )}
        <p className="mt-6 text-center font-mono text-[9px] text-muted">{sortedEntries.length} of {total} records · private admin view</p>
      </div>
    </main>
  );
}

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-[8px] uppercase tracking-wider text-muted">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} className="rv-input w-full rounded-lg px-2 py-2 text-[10px] text-mist outline-none">
        {children}
      </select>
    </label>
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
