import Link from "next/link";
import { Bot, Check, Clock3, FileText, Phone, Plus, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { TeamManagement } from "@/components/team-management";
import { PageHeader } from "@/components/shared/page-header";
import { demoAgents, demoCalls, demoContacts, demoKnowledge, demoPhoneNumber } from "@/lib/demo-data";

const content: Record<string, { title: string; description: string; action?: { label: string; href: string }; items: string[] }> = {
  agents: { title: "Agents", description: "Create, test, and manage your AI calling agents.", action: { label: "Create agent", href: "/app/agents/new" }, items: ["Create an agent to start handling calls.", "Agent instructions, voice, and publishing will be managed here."] },
  "agents/new": { title: "Create agent", description: "Set the essentials for your first voice agent.", items: ["Name and purpose", "Instructions and greeting", "Voice and language", "Business FAQs", "Test and publish"] },
  "agents/[id]": { title: "Agent details", description: "Edit instructions, voice, and call behavior.", items: ["Agent settings", "Published version", "Test call", "Assigned phone number"] },
  "phone-numbers": { title: "Phone numbers", description: "Connect a number and assign it to an agent.", items: ["Connect a number with your telephony provider", "View number status and agent assignment"] },
  calls: { title: "Calls", description: "Review call activity, transcripts, and outcomes.", action: { label: "New call", href: "/app/calls/new" }, items: ["Your call history will appear here.", "Open a call to review its transcript and outcome."] },
  "calls/new": { title: "Place a call", description: "Choose an eligible contact and agent for a one-to-one call.", items: ["Select an agent", "Select a contact", "Confirm consent and calling hours", "Place call"] },
  "calls/[id]": { title: "Call details", description: "Review transcript, summary, status, and call outcome.", items: ["Transcript and speaker turns", "Call duration and status", "Summary and outcome", "Recording, when enabled"] },
  contacts: { title: "Contacts", description: "Manage contacts for calls and follow-ups.", action: { label: "Add contact", href: "/app/contacts" }, items: ["Import contacts when ready", "Track consent and do-not-call status"] },
  "contacts/[id]": { title: "Contact details", description: "View contact information and call history.", items: ["Contact information", "Consent status", "Previous calls"] },
  knowledge: { title: "Knowledge", description: "Add business FAQs and information for your agent.", items: ["Add a question and answer", "Review knowledge entries", "Keep answers current"] },
  billing: { title: "Usage & billing", description: "Review call minutes and account usage.", items: ["Usage summary will appear here", "Billing provider setup can be connected later"] },
  settings: { title: "Settings", description: "Manage workspace details and account preferences.", action: { label: "Manage team", href: "/app/settings/team" }, items: ["Workspace name and timezone", "Account settings", "Owner access"] },
  team: { title: "Team", description: "Invite teammates and control their workspace access.", items: [] },
};

export function PlatformPage({ page }: { page: string }) {
  const current = content[page] ?? { title: "Platform", description: "MVP workspace", items: [] };
  const action = current.action && (
    <Link
      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition hover:opacity-90 active:scale-95"
      href={current.action.href}
    >
      <Plus size={16} />
      {current.action.label}
    </Link>
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-5 sm:p-8">
      <PageHeader eyebrow="WORKSPACE" title={current.title} description={current.description} action={action} />

      {page === "agents" && (
        <div className="overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm">
          <div className="divide-y divide-border/50">
            {demoAgents.map((agent) => (
              <div key={agent.name} className="flex flex-wrap items-center gap-4 px-6 py-5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Bot size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">{agent.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{agent.purpose}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs font-medium text-muted-foreground">{agent.voice} · {agent.calls} calls</span>
                  <StatusBadge status={agent.status}>{agent.status === "active" ? "Live" : "Draft"}</StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {page === "calls" && (
        <div className="overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm">
          <div className="divide-y divide-border/50">
            {demoCalls.map((call) => (
              <div key={call.caller} className="flex flex-wrap items-center gap-4 px-6 py-5">
                <span className="flex size-9 items-center justify-center rounded-full bg-accent/10 text-xs font-bold text-accent">
                  {call.caller.split(" ").map((part) => part[0]).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">{call.caller}</p>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{call.number} · {call.agent}</p>
                </div>
                <div className="flex items-center gap-4 text-right">
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[11px] font-bold text-muted-foreground tabular-nums">{call.duration}</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{call.time}</span>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary ring-1 ring-inset ring-primary/20">
                    {call.outcome}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {page === "phone-numbers" && (
        <div className="rounded-xl border border-border/50 bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-5">
            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Phone size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-foreground tabular-nums tracking-wide">{demoPhoneNumber.number}</p>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{demoPhoneNumber.label} · Assigned to {demoPhoneNumber.agent}</p>
            </div>
            <StatusBadge status="active">{demoPhoneNumber.status}</StatusBadge>
          </div>
          <div className="mt-6 flex items-center gap-2 border-t border-border/50 pt-5 text-xs font-medium text-muted-foreground">
            <ShieldCheck size={14} className="text-primary" />
            Inbound routing is securely configured
          </div>
        </div>
      )}

      {page === "contacts" && (
        <div className="overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm">
          <div className="divide-y divide-border/50">
            {demoContacts.map((contact) => (
              <div key={contact.name} className="flex flex-wrap items-center gap-4 px-6 py-5">
                <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                  {contact.name.split(" ").map((part) => part[0]).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-foreground">{contact.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{contact.company} · {contact.phone}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                  <Check size={14} />
                  {contact.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {page === "knowledge" && (
        <div className="divide-y divide-border/50 overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm">
          {demoKnowledge.map((entry) => (
            <div key={entry.question} className="p-6">
              <p className="flex items-center gap-2 text-sm font-bold text-foreground">
                <FileText size={15} className="text-primary" />
                {entry.question}
              </p>
              <p className="mt-3 pl-[23px] text-sm leading-relaxed text-muted-foreground">
                {entry.answer}
              </p>
            </div>
          ))}
        </div>
      )}

      {page === "team" && <TeamManagement />}

      {page === "billing" && (
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-border/50 bg-card p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Current plan</p>
            <p className="mt-3 text-3xl font-bold font-heading text-foreground">Growth</p>
            <p className="mt-2 text-sm text-muted-foreground">1,000 calling minutes / month</p>
            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-muted">
              <div className="h-full w-[62%] rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.3)]" />
            </div>
            <p className="mt-3 text-xs font-medium text-muted-foreground">620 of 1,000 minutes used</p>
          </div>
          <div className="rounded-xl border border-border/50 bg-card p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Estimated spend</p>
            <p className="mt-3 text-3xl font-bold font-heading text-foreground tabular-nums">$124.80</p>
            <p className="mt-2 text-sm text-muted-foreground">Projected usage · resets Dec 1</p>
            <p className="mt-6 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
              <Check size={14} />
              Within monthly limit
            </p>
          </div>
        </div>
      )}

      {!["agents", "calls", "phone-numbers", "contacts", "knowledge", "billing", "team"].includes(page) && (
        <section className="rounded-xl border border-border/50 bg-card p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-widest text-foreground">{page === "settings" ? "Workspace profile" : "Platform Component"}</h2>
          <ul className="mt-6 flex flex-col gap-4 text-sm text-muted-foreground">
            {current.items.map((item) => (
              <li key={item} className="flex gap-4 leading-relaxed">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/40 shadow-[0_0_4px_rgba(var(--primary),0.2)]" />
                {item}
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground/60">
        <Clock3 size={12} />
        System status: all systems operational
      </p>
    </div>
  );
}
