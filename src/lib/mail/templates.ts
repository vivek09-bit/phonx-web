import { createHash } from "node:crypto";

interface ShellOptions {
  title: string;
  body: string;
  footer?: string;
}

function shell({ title, body, footer }: ShellOptions): string {
  return `<!doctype html>
<html lang="en"><body style="margin:0;padding:24px;background:#F2F0E9;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,sans-serif;color:#20211F;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #E6E3DA;border-radius:12px;">
    <tr><td style="padding:24px 24px 8px;">
      <p style="margin:0;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#66675F;">Callflow</p>
      <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;font-weight:600;">${title}</h1>
    </td></tr>
    <tr><td style="padding:16px 24px 24px;font-size:14px;line-height:1.6;color:#3c3d39;">${body}</td></tr>
    <tr><td style="padding:16px 24px;border-top:1px solid #E6E3DA;font-size:12px;line-height:1.6;color:#66675F;">
      ${footer ?? "If you did not request this, you can ignore this email."}
    </td></tr>
  </table>
</body></html>`;
}

export function otpEmail(code: string, purpose: "register" | "reset", minutes: number) {
  const title = purpose === "register" ? "Verify your email" : "Reset your password";
  const lead =
    purpose === "register"
      ? "Use this code to finish creating your Callflow account."
      : "Use this code to set a new password. Your current password stays valid until you do.";

  const body = `<p style="margin:0 0 16px;">${lead}</p>
<p style="margin:0 0 16px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:28px;font-weight:600;letter-spacing:.32em;color:#20211F;">${code}</p>
<p style="margin:0;color:#66675F;">This code expires in ${minutes} minutes and can be used once.</p>`;

  return {
    subject: purpose === "register" ? `${code} is your Callflow verification code` : `${code} is your Callflow reset code`,
    html: shell({ title, body }),
    text: `${title}\n\n${lead}\n\n${code}\n\nExpires in ${minutes} minutes, single use.`,
  };
}

export function inviteEmail(params: {
  workspaceName: string;
  inviterName: string;
  role: string;
  acceptUrl: string;
  expiresInDays: number;
}) {
  const body = `<p style="margin:0 0 16px;">${params.inviterName} invited you to <strong>${params.workspaceName}</strong> on Callflow as ${params.role.toLowerCase()}.</p>
<p style="margin:0 0 20px;">You will see the workspace agents, call logs and billing for that workspace once you accept.</p>
<p style="margin:0 0 20px;"><a href="${params.acceptUrl}" style="display:inline-block;background:#C5D98A;color:#20211F;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Accept invitation</a></p>
<p style="margin:0;color:#66675F;word-break:break-all;">${params.acceptUrl}</p>`;

  return {
    subject: `${params.inviterName} invited you to ${params.workspaceName}`,
    html: shell({
      title: `Join ${params.workspaceName}`,
      body,
      footer: `This invitation expires in ${params.expiresInDays} days. If you were not expecting it, ignore this email.`,
    }),
    text: `${params.inviterName} invited you to ${params.workspaceName} as ${params.role}.\n\nAccept: ${params.acceptUrl}\n\nExpires in ${params.expiresInDays} days.`,
  };
}

/** Deterministic privacy-preserving hash for logging an address. */
export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return "***";
  return `${name.slice(0, 2)}***@${domain}`;
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
