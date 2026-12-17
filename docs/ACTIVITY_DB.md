# Activity 6 — MySQL database and basic authentication

## Data driver selection

`server/data/index.js` reads `DB_DRIVER` from `.env`:

| Value | Driver | When to use |
| --- | --- | --- |
| `memory` | `server/data/memory-store.js` | Quick demo and automated tests; no setup |
| `mysql` | `server/data/mysql-store.js` | Real persistence after `npm run seed` |

Both drivers expose the same gateway contract, so `model.js`, `controller.js`
and every view are unchanged. The API report includes the active driver in
`GET /api/health`.

## Why MySQL

The FACET workflow is relational: a user may have many appointments, a faculty
member publishes many slots, and the queue is a state transition over
appointments. MySQL gives us foreign keys, `ENUM` status columns and
transactions for the queue. Calling the next student and issuing a queue number
must be atomic; both are implemented with `SELECT ... FOR UPDATE`.

We used the `mysql2` promise API rather than an ORM so every query is visible
and explainable, which the ITPFE brief requires.

## Data model

| Entity | Important fields | Rules and relationships |
| --- | --- | --- |
| `users` | `id`, `full_name`, `email`, `student_id`, `role`, `password_hash` | email and student ID are unique; password is a bcrypt hash |
| `faculty` | `id`, `user_id`, `full_name`, `department`, `office`, `expertise`, `is_active` | optional one-to-one link to `users`; `user_id` unique |
| `availability` | `id`, `faculty_id`, `avail_date`, `start_time`, `end_time`, `max_slots` | many slots per faculty member; `end_time > start_time`; `max_slots` 1–50 |
| `appointments` | `id`, `user_id`, `student_id`, `faculty_id`, `appointment_date`, `service_fee`, `status`, `queue_number`, `queue_status` | belongs to a user and a faculty member; status is `Pending → Approved/Declined → Completed`; queue fields are null until check-in |
| `notifications` | `id`, `user_id`, `title`, `body`, `is_read` | belongs to a user; deleted with the user |

`database/schema.sql` creates the database and all five tables. `server/scripts/init-db.js`
loads fresh demo data and hashes the sample passwords with bcrypt.

## Authentication flow

1. The user submits `login.html`. `AuthFormView` publishes `submit`; the
   controller calls `validateLogin` from the pure logic module.
2. `POST /api/auth/login` looks up the email and compares the submitted
   password with `password_hash` using `bcrypt.compare`.
3. On success the server signs a JWT containing the user id, role, student ID
   and faculty ID, and sets it as an **HttpOnly** cookie (`facet_token`).
   Client JavaScript never reads the token.
4. Every `/api` request passes through `attachUser`, which verifies the cookie
   and sets `req.user`. An expired or changed cookie simply becomes anonymous.
5. `GET /api/session` returns the current user, and `model.loadSession` feeds
   that into the views. The header swaps "Sign in" for the user label and
   "Sign out".
6. `POST /api/auth/logout` clears the cookie and `model.clearUser()` updates
   the UI.

Registration follows the same path after `bcrypt.hash` and a duplicate-email
check. The server never trusts a role sent by the browser at login.

## Authorization and ownership

| Route | Rule |
| --- | --- |
| `POST /api/appointments` | signed in; student identity is taken from the session, not the form |
| `GET /api/appointments` | signed-in students see only their rows; faculty see only theirs; secretaries see all |
| `GET/PATCH/DELETE /api/appointments/:id` | owner or secretary; otherwise **403** |
| `PATCH /api/appointments/:id` status change | secretary/admin only and only along the allowed status flow |
| `POST /api/appointments/:id/check-in` | appointment owner (or secretary) only |
| `POST /api/availability` | faculty, secretary or admin |
| `GET/PATCH /api/notifications` | signed in; rows filtered by `user_id` |
| `POST /api/queue/*` | secretary/admin |
| `GET /api/reports/summary` | secretary/admin |

The ownership rule also exists as the pure `canEditAppointment(user, appointment)`
function in `logic.js`, so client and server agree on the same meaning.

## Middleware order

```
logger
express.json()
express.urlencoded()
cookieParser()
express.static(client)
attachUser            <-- Activity 6: sets req.user from the JWT cookie
/api routers
notFoundHandler
errorHandler          <-- must be last
```

`attachUser` must run before the routers so every route can make an
authorization decision. The error handler must run last so errors thrown in
middleware and async routers share one JSON response shape.

## Setup with MySQL

```bash
cp .env.example .env
# In .env set DB_DRIVER=mysql and your real MySQL credentials
npm run seed
npm run dev
```

Sample accounts (password `Facet@2026` for all):

- `juan@dorsu.edu.ph` — student
- `ana.reyes@dorsu.edu.ph` — faculty
- `secretary@dorsu.edu.ph` — secretary

## Verification

`npm test` runs 27 tests, including login, HttpOnly cookie handling, wrong
password rejection, duplicate registration, 403 ownership checks, role checks
on queue/report routes, notification privacy and logout. The automated suite
uses the memory driver so it does not require a local MySQL installation.
The MySQL driver was exercised by code review and syntax checks; running
`npm run seed` requires MySQL credentials that are configured locally.
