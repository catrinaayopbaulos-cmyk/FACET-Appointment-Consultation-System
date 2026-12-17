# FACET Appointment Consultation System

Final project for **ITPFE 1 — Web Systems and Technologies 2**.
A complete web system for booking FACET consultation appointments, approving
them, checking in, and managing the on-campus queue.

> The frontend preserves the official FACET V2 visual identity:
> soft peach `#FFF0E5`, vibrant orange `#F75D06`, warm white `#FAF8F6`,
> pure white surfaces `#FFFFFF` and warm brown text `#743B20`.
> All colors live in `client/css/design-system.css`.

## Team

| Name | Role | GitHub |
| --- | --- | --- |
| Marie Catrina Baulos | Team lead / repo owner, integration | `catrinaayopbaulos-cmyk` |
| Irish Claire Duque | Backend, REST API and MySQL | `irishduque3-design` |
| Zciaynelyn Mallas | UI/UX and design system | `mallaszciaynelyn-code` |
| Myka Eleanee Belbestre | Client-side logic, ES modules and MVC | `mykaeleanee-svg` |
| Al Shaikh Baguinsodon | Documentation, testing and QA | *(no GitHub account; contribution recorded in AI_LOG.md)* |

## Quick start

Zero-configuration demo (in-memory data, no MySQL needed):

```bash
npm install
npm run dev               # http://localhost:3000
```

Real MySQL persistence:

```bash
cp .env.example .env      # set DB_DRIVER=mysql, DB credentials and JWT secret
npm run seed              # creates tables and sample accounts
npm run dev               # http://localhost:3000
```

Open `http://localhost:3000/index.html`. Sample password for all seeded roles:
`Facet@2026`.

### VS Code workspace

Open `FACET-Appointment-Consultation-System.code-workspace` in VS Code
(**File → Open Workspace from File…**). It includes the shared settings,
extension recommendations, Run configurations for the API and seed script,
and tasks for `npm run dev`, `npm test`, `npm run audit`, `npm run build:pages`,
and a combined **Verify project** task.

Useful commands:

```bash
npm test                  # 27 logic, MVC and API tests
npm run audit             # palette / structure consistency report
npm run build:pages       # regenerate all 16 HTML pages from one shell
```

## Structure

```
client/          static frontend (HTML generated from scripts/build-pages.mjs)
  css/design-system.css   THE design system - colors, type, components
  css/layout.css          shared header, sidebar, hero, footer
  css/pages.css           page-specific layout, same tokens
  js/main.js              ES module entry
  js/modules/             logic, API, MVC model/controller/views (A2-A6)
server/          Express REST API (A5), MySQL driver and auth (A6)
database/        MySQL schema (A6)
scripts/         page generator and design auditor
tests/           node:test suites
docs/            project documentation, audit, peer evaluation
```

## Activity tags

`activity-1` … `activity-6` mark the tagged commits for each graded activity:

| Tag | Commit | Scope |
| --- | --- | --- |
| `activity-1` | `0fd677f` | Semantic pages, design system, ES modules |
| `activity-2` | `313cb27` | Pure logic, validation, Intl formatting |
| `activity-3` | `19bb745` | MVC model, views, controller |
| `activity-4` | `3ef2a3b` | Review, cleanup, design audit |
| `activity-5` | `ebda6b8` | Express REST API and client gateway |
| `activity-6` | `d0aebe1` | MySQL, bcrypt/JWT auth, ownership checks |

## Documentation and submission files

- [Project documentation (PDF)](docs/ITPFE_1_Project_Documentation_FACET.pdf) — template-based final document.
- [Project documentation (editable HTML)](docs/PROJECT_DOCUMENTATION.html)
- [Peer evaluation (PDF)](docs/PEER_EVALUATION.pdf) — five member forms; review and sign before submission.
- [Peer evaluation (editable HTML)](docs/PEER_EVALUATION.html)
- [Activity 6 database and auth notes](docs/ACTIVITY_DB.md)
- [Activity 5 API notes](docs/ACTIVITY_API.md)
- [Activity 4 audit notes](docs/ACTIVITY_AUDIT.md)
- [AI log](AI_LOG.md) — 21 recorded decisions.

Repository URL: https://github.com/catrinaayopbaulos-cmyk/FACET-Appointment-Consultation-System.git

## Deployment

Render deployment instructions are in [docs/RENDER_DEPLOYMENT.md](docs/RENDER_DEPLOYMENT.md).
`render.yaml` defines one **free** Node web service that serves both the frontend
and the `/api` backend. It uses the existing memory driver because Render has no
free MySQL instance; the MySQL code and schema are unchanged and remain available
for a separately authorized paid or external host.

Deployed URL: https://facet-consultation-system.onrender.com

The live service was verified on December 18, 2026; the free plan uses in-memory
data, so records reset when the service restarts or redeploys.
