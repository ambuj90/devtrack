"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { Logo } from "./Logo";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null); setFields({});
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await api(`/auth/${mode}`, { method: "POST", body: JSON.stringify(data) });
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) { setError(err.message); setFields(err.fields || {}); }
      else setError("Network error, please try again");
    } finally { setBusy(false); }
  }

  const input = "w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 outline-none focus:border-brand";
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center"><Logo /></div>
        <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <h1 className="text-xl font-semibold">{isRegister ? "Create your account" : "Welcome back"}</h1>
          {isRegister && (
            <label className="block text-sm">Name
              <input name="name" required minLength={2} className={`${input} mt-1`} />
              {fields.name && <span className="text-xs text-rose-400">{fields.name[0]}</span>}
            </label>
          )}
          <label className="block text-sm">Email
            <input name="email" type="email" required className={`${input} mt-1`} />
            {fields.email && <span className="text-xs text-rose-400">{fields.email[0]}</span>}
          </label>
          <label className="block text-sm">Password
            <input name="password" type="password" required minLength={isRegister ? 8 : 1} className={`${input} mt-1`} />
            {fields.password && <span className="text-xs text-rose-400">{fields.password[0]}</span>}
          </label>
          {error && <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-brand py-2.5 font-semibold text-slate-950 hover:brightness-110 disabled:opacity-60">
            {busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}
          </button>
          <p className="text-center text-sm text-slate-400">
            {isRegister ? "Already have an account? " : "New here? "}
            <Link className="text-brand hover:underline" href={isRegister ? "/login" : "/register"}>
              {isRegister ? "Log in" : "Create an account"}
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
