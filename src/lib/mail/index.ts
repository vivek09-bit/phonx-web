import { deliver } from "./transport";
import { inviteEmail, otpEmail } from "./templates";

export type OtpPurpose = "register" | "reset";

export async function sendOtpEmail(to: string, code: string, purpose: OtpPurpose, minutes: number) {
  const { subject, html, text } = otpEmail(code, purpose, minutes);
  await deliver({ to, subject, html, text });
}

export async function sendInviteEmail(params: {
  to: string;
  workspaceName: string;
  inviterName: string;
  role: string;
  token: string;
  expiresInDays: number;
}) {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const acceptUrl = `${base}/invite/${params.token}`;
  const { subject, html, text } = inviteEmail({ ...params, acceptUrl });
  await deliver({ to: params.to, subject, html, text });
}

export { isMailConfigured } from "./transport";
export { maskEmail } from "./templates";
