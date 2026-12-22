---
title: "Which Workflow Should You Automate First? A Scoring Model for Agent Use Cases"
sub: "A value-versus-exposure matrix and a scoring sheet, with the break-even error rate (e* = (t × w − c) / ((1 − ρ) × L)) above which a first agent loses money."
canonical: https://notes.dev-das.com/p/which-workflow-should-you-automate
---
Choosing a first workflow for an agent means ranking candidates on how much value each task returns, how much damage a wrong answer does, and whether the work can be checked at all. The ranking matters because a first deployment sets the reputation of the whole programme, and a visible loss in the first month removes the sponsorship that better use cases would need later. Rankings based on how impressive a workflow looks do not track the value per task or the cost of an error.

All numbers in the worked examples are illustrative.

## Two questions before any score
[Google’s guide to choosing an agent design pattern](https://docs.cloud.google.com/architecture/choose-design-pattern-agentic-ai-system) puts four questions to a candidate task: whether it can be completed in predefined workflow steps or is open-ended, how much latency the application tolerates, what inference budget exists, and whether high-stakes decisions need human judgement. It adds that when a workload is predictable or highly structured, or can be executed with a single call to a model, it can be more cost effective to explore non-agentic solutions.

[Anthropic’s guidance on building effective agents](https://www.anthropic.com/engineering/building-effective-agents) describes the cost side: agents fit open-ended problems where the number of steps is hard to predict, and they bring higher costs and the potential for compounding errors. Its two examples of good fits, customer support and coding, share a property, which is that success can be checked, through resolutions the user defines or through automated tests.

That property becomes the first question: can a person or a test say, task by task, whether the output was right? The second question is whether the inputs are reachable, meaning the agent can read the systems and documents it needs through a route the data owner has approved. A workflow that fails either question is not scored, because no score compensates for an outcome nobody can verify or data nobody can reach. The Google SRE book defines toil as work that tends to be [manual, repetitive, automatable, tactical, devoid of enduring value and linearly scaling](https://sre.google/sre-book/eliminating-toil/), and that list works as a volume pre-filter, since work done once or twice does not repay a build.

![decision tree](https://substack-post-media.s3.amazonaws.com/public/images/3cdbd8e0-8b0d-477e-bbd7-a6670edea692_1456x960.png)

_Figure 1 shows the path. A workflow that answers yes to both is scored on net value per task, and the score is placed on the matrix in Figure 3._

## The score and the break-even error rate
Four quantities set the value of one task. Time saved t, in hours, is valued at the loaded hourly cost w, and c is the variable cost of running the agent on the task (inference, tool calls, review). The gain per task is g = t × w − c. Errors reduce it. The error rate e is the share of tasks the agent gets wrong, ρ is the share of those errors caught and undone before they cause harm, and L is the cost of one error that lands. Net value per task is:

> N = (t × w − c) − e × (1 − ρ) × L

In words: what the task saves, minus the average cost of the errors that get through. Setting N to zero gives the break-even error rate:

> e\* = (t × w − c) / ((1 − ρ) × L)

In words: the error rate at which the savings exactly pay for the damage. Because (1 − ρ) and L multiply, a workflow whose errors cannot be undone is penalised in proportion to the harm each one does, and the tolerable error rate falls tenfold when reversibility drops from 90% to zero at the same L.

Two illustrative candidates, with time valued at $60 an hour:

- Invoice matching: t = 0.1 hours, so t × w = $6; c = $0.40, so g = $5.60. With L = $200, ρ = 0.9 and e = 5%, errors cost 0.05 × 0.1 × 200 = $1.00 per task, N = $4.60 and e\* = 5.60 / (0.1 × 200) = 28%. At 2,000 tasks a month the value is $9,200, and a $12,000 build pays back in 1.3 months.

- Contract exceptions: t = 1 hour, so t × w = $60; c = $3, so g = $57. With L = $5,000, ρ = 0.2 and e = 5%, errors cost 0.05 × 0.8 × 5,000 = $200 per task, N = −$143 and e\* = 57 / (0.8 × 5,000) = 1.4%.

The second workflow returns ten times more per task and tolerates an error rate twenty times lower, so the same agent is a clear gain on the first and a loss on the second. Figure 2 plots net value per task against the error rate for both reversibility values.

![threshold](https://substack-post-media.s3.amazonaws.com/public/images/d405c0ec-d7f3-40ea-a24c-b97e5cebc5de_1456x820.png)

## From score to action
The matrix in Figure 3 plots gain per task g against exposure x = (1 − ρ) × L, the loss expected from one wrong answer that gets through. A team sets two thresholds, g\_min and x\_max. By analogy, the SRE book’s principle for service reliability applies to x\_max: [align the risk taken with the risk the business is willing to bear](https://sre.google/sre-book/embracing-risk/), and be reliable enough, but no more reliable than it needs to be. With g\_min = $5 and x\_max = $500 as illustrative policy values, invoice matching (g = $5.60, x = $20) lands in automate first. Contract exceptions (g = $57, x = $4,000) fail the exposure threshold as an autonomous agent, so they proceed only in the assist form, where the agent drafts and a person approves, which raises ρ by turning uncaught errors into caught ones and so raises e\*. Low-gain, low-exposure workflows are batched for later, and low-gain, high-exposure workflows stay with people.

![matrix](https://substack-post-media.s3.amazonaws.com/public/images/e58eb0ca-2127-4310-b380-69ee8b4ae587_1456x860.png)

## Where the score breaks
Three failures recur. The first is that errors compound across steps. If each step has error rate e\_s and the task has k dependent steps, the task-level rate is:

> e = 1 − (1 − e\_s)^k

In words: the chance that at least one step fails. At e\_s = 2% and k = 8 the task-level rate is 14.9%, far above the 2.8% that invoice matching could tolerate if none of its errors could be undone (5.60 / 200), so the number of dependent steps belongs on the sheet. The exponent makes small per-step rates add up quickly as k grows. A [Google Research study of agent systems](https://research.google/blog/towards-a-science-of-scaling-agent-systems-when-and-why-agent-systems-work/) reports that on a sequential planning benchmark every multi-agent variant tested degraded performance by 39–70%, which supports preferring a single agent to a multi-agent design on strictly sequential work, in line with the cloud guide’s advice to start agent development with one agent.

The second is volume. Gain accrues per task while the build cost B is fixed, so a workflow needs at least n\_min = B / (N × m) tasks a month to pay back inside m months. For invoice matching with m = 6, n\_min = 12,000 / (4.60 × 6) = 435. In words: the build cost divided by the value a task returns over the payback window. The shape is an inverse, so halving N doubles n\_min, and error costs that look small per task raise the volume needed.

The third is that t × w overstates g unless the freed hours are redeployed or a hire is avoided, which makes every payback figure come out too short. Count the share of hours that the owner commits to reuse. The SRE book’s chapter on automation notes that [doing automation thoughtlessly can create as many problems as it solves](https://sre.google/sre-book/automation-at-google/), and it calls the value of consistency in many ways the primary value of automation, which suggests valuing the removal of variation next to the hours.

## The scoring sheet
_Figure 4_ is the sheet that records every candidate: the answers to the two screening questions, n (tasks per month), t, w, c, e, ρ, L and k, then the outputs N, e\* and the matrix cell. Measure e and ρ in a shadow run before a number is entered. Until then mark the cell as an assumption and score with the worst value observed, and review the sheet each quarter.

![artifact table](https://substack-post-media.s3.amazonaws.com/public/images/718fb004-bece-4184-9667-d9afa999c94e_1456x838.png)

## How to adopt it
Work in the order that removes risk first:

1. List ten to twenty candidate workflows and drop any that fail either screening question.

2. Fill the sheet for the survivors, marking every unmeasured input as an assumption.

3. Run the top three in shadow mode to measure e and ρ.

4. Recompute N, e\* and the matrix cell with measured values, and deploy the first workflow that sits in the automate cell and clears n\_min.

5. Move the next workflow up when its cell changes.

For a visual check on generated documents, the [HackrLife walkthrough of a render-and-review loop](https://www.hackrlife.com/p/render-look-stop) gives a step-by-step starting point.

## When not to use it
The model assumes that errors can be priced. Where one error carries a legal, safety or regulatory consequence that no payment offsets, L has no usable value, and the workflow stays with a person whatever its g. The model also assumes a stable process: if the workflow is redesigned within the payback window, B and n change, and the sheet should be redone before the build starts.
