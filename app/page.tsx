
"use client";

import { useState } from "react";

const stats = [
  {
    title: "Current monthly spend",
    value: "$12,450",
    change: "+8.2%",
    icon: "💳",
  },
  {
    title: "Potential monthly savings",
    value: "$4,280",
    change: "34.4%",
    icon: "💰",
  },
  {
    title: "AI requests this month",
    value: "248.5K",
    change: "+12.5%",
    icon: "⚡",
  },
  {
    title: "Models analyzed",
    value: "12",
    change: "Across 6 providers",
    icon: "🤖",
  },
];

const models = [
  { name: "GPT-4o", provider: "OpenAI", cost: "$4,250", status: "Current" },
  { name: "Claude Sonnet", provider: "Anthropic", cost: "$3,820", status: "Alternative" },
  { name: "Gemini Flash", provider: "Google", cost: "$1,940", status: "Recommended" },
  { name: "DeepSeek Chat", provider: "DeepSeek", cost: "$1,120", status: "Alternative" },
];

const navigation = [
  "Overview",
  "Workload Analyzer",
  "Model Comparison",
  "Optimization",
  "Reports",
];

export default function Home() {
  const [active, setActive] = useState("Overview");

  return (
    <div className="min-h-screen bg-[#0b1020] text-white">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#10172a] p-6 md:flex md:flex-col">

          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-xl font-bold text-black">
              M
            </div>
            <div>
              <h1 className="text-xl font-bold">Meterline</h1>
              <p className="text-xs text-gray-400">AI Cost Intelligence</p>
            </div>
          </div>

          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <button
                key={item}
                onClick={() => setActive(item)}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm transition ${
                  active === item
                    ? "bg-emerald-400/15 text-emerald-300"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="mt-auto rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold">Need help?</p>
            <p className="mt-2 text-xs text-gray-400">
              Find opportunities to reduce your AI spending.
            </p>
            <button className="mt-4 text-sm text-emerald-300">
              Contact support →
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 p-5 md:p-9">

          {/* Header */}
          <header className="mb-9 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-400">
                Workspace / {active}
              </p>
              <h2 className="mt-2 text-2xl font-bold md:text-3xl">
                {active}
              </h2>
              <p className="mt-2 text-sm text-gray-400">
                Monitor and optimize your AI infrastructure costs.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300">
                December 2026
              </span>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-400 font-bold text-black">
                S
              </div>
            </div>
          </header>

          {/* Demo notice */}
          <div className="mb-7 rounded-xl border border-amber-400/20 bg-amber-400/5 px-4 py-3 text-sm text-amber-200">
            Demo dashboard — sample figures, not live billing data.
          </div>

          {/* Statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
                className="rounded-2xl border border-white/10 bg-[#151e32] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-400">{stat.title}</p>
                  <span className="text-xl">{stat.icon}</span>
                </div>

                <h3 className="mt-5 text-2xl font-bold">
                  {stat.value}
                </h3>

                <p className="mt-2 text-xs text-emerald-300">
                  {stat.change}
                </p>
              </div>
            ))}
          </section>

          {/* Chart and recommendation */}
          <section className="mt-7 grid grid-cols-1 gap-5 xl:grid-cols-3">

            <div className="rounded-2xl border border-white/10 bg-[#151e32] p-6 xl:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">
                    Monthly cost analysis
                  </h3>
                  <p className="mt-1 text-sm text-gray-400">
                    Estimated spending overview
                  </p>
                </div>
                <span className="rounded-lg bg-white/5 px-3 py-2 text-xs text-gray-300">
                  Last 6 months
                </span>
              </div>

              <div className="mt-8 flex h-48 items-end justify-around gap-3">
                {[45, 60, 48, 75, 65, 90].map((height, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col justify-end gap-3">
                    <div
                      className="w-full rounded-t-lg bg-emerald-400/80 transition hover:bg-emerald-300"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-center text-xs text-gray-500">
                      {["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/10 to-[#151e32] p-6">
              <p className="text-sm text-emerald-300">
                Optimization opportunity
              </p>

              <h3 className="mt-5 text-4xl font-bold">$4,280</h3>

              <p className="mt-2 text-sm text-gray-400">
                Estimated monthly savings
              </p>

              <div className="my-6 h-px bg-white/10" />

              <p className="text-sm text-gray-300">
                Potential savings through:
              </p>

              <ul className="mt-4 space-y-3 text-sm text-gray-300">
                <li>✓ Model optimization</li>
                <li>✓ Prompt caching</li>
                <li>✓ Batch processing</li>
                <li>✓ Intelligent routing</li>
              </ul>

              <button
                onClick={() => setActive("Optimization")}
                className="mt-7 w-full rounded-xl bg-emerald-400 px-4 py-3 font-semibold text-black transition hover:bg-emerald-300"
              >
                Explore optimization →
              </button>
            </div>
          </section>

          {/* Model comparison */}
          <section className="mt-7 rounded-2xl border border-white/10 bg-[#151e32] p-6">
            <h3 className="text-lg font-semibold">
              AI model comparison
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              Illustrative monthly costs for alternative models.
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[550px] text-left text-sm">
                <thead className="border-b border-white/10 text-gray-400">
                  <tr>
                    <th className="pb-4">Model</th>
                    <th className="pb-4">Provider</th>
                    <th className="pb-4">Monthly cost</th>
                    <th className="pb-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {models.map((model) => (
                    <tr
                      key={model.name}
                      className="border-b border-white/5"
                    >
                      <td className="py-4 font-medium">{model.name}</td>
                      <td className="py-4 text-gray-400">{model.provider}</td>
                      <td className="py-4">{model.cost}</td>
                      <td className="py-4">
                        <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
                          {model.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <footer className="mt-8 text-center text-xs text-gray-500">
            Meterline · AI Cost Intelligence Platform · Demo data
          </footer>

        </main>
      </div>
    </div>
  );
}
