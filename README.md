# HomeTrust by TheArkitecktsHub

HomeTrust is a Nigeria-first property and rent management application. This repository currently contains the initial web foundation and landlord workspace flow: Supabase account access and recovery, organization setup, property/unit creation, and draft lease creation with validated NGN amounts and overlap checks. Marketplace, payment collection, invoice generation, notifications, and admin operations are not enabled yet.

## Requirements

- Node.js 20.9 or newer
- npm
- A Supabase project for authenticated and persisted workspace functionality

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Apply the SQL migrations under `supabase/migrations` to a development Supabase project (or use the Supabase CLI local stack), in filename order.
4. In Supabase Auth, set the site URL to `http://localhost:3000`. The migration's local configuration disables email confirmation for local development; use verified email flows in hosted environments.
5. Run `npm run dev` and open `http://localhost:3000`.

No database seed data is required. Empty states represent actual absence of records. The sample workspace preview on the public homepage is explanatory product copy, not financial or customer data.

## Commands

- `npm run dev` — local development server
- `npm run lint` — ESLint
- `npm run typecheck` — strict TypeScript check
- `npm test` — unit tests
- `npm run test:e2e` — Playwright browser tests (install browser with `npx playwright install chromium` if needed)
- `npm run build` — production build

## Current behavior and limits

- Email/password registration, sign-in, and password recovery use Supabase Auth sessions in server-managed cookies. Signup confirmation depends on the Supabase Auth project settings.
- Creating an organization, property with units, and draft lease is persisted through transactional PostgreSQL functions that check the signed-in identity, organization membership, unit ownership, and lease date overlap.
- Organization membership and tenant lease visibility are protected by RLS. Rent payment and invoice tables are read-only to clients; trusted payment and billing workflows are not implemented.
- The admin route, MFA, tenancy onboarding, lease/invoice creation, Paystack, email, and SMS are planned follow-up milestones. No test payment or external message is sent by this version.
- Do not use this foundation to collect production payments until the provider settlement model, refund and dispute handling, legal disclosures, and server-side reconciliation have been reviewed and implemented.

## Database and security notes

Migrations are under `supabase/migrations`. The first migration creates account, organization, property, unit, lease, invoice, rent payment, and audit foundations. It enables RLS and grants authenticated users only the table operations needed by the current app. Sensitive state transitions remain server-side work for later milestones. A production migration should be tested on a staging project and reviewed before application.

## Next milestones

1. Add tenant invitations, lease create/renew/terminate flows, invoice schedule generation, and offline payment verification.
2. Add listing and verification workflow with private storage and reviewer audit trail.
3. Add artisan services, quotes, bookings, and eligible reviews.
4. Add Paystack test-mode initialization, signature-checked idempotent webhook processing, reconciliation, and notification outbox; only activate after business and security gates.
