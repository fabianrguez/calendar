import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useFocusScope } from "./hooks/use-focus-scope";
import { cn } from "./utils";

const MARGIN = 8;
const GAP = 6;

/** Floating panel next to `anchor` (viewport rect). Closes on Escape, outside click and resize. */
export function Popover({
  anchor,
  onClose,
  label,
  className,
  children,
}: {
  anchor: DOMRect;
  onClose: () => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;

    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = anchor.right + GAP;

    if (left + width > vw - MARGIN) left = anchor.left - width - GAP;
    if (left < MARGIN) left = Math.min(Math.max(anchor.left, MARGIN), Math.max(MARGIN, vw - width - MARGIN));
    const top = Math.min(Math.max(anchor.top, MARGIN), Math.max(MARGIN, vh - height - MARGIN));

    setPos({ left, top });
    el.focus({ preventScroll: true });
  }, [anchor]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && onClose();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();

    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onClose);

    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onClose);
    };
  }, [onClose]);

  useFocusScope(ref, { trap: false });

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={label}
      tabIndex={-1}
      style={{ position: "fixed", left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? "visible" : "hidden" }}
      className={cn(
        "cal-popover z-50 w-72 max-w-[calc(100vw-16px)] rounded-[calc(var(--cal-radius,0.375rem)*1.5)] border border-slate-200 bg-white p-3 text-sm text-slate-800 shadow-xl outline-none",
        className,
      )}
    >
      {children}
    </div>
  );
}
