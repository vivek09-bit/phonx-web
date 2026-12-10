import { NextResponse } from "next/server";
import { z } from "zod";
import { OTP_COPY, verifyOtp } from "@/lib/auth/otp";

const bodySchema = z.object({
  email: z.email().max(254),
  purpose: z.enum(["register", "reset"]),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code."),
});

/** Step 2: check the code. A successful verify consumes it. */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Enter the 6-digit code." }, { status: 400 });
  }

  const { email, purpose, code } = parsed.data;
  const result = verifyOtp(email, purpose, code);

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: OTP_COPY[result.reason], reason: result.reason },
      { status: result.reason === "too_many_attempts" ? 429 : 400 },
    );
  }

  // TODO(auth): create the User + Workspace + WorkspaceMember(OWNER) rows for purpose
  // "register", and rotate the password hash for purpose "reset", inside one transaction.
  // No database is wired in this build, so verification stops at the boundary.
  return NextResponse.json({ ok: true });
}
