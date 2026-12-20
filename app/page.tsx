import Link from "next/link";

const steps = [
  ["01", "Describe the workload", "Choose a provider and model, then enter monthly requests and average token counts."],
  ["02", "Set quality needs", "Tell us whether the task needs a frontier model or can use a lower-cost option."],
  ["03", "Add optimization details", "Estimate repeated prompt prefixes and requests that can wait for batch processing."],
  ["04", "Review your report", "See the current cost, qualifying model options, and savings levers before sharing."],
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#09111f] text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-400 text-lg font-black text-[#09111f]">M</span>
          <span className="font-bold">Meterline</span>
        </Link>
        <Link href="/analyzer" className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/5">Start analysis</Link>
      </nav>

      <section className="mx-auto max-w-6xl px-5 pb-16 pt-12 md:px-8 md:pb-24 md:pt-20">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-300">LLM cost optimizer</p>
          <h1 className="mt-5 text-5xl font-black leading-[1.02] tracking-tight md:text-7xl">Get a clear picture of your LLM costs.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">Enter your real workload, one step at a time. Compare model prices and see which savings opportunities fit your usage.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/analyzer" className="rounded-xl bg-emerald-400 px-6 py-4 font-black text-[#09111f] transition hover:bg-emerald-300">Start with your workload →</Link>
            <span className="text-sm text-slate-500">No account required · Manual entry always available</span>
          </div>
        </div>

        <section className="mt-16 border-t border-white/10 pt-8" aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="text-2xl font-bold md:text-3xl">How the analysis works</h2>
          <p className="mt-2 text-sm text-slate-400">You provide the inputs. Meterline calculates the estimate from those inputs.</p>
          <ol className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {steps.map(([number, title, copy]) => (
              <li key={number} className="rounded-2xl border border-white/10 bg-[#111d2e] p-5">
                <span className="text-xs font-bold tracking-widest text-emerald-300">{number}</span>
                <h3 className="mt-3 font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-6 text-slate-400">
          You can use manual entry without connecting an AI service. Estimates depend on the input values and listed model prices; test any model change against your own quality requirements.
        </div>
      </section>
      <footer className="border-t border-white/5 px-5 py-7 text-center text-xs text-slate-500">Meterline · AI cost intelligence</footer>
    </main>
  );
}
