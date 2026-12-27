# HomeTrust Phase 0 Architecture

**Product:** HomeTrust by TheArkitecktsHub  
**Market defaults:** Nigeria, NGN stored as integer kobo, `Africa/Lagos` for business scheduling  
**Status:** Architecture proposal; no application code, live integrations, or verification claims have been implemented.

## 1. Current repository

The repository has no tracked application files or existing framework conventions. This proposal establishes the initial structure for a Next.js App Router application. The supplied logo is a visual reference for the brand and should be added to the repository's public assets when the UI milestone begins.

## 2. Architecture

Use a modular Next.js application, with server components for read-oriented pages and server actions or route handlers for mutations and provider callbacks. Keep domain rules in server-only modules so they can be reused by actions, scheduled jobs, and webhooks.

```text
Browser / PWA
  └─ Next.js App Router (public pages, authenticated workspace, /admin)
       ├─ Server actions and route handlers (Zod input validation, authorization)
       ├─ Domain services (rent, listings, verification, bookings, payments)
       ├─ Supabase Auth + PostgreSQL (RLS) + private Storage
       ├─ Outbox / scheduled jobs ─ email and Nigerian SMS providers
       └─ Paystack (server-side initialization, signed webhook, verification)
```

### Boundaries and invariants

- Supabase Auth owns credentials and sessions. `profiles` stores application data; a user-editable profile field never grants administrator access.
- `user_roles` supports multiple roles. Organization membership and explicit permissions determine access to an organization's properties and tenants.
- PostgreSQL is the source of truth. Browser state is presentation state only; all financial, verification, moderation, and booking transitions are authorized and persisted on the server.
- RLS is enabled for user-facing tables. Server-side authorization is also required for privileged mutations. The service-role key is restricted to server-only code and migration/operations tooling.
- Store monetary amounts as integer kobo with an explicit currency. A payment attempt is not a payment: reconcile provider callbacks against a server-side verification result, amount, currency, and unique reference before creating a confirmed payment/ledger record.
- Use append-only audit and payment event records. Correct errors with compensating records rather than editing confirmed financial history.
- Private identity and property documents live in non-public Storage buckets. Download uses short-lived signed URLs issued only after a permission check.
- Queue notifications through a database outbox. Delivery workers retry idempotently and record provider response/failure without blocking the user's core transaction.
- Treat admin MFA, rate limiting, backups, retention, monitoring, and account deletion as launch requirements, not UI-only settings.

### Proposed application modules

`accounts`, `organizations`, `properties`, `tenancy`, `marketplace`, `verification`, `artisans`, `bookings`, `payments`, `subscriptions`, `notifications`, `disputes`, `admin`, and `audit`. Modules expose typed operations and own their validation and authorization rules. Avoid direct cross-module table writes from UI components.

## 3. Proposed database schema

Use UUID primary keys, `created_at`/`updated_at` timestamps where mutable, foreign keys, indexes for common filters, and checked status values or PostgreSQL enums. Prefer check constraints and lookup tables where status evolution is expected. All timestamps are `timestamptz`; display in the user's locale, while scheduled rent rules use `Africa/Lagos` unless the lease explicitly records another timezone.

| Area | Tables and key relationships |
|---|---|
| Accounts | `profiles (id -> auth.users)`, `user_roles (user_id, role)`, `organizations`, `organization_members (organization_id, user_id, permissions)`, `user_activity` (server-recorded activity for metrics) |
| Properties | `properties (owner_organization_id)`, `units (property_id)`, `property_authorizations (property_id, subject, evidence/status)`, `property_images (property_id, storage_path, sort_order)` |
| Tenancy | `leases (unit_id, rent_kobo, currency, billing_cycle, start/end, due-day, timezone, status)`, `lease_tenants`, `rent_invoices (lease_id, period, due_at, amount_kobo, unique lease+period+invoice_kind)`, `rent_payments (invoice_id, amount_kobo, channel, status, confirmed_by)` |
| Listings | `property_listings (property_id, publisher, moderation_status, published_at)`, `listing_amenities`, `saved_listings (user_id, listing_id unique)`, `viewing_requests`, `listing_reports` |
| Verification | `verification_cases (subject_type, subject_id, check_type, status)`, `verification_documents (case_id, private storage path)`, `verification_decisions (case_id, reviewer_id, decision, reason, decided_at)`. Decisions are history; current case status is derived/maintained transactionally. |
| Artisan services | `service_categories`, `artisan_profiles (user_id unique)`, `artisan_services`, `artisan_service_areas`, `artisan_portfolios` |
| Bookings | `service_requests`, `quotes (request_id, artisan_id, amount_kobo, expiry)`, `bookings (accepted quote, status)`, `booking_status_history`, `reviews (booking_id unique, reviewer_id)` |
| Payments | `payment_intents (unique reference, owner, amount, currency, purpose, status)`, `payment_transactions (provider reference, verified payload metadata, unique provider+reference)`, `ledger_entries (append-only, amount_kobo, account/category, source transaction)`, `settlements`, `refunds`, `webhook_events (provider event id unique, processing status)` |
| Plans and fees | `subscription_plans (versioned/configurable limits and prices)`, `subscriptions`, `platform_fees (effective dates and configured bounds)` |
| Operations | `notifications`, `notification_outbox`, `notification_deliveries`, `disputes`, `reports`, `audit_logs`, `admin_actions`, `notification_templates` |

### Core constraints and policy notes

- Unique invoice key per lease and billing period; invoice generation runs in a database transaction and is safe to retry.
- Payment records reference an intent and invoice where applicable. Prevent overpayment according to an explicit allocation policy; support partial payments through multiple verified payment records.
- Clients cannot set payment `confirmed`, verification `approved`, listing `published`, or admin authority. Use narrow server operations and database constraints/policies.
- Organization membership is checked for every property, unit, lease, and tenant operation. Tenant access follows explicit `lease_tenants` membership.
- Reviews require a completed booking and the associated customer; unique booking constraint permits one review.
- Admin access uses a protected server-side authorization source (initially a database-controlled admin grant managed outside public profile editing), with scoped staff permissions and MFA. Every sensitive action records actor, target, timestamp, and bounded before/after metadata.
- Public listing queries return only approved/published listings and intentionally public profile fields. RLS and storage policies deny access by default.

### Migration sequence

1. Extensions, shared timestamp/updated-at utilities, and enums/lookups.
2. Profiles, roles, organizations, memberships, and admin grants.
3. Properties, units, leases, tenants, invoices, payments, and financial constraints.
4. Listings, viewing requests, and reports.
5. Verification cases/documents/decisions and storage policies.
6. Artisan profiles, categories, requests, quotes, bookings, and reviews.
7. Payment intents, webhook idempotency, ledger, subscriptions, and fees.
8. Notifications/outbox, disputes, audit logs, analytics views, and supporting indexes.
9. Enable and test RLS table-by-table; use seed data only in local/development environments and label it as sample data.

Each migration should be reversible where practical, reviewed with its RLS policies, and applied through Supabase CLI in local/staging before production.

## 4. Initial folder structure

```text
.
├── app/
│   ├── (public)/                 # home, listings, artisans, pricing, trust, legal
│   ├── (auth)/                   # login, register, recovery, callback
│   ├── (workspace)/              # user dashboard and domain pages
│   ├── admin/                    # separately authorized admin experience
│   └── api/                      # provider webhooks and narrowly scoped endpoints
├── components/
│   ├── ui/                       # shared accessible primitives
│   ├── layout/
│   └── forms/
├── features/                     # domain UI, schemas, and typed operations by module
├── lib/
│   ├── auth/                     # session and authorization helpers
│   ├── supabase/                 # browser/server clients; service client server-only
│   ├── env.ts                    # validated environment configuration
│   ├── payments/                 # provider adapter and reconciliation
│   ├── notifications/
│   └── observability/
├── supabase/
│   ├── migrations/
│   ├── seed.sql                  # development-only fixtures
│   └── config.toml
├── public/                       # brand assets and PWA icons
├── tests/                        # unit, integration, and end-to-end suites (later phase)
├── .env.example
├── next.config.ts
├── package.json
└── README.md
```

## 5. Environment configuration

The checked-in `.env.example` lists variable names only. Local secrets belong in an ignored `.env.local` or a secret manager; never put service-role or provider secrets in `NEXT_PUBLIC_*` variables.

| Variable | Exposure | Purpose |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public | Canonical app URL for links and callbacks |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase publishable/anonymous key; RLS remains mandatory |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Restricted administrative server operations; avoid using for routine user queries |
| `PAYSTACK_SECRET_KEY` | Server only | Test key in non-production; production only after launch gates |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | Public | Paystack publishable key, if client checkout requires it |
| `PAYSTACK_WEBHOOK_SECRET` | Server only | Signature verification configuration, if distinct from provider secret |
| `EMAIL_PROVIDER_API_KEY` | Server only | Transactional email provider credential |
| `EMAIL_FROM` | Server only/config | Verified sender identity |
| `SMS_PROVIDER_API_KEY` | Server only | Nigerian SMS provider credential |
| `SMS_SENDER_ID` | Server only/config | Approved sender identity |
| `CRON_SECRET` | Server only | Authenticate scheduled task endpoints |
| `SENTRY_DSN` | Public or server by SDK setup | Error reporting; configure with data scrubbing |

Validate required values and URL/key formats at startup with Zod. Local development can run without optional provider credentials; related functions must report unavailable rather than pretending to send or charge.

## 6. Business-critical questions / launch gates

These choices affect policies, money movement, legal disclosures, or irreversible production configuration. Keep them configurable or unlaunched until resolved:

1. **Organizations and roles:** Can an individual landlord also belong to agencies? Which exact property/unit/tenant permissions can an agency member receive, and who can invite or remove members?
2. **Rent accounting:** At what point does a lease become billable? How are mid-period starts, proration, grace periods, late fees, overpayment, allocation across invoices, and lease termination handled?
3. **Payment flow:** Does Paystack pay landlords directly or to a platform-controlled merchant before settlement? Which supported product and settlement model is approved for the business and applicable Nigerian rules? No escrow or custody behavior is assumed.
4. **Fees and plans:** Confirm provisional plan prices, taxes, commission base, refund/cancellation rules, fee caps, and when paid features become active.
5. **Verification:** Define acceptable identity/property evidence, reviewer scopes, retention/deletion periods, appeals, and whether/where physical inspections are offered. A check must not be represented as legal title assurance.
6. **Service operations:** Confirm supported launch states/LGAs, artisan onboarding, quote expiry, cancellation/refund/dispute rules, and customer completion confirmation.
7. **Communications and compliance:** Select providers, consent language, retention policies, data-controller details, and the lawful review process for Nigerian data protection obligations.
8. **Administration:** Identify initial platform administrators and MFA requirements; define scoped staff duties and emergency access/audit review.

## 7. Phase 0 implementation checklist

- [ ] Confirm open business rules above or record explicit launch defaults.
- [ ] Initialize Next.js App Router, strict TypeScript, Tailwind, and accessible component primitives.
- [ ] Add lint/format scripts, environment validation, and a minimal CI check.
- [ ] Add Supabase local configuration and migrations for accounts, organizations, and core rent entities.
- [ ] Establish server/browser Supabase clients and secure auth callback/session handling.
- [ ] Add RLS policy tests/design review before exposing tables to the application.
- [ ] Add private storage bucket policies for verification documents.
- [ ] Add structured logging/error reporting with sensitive data scrubbing.
- [ ] Document local setup, migration/seed commands, provider test-mode setup, and deployment environment separation.
- [ ] Add supplied logo to `public/` with appropriate accessible text/alt behavior when the shell UI is implemented.
- [ ] Keep Paystack, email, and SMS in test/development modes until credentials and business approval are supplied.

## 8. External services and required access

- **Supabase:** project URL and publishable key for client setup; service role only for server-side administrative operations. Local Supabase CLI/Docker can be used for development.
- **Paystack:** test secret/public keys and webhook configuration for test-mode payment work. Production activation requires verified settlement design, business account configuration, reconciliation, refund process, and legal review.
- **Email:** provider account, API key, verified sending domain/from-address, and templates.
- **SMS:** Nigerian gateway account/API key, approved sender ID, and consent/opt-out policy.
- **Hosting/source control:** GitHub repository permissions and Vercel or compatible project configuration when deployment setup begins.
- **Operations:** monitoring project/DSN, backup policy, and authorized administrator identities.

No external credentials are present or required to review this design. The next milestone after review is repository bootstrap and the first account/organization migrations, followed by rent-domain migrations and RLS review.
