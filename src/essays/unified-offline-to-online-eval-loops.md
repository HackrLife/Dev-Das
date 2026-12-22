---
title: "Unified Offline-to-Online Eval Loops: Closing the Pre-Deploy vs. Production Drift Gap"
sub: "A trace-promotion spec that turns failed live traces into CI regression cases, and the drift-gap threshold δ at which a golden set stops predicting production."
canonical: https://notes.dev-das.com/p/unified-offline-to-online-eval-loops
---
A golden test set is written before launch, from the inputs the team expects. Production traffic then moves away from it: users phrase requests differently, upstream records change, tools are added and the model behind the API is updated. The offline suite keeps passing while the failures that matter occur on inputs it never contained, and each release is approved on evidence that describes an earlier product.

Most teams run the two halves of evaluation as separate systems. In LangChain’s survey of 1,340 practitioners, [52.4% run offline evaluations on test sets and 37.3% run online evaluations](https://www.langchain.com/state-of-agent-engineering), while 89% have some form of observability for their agents, and quality was the most cited barrier to production, named by 32%. Traces are being collected, but few of them are routed back into the tests that gate a release. A study of practitioners running deployed agents found that 74% of systems depend primarily on human evaluation ( [Pan et al., 2025](https://arxiv.org/abs/2512.04123)), the most expensive way to close that gap.

## The loop
A unified eval loop makes the production trace the unit that moves between online and offline evaluation. It has five stages, and each one writes into the next.

**Capture** records every production run as a trace: inputs, retrieved context, each tool call and its result, the output, the prompt, model and tool versions, latency and token cost. Without the version fields a failing trace cannot be tied to the release that produced it.

**Online scoring** runs in tiers, asynchronously and outside the request path. Deterministic checks (schema validity, tool errors, policy rules) run on 100% of traffic because they cost almost nothing. An LLM judge scores a sample at rate s, and actions tagged as high-stakes are judged on every run regardless of s. User signals such as a thumbs-down, an escalation or a reopened ticket are attached to the same trace.

**Triage** is where a person confirms the failure. Flagged traces land in a review queue, are clustered by failure mode so that twenty instances of one defect become one test, and receive a label: the expected behaviour, or a grading rule where several outputs are acceptable.

**Promotion** writes the labelled trace into one of two suites. Anthropic’s engineering team separates [capability evals, which start at a low pass rate, from regression evals, which should hold a nearly 100% pass rate](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents). A confirmed failure with a known fix goes into the regression suite; one the agent cannot yet handle goes into the capability suite and stays there until it passes reliably. The same guidance holds that 20 to 50 simple tasks drawn from real failures is enough to start.

**Gating** runs the regression suite in CI on every change to a prompt, model, tool or retrieval index, and blocks the release when it fails. Agents are non-deterministic, so each regression case runs k times and must pass all k (pass^k); a case that fails one run in four then cannot pass on a lucky draw.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/8fce0c5d-e433-458e-bb48-1d4539a9efdc_1456x1000.png)

Observability platforms already provide the wiring. LangSmith’s automation rules, for example, combine a filter, a sampling rate and an action, and the actions include [adding a matching trace’s inputs and outputs to a dataset](https://docs.langchain.com/langsmith/rules) or to an annotation queue. The engineering effort goes into the filters, labels and gates.

## The commercial translation
Databricks reports, from aggregated usage across more than 20,000 organisations on its platform, that [companies using evaluation tools get nearly 6x more AI projects into production](https://www.databricks.com/sites/default/files/2026-01/State-of-AI-Agents-2026-Final.pdf). The figure is a correlation and does not separate the effect of evaluation from the maturity of the teams that adopt it, so a team should size the loop on its own numbers. It costs money in three places:

> loop\_cost = N × s × c\_judge + n\_review × t\_review × hourly\_cost + releases × suite\_size × k × c\_case

where N is monthly traces, c\_judge the cost of one judge call, n\_review the flagged traces reviewed, t\_review hours per review and c\_case the cost of one CI case run. The value is the customer-visible defects the gate now stops:

> loop\_value = Δescaped × cost\_per\_escaped\_defect

where cost\_per\_escaped\_defect is the support time, rework, refunds and account risk of one failure that reaches a customer. Run the loop while loop\_value > loop\_cost. Two inputs are rarely measured and need measuring before the result is trusted: the pre-loop escape rate (customer-visible failures per release with no matching offline test) and the review time per flagged trace.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/645ecd07-6939-43fb-881a-680d9de2cf07_1456x860.png)

Engineering overhead is the second line item. A defect reported by a customer without a trace costs reproduction time; one that arrives as a promoted trace, with versions and tool calls attached, is already a failing test. Track the time from customer report to failing CI case, which the loop should bring down to the review SLA.

A worked example, with illustrative volumes: a B2B support agent answers billing and account questions, reads the CRM and can issue credits under a cap, across 40,000 conversations a month.

- **Capture:** every conversation traced with prompt, model and tool versions; credit issuance tagged high-stakes.

- **Online scoring:** schema and policy checks on all 40,000; an LLM judge on a 5% sample (2,000 traces) for groundedness against the retrieved billing record; every credit issuance judged.

- **Triage:** flags, thumbs-downs and escalations go to a queue owned by the support operations lead, with a review SLA of two business days.

- **Promotion:** a wrong-plan answer fixed by a retrieval filter becomes a regression case; a multi-invoice dispute the agent cannot yet resolve becomes a capability case.

- **Gating:** the regression suite runs with k = 3 on every prompt or tool change, and a release ships only if every case passes all three runs.

The judge bill in this setup is 2,000 × c\_judge plus the credit traces, and the review load is whatever the flag rate produces. If review hours exceed the owner’s weekly allocation, raise the judge threshold τ or lower s before the queue backs up.

## Failure modes and breaking thresholds
The loop breaks first at the review queue. Promotion depends on human labels, and once the backlog exceeds one release cycle, failures ship again before they become tests, so the loop is open in practice. Watch the ratio of flagged traces to review capacity; when it passes 1, tighten the flags before adding reviewers to read noise.

Sampling creates blind spots. At a low s, rare failures with a high cost, such as a wrong credit or a data-access error, may never be sampled. Stratify the sample by risk tier rather than drawing uniformly, and keep high-stakes actions at full coverage.

The online judge drifts as well. A judge prompt tuned at launch can diverge from reviewers as traffic changes, and its flags then route the wrong traces. Score a human-labelled sample with the judge each release; when agreement falls below a set level α, recalibrate the judge before trusting its flags.

Promoted suites can be overfitted. A team that edits prompts until every promoted case passes may fit the suite while production quality stays flat. Keep a holdout of fresh production traces that is never used for tuning, and compare. This defines the breaking threshold: drift\_gap = offline\_pass\_rate − holdout\_pass\_rate, scored on the same criteria. When it exceeds δ for two consecutive releases, the suite has stopped predicting production and needs a fresh sample of live traffic.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/d70bc96d-fa61-451d-b199-8de25d5869e5_1456x880.png)

Suites also grow without limit. If every incident becomes a case, CI run time and cost rise with each release until engineers start bypassing the gate. Deduplicate by failure mode, cap the per-commit suite, and move cases that have passed for many releases into a scheduled run. The opposite condition carries a cost too: a suite at 100% gives no signal about new behaviour, which is what the capability suite is for.

Privacy is the last edge case. Production traces carry customer data, and promoting them into a CI dataset copies that data into a system with different access controls. Redact before promotion and set retention on the eval store.

A team carries three lessons into its next build. Instrument version fields and high-stakes tags from the first deployment, because they cannot be added to traces after the fact. Budget review capacity before switching on online scoring. Give the regression suite an owner, a size cap and a retirement rule.

## The trace promotion spec
The spec sets, for each signal, the rule that triggers it, where the signal comes from and what happens next, from first flag to release gate.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/ad0b0c32-ac27-4029-a6a3-670c536c155d_1456x930.png)

## How to adopt it in an existing setup
Introduce the loop in passes ordered by the risk each one removes, and measure the escape rate and review time after every pass.

1. **Version the traces.** Add prompt, model and tool versions and high-stakes tags to every trace, so any failure can be tied to a release.

2. **Gate on what exists.** Turn the current golden set into a regression suite and run it in CI with a pass^k gate on every prompt, model or tool change.

3. **Route hard failures and user signals to an owned queue.** Give it an owner and a review SLA, promote confirmed failures, and aim for the first 20 to 50 cases from real incidents.

4. **Add sampled judge scoring.** Stratify by risk tier, and calibrate the judge against human labels before its flags feed promotion.

5. **Add the drift check.** Hold out fresh production traces each release and resample when drift\_gap exceeds δ.

At a few hundred runs a month, a person can read every trace and the judge tier adds cost without information. The loop also has little to promote where there is no stable expected behaviour, as with an exploratory research assistant, or where releases are rare enough that a manual pre-release review covers them. Where traces hold regulated data that cannot be copied into a test environment, solve redaction first, since a loop that cannot promote traces reduces to monitoring.
