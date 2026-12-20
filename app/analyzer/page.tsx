"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { findModel, providerModels, type Provider, type Quality, type TaskType } from "@/lib/models";
import type { WorkloadLine } from "@/lib/cost-engine";

type DraftLine = Omit<WorkloadLine, "taskType" | "quality"> & {
  taskType: TaskType | "";
  quality: Quality | "";
};

const providers: Provider[] = ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"];

function isProvider(provider: string): provider is Provider {
  return providers.includes(provider as Provider);
}

const blankLine = (index: number): DraftLine => ({
  id: `line-${index}`,
  provider: "",
  modelId: "",
  requestsPerMonth: 0,
  inputTokens: 0,
  outputTokens: 0,
  taskType: "",
  quality: "",
  repeatedPrefixShare: 0,
  batchShare: 0,
});

const steps = [
  { title: "Model & usage", description: "Tell us what you run and how often." },
  { title: "Task & quality", description: "Describe what the model needs to do." },
  { title: "Optimization", description: "Add caching and batch usage estimates." },
  { title: "Review", description: "Check your inputs before calculating." },
];

const EMPTY_DRAFT = "__meterline_empty_draft__";
const DRAFT_KEY = "meterline-workload-v2";

function subscribeToDraft(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getDraftSnapshot() {
  return localStorage.getItem(DRAFT_KEY) ?? EMPTY_DRAFT;
}

function getServerDraftSnapshot() {
  return EMPTY_DRAFT;
}

export default function AnalyzerPage() {
  const savedDraft = useSyncExternalStore(subscribeToDraft, getDraftSnapshot, getServerDraftSnapshot);
  return <AnalyzerWizard key={savedDraft} initialDraft={savedDraft} />;
}

function AnalyzerWizard({ initialDraft }: { initialDraft: string }) {
  const router = useRouter();
  const [lines, setLines] = useState<DraftLine[]>(() => {
    try {
      const saved = initialDraft === EMPTY_DRAFT ? {} : JSON.parse(initialDraft);
      return Array.isArray(saved.lines) && saved.lines.length ? saved.lines : [blankLine(1)];
    } catch { return [blankLine(1)]; }
  });
  const [description, setDescription] = useState(() => {
    try {
      const saved = initialDraft === EMPTY_DRAFT ? {} : JSON.parse(initialDraft);
      return typeof saved.description === "string" ? saved.description : "";
    } catch { return ""; }
  });
  const [step, setStep] = useState(1);
  const [extracting, setExtracting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ lines, description }));
  }, [lines, description]);

  function updateLine(id: string, patch: Partial<DraftLine>) {
    const changedFields = Object.keys(patch);
    setLines((current) => current.map((line) => line.id === id ? {
      ...line,
      ...patch,
      inferredFields: line.inferredFields?.filter((field) => !changedFields.includes(field)),
    } : line));
  }

  async function extractWorkload() {
    if (!description.trim()) {
      setNotice("Add a short description first, or continue with manual entry below.");
      return;
    }
    setExtracting(true);
    setNotice("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: description }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "AI intake is unavailable. Continue with manual entry.");
      setLines(payload.lines);
      setNotice("AI suggestions are ready. Review and edit every value before continuing.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Intake failed. Continue with manual entry.");
    } finally {
      setExtracting(false);
    }
  }

  function continueToNextStep() {
    if (step === 1 && lines.some((line) => !Number.isInteger(line.requestsPerMonth) || line.requestsPerMonth < 1
      || !line.provider || !findModel(line.modelId) || findModel(line.modelId)?.provider !== line.provider
      || !Number.isInteger(line.inputTokens) || line.inputTokens < 0
      || !Number.isInteger(line.outputTokens) || line.outputTokens < 0)) {
      setNotice("Choose a provider and model, enter at least 1 monthly request, and add whole-number input and output token counts for every workload.");
      return;
    }
    if (step === 2 && lines.some((line) => !line.taskType || !line.quality)) {
      setNotice("Choose a task type and quality requirement for every workload.");
      return;
    }
    if (step === 3 && lines.some((line) => !Number.isInteger(line.repeatedPrefixShare)
      || line.repeatedPrefixShare < 0 || line.repeatedPrefixShare > 100
      || !Number.isInteger(line.batchShare) || line.batchShare < 0 || line.batchShare > 100)) {
      setNotice("Enter whole-number percentages from 0 to 100 for caching and batch eligibility.");
      return;
    }
    setNotice("");
    setStep((current) => Math.min(4, current + 1));
  }

  async function calculateReport() {
    setSubmitting(true);
    setNotice("");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not calculate this report.");
      localStorage.setItem("meterline-report-id", payload.id);
      router.push(payload.url);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Report creation failed. Check your connection and try again.");
      setSubmitting(false);
    }
  }

  function clearDraft() {
    setLines([blankLine(1)]);
    setDescription("");
    setStep(1);
    setNotice("Draft cleared. Start with your first workload.");
  }

  return (
    <main className="min-h-screen bg-[#09111f] px-4 py-8 text-white md:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm text-emerald-300 hover:underline">← Back to Meterline</Link>
        <header className="mb-7 mt-7">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">Workload analysis</p>
          <h1 className="mt-3 text-3xl font-bold md:text-5xl">Let’s understand your LLM spend.</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400">Complete each step using your workload’s actual usage. Your draft is saved on this device.</p>
        </header>

        <nav aria-label="Analysis steps" className="mb-7 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {steps.map((item, index) => {
            const number = index + 1;
            const active = step === number;
            const complete = step > number;
            return (
              <button key={item.title} type="button" onClick={() => number < step && setStep(number)}
                aria-current={active ? "step" : undefined} disabled={number > step}
                className={`rounded-xl border p-3 text-left disabled:cursor-not-allowed ${active ? "border-emerald-400/50 bg-emerald-400/10" : complete ? "border-white/10 bg-white/[0.03]" : "border-white/5 bg-[#111d2e]"}`}>
                <span className={`text-xs font-bold ${active || complete ? "text-emerald-300" : "text-slate-500"}`}>STEP 0{number}</span>
                <span className="mt-1 block text-sm font-semibold">{item.title}</span>
              </button>
            );
          })}
        </nav>

        <section className="mb-5 rounded-2xl border border-white/10 bg-[#111d2e] p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">Optional: describe it in your own words</h2>
              <p className="mt-1 text-xs leading-5 text-slate-400">We can suggest fields from a description. Manual entry works even when AI intake is not configured.</p>
            </div>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">Optional</span>
          </div>
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} maxLength={4000} rows={3}
            className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-[#09111f] p-4 text-sm outline-none focus:border-emerald-400"
            placeholder="Describe the task, current model, monthly requests, and typical prompt/response size…" />
          <button type="button" onClick={extractWorkload} disabled={extracting}
            className="mt-3 rounded-xl border border-emerald-400/40 px-4 py-2.5 text-sm font-semibold text-emerald-300 hover:bg-emerald-400/10 disabled:opacity-60">
            {extracting ? "Preparing suggestions…" : "Suggest fields from description"}
          </button>
          {notice && <p role="status" className="mt-4 rounded-lg border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-300">{notice}</p>}
        </section>

        {step === 1 && (
          <section aria-labelledby="usage-title" className="rounded-2xl border border-white/10 bg-[#111d2e] p-5 md:p-7">
            <StepHeading number={1} title="Model and monthly usage" description="Enter the model you use today and average monthly traffic." />
            <div className="mt-6 space-y-4">
              {lines.map((line, index) => (
                <article key={line.id} className="rounded-xl border border-white/10 bg-[#09111f] p-4 md:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-semibold">Workload {index + 1}</h3>
                    {lines.length > 1 && <button type="button" onClick={() => setLines((items) => items.filter((item) => item.id !== line.id))} className="text-sm text-slate-400 hover:text-white">Remove</button>}
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="Current provider" inferred={line.inferredFields?.includes("provider")}>
                      <select value={line.provider} onChange={(event) => {
                        const provider = event.target.value;
                        updateLine(line.id, { provider, modelId: "" });
                      }} className="input">
                        <option value="">Choose a provider</option>
                        {providers.map((provider) => <option key={provider}>{provider}</option>)}
                      </select>
                    </Field>
                    <Field label="Current model" inferred={line.inferredFields?.includes("modelId")}>
                      <select value={line.modelId} disabled={!isProvider(line.provider)} onChange={(event) => updateLine(line.id, { modelId: event.target.value })} className="input">
                        <option value="">{line.provider ? "Choose a model" : "Choose provider first"}</option>
                        {isProvider(line.provider) && providerModels(line.provider).map((model) => <option value={model.id} key={model.id}>{model.name}</option>)}
                      </select>
                    </Field>
                    <NumberField label="Requests per month" value={line.requestsPerMonth} min={1} inferred={line.inferredFields?.includes("requestsPerMonth")} onChange={(value) => updateLine(line.id, { requestsPerMonth: value })} hint="Required. Find this in your provider usage dashboard." />
                    <NumberField label="Average input tokens per request" value={line.inputTokens} min={0} inferred={line.inferredFields?.includes("inputTokens")} onChange={(value) => updateLine(line.id, { inputTokens: value })} hint="Prompt and context tokens. Use your provider's usage dashboard if available." />
                    <NumberField label="Average output tokens per request" value={line.outputTokens} min={0} inferred={line.inferredFields?.includes("outputTokens")} onChange={(value) => updateLine(line.id, { outputTokens: value })} hint="Generated completion tokens per request." />
                  </div>
                </article>
              ))}
            </div>
            <button type="button" onClick={() => setLines((items) => [...items, blankLine(items.length + 1)])}
              disabled={lines.length >= 10}
              className="mt-4 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50">
              {lines.length >= 10 ? "Maximum of 10 workloads" : "+ Add another workload"}
            </button>
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="task-title" className="rounded-2xl border border-white/10 bg-[#111d2e] p-5 md:p-7">
            <StepHeading number={2} title="Task and quality needs" description="These choices determine which model tiers are considered in the comparison." />
            <div className="mt-6 space-y-5">
              {lines.map((line, index) => (
                <article key={line.id} className="grid gap-4 rounded-xl border border-white/10 bg-[#09111f] p-4 md:grid-cols-2 md:p-5">
                  <h3 className="md:col-span-2 font-semibold">Workload {index + 1}: {line.requestsPerMonth.toLocaleString()} requests/month</h3>
                  <Field label="What is this model doing?" inferred={line.inferredFields?.includes("taskType")}>
                    <select value={line.taskType} onChange={(event) => updateLine(line.id, { taskType: event.target.value as TaskType | "" })} className="input">
                      <option value="">Choose a task type</option>
                      <option value="chat">Chat or conversation</option><option value="classification">Classification or extraction</option>
                      <option value="summarisation">Summarisation</option><option value="code">Code generation</option>
                      <option value="rag">RAG or question answering</option><option value="agentic">Agentic or multi-step task</option>
                    </select>
                  </Field>
                  <Field label="How much quality flexibility do you have?" inferred={line.inferredFields?.includes("quality")}>
                    <select value={line.quality} onChange={(event) => updateLine(line.id, { quality: event.target.value as Quality | "" })} className="input">
                      <option value="">Choose a quality requirement</option>
                      <option value="frontier">Must stay frontier</option><option value="good">Good enough is fine</option>
                      <option value="cheapest">Cheapest that works</option>
                    </select>
                  </Field>
                </article>
              ))}
            </div>
          </section>
        )}

        {step === 3 && (
          <section aria-labelledby="optimization-title" className="rounded-2xl border border-white/10 bg-[#111d2e] p-5 md:p-7">
            <StepHeading number={3} title="Caching and batch opportunities" description="These are estimates. Set a value to zero if you do not use that feature or are unsure." />
            <div className="mt-6 space-y-5">
              {lines.map((line, index) => (
                <article key={line.id} className="grid gap-4 rounded-xl border border-white/10 bg-[#09111f] p-4 md:grid-cols-2 md:p-5">
                  <h3 className="md:col-span-2 font-semibold">Workload {index + 1}</h3>
                  <NumberField label="Input tokens that repeat as a prefix (%)" value={line.repeatedPrefixShare} min={0} max={100} inferred={line.inferredFields?.includes("repeatedPrefixShare")}
                    onChange={(value) => updateLine(line.id, { repeatedPrefixShare: value })} hint="For example: repeated system instructions or shared context. Enter 0 if none." />
                  <NumberField label="Requests that can wait up to 24 hours (%)" value={line.batchShare} min={0} max={100} inferred={line.inferredFields?.includes("batchShare")}
                    onChange={(value) => updateLine(line.id, { batchShare: value })} hint="Only include work that can be processed asynchronously." />
                </article>
              ))}
            </div>
          </section>
        )}

        {step === 4 && (
          <section aria-labelledby="review-title" className="rounded-2xl border border-white/10 bg-[#111d2e] p-5 md:p-7">
            <StepHeading number={4} title="Review before calculating" description="Check the inputs below. You can go back to change any answer." />
            <div className="mt-6 space-y-4">
              {lines.map((line, index) => (
                <article key={line.id} className="rounded-xl border border-white/10 bg-[#09111f] p-4 md:p-5">
                  <h3 className="font-semibold">Workload {index + 1}</h3>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <SummaryItem label="Current model" value={`${line.provider} · ${findModel(line.modelId)?.name ?? line.modelId}`} />
                    <SummaryItem label="Monthly requests" value={line.requestsPerMonth.toLocaleString()} />
                    <SummaryItem label="Average input / output" value={`${line.inputTokens.toLocaleString()} / ${line.outputTokens.toLocaleString()} tokens`} />
                    <SummaryItem label="Task and quality" value={`${line.taskType} · ${line.quality}`} />
                    <SummaryItem label="Repeated input prefix" value={`${line.repeatedPrefixShare}%`} />
                    <SummaryItem label="Batch eligible traffic" value={`${line.batchShare}%`} />
                  </dl>
                </article>
              ))}
            </div>
            <p className="mt-5 text-sm leading-6 text-slate-400">We’ll calculate using the model price list in the app. Results are estimates; test any suggested model against your own quality requirements.</p>
          </section>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            {step > 1 && <button type="button" onClick={() => { setNotice(""); setStep((current) => current - 1); }} className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold hover:bg-white/5">← Back</button>}
            {step === 1 && <button type="button" onClick={clearDraft} className="rounded-xl px-3 py-3 text-sm text-slate-500 hover:text-white">Clear draft</button>}
          </div>
          {step < 4 ? (
            <button type="button" onClick={continueToNextStep} className="rounded-xl bg-emerald-400 px-6 py-3.5 font-bold text-[#09111f] hover:bg-emerald-300">
              {step === 3 ? "Review my inputs →" : "Continue →"}
            </button>
          ) : (
            <button type="button" onClick={calculateReport} disabled={submitting} className="rounded-xl bg-emerald-400 px-6 py-3.5 font-bold text-[#09111f] hover:bg-emerald-300 disabled:cursor-wait disabled:opacity-60">
              {submitting ? "Calculating your report…" : "Calculate my report →"}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

function StepHeading({ number, title, description }: { number: number; title: string; description: string }) {
  return <header><p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">Step 0{number} of 04</p><h2 className="mt-2 text-2xl font-bold" id={number === 1 ? "usage-title" : number === 2 ? "task-title" : number === 3 ? "optimization-title" : "review-title"}>{title}</h2><p className="mt-2 text-sm text-slate-400">{description}</p></header>;
}

function Field({ label, children, inferred }: { label: string; children: React.ReactNode; inferred?: boolean }) {
  return <label className="block text-sm text-slate-300"><span className="mb-2 flex items-center gap-2">{label}{inferred && <span className="rounded-full bg-amber-300/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">AI estimate · review</span>}</span>{children}</label>;
}

function NumberField({ label, value, min, max, onChange, hint, inferred }: { label: string; value: number; min: number; max?: number; onChange: (value: number) => void; hint: string; inferred?: boolean }) {
  return <Field label={label} inferred={inferred}>
    <input type="number" min={min} max={max} step="1" value={value === 0 ? "" : value} placeholder={max ? "0–100" : "Enter a whole number"}
      onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))} className="input" />
    <span className="mt-1.5 block text-xs leading-5 text-slate-500">{hint}</span>
  </Field>;
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 font-medium text-slate-200">{value}</dd></div>;
}
