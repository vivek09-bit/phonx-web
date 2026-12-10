import Link from "next/link";
import { Activity, Bot, CreditCard, FileText, Headphones, LayoutDashboard, Phone, Settings, Users, Volume2 } from "lucide-react";
import { demoWorkspace } from "@/lib/demo-data";
import { cn } from "cn";
import { ThemeToggle } from "@/components/theme-toggle";

const navigation = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/app/agents", label: "Agents", icon: Bot },
  { href: "/app/phone-numbers", label: "Phone numbers", icon: Phone },
  { href: "/app/calls", label: "Calls", icon: Headphones },
  { href: "/app/contacts", label: "Contacts", icon: Users },
  { href: "/app/knowledge", label: "Knowledge", icon: FileText },
  { href: "/app/billing", label: "Usage & billing", icon: CreditCard },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background md:grid md:grid-cols-[264px_minmax(0,1fr)] font-sans">
      <aside className="border-r border-border/50 bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:h-screen">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-border/50 px-5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform hover:scale-105">
            <Volume2 size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold tracking-tight font-heading text-sidebar-foreground">Callflow</p>
            <p className="truncate text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Studio</p>
          </div>
          <span className="inline-flex h-2 w-2 shrink-0 items-center justify-center rounded-full bg-emerald-500" title="All systems operational" />
        </div>

        {/* Nav */}
        <nav aria-label="Workspace navigation" className="flex gap-1 overflow-x-auto p-3 md:flex-col md:overflow-visible">
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={href === "/app" ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-all hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                href === "/app" && "bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-sm ring-1 ring-inset ring-primary/10"
              )}
            >
              <Icon size={18} className="shrink-0" />
              <span className="truncate">{label}</span>
            </Link>
          ))}
        </nav>

        {/* Workspace card */}
        <div className="hidden border-t border-border/50 p-4 md:block">
          <div className="rounded-xl border border-border/50 bg-background/50 p-4">
            <p className="text-xs font-semibold">{demoWorkspace.name}</p>
            <p className="mt-1 truncate text-[11px] text-muted-foreground">{demoWorkspace.email}</p>
            <Link href="/login" className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground transition hover:text-foreground">
              <Activity size={12} />Sign out
            </Link>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <main className="min-w-0 bg-background">
        {/* Top bar */}
        <div className="sticky top-0 z-40 flex h-16 items-center justify-end border-b border-border/50 bg-background/80 px-6 backdrop-blur-md">
          <ThemeToggle />
        </div>
        <div className="p-6 sm:p-8">{children}</div>
      </main>
    </div>
  );
}

