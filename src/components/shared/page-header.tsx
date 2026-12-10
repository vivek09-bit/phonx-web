import { cn } from "cn";

export function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>}
        <h1 className={cn("mt-2 text-2xl sm:text-3xl font-bold tracking-tight font-heading", !eyebrow && "mt-0")}>{title}</h1>
        {description && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{description}</p>}
      </div>
      {action}
    </div>
  );
}
