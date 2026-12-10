# Design guidelines — Callflow

High-level design elements and rules for `web/`. This complements `plan/features.md` (what we build) with how it looks, reads and behaves.
Tokens live in `src/app/globals.css`; this document explains and constrains their use.

---

## 1. Design principles

1. **Calm operator, loud data.** The interface is quiet porcelain and graphite; colour appears only where it carries meaning (status, outcome, money). Operators stare at this for hours.
2. **Legible at a glance.** Every screen answers one question in the first 2 seconds: is anything broken, who needs me, what did it cost.
3. **Numbers are the hero.** ₹/order, pickup %, margin. Big, tabular, aligned. Prose is secondary.
4. **Trust through restraint.** Compliance is a product surface, not a footnote. Nothing decorative near consent, recording or money.
5. **One accent, used sparingly.** Signal Lime marks the primary action and the brand. If everything is lime, nothing is.
6. **Density with air.** Dashboards can be dense; each block still gets breathing room. Prefer 8px rhythm over borders.

**Anti-goals:** gradient soup, glassmorphism, purple-blue SaaS gradients, stock 3D blobs, emoji in UI chrome, animated illustrations in the call log.

---

## 2. Brand

| Element | Value |
|---|---|
| Name | Callflow |
| Wordmark | Outfit, 600, tight tracking (`-0.02em`), lowercase `callflow` in body contexts |
| Mark | Rounded-square tile (radius `--radius`), Signal Lime fill, black glyph |
| Tagline | AI calling that closes the loop (ops outcome, not technology) |
| Voice | Direct, specific, rupee-literate. Never hype. |

### 2.1 Voice and tone in copy

- Say the outcome, not the model: “Confirms COD orders in Hinglish”, not “Powered by a 105B parameter model”.
- Use ₹ and Indian formats: `₹1,24,500`, `+91 98765 43210`, `12 Apr 2026, 4:32 PM IST`.
- Errors state what happened, what to do, and what it cost: “Call ended early — the trunk returned 503. Nothing was billed.”
- No exclamation marks. No “Oops!”. No emoji in product chrome.
- Legal words are literal: “recording”, “consent”, “promotional”, “DND” — never softened.

### 2.2 Avoid in marketing copy

Claims must be true and checkable: the current landing page asserts SOC2 and GDPR, which we do not hold. Replace with what is real (India-hosted media, DPDP-aligned retention, encryption at rest) and show ₹ pricing, not $ plans.

---

## 3. Colour

Palette is OKLCH, defined once in `:root` and `.dark` in `globals.css`. Components must reference tokens, never raw hex.

### 3.1 Core tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `--background` | Warm Porcelain `oklch(0.962 0.007 82)` | Obsidian `oklch(0.095 0.005 250)` | Page |
| `--card` | `#fff` | Deep Graphite | Panels, tables, modals |
| `--foreground` | `#20211F` | `#F0EFEA` | Primary text |
| `--muted-foreground` | `#66675F` | `#A7A8A5` | Secondary text, labels |
| `--primary` | Signal Lime `oklch(0.83 0.12 92)` | `oklch(0.82 0.1 80)` | Primary action, brand |
| `--secondary` | Soft Ivory | Soft Graphite | Chips, secondary buttons, inert fills |
| `--accent` | Soft Lavender `oklch(0.86 0.065 288)` | `oklch(0.85 0.06 280)` | Selection, links, focus-adjacent emphasis |
| `--destructive` | Muted Coral | Muted Coral | Destructive actions, failures |
| `--success` | `oklch(0.64 0.11 148)` | `oklch(0.68 0.1 150)` | Resolved, active, paid |
| `--warning` | `oklch(0.78 0.10 62)` | `oklch(0.78 0.1 70)` | Pending, ringing, low balance |
| `--info` | `oklch(0.70 0.07 225)` | `oklch(0.72 0.06 230)` | Scheduled, informational |
| `--border` / `--input` | `oklch(0.90 0.008 85)` | `oklch(0.185 0.01 250)` | Dividers, fields |
| `--ring` | Signal Lime | Signal Lime | Focus ring (3px, 50% alpha) |

### 3.2 Semantic colour rules

- **Lime = act.** One primary action per view. Never lime for status.
- **Green = money in / healthy.** **Amber = needs attention.** **Coral = broken or destructive.** **Blue = scheduled/informational.** Never use colour alone — pair with a label or icon (`StatusBadge` already does this).
- Status pills use `bg-<tone>/10 text-<tone> ring-1 ring-inset ring-<tone>/20`. Keep this formula; do not invent new tints.
- Charts use `--chart-1…5` in order. Never map a categorical series to `--destructive`.
- Backgrounds never carry meaning; meaning lives in chips, numbers and icons.

### 3.3 Contrast floors

Body text ≥ 4.5:1, large text ≥ 3:1, focus ring ≥ 3:1 against both page and component. Lime on white fails for small text — use `--primary-foreground` on lime, and never lime text on porcelain.

---

## 4. Typography

| Role | Font | Size / weight | Notes |
|---|---|---|---|
| Display | Outfit (`--font-heading`) | 40–64px / 600 | Marketing only, tracking `-0.02em` |
| Page title | Outfit | 24–28px / 600 | One per screen |
| Section title | Geist | 16px / 600 | Above tables and cards |
| Body | Geist (`--font-sans`) | 14px / 400 | Default UI size |
| Secondary | Geist | 12.5–13px / 400 | `--muted-foreground` |
| Label | Geist | 12px / 500 | Uppercase only for table headers, `0.03em` |
| Numeric | Geist | 26–32px / 700 | `font-variant-numeric: tabular-nums` |
| Mono | Geist Mono | 12.5px | Call IDs, tokens, webhook payloads, phone numbers in logs |

**Rules.** Line height 1.5 body, 1.15 headlines. No font weights below 400. Never centre long text. Max measure ~70ch. Numbers always tabular in tables and KPIs. Phone numbers, ₹ amounts and dates in tables get tabular + right alignment.

---

## 5. Spacing, radius, elevation

- **Spacing scale:** 4 / 8 / 12 / 16 / 24 / 32 / 48. Page gutter 20–32px; card padding 16–20px; row padding 10–14px vertical.
- **Radius:** `--radius` = 12px. Cards and panels use `--radius-lg`; buttons and inputs `--radius-md`; pills full. Never mix sharp and round in one block.
- **Elevation:** three levels only — flat (default), `border` + subtle shadow (raised card, hover), overlay shadow (modal, popover, dropdown). No drop shadows on tables or text.
- **Borders over shadows.** A 1px `--border` is the default separator; add shadow only when something floats.
- **Focus:** `focus-visible:ring-3 ring-ring/50` plus border change. Never remove focus outlines.

---

## 6. Motion

| Interaction | Duration | Easing |
|---|---|---|
| Hover / colour | 120–150ms | ease-out |
| Expand / collapse | 180–220ms | cubic-bezier(0.2, 0, 0, 1) |
| Modal / drawer | 240ms | same |
| Toast | 200ms in, 4s dwell | same |

- Motion explains a state change; it never decorates. No parallax, no scroll-jacking, no looping animation outside `ringing`.
- Respect `prefers-reduced-motion`: drop transforms, keep opacity.
- Only live states animate (a ringing badge pulses). Numbers do not count up.

---

## 7. Iconography and illustration

- `lucide-react`, 16px inline / 18px buttons / 20px headers. Stroke 1.75, inherited `currentColor`.
- One icon per label, never two. Icons never replace a text label for a primary action.
- Empty states use a single line icon at 32px in `--muted-foreground`, plus a sentence and one action.
- No emoji, no 3D renders, no stock photos of headsets. If an image is needed, use a product screenshot.

---

## 8. Design elements (the element library)

These are the recurring blocks. Build them once in `src/components/`, reuse everywhere.

| Element | Purpose | Composition |
|---|---|---|
| **App shell** | Persistent frame | 240px sidebar (`--sidebar` tokens) + 56px top bar + content max-width 1200px |
| **Sidebar item** | Navigation | 32px row, icon 16px, label 14px, active = `--sidebar-accent` + 2px lime left edge |
| **Page header** | Where am I | Title (Outfit 24) + one-line subtitle + right-aligned primary action |
| **KPI tile** | One number | Label 12 uppercase, value 28 tabular, delta chip, optional 24px sparkline. No card shadow, border only |
| **Data table** | Lists | Sticky header, 44px rows, zebra-free, hover `--muted/40`, right-aligned numerics, row action on hover |
| **Status chip** | State | `StatusBadge` formula; max 3 words |
| **Call row / timeline** | Call detail | Left rail of events (ringing → answered → ended) with timestamps in mono |
| **Transcript** | Conversation | Two-column bubbles; agent on `--card` with border, caller on `--secondary`; timestamps mono 11px right |
| **Cost breakdown** | Money | Four stacked bars (STT/LLM/TTS/Telco) + total, margin line in `--success` or `--destructive` |
| **Outcome card** | Result | Big outcome word, confidence, source (AI / human override), write-back status |
| **Compliance banner** | Risk | Amber left border, plain-language consequence, link to fix |
| **Empty state** | Nothing yet | Icon, sentence, one action, optional “what this does” line |
| **Inline form** | Settings | Label above, hint below, error replaces hint in coral |
| **Modal** | Confirm | Max 480px, destructive variant requires typing the object name |
| **Toast** | Feedback | Bottom-right, one line, undo link where relevant |

### 8.1 Element rules

- Every table row must be openable; hover reveals a single chevron, not a toolbar of icons.
- Every number that can be wrong must show its source and period (“last 7 days”, “est.”).
- Destructive actions are never the default focus; they sit in an overflow menu and confirm with the object name.
- Loading uses skeletons shaped like the final block, never spinners over empty space.
- Anything that costs the customer money shows the price before the action (test call: “~₹3.50/min · 60s test ≈ ₹3.50”).

---

## 9. Layouts

**Marketing (`/`)** — max 7xl, generous 96px section rhythm, one lime CTA, product screenshot over illustration, ₹ pricing with GST note.

**App (`/app/*`)** — fixed sidebar, sticky page header, content column 1200px max. Dashboard = KPI row (4) → primary table → secondary panel. Detail pages = two columns 2:1 (content : metadata rail).

**Wizard (agent builder)** — single page with numbered sections rather than a multi-step flow (per `plan/ai-calling-agent-platform.md`), sticky right rail with live ₹/min estimate and publish checklist.

**Responsive** — sidebar collapses under 1024px to icon rail, then to a sheet under 768px. Tables become stacked definition lists under 768px; never horizontal-scroll a data table on mobile without a visible affordance.

---

## 10. Accessibility

- WCAG 2.2 AA minimum: contrast, 44px touch targets on mobile, visible focus, no keyboard traps.
- Every icon-only button has `aria-label`; every status chip has text, not colour alone.
- Forms: label tied to input, `aria-invalid` + `aria-describedby` for errors, errors announced politely.
- Tables: real `<table>` with `<th scope>`; sortable headers are buttons with `aria-sort`.
- Modals: focus trap, `Esc` closes, focus returns to trigger.
- Transcripts and call logs are readable by screen reader in order; timestamps are `aria-hidden` decorations where they repeat.
- Locale: `lang` attribute switches for Hindi copy (`lang="hi"`), and number/date formatting goes through `Intl` with `en-IN`.

---

## 11. Content and data conventions

| Item | Format | Example |
|---|---|---|
| Money | `₹` + `en-IN` grouping, 2 decimals only below ₹100 | `₹1,24,500` · `₹3.50/min` |
| Phone | `+91 98765 43210`, mono in logs | — |
| Date | `12 Apr 2026` | — |
| Time | `4:32 PM IST` | — |
| Duration | `mm:ss`, hours as `1h 04m` | `04:32` |
| Cost | Always show unit: `₹2.04/min` | — |
| IDs | Mono, truncated with copy affordance | `call_8f2c…91ab` |
| Percentages | Integer unless under 1% | `62%` |

Never show a raw provider name to customers (per `plan/features.md` CAT rules). Never show a raw SIP error without a plain-language explanation above it.

---

## 12. Dark mode

Dark is a first-class theme, not an inversion. Obsidian background, graphite cards, the same lime accent, all semantic colours lightened one step. Charts keep the same hue order. Test every new component in both themes before merging; the `next-themes` toggle is in the header.

---

## 13. Definition of done for any UI change

- [ ] Uses tokens only — no raw hex, no arbitrary pixel colours.
- [ ] Works light and dark.
- [ ] Keyboard reachable; focus visible; `Esc` behaves.
- [ ] Empty, loading, error and permission-denied states exist.
- [ ] Numbers are tabular and formatted `en-IN`.
- [ ] Copy says the outcome and the price, not the technology.
- [ ] Passes `web-design-guidelines` review (`npx skills add vercel-labs/agent-skills@web-design-guidelines`).

---

## 14. Open design decisions

| # | Question | Default |
|---|---|---|
| 1 | Hindi UI launch | M2, strings externalised from day one |
| 2 | Landing page rewrite to ₹ pricing and honest claims | Before launch |
| 3 | Chart library | Recharts, tokens-bound, no chart chrome |
| 4 | Density toggle for call tables | Skip until requested |
| 5 | Customer-facing status page styling | Reuse marketing shell |