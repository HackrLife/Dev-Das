---
title: "Workflow Discovery Before Code: Turning a Business Process into Agent-Ready Steps"
sub: "A process decomposition worksheet that gives every step a verdict of automate, assist or leave, and the break-even exception rate e* = t\\_saved / (t\\_saved + t\\_rework) above which a step should be assis"
canonical: https://notes.dev-das.com/p/workflow-discovery-before-code-turning
---
Most agent builds start from the process document: the standard operating procedure, the runbook, the flowchart in the onboarding deck. That document describes how the process was meant to run when someone last edited it. The team builds against it, the agent passes its demo, and in the first week of live traffic it meets the cases nobody wrote down: the customer who writes from a personal address, the contract with a side letter, the approval given in a chat thread instead of the approval tool. Each one becomes a wrong write, a stalled case or a person quietly redoing the agent’s work.

The cost lands in engineering overhead. Exceptions found after launch arrive one incident at a time, each needing a diagnosis, a change and a re-test. Discovery moves that work before the build, where an exception costs a row in a worksheet instead of a patch to a live system.

## Why the documented process is the wrong specification
Process mining research has documented this gap. Wil van der Aalst’s review of the field notes that “real-life processes often deviate from the simplified Visio or PowerPoint representations” and that “managers and users alike tend to overestimate their knowledge of their own processes” ( [van der Aalst, 2012](https://cacm.acm.org/research/process-mining)). The discipline’s founding document, the [Process Mining Manifesto](https://www.win.tue.nl/ieeetfpm/shared/process_mining_manifesto-small.pdf), defines conformance checking as testing whether reality, as recorded in an event log, conforms to the model and the reverse (van der Aalst et al., 2012).

Agent guidance reaches the same point from the other direction. OpenAI’s [practical guide to building agents](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf) advises teams to turn existing operating procedures, support scripts and policy documents into agent routines, and reserves agents for workflows involving “nuanced judgment, exceptions, or context-sensitive decisions”. Both instructions are sound, and read together they expose the problem: the documents teams are told to start from are the documents that omit the exceptions agents exist to handle.

## The mechanism: three sources, one record per step
Discovery reconciles three sources of evidence. The **documented process** gives the intended steps, owners and policy limits, and serves as the hypothesis. **System records** give what actually happened: status changes, timestamps, field edits, reassignments and reopened cases in the CRM, ticketing or billing system. Read across a full business cycle, they show where cases leave the documented path, loop back or stall, and that is where each step’s exception rate comes from. **Observation of front-line staff** captures the work the systems never record: the side spreadsheet, the email to finance, the judgement made from memory.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/8c55575c-e960-4f3d-bbae-6215a7878d1b_1456x870.png)

The output is one record per step with seven fields: the trigger that starts it, the decision it involves (none, a written rule, or judgement), the data it reads and where that data lives, the system it writes to, its measured exception rate, whether its action can be reversed, and who owns it today. Each record then receives one of three verdicts. **Automate** means the step runs without a person, in deterministic code where the decision is a written rule and through the agent where it needs reading or classification. **Assist** means the agent prepares the work, gathering the data and drafting the decision, and a person approves it. **Leave** means a person keeps the step, because its data is not accessible or its judgement cannot be specified.

The verdicts apply at step level the distinction Anthropic’s [guidance on building effective agents](https://www.anthropic.com/engineering/building-effective-agents) draws between workflows, where models and tools follow “predefined code paths”, and agents, which “dynamically direct their own processes and tool usage”. The model handles only the steps that need it, and the rest run in code. I covered the build side of that split, keeping required order in code and judgement in the prompt, in [a hands-on HackrLife piece](https://www.hackrlife.com/p/order-in-code-judgment-in-prompt).

## The commercial translation
Automating a step returns a person’s time on every clean case and costs extra time on every exception the agent attempts and gets wrong, because someone has to notice it, unwind it and redo it. Per case:

net\_value\_per\_case = (1 − e) × t\_saved × c − e × t\_rework × c − u × L

Here, e is the step’s exception rate, t\_saved the minutes a person no longer spends on a clean case, t\_rework the extra minutes to catch and redo an exception the agent attempted, c the loaded cost per minute, u the share of cases where an error passes unnoticed, and L the cost of one such error. Setting the first two terms equal gives the break-even exception rate:

e\* = t\_saved / (t\_saved + t\_rework)

Below e\* automation pays before error leakage is counted; above it, the step should be assisted. The u × L term only lowers the threshold. Where L is large and the action cannot be reversed, the step stays assisted at any exception rate. Payback then follows: payback\_months = build\_cost / Σ (monthly\_volume × net\_value\_per\_case) across the automated and assisted steps.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/9197a825-e855-42ef-b419-92ec32251109_1456x820.png)

Exception rates compound: the share of cases that run end to end without an exception is the product of (1 − e\_i) across the steps, so six steps at 5% each leave about 73.5% of cases straight-through. The remaining quarter is the exception queue the deployment needs on day one.

Consider an illustrative setup: a B2B SaaS billing team handling customer requests for credit notes. The documented process has five steps, and discovery adds two. Shadowing shows that eligibility often turns on side letters stored as PDFs outside the billing system, which the records show only as reopened cases, and that goodwill credits are agreed on calls between the customer and the account manager. For the eligibility step, illustrative inputs of t\_saved = 6 minutes and t\_rework = 18 minutes give e\* = 6 / 24 = 25%. A measured exception rate of 30% puts the step above the line, so the agent gathers the contract terms and drafts the decision while a person signs it off. The rule-based steps, matching the account, calculating the pro-rata amount and issuing the credit note, sit at illustrative rates of 9%, 2% and 3% and run in code; classifying the request, at 4%, runs through the agent. Approving credits above the limit cannot be undone, so it is assisted, and goodwill credits stay with the account manager because the agent cannot hear the call. Figure 4 shows the full worksheet.

## Failure modes and breaking thresholds
The first failure is an exception rate measured only from system records. Any step completed by email, phone or a private spreadsheet looks clean in the logs. Combine the log count with a shadowed sample and keep the higher figure.

The second is the small sample. If a sample of n cases shows no exceptions at a step, the upper 95% bound on the true rate is about 3/n for n above 30 ( [Eypasch et al., 1995](https://pmc.ncbi.nlm.nih.gov/articles/PMC2550668)). Thirty clean cases are consistent with a true rate of 10%, and a claim below 2% needs about 150 clean cases. When a step’s e\* sits near that bound, sample more cases before setting the verdict.

The third is the calendar. Month-end, quarter-end and renewal periods change both volume and exception mix, and the Manifesto lists concept drift, a process changing while it is analysed, among the field’s open challenges. Sample across a full cycle.

The fourth is granularity. A step drawn too coarsely, such as “process the request”, hides a judgement inside a box that looks automatable; one drawn too finely multiplies handoffs. A workable rule is one decision and at most one write per step. The fifth is the tacit control: an approval given in a chat message, which an agent will bypass unless discovery records it as a step.

The lessons carry into the next build. Measure exception rates per step and multiply them across the workflow before promising a straight-through rate. Mark irreversible writes before anything else, because they cap the verdict regardless of how clean the data looks.

## The artifact: a process decomposition worksheet
Every step in the worksheet receives its verdict from the same four questions, asked in order:

1. Can the agent read the data the step needs, in a machine-readable form, with access already granted? If not, the verdict is leave, or fix the data first.

2. Can an error at this step be reversed at bounded cost? If not, the verdict is assist: the agent drafts and a person acts.

3. Is the measured exception rate at or below the step’s e\*? If not, the verdict is assist.

4. Is the decision a written rule? If yes, automate in code. If it needs reading, classification or judgement, automate with the agent.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/caa368bf-6928-4da4-a97f-0ddf977c190b_1456x930.png)

The worksheet records each step’s decision type, data source, exception rate, reversibility and verdict, shown here for the illustrative credit-note example.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/17874bad-076a-4a24-977c-3db96e39fc4c_1456x802.png)

## How to adopt it in an existing setup
The order below removes the largest risk first, which is building the wrong process, and leaves the build itself until the evidence is in.

1. **Pull the system records.** Export a full business cycle of cases and count, per step, the reopenings, reassignments, manual overrides and loops.

2. **Shadow the people who do the work.** Sit with front-line staff on a sample that includes peak days, and log every step that happens outside the system.

3. **Fill the worksheet.** Write one record per step, mark irreversible writes first, compute e\* for each step from its own t\_saved and t\_rework, and run every step through the four questions.

4. **Build in verdict order.** Build the automate-in-code steps first, then the agent steps, then the assist drafts, and convert every logged exception into an eval case and an exception-queue route before launch.

A process with no history has no records to mine, so discovery reduces to interviews and the exception rates are guesses; run the agent alongside people first and measure from there. A single-step task needs an eval set more than a worksheet. A low-volume workflow may cost more to discover than it returns, which the payback formula shows in advance. A process about to be redesigned should be redesigned first, since the worksheet records the process as it runs today.
