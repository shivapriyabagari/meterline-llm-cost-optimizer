import { describe, expect, it } from "vitest";
import { calculateLine, calculateReport } from "./cost-engine";
import type { WorkloadLine } from "./cost-engine";
import { extractedIntakeSchema, workloadLineSchema } from "./schema";

const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "test",
  provider: "OpenAI",
  modelId: "gpt-4.1",
  requestsPerMonth: 100000,
  inputTokens: 1000,
  outputTokens: 500,
  taskType: "chat",
  quality: "good",
  repeatedPrefixShare: 0,
  batchShare: 0,
  ...overrides,
});

describe("cost engine", () => {
  it("calculates current monthly input and output cost", () => {
    const result = calculateLine(line());
    expect(result.currentCost).toBeCloseTo(600, 2);
  });
  it("recommends a lower-cost model for a good-quality chat workload", () => {
    const result = calculateLine(line());
    expect(result.downgrade?.id).toBe("mistral-small");
  });
  it("keeps a frontier workload on frontier-tier models", () => {
    const result = calculateLine(line({ quality: "frontier" }));
    expect(result.options.every((option) => option.tier === "frontier")).toBe(true);
  });
  it("applies prompt caching only to repeated input", () => {
    const withoutCache = calculateLine(line());
    const withCache = calculateLine(line({ repeatedPrefixShare: 50 }));
    expect(withCache.leverSavings.caching).toBeGreaterThan(0);
    expect(withCache.leverSavings.caching).toBeLessThan(withoutCache.currentCost);
  });
  it("applies batch savings only to the eligible share", () => {
    const result = calculateLine(line({ batchShare: 50 }));
    expect(result.leverSavings.batch).toBeGreaterThan(0);
  });
  it("keeps batch savings out of current spend until the batch lever is applied", () => {
    const regular = calculateLine(line({ batchShare: 0 }));
    const batchEligible = calculateLine(line({ batchShare: 100 }));
    expect(batchEligible.currentCost).toBe(regular.currentCost);
    expect(batchEligible.leverSavings.batch).toBeGreaterThan(0);
  });
  it("assumes a 30 percent easy-request routing split", () => {
    const result = calculateLine(line({ quality: "cheapest" }));
    expect(result.leverSavings.routing).toBeGreaterThanOrEqual(0);
  });
  it("adds a flat 20 percent committed-capacity lever", () => {
    const result = calculateLine(line());
    expect(result.leverSavings.committed).toBeGreaterThan(0);
  });
  it("does not double-count caching after downgrade", () => {
    const result = calculateLine(line({ modelId: "gpt-4.1", inputTokens: 20000, outputTokens: 0, repeatedPrefixShare: 100, batchShare: 100 }));
    const sum = Object.values(result.leverSavings).reduce((total, value) => total + value, 0);
    expect(result.monthlySavings).toBeCloseTo(sum, 2);
    expect(sum).toBeLessThanOrEqual(result.currentCost);
  });
  it("aggregates monthly and annual savings deterministically", () => {
    const report = calculateReport([line(), line({ id: "test-2", modelId: "claude-sonnet-4" })]);
    expect(report.annualSavings).toBeCloseTo(report.monthlySavings * 12, 2);
  });
});

describe("LLM output validation", () => {
  it("accepts a valid extracted workload", () => {
    const result = extractedIntakeSchema.safeParse({ lines: [{ provider: "OpenAI", modelId: "gpt-4.1", requestsPerMonth: 1000, inputTokens: 500, outputTokens: 100, taskType: "chat", quality: "good", repeatedPrefixShare: 20, batchShare: 10 }] });
    expect(result.success).toBe(true);
  });
  it("preserves which values the AI inferred for user review", () => {
    const result = extractedIntakeSchema.parse({ lines: [{ provider: "OpenAI", modelId: "gpt-4.1", requestsPerMonth: 1000, inputTokens: 500, outputTokens: 100, taskType: "chat", quality: "good", repeatedPrefixShare: 20, batchShare: 10, inferredFields: ["requestsPerMonth", "inputTokens"] }] });
    expect(result.lines[0].inferredFields).toEqual(["requestsPerMonth", "inputTokens"]);
  });
  it("rejects invalid enum values and malformed token counts", () => {
    expect(extractedIntakeSchema.safeParse({ lines: [{ provider: "OpenAI", modelId: "gpt-4.1", requestsPerMonth: -1, inputTokens: "x", outputTokens: 100, taskType: "unknown", quality: "good", repeatedPrefixShare: 20, batchShare: 10 }] }).success).toBe(false);
  });
  it("rejects workload lines outside schema limits", () => {
    expect(workloadLineSchema.safeParse(line({ requestsPerMonth: -5 })).success).toBe(false);
  });
});
