"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { draftClientUpdate } from "@/lib/update-draft";
import { daysAgoISO } from "@/lib/format";
import { TASK_STATUSES, type ActionState, type Client, type Task, type TaskStatus, type TimeEntry } from "@/lib/types";

// All mutations run as the signed-in user. Validation happens here on the
// server; RLS in Postgres is the final guard that users only touch their own rows.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

async function session() {
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

function refresh(clientId?: string) {
  revalidatePath("/dashboard");
  revalidatePath("/clients");
  if (clientId) revalidatePath(`/clients/${clientId}`);
}

/* ---------- Clients ---------- */

export async function createClientAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await session();
  const name = text(fd, "name");
  const company = text(fd, "company");
  const email = text(fd, "email");
  const rate = Number(text(fd, "hourly_rate") || 0);

  if (!name || name.length > 80) return { error: "Name is required (max 80 characters)." };
  if (company.length > 80) return { error: "Company name is too long." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "That email doesn't look right." };
  if (!Number.isFinite(rate) || rate < 0 || rate > 10000) return { error: "Hourly rate must be between 0 and 10,000." };

  const { error } = await supabase.from("clients").insert({ name, company: company || null, email: email || null, hourly_rate: rate });
  if (error) return { error: error.message };

  refresh();
  return { ok: true };
}

export async function toggleClientStatusAction(fd: FormData): Promise<void> {
  const { supabase } = await session();
  const id = text(fd, "id");
  const next = text(fd, "status") === "active" ? "paused" : "active";
  if (!UUID.test(id)) return;
  await supabase.from("clients").update({ status: next }).eq("id", id);
  refresh(id);
}

export async function deleteClientAction(fd: FormData): Promise<void> {
  const { supabase } = await session();
  const id = text(fd, "id");
  if (UUID.test(id)) await supabase.from("clients").delete().eq("id", id);
  refresh();
  redirect("/clients");
}

/* ---------- Tasks ---------- */

export async function createTaskAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await session();
  const clientId = text(fd, "client_id");
  const title = text(fd, "title");
  const due = text(fd, "due_date");

  if (!UUID.test(clientId)) return { error: "Missing client." };
  if (!title || title.length > 200) return { error: "Task title is required (max 200 characters)." };
  if (due && !DATE.test(due)) return { error: "Invalid due date." };

  const { error } = await supabase.from("tasks").insert({ client_id: clientId, title, due_date: due || null });
  if (error) return { error: error.message };

  refresh(clientId);
  return { ok: true };
}

export async function setTaskStatusAction(fd: FormData): Promise<void> {
  const { supabase } = await session();
  const id = text(fd, "id");
  const clientId = text(fd, "client_id");
  const status = text(fd, "status") as TaskStatus;
  if (!UUID.test(id) || !TASK_STATUSES.includes(status)) return;

  await supabase
    .from("tasks")
    .update({ status, completed_at: status === "done" ? new Date().toISOString() : null })
    .eq("id", id);
  refresh(clientId);
}

export async function deleteTaskAction(fd: FormData): Promise<void> {
  const { supabase } = await session();
  const id = text(fd, "id");
  if (UUID.test(id)) await supabase.from("tasks").delete().eq("id", id);
  refresh(text(fd, "client_id"));
}

/* ---------- Time ---------- */

export async function logTimeAction(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const { supabase } = await session();
  const clientId = text(fd, "client_id");
  const taskId = text(fd, "task_id");
  const hours = Number(text(fd, "hours").replace(",", "."));
  const workedOn = text(fd, "worked_on");
  const note = text(fd, "note");

  if (!UUID.test(clientId)) return { error: "Missing client." };
  if (!Number.isFinite(hours) || hours < 0.25 || hours > 24) return { error: "Hours must be between 0.25 and 24." };
  if (!DATE.test(workedOn)) return { error: "Pick a date." };
  if (taskId && !UUID.test(taskId)) return { error: "Invalid task." };
  if (note.length > 200) return { error: "Note is too long (max 200 characters)." };

  const { error } = await supabase.from("time_entries").insert({
    client_id: clientId,
    task_id: taskId || null,
    minutes: Math.round(hours * 60),
    worked_on: workedOn,
    note: note || null,
  });
  if (error) return { error: error.message };

  refresh(clientId);
  return { ok: true };
}

export async function deleteTimeAction(fd: FormData): Promise<void> {
  const { supabase } = await session();
  const id = text(fd, "id");
  if (UUID.test(id)) await supabase.from("time_entries").delete().eq("id", id);
  refresh(text(fd, "client_id"));
}

/* ---------- AI / template update ---------- */

export async function draftUpdateAction(clientId: string): Promise<{ text?: string; source?: "claude" | "template"; error?: string }> {
  const { supabase, user } = await session();
  if (!UUID.test(clientId)) return { error: "Missing client." };

  const [client, tasks, entries] = await Promise.all([
    supabase.from("clients").select("*").eq("id", clientId).single(),
    supabase.from("tasks").select("*").eq("client_id", clientId).order("created_at"),
    supabase.from("time_entries").select("*").eq("client_id", clientId).gte("worked_on", daysAgoISO(7)),
  ]);
  if (client.error || !client.data) return { error: "Client not found." };

  return draftClientUpdate({
    client: client.data as Client,
    tasks: (tasks.data ?? []) as Task[],
    entries: (entries.data ?? []) as TimeEntry[],
    senderEmail: user.email ?? "",
  });
}

/* ---------- Session ---------- */

export async function signOutAction(): Promise<void> {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect("/");
}
