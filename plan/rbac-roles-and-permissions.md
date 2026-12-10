# Role-Based Access Control (RBAC)

## Roles Overview

```
OWNER
│
├── Full control of workspace
└── Can invite/remove users (always)

ADMIN
│
├── Full control of workspace members (invite/remove)
└── Can manage agents, calls, contacts, knowledge, billing

MEMBER
│
├── Read-only access to agents, calls, contacts
├── Can place outbound calls
└── Cannot create/remove agents, delete contacts, access billing
```

## Role Properties

| Role | Can invite/remove members | Can view/settings | Can manage agents | Can manage contacts | Can place outbound calls | Can access billing |
|------|---------------------------|-------------------|-------------------|---------------------|--------------------------|-------------------|
| OWNER | ✓ Always | ✓ Dashboard, settings, team | ✓ Create/edit/publish/remove | ✓ Add/remove/edit | ✓ | ✓ Full access |
| ADMIN | ✓ Invite, remove if not OWNER | ✓ Dashboard, settings, team | ✓ Create/edit/publish/remove | ✓ Add/remove/edit | ✓ | ✓ View and edit plans |
| MEMBER | ✓ Invite own email | ✓ Dashboard, settings | ✗ | ✗ | ✓ Place calls only | ✗ No billing access |

## Database-Level Enforcement

### 1. Agent Operations
- API Route: `POST /app/agents`, `PUT /app/agents/[id]`, `DELETE /app/agents/[id]`, `POST /app/agents/[id]/publish`
- Check user role for `workspaceId`.
- If `ROLE === OWNER || ADMIN`, permit the operation.
- If `ROLE === MEMBER`, reject with "Agent management requires admin access."

### 2. Contact Operations
- API Route: `POST /app/contacts`, `DELETE /app/contacts/[id]`
- Same as agents.
- Note: `MEMBER`s can place calls but cannot add or remove contacts.

### 3. Call Placement (Outbound)
- API Route: `POST /app/calls/new`
- `MEMBER`s are allowed to place a call but only for valid contacts with consent.
- Call history is always readable.

### 4. Team Operations
- API Route: `POST /app/settings/team/invite`, `DELETE /app/settings/team/[id]`
- Only `OWNER || ADMIN` allowed.
- `OWNER` can remove anyone, `ADMIN` can only remove other members (not each other, not themselves).

## Frontend Actions

### Visibility
- **Team Page** (`/app/settings/team`):
  - OWNER: Show invite form, show all members with "Remove" button.
  - ADMIN: Show invite form, show all members EXCEPT self.
  - MEMBER: Show "Team management requires admin access" message.

- **Agent Delete Button**:
  - OWNER: Visible
  - ADMIN: Visible
  - MEMBER: Hidden

- **Agent Publish/Publish**:
  - OWNER: Visible
  - ADMIN: Visible
  - MEMBER: Disabled with tooltip: "Publish agents requires admin access."

### Calls Page (`/app/calls`)
- All members can read call history.
- `NEW CALL` button is always visible.
- `DELETE CALL` button is only visible for OWNER and ADMIN.

### Billing Page (`/app/billing`)
- OWNER: Full access (view, edit plan, update payment method).
- ADMIN: View access only.
- MEMBER: See billing when a contact is made and payment is required.
- Footer: Only OWNER can change plan.

## Team Page Structure

```tsx
/interface TeamPageProps {
  workspaceMembers: Array<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: "OWNER" | "ADMIN" | "MEMBER";
    joinedAt: Date;
  }>;
  currentRole: Role;
}

/TeamPage
/├┬ Invite Form
/│ └─ Email input + "Send Invite" button (visible to OWNER || ADMIN)
/│
/├─ Members List
/│ ├─ OWNER role: Can remove any member via "Remove" button.
/│ └─ ADMIN role: Can remove members except themselves.
/│
/└─ Footer Message
   └─ "You have full control as OWNER" or "Only OWNER can invite/remove users."
```

## Invitation Email Template

```text
You've been invited to join {company_name} on Callflow.

Invited by: {inviter_name}

Click here to accept:
{invite_link}

This link expires in 7 days.
```

## Membership Invitation Flow

1. **Backend** (API Route):
   - Input: `email`, `role` (default MEMBER if not provided).
   - Validation: Ensure role exists, email is valid.
   - Generate `token` (UUID).
   - Create `Invitation` record:
     - `{ email, workspaceId, token, role, expiresAt: now + 7 days }`
   - Send email via `nodemailer`.

2. **Frontend** (Team Page):
   - User starts at `/app/settings/team` when logged in.
   - If `role !== OWNER && role !== ADMIN`, redirect to `/app/dashboard` with message.
   - Admin enters email → click "Invite".
   - Show loading spinner → success message.

3. **Invited User** (Page `/invite/[token]`):
   - Click link from email.
   - Backend verifies token (exists, not expired).
   - Backend checks if user exists:
     - Yes: Create `WorkspaceMember` linking the existing user to that workspace.
     - No: Show error: "To confirm, please sign up first."
   - If user is not signed up:
     - Show signup form with autofill for email or redirect to `/signup?email={email}`.
   - After linking, redirect to `/app/dashboard`.

## Role Transition Logic

### Promoting Member to Admin
- Only `OWNER` can promote a `MEMBER` to `ADMIN`.
- Action: `/api/teams/promote` → body: `{ memberId }`.
- Validation:
  - `currentRole === OWNER`
  - `targetMember.role !== OWNER`
  - `workspaceMemberExists(targetMemberId, workspaceId)`

### Removing a Member
- Only `OWNER` can remove an `ADMIN` or `MEMBER`.
- An `ADMIN` can only remove `MEMBER`s (not other `ADMIN`s, not themselves).
- An `ADMIN` can invite but cannot remove the last admin if there is only 1 owner.

### Revoke Fully (i.e., Deleted User)
- If a user is fully deleted (e.g., Stripe subscription cancelled), mark all `WorkspaceMember` records as `archived = true`.
- Job: Run daily to cleanup archived memberships.

## Environment Variables

- `MAILGUN_API_KEY` or `RESEND_API_KEY`: For email sending.
- `NEXTAUTH_SECRET`: For JWT and cookie encryption.
- `NEXTAUTH_URL`: For the base URL (e.g., `https://your-company.callflow.example.com`).

## Meta Policy

### Owner Responsibilities
- The `OWNER` cannot be demoted to admin.
- If the `OWNER` is removed, the system should automatically elevate one of the existing `ADMIN`s to `OWNER` to avoid losing access.
- Email notifications for critical changes are sent to the `OWNER`. This includes:
  - New member invited.
  - Member removed.
  - Plan updated.
  - Billing cycle changes.

### Admin Responsibilities
- The `ADMIN` role is resented as essential for scaling.
- The `OWNER` is allowed to transfer ownership to an `ADMIN` if they leave the company.
  - Action `/api/teams/transfer-ownership` → only `OWNER` can run this.
  - First transfer locks the `OWNER` role: the new `OWNER` cannot transfer it again unless manually reset via admin panel.

### Member Visibility
- `MEMBER`s can see:
  - Domain: `*.yourcompany.callflow.example.com` (subdomain pointing).
  - Team page: "Team management requires admin access" message.
  - Billing: See only if a payment is required for a call (no full billing access).

### Login Flow with Multi-Tenant
1. **Auth0 / NextAuth**:
   - `signIn(email, password)` returns user.
   - Check if user has active workspace:
     - No: Redirect to `/onboarding-workspace` → Create workspace → Set `ROLE = OWNER`.
     - Yes: Show all workspaces:
       - "/select-workspace?page=..." → User picks one.
       - If workspace is associated with a different domain (e.g., `beta.callflow.example.com`), show "This workspace belongs to a different company."
   - When visiting `/app`, set session cookie with `workspaceId`.

## Summary

- `OWNER` → Full control over everything.
- `ADMIN` → Manage users, manage all workspace data.
- `MEMBER` → Place outbound calls, read call history. Cannot create/remove agents or contacts.

This is DRY: Use the same RBAC derived from database `Role`, not duplicate checks in the UI or API. Roles are enforced at:
1. Database schema (via Prisma + middleware).
2. API route level (before calling Prisma).
3. Frontend rendering (version control for buttons and links).