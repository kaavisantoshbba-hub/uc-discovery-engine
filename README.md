# Urban Company Discovery Engine — research build 05

Open index.html in Chrome. This standalone file embeds the public-review dataset and a limited, coded survey export. No key or installation is needed for local tools. Not publicly deployed.

## Current capability status

| # | Capability | Implemented | Remaining verification / limitation |
|---|---|---|---|
|1|Research Briefing|Verified counts, recent saved investigations, review and interview totals|Live findings and final redesign|
|2|Research Investigator|Local retrieval; AI search plan, bounded retrieval, citation checks, saved reports and human review|Live provider and retrieval-quality evaluation|
|3|Hypothesis Testing|H1–H7 prompts, independent counter-query and separate human support/contradiction assessments|Live model quality checks|
|4|Research Gap Finder|Rule gaps, interview checklist, mixed-evidence AI analysis route|Live analysis and coverage validation|
|5|Smart Evidence Search|Text/metadata filters, ISO-date validation, blank/duplicate filters, pagination|Full accessibility and mobile checks|
|6|Behaviour & Segment Comparisons|Group counts and within-group percentages|Only available metadata; no invented segments|
|7|Customer Decision Intelligence|Survey decision journey and saved interview evidence|Actual booking dates where research supplies them|
|8|Survey & Interview Analysis|Coded survey counts and timing flags; local participant notes; opt-in primary AI analysis|Real interviews and live analysis|
|9|Cross-source Triangulation|Separate source coverage and survey matches; mixed-corpus AI route|Live interpretation and human validation|
|10|Problems & Emerging Themes|Evidence candidates, saved human notes and reviewable AI theme reports|Live theme validation|
|11|Opportunity Ranking & Challenger|Transparent human-input score, saved comparisons, separate challenger route|Validated inputs and live challenger; score is not impact|
|12|Live Feedback Analyser|v1.5 validation, exact text, human review, explicit Lite retry|Live model connection and paired golden evaluation|
|13|AI Evaluation Centre|Paired-field scoring, scope-set comparison, run comparison, retrieval/tool-choice scoring|Real independent human/AI labels and workflow answer keys|
|14|Bias & Blind Spot Detector|Source roles, imbalance, missing-category and timing checks|Independent geographic/eligibility validation|
|15|Workflow & Evidence Log|Activity history, corrections, readable HTML/JSON exports, workspace backup/restore|Public shared log and durable hosted storage|
|16|Evidence Lens|Original review/survey/interview text, metadata, source links and separate human assessments|Semantic claims still need human review|

All sixteen have an entry point, but this is an implementation checkpoint, not sixteen finished production AI features. The customer MVP remains a separate, undecided product.

## Data handling

- Master workbook unchanged. 1,561 records, unique IDs, nine sources. Exact duplicate text IDs 1191 and 1398 retained.
- Review text and IDs were checked against the workbook. Imported labels are not independent ground truth.
- Survey export contains response codes and selected categorical answers only; no names/contact details, city, household identifiers or free-text reasons. There are 46 submitted rows and 22 marked Qualified. Qualification is imported, not independently verified.
- Five qualified responses give conflicting time-window answers; two report a full window and no return. The survey excludes InstaHelp follow-up, while the brief allows any-category follow-up. No population retention rate is calculated.
- Platform icons are simplified symbols; Voxya and ConsumerComplaints.in use letter badges. Icons are embedded and work offline.
- Counts represent records, not people. No individual feedback volume proves retention or causal impact.
- H1 covers a known provider or DIY. Existing workbook classifications are unchanged.

## Connecting AI — later, with guidance

The proposed package hosts frontend assets and the backend together on one Cloudflare Worker. This keeps API calls on the same origin. It is a simplification of the earlier Pages + separate Worker proposal, not a claim of deployment.

1. Confirm a model accessible in your Google AI Studio account. Check current quotas, pricing and data-use terms. The configured model IDs are gemini-3.8-flash and gemini-3.5-flash-lite; confirm access in the target project. Free quota is not assumed.
2. Put the confirmed primary and fallback model IDs in GEMINI_MODEL and GEMINI_FALLBACK_MODEL in wrangler.jsonc. Keep GEMINI_API_KEY as a Cloudflare secret, never in this file or frontend.
3. Confirm the rate-limit namespace ID is unused in your Cloudflare account. The configured three requests/minute is an illustrative protective limit, not a provider quota. It is approximate per Cloudflare location, not a strict global spending cap. Configure provider quotas as well.
4. With Wrangler installed, local setup uses a gitignored .dev.vars containing GEMINI_API_KEY. Hosted setup uses `npx wrangler secret put GEMINI_API_KEY`. Do not paste the key into chat.
5. Deploy only after configuration review, then test one question, invalid evidence, no evidence, rate limits, timeouts and mobile layout. This build has not made real provider calls.

Backend requires same-origin requests, key, model and limiter; missing configuration fails closed. It plans searches, retrieves at most 30 public records with source diversification; primary/mixed modes add qualified coded survey records and explicitly included interview notes, uses a bounded input budget, and validates cited IDs. Quotations come from the dataset. Semantic correctness still needs human/golden-set evaluation. Origin checking is not authentication; this is a public-demo backend proposal, not private multi-user access control. No caching or durable usage monitoring is implemented yet. The /api/status endpoint reports configuration presence without returning secrets.

The full v1.5 rubric is bundled and used as the classifier system instruction. Only its six teaching examples are supplied to the classifier; no golden-set labels are used as teaching examples. The v1.0 rubric has not been substituted. Live provider validation is pending.

## Verification

- JavaScript syntax and embedded JSON checks passed.
- Desktop browser: source drill-down, segment comparisons, local retrieval, survey timing flags, evaluation using synthetic paired labels, theme retrieval, opportunity calculation, triangulation, missing-backend fallback and overview rendering checked.
- Backend tests: retrieval cap/uniqueness, empty retrieval, invalid citations, findings without evidence, missing configuration, cross-origin rejection, rate-limit response, unknown-mode rejection, mocked two-stage model flow and exact-source citation reconstruction passed.
- Synthetic test evaluation is not a reported AI score. No real provider connection, mobile browser test, full accessibility audit or independent research validation has been completed.

Run backend tests: `node backend/test.mjs`.

## Files

- index.html — standalone app; authoritative frontend deliverable
- dist/index.html — identical hosted asset
- workbench.js — readable extended-tool source embedded in the HTML
- records.json / audit.json — data export and original audit
- backend/worker.mjs / backend/data.mjs — backend adapter and fixed corpus
- backend/test.mjs — mocked backend verification
- wrangler.jsonc — proposed deployment configuration, no secrets

Source references checked December 7, 2026:
https://ai.google.dev/api/generate-content
https://ai.google.dev/gemini-api/docs/structured-output
https://ai.google.dev/gemini-api/docs/api-key
https://developers.cloudflare.com/workers/configuration/secrets/
https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/

## Build 04 changes and corrections

- Full v1.5 rubric from Pasted text(3).txt, confirmed against Pasted text(4).txt, is wired into the feedback backend. Strict allowed-label and cross-field checks are shared with the frontend. Scope is an array; commas inside “Refund, redo or warranty” are preserved.
- Important correction: the 32 blank Evidence Type cells are 31 Not Relevant and 1 Unclear. They correctly follow v1.5. The earlier missing-data warning was wrong and has been replaced; no workbook labels changed.
- The general New theme rule and teaching Example 6 conflict on a pricing-rule explanation. This remains a visible rule gap, not a silently edited rule.
- Source/category filters now constrain both local and backend research retrieval. Date filters exclude rows without an unambiguous ISO date and do not treat review dates as booking dates.
- Feedback successful-output rendering and correction logging require a real backend response; server flow was tested with a mocked provider. Browser checks covered the unconnected-provider fallback and date filter.
- Evaluation Scope normalization handles comma-containing canonical labels; JSON arrays are recommended.


## Build 05 workflow pass

- Features first; the lavender-and-black visual design is unchanged pending the final redesign.
- Investigations can be saved, reopened, reviewed finding by finding and exported. Evidence assessments remain separate from imported labels.
- Saved interview notes use participant codes; inclusion in an AI request is opt-in. Survey and public-review denominators remain separate.
- Primary, mixed-source, gap, theme and opportunity-challenger modes now share the bounded backend workflow. Every cited ID is checked against retrieved evidence; displayed quotes come from source records. This checks traceability, not semantic correctness.
- Provider quota/transient errors offer an explicit Try with Flash-Lite action. No silent model switch; authentication failures do not trigger a retry offer. Trace data records the attempted model and stages. Both models still need real evaluation.
- Workspace backups merge validated reports, evidence assessments, interviews and history. Conflicting interview IDs and altered original quotations are rejected. Browser storage is local and can fail; warnings ask for export. This is not durable cloud storage.
- Readable HTML Evidence Log export and evaluation-run comparison are available. A public Evidence Log link still requires publishing a reviewed export.
- Automated verification passed with mocked provider responses, including quota fallback, exhausted Lite, auth failures, primary citations, rubric constraints, report quotation integrity and unknown-ID rejection. Browser checks also covered hypothesis prompt switching, primary survey journeys and invalid interview entry. These are not live AI quality scores.
- No real provider secret, deployment, golden-set result or production-readiness claim is included.

Build: `python build.py`. Checks: `node backend/test.mjs` and `node frontend-test.mjs`.
Additional files: `flows.js` connects workflows; `backend/provider.mjs` handles Gemini responses; `backend/survey.mjs` holds the de-identified coded survey; `backend/rubric-v1.5.txt` preserves supplied rules.

## Model routing (free-tier plan)
- Research Investigator, Hypothesis Testing, Opportunity Challenger and Live Feedback Analyser use `GEMINI_MODEL` (3.8 Flash).
- Gap Finder, Themes, Survey and Interview Analysis and Triangulation use `GEMINI_FALLBACK_MODEL` (Flash-Lite) by default.
- If the main model is unavailable or at its limit, the page retries once on Flash-Lite and labels the answer. The Live Feedback Analyser adds that Flash-Lite has not been checked against the Golden 20.
- An identical question already answered in the same browser is shown from the saved answer and uses no AI request.
- Free-tier limits seen in AI Studio on 7 Dec 2026: 3.8 Flash 20 requests a day (5 a minute); 3.5 Flash-Lite 500 a day (15 a minute). Each research question makes 2 calls.
