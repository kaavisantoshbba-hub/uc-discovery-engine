# Urban Company Discovery Studio — current handoff

This build starts from UrbanCompany_Step3c.zip. It is not deployed.

## Implemented
- Shared blue theme, redesigned overview, source symbols and navigation.
- Slide-in evidence panel; filters and drafts retained when navigating.
- Immediate saved-report list updates; explicit manual Flash-Lite retry (no automatic extra model call).
- Shared request/error handling for the three approved AI modes.
- Separate hypothesis verdict with exact-source quotation validation and conservative H1 timing checks.
- Golden-20 paired-label import/scoring button. Human label pairs are not supplied; no accuracy score invented.
- Ranking rows without sufficient evidence no longer have numbered positions. Existing scores unchanged.
- Backend retrieval/filter policy separated into backend/retrieval.mjs; hypothesis checks in backend/hypothesis.mjs.

## What was verified
Backend and frontend Node checks pass. Browser checks passed for evidence search/reset, retained filters, review panel, mocked AI success/error, explicit fallback controls, H1 verdict display, classifier controls and immediate saved reports. Real record 1412 regression is tested: switching after UC failure is not support for choosing a known provider first. Browser QA was interrupted before the final full-page/mobile pass. Real model calls and golden-20 accuracy have NOT been tested for this build.

## Files to edit
ui/shell.html, ui/core.js, ui/styles.css, ui/studio.js; workbench.js, flows.js, problems.js; backend/*.mjs.
Run python3 build.py after edits. index.html and dist/index.html are generated outputs.
Run npm test for checks. No dependencies required for tests.

## Preview and deployment
Open index.html for local code-based features; live AI requires Cloudflare.
Use npm run dev for a local static preview. npm run preview:qa is explicitly FAKE test responses, never real analysis; tests/preview-server.mjs is not deployed by the Worker. Test answers are clearly labelled QA fixture.
Replace the existing project contents in GitHub and let Cloudflare rebuild. Keep wrangler.jsonc, dist/ and backend/ together. No secrets are included. Existing Cloudflare secrets remain in Cloudflare.
wrangler.jsonc model names and rate limit were preserved exactly from the supplied ZIP. Confirm model availability in your account during live testing. NVIDIA is not implemented.

## Preserved inputs
records.json, backend/data.mjs, backend/survey.mjs, backend/rubric.mjs, backend/rubric-v1.5.txt, audit.json and wrangler.jsonc match the supplied ZIP byte for byte.

## Remaining work
Complete desktop/mobile QA after deployment; run one request per AI feature and evaluate against independently labelled examples. H1 checks are conservative pattern/quote checks, not proof of semantic accuracy. Saved work remains browser-local. No public deployment or real-provider reliability claim is made.
