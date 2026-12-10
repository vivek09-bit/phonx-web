# AI Calling Agent Platform — MVP Pages

## Goal

Let a business create an AI voice agent, test it, connect a phone number, handle calls, and review the results.

## Pages to build

### 1. Marketing and account access

- `/` — Product overview, use cases, sample call, pricing summary, and sign-up CTA
- `/login` — Sign in
- `/signup` — Create account

Keep other marketing pages out of the MVP. Add them when launch and sales need dedicated content.

### 2. First-run setup

- `/onboarding` — Create workspace and collect business name, timezone, and primary use case

Finish onboarding by taking the user directly into agent creation.

### 3. Dashboard

- `/app` — At-a-glance call activity, agent status, minutes used, recent calls, and setup actions

Prioritize next steps when the workspace has no agent or phone number. Do not show empty charts.

### 4. Agents

- `/app/agents` — List agents and show status, phone number, and recent call count
- `/app/agents/new` — Create an agent with name, purpose, instructions, voice, language, and business knowledge
- `/app/agents/[id]` — Edit instructions and voice, configure greeting and call behavior, assign a number, test, and publish

For MVP, keep agent setup on one page with clear sections rather than building a multi-step flow editor.

### 5. Phone numbers

- `/app/phone-numbers` — Buy or connect a number and assign it to an agent

Include only the provider-supported options required to make inbound calls work. Show number status and assignment clearly.

### 6. Calls

- `/app/calls` — Searchable call history with date, agent, caller, duration, and outcome
- `/app/calls/[id]` — Transcript, summary, call status, duration, recording when enabled, and failure details when applicable

Make recording availability and retention clear. Include consent and opt-out handling in the call experience, not just in settings.

### 7. Contacts

- `/app/contacts` — Contact list, add contact, CSV import, consent status, and do-not-call status
- `/app/contacts/[id]` — Contact details and call history

Build only the contact fields needed for one-to-one outbound calls and basic follow-up.

### 8. Outbound calls

- `/app/calls/new` — Choose an agent, select or enter a contact, confirm calling eligibility, and place one call

Do not build bulk campaigns or autodialing into the MVP. Check consent, do-not-call status, and allowed calling hours before placing a call.

### 9. Knowledge

- `/app/knowledge` — Add and manage FAQs or text-based business information used by the agent

Start with simple text and FAQ entry. Add document ingestion and website crawling only when needed.

### 10. Workspace settings

- `/app/settings` — Workspace details, timezone, team access for the owner, and basic account preferences

Keep team management to owner-only access initially unless multiple user roles are required for launch.

### 11. Billing and usage

- `/app/billing` — Plan, minutes/call usage, invoices or payment management, and usage limits

If billing is handled manually during validation, replace this with a simple usage page and add self-serve billing when customers need it.

## MVP navigation

```text
Dashboard
Agents
Phone numbers
Calls
Contacts
Knowledge
Billing
Settings
```

Keep **New call** as a prominent action on the Calls page and dashboard rather than a permanent navigation section.

## Core user journey

```text
Sign up
  → Create workspace
  → Create agent
  → Add instructions and business knowledge
  → Test agent
  → Connect phone number
  → Publish
  → Handle inbound call or place one outbound call
  → Review transcript and outcome
```

## Explicitly out of MVP

- Public blog and resource center
- Separate industry solution pages
- Campaign builder and bulk autodialing
- Advanced analytics dashboards
- Agent marketplace
- Visual conversation-flow builder
- Multiple agent collaboration
- Voice cloning
- Advanced team roles and SSO
- API developer portal and SDKs
- Broad integration marketplace
- Internal admin console as a customer-facing page
- Mobile app

Add these only after the core journey is working and customer feedback shows a need.

---

## Technical architecture and flow

### MVP system

```text
Next.js web app
  → App API
  → PostgreSQL

Telephony provider
  → Signed webhooks → App API
  ↔ Audio stream ↔ Voice runtime
                         ↔ Speech-to-text
                         ↔ Language model
                         ↔ Text-to-speech

Call completion → Queue → Worker → Transcript, summary, usage, storage
```

The Next.js app handles the dashboard, authentication, settings, and normal database requests. Run the live audio voice runtime as a separate service. Do not send a continuous phone-audio stream through a normal serverless page/API route.

### 1. Account and workspace

1. User signs up.
2. Backend creates the user and workspace.
3. User becomes the workspace owner.
4. Every customer record contains `workspace_id`.
5. Every API request checks workspace membership server-side.

Never trust a workspace ID received from the browser without checking that the user belongs to it.

### 2. Agent creation and publishing

1. The user submits agent name, purpose, instructions, voice, language, and FAQs.
2. The App API validates and stores a draft in PostgreSQL.
3. Publishing creates an immutable `agent_version`.
4. New calls use the active published version.
5. Existing calls continue using the version they started with.

This prevents editing an agent while a real call is using it from changing the call unexpectedly.

### 3. Phone number connection

1. The backend buys or connects a number through one telephony provider.
2. The backend stores the provider number ID and maps it to the workspace and agent.
3. The provider is configured to call your webhook when someone calls the number.
4. The provider is also configured to open a bidirectional audio stream to the voice runtime.
5. The UI displays provisioning, active, or error status.

Provider API keys stay on the server and never go to the browser.

### 4. Inbound call flow

```text
Caller
  → Telephony provider
  → Signed webhook
  → App API resolves number and agent
  → Voice runtime receives audio
  → Speech-to-text
  → Language model
  → Text-to-speech
  → Telephony provider
  → Caller
```

Detailed flow:

1. A caller dials the business number.
2. The provider sends a signed webhook containing the provider call ID and dialed number.
3. The App API verifies the signature, finds the workspace and published agent version, and creates a `call` record.
4. The App API returns provider instructions to connect the call to the voice runtime.
5. The voice runtime receives caller audio.
6. Speech-to-text converts the caller's speech to text.
7. The runtime sends the recent conversation, agent instructions, and relevant FAQs to the language model.
8. The model returns the next response. For MVP, use no external tools initially; later add server-side tools such as calendar availability.
9. Text-to-speech converts the response to audio.
10. Audio streams back to the caller.
11. Repeat until hangup, timeout, transfer, or a configured end condition.
12. Provider completion events update the call status.
13. A worker creates the final summary and usage record.

The runtime must support interruption: when the caller starts speaking, stop the agent's current audio instead of talking over them.

### 5. Test call flow

1. User clicks `Test agent` in the agent editor.
2. Browser asks for microphone permission after the click.
3. App API creates a short-lived test session.
4. Browser sends audio to the voice runtime.
5. Runtime uses the same speech/model/speech pipeline as a phone call.
6. Returned audio plays in the browser.
7. The transcript is stored as a test call or kept separate from production calls.

The browser receives only a short-lived session token. It never receives telephony or model provider secrets.

### 6. Outbound one-to-one call

1. User chooses an agent and contact.
2. Backend checks consent, do-not-call status, timezone, allowed calling hours, and workspace limits.
3. Backend creates a pending call record.
4. Backend asks the telephony provider to place the call.
5. Provider webhooks update queued, ringing, answered, ended, or failed states.
6. When answered, the call enters the same voice runtime used for inbound calls.

Do not build bulk autodialing for MVP. Enforce eligibility again immediately before dialing, on the server.

### 7. Call data and processing

Store in PostgreSQL:

- Call status and timestamps
- Provider call ID
- Workspace and agent version
- Caller/contact reference
- Duration and outcome
- Transcript segments
- Summary and extracted outcome
- Usage totals

Store recordings in private object storage only when enabled and legally permitted. Use expiring signed URLs for playback. Do not put recordings or provider credentials in public storage.

Use a queue and worker for summaries, transcript processing, usage updates, and retryable jobs. Webhook handlers should respond quickly.

Make webhook handling idempotent using the provider event ID. Providers retry webhooks, so processing the same event twice must not create duplicate calls or charges.

### 8. Minimum backend services

- Next.js web app and authenticated App API
- PostgreSQL
- One telephony provider
- Separate real-time voice runtime
- Speech-to-text service
- Language model service
- Text-to-speech service
- Queue and background worker
- Private object storage for recordings

Start with one provider and one voice pipeline. Add provider adapters only when reliability, pricing, or customer demand requires them.

### 9. Core database tables

- `users`
- `workspaces`
- `workspace_members`
- `agents`
- `agent_versions`
- `knowledge_entries`
- `phone_numbers`
- `contacts`
- `calls`
- `transcript_segments`
- `recordings`
- `usage_events`

Every tenant-owned query must include the authorized `workspace_id`.

### 10. Security and reliability requirements

- Verify telephony webhook signatures.
- Keep all provider credentials in server-side environment secrets.
- Use short-lived browser session tokens.
- Apply timeouts and bounded retries.
- Do not blindly retry an unknown call-start result.
- Log internal call ID, provider call ID, agent version, and request ID.
- Redact phone numbers and transcript content from ordinary logs where possible.
- Apply workspace rate and spend limits.
- Define recording consent, opt-out, retention, and deletion behavior before production.
- Never log raw audio by default.

### 11. Build order

1. Workspace authentication and tenant-scoped database access.
2. Agent CRUD and immutable published versions.
3. One provider integration and signed webhook handling.
4. Voice runtime and browser test call.
5. One complete inbound phone call.
6. Persist transcripts and display call details.
7. Add outbound one-to-one calls with eligibility checks.
8. Add summaries, usage tracking, billing, and operational alerts.
