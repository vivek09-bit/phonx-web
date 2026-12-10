# Multi-tenant system — use cases and flows

How workspaces, members and invitations fit together, and exactly what happens when one
person adds another. Extends `plan/rbac-roles-and-permissions.md` (permission matrix) and
implements the invite half of `plan/features.md` (ACC-4, ACC-5).

---

## 1. The model in one paragraph

> **Naming.** The tenant is `orgs` in the database and `Org` in code; the product calls it a
> *workspace* in copy. Columns are `org_id`/`orgId`, never `workspace_id`. See
> `plan/telephony-and-database.md` §A1.

A **User** is a person who can sign in. A **Workspace** (table `orgs`) is the tenant — the thing
that owns agents, numbers, calls, contacts and money. They are joined by a **Membership** that carries a
role. Nothing is owned by a user directly; every row of customer data hangs off
an `orgId`. An **Invitation** is a pending membership waiting for an email to accept it.

```
User 1 ──< Membership >── 1 Workspace 1 ──< Agent | Number | Call | Contact | Ledger
                                │
                                └──< Invitation (email, role, token, expiry)
```

Three consequences that shape every screen and query:

1. **Membership is the session.** After sign-in the session carries `userId` + `activeOrgId`
   + `role`. Switching workspace swaps `activeOrgId`, never `userId`.
2. **Every query is scoped.** No repository function may accept a workspace id from the client
   body; it comes from the session and is applied as a filter, not a check after the fact.
3. **Invitations are additive.** They only ever create a membership. They never move data,
   never merge workspaces, never change an existing user's role.

---

## 2. Use cases

| # | Who | Scenario | Result |
|---|---|---|---|
| U1 | Founder | Signs up alone | User + Workspace + OWNER membership, in one transaction |
| U2 | Ops lead | Invites three teammates from Settings → Team | Three pending invitations, each emailed a token |
| U3 | Invitee, new to Callflow | Clicks the link, has no account | Signup form prefilled and locked to the invite email, then joined |
| U4 | Invitee, already a user | Clicks the link | Joined instantly; the new workspace appears in the switcher |
| U5 | Agency | Runs five client workspaces under one login | Switcher lists all five; role differs per workspace |
| U6 | Owner leaving | Transfers ownership, then leaves | ADMIN promoted to OWNER, old OWNER becomes MEMBER or removed |
| U7 | Admin | Offboards a contractor | Membership removed, sessions revoked, invitations revoked |
| U8 | Compliance officer | Needs read access to recordings, no dialling rights | COMPLIANCE role: read + export, no publish |

### 2.1 Roles

| Role | Can do | Cannot do |
|---|---|---|
| OWNER | Everything, including billing, deletion, ownership transfer | — (exactly one per workspace) |
| ADMIN | Agents, numbers, contacts, campaigns, invites, exports | Delete workspace, change billing plan, transfer ownership |
| MEMBER | Build and edit agents, make test calls, view calls | Invite, billing, delete, export |
| COMPLIANCE | Read calls, transcripts, recordings, compliance exports | Everything that spends money or dials |

---

## 3. Invitation flow

### 3.1 Sending (U2)

```
Admin fills email + role  ──▶  POST /api/orgs/:id/invitations
                              │
                              ├─ 1. authorize: session member of :id, role in {OWNER, ADMIN}
                              ├─ 2. validate: email shape, role allowed (never OWNER)
                              ├─ 3. reject if email already a member      → 409 member_exists
                              ├─ 4. reuse a live pending invite for the    → resend same token,
                              │     same email: revoke it and issue a new     reset expiry
                              ├─ 5. create row: token = 32 random bytes,
                              │     store SHA-256(token) only, expiresAt = now + 7d
                              └─ 6. send mail via lib/mail sendInviteEmail()
```

The raw token exists only in the email. The database stores its hash, so a leaked dump cannot
be replayed. Every invite carries an `invitedById` for the audit trail and a `note` the person
who sent it can add.

**States:** `PENDING` → `ACCEPTED` | `DECLINED` | `REVOKED` | `EXPIRED`.
Expiry is computed on read (`expiresAt < now`), never by a cron that might not run.

### 3.2 Accepting — new user (U3)

```
GET /invite/:token
  ├─ token hash found, PENDING, not expired   → render “Join <workspace> as ADMIN”
  └─ otherwise                                 → render dead-link state with “ask for a new invite”

POST /api/invitations/:token/accept  { name, password }
  ├─ re-validate the token inside the transaction (it may have been revoked while the page was open)
  ├─ create User (email from the invitation, not from the form)
  ├─ create Membership(role from the invitation)
  ├─ mark invitation ACCEPTED + acceptedAt + userId
  └─ issue session with activeOrgId = the invited workspace
```

Email verification: the invitation itself proves control of the inbox, so no OTP is sent for
this path. Registering without an invitation still requires the email OTP flow.

### 3.3 Accepting — existing user (U4)

Same endpoint, different body: the session already exists, so there is no signup form. If the
invitation email differs from the signed-in user's email, the page shows a mismatch state
("This invite is for priya@other.com; you are signed in as rahul@acme.com") and offers sign-out.
Joining on a different address is refused — it would let anyone with a forwarded email join.

### 3.4 Lifecycle

| Event | Behaviour |
|---|---|
| Resend | Revoke the old token, issue a new one, reset expiry to +7 days |
| Revoke | `status = REVOKED`; link dies immediately |
| Expire | Nothing to run: rejected on read, mail stays valid only as a record |
| Accept twice | Second call returns `already_member` and lands on `/app` |
| Email already invited to 3 workspaces | Allowed — three independent invitations |
| Invitee unsubscribes | `DECLINED`; the admin sees it in the team list, not in the logs only |

---

## 4. Schema

```prisma
enum Role {
  OWNER
  ADMIN
  MEMBER
  COMPLIANCE
}

enum InvitationStatus {
  PENDING
  ACCEPTED
  DECLINED
  REVOKED
}

model User {
  id           String   @id @default(cuid())
  email        String   @unique
  name         String?
  passwordHash String?
  emailVerifiedAt DateTime?
  createdAt    DateTime @default(now())
  memberships  Membership[]
  sentInvites  Invitation[] @relation("InvitedBy")
}

model Org {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  timezone    String   @default("Asia/Kolkata")
  plan        String   @default("pilot")
  createdAt   DateTime @default(now())
  members     Membership[]
  invitations Invitation[]
}

model Membership {
  id          String    @id @default(cuid())
  userId      String
  orgId       String
  role        Role      @default(MEMBER)
  createdAt   DateTime  @default(now())
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  org           Org        @relation(fields: [orgId], references: [id], onDelete: Cascade)

  @@unique([userId, orgId])
  @@index([orgId, role])
}

model Invitation {
  id           String    @id @default(cuid())
  email        String
  orgId        String
  role         Role      @default(MEMBER)
  tokenHash    String    @unique
  status       InvitationStatus @default(PENDING)
  expiresAt    DateTime
  acceptedAt   DateTime?
  acceptedById String?
  invitedById  String
  note         String?
  createdAt    DateTime  @default(now())
  org          Org        @relation(fields: [orgId], references: [id], onDelete: Cascade)
  invitedBy    User      @relation("InvitedBy", fields: [invitedById], references: [id])

  @@unique([orgId, email, status])
  @@index([email, status])
}
```

The `@@unique([orgId, email, status])` blocks two live PENDING rows for the same person
in the same workspace, while still allowing the history of revoked and accepted rows.

---

## 5. Enforcement

### 5.1 Session context

```ts
type SessionContext = { userId: string; orgId: string; role: Role };

async function requireOrg(role?: Role[]): Promise<SessionContext> {
  const session = await auth();                       // next-auth v5
  if (!session?.user) throw unauthorized();
  const membership = await db.membership.findUnique({
    where: { userId_orgId: { userId: session.user.id, orgId: session.activeOrgId } },
  });
  if (!membership) throw forbidden();                 // stale workspace in the cookie
  if (role && !role.includes(membership.role)) throw forbidden();
  return { userId: session.user.id, orgId: membership.orgId, role: membership.role };
}
```

### 5.2 Rules that prevent cross-tenant leaks

- A resource is fetched by `(orgId, id)` — never by `id` alone, not even to build a 404.
- Nested routes (`/app/agents/[agentId]`) resolve the agent through the session workspace first.
- File and recording URLs are signed and short-lived, minted only after the same check.
- Exports and webhooks include `orgId` in the payload; the receiver can verify it.
- The workspace switcher only lists memberships, so a removed member loses access on next request
  even with a live cookie.

### 5.3 Failure modes

| Situation | Response |
|---|---|
| No session | 401 → `/login?next=…` |
| Session but not a member | 403, no resource detail leaked |
| Member but insufficient role | 403 + the role required, so the user can ask the right person |
| Invitation for another email | 409 `email_mismatch`, offers sign-out |
| Invitation token expired | 410 with a “request a new invite” action |
| Two accepts racing | Second transaction sees `status != PENDING`, returns `already_member` |

---

## 6. API surface

| Method | Path | Role | Purpose |
|---|---|---|---|
| GET | `/api/orgs` | any member | Workspaces for the switcher |
| POST | `/api/orgs` | authenticated | Create a second workspace (U5) |
| GET | `/api/orgs/:id/members` | any member | Team list |
| POST | `/api/orgs/:id/invitations` | OWNER, ADMIN | Invite |
| POST | `/api/invitations/:token/resend` | OWNER, ADMIN | New token, new mail |
| DELETE | `/api/invitations/:token` | OWNER, ADMIN | Revoke |
| POST | `/api/invitations/:token/accept` | public (token) | Join |
| POST | `/api/invitations/:token/decline` | public (token) | Decline |
| PATCH | `/api/orgs/:id/members/:userId` | OWNER | Change role |
| DELETE | `/api/orgs/:id/members/:userId` | OWNER, ADMIN | Remove (ADMIN cannot remove ADMIN) |
| POST | `/api/orgs/:id/transfer-ownership` | OWNER | Promote a member, self-demote to ADMIN |

---

## 7. What exists today

| Piece | Status |
|---|---|
| `lib/mail/transport.ts` + `templates.ts` + `index.ts` — nodemailer, OTP and invite templates | Built |
| `lib/auth/otp.ts` — hashed codes, 10-min TTL, 5 attempts, resend cooldown, hourly cap | Built (in-memory) |
| `/api/auth/otp`, `/api/auth/otp/verify` — register and reset codes | Built |
| `/signup` (email + password + OTP), `/forgot-password` (OTP → new password) | Built |
| `sendInviteEmail()` template and `acceptUrl` | Built, no caller yet |
| Invitation table, accept route, `/app/settings/team` wiring | Not started — needs the database |
| Session carrying `activeOrgId` | Not started — `lib/demo-data.ts` still fakes it |

### 7.1 Next three steps

1. Add Prisma + Postgres, port the schema in §4, run the first migration.
2. Replace `lib/auth/otp.ts`'s Map with a `OtpCode` table (or Redis) so codes survive restart and
   work across instances; the interface does not change.
3. Implement §3.1–3.3 against that schema, then point `/app/settings/team` at the real endpoints.

---

## 8. Open decisions

| # | Question | Default |
|---|---|---|
| 1 | Can a workspace be deleted by anyone but OWNER? | No, OWNER only, with typed confirmation |
| 2 | Domain auto-join (`@acme.com` joins Acme without an invite)? | No — explicit invites only |
| 3 | Invite expiry | 7 days, resend resets it |
| 4 | Seat limit on the Pilot plan | 3 members |
| 5 | Multiple OWNERs | No, exactly one; transfer is explicit |
| 6 | Cross-workspace copy of an agent | Yes later, as a template, not a live link |