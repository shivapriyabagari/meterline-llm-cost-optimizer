import { findModel, MODELS, type ModelPricing, type Quality, type TaskType } from "./models";

export type WorkloadLine = {
  id: string;
  provider: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  quality: Quality;
  repeatedPrefixShare: number;
  batchShare: number;
  inferredFields?: string[];
};

export type LineResult = {
  line: WorkloadLine;
  currentModel: ModelPricing;
  currentCost: number;
  downgrade: ModelPricing | null;
  options: Array<ModelPricing & { monthlyCost: number; tradeOff: string }>;
  leverSavings: { downgrade: number; caching: number; batch: number; routing: number; committed: number };
  optimizedCost: number;
  monthlySavings: number;
  reason: string;
  leverOrder: string[];
};

export type Report = {
  lines: LineResult[];
  currentMonthly: number;
  optimizedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function calculateModelCost(model: ModelPricing, line: WorkloadLine, batchShare = line.batchShare) {
  const inputTokens = line.requestsPerMonth * line.inputTokens;
  const outputTokens = line.requestsPerMonth * line.outputTokens;
  const batchEligible = clamp(batchShare, 0, 100) / 100;
  const standardShare = 1 - batchEligible;
  const inputCost = (inputTokens / 1_000_000) * model.inputPerMillion;
  const outputCost = (outputTokens / 1_000_000) * model.outputPerMillion;
  const standardCost = (inputCost + outputCost) * standardShare;
  const batchCost = (inputCost + outputCost) * batchEligible * model.batchMultiplier;
  return standardCost + batchCost;
}

export function eligibleForQuality(model: ModelPricing, quality: Quality, task: TaskType) {
  if (quality === "cheapest") return true;
  if (quality === "good") return model.tier !== "small" || ["classification", "summarisation", "rag"].includes(task);
  return model.tier === "frontier";
}

export function calculateLine(line: WorkloadLine): LineResult {
  const currentModel = findModel(line.modelId);
  if (!currentModel) throw new Error(`Unknown model: ${line.modelId}`);

  const currentCost = calculateModelCost(currentModel, line, 0);
  const eligible = MODELS.filter((model) => eligibleForQuality(model, line.quality, line.taskType));
  const options = eligible
    .map((model) => ({
      ...model,
      monthlyCost: calculateModelCost(model, line, 0),
      tradeOff: model.tier === "frontier" ? "Highest confidence; highest list price" : model.tier === "mid" ? "Balanced quality and cost" : "Lowest price; validate task-specific quality",
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost)
    .slice(0, 3);
  const cheapestOption = options[0] ?? null;
  const downgrade = cheapestOption && cheapestOption.monthlyCost < currentCost ? cheapestOption : null;
  const downgradeModel = downgrade ?? currentModel;
  const downgradeCost = calculateModelCost(downgradeModel, line, 0);
  const downgradeSavings = Math.max(0, currentCost - downgradeCost);

  // Apply levers in a fixed order on the remaining baseline.
  let remaining = downgradeCost;
  let caching = 0;
  if (line.repeatedPrefixShare > 0) {
    const repeatedInputTokens = line.requestsPerMonth * line.inputTokens * (clamp(line.repeatedPrefixShare, 0, 100) / 100);
    const cacheRead = downgradeModel.cacheReadPerMillion ?? downgradeModel.inputPerMillion * 0.1;
    const cacheSavings = (repeatedInputTokens / 1_000_000) * Math.max(0, downgradeModel.inputPerMillion - cacheRead);
    caching = Math.min(remaining, Math.max(0, cacheSavings));
    remaining -= caching;
  }
  let batch = 0;
  if (line.batchShare > 0) {
    const batchShare = clamp(line.batchShare, 0, 100) / 100;
    batch = Math.min(remaining, remaining * batchShare * (1 - downgradeModel.batchMultiplier));
    batch = Math.max(0, batch);
    remaining -= batch;
  }
  let routing = 0;
  if (line.quality !== "frontier") {
    const small = MODELS.filter((model) => model.tier === "small" && eligibleForQuality(model, line.quality, line.taskType))
      .sort((a, b) => calculateModelCost(a, line, 0) - calculateModelCost(b, line, 0))[0];
    if (small) {
      const easyShare = 0.3;
      const currentEasyShareCost = remaining * easyShare;
      const smallListCost = calculateModelCost(small, line, 0);
      const repeatedInputTokens = line.requestsPerMonth * line.inputTokens * (clamp(line.repeatedPrefixShare, 0, 100) / 100);
      const smallCacheRead = small.cacheReadPerMillion ?? small.inputPerMillion * 0.1;
      const smallCacheSavings = (repeatedInputTokens / 1_000_000) * Math.max(0, small.inputPerMillion - smallCacheRead);
      const smallAfterCache = Math.max(0, smallListCost - smallCacheSavings);
      const batchShare = clamp(line.batchShare, 0, 100) / 100;
      const smallAfterBatch = smallAfterCache * (1 - batchShare * (1 - small.batchMultiplier));
      routing = Math.min(currentEasyShareCost, Math.max(0, currentEasyShareCost - smallAfterBatch * easyShare));
      remaining -= routing;
    }
  }
  const committed = remaining * 0.2;
  remaining -= committed;

  return {
    line,
    currentModel,
    currentCost,
    downgrade,
    options,
    leverSavings: { downgrade: downgradeSavings, caching, batch, routing, committed },
    optimizedCost: Math.max(0, remaining),
    monthlySavings: Math.max(0, currentCost - remaining),
    reason: downgrade && downgrade.id !== currentModel.id
      ? `Use ${downgrade.name} for this ${line.taskType} workload when it meets the selected quality tier.`
      : "No lower-cost model met the selected quality requirement; keep the current model.",
    leverOrder: ["1. Model downgrade", "2. Prompt caching", "3. Batch pricing", "4. 30/70 intelligent routing", "5. 20% committed capacity"],
  };
}

export function calculateReport(lines: WorkloadLine[]): Report {
  const results = lines.map(calculateLine);
  const currentMonthly = results.reduce((sum, result) => sum + result.currentCost, 0);
  const optimizedMonthly = results.reduce((sum, result) => sum + result.optimizedCost, 0);
  const monthlySavings = Math.max(0, currentMonthly - optimizedMonthly);
  return { lines: results, currentMonthly, optimizedMonthly, monthlySavings, annualSavings: monthlySavings * 12 };
}
