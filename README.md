# MOCOF Renovation Studio

[Live site](https://mocof-renovation-studio.vercel.app) · [GitHub repository](https://github.com/Chen-maker-pen/mocof-renovation-studio)

A business website and online design studio for an interior design and renovation company in Kuala Lumpur and the Klang Valley. Customers can browse services, starting prices in RM, completed projects and FAQs, estimate their budget, plan their layout in 2D/3D, and send an enquiry that reaches the team by WhatsApp and webhook.

## Screenshots

![Homepage](docs/screenshots/homepage.png)

| Starting prices in RM | Cost estimator |
| --- | --- |
| ![Packages](docs/screenshots/packages.png) | ![Cost estimator](docs/screenshots/estimate.png) |

| Design studio · 2D plan | Design studio · 3D view |
| --- | --- |
| ![2D plan](docs/screenshots/design-studio-2d.png) | ![3D view](docs/screenshots/design-studio-3d.png) |

| Project gallery | Quote request | Mobile |
| --- | --- | --- |
| ![Projects](docs/screenshots/our-work.png) | ![Enquiry form](docs/screenshots/enquire.png) | ![Mobile](docs/screenshots/mobile.png) |

## Before going live

1. **Company details:** edit `static/business.js`: legal name, SSM number, CIDB grade, WhatsApp number, phone, email, address, social links, service areas. Empty fields are hidden, so nothing fake is shown.
2. **Prices and claims:** review the packages, estimator rates, warranty period, promises and FAQ answers in the same file so they match how you work.
3. **Enquiries:** set up a webhook so every lead is recorded. See [docs/ENQUIRIES.md](docs/ENQUIRIES.md) (Google Sheet + email alert in about 10 minutes).
4. **Domain:** if you use your own domain, replace `mocof-renovation-studio.vercel.app` in `static/index.html` (canonical and Open Graph tags), `static/privacy.html`, `static/robots.txt`, `static/sitemap.xml` and `website` in `business.js`.

## Business website

- Homepage sections: commitments strip, services, RM starting-price packages, what every project includes, cost estimator, 6-step process, project gallery with photo viewer, studio call-to-action, FAQ, enquiry form and footer.
- Cost estimator with Klang Valley rates per sq ft by property type and scope, plus kitchens and bathrooms rebuilt. Customers can send the estimate with their enquiry.
- Enquiry form with Malaysian phone validation, PDPA consent and spam protection. Submissions get a reference number (`ENQ-YYMMDD-XXXX`), are posted to `LEAD_WEBHOOK_URL`, and can continue on WhatsApp with all details prefilled.
- Customers can send their design from the studio's review step; the room size and item list are attached to the enquiry.
- PDPA privacy notice (`/privacy.html`), LocalBusiness and FAQ structured data, meta and Open Graph tags, `robots.txt`, `sitemap.xml`, favicon and web manifest.

## Design studio features

- Convert uploaded floor-plan images into reviewed editable wall drafts: crop building margins, set metres/feet, detect thick orthogonal lines or trace manually, then inspect full-height 3D geometry. Detection requires review; openings and furniture are added separately.

- Reference gallery with 25 design concepts, six completed-home collections and 93 photo previews.

- Guided floor-plan → style → furnish → review workflow.
- 15 editable sample templates: six furnished rooms, six room outlines and three whole-house concepts.
- 20 planning symbols: beds, sofas, desks, cabinets, kitchen and bathroom fittings.
- Draw partitions and named rooms; add doors and windows to outer boundaries or partitions.
- Multiple non-overlapping wall openings shared between the 2D and 3D models.
- Drag furniture to place/move it, rotate through handles or angle controls, and delete with undo/redo.
- Fixed furniture dimensions; sample dimensions are explicitly illustrative.
- Three.js orbit, inside view, room navigation and automatic rotation.
- Distance/area measurements, reference-image calibration, annotations and grouping/alignment.
- SVG and editable JSON export, wall-measurement CSV import and quotation-readiness checks.
- Per-visitor browser project saving on the hosted site; SQLite version storage when running locally.
- Optional Python AI editing endpoint with proposal review, geometry validation and fixed-size safeguards. **Live AI is disabled on the hosted site.**

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Vanilla JavaScript (no framework or build step), HTML5, CSS3 |
| 2D floor plans | SVG editor with metre-based geometry, undo/redo, measurements |
| 3D studio | [Three.js](https://threejs.org) with OrbitControls (vendored in `static/vendor`) |
| Backend / API | Python 3.12 standard library (`http.server`), no third-party packages |
| Data | SQLite locally; product catalog from CSV/JSON in `data/`; customer projects in browser `localStorage` |
| Enquiries | `/api/enquiry` with validation and rate limiting → JSON webhook (Google Sheets, Make, Zapier, Slack) + WhatsApp click-to-chat |
| Hosting | Vercel (static site from `static/` + Python serverless function `api/index.py`) |
| SEO | Meta and Open Graph tags, schema.org `HomeAndConstructionBusiness` and `FAQPage` JSON-LD, sitemap, robots.txt |
| Testing | Python `unittest`, Node test scripts, Playwright for browser checks |

The frontend and 3D viewer share one metre-based project model. The backend validates room boundaries, opening overlap and furniture sizes. Quotation requests carry structured item data and review flags; final prices come from the team after site measurement.

## Run locally

```sh
python3 server.py
```

Open `http://127.0.0.1:8765`. No Python packages are required. Python 3.12 is recommended for consistency with the hosted runtime.

```sh
python3 -m unittest discover -p 'test_*.py'
```

PDF reference import additionally requires Poppler's `pdftoppm` locally. The hosted site accepts PNG, JPEG and WebP reference images.

## Deploy to Vercel

Import this repository into Vercel. Use **Other** as the framework preset, leave the build command empty, and retain the checked-in `vercel.json`. The output directory is `static`; `api/index.py` serves the product catalog and quotation-validation API.

The hosted API keeps only a disposable catalog in `/tmp`. Project JSON is stored in each visitor's `localStorage`, not in a shared server database. Production use would require authenticated accounts, durable storage, approved supplier pricing and server-side project ownership controls.

## Project description

> Built an interactive 2D/3D renovation planner using JavaScript, SVG, Three.js and Python, with editable room geometry, fixed-size furniture placement, door/window modelling, undo/redo, project persistence and validated quotation handoffs.

Cost estimates and package prices are indicative. Final prices come from an itemised quotation after site measurement; the studio is not an architectural certification service.

## Third-party code

Three.js and OrbitControls are distributed under the MIT license. See `static/vendor/LICENSE` and `THIRD_PARTY_NOTICES.md`.

## Environment variables (Vercel)

| Variable | Purpose |
| --- | --- |
| `LEAD_WEBHOOK_URL` | Where each enquiry is POSTed as JSON. Required on Vercel to record enquiries. |
| `LEAD_WEBHOOK_SECRET` | Optional shared secret sent with each enquiry. |
