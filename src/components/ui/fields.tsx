import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("block text-xs font-bold uppercase tracking-[0.12em] text-ink/70", className)}
      {...props}
    />
  );
}

const fieldBase =
  "w-full border border-line bg-white px-4 text-sm text-ink placeholder:text-muted/60 transition-colors focus:border-ink focus:outline-none disabled:bg-cream disabled:opacity-70";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldBase, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-28 py-3 leading-relaxed", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(fieldBase, "h-11 appearance-none pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {required ? <span className="ml-1 text-brand">*</span> : null}
      </Label>
      {children}
      {hint && !error ? <p className="text-xs leading-relaxed text-muted">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs font-medium text-brand">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function FormAlert({
  tone = "error",
  children,
}: {
  tone?: "error" | "success" | "info";
  children: ReactNode;
}) {
  const styles = {
    error: "border-brand/30 bg-brand/5 text-brand-dark",
    success: "border-emerald-700/25 bg-emerald-50 text-emerald-900",
    info: "border-ink/15 bg-white text-ink",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("border px-4 py-3 text-sm leading-relaxed", styles)}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "brand" | "dark" | "success" | "warning" | "muted";
  className?: string;
}) {
  const tones = {
    neutral: "bg-white text-ink border-line",
    brand: "bg-brand text-white border-brand",
    dark: "bg-ink text-white border-ink",
    success: "bg-emerald-50 text-emerald-800 border-emerald-700/20",
    warning: "bg-amber-50 text-amber-800 border-amber-700/20",
    muted: "bg-cream text-muted border-line",
  }[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em]",
        tones,
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-ink/10", className)} />;
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-line bg-white px-6 py-16 text-center">
      <p className="text-lg font-bold tracking-tight text-ink">{title}</p>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
