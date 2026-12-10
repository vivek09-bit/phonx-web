import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "./primitives";
import { CallDemo } from "./call-demo";

const trust = [
  "India-hosted media",
  "DPDP-aligned retention",
  "TRAI-ready caller identity",
  "Hindi · Hinglish · English",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <Container className="grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1 text-[11px] font-medium text-secondary-foreground">
            <span className="size-1.5 rounded-full bg-primary" />
            AI calling for Indian commerce
          </p>

          <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-foreground font-heading sm:text-5xl lg:text-6xl">
            Every COD order confirmed.
            <br />
            <span className="text-muted-foreground">Every failed delivery rescued.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Callflow calls your customers in Hindi, Hinglish and English — confirms cash-on-delivery
            orders, re-attempts failed deliveries, and books appointments. You pay per confirmed
            outcome, not per minute.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              Start free — 100 calls
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/app"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              See a live dashboard
            </Link>
          </div>

          <p className="mt-4 text-[13px] text-muted-foreground">
            No card required · UPI billing · GST invoice from the first rupee
          </p>

          <ul className="mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-border/60 pt-6">
            {trust.map((item) => (
              <li key={item} className="text-[12px] text-muted-foreground">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:pl-4">
          <CallDemo />
          <p className="mt-3 text-center text-[11px] text-muted-foreground lg:text-left">
            An actual call shape. Outcome and price are written back per call.
          </p>
        </div>
      </Container>
    </section>
  );
}
