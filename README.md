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

Open **http://localhost:52746**.

For local development, `launch.mjs` can read an existing TinyFish CLI credential from `~/.tinyfish/config.json` into the server process environment. The credential is never included in browser responses or copied into project files. `start.ps1` is an alternative Windows launcher.

| Variable | Purpose | Default |
| --- | --- | --- |
| `TINYFISH_API_KEY` | Authenticates server-side TinyFish calls | Existing local CLI credential, if available |
| `SKITLY_PORT` | Local server port | `52746` |

`.env.example` documents configuration names. Environment files are not loaded automatically. The interface can open without a credential, but discovery reports that configuration is required.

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
- The application does not submit registrations, send messages, make purchases, bypass access controls, or create background monitors.

## Data handling

Profiles, logs, and unsaved discoveries are kept in browser session storage. Saved event records and theme preferences use local storage. The server keeps recent scan jobs in memory and prunes completed jobs older than an hour when subsequent scans start. It does not write a profile or event database.

API credentials remain server-side. Temporary files, environment secrets, logs, and installed dependencies are excluded from version control. Synthetic test fixtures never enter production discovery results.

## Validation

```bash
npm run check
npm test
```

The checks cover module syntax and twenty tests for eligibility restrictions, profile-dependent ranking, expired events, conservative verification status, date normalization, duplicate provenance, URL validation, CSV formula protection, calendar formatting, and published-text extraction.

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
|   `-- vendor/         Locally served Three.js and its license
`-- tests/              Domain and extraction tests
```

## Asset provenance

The pond renderer, creatures, water shader, and generated pond-bed artwork are adapted from Rishith Raswant's existing PORTFOLIO project. These assets predate the hackathon sprint. The Radar application, TinyFish integration, and procedural blossom scene were developed in this workspace. Pre-existing assets should be disclosed and checked against the organisers' sprint-eligibility rules.

Three.js is distributed under its MIT license, included at `dist/vendor/THREE-LICENSE.txt`. Typography uses Google Fonts with system fallbacks. No license for the original application is implied by the third-party dependency license.
