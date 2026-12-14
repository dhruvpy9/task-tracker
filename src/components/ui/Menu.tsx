"use client";

import * as Popover from "@radix-ui/react-popover";
import type { ReactNode } from "react";
import { cx } from "./primitives";

/** Small action menu anchored to a trigger (portaled, never clipped). */
export function Menu({
  trigger,
  children,
  open,
  onOpenChange,
  align = "end",
  anchor,
}: {
  trigger?: ReactNode;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
  align?: "start" | "center" | "end";
  /** Render-prop anchor when the menu is opened programmatically. */
  anchor?: ReactNode;
}) {
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Popover.Trigger asChild>{trigger}</Popover.Trigger>}
      {anchor && <Popover.Anchor asChild>{anchor}</Popover.Anchor>}
      <Popover.Portal>
        <Popover.Content
          align={align}
          sideOffset={6}
          collisionPadding={12}
          className="pop z-[60] min-w-52 max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-line bg-elevated p-1.5 shadow-pop outline-none"
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function MenuItem({
  icon,
  children,
  onSelect,
  danger,
  disabled,
  right,
}: {
  icon?: ReactNode;
  children: ReactNode;
  onSelect: () => void;
  danger?: boolean;
  disabled?: boolean;
  right?: ReactNode;
}) {
  return (
    <Popover.Close asChild>
      <button
        type="button"
        disabled={disabled}
        onClick={onSelect}
        className={cx(
          "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] transition-colors hover:bg-fill active:bg-fill-strong disabled:opacity-35 md:min-h-9 md:text-sm",
          danger ? "text-red" : "text-fg",
        )}
      >
        {icon && <span className={cx("flex w-4 justify-center", danger ? "text-red" : "text-muted")}>{icon}</span>}
        <span className="min-w-0 flex-1 truncate">{children}</span>
        {right}
      </button>
    </Popover.Close>
  );
}

export function MenuSeparator() {
  return <div className="mx-2 my-1 h-px bg-line" />;
}
