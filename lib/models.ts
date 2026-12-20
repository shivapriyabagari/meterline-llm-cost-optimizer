export type Provider = "OpenAI" | "Anthropic" | "Google" | "Mistral" | "DeepSeek" | "Groq";
export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good" | "cheapest";

export type ModelPricing = {
  id: string;
  name: string;
  provider: Provider;
  inputPerMillion: number;
  outputPerMillion: number;
  cacheReadPerMillion?: number;
  batchMultiplier: number;
  tier: "frontier" | "mid" | "small";
};

export const MODELS: ModelPricing[] = [
  { id: "gpt-4.1", name: "GPT-4.1", provider: "OpenAI", inputPerMillion: 2, outputPerMillion: 8, cacheReadPerMillion: 0.5, batchMultiplier: 0.5, tier: "frontier" },
  { id: "gpt-4.1-mini", name: "GPT-4.1 mini", provider: "OpenAI", inputPerMillion: 0.4, outputPerMillion: 1.6, cacheReadPerMillion: 0.1, batchMultiplier: 0.5, tier: "mid" },
  { id: "gpt-4.1-nano", name: "GPT-4.1 nano", provider: "OpenAI", inputPerMillion: 0.1, outputPerMillion: 0.4, cacheReadPerMillion: 0.025, batchMultiplier: 0.5, tier: "small" },
  { id: "claude-opus-4.1", name: "Claude Opus 4.1", provider: "Anthropic", inputPerMillion: 15, outputPerMillion: 75, cacheReadPerMillion: 1.5, batchMultiplier: 0.5, tier: "frontier" },
  { id: "claude-sonnet-4", name: "Claude Sonnet 4", provider: "Anthropic", inputPerMillion: 3, outputPerMillion: 15, cacheReadPerMillion: 0.3, batchMultiplier: 0.5, tier: "mid" },
  { id: "claude-haiku-3.5", name: "Claude 3.5 Haiku", provider: "Anthropic", inputPerMillion: 0.8, outputPerMillion: 4, cacheReadPerMillion: 0.08, batchMultiplier: 0.5, tier: "small" },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", provider: "Google", inputPerMillion: 1.25, outputPerMillion: 10, cacheReadPerMillion: 0.125, batchMultiplier: 0.5, tier: "frontier" },
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", provider: "Google", inputPerMillion: 0.3, outputPerMillion: 2.5, cacheReadPerMillion: 0.03, batchMultiplier: 0.5, tier: "mid" },
  { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash-Lite", provider: "Google", inputPerMillion: 0.1, outputPerMillion: 0.4, cacheReadPerMillion: 0.01, batchMultiplier: 0.5, tier: "small" },
  { id: "mistral-large", name: "Mistral Large", provider: "Mistral", inputPerMillion: 2, outputPerMillion: 6, batchMultiplier: 0.5, tier: "frontier" },
  { id: "mistral-small", name: "Mistral Small", provider: "Mistral", inputPerMillion: 0.1, outputPerMillion: 0.3, batchMultiplier: 0.5, tier: "mid" },
  { id: "ministral-3b", name: "Ministral 3B", provider: "Mistral", inputPerMillion: 0.04, outputPerMillion: 0.04, batchMultiplier: 0.5, tier: "small" },
  { id: "deepseek-flash", name: "DeepSeek-V4.1-Flash", provider: "DeepSeek", inputPerMillion: 0.3, outputPerMillion: 1.2, cacheReadPerMillion: 0.006, batchMultiplier: 1, tier: "mid" },
  { id: "deepseek-v4-pro", name: "DeepSeek-V4-Pro", provider: "DeepSeek", inputPerMillion: 1.32, outputPerMillion: 3.96, cacheReadPerMillion: 0.044, batchMultiplier: 1, tier: "frontier" },
  { id: "gpt-oss-120b", name: "GPT OSS 120B (Groq)", provider: "Groq", inputPerMillion: 0.33, outputPerMillion: 0.71, batchMultiplier: 1, tier: "frontier" },
  { id: "qwen-3.8-27b", name: "Qwen 3.8 27B (Groq)", provider: "Groq", inputPerMillion: 0.8, outputPerMillion: 4, batchMultiplier: 1, tier: "mid" },
  { id: "gpt-oss-20b", name: "GPT OSS 20B (Groq)", provider: "Groq", inputPerMillion: 0.17, outputPerMillion: 0.36, batchMultiplier: 1, tier: "small" },
];

export const providerModels = (provider: Provider) => MODELS.filter((model) => model.provider === provider);
export const findModel = (id: string) => MODELS.find((model) => model.id === id);
