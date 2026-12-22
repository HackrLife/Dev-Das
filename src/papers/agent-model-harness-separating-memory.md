---
title: "Agent = Model + Harness: Separating Memory, Skills, Capabilities, and Tools"
sub: "A placement rubric for every rule, procedure, fact and function an agent carries, and the 10-tool threshold where deferring definitions starts to pay."
canonical: https://notes.dev-das.com/p/agent-model-harness-separating-memory
---
Most production agents carry their entire operating manual in the context window. Procedures are written into tool descriptions, every connected server registers its full tool list at start-up, and the model re-reads all of it on every turn.

Anthropic’s engineers measured a setup where 50 MCP tools [consumed about 77K tokens before any work began](https://www.anthropic.com/engineering/advanced-tool-use), and have seen tool definitions alone reach 134K tokens before optimisation. That overhead is paid on every turn of every task, and it degrades agent efficacy on which tool to call, with which arguments.

The fix sits in the harness.

The harness now moves results more than the model does. For example, under a single standardised scaffold, six leading frontier models spanned 4.9 points on SWE-bench Pro. However, holding one model fixed and changing only its harness moved its score by 9.5 points ( [Zhang et al., 2026](https://arxiv.org/abs/2605.23950)). On a Terminal-Bench Pro subset, harness choice alone produced [up to a 40x difference in tokens per solved task](https://arxiv.org/abs/2607.22585) (Vats and Golev, 2026).

For a team choosing where to spend engineering time, the model is the smaller lever.

## The five harness layers
An agent is a model plus a harness. The model reasons and is swappable. The harness decides what the model sees, what it can do, and what happens regardless of what it says, and it does so through five layers, each with its own load policy.

The first is the **control loop**: step limits, retries, verification, permission checks and escalation. It lives in code and costs no tokens, and code runs whether or not the model follows its instructions, so any step whose omission causes damage belongs here. The second is **memory**, the state that outlives a turn, such as task progress, account facts and prior decisions. It is stored outside the window and retrieved as a slice when relevant.

The third layer holds **skills**, which are procedures: how your organisation processes a refund, prepares a renewal or reviews a pull request. Under the [Agent Skills specification](https://agentskills.io/specification), a skill’s name and description (about 100 tokens) load at start-up, the full instructions (under 5,000 tokens and 500 lines recommended) load only when the skill is activated, and scripts or reference files load only when the instructions call for them.

The fourth is **capabilities**, the catalogue of everything the agent is permitted to call, held with its permissions in a searchable registry. The model sees a search tool and a small core set. With a tool search tool in place, about 500 tokens load upfront for the search tool and about 3K more for the 3 to 5 tools a task actually needs, roughly 8.7K tokens for the whole setup against the original 77K. The fifth layer is the **tools** themselves, the function definitions loaded for this step, with distinct names, argument schemas and an error contract. A tool description says what the function does and what its arguments mean. The order in which to use five tools to close a ticket is a skill.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/f61fcc4b-bf02-4cca-933f-ad256d18aa86_1456x900.png)

The separation rule follows directly.

What a function does goes in the tool. How a business process runs goes in a skill. What happened last time goes in memory. What must never be skipped goes in the control loop.

## The commercial translation
Static context is the set of tokens loaded on every turn whether or not they are used. Its cost per task is:

_static\_cost = T\_static × turns × price\_per\_input\_token_

where T\_static is the system prompt, plus always-loaded tool schemas, plus skill metadata, plus the search tool, plus the memory slice. For a 20-turn task, 77K static tokens means 1.54M input tokens read before any useful work; 8.7K means 174K.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/2be098ef-7c85-4f70-8ab7-c9b49702598d_1456x820.png)

Prompt caching lowers the price of repeated tokens, with two caveats. First, the model still has to choose among everything it can see, so caching trims the bill without improving selection. Second, caching only survives if the static prefix stays fixed. The reference implementation [appends each discovered tool definition to the conversation history and leaves the prefix untouched](https://platform.claude.com/docs/en/agents-and-tools/tool-use/tool-use-with-prompt-caching); a home-built harness that rewrites the system prompt or the tools list mid-session invalidates the cache and pays the uncached rate on `T_static` again..

Selection accuracy is the larger line item. In the same team's MCP evaluations, tool search raised one frontier LLM's accuracy from 49% to 74% and its successor's from 79.5% to 88.1%. In the RAG-MCP experiments, retrieving tools by relevance instead of listing all of them raised selection accuracy from 13.62% to 43.13% and cut prompt tokens by more than half ( [Gan and Sun, 2025](https://arxiv.org/abs/2505.03275)). Vercel reduced one agent from 15 tools to 2 and its task success went from 80% to 100%, as tabulated _by Zhang et al. (2026)_.

Each wrong selection becomes a retry turn or a human correction

If we price it in your own numbers:

engineering\_overhead = errors\_per\_100\_tasks × (retry\_tokens × price + review\_minutes × loaded\_cost\_per\_minute)

The common GTM case is a RevOps or outbound agent wired to a CRM, an enrichment provider, email and a calendar. Four servers with full tool lists put it well past the point where the catalogue should be searchable. Split across the five layers, the same agent might look like this:

- **Control loop:** daily send caps, domain suppression checks, and schema validation before any CRM write.

- **Memory:** account-level touch history, prior bounce codes and opt-out state, retrieved per target domain.

- **Skills:** named playbooks such as `inbound-demo-qualification` and `renewal-risk-brief`, loaded only when the lead or account matches the trigger.

- **Capabilities:** the long tail of CRM, enrichment and calendar endpoints behind a single search registry.

- **Core tools:** three to five always-loaded calls, such as `crm_get_account` and `crm_log_note`, used on almost every run.

## Failure modes and thresholds
The first threshold is size.

Vendor guidance recommends tool search when tool definitions exceed 10K tokens or when 10 or more tools are available. It notes lower value with fewer than 10 tools, when every tool is used in every session, or when definitions are compact.

Below that line, search adds a step for little gain. Above it, the main risk is a search miss: retrieval adds a round trip, and when it fails to surface the right tool the agent proceeds without it or improvises with a neighbour.

To make it easier, keep the 3 to 5 tools used on most tasks always loaded (`defer_loading: false`), log every search that returns no match, and add those queries to your eval set.

Selection errors cluster around names. The most common failures are wrong tool selection and incorrect parameters, particularly between near-identical names such as `notification-send-user` and `notification-send-channel`, so namespace tools by system and merge near-duplicates before adding search. Skills fail in a similar way, because a skill is selected only through its description, which the specification caps at 1,024 characters. A vague description means the skill is never loaded, and two overlapping descriptions mean the wrong one is. Put the trigger conditions at the start of the description, and keep the activated body under the 5,000-token guideline.

Procedures written into tool descriptions are charged on every turn whether the procedure runs or not, cannot be versioned apart from the tool, and drift from the code they describe. Memory written without a gate compounds, because a wrong fact is retrieved in every later session; every memory write needs a source, a timestamp and an overwrite rule

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/713fa915-5011-4935-a03a-9ae8d8262fea_1456x820.png)

## The placement rubric
Run every item an agent carries through this table before it goes into a prompt.

![Figure](https://substack-post-media.s3.amazonaws.com/public/images/9494a9d8-872a-409d-8651-2e0f82e8d443_1456x736.png)

## How to refactor an existing prompt in four passes
Do not rebuild all five layers at once. Refactor in the order that removes risk first and token cost second, and measure static tokens per turn and tool-selection accuracy on a fixed eval set after every pass.

1\. **Pull hard constraints into code.** Move every mandatory permission check, rate limit, retry ceiling and destructive-write gate out of the system prompt and into the control loop.

2\. **Audit and prune the tool list.** Merge overlapping endpoints, namespace every remaining tool by system (crm\_update\_deal rather than update\_record), and strip workflow prose out of parameter descriptions.

3\. **Split core tools from the deferred registry.** Keep the 3 to 5 highest-frequency tools always loaded, and move the rest behind tool search once you cross 10 tools or 10K schema tokens.

4\. **Extract repeatable playbooks into skills.** Move stable, multi-step operating procedures out of the system prompt into versioned skill files, leaving only concise trigger descriptions in the start-up context.

A single-purpose agent with fewer than 10 compact tools, all of which it calls on most runs, gains nothing from a capability registry; the search step adds latency and another component to maintain.

The same applies to a prototype whose procedures are still changing weekly. Write the procedure inline first, and extract it into a skill once a second agent needs it or once it is stable enough to version.
