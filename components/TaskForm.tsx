"use client";

import { useActionState, useEffect, useRef } from "react";
import { createTaskAction } from "@/app/(app)/actions";
import type { ActionState } from "@/lib/types";
import SubmitButton from "./SubmitButton";

export default function TaskForm({ clientId }: { clientId: string }) {
  const [state, action] = useActionState<ActionState, FormData>(createTaskAction, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) form.current?.reset();
  }, [state]);

  return (
    <form ref={form} action={action} className="grid gap-3 border-b border-line p-5 sm:grid-cols-[1fr_150px_auto] sm:items-end">
      <input type="hidden" name="client_id" value={clientId} />
      <div>
        <label htmlFor="title" className="label">
          New task
        </label>
        <input id="title" name="title" required maxLength={200} placeholder="e.g. Send invoice reminders" className="input" />
      </div>
      <div>
        <label htmlFor="due_date" className="label">
          Due
        </label>
        <input id="due_date" name="due_date" type="date" className="input" />
      </div>
      <SubmitButton pendingText="Adding…">Add task</SubmitButton>
      {state.error && <p className="text-sm text-red-700 sm:col-span-3">{state.error}</p>}
    </form>
  );
}
