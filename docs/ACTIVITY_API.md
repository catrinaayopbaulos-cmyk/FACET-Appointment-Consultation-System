# Activity 5 — Node.js + Express REST API

## Goal

Expose the FACET business rules over HTTP so the MVC frontend can use the same
gateway interface with real data. The API is written in ES modules because
`package.json` contains `"type": "module"`.

## Layering

```
HTTP request
  -> logger
  -> express.json / express.urlencoded / cookieParser
  -> express.static (serves the HTML, CSS and JS)
  -> /api routers
       faculty | availability | appointments | notifications | queue | reports | auth
  -> not-found middleware
  -> centralized error handler
```

`server/app.js` exports `createApp({ store })`. The store is injected, which
means Activity 3's data shape, Activity 5's memory driver and Activity 6's
MySQL driver all satisfy one contract.

## Error format

Every failure uses the same JSON shape:

```json
{ "error": "Concern is required.", "field": "Concern" }
```

`ValidationError` from `client/js/modules/logic.js` becomes HTTP 400.
Unknown routes become HTTP 404. Unexpected exceptions become HTTP 500 and are
logged on the server only.

## Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service and active driver |
| GET | `/api/faculty` | Faculty directory |
| GET | `/api/faculty/:id` | One faculty profile |
| GET | `/api/availability` | Published slots |
| POST | `/api/availability` | Add a slot |
| GET | `/api/appointments` | All requests |
| GET | `/api/appointments/:id` | One request |
| POST | `/api/appointments` | Submit a request |
| PATCH | `/api/appointments/:id` | Change status via the allowed flow |
| POST | `/api/appointments/:id/check-in` | Issue a queue number |
| DELETE | `/api/appointments/:id` | Delete a request |
| GET | `/api/notifications` | Notifications |
| PATCH | `/api/notifications/read` | Mark all as read |
| GET | `/api/queue` | Public queue board |
| POST | `/api/queue/call-next` | Call the next waiting student |
| POST | `/api/queue/complete` | Complete the serving student |
| GET | `/api/reports/summary` | Counts and fees by office |
| POST | `/api/auth/register` | Create an account with a bcrypt password hash |
| POST | `/api/auth/login` | Verify password and set the HttpOnly JWT cookie |
| POST | `/api/auth/logout` | Clear the session cookie |
| GET | `/api/session` | Current user from the signed cookie, or null |

The ready-to-run requests are in `docs/requests.http`.

## Frontend integration

`client/js/modules/api-gateway.js` mirrors `demo-gateway.js` method for method.
`resolveGateway()` probes `/api/health`:

- API healthy → use HTTP requests with `credentials: 'same-origin'`;
- API absent (for example, the HTML was opened from disk) → use localStorage;
- `?demo=1` → force the localStorage preview.

No view or model code changed when the data source moved from Activity 3 to
Activity 5. That is the payoff of the injected-gateway MVC design.

## Verification

```bash
npm test
```

The suite starts the Express app on an ephemeral port and exercises health,
validation (400 with a field name), CRUD, the status flow, check-in, queue
controls, reports, the JSON 404 handler, login, HttpOnly cookie handling,
duplicate registration, wrong passwords, 403 ownership/role checks, private
notifications and logout. All 27 tests pass.
