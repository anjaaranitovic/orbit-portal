"use client";

import { useState, useTransition } from "react";
import { draftUpdateAction } from "@/app/(app)/actions";

export default function DraftUpdate({ clientId, clientEmail }: { clientId: string; clientEmail: string | null }) {
  const [text, setText] = useState("");
  const [source, setSource] = useState<"claude" | "template" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  function generate() {
    setError(null);
    start(async () => {
      const res = await draftUpdateAction(clientId);
      if (res.error || !res.text) return setError(res.error ?? "Couldn't draft the update.");
      setText(res.text);
      setSource(res.source ?? null);
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  }

  const mailto = clientEmail ? `mailto:${clientEmail}?subject=${encodeURIComponent("Weekly update")}&body=${encodeURIComponent(text)}` : null;

  return (
    <section className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">Weekly client update</h2>
          <p className="text-sm text-muted">Turns the last 7 days of tasks and hours into a ready-to-send email.</p>
        </div>
        <button type="button" onClick={generate} disabled={pending} className="btn-primary">
          {pending ? "Drafting…" : text ? "Redraft" : "Draft update"}
        </button>
      </div>

      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      {text && (
        <div className="mt-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={12}
            className="w-full rounded-lg border border-line bg-canvas p-3 text-sm leading-relaxed focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/10"
            aria-label="Draft email"
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" onClick={copy} className="btn-ghost h-9">
              {copied ? "Copied" : "Copy"}
            </button>
            {mailto && (
              <a href={mailto} className="btn-ghost h-9">
                Open in email
              </a>
            )}
            <span className="ml-auto text-xs text-muted">{source === "claude" ? "Written by Claude" : "Template draft · AI draft when Claude is connected"}</span>
          </div>
        </div>
      )}
    </section>
  );
}
