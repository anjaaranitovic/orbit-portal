import Link from "next/link";
import Logo from "@/components/Logo";
import SubmitButton from "@/components/SubmitButton";
import { demoLoginAction } from "./login/actions";

const FEATURES = [
  { title: "Clients in one place", body: "Contact details, hourly rates and status for every client you work with." },
  { title: "Tasks that move", body: "To do → In progress → Done, with due dates and overdue flags." },
  { title: "Hours → invoices", body: "Log time per client and see billable totals for the week at a glance." },
  { title: "Weekly updates, drafted", body: "One click turns the week's work into a ready-to-send client email." },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 sm:px-6">
        <Logo />
        <Link href="/login" className="btn-ghost">
          Log in
        </Link>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <section className="grid items-center gap-12 pt-10 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
          <div>
            <p className="inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">For freelancers & VA agencies</p>
            <h1 className="mt-5 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Every client, task and billable hour. One calm dashboard.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Orbit is a lightweight client portal: track work per client, log time, and send clear weekly updates without the spreadsheet chaos.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <form action={demoLoginAction}>
                <SubmitButton pendingText="Opening demo…" className="h-12 px-6 text-base">
                  Try the live demo
                </SubmitButton>
              </form>
              <Link href="/login?mode=signup" className="btn-ghost h-12 px-6 text-base">
                Create free account
              </Link>
            </div>
            <p className="mt-3 text-sm text-muted">The demo signs you into a shared sample workspace. No sign-up needed.</p>
          </div>

          {/* Product preview */}
          <div className="card p-5 shadow-[0_20px_60px_-30px_rgba(28,25,23,0.35)]" aria-label="Product preview">
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-muted">Preview · demo workspace</p>
            <div className="grid grid-cols-3 gap-3">
              {[
                ["Active clients", "2"],
                ["Open tasks", "5"],
                ["This week", "$270"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-canvas p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{k}</p>
                  <p className="mt-1 text-2xl font-extrabold">{v}</p>
                </div>
              ))}
            </div>
            <ul className="mt-4 divide-y divide-line">
              {[
                ["Schedule recall reminders", "Brightside Dental", "In progress", "bg-amber-50 text-amber-800"],
                ["Post 3 new listings", "Northwind Realty", "Done", "bg-green-50 text-green-800"],
                ["Draft monthly newsletter", "Northwind Realty", "To do", "bg-stone-100 text-stone-700"],
              ].map(([t, c, s, cls]) => (
                <li key={t} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold">{t}</p>
                    <p className="text-xs text-muted">{c}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-5">
              <p className="font-bold">{f.title}</p>
              <p className="mt-1 text-sm text-muted">{f.body}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        Next.js · Supabase Auth & Row Level Security · Server Actions · Vercel
      </footer>
    </div>
  );
}
