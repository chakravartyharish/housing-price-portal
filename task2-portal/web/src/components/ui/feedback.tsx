import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "./card";

/** Accessible loading spinner with optional label. */
export function Spinner({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex items-center gap-3 text-sm text-muted-foreground", className)}
    >
      <span className="size-5 animate-spin rounded-full border-2 border-secondary border-t-primary" />
      {label ?? "Loading…"}
    </div>
  );
}

/**
 * KPI stat card. Backward-compatible API ({ label, value, hint }) with an
 * optional leading icon and accent for the upgraded dashboards.
 */
export function StatCard({
  label,
  value,
  hint,
  icon,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {icon && (
          <span className="grid size-9 place-items-center rounded-lg bg-[var(--accent-soft)] text-primary">
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 font-serif text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}
