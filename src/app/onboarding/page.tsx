import Link from "next/link";
import { ArrowRight, Bot, Check, Volume2 } from "lucide-react";
import { demoAgents } from "@/lib/demo-data";

export default function OnboardingPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-5xl px-5 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <Link href="/" className="mx-auto flex w-fit items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Volume2 size={19} />
            </span>
            <span className="text-xl font-bold font-heading">Callflow Studio</span>
          </Link>
          <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.25em] text-primary">Almost there</p>
          <h1 className="mt-3 text-3xl font-bold font-heading tracking-tight">Set up your first agent</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground leading-relaxed">
            Pick a template or build from scratch — either way you&apos;ll have a live voice agent in under 5 minutes.
          </p>
        </div>

        {/* Templates */}
        <div className="grid gap-5 sm:grid-cols-2">
          {demoAgents.map((agent) => (
            <Link
              key={agent.name}
              href="/app"
              className="group flex flex-col rounded-2xl border border-border/50 bg-card p-7 shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Bot size={24} />
                </span>
                <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  {agent.voice} voice
                </span>
              </div>
              <h2 className="mt-6 text-lg font-bold font-heading tracking-tight">{agent.name}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{agent.purpose}</p>
              <div className="mt-6 flex items-center gap-2 text-sm font-bold text-primary">
                Use this template <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}

          {/* Build from scratch */}
          <Link
            href="/app/agents/new"
            className="group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background p-7 text-center transition-all hover:border-primary/40 hover:bg-primary/5"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
              <Bot size={24} />
            </span>
            <h2 className="mt-5 text-base font-bold font-heading">Build from scratch</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">Design your agent&apos;s instructions and voice from zero.</p>
          </Link>
        </div>

        {/* CTA */}
        <div className="mt-14 text-center">
          <Link
            href="/app"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:scale-[1.01] active:scale-95"
          >
            Go to dashboard <ArrowRight size={16} />
          </Link>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <Check size={13} className="text-success" /> No credit card required
          </p>
        </div>
      </div>
    </main>
  );
}
