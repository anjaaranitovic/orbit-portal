import Link from "next/link";
import StatusPill from "@/components/StatusPill";
import { supabaseServer } from "@/lib/supabase/server";
import { formatDay, formatHours, formatMoney, isOverdue, weekStartISO } from "@/lib/format";
import type { TaskStatus } from "@/lib/types";

type OpenTask = { id: string; title: string; status: TaskStatus; due_date: string | null; client: { id: string; name: string; company: string | null } | null };
type WeekEntry = { minutes: number; client: { hourly_rate: number } | null };

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export default async function DashboardPage() {
  const supabase = await supabaseServer();
  const weekStart = weekStartISO();

  // RLS filters every query to the signed-in user's rows.
  const [clients, open, week] = await Promise.all([
    supabase.from("clients").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase
      .from("tasks")
      .select("id, title, status, due_date, client:clients(id, name, company)")
      .neq("status", "done")
      .order("due_date", { ascending: true, nullsFirst: false })
      .limit(8),
    supabase.from("time_entries").select("minutes, client:clients(hourly_rate)").gte("worked_on", weekStart),
  ]);

  const tasks = (open.data ?? []) as unknown as OpenTask[];
  const entries = (week.data ?? []) as unknown as WeekEntry[];
  const minutes = entries.reduce((n, e) => n + e.minutes, 0);
  const billable = entries.reduce((n, e) => n + (e.minutes / 60) * Number(e.client?.hourly_rate ?? 0), 0);
  const overdue = tasks.filter((t) => isOverdue(t.due_date, t.status)).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted">Week of {formatDay(weekStart)}</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Active clients" value={String(clients.count ?? 0)} />
        <Stat label="Open tasks" value={String(tasks.length)} hint={overdue ? `${overdue} overdue` : "Nothing overdue"} />
        <Stat label="Hours this week" value={formatHours(minutes)} />
        <Stat label="Billable this week" value={formatMoney(billable)} />
      </section>

      <section className="card">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-bold">Up next</h2>
          <Link href="/clients" className="text-sm font-semibold text-accent hover:underline">
            All clients →
          </Link>
        </div>
        {tasks.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="font-semibold">No open tasks</p>
            <p className="mt-1 text-sm text-muted">Add a client, then add tasks on the client&apos;s page.</p>
            <Link href="/clients" className="btn-primary mt-4">
              Add your first client
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {tasks.map((t) => (
              <li key={t.id}>
                <Link href={`/clients/${t.client?.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-canvas">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{t.title}</p>
                    <p className="text-sm text-muted">
                      {t.client?.company || t.client?.name}
                      {t.due_date && (
                        <span className={isOverdue(t.due_date, t.status) ? "font-semibold text-red-700" : ""}>
                          {" "}
                          · due {formatDay(t.due_date)}
                        </span>
                      )}
                    </p>
                  </div>
                  <StatusPill status={t.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
