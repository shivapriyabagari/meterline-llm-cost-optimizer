import { z } from "zod";
import { findModel } from "./models";

export const workloadLineSchema = z.object({
  id: z.string().min(1),
  provider: z.enum(["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"]),
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(1).max(100_000_000),
  inputTokens: z.number().int().min(0).max(1_000_000),
  outputTokens: z.number().int().min(0).max(1_000_000),
  taskType: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good", "cheapest"]),
  repeatedPrefixShare: z.number().int().min(0).max(100),
  batchShare: z.number().int().min(0).max(100),
}).superRefine((line, context) => {
  const model = findModel(line.modelId);
  if (!model) {
    context.addIssue({ code: "custom", path: ["modelId"], message: "Choose a supported model." });
  } else if (model.provider !== line.provider) {
    context.addIssue({ code: "custom", path: ["provider"], message: "Provider must match the selected model." });
  }
});

export const intakeSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(10),
});

export const extractedIntakeSchema = z.object({
  lines: z.array(z.object({
    provider: z.string(),
    modelId: z.string(),
    requestsPerMonth: z.number().int(),
    inputTokens: z.number().int(),
    outputTokens: z.number().int(),
    taskType: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
    quality: z.enum(["frontier", "good", "cheapest"]),
    repeatedPrefixShare: z.number().int().min(0).max(100),
    batchShare: z.number().int().min(0).max(100),
    inferredFields: z.array(z.enum([
      "provider", "modelId", "requestsPerMonth", "inputTokens", "outputTokens",
      "taskType", "quality", "repeatedPrefixShare", "batchShare",
    ])).default(["provider", "modelId", "requestsPerMonth", "inputTokens", "outputTokens", "taskType", "quality", "repeatedPrefixShare", "batchShare"]),
  })),
});
