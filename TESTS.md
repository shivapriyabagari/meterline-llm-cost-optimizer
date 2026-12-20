# Automated tests

Run all tests with `npm test`, type-check with `npm run type-check`, lint with `npm run lint`, and build with `npm run build`.

| File | Coverage | Run |
|---|---|---|
| `lib/cost-engine.test.ts` — current cost | Verifies input/output token math against the GPT-4.1 list price | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — model downgrade | Verifies the cheapest quality-qualified model is selected | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — frontier quality | Verifies frontier workloads only compare frontier-tier options | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — caching | Verifies repeated-prefix caching produces defensible savings | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — batch | Verifies batch pricing applies to eligible traffic | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — baseline vs batch | Confirms current spend excludes unimplemented batch savings | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — routing | Verifies routing uses the documented 30/70 assumption | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — committed capacity | Verifies the 20% Meterline discount is applied | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — no double count | Proves lever contributions sum to total savings | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — annual aggregation | Verifies monthly savings become annual savings | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — valid LLM JSON | Accepts a schema-valid extracted workload | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — invalid LLM JSON | Rejects malformed types and unknown task values | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — inferred intake fields | Preserves AI-inferred field names for user review | `npm test -- lib/cost-engine.test.ts` |
| `lib/cost-engine.test.ts` — workload limits | Rejects negative request counts | `npm test -- lib/cost-engine.test.ts` |
