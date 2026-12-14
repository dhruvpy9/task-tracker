"use client";

import { Field, inputCls, textareaCls } from "@/components/ui/fields";

/** "Why is this delayed?" (required) + optional new target date. */
export function DelayFields({
  reason,
  setReason,
  revised,
  setRevised,
  autoFocus,
}: {
  reason: string;
  setReason: (v: string) => void;
  revised: string;
  setRevised: (v: string) => void;
  autoFocus?: boolean;
}) {
  const blank = reason.trim().length === 0;
  return (
    <div className="space-y-3 rounded-xl border border-delayed-line bg-delayed-bg/60 p-3">
      <Field label="Why is this delayed? *">
        <textarea
          rows={3}
          autoFocus={autoFocus}
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="What's blocking this?"
          className={textareaCls}
          aria-invalid={blank}
        />
      </Field>
      <Field label="New target date (optional)">
        <input type="date" value={revised} onChange={(e) => setRevised(e.target.value)} className={inputCls} />
      </Field>
    </div>
  );
}
