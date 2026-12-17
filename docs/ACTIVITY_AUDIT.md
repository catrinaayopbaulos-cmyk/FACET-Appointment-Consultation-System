# Activity 4 — Consolidation and review

## What we checked

We reviewed the whole repository against two lists: the MVC separation rules
from Week 5 and the strict FACET V2 design rules from the client brief. The
checks are automated where possible (`npm run audit`) so they can be repeated
after any future change.

## Review findings (before and after)

| Principle checked | Problem found | Fix applied | Commit |
| --- | --- | --- | --- |
| One color system | V2 had three `:root` blocks with different palettes and dozens of `!important` overrides in `student.html`, `admin.html` and `queue.html` | Built one `design-system.css`; pages contain zero color values and zero `!important` rules | `activity-1`, `activity-4` |
| Pure logic | The first validation draft read `new Date()` inside the validators | Passed the reference date as an explicit argument; tests use a fixed date | `activity-2` |
| Model has no DOM/network code | The first model draft imported `fetch` directly | Injected a gateway; the model only holds state and publishes events | `activity-3` |
| Views never call the model | Early views queried model state directly | Views now expose `addHandler*` and call `this.trigger(...)`; the controller owns every model call | `activity-3` |
| Targeted DOM updates | A suggested full-page re-render would erase form input and search text | Views update only table bodies, stat values and list containers | `activity-3` |
| Consistent tables | One shared renderer emitted 8 cells for tables with 5–8 headers | Renderer now takes an explicit `mode` with the correct columns for each portal | `activity-3` |
| No `!important` utilities | `.is-hidden` used `!important` to win the cascade | Removed it; source order in the three ordered stylesheets resolves the cascade | `activity-4` |
| No stray globals | `main.js` exported DOM helpers that were never imported | Removed the unused exports; all modules are scoped and imported explicitly | `activity-4` |
| Consistent video tutorials | Tutorial center had its own blue theme in V2 | Three tutorial panels share the same `.video-card`, `.video-container` and palette variables | `activity-1`, `activity-4` |

## Design consistency audit (strict requirement 8)

`npm run audit` inspects **16 pages, 3 stylesheets and 19 JavaScript modules**.
Current result: **0 problems**.

It verifies that:

- no hex color appears outside the centralized `:root` block;
- no CSS or HTML uses `!important` to force a local style;
- all pages load `design-system.css`, `layout.css` and `pages.css` in that order;
- all pages load the same `js/main.js` ES module;
- each page has the shared header and footer;
- no view imports the model and no logic module touches `document`, `window` or `fetch`.

The generated report is committed as `docs/DESIGN_AUDIT_REPORT.md`.

## Manual visual comparison

| Area | Student | Faculty | Secretary | Same tokens? |
| --- | --- | --- | --- | --- |
| Page background | `#FFF0E5` | `#FFF0E5` | `#FFF0E5` | Yes |
| Header / sidebar | `#FAF8F6` | `#FAF8F6` | `#FAF8F6` | Yes |
| Cards / forms / tables | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | Yes |
| Headings | `#743B20` | `#743B20` | `#743B20` | Yes |
| Primary buttons | `#F75D06` | `#F75D06` | `#F75D06` | Yes |
| Active nav indicator | `#F75D06` | `#F75D06` | `#F75D06` | Yes |
| Border radius / shadow | 8/12/18 px, warm shadow | same | same | Yes |
| Font family | DM Sans + Playfair Display | same | same | Yes |

Login, registration, faculty directory, profile, booking, availability, queue,
notifications, reports, the tutorial center and the user guide use the same
tokens and component classes. Layout changes with screen size; the identity
does not.
