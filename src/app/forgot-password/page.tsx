"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Loader2, Volume2 } from "lucide-react";
import { OtpStep } from "@/components/auth/otp-step";

type Step = "email" | "verify" | "password" | "done";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function submitEmail(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setStep("verify");
  }

  async function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      // TODO(auth): call the password-rotation endpoint once the User table exists.
      await new Promise((resolve) => setTimeout(resolve, 400));
      setStep("done");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-8 flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Volume2 size={16} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight font-heading">callflow</span>
        </Link>

        <div className="rounded-xl border border-border bg-card p-6">
          {step === "email" ? (
            <>
              <h1 className="text-xl font-semibold tracking-tight font-heading">Reset your password</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Enter your work email. We will send a 6-digit code — no link to click.
              </p>
              <form onSubmit={submitEmail} className="mt-6 flex flex-col gap-4">
                <div>
                  <label htmlFor="reset-email" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Work email
                  </label>
                  <input
                    id="reset-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@company.com"
                    className="h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-ring focus:ring-3 focus:ring-ring/40"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                >
                  Send code
                </button>
              </form>
            </>
          ) : null}

          {step === "verify" ? (
            <>
              <h1 className="text-xl font-semibold tracking-tight font-heading">Enter the code</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                We only send codes for accounts that exist. If nothing arrives, check the address.
              </p>
              <div className="mt-6">
                <OtpStep
                  email={email}
                  purpose="reset"
                  onVerified={() => setStep("password")}
                  onBack={() => setStep("email")}
                />
              </div>
            </>
          ) : null}

          {step === "password" ? (
            <>
              <h1 className="text-xl font-semibold tracking-tight font-heading">Set a new password</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">At least 8 characters. Longer beats complex.</p>
              <form onSubmit={submitPassword} className="mt-6 flex flex-col gap-4">
                <div>
                  <label htmlFor="new-password" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    New password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    aria-invalid={Boolean(error)}
                    className="h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/40"
                  />
                  {error ? (
                    <p role="alert" className="mt-2 text-xs text-destructive">
                      {error}
                    </p>
                  ) : null}
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : null}
                  Update password
                </button>
              </form>
            </>
          ) : null}

          {step === "done" ? (
            <div className="text-center">
              <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-success/10 text-success">
                <Check size={20} />
              </span>
              <h1 className="mt-4 text-xl font-semibold tracking-tight font-heading">Password updated</h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                Every other session has been signed out. Sign in with the new password.
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Back to sign in
              </Link>
            </div>
          ) : null}
        </div>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-foreground hover:underline">
            <ArrowLeft size={12} /> Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
