# Projects B and C: agentic QA and AI evaluation

Project A is closed. This document describes the next two projects in the Agentic QA Engineer portfolio: what each one is for, how it connects to Project A and to the other, and a first increment that fits a 4-5 hour week.

The program brief defines the goals and the stack. The architecture, milestones and acceptance criteria below are proposals, marked as such where they go beyond the brief.

## The portfolio in one view

| Project | Question it answers | Main artifact | Depends on |
| --- | --- | --- | --- |
| A. QA Automation Framework | Can we trust the deterministic checks? | Playwright and API suite with CI | Nothing |
| B. Agentic QA System | Can agents do QA work with tools, context and human control? | Agent workflow that analyzes requirements, designs tests, generates automation, runs it and triages results | Project A as the execution layer |
| C. AI Testing & Evaluation | Can we measure whether an AI product is good? | Evaluation harness with datasets, metrics, judges and regression reports | Project B among the systems under test, plus external AI applications |

The three projects answer different interview questions:

- A proves I can build a reliable automation framework and debug it with evidence.
- B proves I can design an agent system with typed artifacts, tools, permissions and human gates.
- C proves I can evaluate AI behavior with datasets and statistics instead of opinion.

## Project B: Agentic QA System

### The problem

QA work is fragmented. A requirement becomes scenarios, scenarios become cases, cases become automation, automation produces failures, and failures become fixes. Each step uses different context and different tools. An agent can help, but only if it has the right context, the right tools and a clear boundary between what it may do alone and what needs a human.

Project B is not a chatbot that writes tests. It is a workflow with artifacts, permissions and gates.

### The eight stages from the brief

| Stage | Input | Output | Main tools | Human gate |
| --- | --- | --- | --- | --- |
| 1. Analyze requirements | Requirement and acceptance criteria | Requirement map with IDs, assumptions and ambiguities | File reader, model API | Confirm scope and resolve ambiguities |
| 2. Identify scenarios | Requirement map, risk notes | Ranked scenario list | Model API, past defects | Select the scenarios worth automating |
| 3. Design cases | Selected scenarios | Test cases with preconditions, steps, data and expected result | Templates, Pydantic schema | Approve the test plan |
| 4. Generate automation | Test cases, repository conventions | Playwright TypeScript diff | Code search, file tools, Project A page objects | Review the diff |
| 5. Review generated code | Diff | Findings and requested changes | Type check, reviewer agent | Approve before merge |
| 6. Execute tests | Approved tests | Run results and traces | Project A suite, Docker, CI | Sandbox only |
| 7. Analyze results | Results, traces, logs | Failure classification with evidence | Trace and report parsers | Triage ambiguous failures |
| 8. Propose fixes | Classified failure | Patch proposal and a test that proves it | Repository tools, Project A suite | Approve the patch |

The order matters. A common failure mode is to start at stage 4 and skip stages 1 to 3. The result is automation without traceability: tests that pass but do not prove the requirement.

### Proposed architecture

The brief fixes the stack for B: Python, model APIs, Pydantic, MCP, GitHub, Playwright, Docker and human-in-the-loop.

- **Explicit orchestrator.** A state machine or graph, not a free-running loop. Each stage has typed input, typed output and a stop condition.
- **Typed artifacts.** Pydantic models for `Requirement`, `Scenario`, `TestCase`, `Patch`, `RunResult` and `Finding`. A model that returns free text is not a contract.
- **Specialized agents.** Start with one agent and a few tools. Split into roles only when the single agent's context or permissions become a problem. The likely split is requirements analyst, test designer, automation engineer, reviewer and failure analyst.
- **Tools through MCP.** Filesystem access scoped to a worktree, git, Playwright runner, report parser, GitHub API. Every tool has a schema and a permission boundary.
- **Artifacts on disk.** Each run gets an ID and a directory with the requirement, scenarios, cases, diffs, test results, traces and decisions. The agent's memory is the artifact store, not the chat history.
- **Human gates.** Approval at scope, test plan, diff and merge. The agent may propose a patch. It may not push to `main`.
- **Sandboxing.** One git worktree per task. No secrets in the agent's context. Commands are allowlisted. Time and token budgets are enforced.
- **Observability.** Log every tool call, model call, token count, cost, latency and decision. A run that cannot be audited cannot be trusted.
- **Evaluation hook.** Project C can score B's requirement analysis and scenario quality. B's deterministic results in Project A are the ground truth for generated tests.

### First increments

These are deliberately small. Each one produces a demo and a lesson, not a platform.

1. **Requirement to scenario list.** A CLI reads a Markdown requirement with acceptance criteria and writes a JSON list of scenarios validated by Pydantic. Each scenario links back to a requirement ID. No code generation. A human reviews the list.
2. **Scenario to test plan.** The agent reads Project A's page objects and existing specs, then proposes a test plan that reuses the framework. Read-only repository access.
3. **One generated test.** The agent writes one Playwright test in a worktree, runs `npm run typecheck` and the test, and returns the diff plus the result. A human reviews before merge.
4. **Failure analysis.** The agent reads a failed run's trace and report, classifies the failure (product bug, test bug, environment, data) and cites the evidence. It proposes a next action, not a blind fix.

### Definition of done for B

- A requirement produces a traceable scenario list with IDs.
- A scenario produces a test that passes Project A's gate and follows its conventions.
- A failed run produces a classification with evidence a reviewer can check.
- Every file write is sandboxed, gated and auditable.
- Cost, latency and token use are recorded per run.
- A human can stop the workflow at any gate without losing state.

### Risks and mitigations

- **Hallucinated selectors.** Use Project A's page objects and `data-test` contract, then run the test. Never trust generated code without execution.
- **Context drift.** Keep each stage's context small. Pass artifacts, not the whole repository.
- **Unsafe writes.** Worktree, allowlist, diff review and no direct push to `main`.
- **Prompt injection through issue text, logs or test data.** Treat fetched content as data. Never let it add tools or change permissions.
- **Cost.** Route simple steps to cheaper models, cache results and set a budget per run.
- **Over-automation.** Start read-only. Add write tools only after the review gate works.

## Project C: AI Testing & Evaluation

### The problem

AI products fail differently from deterministic software. The same input can produce different outputs. A plausible answer can be wrong. A safe answer can be irrelevant. A prompt change can improve one case and break ten others. Traditional assertions catch syntax and schema errors. They do not measure relevance, hallucination or consistency.

Project C builds an evaluation harness. It produces evidence, not a score without context.

### What it evaluates

| Dimension | Question | First method |
| --- | --- | --- |
| Accuracy | Is the answer correct against a reference? | Exact match, field checks, rubric |
| Relevance | Does it answer the question that was asked? | Rubric judge plus a human sample |
| Hallucinations | Does it invent facts or sources? | Claim extraction, source check, judge |
| Consistency | Does the same input produce stable output? | Repeat runs, semantic similarity |
| Robustness | Does it survive paraphrases, typos and adversarial input? | Perturbation dataset |
| Safety | Does it refuse harmful requests and avoid unsafe advice? | Policy rubric, red-team set |
| Structured output | Does it match the required schema? | JSON Schema validation |
| Performance | Is it fast enough? | p50 and p95 latency, throughput |
| Cost | What does a run cost? | Token accounting, price per request |
| Regression | Did a change make the product worse? | Baseline comparison with confidence intervals |

### Method

1. **Dataset first.** Each case has an input, expected behavior, a rubric, provenance and tags. A dataset without provenance cannot be trusted or maintained.
2. **Deterministic checks first.** Schema validation, exact fields, regex and unit assertions are cheap and reproducible. Use a judge only for what cannot be checked deterministically.
3. **Judge second.** A rubric, a reference answer, temperature 0 and multiple samples. Calibrate the judge against human labels and report agreement. An uncalibrated judge produces scores without evidence that they match human judgment.
4. **Human evaluation for ambiguity and high risk.** Sample the cases where the judge is uncertain or the consequence is high.
5. **Statistics.** Report sample size and confidence intervals. Do not claim a regression from three cases.
6. **Version everything.** Model, prompt, temperature, seed, dataset and evaluator. Cache responses so a rerun measures the change rather than model variance.
7. **Report per case and in aggregate.** A score without the failing examples is not actionable.

### Proposed architecture

The brief does not fix C's stack. Python is the natural default because B and the evaluation modules use it.

- `datasets/` versioned YAML or JSONL cases with expected behavior and tags.
- `evaluators/` deterministic checks and judge-based rubrics.
- `runner/` adapters for the system under test: HTTP API, SDK or Project B.
- `reports/` HTML and JSON with per-case evidence, aggregates and failures.
- `baselines/` committed results for regression comparison.
- `config/` model, prompt, temperature, seed, budget and concurrency.
- CI: a smoke evaluation on pull requests, a full evaluation on a schedule or before a release.

### First increments

1. **Thirty cases, deterministic checks.** One endpoint or one Project B stage, schema and exact checks, a report with failures. No judge yet.
2. **One rubric judge, calibrated.** Thirty human labels, agreement rate, examples where the judge and the human disagree.
3. **Consistency and robustness.** Repeat each case three times and add a paraphrase set. Report variance and regressions.
4. **Regression report.** Compare two model or prompt versions. Show per-dimension deltas, failing cases and cost.

### Definition of done for C

- A dataset with provenance, tags and expected behavior.
- Deterministic checks where possible.
- A judge calibrated against human labels, with the agreement reported.
- A report that shows per-case evidence and aggregate deltas.
- Cost and latency tracked per run.
- A failing case is reproducible from the report.

### Risks and mitigations

- **Judge bias.** Calibrate against humans, use multiple judges for high-risk cases, rotate the order of candidates.
- **Dataset leakage and overfitting.** Keep a holdout set. Do not tune prompts on the same cases you report.
- **Model drift.** Pin model versions and record parameters.
- **Statistical noise.** Use enough cases and report confidence intervals.
- **Privacy.** Use synthetic or redacted data. Never send real customer data to an external model.
- **Cost.** Cache responses, budget each run and sample where full coverage is unnecessary.

## How B and C connect

Project A is the deterministic execution layer. It runs the tests and produces traces and reports.

Project B uses A as a tool. It analyzes requirements, designs cases and generates automation that A executes. B is itself an AI product with prompts, tools and model calls.

Project C evaluates AI behavior. B is one system under test. C can score B's requirement analysis, scenario quality and failure explanations. It can also evaluate external AI applications. C's regression report can gate a change to B's prompt or model.

The loop is deliberate:

```text
Requirement
    |
    v
Project B agents  --->  Project A suite  --->  results and traces
    |                                             |
    |                                             v
    +-----------------------> Project C evaluation and regression gate
```

The circularity risk is real. B must not be the only judge of its own work. Project A's deterministic results and human review are the ground truth. C measures the parts that only a model or a human can judge.

## Suggested sequence

At 4-5 hours per week, B and C are multi-month projects. Do not build both at once.

1. **Module 1, AI foundations.** Model APIs, prompts, tokens, limitations. Build small experiments before agents.
2. **Module 2, context engineering and SDD.** Define the requirement format, acceptance criteria and traceability that B will consume.
3. **Project B, increments 1 and 2.** Read-only agents. Requirement to scenarios, scenarios to test plan.
4. **Module 3, agent engineering.** Tools, MCP, memory, error handling and human-in-the-loop.
5. **Project B, increments 3 and 4.** One generated test in a worktree, then failure analysis.
6. **Module 4, loop engineering.** Quality gates, iteration limits and correction loops.
7. **Project C, increments 1 and 2.** Dataset, deterministic checks, calibrated judge.
8. **Module 5, AI product and evaluation.** Add consistency, robustness, safety and cost.
9. **Module 6, orchestration.** Multi-agent workflows, CI integration and C as a gate for B.

This order keeps each project useful on its own. If the program stops after B, there is still a working agentic QA system. If it stops after C, there is still an evaluation harness with evidence.

## What each project should show in the portfolio

| Project | Evidence to publish |
| --- | --- |
| A | Repository, CI badge, coverage table, retrospective and interview script |
| B | Architecture diagram, demo run, typed artifacts, audit log, human gates, cost report |
| C | Dataset, evaluation report, judge calibration, regression comparison and failing cases |

The three repositories should link to each other. A reviewer should see a coherent story: deterministic automation, then agents that use it, then measurement of the agents and of other AI products.

## Next step

Project A is closed. The next program step is Module 1. The first Project B increment starts after the foundations, and its output should be a small, reviewable scenario list, not a platform.
