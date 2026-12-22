---
title: "Single-Agent Loops vs. Multi-Agent Orchestration: A Framework"
sub: "A five-gate decision tree for choosing between one loop and a team of agents, and the ~45% single-agent success rate above which adding agents stops paying."
canonical: https://notes.dev-das.com/p/single-agent-loops-vs-multi-agent
---
Most teams settle on a multi-agent architecture before they have measured a single agent on the task. A planner, a researcher, a writer and a reviewer each get a prompt and a graph to pass messages along, and the system ships with more model calls, more places to lose state and a latency floor set by its slowest branch. When the work is a chain of dependent steps, each handoff strips out context the next agent needed, and the graph does worse than one loop would have, at a multiple of the cost.

The evidence now supports a cutoff rather than a preference. Across 180 controlled configurations spanning four benchmarks, five architectures and three model families, every multi-agent variant degraded performance on a sequential planning benchmark by 39% to 70%, while centralised coordination improved a parallelisable financial-reasoning benchmark by 80.8% ( [Kim et al., 2025](https://arxiv.org/abs/2512.08296)). The same architecture helps or hurts depending on the shape of the work, so the choice has to be made task by task.

## What a second agent buys, and what it costs
A second agent buys a fresh context window, parallel wall-clock time and a narrower prompt, and it costs a handoff. Whatever the receiving agent needs to act correctly has to be written into its brief, and anything left out is either rediscovered at extra token cost or guessed. Cognition’s engineers state the failure precisely: [actions carry implicit decisions, and conflicting decisions carry bad results](https://cognition.com/blog/dont-build-multi-agents). Two sub-agents building parts of one artefact each make small decisions about scope and style that the other never sees, and the merge step inherits the conflict.

Three properties of a task decide whether that trade is worth making. **Dependency** is the share of subtasks that need another subtask’s output before they can start; a planning chain, a CRM update that reads and then writes, or a change across tightly coupled files is high-dependency, while researching twenty unrelated accounts is low. **Handoff overhead** is how much shared state a worker must carry to act correctly, relative to the work it does. A worker that can be briefed in a self-contained spec, with the objective, output format, tools and sources, and clear boundaries that Anthropic’s team found [each subagent needs](https://www.anthropic.com/engineering/multi-agent-research-system), has low overhead; a worker that must respect dozens of decisions made earlier in the run has high overhead, and its brief either balloons or drifts. **Breadth** is whether the material the task must read exceeds what one context window can hold and reason over well.

Between a pure single loop and a full multi-agent graph sits the option most teams skip, a **single loop with isolated sub-tasks**. One agent owns the plan, the state and every write. It dispatches read-only work such as search, extraction and summarisation into fresh contexts and receives compressed results back, never decisions. Decision-making stays in one place while breadth still gets fresh windows.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/bcc33014-8098-47c3-a55a-bdba1f90bf02_1456x900.png)

Topology matters once you do fan out. In the same study, independent agents with no central check amplified errors 17.2 times through unchecked propagation, while a centralised orchestrator contained amplification to 4.4 times. When the decision tree sends a task to multiple agents, it sends it to an orchestrator that validates each worker’s output, not to peers that message each other.

## The commercial translation
The cost side has been measured. The vendor team behind a production research system reports that agents typically use about 4× more tokens than chat and multi-agent systems about 15×, so on those two figures a multi-agent run costs roughly four times a single-agent run of the same task. In their evaluation, token usage alone explained 80% of performance variance, which means much of the multi-agent gain is bought with spend, and the team is explicit that the architecture needs tasks valuable enough to pay for it.

Write the run rule per task:

net\_gain = V × (S\_multi − S\_single) − (m − 1) × C\_single − H\_cost

Here V is the value of a successful task, S\_multi and S\_single are the measured success rates of each architecture on your eval set, m is the token multiple of the multi-agent run over the single loop, C\_single is the loop’s cost per task, and H\_cost is the cost of handoff failures that reach a person (rework minutes × loaded cost per minute). Fan out only where net\_gain > 0 on your own eval. Where latency matters, add the wall-clock term: a fan-out finishes in the time of its slowest branch plus synthesis, a loop in the sum of its steps. The same team reports that parallel sub-agents and parallel tool calls cut research time by up to 90% for complex queries, which holds only when the steps were genuinely independent.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/2b85205d-a26c-45cd-8aea-d54d5e2760f9_1456x860.png)

**Worked example (illustrative).** An outbound team runs an agent that prepares weekly sequences for 20 target accounts. Each account needs eight to ten sources read (filings, job posts, product changes, prior touches), and each then gets one personalised three-email sequence written and logged to the CRM. Put through the gates, the job splits into three steps with different answers.

Account research is low on dependency, since the accounts are unrelated; low on handoff overhead, since one spec per account carries the domain, the questions and a return schema; and high on breadth, since around two hundred sources will not fit one window. Assuming the single loop’s measured success on this step sits below the saturation line, it fans out to one worker per account, each validated centrally against the schema. Sequence writing is high on dependency, because email two refers to email one, and high on handoff overhead, because voice, offer, suppression rules and prior touches bear on every line, so one loop writes all three emails per account from the returned briefs. The CRM write-back is dependent and an error is a bad record, so the same loop writes behind a schema check in code. The token multiple is then paid only on the research step, where breadth makes a single loop slow or incomplete.

## Failure modes and breaking thresholds
The first threshold is capability saturation. Coordination yields diminishing or negative returns once single-agent baselines exceed about 45% (Kim et al., 2025). Above that line, spend engineering time on the single loop’s tools, context and verification. Treat 45% as a starting value to recalibrate on your own evals, since it was fitted on four benchmarks.

The second is tool density. Under a fixed compute budget, the same study found that tool-heavy tasks suffer disproportionately from multi-agent overhead, as each worker spends its share of the budget orienting itself among tools rather than using them. Where a task calls many tools per step, a single loop with a curated toolset usually wins.

The third is effort calibration. Early versions of the vendor’s research system spawned 50 subagents for simple queries. The fix was scaling rules written into the lead agent’s prompt: one agent with 3 to 10 tool calls for simple fact-finding, 2 to 4 sub-agents for direct comparisons, and more than 10 only for complex research with clearly divided responsibilities. An orchestrator without such a rule overspends on easy inputs, and because that team’s lead agents ran sub-agents synchronously, the slowest worker also set the latency floor for every run.

The fourth is coordination itself. An analysis of more than 1,600 annotated traces from seven multi-agent frameworks identified 14 failure modes in three categories: system design issues, inter-agent misalignment and task verification ( [Cemri et al., 2025](https://arxiv.org/abs/2503.13657)). A single loop cannot suffer inter-agent misalignment and has one place to verify.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/5c1e1430-9993-486c-873d-955a6172e549_1456x820.png)

## The complexity cutoff decision tree
Run every agent task through these gates in order before choosing an architecture. The first gate that routes the task away decides it.

1. **Dependency.** Do most subtasks need another subtask’s output to start? If yes, use a single loop.

2. **Handoff.** Can each worker be briefed in a self-contained spec (objective, output format, tools and sources, boundaries) without inheriting earlier decisions? If no, use a single loop with isolated read-only sub-tasks.

3. **Breadth.** Does the material exceed what one context window can reason over? If no, use a single loop.

4. **Saturation.** Is the single loop’s measured success on your eval below about 45%? If no, improve the single loop.

5. **Economics.** Is V × ΔS > (m − 1) × C\_single + H\_cost? If yes, use a centralised orchestrator with validated workers; if no, use a single loop with isolated sub-tasks.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/e39c0f34-5617-4f70-94c0-c81e104f2867_1456x1080.png)

## How to adopt it in an existing setup
With a multi-agent graph already in production, refactor in the order that removes coordination risk first and token cost second, measuring success rate, tokens per task and wall-clock time per task on a fixed eval set after every pass.

1. **Centralise writes.** Route every write to an external system through one agent behind a validation step in code, and make every other agent read-only.

2. **Replace peer messaging with an orchestrator.** Where agents talk to each other directly, put one coordinator between them that checks each worker’s output against a schema.

3. **Collapse sequential chains.** Merge agents that pass work along a dependent chain into one loop, and re-run the eval.

4. **Add effort rules.** Write the number of workers and tool calls per task class into the orchestrator’s prompt, so simple inputs never fan out.

5. **Price the remaining fan-outs.** Run both architectures on the same eval and keep a fan-out only where the run rule is positive.

## When not to use it
The tree assumes a representative eval set. Without one, the saturation and economics gates are guesses, so start with a single loop and build the eval first. It adds little for a single-purpose agent with a short, fixed workflow, where there is nothing to fan out. And the 45% crossover and the token multiple come from specific setups, so rerun both on your own stack before they decide a large budget.
