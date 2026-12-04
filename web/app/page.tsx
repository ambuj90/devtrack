import Link from "next/link";
import { Logo } from "@/components/Logo";

const features = [
  ["Every application in one place", "Company, role, link, notes and the date you applied."],
  ["Clear pipeline", "Wishlist → Applied → Interview → Offer, with live counts."],
  ["Private by default", "Secure login; only you can see your data."],
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-6">
      <header className="flex items-center justify-between py-6">
        <Logo />
        <nav className="flex gap-3 text-sm">
          <Link href="/login" className="rounded-lg px-4 py-2 hover:bg-slate-800">Log in</Link>
          <Link href="/register" className="rounded-lg bg-brand px-4 py-2 font-semibold text-slate-950">Get started</Link>
        </nav>
      </header>
      <section className="py-20 text-center">
        <p className="mb-4 inline-block rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-medium text-brand">
          For freshers and job-seeking developers
        </p>
        <h1 className="mx-auto max-w-3xl text-5xl font-bold tracking-tight sm:text-6xl">
          Track every job application. <span className="bg-gradient-to-r from-brand to-brand-2 bg-clip-text text-transparent">Land the offer.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-slate-400">
          DevTrack keeps your applications, interviews and offers organised, so you always know what to follow up next.
        </p>
        <Link href="/register" className="mt-8 inline-block rounded-xl bg-brand px-6 py-3 font-semibold text-slate-950 hover:brightness-110">
          Create a free account
        </Link>
      </section>
      <section className="grid gap-4 pb-24 sm:grid-cols-3">
        {features.map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="font-semibold">{t}</h2>
            <p className="mt-2 text-sm text-slate-400">{d}</p>
          </div>
        ))}
      </section>
      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        Built with Next.js, Tailwind CSS, Express and MongoDB · a BUILD WITH AI tutorial by Ambuj Sharma
      </footer>
    </main>
  );
}
