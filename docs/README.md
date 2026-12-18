# Documentation index

## Final submission

| File | Purpose |
| --- | --- |
| `ITPFE_1_Project_Documentation_FACET.pdf` | Final team-supplied ITPFE 1 documentation PDF |
| `PROJECT_DOCUMENTATION.html` | Editable source following the template section numbers and instructor rubric |
| `PEER_EVALUATION.pdf` | Final team-supplied peer evaluation PDF for the five members |
| `PEER_EVALUATION.html` | Editable peer evaluation source |
| `FINAL_SUBMISSION.md` | Completion checklist and remaining external steps |

## Activity evidence

| File | Activity | Purpose |
| --- | --- | --- |
| `ACTIVITY_AUDIT.md` | 4 | Before/after review findings and strict design rules |
| `DESIGN_AUDIT_REPORT.md` | 4 | Generated report from `npm run audit` |
| `ACTIVITY_API.md` | 5 | REST layer, endpoints, middleware order and verification |
| `requests.http` | 5 | Ready-to-run endpoint requests including failure cases |
| `ACTIVITY_DB.md` | 6 | MySQL schema rationale, data model, auth and authorization |
| `RENDER_DEPLOYMENT.md` | Deployment | Verified free-only combined frontend/backend deployment on Render |
| `screenshots/*.png` | 1–6 | Real browser captures used as figures in the PDF |

The two submitted PDFs are the team's final supplied versions. Regenerating from
the editable HTML files would overwrite them.

Regenerate the PDFs after editing the HTML sources with headless Edge:

```bash
msedge --headless=new --disable-gpu --allow-file-access-from-files \
  --no-pdf-header-footer --virtual-time-budget=10000 \
  --print-to-pdf="docs/ITPFE_1_Project_Documentation_FACET.pdf" \
  "file:///.../docs/PROJECT_DOCUMENTATION.html"
```
