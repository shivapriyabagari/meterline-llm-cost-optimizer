"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Report } from "@/lib/cost-engine";

export default function ReportClient({ id }: { id: string }) {
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [saved, setSaved] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");
  const [shareMessage, setShareMessage] = useState("");

  useEffect(() => {
      const workloadToken = new URLSearchParams(window.location.search).get("w");
      const query = new URLSearchParams({ id });
      if (workloadToken) query.set("w", workloadToken);
      fetch(`/api/reports?${query.toString()}`)
        .then(async (response) => ({ response, payload: await response.json() }))
        .then(({ response, payload }) => response.ok ? setReport(payload) : setError(payload.error))
        .catch(() => setError("Could not load this report."));
  }, [id]);

  async function saveReport(event: React.FormEvent) {
    event.preventDefault();
    setEmailMessage("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId: id, email, company, role, spendBand }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not save your report.");
      setSaved(true);
      setEmailSent(payload.emailSent === true);
    } catch (error) {
      setEmailMessage(error instanceof Error ? error.message : "Could not save your report. Copy the public link instead.");
    }
  }

  async function copyReportLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareMessage("Public report link copied.");
    } catch {
      setShareMessage("Copy this report URL from your browser address bar.");
    }
  }

  if (error) return <main className="grid min-h-screen place-items-center bg-[#09111f] p-6 text-white"><div className="rounded-2xl border border-white/10 p-8 text-center">{error}<br/><Link className="mt-4 inline-block text-emerald-300" href="/analyzer">Create a report</Link></div></main>;
  if (!report) return <main className="grid min-h-screen place-items-center bg-[#09111f] text-white">Loading report…</main>;

  const lowSavings = report.monthlySavings < 50;
  const highSavings = report.monthlySavings > 1000;
  const leverTotals = report.lines.reduce((totals, result) => {
    totals.downgrade += result.leverSavings.downgrade;
    totals.caching += result.leverSavings.caching;
    totals.batch += result.leverSavings.batch;
    totals.routing += result.leverSavings.routing;
    totals.committed += result.leverSavings.committed;
    return totals;
  }, { downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 });

  return (
    <main className="min-h-screen bg-[#09111f] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/analyzer" className="text-sm text-emerald-300">← Build another analysis</Link>
        <header className="mt-7">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">Public optimization report</p>
          <h1 className="mt-3 text-3xl font-bold md:text-5xl">Your AI spend, unpacked.</h1>
          <button type="button" onClick={copyReportLink} className="mt-4 rounded-lg border border-white/15 px-4 py-2 text-sm text-slate-200 hover:bg-white/5">Copy public report link</button>
          {shareMessage && <p role="status" className="mt-2 text-sm text-slate-400">{shareMessage}</p>}
        </header>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          <Metric label="Current monthly spend" value={money(report.currentMonthly)} />
          <Metric label="Optimised monthly spend" value={money(report.optimizedMonthly)} accent />
          <Metric label="Potential annual savings" value={money(report.annualSavings)} />
        </section>

        {highSavings && <aside className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6">
          <h2 className="text-xl font-bold">This is a Meterline-scale opportunity.</h2>
          <p className="mt-2 text-sm text-slate-300">You could save more than $1,000/month. Meterline committed capacity assumes a flat 20% discount on list price.</p>
        </aside>}
        {lowSavings && <aside className="mt-6 rounded-2xl border border-sky-400/20 bg-sky-400/[0.07] p-6">
          <h2 className="font-bold">This stack is already fairly efficient.</h2>
          <p className="mt-2 text-sm text-slate-300">We found less than $50/month of defensible savings, so we won’t invent an opportunity.</p>
        </aside>}

        <section className="mt-7 space-y-4">
          {report.lines.map((result, index) => (
            <article key={result.line.id} className="rounded-2xl border border-white/10 bg-[#111d2e] p-5 md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div><p className="text-xs text-slate-500">LINE {index + 1}</p><h2 className="mt-1 text-xl font-bold">{result.currentModel.name} → {result.downgrade?.name ?? result.currentModel.name}</h2></div>
                <p className="text-right"><span className="block text-xs text-slate-400">Line monthly savings</span><span className="text-2xl font-bold text-emerald-300">{money(result.monthlySavings)}</span></p>
              </div>
              <p className="mt-3 text-sm text-slate-300">{result.reason}</p>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead className="text-xs uppercase text-slate-500"><tr><th className="pb-3">Option</th><th>Quality tier</th><th>Monthly cost</th><th>Trade-off</th></tr></thead>
                  <tbody>{result.options.map((option) => <tr className="border-t border-white/5" key={option.id}>
                    <td className="py-3 font-semibold">{option.name}</td><td>{option.tier}</td><td>{money(option.monthlyCost)}</td><td className="max-w-xs text-slate-400">{option.tradeOff}</td>
                  </tr>)}</tbody>
                </table>
              </div>
              <p className="mt-4 text-xs text-slate-500">Applied in order: {result.leverOrder.join(" → ")}. Savings are calculated sequentially to avoid double-counting.</p>
            </article>
          ))}
        </section>

        <section className="mt-7 grid gap-5 md:grid-cols-[1.25fr_.75fr]">
          <div className="rounded-2xl border border-white/10 bg-[#111d2e] p-6">
            <h2 className="text-lg font-bold">Savings by lever</h2>
            <div className="mt-5 space-y-4">
              {Object.entries(leverTotals).map(([name, value]) => (
                <div key={name}><div className="mb-2 flex justify-between text-sm"><span className="capitalize">{name === "committed" ? "Committed capacity" : name}</span><span>{money(value)}</span></div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full rounded-full bg-emerald-400" style={{ width: `${report.monthlySavings ? Math.max(2, value / report.monthlySavings * 100) : 0}%` }} /></div></div>
              ))}
            </div>
          </div>
          <aside className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-6">
            {saved ? <><h2 className="text-xl font-bold text-emerald-300">Your email is saved</h2><p className="mt-2 text-sm text-slate-300">{emailSent ? "The report link was sent to your inbox." : "Email delivery is not configured, but your public report link is ready to copy."}</p></> :
            <><h2 className="text-xl font-bold">{highSavings ? "Capture the remaining savings" : "Save this report"}</h2><p className="mt-2 text-sm text-slate-300">Email is optional and is never shown in the public URL.</p>
              <form onSubmit={saveReport} className="mt-5 space-y-3">
                <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className="input" />
                <input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company (optional)" className="input" />
                <input value={role} onChange={(event) => setRole(event.target.value)} placeholder="Role (optional)" className="input" />
                <select value={spendBand} onChange={(event) => setSpendBand(event.target.value)} className="input"><option value="">Monthly LLM spend</option><option>&lt;$1k</option><option>$1k–$10k</option><option>$10k–$100k</option><option>$100k+</option></select>
                <button className="w-full rounded-xl bg-emerald-400 px-4 py-3 font-bold text-[#09111f]">{highSavings ? "Ask Meterline to contact me" : "Save my email"}</button>
              </form>{emailMessage && <p role="alert" className="mt-3 text-sm text-amber-200">{emailMessage}</p>}</>}
          </aside>
        </section>
      </div>
    </main>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return <div className={`rounded-2xl border p-5 ${accent ? "border-emerald-400/30 bg-emerald-400/[0.07]" : "border-white/10 bg-[#111d2e]"}`}><p className="text-sm text-slate-400">{label}</p><p className={`mt-3 text-3xl font-bold ${accent ? "text-emerald-300" : ""}`}>{value}</p></div>;
}

function money(value: number) {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}
