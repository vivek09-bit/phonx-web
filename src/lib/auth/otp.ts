import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export type OtpPurpose = "register" | "reset";

const TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_MS = 60 * 1000;
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;

interface OtpRecord {
  digest: string;
  expiresAt: number;
  attempts: number;
  sentAt: number;
}

/**
 * OTP store. In-memory on purpose: single-instance dev and demos only.
 * Swap for Redis or a Prisma table before running more than one instance —
 * codes must survive restarts and be shared across workers.
 */
const store = new Map<string, OtpRecord>();
const window = new Map<string, number[]>();

const secret = process.env.OTP_SECRET ?? "callflow-dev-otp-secret";

function key(email: string, purpose: OtpPurpose) {
  return `${purpose}:${email.trim().toLowerCase()}`;
}

function digestOf(email: string, purpose: OtpPurpose, code: string) {
  return createHmac("sha256", secret).update(`${key(email, purpose)}:${code}`).digest("hex");
}

export type IssueResult =
  | { ok: true; code: string; expiresInSeconds: number }
  | { ok: false; reason: "cooldown" | "rate_limited"; retryAfterSeconds: number };

export function issueOtp(email: string, purpose: OtpPurpose): IssueResult {
  const now = Date.now();
  const k = key(email, purpose);
  const existing = store.get(k);

  if (existing && now - existing.sentAt < RESEND_COOLDOWN_MS) {
    return {
      ok: false,
      reason: "cooldown",
      retryAfterSeconds: Math.ceil((RESEND_COOLDOWN_MS - (now - existing.sentAt)) / 1000),
    };
  }

  const recent = (window.get(k) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    return { ok: false, reason: "rate_limited", retryAfterSeconds: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) };
  }
  window.set(k, [...recent, now]);

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  store.set(k, { digest: digestOf(email, purpose, code), expiresAt: now + TTL_MS, attempts: 0, sentAt: now });

  return { ok: true, code, expiresInSeconds: TTL_MS / 1000 };
}

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: "missing" | "expired" | "too_many_attempts" | "mismatch" };

export function verifyOtp(email: string, purpose: OtpPurpose, code: string): VerifyResult {
  const k = key(email, purpose);
  const record = store.get(k);
  if (!record) return { ok: false, reason: "missing" };

  if (Date.now() > record.expiresAt) {
    store.delete(k);
    return { ok: false, reason: "expired" };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    store.delete(k);
    return { ok: false, reason: "too_many_attempts" };
  }

  record.attempts += 1;

  const expected = Buffer.from(record.digest, "hex");
  const actual = Buffer.from(digestOf(email, purpose, code.trim()), "hex");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return { ok: false, reason: "mismatch" };
  }

  store.delete(k);
  return { ok: true };
}

export const OTP_COPY = {
  cooldown: "We just sent a code. Wait a moment before asking for another.",
  rate_limited: "Too many codes requested. Try again later.",
  missing: "Request a new code.",
  expired: "That code expired. Request a new one.",
  too_many_attempts: "Too many wrong attempts. Request a new code.",
  mismatch: "That code is not right.",
} as const;
