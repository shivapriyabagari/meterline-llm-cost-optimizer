# meterline-llm-cost-optimizer

Meterline is a free LLM cost-analyzer for engineering teams and founders who want a defensible answer before switching models. It turns plain-English or structured workloads into deterministic monthly and annual savings estimates with public shareable reports.

## Screenshots

Capture these screens from the deployed app:

1. Landing page
2. Workload analyzer
3. Optimization report

Demo video: add the unlisted hosted demo link here after recording.

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, select **Start with your workload**, then complete the four steps: model and usage, task and quality, optimization, and review. Your report is calculated from the values you entered. Manual entry works without AI credentials; AI suggestions are optional.

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Server-only key for plain-English intake |
| `INTAKE_MODEL` | Optional intake model; default `gpt-4.1-nano` |
| `LLM_DAILY_CAP_USD` | Daily LLM allowance, capped at `$5` |
| `NEXT_PUBLIC_APP_URL` | Public deployment URL |
| `SUPABASE_URL` | Optional Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service key |
| `RESEND_API_KEY` | Optional Resend key |
| `RESEND_FROM` | Optional verified sender |

Deploy with `npm run build && npm start`, or use Vercel.

To persist reports and leads between deployments, create a Supabase project, run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL editor, and set `SUPABASE_URL` plus `SUPABASE_SERVICE_ROLE_KEY` on the server. Without Supabase, public report links contain the validated, non-PII workload needed to reproduce the estimate. Saving an email requires Supabase; email delivery additionally requires Resend configuration.

Deployed URL: add the public Vercel/Netlify URL here after deployment.

## Decisions

1. Next.js App Router keeps LLM keys and lead handling behind server route handlers.
2. AI is isolated to intake extraction; all cost math is deterministic.
3. Zod validation rejects malformed LLM output before it reaches the UI.
4. Savings levers run sequentially and cannot be charged twice.
5. Supabase plus in-memory fallback allows local use and durable production storage.
You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# meterline-llm-cost-optimizer
