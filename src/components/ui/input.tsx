import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-12 w-full rounded-xl bg-bg-elevated px-4 text-base text-fg shadow-[var(--shadow-border)]",
        "placeholder:text-fg-subtle",
        "transition-[box-shadow] duration-150 ease-out",
        "focus-visible:outline-none focus-visible:shadow-[var(--shadow-border-hover)] focus-visible:ring-2 focus-visible:ring-accent/30",
        "disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
