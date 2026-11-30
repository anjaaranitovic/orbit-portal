import type { SupabaseClient } from "@supabase/supabase-js";
import { daysAgoISO } from "./format";

/** Fills an empty (demo) account with realistic sample data. Runs as the signed-in user, so RLS applies. */
export async function seedDemoData(supabase: SupabaseClient) {
  const { count } = await supabase.from("clients").select("id", { count: "exact", head: true });
  if ((count ?? 0) > 0) return;

  // Every row lists the same columns: in a multi-row insert, a missing column is sent as NULL.
  const { data: clients, error } = await supabase
    .from("clients")
    .insert([
      { name: "Mia Lopez", company: "Brightside Dental", email: "mia@brightside.example", hourly_rate: 35, status: "active" },
      { name: "Daniel Ortega", company: "Northwind Realty", email: "daniel@northwind.example", hourly_rate: 30, status: "active" },
      { name: "Sara Kim", company: "Peak Fitness Studio", email: "sara@peakfit.example", hourly_rate: 28, status: "paused" },
    ])
    .select("id, company");
  if (error || !clients) return;

  const id = (company: string) => clients.find((c) => c.company === company)!.id;
  const dental = id("Brightside Dental");
  const realty = id("Northwind Realty");
  const fitness = id("Peak Fitness Studio");
  const doneAt = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

  await supabase.from("tasks").insert([
    { client_id: dental, title: "Reply to new patient inquiries", status: "done", completed_at: doneAt(1) },
    { client_id: dental, title: "Schedule November recall reminders", status: "doing", due_date: daysAgoISO(-2) },
    { client_id: dental, title: "Update Google Business hours for holidays", status: "todo", due_date: daysAgoISO(-6) },
    { client_id: realty, title: "Post 3 new listings to social media", status: "done", completed_at: doneAt(2) },
    { client_id: realty, title: "Clean up CRM duplicate contacts", status: "doing", due_date: daysAgoISO(1) },
    { client_id: realty, title: "Draft monthly newsletter", status: "todo", due_date: daysAgoISO(-4) },
    { client_id: fitness, title: "Set up class booking reminders", status: "todo" },
  ]);

  await supabase.from("time_entries").insert([
    { client_id: dental, worked_on: daysAgoISO(0), minutes: 90, note: "Inbox & patient emails" },
    { client_id: dental, worked_on: daysAgoISO(2), minutes: 120, note: "Recall reminder setup" },
    { client_id: realty, worked_on: daysAgoISO(1), minutes: 150, note: "Listings + social posts" },
    { client_id: realty, worked_on: daysAgoISO(3), minutes: 60, note: "CRM cleanup" },
    { client_id: fitness, worked_on: daysAgoISO(9), minutes: 45, note: "Onboarding call" },
  ]);
}
