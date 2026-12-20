import { NextResponse } from "next/server";
import { extractedIntakeSchema } from "@/lib/schema";
import { findModel, MODELS } from "@/lib/models";

const buckets = new Map<string, { count: number; date: string }>();
const keyUsage = new Map<string, number>();
const getIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

export async function POST(request: Request) {
  const ip = getIp(request);
  const date = new Date().toISOString().slice(0, 10);
  const bucket = buckets.get(ip);
  if (!bucket || bucket.date !== date) buckets.set(ip, { count: 1, date });
  else {
    bucket.count += 1;
    if (bucket.count > 20) return NextResponse.json({ error: "Rate limit exceeded. Try again tomorrow." }, { status: 429 });
  }

  let body: { text?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON" }, { status: 400 }); }
  const text = body.text?.trim();
  if (!text) return NextResponse.json({ error: "Description is required" }, { status: 400 });
  if (text.length > 4000) return NextResponse.json({ error: "Description exceeds 4,000 characters" }, { status: 413 });

  const key = process.env.OPENAI_API_KEY;
  if (!key) return NextResponse.json({ error: "AI intake is not configured. Use the manual form.", code: "AI_UNAVAILABLE" }, { status: 503 });
  const estimatedCallCost = 0.02;
  const usedToday = keyUsage.get(date) ?? 0;
  const dailyCap = Math.min(5, Number(process.env.LLM_DAILY_CAP_USD || 5));
  if (usedToday + estimatedCallCost > dailyCap) {
    return NextResponse.json({ error: "Daily AI allowance reached. Manual analysis remains available.", code: "AI_DAILY_CAP" }, { status: 503 });
  }
  keyUsage.set(date, usedToday + estimatedCallCost);

  const modelList = MODELS.map((model) => `${model.id} (${model.provider})`).join(", ");
  const prompt = `Extract one or more LLM workload lines from this text. Return only JSON matching this shape: {"lines":[{"provider":"OpenAI|Anthropic|Google|Mistral|DeepSeek|Groq","modelId":"id","requestsPerMonth":number,"inputTokens":number,"outputTokens":number,"taskType":"chat|classification|summarisation|code|rag|agentic","quality":"frontier|good|cheapest","repeatedPrefixShare":number,"batchShare":number,"inferredFields":["fieldName"]}]}. Use only these model IDs: ${modelList}. For inferredFields, list every field you estimated rather than explicitly found in the user's text. Infer missing values and keep values within the documented ranges. Text: ${text}`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: process.env.INTAKE_MODEL ?? "gpt-4.1-nano",
        temperature: 0,
        max_tokens: 700,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You extract structured JSON workload data. Never estimate costs." },
          { role: "user", content: prompt },
        ],
      }),
    });
    clearTimeout(timeout);
    if (!response.ok) throw new Error(`Provider returned ${response.status}`);
    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content;
    const parsed = extractedIntakeSchema.parse(JSON.parse(content));
    const lines = parsed.lines.map((line, index) => ({
      ...line,
      id: `extracted-${index + 1}`,
      provider: findModel(line.modelId)?.provider ?? line.provider,
    }));
    if (!lines.every((line) => findModel(line.modelId))) throw new Error("Unknown model ID");
    return NextResponse.json({ lines });
  } catch (error) {
    const message = error instanceof Error && error.name === "AbortError"
      ? "AI intake timed out. Use the manual form."
      : "AI intake failed or returned invalid data. Use the manual form.";
    return NextResponse.json({ error: message, code: "AI_FALLBACK" }, { status: 502 });
  }
}
