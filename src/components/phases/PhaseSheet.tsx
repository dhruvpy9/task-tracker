"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { PhaseStatus } from "@/types/db";
import { useStore } from "@/lib/store";
import { Sheet } from "@/components/ui/Sheet";
import { Button, Field, Segmented, inputCls, textareaCls } from "@/components/ui/fields";

export function PhaseSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { phases, tasks, createPhase, updatePhase, deletePhase } = useStore();
  const phase = id ? phases.find((p) => p.id === id) : undefined;
  const [title, setTitle] = useState(phase?.title ?? "");
  const [description, setDescription] = useState(phase?.description ?? "");
  const [status, setStatus] = useState<PhaseStatus>(phase?.status ?? "upcoming");
  const [target, setTarget] = useState(phase?.target_date ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const valid = title.trim().length > 0;
  const taskCount = phase ? tasks.filter((t) => t.phase_id === phase.id).length : 0;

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
        <div className="flex items-center justify-between gap-2">
          {phase ? (
            confirmDelete ? (
              <Button
                variant="danger"
                onClick={() => {
                  void deletePhase(phase.id);
                  onClose();
                }}
              >
                Delete{taskCount ? ` (${taskCount} tasks unlinked)` : ""}
              </Button>
            ) : (
              <Button variant="danger" onClick={() => setConfirmDelete(true)} aria-label="Delete phase">
                <Trash2 className="h-4 w-4" />
              </Button>
            )
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={save} disabled={!valid}>
              {phase ? "Save" : "Create phase"}
            </Button>
          </div>
        </div>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <Field label="Name">
          <input
            autoFocus={!phase}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Phase name"
            className={inputCls}
          />
        </Field>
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
        <Field label="Target date">
          <input type="date" value={target} onChange={(e) => setTarget(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Description">
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={textareaCls}
          />
        </Field>
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}
