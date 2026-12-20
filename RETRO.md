# Retro

## 1. The hardest bug

The hardest risk was making the results look precise when model quality and provider prices were uncertain. I suspected the main bug would be visual, but the real bug was accounting: a downgrade, cache discount, batch share, routing, and committed capacity could each be applied to overlapping traffic. I found this by testing aggregate components against a simple $600 monthly baseline and comparing the sum of lever contributions with the total monthly decrease. The fix was an explicit remaining-cost baseline and a fixed lever order: downgrade, cache, batch, routing, committed capacity. Each lever subtracts only from the remaining baseline. This makes the report auditable and preserves the "don't invent savings" behavior. The test suite now asserts that the sum of contributions equals the measured monthly decrease.

## 2. A decision reversed

I initially considered letting the LLM choose models and calculate prices. I reversed that decision after seeing how easily a language model could produce a plausible but unverified recommendation. The intake endpoint now only extracts structured workload fields; Zod validates types and ranges, unknown models are rejected, and all cost work happens in pure TypeScript. This is slower to implement but much easier to test and explain. It also ensures that the AI can fail without disabling the tool.

## 3. Intake prompt evolution

An early version of the prompt used free-form text such as "list the workload details." It broke on an input like "A support bot at 40k chats/month on GPT-4.1, plus nightly 200k-ticket tagging." It returned a line for the first job and omitted the second because the parser had no stable schema. I changed the prompt to require a JSON object with an explicit `lines` array and enumerated task and quality values. I then added Zod validation and an unknown-model check. A second improvement was limiting the call to 700 output tokens and 12 seconds. This made the form fail predictably instead of hanging or accepting partial output.

## 4. AI coding tools

I used Copilot/Copilot CLI to inspect the starter, implement route handlers, write tests, and create documentation. I did not trust it with citations or customer claims; pricing pages and benchmark sources were kept in source-controlled Markdown for review rather than generated silently. I did not use it to invent customer conversations. It initially proposed `vitest@5`, which conflicted with the project's Node type package; I caught the peer-dependency conflict and pinned Vitest 3.2.4. It also wrote a first-pass engine where routing could overlap cache savings conceptually, so I rewrote routing around the remaining sequential baseline and added a no-double-counting test.

## 5. Self-rating

**Discipline: 7/10.** The implementation is scoped and documented, but the build log honestly records that most of the six-day window was not worked.

**Code quality: 8/10.** Core code is typed and tested, although production persistence needs a database migration and shared counters.

**Design sense: 8/10.** The interface is visually coherent and mobile-oriented, with clear report hierarchy and restrained color.

**Problem-solving: 8/10.** The sequential engine and fallback intake isolate the most important risks.

**Product thinking: 7/10.** The MVP is genuinely useful, but real customer conversations and deployment evidence would materially improve the GTM and lead form.
