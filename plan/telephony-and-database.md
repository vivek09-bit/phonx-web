# Telephony and database plan — multi-tenant

Two questions answered here: **how the schema stays tenant-safe**, and **how a customer
puts a number on the platform using their own SIP provider**.

Reads with `plan.md` (Appendix A) and `plan/multi-tenant-system.md`.

> **Naming.** One tenant, three names. The database column is `org_id`, the Prisma model is
> `Org`, the UI says *workspace*. `plan.md` uses org; `multi-tenant-system.md` uses workspace.
> They are the same row. Pick `org` for anything physical (tables, columns, indexes) and
> `workspace` only for user-facing copy.

---

# Part A — Database modules

## A1. The one rule

Every tenant-owned row carries `org_id TEXT NOT NULL REFERENCES orgs(id)`, and **no query
reaches a tenant table without it**. Not "check the org after loading" — filter by it.

```ts
// correct: the org comes from the session, not the request body
db.call.findFirst({ where: { id: callId, orgId: ctx.orgId } })

// wrong: leaks existence, timing and possibly the row
const call = await db.call.findUnique({ where: { id: callId } });
if (call.orgId !== ctx.orgId) throw forbidden();
```

Two stronger layers, both worth having:

1. **Postgres RLS**, applied to every tenant table with a policy on `current_setting('app.org_id')`.
   The web app sets it per transaction (`SET LOCAL app.org_id = ...`). This catches the query
   someone writes at 2am in a worker. Caveat: it only works with session-scoped settings, so
   bypass PgBouncer transaction mode for these calls or use `SET LOCAL` inside an explicit tx.
2. **A repository layer** (`packages/db/repos/*`) that is the only place `db.<tenantTable>` is
   imported. Lint rule: raw `prisma.*` outside `repos/` fails CI.

## A2. Modules

Nine modules. Each owns its tables; modules talk through ids, never through each other's tables.

| # | Module | Owns | Tenancy |
|---|---|---|---|
| 1 | **identity** | `users`, `sessions`, `otp_codes`, `invitations` | global (user) + `org_id` on invitations |
| 2 | **tenancy** | `orgs`, `org_members`, `org_settings` | root |
| 3 | **telephony** | `sip_providers`, `sip_trunks`, `phone_numbers`, `number_routes`, `trunk_health` | `org_id` |
| 4 | **catalog** | `catalog_voices`, `catalog_languages`, `catalog_llm_tiers`, `rate_cards` | global (platform) |
| 5 | **agents** | `agents`, `agent_versions`, `agent_tools` | `org_id` |
| 6 | **calls** | `calls`, `call_transcripts`, `call_usage`, `call_events` | `org_id` |
| 7 | **outreach** | `contacts`, `contact_lists`, `campaigns`, `campaign_contacts` | `org_id` |
| 8 | **money** | `wallets`, `wallet_transactions`, `payments`, `invoices` | `org_id` |
| 9 | **ops** | `webhook_endpoints`, `deliveries`, `audit_log`, `provider_status`, `dlq` | `org_id` where customer-facing |

### A2.1 Why this split

- **catalog is global on purpose.** Prices and voices are yours, not the tenant's. A tenant only
  ever reads them; if you add per-tenant custom pricing later, add `org_rate_overrides` rather
  than putting `org_id` on `rate_cards` and nulling it for the default case.
- **calls is the only high-volume module.** Everything else is tens of rows per tenant.
- **money is append-only.** `wallet_transactions` is never updated or deleted; balance is derived
  and cached on `wallets.balance` under a row lock.
- **ops is where tenant-scoped logs live**, so a support engineer can answer "what happened to
  org X" without reading another tenant's rows.

## A3. Core telephony schema

```prisma
model Org {
  id             String   @id @default(cuid())
  name           String
  slug           String   @unique
  timezone       String   @default("Asia/Kolkata")
  status         OrgStatus @default(ACTIVE)
  concurrencyCap Int      @default(5)
  dailySpendCap  Decimal  @db.Decimal(12, 2)
  createdAt      DateTime @default(now())

  trunks   SipTrunk[]
  numbers  PhoneNumber[]
  @@index([status])
}

enum TrunkDirection { INBOUND, OUTBOUND, BOTH }
enum TrunkAuth { IP_ALLOWLIST, REGISTRATION, NONE }
enum TrunkStatus { DRAFT, VERIFYING, LIVE, DEGRADED, FAILED, DISABLED }

model SipTrunk {
  id           String   @id @default(cuid())
  orgId        String
  label        String                      // "Exotel Mumbai - main"
  providerId   String                     // catalog row: exotel, twilio, plivo, telnyx, custom
  direction    TrunkDirection @default(BOTH)
  authType     TrunkAuth
  host         String                     // customer's SIP signalling host
  port         Int      @default(5060)
  transport    String   @default("udp")   // udp | tcp | tls
  username     String?
  secretCipher Bytes?                     // AES-256-GCM, never returned by the API
  cipherKeyId  String?                    // which ENCRYPTION_MASTER_KEY version sealed it
  allowedIps   String[]                   // for IP_ALLOWLIST
  outboundNumber String?                  // default CLI when the provider demands one
  status       TrunkStatus @default(DRAFT)
  lastVerifiedAt DateTime?
  lastError     String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  org     Org           @relation(fields: [orgId], references: [id], onDelete: Cascade)
  numbers PhoneNumber[]

  @@index([orgId, status])
  @@unique([orgId, host, username])
}

enum NumberStatus { PROVISIONING, ACTIVE, SUSPENDED, RELEASED, PORTING }
enum NumberSource { BYO, PLATFORM, FORWARDED }

model PhoneNumber {
  id            String   @id @default(cuid())
  orgId         String
  e164          String                      // +919876543210, canonical form
  country       String   @default("IN")
  numberType    String                      // mobile | landline | tollfree | 140 | 1600
  source        NumberSource
  status        NumberStatus @default(PROVISIONING)
  trunkId       String?                     // null until routed
  agentId       String?                     // the agent that answers
  inboundEnabled  Boolean @default(true)
  outboundEnabled Boolean @default(false)
  callerIdPolicy  String  @default("own_only")
  verifiedAt    DateTime?
  createdAt     DateTime @default(now())

  @@unique([e164])                          // one number, one tenant, globally
  @@index([orgId, status])
  @@index([agentId])
}
```

Three constraints do most of the work:

- `PhoneNumber.@@unique([e164])` — a number can never belong to two orgs. Enforced by the
  database, not by a check-then-insert that races.
- `SipTrunk.@@unique([orgId, host, username])` — stops duplicate trunks from double-submits.
- `onDelete: Cascade` from `Org` — deleting a workspace takes its trunks and numbers with it,
  and `calls` stays if you need the billing record (see A5).

## A4. Indexes that matter

| Table | Index | Why |
|---|---|---|
| `calls` | `(org_id, created_at DESC)` | every list view |
| `calls` | `(status, started_at)` | reconciliation sweep |
| `calls` | `(org_id, agent_id, created_at)` | per-agent stats |
| `phone_numbers` | `(org_id, status)` | number list, active-only needs |
| `phone_numbers` | `(e164)` unique | inbound lookup on INVITE, must be fast |
| `sip_trunks` | `(org_id, status)` | routing candidate set |
| `campaign_contacts` | `(campaign_id, status, next_attempt_at)` | dialer polling |
| `wallet_transactions` | `(wallet_id, created_at DESC)` | ledger view |
| `audit_log` | `(org_id, created_at DESC)` | compliance export |

Past roughly 10M call rows, partition `calls` and `call_events` by month (`PARTITION BY RANGE
(created_at)`). Nothing else needs it. Do this before the first migration is expensive to change,
so add it at ~1M rows, not later.

## A5. Deletion and retention

- **Never hard-delete money.** `wallet_transactions`, `payments`, `invoices` are kept for 8 years
  (Companies Act). `Org` deletion soft-deletes (`deletedAt`) and anonymises PII.
- **Calls**: recording kept 6 months minimum (RBI recovery conduct), then purged; transcript
  retained per the tenant's setting (default 90 days). A nightly job deletes in batches of 1000.
- **Numbers**: released to `RELEASED`, row kept forever so the audit trail shows who had it when.

## A6. Build order

1. `orgs`, `org_members`, `users` — and RLS on every table created after this point.
2. `sip_providers` (seed: exotel, plivo, twilio, telnyx, generic) + `sip_trunks`.
3. `phone_numbers` + `number_routes`.
4. `agents` / `agent_versions`.
5. `calls` + `call_usage` (+ partitioning).
6. `wallets` + `wallet_transactions`.

Everything in Part B depends on step 2 and 3 existing.

---

# Part B — Adding a calling number with the customer's SIP provider

## B1. What the customer is actually configuring

Four separate things that people conflate. Keeping them separate is what makes this trainable
by a support engineer:

| Concept | Who owns it | Example |
|---|---|---|
| **Provider** | customer's contract | Exotel, Plivo, Twilio, Telnyx, a local ITSP |
| **Trunk** | the SIP link we establish with that provider | `sip.exotel.com:5060`, IP-auth or credentials |
| **Number** | the DID the provider gave them | `+91 80 4718 1234` |
| **Route** | number → trunk → agent | inbound INVITE for that DID answers with agent X |

A customer can have one trunk and ten numbers, or three trunks per direction. Do not force 1:1.

## B2. Three onboarding paths

| Path | Who brings the number | Typical customer | Effort |
| **A. BYO trunk** | customer | knows SIP, has an ITSP | connect host + auth, map their DIDs |
| **B. Platform number** | we buy and allocate | D2C brand with no telecom clue | pick from a list, done |
| **C. Forwarded number** | customer, forwarding to us | wants to keep the public-facing number | conditional forward at their provider |

Ship **A** first (it is the only one that needs no carrier relationship), then **C**, then **B**.
A and C both make the customer's existing number work; B is a procurement problem, not a
software one.

---

## B3. Path A — connect your SIP trunk

### B3.1 Flow

```
Wizard step 1: provider
  picks provider from the list (or "Other" -> generic fields)
  we show that provider's documented requirements inline (auth style, codecs, IP ranges)

Wizard step 2: credentials
  auth = IP_ALLOWLIST  -> ask for their signalling IPs; we show them OUR IPs to allowlist
  auth = REGISTRATION  -> ask for username + secret (write-only field)
  host, port, transport, optional outbound CLI
  -> POST /api/telephony/trunks  { status: DRAFT }

Wizard step 3: verify  (this is the step that makes it real)
  a. we send SIP OPTIONS for REGISTRATION, or expect an inbound probe for IP auth
  b. customer dials their DID from a mobile, we accept the INVITE and play a test prompt
  c. we place one outbound call to a number the customer enters
  all three pass -> status LIVE ; any fail -> status FAILED with the raw SIP response

Wizard step 4: map numbers
  customer adds DIDs; we verify "is this DID actually pointed at us?" by asking them to call it
  -> POST /api/telephony/numbers  { e164, trunkId }

Wizard step 5: attach agent
  number -> agent ; inboundEnabled = true
  -> dispatch rule created at the media layer
```

### B3.2 What we ask the customer to configure on their side

Every provider differs, so the UI must show the values to copy, not prose:

```
Our SIP signalling host : sip.callflow.in
Our port                : 5060 (UDP) / 5061 (TLS)
Our media IP range      : 13.x.x.0/24  (whitelist this on your provider's inbound allowlist)
Auth                    : IP allowlist  or  digest username/password
Codecs                  : PCMU, PCMA, opus
```

Store the answers on `sip_providers.setup_hint` so a new provider is a data change, not a deploy.

### B3.3 What happens on our side, per direction

| Step | Inbound | Outbound |
|---|---|---|
| Media-layer trunk | create inbound trunk with allowlist/auth, `numbers` = the DIDs | create outbound trunk with address/credentials |
| Store | `sip_trunks.livekit_trunk_id` | separate row, `direction = OUTBOUND` |
| Route | dispatch rule: DID → room → agent | `CreateSIPParticipant(trunk, to, from=number)` |
| Failure to surface | INVITE rejected: wrong IP, wrong auth, number not on trunk | 403/407: credential or CLI mismatch |

One trunk row per direction is legitimate — keep `direction` on the row rather than forcing a
`BOTH` row, because providers frequently use different credentials for each.

### B3.4 Verification, concretely

| Check | Method | Passes when |
||---|---|---|
| Reachability | SIP OPTIONS (registration auth) or a probe INVITE (IP auth) | any 2xx/401/407 (401 means reachable but needs auth) |
| Inbound | customer dials the DID | we receive an INVITE carrying that DID, and answer |
| Audio | test prompt over 10 seconds | RTP in both directions, no packet loss spike |
| Outbound | one call to a customer-supplied mobile | answered, agent heard |
| CLI rights | outbound with the claimed number as `from` | provider accepts; a 403 here means the number is not theirs |

Record each attempt in `trunk_health` with the raw SIP status line. Support answers
"it says 403" questions from that table instead of screenshots.

---

## B4. Path C — forward an existing number

Zero SIP work for the customer, and it is how most Indian D2C brands start:

1. We issue a platform number.
2. Customer sets a conditional forward at their provider (busy / no answer / unconditional) to it,
   or an IVR branch.
3. They verify by calling their own public number and hearing our test prompt.

Trade-off to state plainly in the UI: **outbound caller ID stays the platform number**, because
the public number lives at their provider. If they need the public number on outbound, they need
Path A.

## B5. Path B — platform-provided numbers

Later. Shape it now so the schema does not change:

- `PhoneNumber.source = PLATFORM`, `trunkId` points at a shared platform trunk.
- Allocation from a pool table (`number_pool`), reserved → assigned → released.
- Billing adds a per-number monthly line; cancellation returns it to the pool after a cooldown
  so a recycled number does not arrive with someone else's call history.

---

## B6. Data model additions

```prisma
model SipProvider {
  id           String  @id @default(cuid())
  slug         String  @unique        // exotel | plivo | twilio | telnyx | generic
  displayName  String
  authModes    String[]               // ["IP_ALLOWLIST", "REGISTRATION"]
  defaultPort  Int     @default(5060)
  transports   String[]               // ["udp", "tls"]
  setupHint    String?                // markdown shown in the wizard
  docsUrl      String?
  status       String  @default("active")
}

model TrunkHealth {
  id        String   @id @default(cuid())
  trunkId   String
  check     String                    // options | inbound | outbound | audio
  ok        Boolean
  sipStatus String?                   // "403 Forbidden"
  latencyMs Int?
  createdAt DateTime @default(now())
  @@index([trunkId, createdAt])
}
```

## B7. API surface

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | `/api/telephony/providers` | any member | Provider catalog + setup hints |
| POST | `/api/telephony/trunks` | ADMIN | Create DRAFT trunk, credentials encrypted |
| PATCH | `/api/telephony/trunks/:id` | ADMIN | Edit, rotate secret |
| POST | `/api/telephony/trunks/:id/verify` | ADMIN | Run the three checks, return per-check result |
| DELETE | `/api/telephony/trunks/:id` | ADMIN | Refuse while numbers are attached |
| POST | `/api/telephony/numbers` | ADMIN | Add a DID, attach to trunk |
| PATCH | `/api/telephony/numbers/:id` | ADMIN | Attach agent, toggle in/outbound |
| POST | `/api/telephony/numbers/:id/verify` | ADMIN | Ask the customer to call it; confirm INVITE seen |
| GET | `/api/telephony/numbers/:id/health` | any member | Last checks, raw SIP status |

Secrets: the create/update request accepts a secret, the response **never** returns it — only
`hasSecret: true` and `cipherKeyId`. Rotation writes a new ciphertext; a decrypt failure after a
key change must fall back to the previous key id, not throw a 500 in the middle of a call.

## B8. Failure matrix

| Symptom | Likely cause | What the UI says |
|---|---|---|
| INVITE never arrives | customer's provider not pointed at our host, or our IP not allowlisted | "No INVITE received. Point your provider at sip.callflow.in and allowlist 13.x.x.0/24." |
| 403 on INVITE | IP mismatch or number not on the trunk | show the SIP status line verbatim |
| 407 loop | wrong username/secret | "Authentication rejected — re-enter credentials" |
| No audio, call connects | our public IP not set in media config, or RTP ports blocked | "Call connected, no media. Check RTP 10000-20000/UDP." |
| Outbound 403 | caller ID not owned by that trunk | "Your provider does not allow this caller ID." |
| One-way audio | NAT / symmetric RTP | check advertised IP before code |
| Works, then dies | provider rotated credentials | health check flips trunk to DEGRADED, badge in the UI |

---

## B9. India specifics

- **Number series decides the legal frame.** 140 = promotional/transactional service calls,
  1600/1601 = transactional. A regular mobile as CLI for bulk outbound will get the trunk
  blocked by the provider, not by us. Warn at trunk creation, not after a suspension.
- **DLT/consent is the customer's**, but we must refuse to store a promotional campaign without a
  `consent_ref`. The check belongs at campaign creation, not at dial time.
- **Caller ID must be one of the org's own numbers** — enforce `callerIdPolicy = own_only` by
  default and only relax it per-trunk with an explicit admin action.

---

## B10. Build order for Part B

| Step | Depends on | Done when |
|---|---|---|
| 1. `sip_providers` seed + wizard step 1–2 | tenancy | a DRAFT trunk row exists with encrypted creds |
| 2. Encryption helper (AES-GCM, key id) | — | round-trip test, decrypt failure falls back |
| 3. Media-layer trunk creation | infra | `livekit_trunk_id` stored for both directions |
| 4. Verify endpoint (options/inbound/outbound) | 3 | a real provider passes and FAILED carries the SIP line |
| 5. Number add + verify | 4 | DID inbound reaches a room |
| 6. Agent attach + dispatch rule | agents | dialling the DID talks to the agent |
| 7. Health checks + badges | 6 | DEGRADED shows before a customer complains |
| 8. Forwarded-number path (C) | 5 | public number rings the agent |

**Definition of done for the whole plan:** a customer with an Exotel account signs up, adds a
trunk, adds two DIDs, attaches an agent, calls the DID and talks, and sees the call in
`/app/calls` attributed to the right organisation.

---

## B11. Open decisions

| # | Question | Default |
|---|---|---|
| 1 | Do we create one LiveKit trunk per direction or one `BOTH`? | per direction |
| 2 | Can a number be attached to a trunk from another org? | impossible by schema |
| 3 | Do we allow a customer's trunk to carry two orgs (agency case)? | no — one org per trunk |
| 4 | Auto-disable a trunk after N failed health checks? | yes, 3 consecutive, notify admin |
| 5 | Recording consent announcement before every inbound call? | yes, configurable per org |
| 6 | Platform numbers: buy from one carrier or two? | one to start, second for failover at scale |
