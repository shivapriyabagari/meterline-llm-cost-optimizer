# Architecture

## System diagram

```mermaid
flowchart LR
  U[Visitor] --> A[Analyzer UI]
  A -->|plain-English text| I[/api/intake]
  I -->|server-only key| L[LLM provider]
  L --> I
  I -->|Zod validation| A
  A -->|workload lines| R[/api/reports]
  R --> C[Deterministic cost engine]
  C --> R
  R --> P[Public report URL]
  U -->|email| LE[/api/leads]
  LE --> S[(Supabase)]
  LE --> E[Resend]
```

## Data flow

The user describes a workload or edits structured fields. Plain-English text goes only to `/api/intake`; the server calls the provider and validates JSON with Zod. The UI asks the user to review extracted values. A report request goes to `/api/reports`, where the cost engine applies downgrade, caching, batch, routing, and committed capacity sequentially. Public reports exclude email and company data.

## Stack

Next.js 16 and React 19 provide route handlers and public routes. TypeScript and Zod provide type and runtime validation. Vitest tests the engine and intake schema. Next.js Open Graph generation provides share cards.

## Cost and latency bounds

Intake is capped at 4,000 characters, times out after 12 seconds, and allows 20 requests per IP per day. The route reserves 700 output tokens for a rough cost estimate and hard-limits estimated key usage to at most $5 per process per day. Provider spend limits remain mandatory; multi-region deployments require Redis or Postgres counters.

## Scaling to 10,000 reports/day

Add Supabase/Postgres indexes, Redis shared rate limits and counters, queue transactional email, cache public report reads, and add CDN caching for report and OG routes. Run model and provider pricing refresh jobs separately from request handling.
