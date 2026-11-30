import Link from "next/link";
import { notFound } from "next/navigation";
import DraftUpdate from "@/components/DraftUpdate";
import StatusPill from "@/components/StatusPill";
import TaskForm from "@/components/TaskForm";
import TimeForm from "@/components/TimeForm";
import { supabaseServer } from "@/lib/supabase/server";
import { formatDay, formatHours, formatMoney, isOverdue, todayISO } from "@/lib/format";
import { TASK_LABEL, TASK_STATUSES, type Client, type Task, type TimeEntry } from "@/lib/types";
import { deleteClientAction, deleteTaskAction, deleteTimeAction, setTaskStatusAction, toggleClientStatusAction } from "../../actions";

type Props = { params: Promise<{ id: string }> };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ORDER: Record<string, number> = { doing: 0, todo: 1, done: 2 };

export default async function ClientPage({ params }: Props) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await supabaseServer();
  const [clientRes, tasksRes, timeRes] = await Promise.all([
    supabase.from("clients").select("*").eq("id", id).maybeSingle(),
    supabase.from("tasks").select("*").eq("client_id", id).order("created_at", { ascending: false }),
    supabase.from("time_entries").select("*").eq("client_id", id).order("worked_on", { ascending: false }).limit(30),
  ]);

  // Another user's client returns null here because of RLS → 404.
  const client = clientRes.data as Client | null;
  if (!client) notFound();

  const tasks = ((tasksRes.data ?? []) as Task[]).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
  const entries = (timeRes.data ?? []) as TimeEntry[];
  const totalMinutes = entries.reduce((n, e) => n + e.minutes, 0);
  const taskTitle = new Map(tasks.map((t) => [t.id, t.title]));

  return (
    <div className="space-y-8">
      <div>
        <Link href="/clients" className="text-sm font-semibold text-muted hover:text-ink">
          ← Clients
        </Link>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">{client.company || client.name}</h1>
            <p className="mt-1 text-muted">
              {client.company ? client.name : ""}
              {client.email && (
                <>
                  {client.company ? " · " : ""}
                  <a href={`mailto:${client.email}`} className="hover:underline">
                    {client.email}
                  </a>
                </>
              )}
              {" · "}
              {formatMoney(Number(client.hourly_rate))}/h
            </p>
          </div>
          <div className="flex gap-2">
            <form action={toggleClientStatusAction}>
              <input type="hidden" name="id" value={client.id} />
              <input type="hidden" name="status" value={client.status} />
              <button className="btn-ghost">{client.status === "active" ? "Pause client" : "Reactivate"}</button>
            </form>
            <form action={deleteClientAction}>
              <input type="hidden" name="id" value={client.id} />
              <button className="btn-ghost text-red-700 hover:border-red-300">Delete</button>
            </form>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Tasks */}
        <section className="card">
          <h2 className="border-b border-line px-5 py-4 font-bold">Tasks</h2>
          <TaskForm clientId={client.id} />
          {tasks.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted">No tasks yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {tasks.map((t) => (
                <li key={t.id} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`font-semibold ${t.status === "done" ? "text-muted line-through" : ""}`}>{t.title}</p>
                      {t.due_date && (
                        <p className={`text-sm ${isOverdue(t.due_date, t.status) ? "font-semibold text-red-700" : "text-muted"}`}>
                          Due {formatDay(t.due_date)}
                          {isOverdue(t.due_date, t.status) ? " · overdue" : ""}
                        </p>
                      )}
                    </div>
                    <StatusPill status={t.status} />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {TASK_STATUSES.filter((s) => s !== t.status).map((s) => (
                      <form key={s} action={setTaskStatusAction}>
                        <input type="hidden" name="id" value={t.id} />
                        <input type="hidden" name="client_id" value={client.id} />
                        <input type="hidden" name="status" value={s} />
                        <button className="rounded-md border border-line px-2 py-1 text-xs font-semibold text-muted transition hover:border-stone-400 hover:text-ink">
                          → {TASK_LABEL[s]}
                        </button>
                      </form>
                    ))}
                    <form action={deleteTaskAction} className="ml-auto">
                      <input type="hidden" name="id" value={t.id} />
                      <input type="hidden" name="client_id" value={client.id} />
                      <button className="rounded-md px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Time */}
        <section className="card self-start">
          <div className="flex items-baseline justify-between border-b border-line px-5 py-4">
            <h2 className="font-bold">Time log</h2>
            <p className="text-sm text-muted">
              {formatHours(totalMinutes)} · {formatMoney((totalMinutes / 60) * Number(client.hourly_rate))}
            </p>
          </div>
          <TimeForm clientId={client.id} today={todayISO()} tasks={tasks.filter((t) => t.status !== "done").map((t) => ({ id: t.id, title: t.title }))} />
          {entries.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted">No time logged yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {entries.map((e) => (
                <li key={e.id} className="flex items-start justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {formatHours(e.minutes)} <span className="font-normal text-muted">· {formatDay(e.worked_on)}</span>
                    </p>
                    {(e.note || (e.task_id && taskTitle.get(e.task_id))) && (
                      <p className="truncate text-sm text-muted">{e.note || taskTitle.get(e.task_id!)}</p>
                    )}
                  </div>
                  <form action={deleteTimeAction}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="client_id" value={client.id} />
                    <button className="text-xs font-semibold text-red-700 hover:underline" aria-label="Delete time entry">
                      Delete
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <DraftUpdate clientId={client.id} clientEmail={client.email} />
    </div>
  );
}
