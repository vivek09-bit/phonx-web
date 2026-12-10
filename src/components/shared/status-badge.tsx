"use client";

type Status = "active" | "draft" | "published" | "ringing" | "answered" | "ended" | "failed" | "paused" | "scheduled";

interface StatusBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  status: Status;
}

const variants: Record<Status, { className: string; label: string }> = {
  active:   { className: "bg-success/10 text-success ring-1 ring-inset ring-success/20",       label: "Active" },
  draft:    { className: "bg-muted text-muted-foreground ring-1 ring-inset ring-border",        label: "Draft" },
  published:{ className: "bg-primary/10 text-primary ring-1 ring-inset ring-primary/20",        label: "Published" },
  ringing:  { className: "bg-warning/10 text-warning ring-1 ring-inset ring-warning/20 animate-pulse", label: "Ringing" },
  answered: { className: "bg-success/10 text-success ring-1 ring-inset ring-success/20",        label: "Answered" },
  ended:    { className: "bg-muted-foreground/10 text-muted-foreground ring-1 ring-inset ring-border/50", label: "Ended" },
  failed:   { className: "bg-destructive/10 text-destructive ring-1 ring-inset ring-destructive/20", label: "Failed" },
  paused:   { className: "bg-warning/10 text-warning ring-1 ring-inset ring-warning/20",        label: "Paused" },
  scheduled:{ className: "bg-info/10 text-info ring-1 ring-inset ring-info/20",                  label: "Scheduled" },
};

export function StatusBadge({ children, status, className = "", ...props }: StatusBadgeProps) {
  const variant = variants[status] || variants.draft;
  return (
    <div className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${variant.className} ${className}`} {...props}>
      <span className={status === "ringing" ? "relative flex h-2 w-2" : ""}>
        {status === "ringing" && <span className="absolute inline-flex h-full w-full rounded-full bg-current opacity-75 animate-ping" />}
        <span className="relative block h-1.5 w-1.5 rounded-full bg-current" />
      </span>
      <span className="truncate">{children || variant.label}</span>
    </div>
  );
}
