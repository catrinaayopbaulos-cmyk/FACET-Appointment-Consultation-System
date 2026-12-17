# Final submission checklist

## Complete in this workspace

- [x] Six activity tags: `activity-1` through `activity-6`.
- [x] Frontend built with HTML, CSS and vanilla JavaScript ES modules.
- [x] 16 responsive pages using the official FACET V2 palette.
- [x] Pure client logic, MVC, review audit, Express REST API, MySQL and auth.
- [x] `npm test`: 27 tests pass.
- [x] `npm run audit`: 16 pages, 3 stylesheets, 19 modules, 0 problems.
- [x] AI log with 18 recorded decisions, including rejected AI suggestions.
- [x] Template-based project documentation PDF (30 page objects).
- [x] Peer evaluation PDF with one form for each of the five members.
- [x] Real screenshots for Figures 1–6.
- [x] VS Code workspace file, settings and extension recommendations; open `FACET-Appointment-Consultation-System.code-workspace`.
- [x] Render Blueprint and safe database initializer for combined frontend/backend deployment.

## Requires the repo owner / members outside this workspace

- [x] Create the GitHub repository and set `origin`.
- [x] Insert the repository URL in `README.md` and `docs/PROJECT_DOCUMENTATION.html`, then regenerate the PDF.
- [x] Push `master` and all six tags from the repo owner's GitHub account.
- [x] Confirm that each member's commits appear under their own GitHub account; Al Shaikh Baguinsodon has no account and is documented in `AI_LOG.md`.
- [ ] Have each member review, confirm and sign the peer evaluation forms.
- [ ] Have each member sign the certification page, then regenerate the documentation PDF.
- [x] Paste the tagged commit links into section headers of `PROJECT_DOCUMENTATION.html` and regenerate the PDF.
- [ ] Deploy the combined frontend/backend web service on Render using `render.yaml`, then fill the deployed URL field.

## Local verification commands

```bash
npm install
npm test
npm run audit
npm run build:pages
npm start
```

Open `http://localhost:3000/index.html`. Sample password for seeded accounts: `Facet@2026`.
