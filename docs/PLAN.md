# Autocut: build plan

## Architecture
- `src/engine`: pure TypeScript. Script schema (zod), timeline compiler (script + audio lengths -> frames), warnings, similarity. No React, fully unit tested. One source of truth for timing.
- `src/remotion`: compositions. The browser Player and the render worker import the same components, so preview equals export.
- `src/app`: Next.js App Router: marketing, editor, account, admin, API routes.
- `src/server`: server-only services (auth, entitlements, credits, rate limits, LLM, TTS, Stripe, YouTube, moderation).
- `worker`: separate Node process. Claims jobs from Postgres (`for update skip locked`), renders with `@remotion/renderer`, uploads the MP4. Nothing renders inside a web request.
- `supabase/migrations`: schema, row level security, and the SQL functions that change credits.

## Data model
profiles, projects (script JSON + theme), assets, voice_clips, render_jobs, subscriptions, credit_ledger (append only), stripe_events (idempotency), demo_runs, rate_limits, youtube_connections (encrypted tokens), publications, reports, spend_events.

Clients can read their own rows and write only their own projects. Credits, jobs, subscriptions and spend are written by the server role only.

## Milestones
As in the brief, 1 to 10. Each ends with typecheck, lint, tests, build and a browser check, then a push.

## Open risks
- No third-party keys in the build environment: LLM, TTS, Stripe and YouTube cannot be verified live. They show a disabled state without keys.
- Remotion licence: free for individuals and companies of up to 3 people, paid above that.
- YouTube: unverified API projects get uploads locked to private until audited. MP4 download is the reliable path.
- Rendering cost and speed depend on the worker's CPU.
