# Prompts

The only AI feature is workload extraction. Cost calculations never use AI.

## Prompt

```text
Extract one or more LLM workload lines from this text. Return only JSON matching this shape:
{"lines":[{"provider":"OpenAI|Anthropic|Google|Mistral|DeepSeek|Groq","modelId":"id","requestsPerMonth":number,"inputTokens":number,"outputTokens":number,"taskType":"chat|classification|summarisation|code|rag|agentic","quality":"frontier|good|cheapest","repeatedPrefixShare":number,"batchShare":number}]}.
Use only the listed model IDs. Infer missing values and keep values within the documented ranges.
Text: <user text>
```

System message:

```text
You extract structured JSON workload data. Never estimate costs.
```

The provider is asked for `response_format: json_object`. The result is validated with Zod in `lib/schema.ts`; unknown model IDs are rejected. Provider failure, timeout, invalid JSON, and schema failure fall back to the manual form.

We tried free-form prose output first, but it was difficult to validate and could silently lose fields. JSON mode plus code-side validation is safer.
