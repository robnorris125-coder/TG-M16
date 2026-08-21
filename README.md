# Tennis Growth 2.0

## TG2 Migration 014: Account, Onboarding and Connected User Journey

Protected rollback: **TG2 Migration 013A GitHub Corrected Input UX**

This build connects the front-end customer journey into the existing Tennis Growth operating system without pretending that live Supabase authentication is already active.

### What users can test now

- premium Tennis Growth welcome screen
- Create Account and Sign In routes
- safe local test-account mode
- short five-stage onboarding
- four role-specific experiences
- Business Profile populated from onboarding
- direct handoff into the existing Home experience
- returning-user sign-in flow in the same browser
- sign out
- existing journeys, plan, expert reviews and progress remain behind the account/onboarding guard

### Supabase-ready architecture

`backend-config.js` defines the connection boundary.

`account-service.js` contains the account adapter.

`SUPABASE_SCHEMA.sql` contains the proposed production tables and Row Level Security policies for:
profiles, business_profiles, assessments, plan_actions, expert_reviews, progress_records and notifications.

The public package contains **no Supabase service-role key and no hard-coded production credentials**.

### Important limitation

This is still a front-end test candidate.

Real cross-device accounts require the Supabase project URL and publishable key to be configured and the authentication/data adapter to be enabled and tested. TG2 014 deliberately does not claim those things are live.
