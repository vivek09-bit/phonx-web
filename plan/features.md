# Features — Callflow (India-first voice agent platform)

Single source of truth for what the product does, written to be read top to bottom by any agent working in `web/`.
Every feature has an ID, a priority, the surfaces it touches, its rules, and an acceptance test.

Related: `../plan.md` (platform plan), `plan/ai-calling-agent-platform.md` (MVP pages), `plan/multi-tenant-system.md` (workspaces), `plan/rbac-roles-and-permissions.md` (roles).

---

## 0. How to read this document

### 0.1 ID scheme

`<AREA>-<NNN>`, area from the code in §2. IDs are stable forever; never renumber. A removed feature is marked `Dropped` with the reason, not deleted.

### 0.2 Priority

| Tag | Meaning | Gate |
|---|---|---|
| **P0** | Must exist for the first paying customer | Tenancy correctness, money safety, compliance gate |
| **P1** | Needed to sell beyond the first design partner | Self-serve signup, billing, campaigns |
| **P2** | Retention and differentiation | After P0/P1 adoption signals |
| **P3** | Later / opportunistic | Parked; do not build opportunistically |

### 0.3 Status

`planned` → `in-progress` → `shipped` → `live-for-customer`. Only mark `shipped` when the acceptance test passes in staging.

### 0.4 Every feature answers four questions

1. What does the customer see or do?
2. What does the platform do under the hood?
3. Which money, compliance or tenancy rule applies?
4. How do we know it works (acceptance test)?

---

## 1. Product thesis (drives every priority below)

Per-minute reselling of the same AI stack is a commodity: Sarvam sells the whole pipeline at **₹3.50/min** pay-as-you-go and ₹3.00/min at volume, with primitives at STT ₹0.41/min and TTS ₹2.70 per 1,000 characters. Indian buyers can pay **₹3–4/min** (Mint, Nov 2025). A tidy agent costs ≈₹2.04/min to run, so a pure per-minute reseller earns ≈30% and goes negative when the agent talks a lot.

The product's value is therefore **not** the voice loop. It is:

1. **Finished workflows** — COD confirmation, NDR rescue, EMI reminders, no-shows, lead qualification — with scripts, branches, retries and outcomes built in.
2. **A compliance kernel** — call-type classification, DND/consent, quiet hours, A2P declaration, retention, consent proof. The part foreign platforms cannot copy quickly.
3. **An outcome ledger** — every call produces a disposition synced to the customer's stack, costed and priced as ₹ per resolved order, not ₹ per minute.
4. **India-first quality** — Hinglish code-switching, correct ₹ amounts/names/dates, Mumbai latency, ₹ payments.

Features serving (1)–(4) are prioritised. Features that only make the voice sound nice are P2.

### 1.1 Segments, in order

| # | Segment | Primary workflow | Why first | Billing anchor |
|---|---|---|---|---|
| 1 | D2C / e-commerce (2k–50k orders/mo, 15–30% COD) | COD confirm, NDR rescue | Yes/no script, 30–60s, buyer counts ₹ per recovered order, no 140/1600 mandate yet | Per confirmed/recovered order |
| 2 | NBFC / fintech lenders (via the lender, never as a recovery agency) | EMI reminder, soft collections | Highest value, RBI-shaped rules are a moat | Per contact + per promise-to-pay |
| 3 | Services SMBs (clinics, labs, salons, gyms, coaching) | Reception, no-show recovery | Fastest setup, inbound-only | Per booked appointment |
| 4 | Real estate / EdTech | Lead qualify, site-visit booking | High-intent leads, outbound | Per qualified lead |
| 5 | Enterprise CX / BPO | Overflow, after-hours, QA | Later; long cycles | Per minute + platform fee |

---

## 2. Area map

| Code | Area | Primary surfaces | Phase |
|---|---|---|---|
| `ACC` | Accounts, workspaces, team | `/signup`, `/login`, `/onboarding`, `/app/settings` | P0 |
| `BLD` | Agent builder and versioning | `/app/agents/*` | P0 |
| `TPL` | Workflow templates | `/app/templates`, `/app/agents/new` | P0 |
| `CAT` | Catalog (voices, languages, tiers) | `/app/agents/[id]` pickers, admin | P0 |
| `TEL` | Telephony: trunks, numbers, SIP | `/app/phone-numbers`, `/app/settings` | P0 |
| `CALL` | Call lifecycle | `/app/calls/*`, voice runtime | P0 |
| `CMP` | Campaigns and bulk dialing | `/app/campaigns/*` | P1 |
| `COMP` | India compliance kernel | cross-cutting + `/app/compliance` | P0 |
| `KNO` | Knowledge and tools | `/app/knowledge`, agent tools | P0 |
| `CRM` | Contacts, lists, consent records | `/app/contacts/*` | P0 |
| `INT` | Integrations | `/app/integrations`, settings | P0/P1 |
| `MSG` | WhatsApp / SMS fallback | campaign and call-flow steps | P1 |
| `BIL` | Usage, wallet, rate cards, invoices | `/app/billing/*`, Razorpay | P0 |
| `OUT` | Outcome ledger and reporting | `/app/calls/[id]`, `/app/reports` | P0 |
| `SEC` | Security, abuse, spend guards | cross-cutting + admin | P0 |
| `ENT` | Enterprise (SSO, residency) | `/app/settings` | P3 |
| `ADM` | Internal admin console | `/admin/*` | P0 |
| `API` | Customer API, webhooks, SDK | `/developers` | P2 |

---

## 3. Roles and permissions

Roles: `OWNER`, `ADMIN`, `MEMBER`, plus `COMPLIANCE` (P1) which reads everything, edits only compliance settings, and approves A2P declarations.

| Capability | OWNER | ADMIN | COMPLIANCE | MEMBER |
|---|---|---|---|---|
| Billing, top-ups, plan change | ✓ | view | ✗ | ✗ |
| Invite / remove members | ✓ all | ✓ non-owners | ✗ | ✗ |
| Create / edit / publish agents | ✓ | ✓ | ✗ | ✗ |
| Place one-to-one outbound call | ✓ | ✓ | ✗ | ✓ |
| Run a campaign | ✓ | ✓ | ✗ | ✗ |
| Edit contacts / lists / consent | ✓ | ✓ | view | ✗ |
| View calls, transcripts, reports | ✓ | ✓ | ✓ | ✓ |
| Edit compliance settings, approve declarations | ✓ | ✓ | ✓ | ✗ |
| Download recordings | ✓ | ✓ | ✓ | ✓ (with recording consent) |

Enforcement lives in `src/lib/rbac.ts` plus route handlers. The UI hides what the API would reject; the API always re-checks.

---

## 4. Features

### 4.1 `ACC` — Accounts, workspaces, team

| ID | Feature | P | Surface | Status |
|---|---|---|---|---|
| ACC-001 | Email + password signup, verification, login, logout, password reset | P0 | `/signup`, `/login` | planned |
| ACC-002 | First-login workspace creation (name, country=IN, timezone, GSTIN optional, primary use case) | P0 | `/onboarding` | planned |
| ACC-003 | Membership with roles; tenant scoping on every query | P0 | all `/app` | planned |
| ACC-004 | Email invitations with 7-day expiring tokens, resend, revoke, accept at `/invite/[token]` | P0 | `/app/settings/team` | planned |
| ACC-005 | Member removal rules (OWNER removes any, ADMIN removes non-owners) | P0 | `/app/settings/team` | planned |
| ACC-006 | Workspace switcher for multi-workspace users | P1 | header | planned |
| ACC-007 | Workspace settings: display name, timezone (IST default), calling-window defaults, legal entity name used in the call disclosure | P0 | `/app/settings` | planned |
| ACC-008 | Audit log of security-relevant actions (invites, role changes, trunk edits, declarations, exports, deletes) | P0 | `/app/settings/audit` | planned |
| ACC-009 | Account and workspace deletion with 30-day grace plus data export | P1 | `/app/settings/danger` | planned |
| ACC-010 | SSO (SAML/OIDC) and SCIM | P3 | `/app/settings/security` | planned |

**Rules.**

- `workspace_id` (`org_id`) is mandatory on every tenant-owned row and query. Never trust an ID from the browser.
- Timezone is stored per workspace and per contact; call windows are evaluated in the contact's timezone, defaulting to IST.
- The legal entity name (ACC-007) is what the agent says in its disclosure line (COMP-004). Changing it forces a re-publish review of every live agent.

**Acceptance (ACC-001…005).** Two workspaces cannot read each other's agents, calls, contacts or wallet. An expired invitation cannot be accepted. A MEMBER hitting a billing route by direct URL gets 403 from the API.

### 4.2 `BLD` — Agent builder and versioning

| ID | Feature | P | Status |
|---|---|---|---|
| BLD-001 | Create agent from a template (see `TPL`) or blank | P0 | planned |
| BLD-002 | Prompt editor with voice-writing guidance (short sentences, no markdown, numbers spoken out, interruption handling) | P0 | planned |
| BLD-003 | First message editor with TTS audio preview | P0 | planned |
| BLD-004 | Voice, language and intelligence-tier pickers from the catalog | P0 | planned |
| BLD-005 | Immutable published versions; drafts separate; calls pin the version used | P0 | planned |
| BLD-006 | Guardrails: max turn words, banned phrases, must-say disclosure, escalation triggers, transfer rules | P0 | planned |
| BLD-007 | Tool attachment (knowledge lookup, webhook tools, transfer, hang-up, schedule) with per-tool limits | P0 | planned |
| BLD-008 | Fill-in-the-blank workflow fields rendered into the prompt at call time from call data (order id, amount, due date) | P0 | planned |
| BLD-009 | Browser test call (mic in browser, same pipeline as phone, billed, rate limited) | P0 | planned |
| BLD-010 | Phone test call to the operator's own mobile with a test banner | P1 | planned |
| BLD-011 | Publish checklist (disclosure present, voice preview heard, number attached, compliance profile linked, test call passed) | P0 | planned |
| BLD-012 | Version diff and rollback | P0 | planned |
| BLD-013 | Assign agent to one or more numbers; assignment updates dispatch rules | P0 | planned |
| BLD-014 | Prompt length and max-output-token caps with live ₹/min estimate | P0 | planned |
| BLD-015 | A/B two versions in a campaign (50/50) | P2 | planned |
| BLD-016 | Visual conversation-flow builder | P3 (not now) | planned |
| BLD-017 | Agent marketplace / clone into workspace | P3 | planned |

**Rules.**

- Editing never mutates a published version; save creates a draft, publish promotes it.
- Changes to disclosure, legal-entity name, or call-type classification require re-approval (COMP-004, COMP-001).
- Publish is blocked when the call type is `PROMOTIONAL` and no DND scrub policy is attached.
- The editor shows estimated ₹/min for the configured voice and tier.

**Acceptance (BLD-005).** Edit and publish mid-call; the running call keeps the old behaviour and `calls.agent_version_id` equals the version at `started_at`.

### 4.3 `TPL` — Workflow templates

| ID | Template | P | Outcome taxonomy | Billing anchor |
|---|---|---|---|---|
| TPL-001 | COD order confirmation (D2C) | P0 | confirmed / declined / no-answer / callback / wrong number | per confirmed order |
| TPL-002 | NDR rescue (failed delivery) | P0 | redeliverable / address fixed / cancelled / callback | per recovered delivery |
| TPL-003 | EMI / payment reminder (lending) | P0 | promise-to-pay with date / paid-already / refuses / escalate | per contact + per PTP |
| TPL-004 | Appointment no-show recovery (clinic, salon, lab) | P0 | rescheduled / cancelled / attended | per booked appointment |
| TPL-005 | Inbound receptionist (hours, directions, booking) | P0 | booked / answered / transferred / spam | per booked appointment |
| TPL-006 | Lead qualification (real estate, EdTech) | P1 | qualified / not-qualified / callback / DNC | per qualified lead |
| TPL-007 | Feedback / NPS on delivery | P1 | scored | per completed survey |
| TPL-008 | Renewal / warranty reminder | P1 | renewed / callback | per renewal |
| TPL-009 | KYC / document reminder | P2 (compliance review first) | completed / callback | per completed |

Each template bundles: script and first message (Hindi/Hinglish and English), branch logic, tool bindings, retry policy (attempts, spacing, escalation), outcome taxonomy, mandatory disclosure lines, required compliance profile, suggested number series, dashboard widgets, and an ROI calculator for sales.

**Rules.**

- Templates are versioned alongside agents; a template update never silently changes a live agent.
- BFSI templates (TPL-003, 009) enable per workspace only after the compliance profile is approved (COMP-010).

**Acceptance (TPL-001).** A new workspace picks the COD template, fills three blanks (brand, order source, refund policy) and passes a browser test call in under 10 minutes with no prompt writing.

### 4.4 `CAT` — Catalog

| ID | Feature | P | Status |
|---|---|---|---|
| CAT-001 | Voice catalog: name, gender, language, provider, provider voice id, preview audio, cost rate, status | P0 | planned |
| CAT-002 | Pre-generated preview audio as static files (no TTS key in web) | P0 | planned |
| CAT-003 | Language catalog with STT/TTS configuration; Hinglish as a first-class option | P0 | planned |
| CAT-004 | Intelligence tiers (Fast / Balanced / Smart) mapped to provider+model with rates | P0 | planned |
| CAT-005 | Retire, never delete: retired items stay resolvable for old versions, unusable for new | P0 | planned |
| CAT-006 | Provider health visible to admins, hidden from customers | P0 | planned |
| CAT-007 | Custom voice (clone) | P3 | planned |

**Rules.**

- Each catalog row stores the internal provider mapping and unit rate; customers never see vendor names unless an admin opts in.
- Rates are historic; a change creates a new row with `effective_from` (see BIL-005).

### 4.5 `TEL` — Telephony

| ID | Feature | P | Status |
|---|---|---|---|
| TEL-001 | Bring your own SIP trunk (inbound and outbound details, credentials or IP allowlist), credentials encrypted with AES-256-GCM | P0 | planned |
| TEL-002 | Copyable block of the values the customer enters at their provider (SIP host, port, allowed IPs) | P0 | planned |
| TEL-003 | Number management: add, attach to trunk, assign to agent, status (provisioning/active/error) | P0 | planned |
| TEL-004 | Trunk validation: test inbound and test outbound with clear pass/fail reasons | P0 | planned |
| TEL-005 | Number-series awareness (normal, 140, 1600, 1601) and blocking of mismatched use | P0 | planned |
| TEL-006 | Platform-provided numbers with a rental line item | P1 | planned |
| TEL-007 | Caller-ID control: outbound may only present numbers the workspace owns | P0 | planned |
| TEL-008 | Destination rules: country allowlist, premium/IVR ranges blocked, per-org outbound rate limit | P0 | planned |
| TEL-009 | Inbound allowlist on the trunk (IP plus optional digest auth) | P0 | planned |
| TEL-010 | SIP diagnostics: last 50 attempts with SIP response codes and reasons | P1 | planned |
| TEL-011 | Failover trunk on SIP 5xx/408 | P2 | planned |

**Rules.**

- SIP credentials are secrets: encrypted at rest, never returned to the client after save, never logged.
- `PROMOTIONAL` may only run from a 140-series number, BFSI service/transactional from 1600, utilities/logistics from 1601; normal 10-digit numbers cannot originate telemarketing (TRAI, Feb 2025).
- A series mismatch blocks publishing and campaigns with a fix-it link.

**Acceptance (TEL-004).** A wrong password surfaces a specific 401-from-provider symptom in SIP diagnostics, not a generic error.

### 4.6 `CALL` — Call lifecycle

| ID | Feature | P | Status |
|---|---|---|---|
| CALL-001 | Inbound: number → agent resolution → runtime session → saved transcript, summary, outcome | P0 | planned |
| CALL-002 | Outbound one-to-one with server-side eligibility re-check immediately before dialing | P0 | planned |
| CALL-003 | State machine: queued → ringing → answered → in_progress → completed/failed/no_answer/busy/rejected, with end_reason | P0 | planned |
| CALL-004 | Barge-in so the agent never talks over the caller | P0 | planned |
| CALL-005 | Silence handling: re-prompt twice, then hang up (saves money, matches call-centre conduct norms) | P0 | planned |
| CALL-006 | Max-duration enforcement with a spoken warning before hang-up | P0 | planned |
| CALL-007 | Warm transfer to a human (with context summary read out) and cold transfer | P0 | planned |
| CALL-008 | Voicemail detection on outbound, quick hang-up with a `vm` outcome | P1 | planned |
| CALL-009 | DTMF for IVR-keypad callers and press-1 confirmations | P1 | planned |
| CALL-010 | Per-agent recording toggle with consent notice; private object storage, signed expiring URLs | P0 | planned |
| CALL-011 | Transcript viewer with speaker labels, timestamps, find-in-transcript, jump-to-audio | P0 | planned |
| CALL-012 | Post-call summary and structured outcome extraction (spine of the outcome ledger) | P0 | planned |
| CALL-013 | Reconcile job closes stuck `in_progress` calls from LiveKit room state and bills them | P0 | planned |
| CALL-014 | Human notes and manual disposition override with audit trail | P0 | planned |
| CALL-015 | Redial with a different agent or voice from the call detail page | P2 | planned |

**Rules.**

- The runtime never touches Postgres and never gets provider keys; it uses a call-scoped single-use token against the internal API (plan §11).
- Every attempt is billed or explicitly marked unbilled with a reason; no attempt disappears.
- Idempotency everywhere: webhook event id, single-use token, `call_id` unique on post-call jobs.

**Acceptance (CALL-002).** A promotional call to a DND-registered contact is rejected server-side as `rejected_dnd`, never dialed, and shows in the log as `rejected`.

### 4.7 `CMP` — Campaigns

| ID | Feature | P | Status |
|---|---|---|---|
| CMP-001 | CSV/list campaign with column mapping to workflow blanks | P0 | planned |
| CMP-002 | Concurrency limit, calling window, retry policy with backoff on busy/no-answer | P0 | planned |
| CMP-003 | Campaign budget cap in ₹ so a campaign cannot exceed the wallet | P0 | planned |
| CMP-004 | Pause/resume/cancel with live progress (dialed, answered, outcomes) | P0 | planned |
| CMP-005 | Human approval step before a campaign starts | P0 | planned |
| CMP-006 | DND/consent scrub at import and again at dial time | P0 | planned |
| CMP-007 | Scheduled start and weekly recurrence | P1 | planned |
| CMP-008 | Retry-only-contacted vs retry-everything modes | P1 | planned |
| CMP-009 | A/B script testing within a campaign | P2 | planned |
| CMP-010 | Triggered campaigns (order placed → confirm call within 10 minutes) | P2 | planned |

**Rules.**

- Dialing enforces the window in the contact's timezone, per-org outbound QPS, the number-series check, and global capacity.
- A campaign stops automatically when complaints or a suspension flag appear on its sending number.

### 4.8 `COMP` — India compliance kernel (the moat)

| ID | Feature | P | Status |
|---|---|---|---|
| COMP-001 | Call-type classifier on every agent: `PROMOTIONAL`, `SERVICE`, `TRANSACTIONAL`, `COLLECTION`, `INBOUND`, with consequences shown | P0 | planned |
| COMP-002 | DND / preference scrub before dialing; a full block stops promotional only, categories still allowed otherwise | P0 | planned |
| COMP-003 | Consent store: text, timestamp, channel, proof reference, expiry; inferred-consent windows (inquiry 7 days, application 3 months) | P0 | planned |
| COMP-004 | AI disclosure and optional recording notice in the first message, built from ACC-007 | P0 | planned |
| COMP-005 | Quiet-hours gate: collections and BFSI 08:00–19:00 by default, per-contact override (no morning calls) | P0 | planned |
| COMP-006 | Frequency caps: per-contact daily and weekly attempt limits enforced in the dialer | P0 | planned |
| COMP-007 | A2P / auto-dialer declaration tracker: provider, number ranges, filing reference, effective date | P0 | planned |
| COMP-008 | Complaint intake and suspension register with automatic campaign stop | P0 | planned |
| COMP-009 | Recording retention policy, auto-delete job, legal hold | P0 | planned |
| COMP-010 | BFSI compliance profile: lender name, recording disclosure, no third-party dues talk, human escalation on distress | P0 | planned |
| COMP-011 | Consent-proof export (call log + consent record + disclosure text) as PDF/CSV for audits | P1 | planned |
| COMP-012 | DPDP data-subject requests: export, correct, delete calls/transcripts/recordings within SLA | P1 | planned |
| COMP-013 | Number-series readiness check across trunks and numbers with a fix-it report | P0 | planned |
| COMP-014 | Payload preview: exactly what the AI will say before any call, for compliance approval | P0 | planned |
| COMP-015 | In-workspace do-not-contact registry, honouring mid-call opt-outs across campaigns | P0 | planned |

**Regulatory anchors (re-verify before launch; they change).**

- **TRAI TCCCPR** (amended Feb 2025 and Sep 2026): promotional calls need consent plus DND scrub and a 140-series number; BFSI service/transactional from 1600; utilities/logistics from 1601 (Aug 2026); automated/A2P calls must be declared in advance to the access provider; undeclared A2P calls count as unsolicited commercial communication; suspension can follow 5 unrelated complaints in 10 days; opt-out blocks new consent requests for 90 days.
- **RBI** recovery conduct (Aug 2022, amendments effective 1 Jan 2027): calls 08:00–19:00, dues discussed only with borrower/guarantor, call content recorded and kept 6 months, recording disclosed. It is unresolved whether an AI calling vendor is a recovery agency — **we sell a tool to the lender and never act as the recovery agent.**
- **DPDP Act 2023 + Rules (Nov 2025):** clear standalone notice, declared purposes, consent withdrawal; recordings and transcripts are personal data; penalties up to ₹250 crore for weak safeguards.

**Acceptance (COMP-002/005/006).** A test campaign containing a DND-blocked promotional contact, a contact past 19:00, and a contact with three prior attempts produces three `rejected_*` rows and zero dials.

### 4.9 `KNO` — Knowledge and tools

| ID | Feature | P | Status |
|---|---|---|---|
| KNO-001 | FAQ / text knowledge with search, draft/publish, per-agent attachment | P0 | planned |
| KNO-002 | Webhook tools: the model posts JSON to a customer URL and uses the response | P0 | planned |
| KNO-003 | Tool limits: max tools per agent, max calls per turn, timeouts, failure fallbacks | P0 | planned |
| KNO-004 | Order-status / appointment lookup by phone or order id via webhook | P0 | planned |
| KNO-005 | Document ingestion (PDF, catalog, SOP) with chunking and citations | P1 | planned |
| KNO-006 | Website crawl to seed knowledge | P2 | planned |
| KNO-007 | Stale-answer flag when the source is older than N days | P2 | planned |

**Rules.**

- Knowledge is retrieved, never dumped into the prompt wholesale (LLM cost control, plan §14.5).
- A webhook tool failing twice in a call is disabled for the rest of that call and the agent acknowledges it gracefully.

### 4.10 `CRM` — Contacts, lists, consent records

| ID | Feature | P | Status |
|---|---|---|---|
| CRM-001 | Contact: name, phone (E.164), language, timezone, consent status, DND status, custom fields | P0 | planned |
| CRM-002 | CSV import with column mapping, dedupe on phone, validation report, error download | P0 | planned |
| CRM-003 | Lists and segments for campaigns and reports | P0 | planned |
| CRM-004 | Consent capture with proof and expiry; bulk consent import | P0 | planned |
| CRM-005 | DNC set automatically by in-call opt-out, plus manual override with audit | P0 | planned |
| CRM-006 | Contact timeline: calls, outcomes, notes, WhatsApp/SMS sent | P0 | planned |
| CRM-007 | Contact dedupe and merge across sources | P1 | planned |
| CRM-008 | Workspace-wide suppression list | P0 | planned |

### 4.11 `INT` — Integrations

| ID | Integration | P | Direction |
|---|---|---|---|
| INT-001 | Signed outbound webhooks (HMAC) for call.started, call.completed, outcome.created, campaign.finished | P0 | push |
| INT-002 | Delivery log with retries, manual redelivery, response bodies | P0 | push |
| INT-003 | Shopify: COD order feed in, confirmation status written back | P0 | both |
| INT-004 | Shiprocket / ClickPost / CDEK: NDR events in, redelivery actions out | P0 | both |
| INT-005 | Google Sheets as light CRM (read list, write outcomes) | P0 | both |
| INT-006 | Zoho CRM / LeadSquared: contact and outcome sync, call activity logging | P1 | both |
| INT-007 | HubSpot | P2 | both |
| INT-008 | Freshdesk / Zendesk ticket from a call | P2 | push |
| INT-009 | Razorpay payment link during a collections call, status read back | P3 (compliance review) | both |
| INT-010 | Generic REST connector with field-mapping UI | P2 | both |

**Rules.**

- Every delivery is idempotent per (event, endpoint) and retried with backoff for 24 hours.
- Customer URLs are egress-filtered: no private IPs, no localhost, 5s timeout.

### 4.12 `MSG` — WhatsApp and SMS fallback

| ID | Feature | P | Status |
|---|---|---|---|
| MSG-001 | WhatsApp template message when a call is not answered, optional per workflow | P1 | planned |
| MSG-002 | WhatsApp Business API opt-in tracking and template approval status | P1 | planned |
| MSG-003 | SMS via the customer's DLT-registered sender | P2 | planned |
| MSG-004 | Inbound WhatsApp replies into the contact timeline | P2 | planned |

Rationale: outbound pickup in India runs around 53% in vendor samples, so the cheapest outcome improvement is often a message after a missed call rather than more calls.

### 4.13 `BIL` — Usage, wallet, pricing

| ID | Feature | P | Status |
|---|---|---|---|
| BIL-001 | Per-call metering: STT seconds, LLM in/out tokens, TTS characters, duration, infra minutes, providers used | P0 | planned |
| BIL-002 | Itemized cost per call (cost_stt / cost_llm / cost_tts / cost_infra) from catalog rates | P0 | planned |
| BIL-003 | Prepaid wallet: balance, top-up, transactional debit, negative-balance block | P0 | planned |
| BIL-004 | Pre-call balance check and in-call max duration derived from balance; concurrency cap | P0 | planned |
| BIL-005 | Rate cards with effective dates (per-minute, per-outcome, credits): price changes never rewrite history | P0 | planned |
| BIL-006 | Outcome pricing: platform fee plus ₹ per confirmed order / recovered delivery / booked appointment / PTP, with a per-minute cap | P0 | planned |
| BIL-007 | Razorpay top-up (order → checkout → webhook → idempotent credit), UPI-first | P0 | planned |
| BIL-008 | GST invoices with the workspace GSTIN, monthly statement, export | P0 | planned |
| BIL-009 | Low-balance alerts (email and dashboard) with campaign auto-pause | P0 | planned |
| BIL-010 | Credit packages (e.g. ₹999 / ₹4,999 with included minutes) and expiry rules | P1 | planned |
| BIL-011 | Admin margin dashboard: price charged vs cost per call | P0 | planned |
| BIL-012 | Manual wallet adjustment with reason and audit entry | P0 | planned |
| BIL-013 | Free trial minutes (e.g. 50) with abuse controls, then forced top-up | P1 | planned |
| BIL-014 | Postpaid invoicing for enterprise | P2 | planned |
| BIL-015 | Admin cost simulator: change voice/tier and see ₹/min and margin | P1 | planned |

**Rules.**

- Idempotency: unique `payments.razorpay_payment_id`; unique `wallet_transactions(ref_type, ref_id, type)`.
- Debit runs in the post-call job; a hard in-call stop uses `max_duration_sec` so no call runs for hours by accident.
- Never ship per-minute-only pricing for a workflow with a natural outcome; always offer an outcome anchor (see §1).

### 4.14 `OUT` — Outcome ledger and reporting

| ID | Feature | P | Status |
|---|---|---|---|
| OUT-001 | One outcome per call from its template taxonomy, or `unclassified` with a review flag | P0 | planned |
| OUT-002 | Outcome write-back to integrations with retry and delivery log | P0 | planned |
| OUT-003 | Dashboard: dialed, answered, pickup %, outcome mix, cost, revenue, margin by day | P0 | planned |
| OUT-004 | Campaign report with ₹ per outcome against a customer-entered human-calling baseline | P0 | planned |
| OUT-005 | Review queue for low-confidence extractions and flagged calls (QA workflow) | P1 | planned |
| OUT-006 | Weekly customer email digest (outcomes, spend, estimated savings) | P1 | planned |
| OUT-007 | Automated transcript QA: disclosure said, script adherence, forbidden phrases, politeness | P1 | planned |
| OUT-008 | p50/p95 turn-latency dashboard per provider, including drop-offs | P0 | planned |

### 4.15 `SEC` — Security, abuse, spend guards

| ID | Feature | P | Status |
|---|---|---|---|
| SEC-001 | Tenant scoping on every query plus an automated cross-tenant read test | P0 | planned |
| SEC-002 | SIP credentials encrypted; provider keys only in agent env; no key leaves the server | P0 | planned |
| SEC-003 | Webhook signature verification (LiveKit, Razorpay, customer tools) and idempotency | P0 | planned |
| SEC-004 | Short-lived, single-use, call-scoped tokens between web and agent | P0 | planned |
| SEC-005 | Per-org concurrency cap, daily spend cap, per-number QPS limit, auto-suspend on fraud patterns | P0 | planned |
| SEC-006 | Trial-abuse detection (same GSTIN/phone/IP/device) and toll-fraud patterns (many destinations, rapid hangups) | P0 | planned |
| SEC-007 | Rate limiting on auth, API and webhook endpoints | P0 | planned |
| SEC-008 | PII minimisation in logs: mask phone numbers, never log raw audio or transcripts by default | P0 | planned |
| SEC-009 | India data residency (Mumbai) for media and database, stated on the site | P0 | planned |
| SEC-010 | Dependency and image scanning in CI, SBOM | P1 | planned |
| SEC-011 | Third-party security review / pen test | P1 | planned |

### 4.16 `ENT` — Enterprise (P3 unless a deal requires it)

SSO/SCIM (ACC-010), custom retention, dedicated concurrency, BYO trunk and BYO providers (BYOK was deliberately removed; revisit only for large accounts), white-label, on-prem, SLA and status page, per-region isolation.

### 4.17 `ADM` — Internal admin console

| ID | Feature | P | Status |
|---|---|---|---|
| ADM-001 | Org list with status, plan, balance, concurrency, suspension controls | P0 | planned |
| ADM-002 | Catalog management: add, hide, retire voices, tiers, languages; upload previews | P0 | planned |
| ADM-003 | Rate card management with effective dates and impact preview | P0 | planned |
| ADM-004 | Cost and margin dashboards per org, per call, per provider, per day | P0 | planned |
| ADM-005 | Provider health board with manual failover switch | P0 | planned |
| ADM-006 | Cross-org declarations register (COMP-007) and number-series compliance view | P0 | planned |
| ADM-007 | Support tools: read-only impersonation, resend webhooks, replay jobs, force-close stuck calls | P0 | planned |
| ADM-008 | Fraud and abuse queue with suspend/refund actions | P0 | planned |

### 4.18 `API` (P2)

Public REST API for agents, contacts, calls, campaigns and outcomes; scoped and rotatable keys; webhook subscriptions; TypeScript SDK; sandbox mode with fake calls; docs at `/developers`.

---

## 5. Cross-cutting requirements

| # | Requirement | How |
|---|---|---|
| X-1 | Multi-tenant isolation | `workspace_id` on every row and query; contract test per route |
| X-2 | Money safety | Idempotent billing, wallet writes in DB transactions, effective-dated rate cards |
| X-3 | Compliance by construction | Every agent has a call type; every outbound dial passes one eligibility function |
| X-4 | Observability | `call_id` on every log line, per-call timeline, p95 latency per provider |
| X-5 | Failure isolation | Dashboard, call-config API and media fail independently (plan Appendix E) |
| X-6 | India defaults | IST, ₹, E.164 +91, UPI via Razorpay, GST invoice |
| X-7 | UI language | Dashboard in English and Hindi |
| X-8 | Data lifecycle | Retention per data type, deletion jobs, export |

---

## 6. Build sequence

### M0 — First real call (weeks 1–2)
`ACC-001..003`, `ACC-007`, `BLD-001..005`, `BLD-009`, `BLD-011`, `CAT-001..005`, `TEL-001..005`, `CALL-001,003,004,006,011,013`, `COMP-001,004`, `BIL-001..004`.
Exit: a browser test call and one real inbound mobile call, both saved and costed.

### M1 — First paying workflow (weeks 3–6)
`TPL-001`, `TPL-005`, `CMP-001..006`, `COMP-002,003,005,006,007,013,014,015`, `CRM-001..006`, `INT-001,002,005`, `OUT-001..004`, `BIL-005..009`, `SEC-001..006`.
Exit: a D2C pilot where COD confirmation runs inbound-only and outcomes sync to a sheet.

### M2 — Sell it (weeks 7–10)
`TPL-002,003,004`, `CALL-002,007,008,012`, `COMP-008..012`, `INT-003,004,006`, `MSG-001`, `BIL-010,013`, `OUT-005..007`, `ADM-001..008`, `ACC-004,005,008`.
Exit: self-serve signup → top-up → campaign → outcome, plus a downloadable compliance pack.

### M3 — Defend the margin (weeks 11+)
Generalise `BIL-006` outcome pricing, `BLD-015`, `CMP-007..010`, `MSG-002..004`, `OUT-008`, `SEC-007..011`; `ENT` only against a live deal.

### Not now
Visual flow builder (BLD-016), agent marketplace (BLD-017), voice cloning (CAT-007), large-scale cold promotional blasts, acting as a recovery agency, mobile app, public API before P2.

---

## 7. Unit economics the product must display

`cost = stt_seconds × stt_rate + llm_in × llm_in_rate + llm_out × llm_out_rate + tts_chars × tts_rate + duration_min × infra_rate`

`margin = price_charged − (cost_stt + cost_llm + cost_tts + cost_infra)`

Reference numbers to design against, to be re-measured after the first 1,000 calls:

| Item | Value |
|---|---|
| STT | ₹0.41 / min |
| TTS | ₹2.70 per 1,000 chars (≈ ₹0.22 / min at 80 words/min) |
| LLM | ≈ ₹0.04 / min |
| Telephony, national outbound | ≈ ₹1.15 / min |
| Infra | ≈ ₹0.22 / min at 8 concurrent calls per 4-vCPU box |
| Tidy call, all-in | ≈ ₹2.04 / min |
| Customer price band | ₹3–4 / min; Sarvam reference ₹3.00–3.50 / min |
| 30–60s call | ≈ ₹0.93–1.82 |

The builder (BLD-014) and admin simulator (BIL-015) show these live so no one ships an unprofitable configuration.

---

## 8. Acceptance gates before taking real customer money

- [ ] Two workspaces cannot see each other's data (automated test).
- [ ] A call with insufficient balance is rejected; a long call stops at `max_duration_sec`.
- [ ] Every completed call has an itemized cost and a `price_charged`.
- [ ] The same Razorpay payment id credits only once.
- [ ] A DND-blocked promotional contact is never dialed and the rejection is logged.
- [ ] Quiet hours and frequency caps block outbound before the dial, not during.
- [ ] An A2P declaration is recorded before any outbound campaign can start.
- [ ] Recording consent text is present on every recorded agent and the retention job runs.
- [ ] A killed agent still produces a closed, billed call row.
- [ ] The compliance pack (disclosure line, declaration register, consent export, retention policy) downloads per workspace.

---

## 9. Open decisions

| # | Question | Owner | Default if unresolved |
|---|---|---|---|
| 1 | Primary wedge: COD/NDR D2C or inbound receptionist? | Product | COD/NDR, higher volume and clearer ₹ outcome |
| 2 | Tool for lenders vs partner for collections | Legal/Product | Tool only, never a recovery agency |
| 3 | Outcome price anchor | Founder | ₹3–5 per confirmed order plus platform fee |
| 4 | Platform-provided numbers vs customer trunk only | Product | Trunk only at M0/M1, numbers at M2 |
| 5 | WhatsApp provider | Eng | Meta Cloud API direct |
| 6 | Hindi UI at M1 or M2 | Product | M2 |
| 7 | Public API before P2 | Eng | No |

---

*Regulatory references (TRAI TCCCPR amendments, RBI recovery directions, DPDP Rules) are summarised from regulator-complied vendor guides and change often. Re-verify against the source documents before launch and before any BFSI feature ships.*