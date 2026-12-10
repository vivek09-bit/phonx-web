"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Loader2, Mail } from "lucide-react";

type Purpose = "register" | "reset";

/**
 * Email OTP step shared by signup and password reset.
 * Sends a code on mount, handles resend cooldown, attempts and expiry copy.
 */
export function OtpStep({
  email,
  purpose,
  onVerified,
  onBack,
}: {
  email: string;
  purpose: Purpose;
  onVerified: () => void;
  onBack: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const sentOnce = useRef(false);

  const requestCode = useCallback(async () => {
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, purpose }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; resendInSeconds?: number };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "We could not send a code.");
        return;
      }
      setNotice(`Code sent to ${email}.`);
      setCooldown(data.resendInSeconds ?? 60);
    } catch {
      setError("Network error. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  }, [email, purpose]);

  useEffect(() => {
    if (sentOnce.current) return;
    sentOnce.current = true;
    void requestCode();
  }, [requestCode]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function verify(event: React.FormEvent) {
    event.preventDefault();
    if (code.length !== 6) {
      setError("Enter the 6-digit code.");
      return;
    }
    setVerifying(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, purpose, code }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "That code is not right.");
        setCode("");
        return;
      }
      onVerified();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <form onSubmit={verify} className="flex flex-col gap-5">
      <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-card text-muted-foreground">
          <Mail size={14} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">Check your inbox</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
            We sent a 6-digit code to <span className="font-mono text-foreground">{email}</span>. It expires in 10 minutes.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="otp-code" className="mb-2 block text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Verification code
        </label>
        <input
          id="otp-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "otp-error" : undefined}
          placeholder="000000"
          className="h-12 w-full rounded-lg border border-border bg-background px-4 font-mono text-lg tracking-[0.4em] text-foreground outline-none transition-colors placeholder:text-muted-foreground/40 focus:border-ring focus:ring-3 focus:ring-ring/40 tabular-nums"
        />
        {error ? (
          <p id="otp-error" role="alert" className="mt-2 text-xs text-destructive">
            {error}
          </p>
        ) : notice ? (
          <p className="mt-2 text-xs text-muted-foreground">{notice}</p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={verifying || code.length !== 6}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {verifying ? <Loader2 size={16} className="animate-spin" /> : null}
        Verify and continue
      </button>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={13} /> Change email
        </button>
        <button
          type="button"
          onClick={() => void requestCode()}
          disabled={sending || cooldown > 0}
          className="text-xs font-medium text-foreground transition-opacity hover:opacity-70 disabled:text-muted-foreground disabled:opacity-70"
        >
          {sending ? "Sending…" : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </div>
    </form>
  );
}
