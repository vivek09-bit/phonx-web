import nodemailer, { type Transporter } from "nodemailer";

/**
 * Single SMTP transport for the app.
 * Configure with SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM.
 * Without SMTP in development we use the JSON transport: mails are logged, not sent,
 * so nobody mistakes a no-op for a delivery. In production a missing SMTP throws.
 */

let cached: Transporter | null = null;

export function mailFrom(): string {
  return process.env.MAIL_FROM ?? "Callflow <no-reply@callflow.in>";
}

export function isMailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export function getTransport(): Transporter {
  if (cached) return cached;

  if (!isMailConfigured()) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SMTP is not configured: set SMTP_HOST, SMTP_USER, SMTP_PASS.");
    }
    cached = nodemailer.createTransport({ jsonTransport: true });
    return cached;
  }

  const port = Number(process.env.SMTP_PORT ?? 587);
  cached = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER as string, pass: process.env.SMTP_PASS as string },
  });
  return cached;
}

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function deliver(message: MailMessage): Promise<void> {
  const transport = getTransport();
  const info = await transport.sendMail({ ...message, from: mailFrom() });

  // jsonTransport hands back the serialized message; log it so the code is visible in dev.
  if (!isMailConfigured() && process.env.NODE_ENV !== "production") {
    console.info("[mail:dev] %s -> %s\n%s", message.subject, message.to, info.message);
  }
}
