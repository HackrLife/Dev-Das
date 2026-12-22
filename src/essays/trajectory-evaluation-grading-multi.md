---
title: "Trajectory Evaluation: Grading Multi-Step Reasoning, Tool Selection, and Recovery"
sub: "A trajectory rubric, and the rule for when grading the path pays: expected hidden-defect cost per run above grading cost per run."
canonical: https://notes.dev-das.com/p/trajectory-evaluation-grading-multi
---
Most agent evals score the last message.

If the refund was issued, the ticket closed or the report contained the right figure, the trial passes. That scoring cannot see an agent that called the wrong tool twice before finding the right one, wrote a malformed record and then overwrote it, or skipped a confirmation step it was told never to skip.

In a corpus of 2,790 deep-research agent runs, [36.9% of successful trajectories still contained at least one annotated error span](https://arxiv.org/html/2606.02060v2) ( _Wang et al., 2026)_. A final-answer eval scores every one of those as a clean pass.

The defects matter commercially because they do not stay hidden. Extra tool calls are paid for on every run, a bad intermediate write becomes a data-quality ticket weeks later, and a policy step skipped on a passing run is skipped on the failing run that follows. Outcome-only scoring reports the agent as healthy while its cost per task and its incident rate both climb.

## What a trajectory eval actually grades
A trajectory is the full record of one trial: the plan, each model call, each tool call with its arguments and result, any error and the step that followed it, and the final state of the environment. Trajectory evaluation splits that record into spans and grades each span type against its own check.

The first design decision is what not to grade. Vendor guidance from Anthropic’s engineering team warns that checking for an exact sequence of tool calls is [too rigid and “results in overly brittle tests, as agents regularly find valid approaches that eval designers didn’t anticipate”](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents). The same guidance recommends grading the outcome, the final state of the environment, as the primary verdict. A trajectory rubric therefore grades properties of the path (was each tool permitted at that step, were the arguments valid, did the agent recover from its own errors, did it stay within policy) and leaves the exact route open.

The pipeline has four parts. **Trace capture** records every span with a step index, tool name, arguments, result and token count. **Span segmentation** labels each span by type: plan, tool call, error, recovery and final state. **Graders** are assigned by span type, with code assertions wherever the check is deterministic (tool permitted, arguments valid against the schema, forbidden action absent, final state correct) and a model-based judge only where judgement is needed, such as whether a plan covers the task’s constraints. **Aggregation** turns span scores into one of three verdicts: pass, pass with defects, or fail. The middle verdict is the reason to build the system, because it routes successful-but-flawed runs into a review queue instead of the pass column.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/e56ab28f-a52d-4b03-bb54-49da29de48ba_1456x860.png)

## The commercial translation
The question an operator has to answer is whether grading the path costs less than the defects it finds. Per run, the expected cost of defects that outcome scoring misses is:

> hidden\_defect\_cost = p\_success × p\_defect\_given\_success × cost\_per\_defect

and the cost of grading the path is:

> grading\_cost = judge\_tokens × price\_per\_token + sample\_rate × review\_minutes × loaded\_cost\_per\_minute

Code assertions cost close to nothing per run, so grading\_cost is driven by how many spans need a model judge and what share of flagged runs a person reviews. The rule is to run trajectory grading on a workflow while hidden\_defect\_cost > grading\_cost. The input you have to measure first is p\_defect\_given\_success: take a sample of runs your outcome eval passed, grade their trajectories by hand, and count. The 36.9% figure above comes from one deep-research corpus and is a reason to measure, not a value to borrow.

Reliability is the second line item. τ-bench introduced pass^k, the probability that all k independent trials of the same task succeed, and its authors found the best agent’s pass^8 on the retail domain fell below 25% ( [Yao et al., 2024](https://arxiv.org/abs/2406.12045)). Anthropic’s guidance gives the arithmetic plainly: a 75% per-trial success rate over three trials gives roughly 42% pass^3. A customer who runs the same task three times experiences the second number. Trajectory grading is how you find out why the same task fails on one run in four, because the failing and passing runs usually diverge at a specific span.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/979d36a9-267c-42b7-92c7-449138c6fc7d_1456x880.png)

The common operator case is a support agent that issues refunds through a ticketing system, a billing API and a CRM. Applied to one week of its traces, the framework produces a breakdown like this (illustrative):

- **Outcome eval:** the refund amount and ticket status match the expected final state, so the run passes today.

- **Tool selection:** the agent called the customer-lookup tool three times with the same arguments, a redundant-call defect that costs tokens and latency on every affected run.

- **Argument accuracy:** one CRM note was written with the wrong account identifier and corrected two steps later, leaving an audit record that points at the wrong customer.

- **Policy compliance:** on refunds above the approval limit, the agent wrote to billing before the confirmation step the policy requires.

- **Verdict:** pass with defects, routed to review, and the policy violation is promoted into a regression test.

None of those four defects would appear in an outcome-only report, and each has a cost you can price with the formula above.

## Failure modes and breaking thresholds
The first failure is grading the route instead of the properties. Rubrics written as “step 1 must be lookup, step 2 must be refund” fail correct runs and train the team to distrust the eval. Write every check as a property that any valid route satisfies.

The second is relying on a model judge to find errors in long traces. In the same study, frontier LLMs asked to locate the first error span in a trajectory without a structured method [got it right only 10% to 16% of the time](https://arxiv.org/html/2606.02060v2), and about 20% to 24% with the authors’ claim-centric auditing framework. A judge can rate a plan; it should not be the only check on which step went wrong. Every span type that can be checked in code should be.

The third is token burn from the eval itself. A judge that reads the full trace on every run can cost a meaningful share of the run it is grading. Run code assertions on every run, send the judge only the spans that need judgement, and grade full traces on a sample. The step-efficiency check has a related trap: a fixed step limit fails runs on hard tasks. Set the efficiency threshold k\_eff from the distribution of steps on your own passing runs (for example, flag runs above the 90th percentile for that task type) and recalibrate it when the model or the tool set changes. The cost side of that trade-off is covered in the [HackrLife review of why agents cost more to run than they should](https://www.hackrlife.com/p/ai-agent-costs-literature-review).

The fourth is reading consistency from a single trial. An agent at 75% per trial and one at 95% can look similar on a small eval set run once. Run three to five trials per task on anything customer-facing and report pass^k beside the pass rate.

The lessons a team takes into its next build are short. Instrument traces before writing graders, because a span you did not record cannot be scored. Put deterministic checks in code and keep the judge for plans and recovery. Treat “pass with defects” as its own verdict with an owner. Promote every defect found in production into a regression case, so the eval set grows from real failures rather than invented ones.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/c099d9a0-a90d-409a-9733-abd08e5a1bb7_1456x860.png)

## The trajectory rubric
The artifact is a seven-span rubric: plan validity, tool selection, argument accuracy, step efficiency, error recovery, policy compliance and outcome state. Each row names the check, the grader that runs it, how it is scored and the gate that decides the verdict. Policy compliance and outcome state are hard gates that fail a run outright; the other five lower it to pass with defects.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/0fe31f68-b651-48fa-8f3f-129501d8d85e_1456x782.png)

## How to adopt it in an existing eval setup
Add the rubric in passes ordered by risk removed, and keep your current outcome eval as the primary verdict throughout.

1. **Capture traces.** Log every span with step index, tool, arguments, result and tokens for all eval runs and a sample of production runs.

2. **Add policy and outcome gates in code.** Forbidden actions, writes before required confirmations and final-state checks catch the defects with the highest cost per incident.

3. **Add tool and argument assertions.** Check each call against the tools permitted at that step and validate arguments against the schema, with ground-truth fields for write calls.

4. **Measure the defect rate on passing runs.** Hand-grade a sample of passing runs and price the defects with the formula tree to decide which workflows earn full trajectory grading.

5. **Add the judge and the efficiency threshold.** Introduce model grading for plan validity and recovery, set k\_eff from your passing runs, and start reporting pass^k on customer-facing tasks.

## When not to use it
A single-step agent, or one whose tool calls are all reads with no side effects, gains little: the outcome check already captures what matters and the trace has nothing to hide. Skip full trajectory grading for workflows where your measured hidden\_defect\_cost sits below grading\_cost, and for prototypes whose tool set is still changing weekly, since every rubric row would need rewriting each release. Keep the policy gates there all the same, because they are cheap and the failures they catch are the expensive ones.
