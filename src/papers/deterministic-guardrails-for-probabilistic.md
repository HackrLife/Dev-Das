---
title: "Deterministic Guardrails for Probabilistic Agents"
sub: "An execution state machine, a checkpoint spec by action class, and the rule for when each check pays: keep checking an action while its expected loss exceeds the cost of checking it."
canonical: https://notes.dev-das.com/p/deterministic-guardrails-for-probabilistic
---
An agent with write access to a CRM, a billing system or a production database is a probabilistic process wired to deterministic consequences. In most harnesses a proposed tool call executes the moment it parses, and the downstream system rarely objects, because a well-formed payload carrying the wrong account ID, amount or filter is still well-formed. The mistake shows up days later as a bad invoice, a merged duplicate or a reconciliation gap, by which time other systems have read the record and acted on it.

Two measurements give a sense of the scale. On τ-bench, which simulates customer-service agents working with tools under policy rules, state-of-the-art function-calling agents completed fewer than half the tasks, and their chance of completing the same retail task in all eight of eight trials fell below 25% ( [Yao et al., 2024](https://arxiv.org/abs/2406.12045)). In ToolEmu’s sandbox of 36 high-stakes tools and 144 test cases, even the safest agent produced risky failures 23.9% of the time, and human reviewers judged 68.8% of the flagged failures to be genuine real-world failures ( [Ruan et al., 2024](https://arxiv.org/abs/2309.15817)). An agent that is usually right, and inconsistent from one run to the next, needs something between proposal and execution that behaves the same way every time.

## How does a commit protocol for tool calls work?
The mechanism is a pre-flight checkpoint: a state machine in the harness through which every write must pass. The model proposes calls and only the harness can commit them. OWASP’s guidance on excessive agency calls this complete mediation, and advises that teams [implement authorization in downstream systems rather than relying on an LLM to decide if an action is allowed](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/). The machine has six working stages.

**Schema check** validates arguments against a typed contract covering required fields, enums, ranges, ID formats and references that must resolve to existing records. A failure goes back to the model as a structured error it can correct, at the cost of one turn.

**Policy check** assesses the action and its context against rules written in code: actor, tenant, object, record count and money moved. Each rule returns allow, deny or escalate. Anthropic’s documentation for Claude Code describes hooks as [deterministic control](https://code.claude.com/docs/en/hooks-guide) that runs whether or not the model chooses to invoke it, and a pre-tool hook that denies a call blocks it in every permission mode. The property worth insisting on is that the outcome never depends on the model’s output.

**Dry run** computes the effect without persisting it and returns a diff: records touched, fields before and after, money moved. Infrastructure tooling established the pattern. HashiCorp’s terraform plan [creates an execution plan that previews changes without carrying them out](https://developer.hashicorp.com/terraform/cli/commands/plan), and a saved plan can be applied exactly as reviewed. Where the target API has no dry-run mode, the harness reads the current state, computes the diff itself and stores the prior values as a snapshot.

**Approval** comes into play only when the policy check returns escalate. The reviewer sees the diff and the rule that triggered it.

**Commit** executes with an idempotency key and a version precondition. The key makes retries safe: Stripe’s API [saves the result of the first request made with a key and returns it on retries](https://docs.stripe.com/api/idempotent_requests), and rejects any retry whose parameters differ. The precondition makes the commit fail if the record has changed since the dry run.

**Verify** reads the system of record after the write and checks post-conditions: the field holds the intended value, the number of touched records matches the diff, and totals reconcile. A failed post-condition triggers the rollback hook, which restores the snapshot or, for actions that cannot be undone, issues a compensating action and an alert.

![Figure 1: state machine — pre-flight execution of one agent write](https://substack-post-media.s3.amazonaws.com/public/images/072a2915-ca62-4734-acef-ef7e7871d560_1456x860.png)

How much of this path an action must travel depends on its class. Reads skip it entirely. A reversible field update needs the schema check, policy check, commit and verification. Bulk writes, money movement, external messages and deletes take the full path, because their errors are expensive and only partly recoverable.

## When does a check pay for itself?
Every checkpoint costs latency, compute or reviewer time, so an action class earns its checks only while they cost less than the loss they prevent. Per action:

> expected\_loss = p\_error × p\_escape × cost\_per\_incident
>
> check\_cost = latency\_cost + dry\_runs × call\_cost + p\_escalate × review\_min × loaded\_cost

Keep the checks on a class while expected\_loss exceeds check\_cost. Here p\_error is the share of proposed calls that are wrong, measured from traces or a replayed eval set, and p\_escape is the share of those errors that no existing control catches before damage is done. The term operators most often underestimate is cost\_per\_incident, because silent errors compound quietly until someone notices:

> cost\_per\_incident = write\_rate × t\_detect × cleanup\_cost + downstream\_cost

An error caught within the hour touches a handful of records. Left to repeat at the agent’s write rate for a week, with billing and forecasting reading the results in the meantime, it turns into a reconciliation project. Post-commit verification shortens t\_detect, while the policy check and dry run reduce p\_escape.

![Figure 2: formula tree — does this checkpoint pay for itself?](https://substack-post-media.s3.amazonaws.com/public/images/23c410c0-3243-478b-8d5a-cb987099897f_1456x900.png)

Take an illustrative case: a RevOps agent that updates opportunity stage and amount after each sales call, and a billing agent that issues credit notes on support escalations.

- **Stage and amount updates** are reversible once the harness snapshots the prior values. They pass through the schema check, a policy rule that escalates any amount change above amount\_delta\_cap, a commit carrying the record version, and verification. Routine updates reach nobody’s desk.

- **Bulk CRM changes**, meaning any call touching more than bulk\_cap records, get a mandatory dry run, and the resulting diff is compared with the agent’s stated intent before commit.

- **Credit notes** move money and reach the customer, so they take the full path: a dry run against the invoice, automatic commit below credit\_cap, human approval above it, and an idempotency key derived from the ticket ID so that a retried run cannot issue a second note.

The engineering bill comes to one execution service with a rule file and a snapshot store, which compares favourably with reconciling by hand after every incident.

## Where does the design break?
**Approval fatigue.** When the policy check escalates too often, reviewers start approving without reading. The limit is reviewer capacity: once escalations\_per\_day × review\_min exceeds the time a named reviewer actually has, approval becomes a formality and p\_escape climbs back up. Track the override rate. A reviewer who has approved every escalation for weeks is a sign that the rules should either auto-approve those cases or tighten.

**Stale dry runs.** A diff describes the state at the moment it was computed, and another user or agent can change the record before commit. The same Terraform documentation advises re-checking a speculative plan before applying it. Without a version precondition, the agent overwrites changes it never saw.

**Simulated dry runs.** Most SaaS APIs have no dry-run mode, so the harness simulates one from a read. The simulation misses server-side triggers, workflow rules and webhooks, so its diff understates the real effect. Treat a simulated diff as a lower bound, and lean more heavily on post-commit verification for those systems.

**Coverage gaps.** A checkpoint protects only the calls routed through it. Framework guardrails often attach to some tool types and not others: OpenAI’s Agents SDK documents that its tool guardrails [apply to function tools but not to hosted tools, built-in execution tools or handoffs](https://openai.github.io/openai-agents-python/guardrails/). Every connector or MCP server added after launch is a way around the checkpoint, unless the execution service is the only holder of write credentials.

**Retries outside the key window.** Idempotency keys expire. The payments API above lets v1 keys be pruned once they are at least 24 hours old, after which a reused key creates a new request. Agents that resume or retry after a day need their own ledger of committed actions.

**Rollback that cannot undo.** Sent emails, posted payments and fired webhooks can only be compensated. Their rollback hook is a reversing action plus a notification, and having one is no reason to lighten the checks on them.

**Letting a model decide.** An LLM judging whether a call is safe is a second probabilistic component with its own error rate. Use model-based checks to flag calls for review, and keep the decision to block in deterministic rules.

A team carries a short list of habits from these into its next build. Route every write through one execution service that alone holds write credentials. Classify actions by reversibility before writing a single rule. Put a version precondition on every commit. Measure escalation and override rates from the first week, and treat a rising override rate as a defect in the rules.

## What does the checkpoint spec look like?
The spec below assigns each action class its required checkpoints, commit rule and recovery path. It is the rule file the execution service enforces, with bulk\_cap and credit\_cap set from the formula above.

![Figure 3: artifact — pre-flight checkpoint spec by action class](https://substack-post-media.s3.amazonaws.com/public/images/5d6ccaa7-2592-4d64-918a-b7b9106888ee_1456x882.png)

## How do you retrofit it into an existing agent?
Add checkpoints in the order that removes the most risk first, and record p\_error, the escalation rate and the added latency after each pass. For a rule-based policy check on a single system, the hands-on [Gmail permission layer write-up on HackrLife](https://www.hackrlife.com/p/clam-gmail-permissions-ai-agents) shows allow, ask and block decisions applied to real mailbox actions.

1. **Inventory and choke point.** List every tool that writes, classify each by reversibility, and move write credentials out of the agent into one execution service.

2. **Cover the irreversible classes first.** Add schema checks and deny-or-escalate rules for money, deletes, external messages and bulk writes.

3. **Make commits safe to retry.** Derive idempotency keys from the business event and add version preconditions to every write.

4. **Verify and snapshot.** Add post-condition reads and prior-value snapshots so that reversible writes roll back automatically.

5. **Dry run where it pays.** Add diffs for bulk and money actions, then tune escalation thresholds against measured reviewer capacity.

A read-only agent, such as one for research or summarisation with no write tools, gains nothing from the commit path; scope its credentials and leave it there. An agent working against a sandbox or disposable test data can commit directly, since recovery means a reset. In low-volume workflows where a person already executes every action the agent drafts, that person is the checkpoint, and a dry run would only duplicate their review. On a prototype whose tools change weekly, a full rule file goes stale faster than anyone can write it, so check only the irreversible classes until the tool list settles.
