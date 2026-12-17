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

```bash
npm install
cp .env.example .env      # then fill in your MySQL credentials and JWT secret
npm run seed              # creates tables and sample accounts
npm run dev               # http://localhost:3000
```

Open `http://localhost:3000/index.html`.

## Structure

```
client/          static frontend (HTML generated from scripts/build-pages.mjs)
  css/design-system.css   THE design system - colors, type, components
  css/layout.css          shared header, sidebar, hero, footer
  css/pages.css           page-specific layout, same tokens
  js/main.js              ES module entry
  js/modules/             logic, API, MVC model/controller/views (A2-A3)
server/          Express REST API (A5) and MySQL data layer (A6)
scripts/         page generator
tests/           node:test suites
docs/            project documentation, audit, peer evaluation
```

## Activity tags

`activity-1` … `activity-6` mark the tagged commits for each graded activity.
