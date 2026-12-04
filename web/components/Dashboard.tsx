"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError, STATUSES, type Application, type Status, type User } from "@/lib/api";
import { Logo } from "./Logo";

const LABEL: Record<Status, string> = {
  wishlist: "Wishlist", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Rejected",
};
const COLOR: Record<Status, string> = {
  wishlist: "bg-slate-500/15 text-slate-300", applied: "bg-sky-500/15 text-sky-300",
  interview: "bg-amber-500/15 text-amber-300", offer: "bg-emerald-500/15 text-emerald-300",
  rejected: "bg-rose-500/15 text-rose-300",
};

type Stats = { total: number; counts: Record<Status, number> };

export function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Fetch the list and the counts together. Returns data; the caller decides what to do with it.
  const fetchData = useCallback(async () => {
    const q = filter === "all" ? "" : `?status=${filter}`;
    const [list, s] = await Promise.all([
      api<{ applications: Application[] }>(`/applications${q}`),
      api<Stats>("/applications/stats"),
    ]);
    return { apps: list.applications, stats: s };
  }, [filter]);

  const handleError = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) router.push("/login");
    else setError("Could not load your applications");
  }, [router]);

  const load = useCallback(() =>
    fetchData().then((d) => { setApps(d.apps); setStats(d.stats); }).catch(handleError),
  [fetchData, handleError]);

  useEffect(() => {
    api<{ user: User }>("/auth/me").then((r) => setUser(r.user)).catch(() => router.push("/login"));
  }, [router]);

  useEffect(() => {
    let active = true; // ignore a late response if the filter changed meanwhile
    fetchData()
      .then((d) => { if (active) { setApps(d.apps); setStats(d.stats); } })
      .catch(handleError);
    return () => { active = false; };
  }, [fetchData, handleError]);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSaving(true); setError(null);
    try {
      await api("/applications", { method: "POST", body: JSON.stringify(data) });
      form.reset(); await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save");
    } finally { setSaving(false); }
  }

  async function setStatus(id: string, status: Status) {
    setApps((xs) => xs.map((a) => (a.id === id ? { ...a, status } : a))); // instant feedback
    await api(`/applications/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    load();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this application?")) return;
    await api(`/applications/${id}`, { method: "DELETE" });
    load();
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const input = "rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm outline-none focus:border-brand";
  return (
    <main className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <header className="flex items-center justify-between py-5">
        <Logo />
        <div className="flex items-center gap-3 text-sm">
          {user && <span className="hidden text-slate-400 sm:inline">Hi, {user.name}</span>}
          <button onClick={logout} className="rounded-lg border border-slate-700 px-3 py-1.5 hover:bg-slate-800">Log out</button>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Total" value={stats?.total ?? 0} accent />
        {STATUSES.map((s) => <Stat key={s} label={LABEL[s]} value={stats?.counts[s] ?? 0} />)}
      </section>

      <form onSubmit={add} className="mt-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:grid-cols-6">
        <input name="company" required placeholder="Company" className={`${input} sm:col-span-2`} />
        <input name="role" required placeholder="Role, e.g. Junior Developer" className={`${input} sm:col-span-2`} />
        <select name="status" defaultValue="applied" className={input}>
          {STATUSES.map((s) => <option key={s} value={s}>{LABEL[s]}</option>)}
        </select>
        <button disabled={saving} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-60">
          {saving ? "Saving…" : "Add application"}
        </button>
        <input name="link" type="url" placeholder="Job link (optional)" className={`${input} sm:col-span-3`} />
        <input name="location" placeholder="Location (optional)" className={`${input} sm:col-span-3`} />
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p>}

      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        {(["all", ...STATUSES] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1 ${filter === s ? "bg-slate-100 text-slate-900" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>
            {s === "all" ? "All" : LABEL[s]}
          </button>
        ))}
      </nav>

      <ul className="mt-4 divide-y divide-slate-800 overflow-hidden rounded-2xl border border-slate-800">
        {apps.length === 0 && (
          <li className="p-10 text-center text-slate-400">No applications yet. Add your first one above.</li>
        )}
        {apps.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-3 bg-slate-900/40 p-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{a.role}</p>
              <p className="truncate text-sm text-slate-400">
                {a.company}{a.location ? ` · ${a.location}` : ""}
                {a.link && <> · <a href={a.link} target="_blank" rel="noreferrer" className="text-brand hover:underline">job post</a></>}
              </p>
            </div>
            <select aria-label={`Status for ${a.company}`} value={a.status}
              onChange={(e) => setStatus(a.id, e.target.value as Status)}
              className={`rounded-full border-0 px-3 py-1 text-xs font-medium ${COLOR[a.status]}`}>
              {STATUSES.map((s) => <option key={s} value={s} className="bg-slate-900 text-slate-100">{LABEL[s]}</option>)}
            </select>
            <button onClick={() => remove(a.id)} className="text-xs text-slate-500 hover:text-rose-300">Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

function Stat({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${accent ? "border-brand/40 bg-brand/10" : "border-slate-800 bg-slate-900/60"}`}>
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}
