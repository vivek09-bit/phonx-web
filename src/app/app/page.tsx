import Link from "next/link";
import { ArrowUpRight, Bot, Phone, Plus, Users, Activity, Clock3, BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { demoAgents, demoCalls, demoContacts, demoKnowledge, demoMetrics, demoPhoneNumber, demoWorkspace } from "@/lib/demo-data";
import type { Role } from "@/lib/rbac";

const metricIcons = [Activity, Phone, Bot, Users];

const recentCalls = [
  { caller: "Olivia Martin", number: "+1 (415) 555-0138", agent: "Maya · Care", outcome: "Resolved", duration: "04:32", time: "2m ago", status: "ended" as const },
  { caller: "Ethan Wilson", number: "+1 (212) 555-0192", agent: "Alex · Appts", outcome: "Booked", duration: "07:14", time: "18m ago", status: "answered" as const },
  { caller: "Sophia Chen", number: "+1 (646) 555-0117", agent: "Maya · Care", outcome: "Escalated", duration: "02:48", time: "41m ago", status: "ended" as const },
  { caller: "Liam Johnson", number: "+1 (310) 555-0165", agent: "Alex · Appts", outcome: "Resolved", duration: "05:09", time: "1h ago", status: "ended" as const },
];

const agentsList = [
  { name: "Maya · Customer Care", purpose: "Answers support questions and routes urgent issues", status: "active" as const, calls: "412", voice: "Sage" },
  { name: "Alex · Appointment Desk", purpose: "Books, changes, and confirms appointments", status: "active" as const, calls: "287", voice: "Ember" },
  { name: "Nora · Lead Qualifier", purpose: "Qualifies new inbound leads after hours", status: "draft" as const, calls: "0", voice: "Luna" },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">{demoWorkspace.name.toUpperCase()}</p>
          <h1 className="mt-2 text-2xl font-bold font-heading tracking-tight">Good morning, {demoWorkspace.user.split(" ")[0]}</h1>
          <p className="mt-2 text-sm text-muted-foreground">Here's what's happening across your calling workspace.</p>
        </div>
        <Link href="/app/agents/new" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:scale-[1.02] active:scale-95">
          <Plus size={16} />Create agent
        </Link>
      </div>

      {/* Metrics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {demoMetrics.map(({ label, value, change, detail }, index) => {
          const Icon = metricIcons[index];
          return (
            <div key={label} className="group rounded-2xl border border-border/50 bg-card p-5 shadow-sm transition-all hover:border-primary/20 hover:shadow-md">
              <div className="flex items-start justify-between">
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <Icon className="text-primary/60 transition-colors group-hover:text-primary" size={18} />
              </div>
              <p className="mt-3 text-3xl font-black tabular-nums tracking-tight">{value}</p>
              <p className="mt-1.5 text-xs">
                <span className="font-semibold text-success">{change}</span>{" "}
                <span className="text-muted-foreground">{detail}</span>
              </p>
            </div>
          );
        })}
      </section>

      {/* Main content grid */}
      <section className="grid gap-6 lg:grid-cols-[1fr_380px]">
        {/* Agents card */}
        <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm">
          <div className="flex items-center justify-between border-b border-border/40 px-6 py-5">
            <div>
              <h2 className="text-base font-bold font-heading">Your Agents</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">Monitor the voices your customers talk to.</p>
            </div>
            <Link href="/app/agents" className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition hover:underline">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-border/40">
            {agentsList.map((agent) => (
              <Link key={agent.name} href="/app/agents" className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/40">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Bot size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{agent.name}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{agent.purpose}</p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-bold tabular-nums">{agent.calls}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">calls</p>
                </div>
                <StatusBadge status={agent.status}>{agent.status === "active" ? "Live" : "Draft"}</StatusBadge>
              </Link>
            ))}
          </div>
        </div>

        {/* Right column: Recent calls + Quick action */}
        <div className="flex flex-col gap-6">
          {/* Recent calls */}
          <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm">
            <div className="flex items-center justify-between border-b border-border/40 px-6 py-5">
              <div>
                <h2 className="text-base font-bold font-heading">Recent Calls</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">Latest conversations.</p>
              </div>
              <Link href="/app/calls" className="text-sm font-medium text-primary transition hover:underline">View all</Link>
            </div>
            <div className="divide-y divide-border/40">
              {recentCalls.slice(0, 3).map((call) => (
                <Link key={call.caller} href="/app/calls" className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-muted/40">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold ring-2 ring-background">
                    {call.caller.split(" ").map((part) => part[0]).join("")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{call.caller}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{call.agent} · {call.duration}</p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-xs text-muted-foreground">{call.time}</p>
                  </div>
                  <StatusBadge status={call.status}>{call.outcome}</StatusBadge>
                </Link>
              ))}
            </div>
          </div>

          {/* Quick action */}
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 shadow-sm">
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground mb-4">
              <BarChart3 size={20} />
            </div>
            <p className="text-sm font-bold font-heading">Ready to make a call?</p>
            <p className="mt-1 text-sm text-muted-foreground">Choose a contact and let your agent handle the conversation.</p>
            <Link href="/app/calls/new" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 active:scale-95">
              Place a call <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <p className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <Clock3 size={12} /> Demo data for preview only
      </p>
    </div>
  );
}
