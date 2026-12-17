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

### Entry 10 — REST API design (Activity 5)
- **Asked:** Build an Express API that reuses the Activity 2 rules and can be consumed by the existing MVC views without rewriting them.
- **AI gave:** `server/app.js`, one router per resource, injected memory store, centralized error handler, and `client/js/modules/api-gateway.js` with the same method names as `demo-gateway.js`.
- **Kept / changed:** Kept the layering and gateway mirroring. Changed the AI's first `client/js/modules/api-gateway.js` draft, which called `fetch` directly inside each view; we routed every request through one gateway and added a health probe with a localStorage fallback for offline previews.
- **Why:** The rubric requires a client/server separation; keeping `fetch` in one module preserves the MVC boundaries established in Activity 3.

### Entry 11 — API verification (Activity 5)
- **Asked:** Test the REST layer without relying on MySQL credentials being available on every machine.
- **AI gave:** A `node:test` suite that starts Express on port 0 and calls the endpoints with `fetch`.
- **Kept / changed:** Kept the ephemeral-port approach. The first run exposed a real bug: `JSON.parse(undefined)` produced a 500 when a deleted appointment was fetched. We fixed the memory store's `clone` helper to preserve `null`/`undefined`, turning the response into the intended 404.
- **Why:** This is an example of a bug found by running the AI-assisted code rather than by reading it.

### Entry 12 — MySQL driver choice (Activity 6)
- **Asked:** How should the REST store be backed by MySQL while keeping the gateway contract from Activity 5?
- **AI gave:** Two options: an ORM such as Sequelize, or direct SQL through `mysql2`.
- **Kept / changed:** Chose direct `mysql2` with explicit SQL. Rejected the ORM because the rubric asks us to explain the code, and an abstraction layer would hide the queries and transactions. Added `SELECT ... FOR UPDATE` around check-in and queue calls.
- **Why:** The team can explain every query, and queue operations remain atomic.

### Entry 13 — Session storage (Activity 6)
- **Asked:** Where should the login token be stored in the browser?
- **AI gave:** A `localStorage` token sent in an `Authorization` header.
- **Kept / changed:** **Rejected.** Used an HttpOnly JWT cookie with `SameSite=Lax` and `credentials: 'same-origin'` in the API gateway.
- **Why:** `localStorage` is readable by any script on the page; an HttpOnly cookie reduces the impact of an XSS mistake. The AI answer also would have required rewriting every gateway call.

### Entry 14 — Role-aware redirect (Activity 6)
- **Asked:** After login, how should each role land on the right dashboard?
- **AI gave:** Store the role in `localStorage` and read it on the next page.
- **Kept / changed:** Used the role returned by `/api/session`, which is derived from the signed cookie, and added `dashboardFor(role)` in the controller.
- **Why:** The client should not be able to grant itself a role by editing browser storage.

### Entry 15 — Final documentation layout (Submission)
- **Asked:** Turn the supplied ITPFE 1 DOCX template into a finished project document without losing its section numbers or instructor rubric.
- **AI gave:** A structured HTML version of the template with title page, numbered sections, tables, code blocks, figure placeholders, certification, and the blank instructor evaluation page.
- **Kept / changed:** Kept every template heading and rubric row. Replaced all placeholder text with project-specific explanations and embedded the six real screenshots.
- **Why:** The grader can compare every team's submission against the same headings.

### Entry 16 — PDF export (Submission)
- **Asked:** Export the finished documentation and peer evaluation to PDF on a machine without LaTeX or a PDF library.
- **AI gave:** Use headless Edge with `--print-to-pdf`, `--no-pdf-header-footer`, and an A4 print stylesheet.
- **Kept / changed:** Kept the approach. Added page breaks, avoided splitting table rows, and used relative screenshot paths so the HTML source stays editable.
- **Why:** The PDF is reproducible with tools already installed, and the HTML source remains in the repository.

### Entry 17 — Peer evaluation draft (Submission)
- **Asked:** Prepare one peer evaluation form from each member's point of view using only evidence in the repository.
- **AI gave:** Five rating forms with evidence columns, strengths, improvement notes, self-reflection, and signature lines.
- **Kept / changed:** Kept the structure but added a preparation note requiring each member to review, confirm, and sign before submission; no personal opinions were invented as facts.
- **Why:** The forms satisfy the submission requirement without claiming that absent members signed or submitted them.

### Entry 18 — Render deployment (Deployment)
- **Asked:** How can the backend and frontend both be deployed when the instructor requires both?
- **AI gave:** Separate static-site and API deployments, or one Express service serving static files plus `/api`.
- **Kept / changed:** Chose one Render Node web service because Express already serves the frontend; added a Blueprint with a private MySQL service and a safe initializer.
- **Why:** A single origin avoids CORS and cross-site cookie problems, and the initializer seeds only an empty database so redeploys do not erase data.

### Entry 19 — Free-only Blueprint correction (Deployment)
- **Asked:** Verify the project before deployment without using paid instances, paid databases or paid external services.
- **AI gave:** A Blueprint containing a free web service plus a paid MySQL private service.
- **Kept / changed:** **Rejected the paid database.** The corrected `render.yaml` defines one free web service using the existing `DB_DRIVER=memory` option. The MySQL implementation and schema were left intact; external MySQL is documented as an optional, approval-required step.
- **Why:** The user did not authorize paid services, and Render does not offer free MySQL. Free-only deployment is honest about data resets, while preserving all FACET code and database work for a later authorized upgrade.

### Entry 20 — Tutorial video replacement (Submission)
- **Asked:** Replace the placeholder tutorial notice and MP4 path with the supplied recorded walkthrough.
- **AI gave:** Copy the supplied MP4 to `client/assets/video/facet-overview.mp4`, remove the notice from the page generator, regenerate all pages, and update the media documentation.
- **Kept / changed:** Used the supplied 45-second HD video and kept the existing WAV narration and English WebVTT captions. Changed documentation rows that still called the MP4 a placeholder or said ffmpeg was unavailable.
- **Why:** The tutorial requirement now uses a real recorded video, and the submitted PDF no longer contradicts the shipped files.

### Entry 21 — Live Render URL (Deployment)
- **Asked:** Insert the supplied Render URL into the submission files after the Blueprint was applied.
- **AI gave:** Update `README.md`, the documentation title page, deployment notes, and the final checklist, then regenerate the PDF.
- **Kept / changed:** Recorded `https://facet-consultation-system.onrender.com` and verified `/api/health`, `/index.html`, `/login.html`, `/how-to-use.html`, the MP4 tutorial and the VTT captions over HTTPS. Kept `DB_DRIVER=memory` and the no-paid-services decision unchanged.
- **Why:** The deployed URL is now part of the submitted evidence, while the free-plan data-reset limitation remains honestly documented.

