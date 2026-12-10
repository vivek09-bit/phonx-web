import { NextResponse } from "next/server";
import { z } from "zod";
import { issueOtp, OTP_COPY } from "@/lib/auth/otp";
import { sendOtpEmail } from "@/lib/mail";

const bodySchema = z.object({
  email: z.email().max(254),
  purpose: z.enum(["register", "reset"]),
});

/** Step 1 of both signup and password reset: mail a 6-digit code. */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Enter a valid email address." }, { status: 400 });
  }

  const { email, purpose } = parsed.data;
  const issued = issueOtp(email, purpose);

  if (!issued.ok) {
    return NextResponse.json(
      { ok: false, error: OTP_COPY[issued.reason], retryAfterSeconds: issued.retryAfterSeconds },
      { status: 429 },
    );
  }

  try {
    await sendOtpEmail(email, issued.code, purpose, Math.round(issued.expiresInSeconds / 60));
  } catch (error) {
    console.error("[otp] send failed", error);
    return NextResponse.json({ ok: false, error: "We could not send the email. Try again." }, { status: 502 });
  }

  // Same response for every address: never reveal whether an account exists.
  return NextResponse.json({ ok: true, resendInSeconds: 60, expiresInSeconds: issued.expiresInSeconds });
}
