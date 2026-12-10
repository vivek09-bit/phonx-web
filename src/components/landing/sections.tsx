import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  Database,
  FileText,
  Languages,
  MessageCircle,
  PhoneCall,
  Receipt,
  ShieldCheck,
  Target,
  PhoneIncoming,
} from "lucide-react";
import { Container, Pill, Section, SectionHeading, Stat } from "./primitives";

/* ---------------------------------------------------------------- problem */

const problemStats = [
  { value: "22–35%", label: "of COD orders come back", note: "Industry-reported range for Indian D2C" },
  { value: "3 tries", label: "before a parcel becomes an RTO", note: "Courier attempts until return is booked" },
  { value: "₹180–250", label: "cost of one returned parcel", note: "Forward + reverse freight, unrecoverable" },
  { value: "₹3.50", label: "cost of the call that prevents it", note: "Charged only when the order is confirmed" },
];

export function ProblemSection() {
  return (
    <Section className="bg-muted/30">
      <Container>
        <SectionHeading
          eyebrow="The leak"
          title="A missed call becomes a returned parcel"
          description="Most COD failures are not rejections. They are unanswered questions — is it coming today, can I pay online, can you deliver to my office instead. A two-minute call resolves all three."
        />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {problemStats.map((item) => (
            <Stat key={item.label} {...item} />
          ))}
        </div>
      </Container>
    </Section>
  );
}

/* ------------------------------------------------------------- how it works */

const steps = [
  {
    title: "Bring your numbers",
    body: "Connect an existing SIP trunk, or use numbers we provision. Existing 140 / 1600 series numbers carry over unchanged.",
    meta: "5 minutes",
  },
  {
    title: "Pick a playbook",
    body: "COD confirmation, NDR rescue, appointment reminder, or a blank agent. Every playbook ships with a tested Hinglish script you can edit in plain language.",
    meta: "No code",
  },
  {
    title: "Test on your own phone",
    body: "Call yourself, listen, adjust the wording. The same call shows the exact per-call cost before you go live.",
    meta: "~₹3.50 per test",
  },
  {
    title: "Go live and read outcomes",
    body: "Orders are called within minutes of import. Every call ends in a structured outcome — confirmed, rescheduled, cancelled, unreachable — written back to your CRM.",
    meta: "Same day",
  },
];

export function HowItWorksSection() {
  return (
    <Section id="how">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <SectionHeading
              eyebrow="How it works"
              title="Four steps from trunk to first confirmed order"
              description="No flow-chart editor, no prompt engineering. Playbooks are opinionated starting points you adjust in plain language."
            />
            <Link
              href="/signup"
              className="group mt-8 inline-flex items-center gap-2 text-sm font-semibold text-foreground"
            >
              Start with a playbook
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <ol className="divide-y divide-border/60 border-y border-border/60">
            {steps.map((step, i) => (
              <li key={step.title} className="grid grid-cols-[2.5rem_1fr] gap-4 py-6 first:pt-0 last:pb-0">
                <span className="flex size-7 items-center justify-center rounded-md bg-secondary font-mono text-xs font-semibold text-secondary-foreground tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-foreground">{step.title}</h3>
                    <span className="font-mono text-[11px] text-muted-foreground">{step.meta}</span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}

/* ---------------------------------------------------------------- features */

const features = [
  {
    icon: Languages,
    title: "Hinglish as a first language",
    body: "Code-mixed speech is the default, not a translation. Agents switch mid-sentence the way your customers already talk.",
  },
  {
    icon: Target,
    title: "Outcomes, not transcripts",
    body: "Every call resolves to confirmed, rescheduled, cancelled or unreachable, with a confidence score and the sentence that decided it.",
  },
  {
    icon: ShieldCheck,
    title: "Consent and DND guardrails",
    body: "Promotional calls check DND before dialling. Every recording, purpose and timestamp is logged against the customer.",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp fallback",
    body: "No answer on voice? The same confirmation goes out on WhatsApp, and the reply is matched back to the order.",
  },
  {
    icon: Database,
    title: "Writes back where you work",
    body: "Shopify, WooCommerce, Zoho, LeadSquared, or a webhook. The order status changes without anyone copying a field.",
  },
  {
    icon: Receipt,
    title: "A ledger you can reconcile",
    body: "Every call line shows what it cost and why. No bundled minutes, no unexplained platform charge on the invoice.",
  },
];

export function FeaturesSection() {
  return (
    <Section id="proof" className="bg-muted/30">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="What you get"
            title="Built for the way Indian commerce actually runs"
            description="Not a generic voice-agent toolkit. The defaults assume COD, tier-2 logistics, code-mixed speech and a compliance officer who reads the invoices."
          />
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-card p-6">
              <span className="flex size-9 items-center justify-center rounded-lg border border-border/60 bg-secondary text-secondary-foreground">
                <Icon size={17} />
              </span>
              <h3 className="mt-4 text-[15px] font-semibold text-card-foreground">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}

/* ----------------------------------------------------------------- pricing */

const plans = [
  {
    name: "Pilot",
    price: "₹0",
    cadence: "per month",
    line: "₹4.50 per confirmed outcome",
    body: "For a first cohort you want to prove on your own orders.",
    cta: "Start free",
    href: "/signup",
    includes: ["100 free calls", "1 agent, 1 number", "COD confirmation playbook", "Email support"],
    featured: false,
  },
  {
    name: "Scale",
    price: "₹9,999",
    cadence: "per month",
    line: "₹3.50 per confirmed outcome",
    body: "For teams running daily COD and NDR queues across categories.",
    cta: "Start with Scale",
    href: "/signup",
    includes: ["5,000 calls included", "Unlimited agents", "NDR rescue + WhatsApp fallback", "CRM write-back", "Priority support"],
    featured: true,
  },
  {
    name: "Volume",
    price: "₹3.00",
    cadence: "per outcome",
    line: "Platform fee waived above 50k calls",
    body: "For platforms routing tens of thousands of calls a month.",
    cta: "Talk to us",
    href: "#",
    includes: ["Dedicated SIP trunk", "Custom voices", "Compliance reporting export", "Named engineer, 99.9% SLA"],
    featured: false,
  },
];

export function PricingSection() {
  return (
    <Section id="pricing">
      <Container>
        <SectionHeading
          align="center"
          eyebrow="Pricing"
          title="You pay for confirmed orders, not for minutes"
          description="STT, LLM, TTS and telephony are already inside the price. If a call fails, you are not billed."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={
                plan.featured
                  ? "flex flex-col rounded-xl border border-border bg-card p-6 ring-1 ring-inset ring-primary/40"
                  : "flex flex-col rounded-xl border border-border bg-card p-6"
              }
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold text-card-foreground">{plan.name}</h3>
                {plan.featured ? <Pill>Most teams start here</Pill> : null}
              </div>
              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="text-3xl font-semibold tracking-tight text-foreground tabular-nums font-heading">
                  {plan.price}
                </span>
                <span className="text-xs text-muted-foreground">{plan.cadence}</span>
              </div>
              <p className="mt-1 text-[13px] font-medium text-foreground">{plan.line}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{plan.body}</p>

              <ul className="mt-6 space-y-2.5 border-t border-border/60 pt-5">
                {plan.includes.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px] text-muted-foreground">
                    <Check size={14} className="mt-0.5 shrink-0 text-success" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href={plan.href}
                className={
                  plan.featured
                    ? "mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                    : "mt-6 inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                }
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          All prices exclude 18% GST. A call counts as confirmed only when the customer explicitly agrees
          and the outcome is written back. Unanswered, failed and machine-detected calls are free.
        </p>
      </Container>
    </Section>
  );
}

/* -------------------------------------------------------------- compliance */

const rules = [
  {
    kicker: "TRAI · TCCCPR 2018",
    title: "Declared A2P calling",
    we: "Dial only from registered 140 / 1600 / 1601 series, log the purpose of every call, and stop a campaign after a complaint.",
    you: "Keep your DLT registration current and give us the consent basis for each list you upload.",
  },
  {
    kicker: "DPDP Act 2023",
    title: "Purpose-limited data",
    we: "Store recordings and transcripts in India, delete on your retention schedule, and honour erasure requests within 30 days.",
    you: "Tell customers what the call is for, and keep your privacy notice and consent wording current.",
  },
  {
    kicker: "RBI · recovery conduct",
    title: "Hours and evidence",
    we: "Block recovery-category calls outside 08:00–19:00, retain recordings for six months, and export a call-evidence pack on request.",
    you: "Use Callflow as a tool for your own recovery team, not as an outsourced collection agency.",
  },
];

export function ComplianceSection() {
  return (
    <Section id="compliance" className="bg-muted/30">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Compliance"
              title="The part most voice platforms leave to you"
              description="Regulation is a product surface here. Hours, series, consent and retention are enforced in the platform, then evidenced in exports your auditor can read."
            />
            <div className="mt-8 flex flex-wrap gap-2">
              <Pill><FileText size={11} /> Exportable evidence</Pill>
              <Pill><Clock size={11} /> Asia/Kolkata hours</Pill>
              <Pill><ShieldCheck size={11} /> Data in India</Pill>
            </div>
          </div>

          <div className="divide-y divide-border/60 border-y border-border/60">
            {rules.map((rule) => (
              <div key={rule.title} className="py-6 first:pt-0 last:pb-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">{rule.kicker}</p>
                <h3 className="mt-2 text-base font-semibold text-foreground">{rule.title}</h3>
                <dl className="mt-3 space-y-2 text-sm leading-relaxed">
                  <div className="grid gap-1 sm:grid-cols-[3.5rem_1fr]">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">We</dt>
                    <dd className="text-muted-foreground">{rule.we}</dd>
                  </div>
                  <div className="grid gap-1 sm:grid-cols-[3.5rem_1fr]">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">You</dt>
                    <dd className="text-muted-foreground">{rule.you}</dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}

/* -------------------------------------------------------------------- faq */

const faqs = [
  {
    q: "Do I need my own phone numbers?",
    a: "No. We provision numbers on request. If you already have a SIP trunk or an existing series, connect it and the caller identity stays yours.",
  },
  {
    q: "What exactly counts as a confirmed outcome?",
    a: "The customer states an unambiguous yes, the agent records the deciding sentence, and the outcome is written back to your system. Anything else is free.",
  },
  {
    q: "Will it sound like a robot to my customers?",
    a: "It sounds like a careful human on a two-minute call. We deliberately do not chase perfect human mimicry — we optimise for clarity, and every agent identifies itself as automated when asked.",
  },
  {
    q: "Is calling customers like this allowed?",
    a: "For transactional calls about an order the customer placed, yes. Promotional calling needs DND clearance and consent. The platform enforces both and blocks dialling when the basis is missing.",
  },
  {
    q: "How does billing work?",
    a: "A monthly platform fee plus a per-outcome charge, invoiced in INR with GST. Prepaid wallet via UPI or cards; every call line in the ledger explains what was charged.",
  },
];

export function FaqSection() {
  return (
    <Section>
      <Container className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
        <SectionHeading eyebrow="Questions" title="The ones we get asked first" />
        <div className="divide-y divide-border/60 border-y border-border/60">
          {faqs.map((faq) => (
            <details key={faq.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-foreground">
                {faq.q}
                <span className="text-muted-foreground transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
            </details>
          ))}
        </div>
      </Container>
    </Section>
  );
}

/* -------------------------------------------------------------------- cta */

export function CtaBand() {
  return (
    <Section>
      <Container>
        <div className="flex flex-col items-start justify-between gap-6 rounded-xl border border-border bg-card p-8 sm:p-10 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground font-heading sm:text-3xl">
              Call your next 100 orders.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Free to start, no card. Upload a CSV, hear the calls, and decide from your own conversion numbers.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <PhoneCall size={15} />
              Start free
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <PhoneIncoming size={15} className="mr-2" />
              Book a walkthrough
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
