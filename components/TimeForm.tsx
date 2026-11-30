"use client";

import { useActionState, useEffect, useRef } from "react";
import { logTimeAction } from "@/app/(app)/actions";
import type { ActionState } from "@/lib/types";
import SubmitButton from "./SubmitButton";

export default function TimeForm({ clientId, today, tasks }: { clientId: string; today: string; tasks: { id: string; title: string }[] }) {
  const [state, action] = useActionState<ActionState, FormData>(logTimeAction, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="grid gap-3 border-b border-line p-5 sm:grid-cols-2">
      <input type="hidden" name="client_id" value={clientId} />
      <div>
        <label htmlFor="hours" className="label">
          Hours
        </label>
        <input id="hours" name="hours" type="number" min={0.25} max={24} step={0.25} required placeholder="1.5" className="input" />
      </div>
      <div>
        <label htmlFor="worked_on" className="label">
          Date
        </label>
        <input id="worked_on" name="worked_on" type="date" required defaultValue={today} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="task_id" className="label">
          Task (optional)
        </label>
        <select id="task_id" name="task_id" defaultValue="" className="input">
          <option value="">No specific task</option>
          {tasks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="note" className="label">
          Note
        </label>
        <input id="note" name="note" maxLength={200} placeholder="What did you work on?" className="input" />
      </div>
      <SubmitButton pendingText="Logging…" className="sm:col-span-2">
        Log time
      </SubmitButton>
      {state.error && <p className="text-sm text-red-700 sm:col-span-2">{state.error}</p>}
    </form>
  );
}
