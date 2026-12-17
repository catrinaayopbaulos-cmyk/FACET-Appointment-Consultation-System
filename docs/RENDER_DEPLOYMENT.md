# Render deployment — FACET Appointment Consultation System

This project is deployed as **one Node web service** on Render. The Express
server serves both parts required by the instructor:

- **Backend:** the REST API under `/api`
- **Frontend:** all 16 HTML pages, CSS, JavaScript and media from `client/`

Because both are on the same domain, the HttpOnly JWT cookie works without
CORS or cross-site cookie settings.

## Files added for deployment

| File | Purpose |
| --- | --- |
| `render.yaml` | Render Blueprint: web service + private MySQL service |
| `server/scripts/deploy-init.js` | Waits for MySQL, applies `schema.sql`, seeds only an empty database |
| `package.json` | `npm run deploy:init` and `npm run start:render` scripts |

`npm run start:render` runs the safe initializer and then starts Express.
Unlike `npm run seed`, redeploys **do not delete existing appointments**.

## Deploy with the Blueprint

1. Sign in to Render and open **Dashboard → New → Blueprint**.
2. Connect the GitHub repository:
   `https://github.com/catrinaayopbaulos-cmyk/FACET-Appointment-Consultation-System`
3. Select the `master` branch and apply the Blueprint.
4. Render will create:
   - `facet-consultation-system` — Node web service (`free` plan)
   - `facet-consultation-mysql` — Docker private service (`0.5c-512mb` plan, 10 GB disk)
5. Wait until both services show **Live**.
6. The web service URL is the deployed app URL, for example
   `https://facet-consultation-system.onrender.com`.

> MySQL on Render is a **paid private service with a persistent disk**. If the
> workspace has no paid instance available, use a different MySQL host or set
> `DB_DRIVER=memory` in `render.yaml` for a demo. The memory driver deploys the
> backend and frontend, but data resets on restart.

## Verify the deployment

Open these URLs after the deploy finishes:

```text
<deployed-url>/api/health
<deployed-url>/index.html
<deployed-url>/login.html
```

Expected `/api/health` result:

```json
{
  "ok": true,
  "service": "FACET Appointment Consultation System API",
  "driver": "mysql",
  "version": "2.0.0"
}
```

Sample accounts (password `Facet@2026` for all):

| Role | Email |
| --- | --- |
| Student | `juan@dorsu.edu.ph` |
| Faculty | `ana.reyes@dorsu.edu.ph` |
| Secretary | `secretary@dorsu.edu.ph` |

## If using an external MySQL provider instead

Remove the `facet-consultation-mysql` service block from `render.yaml`, then
set these environment variables directly in the Render web service:

| Variable | Example |
| --- | --- |
| `DB_DRIVER` | `mysql` |
| `DB_HOST` | provider host |
| `DB_PORT` | `3306` |
| `DB_NAME` | `facet_appointments` |
| `DB_USER` | provider user |
| `DB_PASSWORD` | provider password |
| `JWT_SECRET` | long random value |
| `NODE_ENV` | `production` |

The startup script still applies the schema and seeds only an empty database.

## Notes about the free web plan

A free Render web service sleeps after 15 idle minutes. The first request after
sleep may take about a minute. For a graded live demo, upgrade the web service
to a paid plan or keep it warm immediately before presenting.

## Actual publish step

This workspace cannot create the Render service because no Render account or
API token is configured here. After the Blueprint is applied, copy the real
`onrender.com` URL and add it to `README.md` and the title page of
`docs/PROJECT_DOCUMENTATION.html`, then regenerate the documentation PDF.
