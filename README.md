# RentGuard — Rental & PG Agreement Red-Flag Scanner (Frontend)

Next.js 14 (App Router) + TypeScript + Tailwind + Framer Motion.

A black, ambient-animated frontend for the RentGuard backend: photo/PDF upload →
OCR → PII redaction → risk score → clause-level highlights → missing-clause
detection → legal grounding → negotiation messages → comparison → benchmarks →
ELI5 mode → PDF export.

---

## 1. Quick start

```bash
npm install
cp .env.local.example .env.local
npm run dev          # http://localhost:3000
```

Production:

```bash
npm run build && npm start
npm run typecheck    # tsc --noEmit
npm run lint
```

**Out of the box it runs in demo mode** — every screen is fully populated from
bundled fixtures, so you can click through the whole product with no backend
running. Set `NEXT_PUBLIC_FORCE_MOCK=false` and point `BACKEND_URL` at your
FastAPI server to go live.

---

## 2. Wiring your backend (the only file you need to edit)

`src/lib/api.ts`. Two things:

### a) The base URL

By default the browser calls **`/backend/*`**, which `next.config.mjs` rewrites
to `$BACKEND_URL`. That keeps everything same-origin, so **you do not need CORS**.

```env
BACKEND_URL=http://localhost:8000     # server-side rewrite target
NEXT_PUBLIC_API_BASE=                 # leave blank to use the proxy
```

If your backend already has CORS enabled and you'd rather call it directly from
the browser, set `NEXT_PUBLIC_API_BASE=https://api.yourhost.com` and the rewrite
is bypassed.

### b) The endpoint map

Rename these to match your FastAPI routes. Nothing else in the app references
URLs directly — every component goes through this client.

```ts
export const ENDPOINTS = {
  health:      "/health",                      // GET
  analyze:     "/analyze",                     // POST multipart
  job:         (id) => `/analyze/${id}`,       // GET  (poll)
  report:      (id) => `/reports/${id}`,       // GET
  reports:     "/reports",                     // GET
  redact:      "/privacy/redact",              // POST { text }
  delete:      (id) => `/reports/${id}`,       // DELETE
  compare:     "/compare",                     // POST { report_a, report_b }
  benchmarks:  "/benchmarks",                  // GET ?city=&locality=&property_type=
  negotiation: (id) => `/negotiate/${id}`,     // POST { flag, tone }
  exportPdf:   (id) => `/reports/${id}/export.pdf`, // GET blob
  laws:        "/laws/search",                 // GET ?q=&state=
};
```

### Upload payload

`startAnalysis()` posts `multipart/form-data`:

| field           | type     | notes                                        |
| --------------- | -------- | -------------------------------------------- |
| `files`         | File[]   | repeated — one entry per page, in order      |
| `state`         | string   | `"Karnataka"`, `"Maharashtra"`, …            |
| `language`      | string   | `en` `hi` `kn` `mr` `ta` `te` `bn` `gu` `mixed` |
| `document_kind` | string   | `rental_agreement` `pg_agreement` `lease` `leave_and_license` |
| `locality`      | string   | optional, drives benchmarks                  |
| `monthly_rent`  | number   | optional                                     |
| `mode`          | string   | `standard` \| `eli5`                         |

### Response shapes

Fully typed in **`src/lib/types.ts`** — that file is the contract. The important
ones:

- `POST /analyze` → `AnalysisJob { job_id, status, progress, message?, report? }`
  The UI polls `GET /analyze/{job_id}` every 900 ms and routes to the report when
  `status === "done"`. If your backend is synchronous, just return the job with
  `report` populated and the UI skips polling entirely.
- `GET /reports/{id}` → `AnalysisReport`

**Critical detail:** `RedFlag.start` / `RedFlag.end` are **0-based character
offsets into `redacted_text`**. That's how clause highlights are anchored to the
exact words in the document viewer. If your backend returns spans, make sure they
index the *redacted* string you also return, not the raw OCR text — otherwise the
highlights land on the wrong words.

### Resilience

Every call is wrapped: if the backend is unreachable or returns non-2xx, the
client falls back to demo data and logs a warning. The nav badge shows
**Live backend** vs **Demo mode** so you always know which you're looking at.
No screen can render blank during a demo.

---

## 3. Routes

| Route               | What it is                                                                 |
| ------------------- | -------------------------------------------------------------------------- |
| `/`                 | Landing — hero verdict card, animated document preview, all 9 categories, missing-clause pitch, legal grounding, multilingual, negotiation, privacy, comparison, CTA |
| `/scan`             | Camera + drag-drop upload, context form, animated 5-stage pipeline progress |
| `/report/[id]`      | The report: score ring, verdict strip, privacy strip, 5 tabs               |
| `/dashboard`        | Report list, search, multi-select → compare, delete, retention notice      |
| `/compare`          | Two offers side by side + fair-baseline diff (`?a=<id>&b=<id>` deep link)   |
| `/benchmarks`       | Locality rent/deposit/maintenance benchmarks vs. the number you were quoted |
| `/privacy`          | The judges' "what about privacy?" answer: pipeline, redaction log, retention table, statutes, DPDP rights |

Report tabs: **Red flags** · **Document** · **Missing clauses** · **Terms &
benchmarks** · **Explain simply**.

---

## 4. Requirement → implementation map

| # | Requirement                     | Where                                                                       |
| - | ------------------------------- | --------------------------------------------------------------------------- |
| 1 | Risk score + clause highlights  | `ScoreRing`, `DocumentViewer`, `VerdictStrip`                               |
| 2 | 9 red-flag categories           | `lib/categories.ts` (labels, colours, icons, blurbs), `CategoryIcon`         |
| 3 | Missing-clause detection        | `MissingClauseCard` (dashed "ghost slot" + paste-in wording), `CompletenessMeter` |
| 4 | Local-law awareness / RAG       | `RedFlagCard` legal-basis cards, `PrivacyPage` statute index, `searchLaws()` |
| 5 | Multilingual                    | `LANGUAGES`, language picker, `Multilingual` section, `lang` tags in fixtures |
| 6 | Photo upload + Textract OCR     | `Dropzone` (`capture="environment"`, HEIC, multi-page), per-page OCR confidence |
| 7 | Negotiation assistant           | `NegotiationBlock` — message / counter-clause tabs, 3 tones, copy, WhatsApp, acceptance likelihood |
| 8 | Side-by-side comparison         | `/compare`, `compareReports()`, `FAIR_BASELINE`                              |
| 9 | Fair-rent & deposit benchmarks  | `/benchmarks`, `BenchmarkCard`, `getBenchmarks()`                            |
| 10| Privacy by design               | `PrivacyStrip` (redaction log inline on every report), `/privacy`, `redactText()` |
| 11| Explain-like-I'm-new            | `Eli5Panel` + `LandlordChecklist` (tickable, copy-all, WhatsApp)             |
| 12| Export                          | `downloadPdf()` → backend blob, else print-optimised `PrintSheet` → Save as PDF |

---

## 5. The animated background

`src/components/background/` — six stacked layers, all pure inline SVG/CSS/canvas,
**zero network requests**:

1. **`ContractBackground`** — orchestrator, `fixed inset-0 -z-10`, plus an SVG
   film-grain data URI.
2. **`GridFloor`** — teal/indigo/pink aurora glows, a perspective "desk grid"
   receding into black (floor + ceiling), and a vignette.
3. **`ParticleCanvas`** — a single `<canvas>` rAF loop: ink motes with proximity
   links, plus larger floating document glyphs (`§ ¶ ₹ ✎ ☰ ✓`). Gently repels
   from the pointer. DPR-capped at 2, pauses on `visibilitychange`.
4. **`FloatingSheets`** — parchment agreement pages drifting with parallax depth
   (far sheets are dimmer and blurrier). Each sheet is drawn with ruled clause
   lines, a folded corner, a **highlighted risky clause**, a **PII redaction
   bar**, a signature squiggle and a rubber stamp. Positions come from a seeded
   PRNG so SSR and first client paint match — no hydration flicker.
5. **`SignatureStrokes`** — cursive pen strokes that write themselves on a loop
   via `stroke-dashoffset`, staggered with long idle gaps.
6. **Scan line** — an OCR sweep (glow band + hairline) across the viewport every
   ~14 s on the `full` variant.

Two variants: `full` (marketing pages) and `calm` (denser surfaces — fewer
particles/sheets, no sweep).

Accessibility: everything is inside `.bg-fx`, which is fully hidden under
`prefers-reduced-motion` (see `globals.css`), and the canvas loop bails early on
that media query. All layers are `aria-hidden` and `pointer-events-none`.

---

## 6. Project structure

```
src/
├─ app/
│  ├─ layout.tsx            background + nav + footer shell
│  ├─ globals.css           theme tokens, .clause-mark, print sheet, reduced motion
│  ├─ page.tsx              landing
│  ├─ scan/ dashboard/ compare/ benchmarks/ privacy/
│  └─ report/[id]/page.tsx
├─ components/
│  ├─ background/           the 5 ambient layers above
│  ├─ ui/                   Button, Card, Badge, ScoreRing, Reveal, CategoryIcon
│  ├─ scan/                 Dropzone, AnalysisProgress
│  ├─ report/               DocumentViewer, RedFlagCard, MissingClauseCard,
│  │                        KeyTerms, Eli5Panel, PrivacyStrip
│  ├─ Nav.tsx  Footer.tsx
└─ lib/
   ├─ types.ts              ← the backend contract (edit shapes here)
   ├─ api.ts                ← endpoints + fetch client + mock fallback
   ├─ categories.ts         ← 9 red-flag families, severity bands, FAIR_BASELINE
   ├─ mock.ts               ← demo fixtures (3 distinct reports)
   └─ utils.ts              cn, formatINR, seeded, toLines/segmentLine (highlighting)
```

The text-highlighting logic lives in `utils.ts`: `toLines()` records each line's
absolute char offsets, and `segmentLine()` intersects a flag's `[start,end)` span
with the line to emit highlightable segments. That's why spans only need to be
character offsets — no bounding boxes required for the text view.

---

## 7. Scoring model

Documented in `mock.ts`. Findings carry severity weights (critical 8, high 5,
medium 3, low 1.5); missing protections weigh less (4/3/2/1). The penalty goes
through a saturating curve rather than being subtracted:

```
score = round(100 · K / (K + penalty))        K = 56
```

Straight subtraction collapses to the floor on any genuinely bad agreement (the
10-flag demo fixture hit penalty ≈ 210 and clamped to 3), which destroys
discrimination between "bad" and "catastrophic". The curve is monotonic, keeps a
clean document at 100, and lands a typical bad PG deal in the low 40s.

If your backend computes its own score, it wins — this model only drives demo mode.

---

## 8. Notes

- **No `next/font/google`.** Fonts are CSS variable stacks so `npm run build`
  works offline and nothing is fetched at build time.
- **PDF export** prefers your backend blob (`/reports/{id}/export.pdf`). If that
  returns nothing, it falls back to a hidden print-optimised `PrintSheet` and
  `window.print()` → "Save as PDF". No heavy client-side PDF dependency.
- **`.env.local` values used in JSX** (`NEXT_PUBLIC_AUTO_DELETE_DAYS`) are inlined
  at build time — rebuild after changing them.
- **HEIC** is accepted in the file picker; browsers vary on decoding it, so the
  backend/Textract path is the reliable one for iPhone photos.
