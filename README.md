# SKITLY

An evidence-backed hackathon discovery platform for students. SKITLY searches the live web with TinyFish, checks published eligibility and registration information, and turns relevant opportunities into a searchable shortlist and calendar.

The interface combines an interactive WebGL pond with a procedural Three.js cherry blossom garden, translucent glass panels, responsive layouts, and light and dark themes.

## Features

- **Live discovery:** Search Devfolio, Unstop, Luma, Major League Hacking, Google Developer Groups, and Shaastra at IIT Madras.
- **Personalized results:** Match opportunities to institution, study year, team size, interests, event mode, region, and date window. Changing a profile re-ranks existing discoveries.
- **Eligibility with evidence:** Show eligible, likely eligible, not eligible, or unclear labels alongside the published wording and an explanation.
- **Registration verification:** Independently re-open registration pages, retain retrieval timestamps, and distinguish verified open, closed, and unverified results.
- **Transparent ranking:** Inspect the score breakdown and the reasons behind each recommendation.
- **Source visibility:** Follow actual discovery activity, coverage, access failures, and extraction limits as results stream in.
- **Planning tools:** Save events locally, compare up to three opportunities, and generate a participation timeline with schedule-overlap warnings.
- **Calendar and exports:** Browse event dates and registration deadlines; export CSV, JSON, or ICS files, or prepare a shareable digest.
- **Interactive presentation:** Pointer-responsive pond creatures, animated water, three-dimensional blossoms, drifting petals, persistent theme selection, and reduced-motion support.
- **Builder accounts:** Supabase Google sign-in, private onboarding profiles, cross-device shortlists, and private PDF resumes with short-lived download links.
- **Easy Apply:** Prefilled, editable application kits, copyable answers, private drafts, and self-reported submission tracking. Final submission happens on the official portal.
- **Event dossier:** Published submission requirements, team rules, judging, fees, meals, accommodation, reimbursement, and organiser contacts, with explicit gaps and source links.
- **Trip Radar:** Confirmed places, real map geometry, animated routes, arrival buffers, return comparisons, and known-cost budgeting. OpenStreetMap road estimates work without a paid maps key; Google transit requires separate activation.
- **Deadline reminders:** Opt-in queue, verified recipients, source rechecks, bounded retries, and a deployable Supabase email worker. Delivery requires deployment and a verified sender.

Event results are retrieved at runtime. The application does not ship with seeded listings or fabricated results.

## Technology

| Layer | Implementation |
| --- | --- |
| Frontend | JavaScript ES modules, semantic HTML, CSS |
| Visual rendering | Three.js, WebGL, Canvas 2D |
| Server | Node.js HTTP server |
| Validation | Zod |
| Web discovery | TinyFish Search, Fetch, and optional TinyAgent |
| Progress streaming | Server-Sent Events |
| Accounts and cloud persistence | Supabase Auth, Postgres with row-level security, private Storage |
| Maps | MapLibre / OpenFreeMap, Photon, OSRM; optional Google Maps and Routes |
| Email | Supabase Edge Function, Cron, Resend |
| Client persistence | Session storage and local storage |
| Tests | Node.js test runner |

## Getting started

### Prerequisites

- Node.js 22 or newer
- npm
- A TinyFish account and API credential for live discovery

### Installation

```bash
git clone https://github.com/rishithraswant-eng/skitly-.git
cd skitly-
npm ci
npm run build
```

### Configuration

Set the API credential in the server environment.

PowerShell:

```powershell
$env:TINYFISH_API_KEY = "YOUR_TINYFISH_API_KEY"
npm run dev
```

macOS or Linux:

```bash
export TINYFISH_API_KEY="YOUR_TINYFISH_API_KEY"
npm run dev
```

Open **http://localhost:52747**.

For local development, `launch.mjs` can read an existing TinyFish CLI credential from `~/.tinyfish/config.json` into the server process environment. The credential is never included in browser responses or copied into project files. `start.ps1` is an alternative Windows launcher.

| Variable | Purpose | Default |
| --- | --- | --- |
| `TINYFISH_API_KEY` | Authenticates server-side TinyFish calls | Existing local CLI credential, if available |
| `SKITLY_PORT` | Local server port | `52747` |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Public project configuration; owner policies protect private data | Optional |
| `REMINDER_WORKER_ENABLED` | Enable reminder scheduling after worker deployment | `false` |
| `GOOGLE_MAPS_BROWSER_KEY`, `GOOGLE_ROUTES_API_KEY` | Separate browser and server maps credentials | Optional |
| `GOOGLE_ROUTES_ENABLED` | Explicitly enable configured Google transit calls | `false` |

Copy `.env.example` to `.env.local` and fill in the needed values. `launch.mjs` loads `.env.local`; shell environment variables take precedence. The interface opens without a TinyFish credential, but discovery then reports that configuration is required. See [account, reminder and travel setup](docs/ACCOUNT_AND_TRAVEL_SETUP.md) for migrations, OAuth, worker deployment and API restrictions.

The server binds to loopback and never terminates another process to claim a port. Choose another port with `SKITLY_PORT` if necessary. This is a local application; public hosting requires a deployment configuration, authentication, HTTPS, and appropriate request limits.

## Discovery pipeline

1. Validate the student profile and selected sources.
2. Discover relevant source pages through TinySearch.
3. Read public listings and event details through TinyFetch, or use optional TinyAgent browser navigation.
4. Normalize supported published dates, preserve source links, and merge duplicates.
5. Compare explicit eligibility constraints against the profile.
6. Re-open registration pages independently before assigning verified-open status.
7. Rank results, stream progress, and provide planning and export tools.

### Extraction modes

**Smart mode**, the default, uses TinySearch and TinyFetch with conservative parsing of published text. It does not require a separate language-model API key. Standard scans read up to three initial listing or candidate pages and follow up to ten detail links per source; extended scans follow up to sixteen detail links.

**Browser mode** uses TinyAgent to navigate interactive pages and return structured details. It visits at most three listing pages and seeks five events in standard mode or eight in extended mode. Browser tasks consume wallet credits and depend on provider availability and policy. Provider rejections encountered during development are surfaced as source failures; browser mode is not guaranteed to succeed on every source.

Source tasks run with bounded concurrency and timeouts. A failed source does not stop other sources. Search results are cached briefly, and browser tasks can be cancelled.

## Ranking

Scores explain relative relevance; they are not probabilities of acceptance.

| Component | Maximum points |
| --- | ---: |
| Interest match | 35 |
| Eligibility | 25 |
| Preferred event mode | 10 |
| Deadline urgency | 10 |
| Verified registration | 10 |
| Published prize magnitude | 5 |
| Participation effort | 5 |
| **Total** | **100** |

Prize points use a capped logarithm of the first published numeric amount without currency conversion. Amounts in different currencies are therefore not directly comparable. Effort awards three points for online participation and two for an explicitly free entry fee. Unknown facts receive no associated points.

## Accuracy and limitations

- Only supported, explicitly published date formats are normalized. Pages without a confirmed event date are excluded from upcoming results and counted in coverage notes.
- Date-only values use Indian Standard Time. Date-only registration deadlines use the end of that day; published source wording remains available for review.
- Eligibility stays unclear when the extracted rules cannot establish a match. Users should confirm complete rules with the organiser.
- A reachable URL alone does not establish open registration. Verified-open status requires source evidence, a separate successful page read, an active invitation or countdown, and matching event context.
- Crawling is bounded, not exhaustive. Counts below the bounty target are reported with coverage and access limitations, rather than presented as proof that no other events exist.
- Source layouts and policies can change. Unsupported fields remain not stated instead of being inferred.
- Application kits do not submit registrations or establish acceptance. Travel estimates do not book tickets. Configured deadline emails are sent only after account opt-in and explicit reminder scheduling.
- Transit coverage and fares depend on the provider. Unknown fares are not free; lowest-known-fare labels compare only returned options in one currency. Public map services have no availability guarantee.

## Data handling

Guest discovery profiles, logs, unsaved events and application drafts use browser session storage. Guest shortlists and theme preferences use local storage. Signed-in profiles, saved events, application kits, travel preferences and email preferences use owner-scoped Supabase tables. Resumes use a private bucket. Browser sessions persist until sign-out. Precise route geometry and Google fare content are not saved to the database.

The server validates Supabase access tokens for account actions. Discovery jobs are isolated by authenticated user or a guest session identifier, with separate stream tokens. Recent jobs remain in memory and are pruned after an hour when subsequent scans start. Guest identifiers are appropriate for this loopback demo, not a substitute for authentication on a public deployment.

API credentials remain server-side. Temporary files, environment secrets, logs, and installed dependencies are excluded from version control. Synthetic test fixtures never enter production discovery results.

## Validation

```bash
npm run check
npm run build
npm test
```

The checks cover module syntax and 32 tests for eligibility, ranking, dates, provenance, safe exports, extraction, accommodation classification, timezone conversion, fare comparison, incomplete budgets and route decoding. SQL was parsed locally; remote migration execution and account isolation still need validation against the configured Supabase project. Email delivery and Google transit need external credentials and live acceptance testing.

A useful live demonstration is to run all six sources, inspect source coverage and registration evidence, switch between team and solo profiles, compare saved events, and export a calendar file.

## Project structure

```text
skitly/
|-- server.mjs          Local HTTP server and scan API
|-- launch.mjs          Environment configuration and startup
|-- tinyfish.mjs        Discovery, source tasks, and verification
|-- extract.mjs         Supported published-text extraction
|-- start.ps1           Windows launcher
|-- dist/
|   |-- index.html      Application structure
|   |-- app.js          Views and interactions
|   |-- app.css         Glass interface and responsive styling
|   |-- domain.js       Shared eligibility, ranking, and exports
|   |-- garden.js       Procedural Three.js blossom scene
|   |-- pond.js         Interactive pond creatures
|   |-- water.js        WebGL water surface
|   |-- assets/         Local visual assets
|   |-- account.js      Auth, onboarding, private resume and reminders
|   |-- extras.js       Event dossier and application kits
|   |-- travel-ui.js    Map rendering and trip planning
|   `-- vendor/         Three.js, Supabase and MapLibre with licenses
|-- cloud.mjs           Token validation and reminder scheduling
|-- travel.mjs          Geocoding and provider routing
|-- enrichment.mjs      Published event dossier extraction
|-- supabase/           Migrations and deadline email worker
|-- docs/               Integration and deployment guide
`-- tests/              Domain, extraction, dossier and travel tests
```

## Asset provenance

The pond renderer, creatures, water shader, and generated pond-bed artwork are adapted from Rishith Raswant's existing PORTFOLIO project. These assets predate the hackathon sprint. The Radar application, TinyFish integration, and procedural blossom scene were developed in this workspace. Pre-existing assets should be disclosed and checked against the organisers' sprint-eligibility rules.

Three.js and Supabase browser libraries include their MIT licenses. MapLibre includes its BSD license in `dist/vendor/maplibre/`. Map attribution remains visible. Typography uses Google Fonts with system fallbacks. No license for the original application is implied by dependency licenses.

## Venue refresh and city transport search

The calendar displays a venue under each event name. Select **Refresh published venues** to reread organiser pages through TinyFish. Online events are labelled explicitly; unpublished or unreadable locations stay unknown. Refreshed locations are reused by event cards and details.

Trip Radar also has a separate city-to-city bus and train search. It uses TinyFish Search and Fetch to read supported published service rows from AbhiBus, redBus, ixigo and RailYatri without a Google Maps key. Results show service, stations or cities, departure/arrival clock times, class-specific or starting fare quotes, source evidence and retrieval time. A source may display a different date: these are planning candidates, not confirmed availability or bookable itineraries. Nearby stations and overnight/date ambiguity require review on the provider site. Road map geometry remains a driving estimate.

`npm run dev` starts the supplementary local service on an available port and writes an ignored runtime configuration file. If the main preview is already running, use `npm run enhancements` to start the service without stopping it, then refresh the page. The service is loopback-only, with restricted local origins, source limits and rate limits. It is not a public deployment configuration.

The optional **Fill demo details** profile action supplies explicitly labelled synthetic presentation data. Replace it before real applications.
