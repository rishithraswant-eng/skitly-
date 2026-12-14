# Accounts, email reminders and Trip Radar

The application code is implemented. Account persistence needs the database migrations and Google provider configuration. Email delivery additionally needs a deployed worker, verified sender and schedule. Google transit additionally needs enabled APIs and restricted keys. Road routing works independently of Google transit.

## 1. Database

In the teammate-owned Supabase project, open SQL Editor and run each file once, in order:

1. `supabase/migrations/202612140001_core.sql`
2. `supabase/migrations/202612140002_reminder_queue.sql`

If the first migration was already applied, run only the second. Both use transactions. Do not copy policy statements into an unrelated existing production schema. The first creates profiles, saved events, application kits, notification preferences, reminders, travel preferences and a private resumes bucket. The second enables owner-scoped reminder creation with verified email, opt-in, freshness and queue limits.

The teammate can own the project regardless of who owns the GitHub repository. Use an authorised collaborator account rather than sharing a password.

## 2. Local environment

Copy `.env.example` to `.env.local`. Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Keep `SKITLY_PORT=52747` for the current OAuth configuration. Run `npm ci`, `npm run build`, then `npm run dev`. Existing active servers are never stopped automatically. If this port is occupied by the current preview, use that preview; a changed backend requires a separately chosen port and matching OAuth configuration.

Only public project configuration and the restricted browser maps key are returned by `/api/config`. TinyFish credentials, email credentials and server routing keys stay server-side. `.env.local` is ignored by Git. Supabase service-role keys and Google OAuth client secrets do not belong in browser code.

## 3. Google sign-in

In Google Cloud, choose a team project. Under Google Auth Platform configure Branding, an External audience, and the team as test users while the app is in testing. Request only `openid`, `email` and `profile`. Create a Web application OAuth client.

For the current project use:

- Authorised JavaScript origin: `http://localhost:52747`
- Authorised Google redirect URI: `https://emockoynrtiothgjygjl.supabase.co/auth/v1/callback`

In Supabase Authentication, enable Google under Sign In / Providers. Enter the OAuth client ID and client secret there. In URL Configuration set Site URL to `http://localhost:52747` and allow `http://localhost:52747/`. Add exact HTTPS production URLs when deploying. The app uses PKCE and exchanges the returned code for a session.

Test sign-in, onboarding, refresh, sign-out and a second account. Verify that each account sees only its own profile, saved events, application drafts and PDF. Check anonymous REST requests cannot retrieve private rows. Local SQL parsing does not establish remote policy correctness.

Official guide: [Supabase Google sign-in](https://supabase.com/docs/guides/auth/social-sign-in/auth-google).

## 4. Profiles and application kits

Onboarding covers name, preferred name, verified email, optional phone, institution, degree, branch, year, graduation year, city, country, timezone, optional age band, skills, interests, languages, experience, biography, GitHub, LinkedIn, portfolio, private PDF resume, team preferences and reusable answers. Date of birth, home address, identity documents and banking details are not default fields.

Use an event's Prepare application button to edit prefilled answers, inspect published requirements, copy individual fields, download an answer kit and save a private draft. Final review and submission happen on the official portal. The status is self-reported; opening a portal does not mark an application submitted.

## 5. Deadline email worker

The code is in `supabase/functions/deadline-mailer/`. It sends only scheduled reminders to the signed-in user's verified email. It rechecks opt-in and rereads the published deadline through TinyFish immediately before sending. Missing or changed deadlines are not silently accepted. Two jobs are claimed per invocation to fit a small Edge Function runtime, with ten-minute recovery locks and at most three attempts. A stable Resend idempotency key protects repeated sends.

### Configure and deploy

1. Create a Resend account and verify a sender domain. Set `MAIL_FROM` to a verified address such as `SKITLY <reminders@your-domain.example>`.
2. In Supabase Edge Functions Secrets add `RESEND_API_KEY`, `MAIL_FROM`, `TINYFISH_API_KEY`, and a random `REMINDER_WORKER_SECRET` of at least 32 characters. Do not paste secrets into chat or commit them. Supabase supplies `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the function runtime.
3. Install/use the official Supabase CLI, log in, and deploy from the repository:

```bash
npx supabase functions deploy deadline-mailer --project-ref emockoynrtiothgjygjl
```

`supabase/config.toml` uses custom-secret authentication for this endpoint. Every request must contain `X-Worker-Secret`; requests without the configured secret fail. No browser should call this worker directly.

4. Invoke it through Supabase's function tester using POST, the secret header and body `{"dry_run":true}`. Expect a successful response with `dry_run:true`; this sends no email.
5. Enable the `pg_cron` and `pg_net` extensions in Supabase. Store the exact same worker secret in Supabase Vault with name `skitly_reminder_worker_secret`. Then apply `supabase/schedule-reminders.sql` once. The schedule invokes the worker every minute and resolves the secret from Vault. It is separate from any local Node process.
6. Inspect function logs and `cron.job_run_details`. After successful deployment and scheduling, set `REMINDER_WORKER_ENABLED=true` in the local server environment. The existing server must be restarted on an available, explicitly chosen port or updated during a planned restart; do not terminate other active apps.
7. Sign in, opt in under the profile's Deadline emails section, save, run fresh discovery, and select an event's Remind me button. Choose a lead time still in the future. Confirm the queue row and delivery after its scheduled time. Test cancellation and disabling opt-in. No delivery test has been performed without these credentials.

To stop scheduling, run `select cron.unschedule('skitly-deadline-emails');`. Users can cancel individual pending reminders and disable future emails in their profile. The worker checks that preference again before delivery. The provider's acceptance ID establishes send acceptance, not inbox delivery; inspect provider delivery logs for delivery or bounce status.

Official references: [scheduled functions](https://supabase.com/docs/guides/functions/schedule-functions), [function secrets](https://supabase.com/docs/guides/functions/secrets), [Resend send API](https://resend.com/docs/api-reference/emails/send-email).

## 6. Travel providers

Without Google credentials, Trip Radar uses Photon for place search, OpenFreeMap / OpenStreetMap for the map and OSRM for road geometry, distance and driving duration. Users confirm ambiguous locations. Geolocation is requested only through the explicit location button. These public demonstration services have no availability guarantee. Road estimates contain no live traffic, bus/train timetable or fare information.

For transit:

1. In a Google Cloud project enable Maps JavaScript API and Routes API; establish billing and budgets explicitly with the team.
2. Create a browser key restricted to Maps JavaScript API and exact approved website referrers, including the local origin for development.
3. Create a separate server key restricted to Routes API. In production, restrict it to the server's outbound IP where supported.
4. Set `GOOGLE_MAPS_BROWSER_KEY`, `GOOGLE_ROUTES_API_KEY`, and `GOOGLE_ROUTES_ENABLED=true` in the server environment, then launch the updated backend using the agreed available port.
5. Sign in before transit requests. Test a supported route and date, an unavailable journey, missing fares, return times and API quota failures.

The app switches to Google Maps when displaying Google route content. It compares returned transit alternatives and includes available legs, departure/arrival times, fares and route geometry. Coverage depends on date, region and operator. Bookable seat inventory is not established. Fares are compared only in matching currencies and only among returned options. Registration, lodging and last-mile costs stay unknown until explicitly supplied. Additional budget entries are user estimates. Saved trips contain planning preferences, not Google route geometry, schedules or fares.

Official references: [transit routes](https://developers.google.com/maps/documentation/routes/transit-route), [Routes policies](https://developers.google.com/maps/documentation/routes/policies), [OpenFreeMap](https://openfreemap.org/quick_start/).

## 7. Event dossier

The dossier rereads the actual event page and extracts published participation, team, submission, judging, allowed tools, intellectual property, check-in, fees, deposits, prizes, meals, lodging, reimbursement and contact information. Every displayed excerpt links to its source and records retrieval time. Accommodation distinguishes provided, paid, explicitly not provided and not stated. Unknown facts need organiser confirmation. Extraction of supported headings does not guarantee every linked PDF or dynamic registration form has been read.

## 8. Deployment limits

The Node app currently binds to loopback. Public hosting needs an explicit network and HTTPS configuration, production OAuth URLs, persistent scan infrastructure and shared abuse/usage controls. Do not expose the loopback demo unchanged. Provider secrets must be configured through deployment secrets. Complete two-user RLS, live Google sign-in, email delivery and transit acceptance tests after external setup; unit tests cannot replace those checks.
