"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Task, TaskInsert, TaskPriority, TaskStatus, TaskUpdate } from "@/types/db";
import { useStore } from "@/lib/store";
import { formatTime, formatDay, dayOf } from "@/lib/dates";
import { Sheet } from "@/components/ui/Sheet";
import { Initials } from "@/components/ui/primitives";
import { Button, ChipSelect, Field, Segmented, Toggle, inputCls, textareaCls } from "@/components/ui/fields";
import { DelayFields } from "./DelayFields";
import { DateChips } from "./DateChips";
import { StatusRing } from "./StatusControl";

type Mode = { kind: "edit"; task: Task } | { kind: "new"; defaults: Partial<TaskInsert> };

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "todo", label: "Pending" },
  { value: "in_progress", label: "Active" },
  { value: "delayed", label: "Delayed" },
  { value: "completed", label: "Done" },
];

export function TaskSheet({ mode, onClose }: { mode: Mode; onClose: () => void }) {
  const { profiles, phases, me, createTask, updateTask, deleteTask, profileById } = useStore();
  const base: Partial<Task> =
    mode.kind === "edit"
      ? mode.task
      : { status: "todo", priority: "medium", assignee_id: me?.id ?? null, ...mode.defaults };

  const [title, setTitle] = useState(base.title ?? "");
  const [notes, setNotes] = useState(base.notes ?? "");
  const [status, setStatus] = useState<TaskStatus>(base.status ?? "todo");
  const [priority, setPriority] = useState<TaskPriority>(base.priority ?? "medium");
  const [assignee, setAssignee] = useState<string | null>(base.assignee_id ?? null);
  const [phase, setPhase] = useState<string | null>(base.phase_id ?? null);
  const [due, setDue] = useState(base.due_date ?? "");
  const [isToday, setIsToday] = useState(base.is_today ?? false);
  const [reason, setReason] = useState(base.status === "delayed" ? (base.delay_reason ?? "") : "");
  const [revised, setRevised] = useState(base.status === "delayed" ? (base.revised_date ?? "") : "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const delayInvalid = status === "delayed" && reason.trim().length === 0;
  const valid = title.trim().length > 0 && !delayInvalid;

  // Completed phases are hidden from the picker unless the task already sits in one.
  const phaseOptions = phases.filter((p) => p.status !== "completed" || p.id === phase);

  const save = () => {
    if (!valid) return;
    const fields: TaskUpdate = {
      title: title.trim(),
      notes: notes.trim() || null,
      status,
      priority,
      assignee_id: assignee,
      phase_id: phase,
      due_date: due || null,
      is_today: isToday,
      ...(status === "delayed" ? { delay_reason: reason.trim(), revised_date: revised || null } : {}),
    };
    if (mode.kind === "new") {
      void createTask({ ...fields, title: fields.title! });
    } else {
      // Only send what changed so we don't clobber a teammate's concurrent edit.
      const t = mode.task;
      const diff: TaskUpdate = {};
      (Object.keys(fields) as (keyof TaskUpdate)[]).forEach((k) => {
        if (fields[k] !== t[k]) (diff as Record<string, unknown>)[k] = fields[k];
      });
      if (Object.keys(diff).length) void updateTask(t.id, diff);
    }
    onClose();
  };

  const completedBy = mode.kind === "edit" ? profileById(mode.task.completed_by) : undefined;

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      title={mode.kind === "new" ? "New task" : "Task"}
      footer={
        <div className="flex items-center gap-2">
          {mode.kind === "edit" &&
            (confirmDelete ? (
              <Button
                variant="danger"
                onClick={() => {
                  void deleteTask(mode.task.id);
                  onClose();
                }}
              >
                Delete?
              </Button>
            ) : (
              <Button variant="plain" onClick={() => setConfirmDelete(true)} aria-label="Delete task" className="w-11 px-0">
                <Trash2 className="h-[18px] w-[18px]" />
              </Button>
            ))}
          {mode.kind === "new" && (
            <span className="hidden text-[12px] text-faint md:inline">⌘↵ to save · Esc to close</span>
          )}
          <Button variant="ghost" onClick={onClose} className="ml-auto">
            Cancel
          </Button>
          <Button onClick={save} disabled={!valid} className="min-w-24">
            {mode.kind === "new" ? "Add task" : "Save"}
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
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
        }}
      >
        <input
          autoFocus={mode.kind === "new"}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to happen?"
          aria-label="Title"
          className="w-full bg-transparent text-[19px] font-semibold tracking-[-0.02em] outline-none placeholder:font-medium placeholder:text-faint md:text-[18px]"
        />

        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={STATUS_OPTIONS.map((o) => ({
            value: o.value,
            label: (
              <>
                <span className="hidden min-[380px]:inline-flex">
                  <StatusRing status={o.value} size={13} />
                </span>
                {o.label}
              </>
            ),
          }))}
        />

        {status === "delayed" && (
          <DelayFields
            reason={reason}
            setReason={setReason}
            revised={revised}
            setRevised={setRevised}
            autoFocus={mode.kind === "edit" && mode.task.status !== "delayed"}
          />
        )}

        <ChipSelect<string | null>
          label="Assignee"
          value={assignee}
          onChange={setAssignee}
          options={[
            ...profiles.map((p) => ({
              value: p.id as string | null,
              label: (
                <span className="flex items-center gap-1.5">
                  <Initials profile={p} size="xs" />
                  {p.name}
                </span>
              ),
            })),
            { value: null, label: "Unassigned" },
          ]}
        />

        <Segmented
          label="Priority"
          value={priority}
          onChange={setPriority}
          options={[
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            {
              value: "high",
              label: (
                <>
                  <span className="h-1.5 w-1.5 rounded-full bg-red" /> High
                </>
              ),
            },
          ]}
        />

        {phaseOptions.length > 0 && (
          <ChipSelect<string | null>
            label="Phase"
            value={phase}
            onChange={setPhase}
            options={[
              ...phaseOptions.map((p) => ({ value: p.id as string | null, label: p.title })),
              { value: null, label: "No phase" },
            ]}
          />
        )}

        <div>
          <Field label="Due date">
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={inputCls} />
          </Field>
          <DateChips value={due} onChange={setDue} />
        </div>

        <Toggle checked={isToday} onChange={setIsToday} label="Pin to Today" hint="Shows in Today's focus list" />

        <Field label="Notes">
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Context, links…"
            className={textareaCls}
          />
        </Field>

        {mode.kind === "edit" && mode.task.completed_at && (
          <p className="text-[12px] tabular-nums text-muted">
            Completed {formatDay(dayOf(mode.task.completed_at))} at {formatTime(mode.task.completed_at)}
            {completedBy && ` by ${completedBy.name}`}
          </p>
        )}
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}
