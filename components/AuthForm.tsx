"use client";

import { useActionState, useState } from "react";
import { loginAction, signupAction } from "@/app/login/actions";
import type { ActionState } from "@/lib/types";
import SubmitButton from "./SubmitButton";

export default function AuthForm({ next, initialMode }: { next: string; initialMode: "login" | "signup" }) {
  const [mode, setMode] = useState(initialMode);
  const [loginState, login] = useActionState<ActionState, FormData>(loginAction, {});
  const [signupState, signup] = useActionState<ActionState, FormData>(signupAction, {});
  const state = mode === "login" ? loginState : signupState;

  return (
    <div>
      <div className="mb-6 grid grid-cols-2 rounded-lg bg-canvas p-1 text-sm font-semibold" role="tablist">
        {(["login", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`rounded-md py-2 transition ${mode === m ? "bg-white shadow-sm" : "text-muted hover:text-ink"}`}
          >
            {m === "login" ? "Log in" : "Sign up"}
          </button>
        ))}
      </div>

      <form action={mode === "login" ? login : signup} className="space-y-4">
        <input type="hidden" name="next" value={next} />
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="input"
          />
          {mode === "signup" && <p className="mt-1 text-xs text-muted">At least 8 characters.</p>}
        </div>

        {state.error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{state.error}</p>}
        {state.message && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">{state.message}</p>}

        <SubmitButton pendingText={mode === "login" ? "Logging in…" : "Creating account…"} className="w-full">
          {mode === "login" ? "Log in" : "Create account"}
        </SubmitButton>
      </form>
    </div>
  );
}
