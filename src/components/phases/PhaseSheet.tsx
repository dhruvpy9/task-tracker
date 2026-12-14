"use client";

import { useState } from "react";
import type { PhaseStatus } from "@/types/db";
import { useStore } from "@/lib/store";
import { Sheet } from "@/components/ui/Sheet";
import { Button, Field, Segmented, inputCls, textareaCls } from "@/components/ui/fields";
import { DateChips } from "@/components/tasks/DateChips";

export function PhaseSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { phases, createPhase, updatePhase } = useStore();
  const phase = id ? phases.find((p) => p.id === id) : undefined;
  const [title, setTitle] = useState(phase?.title ?? "");
  const [description, setDescription] = useState(phase?.description ?? "");
  const [status, setStatus] = useState<PhaseStatus>(phase?.status ?? (phases.some((p) => p.status === "active") ? "upcoming" : "active"));
  const [target, setTarget] = useState(phase?.target_date ?? "");
  const valid = title.trim().length > 0;

  const save = () => {
    if (!valid) return;
    const fields = {
      title: title.trim(),
      description: description.trim() || null,
      status,
      target_date: target || null,
    };
    if (phase) void updatePhase(phase.id, fields);
    else void createPhase(fields);
    onClose();
  };

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      title={phase ? "Edit phase" : "New phase"}
      footer={
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onClose} className="flex-1 md:ml-auto md:flex-none">
            Cancel
          </Button>
          <Button onClick={save} disabled={!valid} className="flex-[2] md:flex-none">
            {phase ? "Save" : "Create phase"}
          </Button>
        </div>
      }
    >
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <input
          autoFocus={!phase}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Phase name"
          aria-label="Phase name"
          className="w-full bg-transparent text-[19px] font-semibold tracking-[-0.02em] outline-none placeholder:font-medium placeholder:text-faint md:text-[18px]"
        />
        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "active", label: "Active" },
            { value: "upcoming", label: "Upcoming" },
            { value: "completed", label: "Completed" },
          ]}
        />
        <div>
          <Field label="Target date">
            <input type="date" value={target} onChange={(e) => setTarget(e.target.value)} className={inputCls} />
          </Field>
          <DateChips value={target} onChange={setTarget} />
        </div>
        <Field label="Description">
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this phase deliver?"
            className={textareaCls}
          />
        </Field>
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}
