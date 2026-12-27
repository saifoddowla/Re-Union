# আড্ডা — Moderation Runbook

The community feed ("আড্ডা") is a members-only social wall gated behind the
`FEATURE_FEED` environment flag. This is the operator/moderator guide for running it.

## Feature flag & rollback

- **Enable:** set `FEATURE_FEED=on` in `backend/.env` (prod: `deploy/.env`) and restart the backend.
  - PM2: `pm2 restart biahs-reunion-api`
  - Docker: `cd deploy && docker compose up -d backend`
- **Emergency rollback / disable:** set `FEATURE_FEED=off` and restart. All `/api/feed/*`
  and `/api/admin/moderation/*` routes immediately return **404**, and the frontend nav
  link + notification bell disappear (the flag is exposed via `GET /api/settings`).
- It is **boot-time env-driven, NOT toggleable from the admin Settings UI**. No data is
  deleted when turned off — posts/comments persist and reappear when turned back on.

## Post lifecycle (state machine)

```
draft ──submit──> pending ──approve──> approved ──hide──> hidden ──unhide──> approved
  │                  │  └──reject──> rejected ──approve──> approved
  │                  │
  └── member edits an approved/rejected post ──> back to pending (re-review)
 any state ──remove (member or mod)──> removed ──restore(mod)──> pending
```

- New posts default to **pending** (a moderator must approve before they appear in the feed).
- **Approved posts are PUBLIC** — visible to any website visitor, logged-in or not. Reacting,
  commenting and posting remain members-only. Non-approved posts are visible only to their
  owner and moderators.
- Editing an approved post sends it **back to pending** (re-moderation).
- `hidden` = temporarily taken down (reversible); `removed` = soft-deleted (restorable by a mod).

## Roles

| Capability | member | moderator | admin |
|---|:--:|:--:|:--:|
| Post / react / comment / report | ✅ | ✅ | ✅ |
| Approve / reject / hide / pin / remove posts & comments | | ✅ | ✅ |
| Resolve / dismiss reports | | ✅ | ✅ |
| View moderation **audit log** (`/api/admin/moderation/audit`) | | | ✅ |

## Where to moderate

Moderator panel (`/moderator`) and Admin panel (`/admin`) → **"কন্টেন্ট মডারেশন"** tab
(only visible when `FEATURE_FEED=on`). Sub-tabs:

- **অপেক্ষমাণ** — pending queue: approve / reject (with reason) / remove.
- **রিপোর্ট** — reports by status (open→reviewing→resolved/dismissed); resolve/dismiss with a note.
- **সব পোস্ট** — search/browse by status; full action set per post status.
- **অডিট লগ** (admin) — every action with actor, target, reason, timestamp.

Every moderation action is written to an **immutable audit log** and the affected
member is notified in-app.

## Counter integrity (reconcile)

Denormalized counters (reactions, comments, replies, views, open-reports) are kept via
atomic `$inc`. If they ever drift (e.g. after a data incident), reconcile them from the
source-of-truth collections:

```bash
cd backend
npm run feed:reconcile       # read-only report of any drift
npm run feed:reconcile:fix   # apply corrections (safe, idempotent)
```

Recommended: run the read-only report periodically (e.g. weekly) and run `:fix` after any
moderation/data incident. Without `--fix` it never writes.

## Real-time notifications

Notifications are delivered over **SSE** (`GET /api/feed/notifications/stream?token=`,
EventSource) with a polling fallback (`/unread-count` every 45s), so the bell badge stays
correct even if the stream is blocked. The stream auto-reconnects with backoff and gives
up to polling after repeated failures.
