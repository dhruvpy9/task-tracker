"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/fields";
import { DelayFields } from "./DelayFields";

export function DelaySheet({ id, onClose }: { id: string; onClose: () => void }) {
  const { tasks, updateTask } = useStore();
  const task = tasks.find((t) => t.id === id);
  const [reason, setReason] = useState(task?.status === "delayed" ? (task.delay_reason ?? "") : "");
  const [revised, setRevised] = useState(task?.status === "delayed" ? (task.revised_date ?? "") : "");
  const valid = reason.trim().length > 0;

  const submit = () => {
    if (!task || !valid) return;
    void updateTask(task.id, {
      status: "delayed",
      delay_reason: reason.trim(),
      revised_date: revised || null,
    });
    onClose();
  };

  return (
    <Sheet
      open
      onOpenChange={(o) => !o && onClose()}
      title={task?.status === "delayed" ? "Update delay" : "Mark as delayed"}
      description={task?.title}
      footer={
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onClose} className="flex-1 md:flex-none">
            Cancel
          </Button>
          <Button onClick={submit} disabled={!valid} className="flex-[2] md:ml-auto md:flex-none">
            {task?.status === "delayed" ? "Save" : "Mark delayed"}
          </Button>
        </div>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
        }}
      >
        <DelayFields reason={reason} setReason={setReason} revised={revised} setRevised={setRevised} autoFocus />
      </form>
    </Sheet>
  );
}
