# Model Quality Tiers

Placement is a starting assumption, not a guarantee of parity. Each recommendation should be validated against the user's own prompts and benchmark set.

| Task type | Frontier | Mid | Small | Evidence / judgment |
|---|---|---|---|---|
| Chat | GPT-4.1, Claude Opus 4.1, Gemini 2.5 Pro, Mistral Large, DeepSeek-V4-Pro, GPT OSS 120B | GPT-4.1 mini, Claude Sonnet 4, Gemini 2.5 Flash, Mistral Small, DeepSeek-V4.1-Flash, Qwen 3.8 27B | GPT-4.1 nano, Claude Haiku, Gemini Flash-Lite, Ministral 3B, GPT OSS 20B | Provider model cards plus LiveBench: https://livebench.ai/ |
| Classification/extraction | Frontier | Mid | Small allowed | Structured-task performance varies; public leaderboard evidence plus task-specific pilot required: https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard |
| Summarisation | Frontier | Mid | Small for short standard summaries | Provider cards and factuality benchmarks; small-model factuality must be piloted. |
| Code generation | Frontier | Mid | Small for narrow snippets | Coding benchmark evidence: https://livebench.ai/ |
| RAG/Q&A | Frontier | Mid | Small with strong retrieval | Retrieval context quality can matter more than model size. |
| Agentic/multi-step | Frontier | Mid | Small discouraged | Tool reliability and long-horizon failures justify conservative placement. |
