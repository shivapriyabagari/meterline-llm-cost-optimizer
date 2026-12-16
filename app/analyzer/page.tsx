
"use client";

import { useState } from "react";

export default function AnalyzerPage() {
  const [provider, setProvider] = useState("OpenAI");
  const [model, setModel] = useState("GPT-4o");
  const [requests, setRequests] = useState("50000");
  const [inputTokens, setInputTokens] = useState("2000");
  const [outputTokens, setOutputTokens] = useState("500");
  const [task, setTask] = useState("Customer Support");
  const [quality, setQuality] = useState("High");
  const [repeated, setRepeated] = useState("30");
  const [batch, setBatch] = useState("20");
  const [submitted, setSubmitted] = useState(false);
  const [inputPrice, setInputPrice] = useState("2");
  const [outputPrice, setOutputPrice] = useState("8");

    const totalInputTokens =
    Number(requests) * Number(inputTokens);

    const totalOutputTokens =
    Number(requests) * Number(outputTokens);

    const inputCost =
    (totalInputTokens / 1000000) * Number(inputPrice);

    const outputCost =
    (totalOutputTokens / 1000000) * Number(outputPrice);

    const totalCost = inputCost + outputCost;

    const comparisonModels = [
    {
        name: model,
        provider: provider,
        inputRate: Number(inputPrice),
        outputRate: Number(outputPrice),
        current: true,
    },
    {
        name: "Claude Sonnet 5.5",
        provider: "Anthropic",
        inputRate: 2,
        outputRate: 10,
        current: false,
    },
    {
        name: "Gemini Flash",
        provider: "Google",
        inputRate: 0.75,
        outputRate: 3.75,
        current: false,
    },
    {
        name: "DeepSeek V4.1-Flash",
        provider: "DeepSeek",
        inputRate: 0.15,
        outputRate: 0.60,
        current: false,
    },
    ].map((item) => ({
    ...item,
    monthlyCost:
        (totalInputTokens / 1000000) * item.inputRate +
        (totalOutputTokens / 1000000) * item.outputRate,
    }));

    const cheapestModel = comparisonModels.reduce(
    (cheapest, item) =>
        item.monthlyCost < cheapest.monthlyCost ? item : cheapest
    );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-[#0b1020] p-5 text-white md:p-10">

      <div className="mx-auto max-w-4xl">

        <a href="/" className="text-sm text-emerald-300 hover:underline">
          ← Back to Dashboard
        </a>

        <div className="mb-8 mt-8">
          <p className="text-sm text-emerald-300">
            METERLINE / WORKLOAD ANALYZER
          </p>

          <h1 className="mt-3 text-3xl font-bold md:text-4xl">
            Analyze your AI workload
          </h1>

          <p className="mt-3 text-gray-400">
            Tell us how your business uses AI. We'll identify
            opportunities to optimize your API spending.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-white/10 bg-[#151e32] p-6 md:p-8"
        >

          {/* Provider and model */}
          <section>
            <h2 className="mb-4 text-lg font-semibold">
              01. AI model details
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  AI Provider
                </label>

                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                >
                  <option>OpenAI</option>
                  <option>Anthropic</option>
                  <option>Google</option>
                  <option>DeepSeek</option>
                  <option>Mistral</option>
                  <option>Meta</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Current model
                </label>

                <select
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                >
                  {(
                    provider === "OpenAI"
                      ? ["GPT-4o", "GPT-4.1", "GPT-4o mini"]
                      : provider === "Anthropic"
                      ? ["Claude Sonnet", "Claude Haiku", "Claude Opus"]
                      : provider === "Google"
                      ? ["Gemini Pro", "Gemini Flash"]
                      : provider === "DeepSeek"
                      ? ["DeepSeek Chat", "DeepSeek Reasoner"]
                      : provider === "Mistral"
                      ? ["Mistral Large", "Mistral Small"]
                      : ["Llama 3"]
                  ).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

            </div>
          </section>

          <div className="h-px bg-white/10" />

          {/* Usage */}
          <section>
            <h2 className="mb-4 text-lg font-semibold">
              02. Monthly API usage
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Monthly API requests
                </label>

                <input
                  type="number"
                  min="1"
                  required
                  value={requests}
                  onChange={(e) => setRequests(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Average input tokens per request
                </label>

                <input
                  type="number"
                  min="0"
                  required
                  value={inputTokens}
                  onChange={(e) => setInputTokens(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Average output tokens per request
                </label>

                <input
                  type="number"
                  min="0"
                  required
                  value={outputTokens}
                  onChange={(e) => setOutputTokens(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                />
              </div>

            </div>
          </section>

          <div className="h-px bg-white/10" />

          {/* Task and quality */}
          <section>
            <h2 className="mb-4 text-lg font-semibold">
              03. Workload requirements
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Task type
                </label>

                <select
                  value={task}
                  onChange={(e) => setTask(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                >
                  <option>Customer Support</option>
                  <option>Text Summarization</option>
                  <option>Data Extraction</option>
                  <option>Code Generation</option>
                  <option>Content Generation</option>
                  <option>Classification</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Required output quality
                </label>

                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                >
                  <option>Standard</option>
                  <option>High</option>
                  <option>Very High</option>
                </select>
              </div>

            </div>
          </section>

          <div className="h-px bg-white/10" />

          {/* Optimization */}
          <section>
            <h2 className="mb-4 text-lg font-semibold">
              04. Optimization opportunities
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Repeated prompt percentage (%)
                </label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  value={repeated}
                  onChange={(e) => setRepeated(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                />
                <p className="mt-2 text-xs text-gray-500">
                  How often do requests reuse the same prompt prefix?
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-gray-300">
                  Batch eligible requests (%)
                </label>

                <input
                  type="number"
                  min="0"
                  max="100"
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Percentage of requests that can run asynchronously.
                </p>
              </div>

            </div>
          </section>

<div className="h-px bg-white/10" />

<section>
  <h2 className="mb-4 text-lg font-semibold">
    05. Model pricing
  </h2>

  <p className="mb-5 text-sm text-gray-400">
    Enter the model's pricing per one million tokens.
  </p>

  <div className="grid gap-5 md:grid-cols-2">

    <div>
      <label className="mb-2 block text-sm text-gray-300">
        Input price ($ / 1M tokens)
      </label>

      <input
        type="number"
        min="0"
        step="any"
        value={inputPrice}
        onChange={(e) => setInputPrice(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
      />
    </div>

    <div>
      <label className="mb-2 block text-sm text-gray-300">
        Output price ($ / 1M tokens)
      </label>

      <input
        type="number"
        min="0"
        step="any"
        value={outputPrice}
        onChange={(e) => setOutputPrice(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-[#0b1020] p-3"
      />
    </div>

  </div>
</section>

<div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-6">
  <p className="text-sm text-emerald-300">
    Estimated monthly API cost
  </p>

  <h2 className="mt-3 text-4xl font-bold">
    ${totalCost.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}
  </h2>

    <div className="mt-6 space-y-3 text-sm text-gray-300">

        <div className="flex justify-between">
        <span>Total input tokens</span>
        <span>{totalInputTokens.toLocaleString("en-US")}</span>
        </div>

        <div className="flex justify-between">
        <span>Total output tokens</span>
        <span>{totalOutputTokens.toLocaleString("en-US")}</span>
        </div>

        <div className="flex justify-between">
        <span>Input cost</span>
        <span>${inputCost.toFixed(2)}</span>
        </div>

        <div className="flex justify-between">
        <span>Output cost</span>
        <span>${outputCost.toFixed(2)}</span>
        </div>

    </div>
    </div>

<div className="h-px bg-white/10" />

<section>
  <h2 className="mb-2 text-xl font-bold">
    06. AI Model Comparison
  </h2>

  <p className="mb-6 text-sm text-gray-400">
    Compare estimated monthly costs for the same workload.
  </p>

  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">

      <thead>
        <tr className="border-b border-white/10 text-gray-400">
          <th className="p-3">Model</th>
          <th className="p-3">Provider</th>
          <th className="p-3">Monthly cost</th>
          <th className="p-3">Status</th>
        </tr>
      </thead>

      <tbody>
        {comparisonModels.map((item) => (
          <tr
            key={item.name}
            className="border-b border-white/10"
          >
            <td className="p-3 font-medium">
              {item.name}
            </td>

            <td className="p-3 text-gray-400">
              {item.provider}
            </td>

            <td className="p-3 font-semibold">
              ${item.monthlyCost.toFixed(2)}
            </td>

            <td className="p-3">
              {item.current ? (
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-emerald-300">
                  Current
                </span>
              ) : item.name === cheapestModel.name ? (
                <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-emerald-300">
                  Cheapest
                </span>
              ) : (
                <span className="text-gray-400">
                  Alternative
                </span>
              )}
            </td>
          </tr>
        ))}
      </tbody>

    </table>
  </div>

    <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-400/5 p-5">

        <p className="text-sm text-emerald-300">
        Lowest estimated monthly cost
        </p>

        <h3 className="mt-2 text-3xl font-bold">
        ${cheapestModel.monthlyCost.toFixed(2)}
        </h3>

        <p className="mt-2 text-gray-300">
        {cheapestModel.name} · {cheapestModel.provider}
        </p>

        <p className="mt-3 text-sm text-gray-400">
        Potential monthly savings compared with your current model:
        </p>

        <p className="mt-1 text-2xl font-bold text-emerald-300">
        ${Math.max(0, totalCost - cheapestModel.monthlyCost).toFixed(2)}
        </p>

    </div>

    <p className="mt-4 text-xs text-gray-500">
        Demonstration pricing only. Verify provider rates,
        model availability, caching and batch discounts
        before making purchasing decisions.
    </p>

    </section>

        <div className="h-px bg-white/10" />

        <section>
        <h2 className="mb-2 text-xl font-bold">
            07. Optimization Recommendations
        </h2>

        <p className="mb-6 text-sm text-gray-400">
            Recommended ways to reduce your AI infrastructure spending.
        </p>

        <div className="grid gap-4 md:grid-cols-2">

            <div className="rounded-xl border border-white/10 bg-[#0b1020] p-5">
            <h3 className="font-semibold text-emerald-300">
                ⚡ Prompt Caching
            </h3>
            <p className="mt-3 text-3xl font-bold">
                {repeated}%
            </p>
            <p className="mt-2 text-sm text-gray-400">
                Repeated prompt percentage.
                Consider caching repeated prompt prefixes
                to reduce input processing costs.
            </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b1020] p-5">
            <h3 className="font-semibold text-emerald-300">
                📦 Batch Processing
            </h3>
            <p className="mt-3 text-3xl font-bold">
                {batch}%
            </p>
            <p className="mt-2 text-sm text-gray-400">
                Eligible requests.
                Consider asynchronous batch processing
                for non-urgent workloads.
            </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b1020] p-5">
            <h3 className="font-semibold text-emerald-300">
                🔀 Intelligent Routing
            </h3>
            <p className="mt-3 text-3xl font-bold">
                ${Math.max(0, totalCost - cheapestModel.monthlyCost).toFixed(2)}
            </p>
            <p className="mt-2 text-sm text-gray-400">
                Estimated monthly savings by switching
                to the cheapest compared model.
            </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-[#0b1020] p-5">
            <h3 className="font-semibold text-emerald-300">
                🤖 Model Optimization
            </h3>
            <p className="mt-3 text-xl font-bold">
                {cheapestModel.name}
            </p>
            <p className="mt-2 text-sm text-gray-400">
                Lowest estimated monthly cost:
                ${cheapestModel.monthlyCost.toFixed(2)}.
                Validate output quality before switching.
            </p>
            </div>

        </div>

        <p className="mt-4 text-xs text-gray-500">
            These are preliminary recommendations based on
            entered workload data and illustrative pricing.
            Actual savings depend on provider pricing,
            quality requirements and implementation.
        </p>
        </section>

        <div className="h-px bg-white/10" />




          <button
            type="submit"
            className="w-full rounded-xl bg-emerald-400 px-6 py-4 font-bold text-black transition hover:bg-emerald-300"
          >
            Analyze my workload →
          </button>

          {submitted && (
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-5">
              <h3 className="font-semibold text-emerald-300">
                Workload information captured!
              </h3>

              <p className="mt-2 text-sm text-gray-300">
                Provider: {provider} · Model: {model}
              </p>

              <p className="mt-1 text-sm text-gray-300">
                Monthly requests: {requests}
              </p>

              <p className="mt-1 text-sm text-gray-300">
                Task: {task} · Quality: {quality}
              </p>

              <p className="mt-3 text-xs text-gray-400">
                This is a form submission confirmation.
                Cost analysis will be implemented in the next step.
              </p>
            </div>
          )}

        </form>

        <p className="mt-6 text-center text-xs text-gray-500">
          Meterline · AI Cost Intelligence
        </p>

      </div>
    </main>
  );
}
