---
title: "Human-in-the-Loop Escalation Design: Latency Budgets and Confidence Routing"
sub: "A confidence-versus-reversibility routing matrix for agent actions, and the reviewer utilisation threshold (ρ above 0.8) where an approval queue starts to cost more time than the workflow can absorb."
canonical: https://notes.dev-das.com/p/human-in-the-loop-escalation-design
---
Most teams wiring an agent into a billing system or a CRM for the first time reach for the same safety measure: an approval button in front of every action that writes data. It is a sensible instinct, and it lasts until someone does the arithmetic. An agent proposing 1,000 actions a day, at three minutes of checking each, needs 50 hours of human review every day. Unless you are prepared to staff a small department whose only job is to supervise the software, the queue grows, and the agent that was meant to speed things up ends up slower than the person it was meant to help.

Taking the button away does not solve it either. Full autonomy moves the cost out of the review queue and into the rare mistake nobody can undo: a cancelled contract, a payment to the wrong account, a record deleted with no backup. What you want is to spend human attention where the risk justifies it and nowhere else, and two questions settle that for any action: how likely the agent is to get it wrong, and how expensive the error is to reverse.

## How does an escalation router work?
OpenAI’s [practical guide to building agents](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf) names the two triggers most teams start with, which are exceeding a failure threshold such as repeated retries and touching a high-risk action (anything sensitive, irreversible or carrying real money). It suggests rating each tool low, medium or high risk according to whether it reads or writes, whether it can be undone, what permissions it needs and how much money is at stake.

Google’s [approach for secure AI agents](https://research.google/pubs/an-introduction-to-googles-approach-for-secure-ai-agents/) (Díaz et al., 2025) gives the same idea its governing principles: every agent should have a well-defined human controller, its powers should be carefully limited, and its actions and planning should be observable. A rating scheme says which tools are dangerous. It does not say which person looks at which action, or how quickly, and that is the gap the router fills.

An escalation router turns those fixed ratings into a decision taken for each action as it arrives, and it needs three components.

The first is a tag and an undo window for every proposed action. The tag names the action (issue\_credit, change\_plan, cancel\_subscription); the window records how long you have to reverse it cheaply. An account credit that has not yet settled might give you 24 hours. A refund already pushed to a customer’s card leaves you arguing a dispute. A deleted record with no backup gives you no time at all.

The second is a calibration table. Asking the model how confident it is will get you a number, though not one worth acting on, because LLMs consistently overstate their certainty when asked to grade themselves ( [Xiong et al., 2024](https://arxiv.org/abs/2306.13063)). The table instead sorts actions into confidence buckets, using the model’s own score, token probabilities or a separate checker, and maps each bucket to the error rate you have actually observed (p\_err) in shadow runs and audits of your own traffic. One cheap checker comes from Google’s work on [self-consistency](https://arxiv.org/abs/2203.11171) (Wang et al., 2022): ask the model the same question several times and measure how often the answers agree. Agreement is a better guide to whether the answer is right than the model’s own account of its confidence. In plain terms, the table replaces “how sure does the agent say it is?” with “how often has the agent been wrong when it looked like this before?”

The third is the routing logic, which applies three rules in order. An action whose undo window is shorter than the time a reviewer needs to reach it is treated as irreversible. An action whose measured error rate is above what you will tolerate for that class goes to a person. Everything else runs.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/5f6c3325-a744-4472-b1e8-0338ea588547_1456x900.png)

Those rules send every action down one of four lanes: run automatically, with random spot checks; run now and review before the undo window closes; hold for a quick approval; or block and hand to a specialist with the full trace attached. I built a working version of this tiering for AI-written pull requests on HackrLife, if you want to see the lanes in code.

Most of the speed comes back through the second lane. When an action can be reversed for several hours, the agent acts at once, the customer gets an answer immediately, and the team checks the work in the background while reversal is still cheap.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/38d4d611-dc35-468e-b7d4-59ecba56cdc6_1456x880.png)

Only actions that cannot be undone need to wait for a person, and they are a small share of real traffic. When Anthropic [measured agent autonomy in practice](https://www.anthropic.com/research/measuring-agent-autonomy), only 0.8% of actions on its public API appeared irreversible. In Claude Code sessions, the same study found that full auto-approve rose from about 20% of sessions among new users to over 40% among experienced ones, while the share of turns in which those users interrupted rose from around 5% to about 9%. On the most complex tasks, the agent stopped to ask for clarification more than twice as often as people stepped in. Experienced users had moved from approving every step to intervening when something looked wrong, and a router is that habit written down as policy.

Healthcare offers the strongest evidence that routing by measured confidence beats reviewing everything. Google DeepMind and Google Research built [CoDoC](https://deepmind.google/discover/blog/codoc-developing-reliable-ai-tools-for-healthcare/), a system that learns, from the AI’s confidence score and past outcomes, when to accept the AI’s reading of a scan and when to hand it to a clinician ( [Dvijotham et al., 2023](https://www.nature.com/articles/s41591-023-02437-x)). On UK breast cancer screening, compared with double reading by two clinicians, it cut false positives by 25% at the same false-negative rate while reducing clinician workload by 66%. A billing desk has gentler stakes than a mammogram, but the mechanism is the same: people see the cases where the record says the machine is weak, and the rest go through.

## When is a review worth paying for?
The thresholds follow from two questions: whether a check pays for itself, and how a queue behaves as it fills.

A review earns its keep when the mistakes it is likely to catch cost more than the review. In symbols:

escalate if p\_err × C\_err × catch\_rate > c\_review + c\_delay

Read it as a sum you could do on the back of a receipt. Out of every hundred actions of this kind, how many does the agent get wrong; what does each of those cost to put right; and how many of them would your reviewer actually spot? Multiply the three and you have the money a review saves, on average, per action. If that is more than the review costs, review it; if not, let it run.

Formally, the left side is what review saves: the agent’s error rate, multiplied by what an error costs in refunds, rework, churn or compliance exposure, multiplied by the share of errors reviewers actually catch, which is never all of them. The right side is what review costs: the reviewer’s time, plus the cost of making the customer or the next team wait. Rearranged, it gives the cutoff error rate for each class of action:

p\_err\* = (c\_review + c\_delay) / (C\_err × catch\_rate)

Suppose a three-minute review costs $5 in wages and waiting time, a bad refund costs $100 to clean up, and your reviewers catch 80% of errors. The cutoff is $5 ÷ ($100 × 0.8), or 6.25%: a person should look at refunds only if the agent gets them wrong more often than that. Cheap, reversible actions end up with high cutoffs and run unattended. An action where a single error costs $10,000 has a cutoff close to zero, and a person checks every one.

Engineers who run large systems will recognise the cutoff. Google’s site reliability engineers set an [error budget](https://sre.google/sre-book/embracing-risk/) for each service: an agreed amount of failure over a period, below which the team keeps shipping and above which it slows down and fixes things. p\_err\* is an error budget set per action class, with the price of review standing in for the cost of slowing down.

The second constraint is capacity. Operations teams measure how full a reviewer’s day is as utilisation, written ρ:

ρ = (reviews per day × minutes per review) / total reviewer minutes available

Ten hours of reviewer time against eight hours of reviews gives ρ = 0.8. The awkward property of queues is that waiting time does not rise in step with utilisation. The standard approximation is:

average wait ≈ ρ / (1 − ρ) × review time

The term to watch is the bottom of the fraction, 1 − ρ, which is the reviewers’ spare capacity. Work does not arrive evenly: ten actions land in the same five minutes, then nothing for twenty. Spare capacity is what absorbs those bursts. At 50% busy there is plenty of it and the multiple is 0.5 ÷ 0.5, or one. At 80% only a fifth of the day is spare, and 0.8 ÷ 0.2 gives four. Each step closer to full divides by a smaller number, which is why the curve turns upward so sharply in Figure 3.

At 80% utilisation an item waits four times as long as its review takes, so a three-minute check means a twelve-minute wait. At 90% the multiple is nine, close to half an hour. At 100% the queue never clears. Your latency budget therefore caps how busy reviewers are allowed to be, and the cutoffs have to keep volume below that cap.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/251af049-5d9d-4b22-8707-90e3542b3841_1456x860.png)

## What does one day of billing actions look like?
Take a support agent that proposes 1,000 billing actions a day across credits, plan changes and cancellations. A standard review takes three minutes and a specialist review ten. Two reviewers each have 360 productive minutes, 720 in total. Approving everything would need 3,000 minutes, a utilisation above 4, and a backlog that never clears. The same day through the router:

- 875 low-value credits with a 24-hour undo window run automatically, with a 4% spot check: 35 audits.

- 75 plan changes in low-confidence buckets run now and are reviewed inside the window: 75 reviews.

- 40 routine cancellations with a low measured error rate are held for approval: 40 reviews.

- 10 large refunds or messy cancellations are blocked and sent to a specialist: 10 specialist reviews.

That comes to 150 standard reviews (450 minutes) and 10 specialist reviews (100 minutes), or 550 of the 720 minutes available. Utilisation sits near 0.76 and the average wait is a little over three times the review time, about nine minutes. The two people who were buried under the old process now handle the same volume with room to spare.

## Where does it go wrong?
A routing system decays quietly if nobody watches it, usually in one of five ways.

The first is rubber-stamping. An agent that is right 98% of the time trains its reviewers to click approve without reading, which human-factors research calls complacency and automation bias ( [Parasuraman & Manzey, 2010](https://journals.sagepub.com/doi/10.1177/0018720810376055)). In the formula, catch\_rate collapses while the cost of the queue stays the same. Approval rates drifting towards 100% and review times shrinking are the early signs, and the remedy is to seed deliberately broken actions into the queue and count how many come back caught.

The second is the undo window expiring in the queue. If the second lane backs up past the window, “review later” has become full autonomy without anyone deciding it should. Count the reviews that finish after their window closes and treat any number above zero as an incident.

The third is calibration drift. The table describes one model, one prompt and one set of tools. Google Research found that confidence estimates which look well calibrated on familiar data [degrade as the incoming data shifts](https://research.google/blog/can-you-trust-your-models-uncertainty/) away from what the model was tested on ( [Ovadia et al., 2019](https://arxiv.org/abs/1906.02530)), and a new prompt or a new customer segment is exactly that kind of shift. Change any of them and the error rates become unknown again, so reset the affected actions to unmeasured and route them to people until fresh shadow data rebuilds the table.

The fourth is splitting actions to slip under a cap. A user, or an inventive agent, can turn one $500 refund into five $100 refunds. Enforce money caps per account over a rolling period, never per action.

The fifth is escalation without context. A bare “Approve $50 credit?” forces the reviewer to dig through logs and redo the agent’s work, and a three-minute check becomes a fifteen-minute investigation that wrecks the capacity maths. Every escalation should carry the proposed action, the evidence and the rule that triggered it.

## The routing matrix
The whole method reduces to a grid with calibrated confidence on one axis and reversibility on the other. High-confidence reversible actions run automatically with spot checks (Q1); low-confidence reversible actions run now and are all reviewed inside the undo window (Q2); high-confidence irreversible actions wait for one-click approval with the trace attached (Q3); low-confidence irreversible actions are blocked, and a specialist decides and executes (Q4). As a spec you can hand to an engineer:

reversible := undo\_window > SLA\_lane + margin

high\_conf := p\_err(class, bucket) <= p\_err\*(class)

Q1 high, reversible -> execute; audit audit\_rate; review in undo\_window

Q2 low, reversible -> execute; review all; SLA\_review < undo\_window

Q3 high, irreversible -> hold; one-click pre-approval; SLA\_fast; trace

Q4 low, irreversible -> block; specialist decides, executes; SLA\_spec

guard -> rho <= rho\_max per lane, else move Q2 -> Q3

In plain English: an action counts as reversible only if its undo window outlasts the time its lane takes to review it, with a margin to spare. It counts as high confidence only if the measured error rate for its class and confidence bucket is at or below that class’s cutoff. The four quadrant lines say what happens to each combination. The guard line protects the queue: if any lane’s reviewers become busier than the ceiling you set, low-confidence reversible work moves from “run now, review later” to “hold for approval”, so nothing executes on the strength of a review that will arrive after its undo window has closed.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/eafeaee8-c88b-4b44-9f5b-51b87f5e3179_1456x1000.png)

## How do you roll it out?
Introduce the matrix in stages, largest risks first, and check utilisation, catch rate and expired undo windows after each one.

1. Map every action that writes data and give it an undo window. Any irreversible action currently running without approval goes into Q3 or Q4 straight away.

2. Run in shadow mode. Let the agent propose reversible actions in the background and build the calibration table by comparing its proposals with what your team actually did.

3. Set the cutoffs from the cost formula for each action class, then calculate ρ against last month’s volume.

4. Move high-confidence reversible classes into Q1 one at a time, watching for expired undo windows.

5. Seed known-bad actions into every queue from the first week, measure the real catch rate, and adjust the thresholds to what you find.

An agent that proposes a handful of write actions a day is cheaper to supervise with one person checking everything than with a calibration table and four lanes. A read-only agent has nothing to undo. Where regulation requires a named person to make the decision, the matrix can organise that person’s inbox but cannot remove them from it. And if you are not yet recording whether past actions turned out right or wrong, you have nothing to calibrate against, so start logging outcomes and send everything to review until the data exists.
