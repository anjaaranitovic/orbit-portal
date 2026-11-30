"use client";

import { useActionState, useEffect, useRef } from "react";
import { createClientAction } from "@/app/(app)/actions";
import type { ActionState } from "@/lib/types";
import SubmitButton from "./SubmitButton";

export default function ClientForm() {
  const [state, action] = useActionState<ActionState, FormData>(createClientAction, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_120px_auto] lg:items-end">
      <div>
        <label htmlFor="name" className="label">
          Contact name *
        </label>
        <input id="name" name="name" required maxLength={80} placeholder="Mia Lopez" className="input" />
      </div>
      <div>
        <label htmlFor="company" className="label">
          Company
        </label>
        <input id="company" name="company" maxLength={80} placeholder="Brightside Dental" className="input" />
      </div>
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input id="email" name="email" type="email" placeholder="mia@company.com" className="input" />
      </div>
      <div>
        <label htmlFor="hourly_rate" className="label">
          Rate / h ($)
        </label>
        <input id="hourly_rate" name="hourly_rate" type="number" min={0} max={10000} step="0.5" defaultValue={30} className="input" />
      </div>
      <SubmitButton pendingText="Adding…">Add client</SubmitButton>
      {state.error && <p className="text-sm text-red-700 sm:col-span-2 lg:col-span-5">{state.error}</p>}
    </form>
  );
}
