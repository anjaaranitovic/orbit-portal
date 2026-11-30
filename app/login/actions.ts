"use server";

import { redirect } from "next/navigation";
import { isConfigured, supabaseServer } from "@/lib/supabase/server";
import { seedDemoData } from "@/lib/demo-seed";
import type { ActionState } from "@/lib/types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Only allow redirects to our own pages (prevents open-redirects via ?next=). */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." } as const;
  if (password.length < 8) return { error: "Password must be at least 8 characters." } as const;
  return { email, password } as const;
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isConfigured()) return { error: "Supabase isn't configured yet." };
  const creds = readCredentials(formData);
  if ("error" in creds) return { error: creds.error };

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword(creds);
  if (error) return { error: error.message === "Invalid login credentials" ? "Wrong email or password." : error.message };

  redirect(safeNext(formData.get("next")));
}

export async function signupAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!isConfigured()) return { error: "Supabase isn't configured yet." };
  const creds = readCredentials(formData);
  if ("error" in creds) return { error: creds.error };

  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signUp(creds);
  if (error) return { error: error.message };

  // With "Confirm email" on, Supabase returns no session until the link is clicked.
  if (!data.session) return { ok: true, message: "Check your inbox to confirm your email, then log in." };

  redirect("/dashboard");
}

export async function demoLoginAction(): Promise<void> {
  const email = process.env.DEMO_EMAIL;
  const password = process.env.DEMO_PASSWORD;
  if (!isConfigured() || !email || !password) redirect("/login?error=demo");

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect("/login?error=demo");

  await seedDemoData(supabase);
  redirect("/dashboard");
}
