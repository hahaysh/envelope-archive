# WaglNet Archive — validation landing page

Static, English, single-page landing site for **WaglNet Archive**: bulk export of completed
Docusign eSignature envelopes into one ZIP (signed PDFs + Certificates of Completion + CSV +
manifest + reconciliation report).

Published with GitHub Pages from this repository's `main` branch (root):

**https://hahaysh.github.io/envelope-archive/**

This page is the measurement instrument for Gate 2 of the product plan: 20 waitlist signups
within 14 days of going live.

## Source of truth

The page is developed in the work workspace at
`products/item-11-docusign-archive/site/` (with 33 tests in `products/item-11-docusign-archive/tests/`).
This repository holds a copy for publishing. **Edit there, then copy again — do not edit here
and expect the change back in the workspace.**

Refresh this repository from the source:

```bash
rsync -a --delete --exclude .git \
  /path/to/products/item-11-docusign-archive/site/ ./ \
# README.md is not part of site/; restore it if --delete removed it
```

## Waitlist form

`assets/site.js` has one integration point near the top — the live configuration posts to a
Google Form owned by the account (`WaglNet Archive — early access waitlist`):

```js
var WAITLIST_ENDPOINT =
  "https://docs.google.com/forms/d/e/1FAIpQLSeOBJuEjo3r0Pc0PzrisuR75AOjZplGZKHNhfQSApQVz09EIQ/formResponse";
var WAITLIST_FIELDS = {
  email: "entry.184570001",      // Work email
  plan: "entry.1766228261",     // Plan interest
  source: "entry.68197929"      // Source (path + utm/ref)
};
var CONTACT_EMAIL = "hahaysh@gmail.com";
```

* Google Form backend (`WAITLIST_FIELDS` set) → form-encoded `no-cors` POST to `/formResponse`.
  The browser cannot read the result, so the page confirms on a network-level success only;
  the entry ID mapping must be refreshed if the form's questions are ever deleted or re-added
  (read them from the published form's HTML, `FB_PUBLIC_LOAD_DATA_`).
* JSON endpoint (Formspree, Cloudflare Worker, …) → `fetch` POST with
  `{email, plan, page, source, submitted_at, utm_*}` and a real success/failure distinction.
* `WAITLIST_ENDPOINT` empty → the form does **not** claim a signup; it asks the visitor to email
  the contact address instead, and keeps the draft in their own browser only.
* Changing the form means changing the responder URL, the three entry IDs, and `privacy.html`
  (which names Google LLC as the processor).

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Landing page (pricing $29 / $99 / $299, comparison, FAQ, waitlist) |
| `privacy.html`, `terms.html` | Privacy notice and terms |
| `assets/site.js` | Waitlist form + small page behaviour |
| `assets/style.css` | All styling, no external fonts |
| `assets/og-card.png`, `assets/favicon.svg` | Social card and icon |
| `sitemap.xml`, `robots.txt` | Absolute URLs point at the GitHub Pages address |

No third-party scripts, fonts, or analytics are loaded. Keep it that way: the privacy notice
says so.

## History

* 2026-12-15 — first publish. Absolute URLs moved from the placeholder `waglnet.com/docusign-archive`
  (domain not registered) to the GitHub Pages address; contact address changed from
  `hello@waglnet.com` to a real mailbox; the unconfigured-waitlist message no longer claims a
  signup that would reach no one.
* 2026-12-15 (later) — waitlist wired to the Google Form; `privacy.html` now names Google LLC as
  the form processor. Verified end to end from the live page: a submission appeared in the form's
  responses within seconds.
