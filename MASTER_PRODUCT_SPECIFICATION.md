# Tennis Growth 2.0 Product Specification, TG2 014 Addendum

## Connected customer lifecycle

Account → Role → Business Profile → Assessments → My Plan → Expert Reviews → My Progress → Notifications.

Onboarding is not a separate database concept. It creates the core account context and Business Profile used by the operating system.

## Onboarding rule

Only request information with a downstream purpose.

Keep initial onboarding short. Enrich Business Profile progressively later.

## New versus returning customer

New customers:
Welcome → Create Account → Onboarding → Home.

Returning customers:
Welcome → Sign In → Home, unless onboarding was never completed.

## Security rule

Never expose service-role credentials in browser code.

Production user-owned data must be protected with Row Level Security.

## Current test-mode rule

Until the Supabase connection is explicitly configured and tested, TG2 014 must identify itself as test mode and must not claim cross-device persistence, email verification or live authentication.
