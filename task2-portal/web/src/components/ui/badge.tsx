import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
  {
    variants: {
      tone: {
        default: "border-transparent bg-secondary text-secondary-foreground",
        primary: "border-transparent bg-[var(--accent-soft)] text-[var(--primary-hover)]",
        success: "border-transparent bg-[var(--accent-soft)] text-[var(--primary-hover)]",
        accent: "border-transparent bg-[var(--accent-soft)] text-[var(--primary-hover)]",
        warning: "border-transparent bg-amber-100 text-amber-700",
        outline: "border-border bg-transparent text-foreground",
      },
    },
    defaultVariants: {
      tone: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export { badgeVariants };
