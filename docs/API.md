# API Reference — পুনর্মিলনী ২০২৬

Base URL: `/api` · All responses: `{ success, data?, message?, meta? }` · Auth: `Authorization: Bearer <accessToken>`

## Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/login` | public | `{ mobile, password }` → access token + sets refresh cookie |
| POST | `/auth/refresh` | cookie | rotate tokens |
| POST | `/auth/logout` | public | clear refresh cookie |
| GET | `/auth/me` | auth | current user |
| PATCH | `/auth/change-password` | auth | `{ currentPassword, newPassword }` |

## Public stats (power the live homepage)
| GET | `/stats/overview` · `/stats/finance-summary` · `/stats/batch-participation` · `/stats/monthly-registrations` |

## Registration
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/registrations` | public | multipart form (photo, screenshot) |
| GET | `/registrations/status?mobile=` | public | check status |
| GET | `/registrations` | moderator+ | filter `?status=&batch=&q=&page=&limit=` |
| PATCH | `/registrations/:id/approve` | moderator+ | creates member + QR pass |
| PATCH | `/registrations/:id/reject` | moderator+ | |

## Batches
`GET /batches` · `GET /batches/search?q=` · `GET /batches/:year` (public) · `POST/PUT/DELETE` (admin)

## Finance
| GET | `/finance/donations` (public leaderboard / member full) |
| GET | `/finance/report` (member+) · `/finance/ledger` (admin) |
| `/finance/expenses` CRUD (admin) · `/finance/donations` POST/PUT/DELETE (admin) |

## Content (public read · moderator/admin write)
`/sponsors` · `/gallery` · `/committee` · `/timeline` · `/notices` (audience-aware) · `/contact` (public POST, admin read)

## Member self-service (auth)
`/member/profile` (GET/PATCH) · `/member/qr-pass` · `/member/my-batch` · `/member/notices`

## Admin
`/admin/summary` (moderator+) · `/admin/users` + `/:id/role` + `/:id/status` (admin) · `/admin/reports/export?type=registrations|members|expenses|donations|sponsors` (admin, CSV)

## Community feed "আড্ডা" — gated by `FEATURE_FEED`
While `FEATURE_FEED=off`, every route below (and the moderation routes) returns **404**.
**Reads are PUBLIC** (anyone, logged-in or not): `GET /feed/posts`, `GET /feed/posts/:id`, `GET /feed/posts/:id/comments`, `GET /feed/comments/:id/replies` — a token only personalizes (myReaction, own pending posts). **Everything else requires a logged-in member.**

**Posts & feed** (`/api/feed`)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/feed/uploads` | multipart image → optimized WebP `{ url, width, height }` |
| POST | `/feed/posts` | create `{ body, media[], videoLinks[], visibility, draft? }` → `draft` or `pending` |
| GET | `/feed/posts` | approved feed (pinned first), cursor-paginated |
| GET | `/feed/posts/mine` | own posts, all statuses |
| GET | `/feed/posts/:id` | single post (approved to all; else owner/mod) |
| PATCH | `/feed/posts/:id` | edit own (approved edits re-enter review) |
| POST | `/feed/posts/:id/submit` | draft → pending |
| DELETE | `/feed/posts/:id` | soft-delete own |

**Engagement**
| PUT/DELETE | `/feed/posts/:id/reaction` · `/feed/comments/:id/reaction` | react (`{type}`) / unreact — 7 types |
| GET | `/feed/posts/:id/reactions` · `/feed/comments/:id/reactions` | who reacted (paginated) |
| GET/POST | `/feed/posts/:id/comments` | list top-level / create `{ body, parent? }` (threaded, depth ≤ 3) |
| GET | `/feed/comments/:id/replies` | replies (cursor) |
| PATCH/DELETE | `/feed/comments/:id` | edit / soft-delete own |
| POST/GET | `/feed/posts/:id/view` · `/viewers` | record unique view · who-viewed (author+mod only) |
| POST | `/feed/reports` | `{ targetType, targetId, reason, details? }` (dedup per user) |

**Notifications**
| GET | `/feed/notifications?filter=all\|unread` · `/unread-count` | list · badge count |
| POST | `/feed/notifications/:id/read` · `/read-all` | mark read |
| DELETE | `/feed/notifications/:id` | remove |
| GET | `/feed/notifications/stream?token=` | **SSE** real-time push (EventSource; token via query since it can't set headers) |

## Moderation (`/api/admin/moderation`) — moderator+ · gated by `FEATURE_FEED`
| GET | `/queue` | pending posts (oldest first) |
| GET | `/posts?status=&q=` · `/posts/:id` | browse/search · detail |
| POST | `/posts/:id/{approve,reject,hide,unhide,pin,unpin,restore}` · DELETE `/posts/:id` | post actions (audited + author-notified) |
| POST | `/comments/:id/{hide,unhide,restore}` · DELETE `/comments/:id` | comment actions |
| GET | `/reports?status=` · `/reports/:id` · POST `/reports/:id/{resolve,dismiss}` | report queue + resolution |
| GET | `/audit` | **admin only** — immutable moderation audit log |

See [MODERATION.md](MODERATION.md) for the post lifecycle + moderator runbook.

## Health
`GET /api/health`
