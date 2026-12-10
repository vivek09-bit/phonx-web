/**
 * Display formatters shared by every Callflow surface.
 * Rules live in plan/design-guidelines.md §11: ₹ + en-IN grouping, tabular numbers,
 * +91 phone grouping, IST times, mm:ss durations.
 */

exports: {}

const moneyFmt = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const moneyFmtWhole = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** ₹3.50 → "₹3.50". Amounts of ₹100 or more drop the paise. ₹124500 → "₹1,24,500". */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return "—";
  return amount >= 100 ? moneyFmtWhole.format(amount) : moneyFmt.format(amount);
}

/** Rate display used next to buttons: "₹3.50/min". */
export function formatRate(perMinute: number): string {
  return `${formatINR(perMinute)}/min`;
}

/** 0.62 → "+18%" style deltas; pass sign explicitly from the caller. */
export function formatPercent(value: number, fractionDigits = 0): string {
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(fractionDigits)}%`;
}

/** Seconds → "04:32", or "1h 04m" past an hour. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

/** "+91 98765 43210"; accepts E.164 or a bare 10-digit Indian number. */
export function formatPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  const local = digits.length > 10 ? digits.slice(-10) : digits;
  if (local.length !== 10) return input;
  return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
}

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const timeFmt = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

/** "12 Apr 2026" in IST. */
export function formatDate(input: string | number | Date): string {
  const d = new Date(input);
  return Number.isNaN(d.getTime()) ? "—" : dateFmt.format(d);
}

/** "4:32 PM IST" in IST. */
export function formatTime(input: string | number | Date): string {
  const d = new Date(input);
  return Number.isNaN(d.getTime()) ? "—" : `${timeFmt.format(d)} IST`;
}

/** Shorten an opaque id for display: "call_8f2c…91ab". */
export function formatId(id: string, head = 9, tail = 4): string {
  if (id.length <= head + tail + 1) return id;
  return `${id.slice(0, head)}…${id.slice(-tail)}`;
}
