"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Volume2 } from "lucide-react";
import { OtpStep } from "@/components/auth/otp-step";

type Step = "details" | "verify" | "done";

const useCases = [
  { label: "COD confirmation", desc: "Call every cash-on-delivery order before dispatch" },
  { label: "NDR rescue", desc: "Recover failed deliveries before they become RTOs" },
  { label: "Collections", desc: "Reminder calls for your own recovery team" },
  { label: "Appointments", desc: "Confirm, reschedule and remind" },
];

const timezones = ["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "Europe/London", "America/New_York"];

export default function SignupPage() {
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [useCase, setUseCase] = useState(useCases[0].label);

  function submitDetails(event: React.FormEvent) {
    event.preventDefault();
    setStep("verify");
  }

  if (step === "done") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5">
        <div className="w-full max-w-sm text-center">
          <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-success/10 text-success">
            <Check size={20} />
          </span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight font-heading">Workspace ready</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">{name}</span> is created on the {useCase.toLowerCase()} playbook. Next: add a number and call yourself once.
          </p>
          <Link
            href="/app"
            className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Go to dashboard <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto grid w-full max-w-4xl gap-10 px-5 py-12 sm:grid-cols-[0.9fr_1.1fr]">
        <div className="hidden sm:block">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Volume2 size={16} />
            </span>
            <span className="text-[15px] font-semibold tracking-tight font-heading">callflow</span>
          </Link>

          <div className="mt-10 rounded-xl border border-border bg-card p-5">
            <h2 className="text-sm font-semibold text-foreground">What happens after signup</h2>
            <ol className="mt-3 space-y-2.5">
              {[
                "Pick a playbook — COD confirmation by default",
                "Connect a SIP trunk or use numbers we provide",
                "Call your own phone once, check the cost",
              ].map((item, index) => (
                <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-muted-foreground">
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-6 text-[11px] leading-relaxed text-muted-foreground">
            We call only from registered 140/1600/1601 series and hold recordings in India. Your DLT registration stays yours.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 sm:p-7">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {step === "details" ? "Step 1 of 2" : "Step 2 of 2"}
          </p>
          <h1 className="mt-2 text-xl font-semibold tracking-tight font-heading">
            {step === "details" ? "Create your account" : "Verify your email"}
          </h1>

          {step === "details" ? (
            <form onSubmit={submitDetails} className="mt-6 flex flex-col gap-4">
              <div>
                <label htmlFor="signup-name" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Business name
                </label>
                <input
                  id="signup-name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Kaya Retail"
                  className="h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-ring focus:ring-3 focus:ring-ring/40"
                />
              </div>

              <div>
                <label htmlFor="signup-email" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Work email
                </label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                  className="h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-ring focus:ring-3 focus:ring-ring/40"
                />
              </div>

              <div>
                <label htmlFor="signup-password" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Password
                </label>
                <input
                  id="signup-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className="h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-ring focus:ring-3 focus:ring-ring/40"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="signup-tz" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Timezone
                  </label>
                  <select
                    id="signup-tz"
                    value={timezone}
                    onChange={(event) => setTimezone(event.target.value)}
                    className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/40"
                  >
                    {timezones.map((tz) => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="signup-usecase" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    First playbook
                  </label>
                  <select
                    id="signup-usecase"
                    value={useCase}
                    onChange={(event) => setUseCase(event.target.value)}
                    className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/40"
                  >
                    {useCases.map((item) => (
                      <option key={item.label} value={item.label}>{item.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Send verification code <ArrowRight size={15} />
              </button>

              <p className="text-center text-xs leading-relaxed text-muted-foreground">
                By continuing you agree to the <a href="#" className="font-medium text-foreground hover:underline">Terms</a> and{" "}
                <a href="#" className="font-medium text-foreground hover:underline">Privacy Policy</a>.
              </p>
            </form>
          ) : null}

          {step === "verify" ? (
            <div className="mt-6">
              <OtpStep
                email={email}
                purpose="register"
                onVerified={() => setStep("done")}
                onBack={() => setStep("details")}
              />
            </div>
          ) : null}

          <p className="mt-6 border-t border-border/60 pt-4 text-center text-xs text-muted-foreground">
            Already have a workspace?{" "}
            <Link href="/login" className="font-medium text-foreground hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
