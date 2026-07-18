import { cn } from "@/lib/utils";
import type { AnnouncementPriority } from "@/types";

const PRIORITY_STYLES: Record<
  AnnouncementPriority,
  {
    label: string;
    dot: string;
    badge: string;
    bar: string;
  }
> = {
  high: {
    label: "High",
    dot: "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.65)]",
    badge:
      "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
    bar: "border-l-rose-400",
  },
  normal: {
    label: "Normal",
    dot: "bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.55)]",
    badge:
      "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-300",
    bar: "border-l-violet-400",
  },
  low: {
    label: "Low",
    dot: "bg-slate-400 shadow-[0_0_6px_rgba(148,163,184,0.45)] dark:bg-slate-500",
    badge:
      "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-600 dark:bg-slate-500/15 dark:text-slate-300",
    bar: "border-l-slate-300 dark:border-l-slate-500",
  },
};

export function getPriorityStyles(priority: AnnouncementPriority) {
  return PRIORITY_STYLES[priority] ?? PRIORITY_STYLES.normal;
}

/** Soft light indicator for High / Normal / Low priority */
export function PriorityBadge({
  priority,
  className,
}: {
  priority: AnnouncementPriority;
  className?: string;
}) {
  const style = getPriorityStyles(priority);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
        style.badge,
        className
      )}
    >
      <span
        className={cn("h-2 w-2 shrink-0 rounded-full", style.dot)}
        aria-hidden
      />
      {style.label}
    </span>
  );
}
