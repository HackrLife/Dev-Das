---
title: "Three steps to scoping an agent deployment inside a customer environment"
sub: "A five-phase deployment swimlane and exit spec, with the day-10 rule: no measured baseline and no live data access, no build."
canonical: https://notes.dev-das.com/p/three-steps-to-scoping-an-agent-deployment
---
Agent pilots stall because the team ships a demo rather than a workflow. The demo runs on clean sample data in a sandbox, against a process someone described in a kickoff meeting. Nobody has mapped the process as the customer actually runs it, confirmed which systems the agent may read and write, named the person who owns the result, or measured how the work performs today. When the pilot ends there is no baseline to compare it with and nobody whose job it is to keep it running.

Gartner [predicts that over 40% of agentic AI projects will be canceled by the end of 2027](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027), citing escalating costs, unclear business value or inadequate risk controls. All three causes can be tested before the agent is built, and a scoped 30-day deployment is a way of testing them in order.

## The mechanism: five phases, five exit gates
The forward-deployed model places an engineer inside the customer’s operation rather than behind a product roadmap. It is best known from Palantir, which describes its Forward Deployed Software Engineers as [working “side by side with our customers”](https://jobs.lever.co/palantir/7ea66860-ae93-4139-9388-b7284cb33f37) and owning “the end-to-end execution and implementation” of projects. In an agent deployment the engineer’s first month has a narrower job: turn one messy process into a running system owned by a named person on the customer’s side.

The 30 days split into five phases. Each ends in an exit gate, a written condition that is either met or not, and no work starts on the next phase until the gate passes.

**Discovery** (days 1 to 5) maps the process as it runs, from the queue, the tickets and the people doing the work rather than from the process document. The gate is a map signed by the process owner, one success metric, and a baseline for that metric measured from 30 to 90 days of real history.

**Data and access** (days 6 to 10) puts the agent’s inputs and permissions in place. The gate is read access live in a non-production environment for every system the agent touches, a golden set of real past cases labelled with the correct outcome by the people who do the work, and a written agreement with security on which writes the agent may make.

**Build** (days 11 to 20) produces the agent against the golden set. The gate is every golden case completed end to end in the sandbox, with every write passing a validation step or a human approval.

**Eval** (days 21 to 25) runs the agent on a held-out set it has never seen. The gate is a pass rate at or above the target set from the business case, zero critical errors, and cost per case inside budget. The hands-on version of this phase is in [Your agent needs evals](https://www.hackrlife.com/p/agent-evals-every-time).

**Handover** (days 26 to 30) transfers ownership. The gate is the named owner running the agent without the engineer, with a runbook, a monitoring view and an escalation path in place.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/f37aced6-0155-4e65-b465-44356cb9e74f_1456x1000.png)

Each gate removes a different reason for cancellation. Discovery removes unclear value, data and access removes most risk-control objections before any code depends on them, eval puts a measured number on cost per case, and handover decides whether the system survives the engineer’s departure.

## The commercial translation
For the customer, the deployment is an investment with a payback period:

> deployment\_cost = fde\_days × day\_rate + cust\_hours × cust\_rate
>
> net\_monthly\_value = volume × auto\_rate × min\_saved × cost\_per\_min − run\_cost
>
> payback\_months = deployment\_cost / net\_monthly\_value

Here auto\_rate is the share of cases the agent resolves correctly end to end, min\_saved is handling time saved per resolved case after review, and run\_cost covers model usage, platform fees and the review time on cases the agent escalates. For a payback target P, the break-even automation rate is:

> a\* = (deployment\_cost / P + run\_cost) / (volume × min\_saved × cost\_per\_min)

a\* is the number that should set the eval gate. A pass-rate target picked because it sounds respectable, rather than derived from the payback the customer will accept, is how a deployment passes eval and still fails its business case.

For the vendor, forward-deployed days are acquisition cost. CAC\_effective = acquisition\_cost + fde\_days × fde\_day\_cost, and vendor payback is CAC\_effective / monthly\_gross\_margin\_per\_account. A deployment that drifts from 30 to 60 days doubles the engineering share of CAC, which is why the gates are fixed in the statement of work rather than negotiated phase by phase.

A worked example, with illustrative inputs rather than benchmarks, for an accounts-payable team triaging invoice exceptions:

- **Volume and baseline:** 2,000 exceptions a month, handled manually at 12 minutes each, at a loaded cost of $1 a minute.

- **Agent performance:** 50% resolved end to end, each needing a 2-minute review, so min\_saved is 10 minutes.

- **Value:** 2,000 × 0.5 × 10 × $1 = $10,000 a month, less $1,000 of run\_cost ($500 of model usage at $0.25 a case, plus $500 platform), for $9,000 net.

- **Deployment cost:** 30 engineer days at $1,500 plus 80 customer hours at $60, for $49,800.

- **Payback:** $49,800 / $9,000 = 5.5 months. Against a 6-month target, a\* is (8,300 + 1,000) / 20,000, about 47%.

If eval shows 25% instead of 50%, net value falls to $4,000 and payback stretches to 12.5 months. The deployment’s economics rest on one measured variable, which is why the eval phase cannot be the one that gets squeezed.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/30f70de9-82f3-457f-9167-9dcba57fe677_1456x900.png)

## Failure modes and breaking thresholds
The first failure is building before the discovery gate. The signal is a project with a demo and no baseline. Without a baseline, eval has nothing to compare against, and the customer’s sponsor is left judging the agent on impressions. The rule is strict: no build day is spent until the map is signed and the metric is measured.

The second is access slip. Security reviews in regulated customers often outlast a five-day window, and teams respond by compressing later phases. The threshold is day 10. If read access and the write agreement are not in place by then, either move the whole plan or ship in draft mode, where the agent proposes each action and a person executes it. Days taken from eval come from the only phase that says whether the agent works.

The third is a golden set too small to decide anything. At 50 held-out cases and a 90% observed pass rate, the 95% confidence interval is roughly ±8 points, so the set cannot separate an 85% agent from a 95% one. When the target and a\* sit within 5 points of each other, the held-out set needs about 140 cases. Labelling that many is a discovery-phase task, because the labellers are the customer’s staff and their time has to be booked in week one.

The fourth is token burn and latency. Long documents, retries and open-ended tool loops push cost per case above the budget in the business case, and Anthropic’s engineering guide to [building effective agents](https://www.anthropic.com/research/building-effective-agents) notes that agentic systems “often trade latency and cost for better task performance.” Cap steps per case, measure cost per case on real documents during eval, and where a customer is waiting on the line, prefer a fixed workflow with a model call at the one step that needs judgement.

The fifth is handover to nobody. Processes drift as supplier codes, policies and systems change, and an agent with no owner degrades quietly. The handover gate requires a named owner who has run the system alone and a weekly check of pass rate against the eval baseline.

The lessons a team carries into its next build follow from these thresholds. Measure the baseline before anything else, derive the pass target from a\*, size the held-out set from the margin between target and break-even, keep draft mode ready as the access fallback, and name the owner in the first week rather than the last.

## The artifact: a deployment spec
The spec below sets out each phase’s gate, the evidence that proves it, and what happens when it is missed. It belongs in the statement of work, signed by both sides before day 1.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/5482d641-b1b4-416a-8aa3-280231a2712c_1456x816.png)

## Adopting it in an existing deployment
A pilot already in flight can be brought under the gates without restarting it. Work in this order, which removes the largest risk first:

1. **Measure the baseline you skipped**, from the last 30 to 90 days of history, before any further build work.

2. **Name the owner and the escalation path**, so that someone on the customer side is accountable from today.

3. **Freeze a held-out set and compute the break-even rate**, a\*, then reset the pass-rate target to match it.

4. **Put every write behind validation or approval**, and switch to draft mode wherever the write scope is not yet agreed.

5. **Track cost per case weekly** against the budget in the business case.

A process that is fully rule-based, with stable inputs and no judgement calls, is cheaper to automate with a scripted workflow; the same analyst firm observes that many use cases positioned as agentic do not require agentic implementations. The playbook also stops at discovery when the volume is too low: if volume × min\_saved × cost\_per\_min cannot repay deployment\_cost within the payback target even at a 100% automation rate, no pass rate will rescue it. Finally, an exploratory project whose success metric cannot yet be defined is a research engagement, and it should be run as a timeboxed discovery with its own exit, not as a 30-day deployment.
