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

