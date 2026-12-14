"use client";

import { AlertTriangle } from "lucide-react";
import { Field, inputCls, textareaCls } from "@/components/ui/fields";
import { DateChips } from "./DateChips";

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
  return (
    <div className="space-y-4 rounded-2xl border border-amber-line bg-amber-soft p-4">
      {reason.trim().length === 0 && (
        <div className="flex items-center gap-2 text-[13px] font-medium text-amber">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          A reason is required to mark this delayed
        </div>
      )}
      <Field label="Why is this delayed?">
        <textarea
          rows={3}
          autoFocus={autoFocus}
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="What's blocking this?"
          className={textareaCls}
        />
      </Field>
      <div>
        <Field label="New target date (optional)">
          <input type="date" value={revised} onChange={(e) => setRevised(e.target.value)} className={inputCls} />
        </Field>
        <DateChips value={revised} onChange={setRevised} />
      </div>
    </div>
  );
}
