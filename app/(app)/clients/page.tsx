import Link from "next/link";
import ClientForm from "@/components/ClientForm";
import { supabaseServer } from "@/lib/supabase/server";
import { daysAgoISO, formatHours, formatMoney } from "@/lib/format";
import type { Client } from "@/lib/types";

export default async function ClientsPage() {
  const supabase = await supabaseServer();
  const since = daysAgoISO(30);

  const [clients, tasks, time] = await Promise.all([
    supabase.from("clients").select("*").order("status").order("name"),
    supabase.from("tasks").select("client_id").neq("status", "done"),
    supabase.from("time_entries").select("client_id, minutes").gte("worked_on", since),
  ]);

  const list = (clients.data ?? []) as Client[];
  const openByClient = new Map<string, number>();
  (tasks.data ?? []).forEach((t: { client_id: string }) => openByClient.set(t.client_id, (openByClient.get(t.client_id) ?? 0) + 1));
  const minutesByClient = new Map<string, number>();
  (time.data ?? []).forEach((e: { client_id: string; minutes: number }) =>
    minutesByClient.set(e.client_id, (minutesByClient.get(e.client_id) ?? 0) + e.minutes),
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Clients</h1>
        <p className="mt-1 text-muted">{list.length} total · hours and billing for the last 30 days</p>
      </div>

      <ClientForm />

      {list.length === 0 ? (
        <div className="card px-5 py-12 text-center text-muted">No clients yet. Add your first one above.</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((c) => {
            const minutes = minutesByClient.get(c.id) ?? 0;
            return (
              <Link key={c.id} href={`/clients/${c.id}`} className="card group p-5 transition hover:border-stone-400">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent-soft font-extrabold text-accent">
                      {(c.company || c.name).charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-bold">{c.company || c.name}</p>
                      <p className="truncate text-sm text-muted">{c.company ? c.name : c.email}</p>
                    </div>
                  </div>
                  {c.status === "paused" && <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">Paused</span>}
                </div>
                <dl className="mt-5 grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <dt className="text-xs text-muted">Open tasks</dt>
                    <dd className="font-bold">{openByClient.get(c.id) ?? 0}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Hours</dt>
                    <dd className="font-bold">{formatHours(minutes)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Billable</dt>
                    <dd className="font-bold">{formatMoney((minutes / 60) * Number(c.hourly_rate))}</dd>
                  </div>
                </dl>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
