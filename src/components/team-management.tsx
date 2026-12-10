"use client";

import { useState } from "react";
import { Check, Mail, ShieldCheck, UserPlus, X } from "lucide-react";
import { demoMembers } from "@/lib/demo-data";
import { canRemoveMember, roleDescriptions, roleLabels, roles, type Role } from "@/lib/rbac";

export function TeamManagement() {
  const [members, setMembers] = useState(demoMembers);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("MEMBER");
  const [notice, setNotice] = useState("");
  const currentRole: Role = "OWNER";

  function inviteMember(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    const name = email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
    setMembers((current) => [...current, { name, email, role, joined: "Pending invite", initials: name.split(" ").map((part) => part[0]).join("").slice(0, 2) }]);
    setEmail("");
    setNotice(`Invite created for ${email}`);
    setTimeout(() => setNotice(""), 3000);
  }

  function removeMember(emailToRemove: string) {
    setMembers((current) => current.filter((member) => member.email !== emailToRemove));
    setNotice("Member removed from workspace");
    setTimeout(() => setNotice(""), 3000);
  }

  function changeRole(emailToChange: string, nextRole: Role) {
    setMembers((current) => current.map((member) => member.email === emailToChange ? { ...member, role: nextRole } : member));
    setNotice("Member role updated");
    setTimeout(() => setNotice(""), 3000);
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl border border-border/50 bg-card p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <UserPlus size={18} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-foreground">Invite a teammate</h2>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">They’ll receive an invitation to join the Acme Support workspace.</p>
          </div>
        </div>
        <form onSubmit={inviteMember} className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label className="sr-only" htmlFor="member-email">Email address</label>
            <input
              id="member-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="teammate@company.com"
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-medium outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary/20"
            />
          </div>
          <div className="w-full sm:w-32">
            <label className="sr-only" htmlFor="member-role">Role</label>
            <select
              id="member-role"
              value={role}
              onChange={(event) => setRole(event.target.value as Role)}
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-primary/20 cursor-pointer"
            >
              {roles.filter((item) => item !== "OWNER").map((item) => (
                <option key={item} value={item}>{roleLabels[item]}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:opacity-90 active:scale-95 shadow-lg shadow-primary/20"
          >
            <Mail size={15} />
            Send invite
          </button>
        </form>
        {notice && (
          <p role="status" className="mt-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-primary">
            <Check size={14} />
            {notice}
          </p>
        )}
      </section>

      <section className="overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border/50 px-6 py-5">
          <div>
            <h2 className="text-sm font-bold text-foreground">Workspace Members</h2>
            <p className="mt-1 text-xs text-muted-foreground">{members.length} people have access to this workspace.</p>
          </div>
          <ShieldCheck className="text-primary/40" size={20} />
        </div>
        <div className="divide-y divide-border/50">
          {members.map((member) => (
            <div key={member.email} className="flex flex-wrap items-center gap-4 px-6 py-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-bold text-muted-foreground ring-1 ring-border">
                {member.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-foreground">{member.name}</p>
                <p className="truncate text-[11px] text-muted-foreground uppercase tracking-tight">{member.email} · {member.joined}</p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  aria-label={`Role for ${member.name}`}
                  disabled={member.role === "OWNER"}
                  value={member.role}
                  onChange={(event) => changeRole(member.email, event.target.value as Role)}
                  className="h-8 rounded-md border border-border bg-background px-2 text-[10px] font-bold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {roles.map((item) => (
                    <option key={item} value={item}>{roleLabels[item]}</option>
                  ))}
                </select>
                {canRemoveMember(currentRole, member.role) ? (
                  <button
                    type="button"
                    aria-label={`Remove ${member.name}`}
                    onClick={() => removeMember(member.email)}
                    className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <X size={15} />
                  </button>
                ) : (
                  <span className="flex size-8 items-center justify-center text-primary/40">
                    <ShieldCheck size={15} />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {roles.map((item) => (
          <div key={item} className="rounded-xl border border-border/50 bg-muted/30 p-4">
            <p className="text-[11px] font-bold uppercase tracking-widest text-foreground">{roleLabels[item]}</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{roleDescriptions[item]}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
