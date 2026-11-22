import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { usePlan } from "@/lib/plan/store";

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("rounded-lg border border-line bg-surface", className)}>{children}</section>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-medium uppercase tracking-widest text-muted">{children}</p>;
}

export function CheckRow({ id, text, detail }: { id: string; text: string; detail?: string }) {
  const on = usePlan((s) => Boolean(s.checks[id]));
  const toggle = usePlan((s) => s.toggle);
  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      className="flex min-h-11 w-full items-start gap-3 rounded-md px-2 py-2 text-left hover:bg-soft"
    >
      <span
        className={cn(
          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-sm border",
          on ? "border-primary bg-primary text-primary-fg" : "border-line bg-surface text-transparent",
        )}
        aria-hidden
      >
        <Check className="size-3.5" />
      </span>
      <span className="min-w-0">
        <span className={cn("block text-sm leading-snug", on && "text-muted")}>{text}</span>
        {detail ? <span className="mt-1 block text-sm leading-snug text-muted">{detail}</span> : null}
      </span>
    </button>
  );
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted">{label}</span>
        <span className="tabular-nums text-ink">
          {value}
          <span className="text-muted">/{max}</span>
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-soft">
        <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-line bg-bg px-3 py-2 text-sm text-ink outline-none focus:border-primary";

export function Stamp({
  children,
  tone = "primary",
}: {
  children: ReactNode;
  tone?: "primary" | "accent" | "muted";
}) {
  const tones = {
    primary: "border-primary text-primary",
    accent: "border-accent text-accent",
    muted: "border-line text-muted",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border px-1.5 py-0.5 text-xs font-medium uppercase tracking-wide",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}
