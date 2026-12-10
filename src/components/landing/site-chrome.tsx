import Link from "next/link";
import { Volume2 } from "lucide-react";
import { Container } from "./primitives";

const nav = [
  { href: "#how", label: "How it works" },
  { href: "#proof", label: "Product" },
  { href: "#pricing", label: "Pricing" },
  { href: "#compliance", label: "Compliance" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Volume2 size={16} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight font-heading">callflow</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden h-9 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="inline-flex h-9 items-center rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Start free
          </Link>
        </div>
      </Container>
    </header>
  );
}

const footerNav = [
  { heading: "Product", links: [["How it works", "#how"], ["Pricing", "#pricing"], ["Compliance", "#compliance"], ["Changelog", "#"]] },
  { heading: "Resources", links: [["Docs", "#"], ["Call transcripts", "#"], ["Status", "#"], ["Help", "#"]] },
  { heading: "Company", links: [["About", "#"], ["Contact", "#"], ["Careers", "#"]] },
  { heading: "Legal", links: [["Privacy", "#"], ["Terms", "#"], ["DPA", "#"], ["Sub-processors", "#"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-card">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Volume2 size={16} />
              </span>
              <span className="text-[15px] font-semibold tracking-tight font-heading">callflow</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              AI calling for Indian commerce. Confirms COD orders, rescues failed deliveries, books appointments.
            </p>
            <p className="mt-4 font-mono text-[11px] text-muted-foreground">Made in India · Data in India</p>
          </div>
          {footerNav.map((group) => (
            <div key={group.heading}>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground">
                {group.heading}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">© 2026 Callflow Technologies Pvt Ltd. All rights reserved.</p>
          <p className="text-xs text-muted-foreground">
            Voice agents are declared A2P callers under TRAI TCCCPR 2018. Recordings kept 6 months.
          </p>
        </div>
      </Container>
    </footer>
  );
}
