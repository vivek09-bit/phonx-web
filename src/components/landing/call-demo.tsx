import { Check, PhoneOutgoing, ShieldCheck } from "lucide-react";

/** Static proof element: one real-shaped Hinglish call, start to outcome. */

const turns = [
  { who: "agent", text: "Namaste Rahul ji, Callflow se. Aapka order kal deliver hoga — ₹1,249 cash on delivery. Confirm kar doon?" },
  { who: "caller", text: "Haan, par main kal office mein hoon. Shaam ko bhej do." },
  { who: "agent", text: "Theek hai — kal shaam 5 se 8 baje. Address wahi hai, Andheri East?" },
  { who: "caller", text: "Haan sahi hai." },
];

export function CallDemo() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
            <PhoneOutgoing size={14} />
          </span>
          <div>
            <p className="text-sm font-medium leading-tight text-card-foreground">+91 98765 43210</p>
            <p className="text-[11px] leading-tight text-muted-foreground">COD confirmation · Hinglish</p>
          </div>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">00:48</span>
      </div>

      <div className="space-y-2.5 px-4 py-4">
        {turns.map((turn, i) => (
          <div key={i} className={turn.who === "agent" ? "flex justify-start" : "flex justify-end"}>
            <p
              className={
                turn.who === "agent"
                  ? "max-w-[85%] rounded-lg rounded-tl-sm border border-border/70 bg-background px-3 py-2 text-[13px] leading-relaxed text-foreground"
                  : "max-w-[85%] rounded-lg rounded-tr-sm bg-secondary px-3 py-2 text-[13px] leading-relaxed text-secondary-foreground"
              }
            >
              {turn.text}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 divide-x divide-border/60 border-t border-border/60 bg-muted/40">
        <div className="px-3 py-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Outcome</p>
          <p className="mt-1 inline-flex items-center gap-1 text-[13px] font-semibold text-success">
            <Check size={13} /> Confirmed
          </p>
        </div>
        <div className="px-3 py-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Order</p>
          <p className="mt-1 text-[13px] font-semibold text-foreground tabular-nums">₹1,249</p>
        </div>
        <div className="px-3 py-3">
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">Billed</p>
          <p className="mt-1 text-[13px] font-semibold text-foreground tabular-nums">₹3.50</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 border-t border-border/60 px-4 py-2.5">
        <ShieldCheck size={12} className="text-muted-foreground" />
        <p className="text-[11px] text-muted-foreground">
          Consent captured · written back to Shopify · recording retained 6 months
        </p>
      </div>
    </div>
  );
}
