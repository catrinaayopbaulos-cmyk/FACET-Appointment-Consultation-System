# AI Log — FACET Appointment Consultation System

Every AI-assisted decision is recorded here, as required by the ITPFE brief.
Tools used: ChatGPT / Claude-style assistants via the OpenCode coding agent.
Team members: Marie Catrina Baulos, Irish Claire Duque, Zciaynelyn Mallas,
Myka Eleanee Belbestre, Al Shaikh Baguinsodon.

---

### Entry 1 — Inspecting the existing FACET V2 project (Activity 1)
- **Asked:** Read the attached `FACET_V2 (2).zip`, list its frontend files and identify the existing design before changing anything.
- **AI gave:** A file inventory (`client/style.css`, `student.html`, `admin.html`, `queue.html`, `faculty-management.html`), the base CSS variables, and the locations of later `!important` override blocks.
- **Kept / changed:** Kept the inventory and the warning about conflicting overrides. Changed the plan from editing the old files to creating a clean new project that preserves only the visual identity.
- **Why:** The brief requires a new final system; copying the old inline overrides would carry the exact inconsistencies the design rules forbid.

### Entry 2 — Choosing the canonical palette (Activity 1)
- **Asked:** Which of the palette values in the old files should be treated as official? The old base used `--navy: #7A2600` while a later override used `#17324D`.
- **AI gave:** A recommendation to use the refreshed blue-navy palette based on the README wording "navy text".
- **Kept / changed:** **Rejected** the AI recommendation. The team supplied an official palette: `#FFF0E5`, `#F75D06`, `#FAF8F6`, `#FFFFFF`, `#743B20`.
- **Why:** The user's explicit palette is authoritative; the AI inferred from stale code. This is the "what the AI got wrong" example for the documentation.

### Entry 3 — Centralizing the design system (Activity 1)
- **Asked:** Produce one CSS file that defines every color and component token so no page can invent its own theme.
- **AI gave:** `client/css/design-system.css` with semantic variables, derived hover/focus states, shared buttons, forms, cards, tables, badges, modals and video containers.
- **Kept / changed:** Kept the token names and component rules. Added explicit comments naming the official palette so future edits cannot silently replace it.
- **Why:** Satisfies the strict requirement for one unified color system across all roles.

### Entry 4 — One page generator for all portals (Activity 1)
- **Asked:** Avoid duplicating headers and sidebars in 16 hand-written HTML files.
- **AI gave:** `scripts/build-pages.mjs`, a Node script that composes every page from one shell function and the same sidebar maps.
- **Kept / changed:** Kept it and added `npm run build:pages`.
- **Why:** Uniform navigation, typography and component markup are guaranteed by construction rather than by review.

### Entry 5 — Pure validation rules (Activity 2)
- **Asked:** Write business rules that contain no DOM code, throw on invalid input, and can be unit tested.
- **AI gave:** `client/js/modules/logic.js` with `ValidationError`, validators for appointments/registration/login/availability, ownership and transition rules, plus `tests/logic.test.js`.
- **Kept / changed:** Kept the module and tests. Changed the date validators so the reference date is an explicit argument; the AI's first version read `new Date()` internally, which is not pure.
- **Why:** The rubric requires pure functions. Passing the date in makes every test deterministic.

### Entry 6 — Intl formatting (Activity 2)
- **Asked:** Where should the system use `Intl.NumberFormat` and `Intl.DateTimeFormat` when appointments have no prices?
- **AI gave:** Add a `serviceFee` field (currently ₱0.00) so currency formatting has a real use, and format all dates in `en-PH`.
- **Kept / changed:** Kept `formatCurrencyPHP`, `formatDatePH`, `formatDateTimePH` and the fee preview. Rejected the AI's suggestion to invent processing fees.
- **Why:** Satisfies the checklist without changing the real-life FACET process.

### Entry 7 — MVC structure (Activity 3)
- **Asked:** Design `model.js`, `controller.js` and a base `View` class with publisher-subscriber wiring.
- **AI gave:** A model with `subscribe/publish`, a `View` base class with `addHandler`, and a controller that subscribes to model events and renders views.
- **Kept / changed:** Kept the structure. Changed the model so a gateway object is injected by the controller; the AI's first version imported `fetch` directly into the model, breaking the "model has no network code" rule.
- **Why:** The same model must work with the Activity 3 demo gateway and the Activity 5 REST gateway.

### Entry 8 — Targeted DOM updates (Activity 3)
- **Asked:** How can tables refresh without clearing what the user typed in a form or search box?
- **AI gave:** Suggested re-rendering the whole page from a template on every event.
- **Kept / changed:** **Rejected** full re-render. Views now update only `#appointmentsTbody`, stat values and list containers. During review we also found and fixed a column-count mismatch between four different tables and one shared renderer.
- **Why:** Targeted updates are an explicit rubric requirement, and the mismatch would have produced broken tables in three portals.

### Entry 9 — Consolidation review (Activity 4)
- **Asked:** Audit all 16 pages, 3 stylesheets and 18 modules for palette drift, `!important`, shared navigation and MVC separation, then clean up the findings.
- **AI gave:** `scripts/audit-design.mjs`, `docs/ACTIVITY_AUDIT.md` and a first report listing three failures.
- **Kept / changed:** Kept the automated audit and the review table. Two reported failures came from palette colors mentioned in comments and the word "document" in a comment; we changed the checker to strip comments before testing. The genuine failure was `.is-hidden { display: none !important; }`; we removed the `!important` and rely on the ordered stylesheets.
- **Why:** The audit must be trustworthy: it should catch real theme drift without producing noise that makes students ignore it.

