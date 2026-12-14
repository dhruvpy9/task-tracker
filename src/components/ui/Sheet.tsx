"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useRef, type ReactNode } from "react";

/**
 * iOS-style bottom sheet on mobile (drag the handle down to dismiss),
 * 440px right-side inspector on desktop. Esc / overlay tap close it.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ startY: number; dy: number; t: number } | null>(null);

  const isMobile = () => typeof window !== "undefined" && !window.matchMedia("(min-width: 768px)").matches;

  const onPointerDown = (e: React.PointerEvent) => {
    if (!isMobile() || (e.target as HTMLElement).closest("button")) return;
    drag.current = { startY: e.clientY, dy: 0, t: Date.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (contentRef.current) contentRef.current.style.transition = "none";
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !contentRef.current) return;
    const dy = Math.max(0, e.clientY - drag.current.startY);
    drag.current.dy = dy;
    contentRef.current.style.transform = `translate3d(0, ${dy}px, 0)`;
  };
  const onPointerUp = () => {
    const d = drag.current;
    const el = contentRef.current;
    drag.current = null;
    if (!d || !el) return;
    const velocity = d.dy / Math.max(1, Date.now() - d.t);
    el.style.transition = "transform 320ms cubic-bezier(0.32, 0.72, 0, 1)";
    if (d.dy > 110 || velocity > 0.6) {
      el.style.transform = "translate3d(0, 100%, 0)";
      // Already off-screen: skip the CSS close animation so it doesn't replay.
      setTimeout(() => {
        el.style.animation = "none";
        onOpenChange(false);
      }, 220);
    } else {
      el.style.transform = "translate3d(0, 0, 0)";
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="sheet-overlay fixed inset-0 z-50 bg-black/30 dark:bg-black/60" />
        <Dialog.Content
          ref={contentRef}
          tabIndex={-1}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            // Keep a field React already auto-focused; otherwise focus the sheet
            // itself (not the close button, which would show a focus ring).
            const el = contentRef.current;
            if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
          }}
          className="sheet-content fixed outline-none inset-x-0 bottom-0 z-50 flex max-h-[88dvh] flex-col rounded-t-[20px] border-t border-line bg-elevated shadow-pop outline-none md:inset-y-0 md:left-auto md:right-0 md:h-[100dvh] md:max-h-none md:w-[440px] md:rounded-none md:border-l md:border-t-0"
        >
          {/* Drag zone: handle + header */}
          <div
            className="shrink-0 touch-none select-none md:touch-auto md:select-auto"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div className="flex justify-center pb-1 pt-2.5 md:hidden" aria-hidden>
              <div className="h-[5px] w-9 rounded-full bg-fill-strong" />
            </div>
            <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-1.5 md:pt-5">
              <div className="min-w-0 pt-1">
                <Dialog.Title className="text-[17px] font-semibold tracking-[-0.02em]">{title}</Dialog.Title>
                {description ? (
                  <Dialog.Description className="mt-0.5 line-clamp-2 text-[13px] text-muted">{description}</Dialog.Description>
                ) : (
                  <Dialog.Description className="sr-only">{title}</Dialog.Description>
                )}
              </div>
              <Dialog.Close
                className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted transition-transform hover:bg-fill hover:text-fg active:scale-90"
                aria-label="Close"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-fill">
                  <X className="h-4 w-4" />
                </span>
              </Dialog.Close>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">{children}</div>

          {footer && (
            <div className="shrink-0 border-t border-line bg-elevated px-5 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)]">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
