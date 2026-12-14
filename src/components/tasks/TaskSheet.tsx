"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { Task, TaskInsert, TaskPriority, TaskStatus, TaskUpdate } from "@/types/db";
import { useStore } from "@/lib/store";
import { STATUS_META, STATUS_ORDER } from "@/lib/status";
import { Sheet } from "@/components/ui/Sheet";
import { Avatar, Chip } from "@/components/ui/primitives";
import { Button, Field, Segmented, inputCls, textareaCls } from "@/components/ui/fields";
import { DelayFields } from "./DelayFields";

type Mode = { kind: "edit"; task: Task } | { kind: "new"; defaults: Partial<TaskInsert> };

export function TaskSheet({ mode, onClose }: { mode: Mode; onClose: () => void }) {
  const { profiles, phases, me, createTask, updateTask, deleteTask, profileById } = useStore();
  const base: Partial<Task> =
    mode.kind === "edit" ? mode.task : { status: "todo", priority: "medium", assignee_id: me?.id ?? null, ...mode.defaults };

  const [title, setTitle] = useState(base.title ?? "");
  const [notes, setNotes] = useState(base.notes ?? "");
  const [status, setStatus] = useState<TaskStatus>(base.status ?? "todo");
  const [priority, setPriority] = useState<TaskPriority>(base.priority ?? "medium");
  const [assignee, setAssignee] = useState<string | null>(base.assignee_id ?? null);
  const [phase, setPhase] = useState<string>(base.phase_id ?? "");
  const [due, setDue] = useState(base.due_date ?? "");
  const [isToday, setIsToday] = useState(base.is_today ?? false);
  const [reason, setReason] = useState(base.status === "delayed" ? (base.delay_reason ?? "") : "");
  const [revised, setRevised] = useState(base.status === "delayed" ? (base.revised_date ?? "") : "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const delayInvalid = status === "delayed" && reason.trim().length === 0;
  const valid = title.trim().length > 0 && !delayInvalid;

  const save = () => {
    if (!valid) return;
    const fields: TaskUpdate = {
      title: title.trim(),
      notes: notes.trim() || null,
      status,
      priority,
      assignee_id: assignee,
      phase_id: phase || null,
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
      title={mode.kind === "new" ? "New task" : "Edit task"}
      footer={
        <div className="flex items-center justify-between gap-2">
          {mode.kind === "edit" ? (
            confirmDelete ? (
              <Button
                variant="danger"
                onClick={() => {
                  void deleteTask(mode.task.id);
                  onClose();
                }}
              >
                Confirm delete
              </Button>
            ) : (
              <Button variant="danger" onClick={() => setConfirmDelete(true)} aria-label="Delete task">
                <Trash2 className="h-4 w-4" />
              </Button>
            )
          ) : (
            <span className="hidden text-xs text-muted md:inline">⌘↵ to save</span>
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={save} disabled={!valid}>
              {mode.kind === "new" ? "Add task" : "Save"}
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
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) save();
        }}
      >
        <Field label="Title">
          <input
            autoFocus={mode.kind === "new"}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to happen?"
            className={inputCls}
          />
        </Field>

        <Segmented
          label="Status"
          value={status}
          onChange={setStatus}
          options={STATUS_ORDER.map((s) => ({ value: s, label: STATUS_META[s].label }))}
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

        <div>
          <span className="mb-1.5 block text-xs font-medium text-muted">Assignee</span>
          <div className="flex flex-wrap gap-2">
            <Chip active={assignee === null} onClick={() => setAssignee(null)}>
              Unassigned
            </Chip>
            {profiles.map((p) => (
              <Chip key={p.id} active={assignee === p.id} onClick={() => setAssignee(p.id)}>
                <Avatar profile={p} />
                {p.name}
              </Chip>
            ))}
          </div>
        </div>

        <Segmented
          label="Priority"
          value={priority}
          onChange={setPriority}
          options={[
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
          ]}
        />

        <div className="grid grid-cols-2 gap-3">
          <Field label="Phase">
            <select value={phase} onChange={(e) => setPhase(e.target.value)} className={inputCls}>
              <option value="">No phase</option>
              {phases.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Due date">
            <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={inputCls} />
          </Field>
        </div>

        <label className="flex h-11 cursor-pointer items-center justify-between rounded-lg border border-line px-3">
          <span className="text-sm">Pin to Today&apos;s Focus</span>
          <input
            type="checkbox"
            checked={isToday}
            onChange={(e) => setIsToday(e.target.checked)}
            className="h-4 w-4 accent-[var(--fg)]"
          />
        </label>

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
          <p className="text-xs text-muted">
            Completed {new Date(mode.task.completed_at).toLocaleString()}
            {completedBy && ` by ${completedBy.name}`}
          </p>
        )}
        <button type="submit" hidden />
      </form>
    </Sheet>
  );
}
