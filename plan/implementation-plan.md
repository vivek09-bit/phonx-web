# Implementation Plan — Callflow

Derived from `web/plan/features.md` (single source of truth).
Every item below is a checkbox. Tick them off as work is done.
Order follows the plan's own build sequence (M0 → M3) and feature ID order.

## Phase 0 — Foundation (prerequisite for everything)
- [ ] P0.1 Create the Prisma schema (identity, tenancy, telephony, catalog, agents, calls, outreach, money, ops) with org_id on every tenant row, RLS policies, prisma migrate dev.
- [ ] P0.2 Add the repository layer: src/lib/rbac.ts (requireOrg/requireRole, session { userId, orgId, role }), route handlers that re-check the session, and a repository layer so raw prisma.* outside repos/ fails lint/CI (X-1).
- [ ] P0.3 Confirm globals.css tokens and the design element library (StatusBadge, KPI tile, data table, call row/timeline, transcript, cost breakdown, outcome card, compliance banner) and wire a light/dark smoke test (design-guidelines §2, §10).
- [ ] P0.4 Finish auth storage: OTP table with hashed codes, lib/mail templates, invite tokens stored as SHA-256.

## Phase 1 — M0: First real call (ACC, BLD, CAT, TEL, CALL, COMP basics, BIL basics)

### ACC
- [ ] ACC-001 Email + password signup, verification, login, logout, password reset
- [ ] ACC-002 First-login workspace creation (name, country=IN, timezone, GSTIN optional, primary use case)
- [ ] ACC-003 Membership with roles; tenant scoping on every query
- [ ] ACC-004 Email invitations with 7-day expiring tokens, resend, revoke, accept at `/invite/[token]`
- [ ] ACC-005 Member removal rules (OWNER removes any, ADMIN removes non-owners)
- [ ] ACC-007 Workspace settings: display name, timezone (IST default), calling-window defaults, legal entity name used in the call disclosure
- [ ] ACC-008 Audit log of security-relevant actions (invites, role changes, trunk edits, declarations, exports, deletes)

### BLD
- [ ] BLD-001 Create agent from a template (see TPL) or blank
- [ ] BLD-002 Prompt editor with voice-writing guidance (short sentences, no markdown, numbers spoken out, interruption handling)
- [ ] BLD-003 First message editor with TTS audio preview
- [ ] BLD-004 Voice, language and intelligence-tier pickers from the catalog
- [ ] BLD-005 Immutable published versions; drafts separate; calls pin the version used
- [ ] BLD-006 Guardrails: max turn words, banned phrases, must-say disclosure, escalation triggers, transfer rules
- [ ] BLD-007 Tool attachment (knowledge lookup, webhook tools, transfer, hang-up, schedule) with per-tool limits
- [ ] BLD-008 Fill-in-the-blank workflow fields rendered into the prompt at call time from call data (order id, amount, due date)
- [ ] BLD-009 Browser test call (mic in browser, same pipeline as phone, billed, rate limited)
- [ ] BLD-010 Phone test call to the operator's own mobile with a test banner
- [ ] BLD-011 Publish checklist (disclosure present, voice preview heard, number attached, compliance profile linked, test call passed)
- [ ] BLD-012 Version diff and rollback
- [ ] BLD-013 Assign agent to one or more numbers; assignment updates dispatch rules
- [ ] BLD-014 Prompt length and max-output-token caps with live ₹/min estimate
- [ ] BLD-015 A/B two versions in a campaign (50/50)
- [ ] BLD-016 Visual conversation-flow builder (not now)
- [ ] BLD-017 Agent marketplace / clone into workspace (not now)

### TPL
- [ ] TPL-001 COD order confirmation (D2C)
- [ ] TPL-002 NDR rescue (failed delivery)
- [ ] TPL-003 EMI / payment reminder (lending)
- [ ] TPL-004 Appointment no-show recovery (clinic, salon, lab)
- [ ] TPL-005 Inbound receptionist (hours, directions, booking)
- [ ] TPL-006 Lead qualification (real estate, EdTech)
- [ ] TPL-007 Feedback / NPS on delivery
- [ ] TPL-008 Renewal / warranty reminder
- [ ] TPL-009 KYC / document reminder (compliance review first)

### CAT
- [ ] CAT-001 Voice catalog: name, gender, language, provider, provider voice id, preview audio, cost rate, status
- [ ] CAT-002 Pre-generated preview audio as static files (no TTS key in web)
- [ ] CAT-003 Language catalog with STT/TTS configuration; Hinglish as a first-class option
- [ ] CAT-004 Intelligence tiers (Fast / Balanced / Smart) mapped to provider/model with rates
- [ ] CAT-005 Retire, never delete: retired items stay resolvable for old versions, unusable for new
- [ ] CAT-006 Provider health visible to admins, hidden from customers
- [ ] CAT-007 Custom voice (clone) (not now)

### TEL
- [ ] TEL-001 Bring your own SIP trunk (inbound and outbound details, credentials or IP allowlist), credentials encrypted with AES-256-GCM
- [ ] TEL-002 Copyable block of the values the customer enters at their provider (SIP host, port, allowed IPs)
- [ ] TEL-003 Number management: add, attach to trunk, assign to agent, status (provisioning/active/error)
- [ ] TEL-004 Trunk validation: test inbound and test outbound with clear pass/fail reasons
- [ ] TEL-005 Number-series awareness (normal, 140, 1600, 1601) and blocking of mismatched use
- [ ] TEL-006 Platform-provided numbers with a rental line item
- [ ] TEL-007 Caller-ID control: outbound may only present numbers the workspace owns
- [ ] TEL-008 Destination rules: country allowlist, premium/IVR ranges blocked, per-org outbound rate limit
- [ ] TEL-009 Inbound allowlist on the trunk (IP plus optional digest auth)
- [ ] TEL-010 SIP diagnostics: last 50 attempts with SIP response codes and reasons
- [ ] TEL-011 Failover trunk on SIP 5xx/408

### CALL
- [ ] CALL-001 Inbound: number → agent resolution → runtime session → saved transcript, summary, outcome
- [ ] CALL-002 Outbound one-to-one with server-side eligibility re-check immediately before dialing
- [ ] CALL-003 State machine: queued → ringing → answered → in_progress → completed/failed/no_answer/busy/rejected, with end_reason
- [ ] CALL-004 Barge-in so the agent never talks over the caller
- [ ] CALL-005 Silence handling: re-prompt twice, then hang up
- [ ] CALL-006 Max-duration enforcement with a spoken warning before hang-up
- [ ] CALL-007 Warm transfer to a human (with context summary read out) and cold transfer
- [ ] CALL-008 Voicemail detection on outbound, quick hang-up with a `vm` outcome
- [ ] CALL-009 DTMF for IVR-keypad callers and press-1 confirmations
- [ ] CALL-010 Per-agent recording toggle with consent notice; private object storage, signed expiring URLs
- [ ] CALL-011 Transcript viewer with speaker labels, timestamps, find-in-transcript, jump-to-audio
- [ ] CALL-012 Post-call summary and structured outcome extraction (spine of the outcome ledger)
- [ ] CALL-013 Reconcile job closes stuck `in_progress` calls from LiveKit room state and bills them
- [ ] CALL-014 Human notes and manual disposition override with audit trail
- [ ] CALL-015 Redial with a different agent or voice from the call detail page

### CMP
- [ ] CMP-001 CSV/list campaign with column mapping to workflow blanks
- [ ] CMP-002 Concurrency limit, calling window, retry policy with backoff on busy/no-answer
- [ ] CMP-003 Campaign budget cap in ₹ so a campaign cannot exceed the wallet
- [ ] CMP-004 Pause/resume/cancel with live progress (dialed, answered, outcomes)
- [ ] CMP-005 Human approval step before a campaign starts
- [ ] CMP-006 DND/consent scrub at import and again at dial time
- [ ] CMP-007 Scheduled start and weekly recurrence
- [ ] CMP-008 Retry-only-contacted vs retry-everything modes
- [ ] CMP-009 A/B script testing within a campaign
- [ ] CMP-010 Triggered campaigns (order placed → confirm call within 10 minutes)

### COMP
- [ ] COMP-001 Call-type classifier on every agent: PROMOTIONAL, SERVICE, TRANSACTIONAL, COLLECTION, INBOUND, with consequences shown
- [ ] COMP-002 DND / preference scrub before dialing; full block stops promotional only
- [ ] COMP-003 Consent store: text, timestamp, channel, proof reference, expiry; inferred-consent windows
- [ ] COMP-004 AI disclosure and optional recording notice in the first message, built from ACC-007
- [ ] COMP-005 Quiet-hours gate: collections and BFSI 08:00–19:00 by default, per-contact override (no morning calls)
- [ ] COMP-006 Frequency caps: per-contact daily and weekly attempt limits enforced in the dialer
- [ ] COMP-007 A2P / auto-dialer declaration tracker: provider, number ranges, filing reference, effective date
- [ ] COMP-008 Complaint intake and suspension register with automatic campaign stop
- [ ] COMP-009 Recording retention policy, auto-delete job, legal hold
- [ ] COMP-010 BFSI compliance profile: lender name, recording disclosure, no third-party dues talk, human escalation on distress
- [ ] COMP-011 Consent-proof export (call log + consent record + disclosure text) as PDF/CSV for audits
- [ ] COMP-012 DPDP data-subject requests: export, correct, delete calls/transcripts/recordings within SLA
- [ ] COMP-013 Number-series readiness check across trunks and numbers with a fix-it report
- [ ] COMP-014 Payload preview: exactly what the AI will say before any call, for compliance approval
- [ ] COMP-015 In-workspace do-not-contact registry, honouring mid-call opt-outs across campaigns

### KNO
- [ ] KNO-001 FAQ / text knowledge with search, draft/publish, per-agent attachment
- [ ] KNO-002 Webhook tools: the model posts JSON to a customer URL and uses the response
- [ ] KNO-003 Tool limits: max tools per agent, max calls per turn, timeouts, failure fallbacks
- [ ] KNO-004 Order-status / appointment lookup by phone or order id via webhook
- [ ] KNO-005 Document ingestion (PDF, catalog, SOP) with chunking and citations
- [ ] KNO-006 Website crawl to seed knowledge
- [ ] KNO-007 Stale-answer flag when the source is older than N days

### CRM
- [ ] CRM-001 Contact: name, phone (E.164), language, timezone, consent status, DND status, custom fields
- [ ] CRM-002 CSV import with column mapping, dedupe on phone, validation report, error download
- [ ] CRM-003 Lists and segments for campaigns and reports
- [ ] CRM-004 Consent capture with proof and expiry; bulk consent import
- [ ] CRM-005 DNC set automatically by in-call opt-out, plus manual override with audit
- [ ] CRM-006 Contact timeline: calls, outcomes, notes, WhatsApp/SMS sent
- [ ] CRM-007 Contact dedupe and merge across sources
- [ ] CRM-008 Workspace-wide suppression list

### INT
- [ ] INT-001 Signed outbound webhooks (HMAC) for call.started, call.completed, outcome.created, campaign.finished
- [ ] INT-002 Delivery log with retries, manual redelivery, response bodies
- [ ] INT-003 Shopify: COD order feed in, confirmation status written back
- [ ] INT-004 Shiprocket / ClickPost / CDEK: NDR events in, redelivery actions out
- [ ] INT-005 Google Sheets as light CRM (read list, write outcomes)
- [ ] INT-006 Zoho CRM / LeadSquared: contact and outcome sync, call activity logging
- [ ] INT-007 HubSpot (P2)
- [ ] INT-008 Freshdesk / Zendesk ticket from a call (P2)
- [ ] INT-009 Razorpay payment link during a collections call, status read back (P3 compliance review)
- [ ] INT-010 Generic REST connector with field-mapping UI

### MSG
- [ ] MSG-001 WhatsApp template message when a call is not answered, optional per workflow
- [ ] MSG-002 WhatsApp Business API opt-in tracking and template approval status
- [ ] MSG-003 SMS via the customer's DLT-registered sender
- [ ] MSG-004 Inbound WhatsApp replies into the contact timeline

### BIL
- [ ] BIL-001 Per-call metering: STT seconds, LLM in/out tokens, TTS characters, duration, infra minutes, providers used
- [ ] BIL-002 Itemized cost per call (cost_stt / cost_llm / cost_tts / cost_infra) from catalog rates
- [ ] BIL-003 Prepaid wallet: balance, top-up, transactional debit, negative-balance block
- [ ] BIL-004 Pre-call balance check and in-call max duration derived from balance; concurrency cap
- [ ] BIL-005 Rate cards with effective dates (per-minute, per-outcome, credits): price changes never rewrite history
- [ ] BIL-006 Outcome pricing: platform fee plus ₹ per confirmed order / recovered delivery / booked appointment / PTP, with a per-minute cap
- [ ] BIL-007 Razorpay top-up (order → checkout → webhook → idempotent credit), UPI-first
- [ ] BIL-008 GST invoices with the workspace GSTIN, monthly statement, export
- [ ] BIL-009 Low-balance alerts (email and dashboard) with campaign auto-pause
- [ ] BIL-010 Credit packages (e.g. ₹999 / ₹4,999 with included minutes) and expiry rules
- [ ] BIL-011 Admin margin dashboard: price charged vs cost per call
- [ ] BIL-012 Manual wallet adjustment with reason and audit entry
- [ ] BIL-013 Free trial minutes (e.g. 50) with abuse controls, then forced top-up
- [ ] BIL-014 Postpaid invoicing for enterprise (P2)
- [ ] BIL-015 Admin cost simulator: change voice/tier and see ₹/min and margin

### OUT
- [ ] OUT-001 One outcome per call from its template taxonomy, or `unclassified` with a review flag
- [ ] OUT-002 Outcome write-back to integrations with retry and delivery log
- [ ] OUT-003 Dashboard: dialed, answered, pickup %, outcome mix, cost, revenue, margin by day
- [ ] OUT-004 Campaign report with ₹ per outcome against a customer-entered human-calling baseline
- [ ] OUT-005 Review queue for low-confidence extractions and flagged calls (QA workflow)
- [ ] OUT-006 Weekly customer email digest (outcomes, spend, estimated savings)
- [ ] OUT-007 Automated transcript QA: disclosure said, script adherence, forbidden phrases, politeness
- [ ] OUT-008 p50/p95 turn-latency dashboard per provider, including drop-offs

### SEC
- [ ] SEC-001 Tenant scoping on every query plus an automated cross-tenant read test
- [ ] SEC-002 SIP credentials encrypted; provider keys only in agent env; no key leaves the server
- [ ] SEC-003 Webhook signature verification (LiveKit, Razorpay, customer tools) and idempotency
- [ ] SEC-004 Short-lived, single-use, call-scoped tokens between web and agent
- [ ] SEC-005 Per-org concurrency cap, daily spend cap, per-number QPS limit, auto-suspend on fraud patterns
- [ ] SEC-006 Trial-abuse detection (same GSTIN/phone/IP/device) and toll-fraud patterns (many destinations, rapid hangups)
- [ ] SEC-007 Rate limiting on auth, API and webhook endpoints
- [ ] SEC-008 PII minimisation in logs: mask phone numbers, never log raw audio or transcripts by default
- [ ] SEC-009 India data residency (Mumbai) for media and database, stated on the site
- [ ] SEC-010 Dependency and image scanning in CI, SBOM
- [ ] SEC-011 Third-party security review / pen test

### ADM
- [ ] ADM-001 Org list with status, plan, balance, concurrency, suspension controls
- [ ] ADM-002 Catalog management: add, hide, retire voices, tiers, languages; upload previews
- [ ] ADM-003 Rate card management with effective dates and impact preview
- [ ] ADM-004 Cost and margin dashboards per org, per call, per provider, per day
- [ ] ADM-005 Provider health board with manual failover switch
- [ ] ADM-006 Cross-org declarations register (COMP-007) and number-series compliance view
- [ ] ADM-007 Support tools: read-only impersonation, resend webhooks, replay jobs, force-close stuck calls
- [ ] ADM-008 Fraud and abuse queue with suspend/refund actions

### ACC (remaining)
- [ ] ACC-006 Workspace switcher for multi-workspace users
- [ ] ACC-009 Account and workspace deletion with 30-day grace plus data export
- [ ] ACC-010 SSO (SAML/OIDC) and SCIM (not now)

### Cross-cutting requirements
- [ ] X-1 Multi-tenant isolation: workspace_id on every row and query; contract test per route
- [ ] X-2 Money safety: Idempotent billing, wallet writes in DB transactions, effective-dated rate cards
- [ ] X-3 Compliance by construction: Every agent has a call type; every outbound dial passes one eligibility function
- [ ] X-4 Observability: call_id on every log line, per-call timeline, p95 latency per provider
- [ ] X-5 Failure isolation: Dashboard, call-config API and media fail independently
- [ ] X-6 India defaults: IST, ₹, E.164 +91, UPI via Razorpay, GST invoice
- [ ] X-7 UI language: Dashboard in English and Hindi
- [ ] X-8 Data lifecycle: Retention per data type, deletion jobs, export

### Build sequence
- [ ] M0: First real call — ACC-001..003, ACC-007, BLD-001..005, BLD-009, BLD-011, CAT-001..005, TEL-001..005, CALL-001,003,004,006,011,013, COMP-001,004, BIL-001..004
- [ ] M1: First paying workflow — TPL-001, TPL-005, CMP-001..006, COMP-002,003,005,006,007,013,014,015, CRM-001..006, INT-001,002,005, OUT-001..004, BIL-005..009, SEC-001..006
- [ ] M2: Sell it — TPL-002,003,004, CALL-002,007,008,012, COMP-008..012, INT-003,004,006, MSG-001, BIL-010,013, OUT-005..007, ADM-001..008, ACC-004,005,008
- [ ] M3: Defend the margin — Generalise BIL-006 outcome pricing, BLD-015, CMP-007..010, MSG-002..004, OUT-008, SEC-007..011; ENT only against a live deal

### Not now
- [ ] Visual flow builder (BLD-016)
- [ ] Agent marketplace (BLD-017)
- [ ] Voice cloning (CAT-007)
- [ ] Large-scale cold promotional blasts
- [ ] Acting as a recovery agency (we sell a tool to the lender)
- [ ] Mobile app
- [ ] Public API before P2 (API area) — ACC-010 (SSO/SCIM), TPL-009 (compliance review first), INT-009 (compliance review), BIL-014 (P2)
