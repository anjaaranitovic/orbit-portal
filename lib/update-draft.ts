import type { Client, Task, TimeEntry } from "./types";
import { formatHours, formatMoney } from "./format";

// Drafts a weekly status email for a client. Uses Claude when ANTHROPIC_API_KEY
// is set; otherwise (or if the call fails) builds it from a template.

interface Input {
  client: Client;
  tasks: Task[];
  entries: TimeEntry[]; // last 7 days
  senderEmail: string;
}

function templateDraft({ client, tasks, entries }: Input): string {
  const done = tasks.filter((t) => t.status === "done" && t.completed_at && Date.now() - Date.parse(t.completed_at) < 7 * 86_400_000);
  const doing = tasks.filter((t) => t.status === "doing");
  const next = tasks.filter((t) => t.status === "todo").slice(0, 3);
  const minutes = entries.reduce((n, e) => n + e.minutes, 0);
  const firstName = client.name.split(" ")[0];

  const list = (items: Task[]) => items.map((t) => `• ${t.title}`).join("\n");

  return [
    `Hi ${firstName},`,
    "",
    "Here's your update for the past week.",
    done.length ? `\nCompleted:\n${list(done)}` : "",
    doing.length ? `\nIn progress:\n${list(doing)}` : "",
    next.length ? `\nUp next:\n${list(next)}` : "",
    `\nTime logged: ${formatHours(minutes)}${client.hourly_rate > 0 ? ` (≈ ${formatMoney((minutes / 60) * client.hourly_rate)})` : ""}.`,
    "",
    "Let me know if you'd like to change any priorities.",
    "",
    "Best,",
  ]
    .filter((line, i, arr) => !(line === "" && arr[i - 1] === ""))
    .join("\n");
}

async function claudeDraft(input: Input, apiKey: string): Promise<string> {
  const { client, tasks, entries } = input;
  const facts = {
    client: { name: client.name, company: client.company },
    tasks: tasks.map((t) => ({ title: t.title, status: t.status, due: t.due_date, completed_at: t.completed_at })),
    time_last_7_days: entries.map((e) => ({ date: e.worked_on, minutes: e.minutes, note: e.note })),
    hourly_rate_usd: client.hourly_rate,
  };

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5-5",
      max_tokens: 700,
      system:
        "You write short, warm, professional weekly status emails from a freelancer or virtual assistant to their client. Use only the facts given. Plain text, no subject line, under 160 words, end with 'Best,'.",
      messages: [{ role: "user", content: JSON.stringify(facts) }],
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Claude API error ${res.status}`);

  const data = (await res.json()) as { content?: Array<{ type: string; text?: string }> };
  const text = data.content?.filter((b) => b.type === "text").map((b) => b.text ?? "").join("").trim();
  if (!text) throw new Error("Empty response from Claude");
  return text;
}

export async function draftClientUpdate(input: Input): Promise<{ text: string; source: "claude" | "template" }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (key) {
    try {
      return { text: await claudeDraft(input, key), source: "claude" };
    } catch (err) {
      console.error("[update-draft] falling back to template:", err);
    }
  }
  return { text: templateDraft(input), source: "template" };
}
