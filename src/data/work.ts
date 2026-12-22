export interface Work { ask?: string; name: string; text: string; kind: string; href?: string; cta?: string; draw: string }
const hl = 'https://www.hackrlife.com/', gh = 'https://github.com/HackrLife/';
const F = 'Framework', M = 'Mental model', O = 'Operating principle';

// Every area has three artefacts: a framework, a mental model and an operating principle.
export const growth: Work[] = [
  { kind: F, ask: 'Buyers can’t find us in AI answers', name: 'The AEO Operating Manual', text: 'Map the questions buyers ask, diagnose where you lose the citation, and fix pages in priority order.', draw: 'answer-engine' },
  { kind: M, ask: 'Growth stops when we stop spending', name: 'The growth loop', text: 'Paid media buys each customer once. In a loop, each customer helps bring in the next.', draw: 'growth-loop', href: '/referral' },
  { kind: O, ask: 'Our ad costs keep rising', name: 'Let the holdout set the budget', text: 'Spend follows the extra sales a holdout test can prove, and the split is reviewed every week.', draw: 'holdout' },
];
export const revenue: Work[] = [
  { kind: F, ask: 'Marketing and sales don’t run as one system', name: 'Building the Revenue System', text: 'Connects market choice, demand, sales and customer value, with enablement under all four.', draw: 'revenue-system', href: '/papers/building-the-revenue-system' },
  { kind: M, ask: 'Our lead scores can’t be trusted', name: 'A score repeats its history', text: 'A model learns from the leads you chose before. Check what it leaves out before you trust what it ranks first.', draw: 'lead-score', href: '/essays/the-lead-scoring-trap-when-predictive' },
  { kind: O, ask: 'Good leads go cold between teams', name: 'Every handoff has a name and a date', text: 'Each signal goes to a named person with its evidence, a proposed next step and a deadline.', draw: 'handoff', href: '/papers/building-the-revenue-system' },
];
export const agentic: Work[] = [
  { kind: F, ask: 'Which workflow should we automate first?', name: 'Value versus exposure', text: 'Ranks each candidate by what a task returns and what a wrong answer costs.', draw: 'value-exposure', href: '/essays/which-workflow-should-you-automate' },
  { kind: M, ask: 'Why does the same model behave differently in every product?', name: 'Agent = model + harness', text: 'The model reasons. The memory, tools and permissions around it decide how the agent behaves.', draw: 'harness', href: '/essays/agent-model-harness-separating-memory' },
  { kind: O, ask: 'When should a person approve what an agent does?', name: 'Approve what can’t be undone', text: 'Send an action to a person when it is hard to reverse or the agent is unsure. Let the rest run.', draw: 'reversibility', href: '/essays/human-in-the-loop-escalation-design' },
];
export const data: Work[] = [
  { kind: F, ask: 'How do we measure what people think of an AI product?', name: 'The LLM Perception Index', text: 'Turns 90 metrics into one score that can be broken back down into its causes.', draw: 'perception-index', href: '/papers/llm-perception-index' },
  { kind: M, ask: 'We have the data. Why is there no decision?', name: 'Start from the decision', text: 'Name the decision, then the question, then the data that could change your mind. The chart comes last.', draw: 'decision-first' },
  { kind: O, ask: 'Can we trust this forecast?', name: 'Publish the range with the number', text: 'Every estimate carries its range, its source and the assumption most likely to break it.', draw: 'range' },
];
export const builder: { title: string; items: Work[] }[] = [
  { title: 'Agents and automations', items: [
    { draw: 'agent-lab', name: 'Agent Lab', text: '22 small-business automations, each with a demo you can try and its workflow drawn out.', kind: 'Live site', href: 'https://agents.hackrlife.com', cta: 'Open Agent Lab' },
    { draw: 'privilege', name: 'Privilege Action Agent', text: 'An agent proposes an action, a policy checks it, and a person approves the risky ones.', kind: 'Agent harness', href: 'https://agents.hackrlife.com/agents/privilege-action-agent#demo', cta: 'Try the demo' },
    { draw: 'news-tracker', name: 'News Tracker', text: 'Scores the mood of any topic in the news twice a day and posts an alert when it turns.', kind: 'n8n automation', href: gh + 'Automations/tree/main/news-tracker', cta: 'Get the workflow' },
    { draw: 'page-watch', name: 'Competitor page watch', text: 'One morning email that says which rival pages changed, and how.', kind: 'n8n automation', href: hl + 'p/competitor-page-watch-openai-n8n', cta: 'Open the build' },
    { draw: 'social-drafts', name: 'Blog post to social drafts', text: 'Turns one link into LinkedIn, X and newsletter drafts, with lengths checked.', kind: 'n8n automation', href: hl + 'p/blog-post-to-social-drafts-n8n', cta: 'Open the build' },
    { draw: 'architecture', name: 'Architecture', text: 'Blueprints for agents, growth loops and go-to-market systems.', kind: 'Library', href: 'https://hackrlife.github.io/Architecture/', cta: 'Open the library' },
  ] },
  { title: 'AI evals', items: [
    { draw: 'trajectory', name: 'Trajectory Evaluation', text: 'A scoring rubric for how an agent got there, as well as where it landed.', kind: 'Rubric', href: '/essays/trajectory-evaluation-grading-multi', cta: 'Open the rubric' },
    { draw: 'eval-loops', name: 'Offline-to-Online Eval Loops', text: 'A spec for turning failed live runs into regression tests.', kind: 'Spec', href: '/essays/unified-offline-to-online-eval-loops', cta: 'Open the spec' },
  ] },
  { title: 'Web apps and plug-ins', items: [
    { draw: 'hackrtools', name: 'HackrTools', text: 'SaaS vitals, market sizing and viral growth calculators that run in the browser.', kind: 'Web app', href: 'https://hackrlife.github.io/Tools/', cta: 'Open the tools' },
    { draw: 'dailybarca', name: 'DailyBarca', text: 'A daily football briefing in five languages, built on a match-data pipeline.', kind: 'Web app', href: 'https://dailybarca.vercel.app', cta: 'Open today’s edition' },
    { draw: 'voice-match', name: 'Voice Match', text: 'Rewrites selected text in your own voice, then checks the facts survived.', kind: 'Chrome plug-in', href: hl + 'p/voice-match-chrome-extension', cta: 'Get the extension' },
    { draw: 'utm-tagger', name: 'UTM Tagger', text: 'Tags a link in two clicks and keeps a history you can export.', kind: 'Chrome plug-in', href: hl + 'p/utm-tagger-chrome-extension', cta: 'Get the extension' },
    { draw: 'retake', name: 'Retake', text: 'Screen recorder with drawing tools and a callout editor.', kind: 'Chrome plug-in, in development', href: gh + 'Chrome-Extensions/tree/main/retake', cta: 'See the code' },
    { draw: 'literature-matrix', name: 'Literature Matrix', text: 'Compares research papers side by side and shows what is missing.', kind: 'Obsidian plug-in', href: gh + 'literature-matrix', cta: 'Get the plug-in' },
    { draw: 'citation-snowball', name: 'Citation Snowball', text: 'Finds the next papers through what one cites and what cites it.', kind: 'Obsidian plug-in', href: gh + 'Citation-Snowball', cta: 'Get the plug-in' },
    { draw: 'zotero-relay', name: 'Zotero Relay', text: 'Imports literature notes on desktop and mobile without overwriting what you wrote.', kind: 'Obsidian plug-in', href: gh + 'Zotero-Relay', cta: 'Get the plug-in' },
  ] },
];

export interface Post { type: 'Paper' | 'Essay'; label: string; when: string; title: string; text: string; href?: string; draw?: string }
export const feed: Post[] = [
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Which Workflow Should You Automate First?', text: 'A value-versus-exposure matrix and a scoring sheet, with the error rate above which a first agent loses money.', href: '/essays/which-workflow-should-you-automate', draw: 'value-exposure' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Human-in-the-Loop Escalation Design', text: 'A confidence-versus-reversibility matrix for agent actions, and the point where an approval queue starts to fail.', href: '/essays/human-in-the-loop-escalation-design', draw: 'reversibility' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Workflow Discovery Before Code', text: 'A worksheet that gives every step of a process a verdict: automate, assist or leave.', href: '/essays/workflow-discovery-before-code-turning', draw: 'workflow-steps' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Trajectory Evaluation', text: 'A rubric for grading multi-step reasoning, tool selection and recovery, and the rule for when grading the path pays.', href: '/essays/trajectory-evaluation-grading-multi', draw: 'trajectory' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Deterministic Guardrails for Probabilistic Agents', text: 'An execution state machine and a checkpoint spec for each class of action an agent can take.', href: '/essays/deterministic-guardrails-for-probabilistic', draw: 'guardrails' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Three Steps to Scoping an Agent Deployment', text: 'A five-phase swimlane with exit gates. Without a measured baseline and live data access by day ten, nothing gets built.', href: '/essays/three-steps-to-scoping-an-agent-deployment', draw: 'scoping' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Unified Offline-to-Online Eval Loops', text: 'A spec that turns failed live traces into regression cases, and the gap at which a golden set stops predicting production.', href: '/essays/unified-offline-to-online-eval-loops', draw: 'eval-loops' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Single-Agent Loops vs. Multi-Agent Orchestration', text: 'A five-gate decision tree for choosing between one loop and a team of agents.', href: '/essays/single-agent-loops-vs-multi-agent', draw: 'one-or-many' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Agent = Model + Harness', text: 'Where every rule, procedure, fact and function an agent carries should live.', href: '/essays/agent-model-harness-separating-memory', draw: 'harness' },
  { type: 'Paper', label: 'Working paper', when: 'October 2026', title: 'Building the Revenue System', text: 'A framework for connecting marketing strategy, product adoption, inside sales and enterprise growth, with a worked opportunity example.', href: '/papers/building-the-revenue-system', draw: 'revenue-system' },
  { type: 'Paper', label: 'Technical review', when: 'September 2026', title: 'How AI Agent Systems Work, and Where They Break Down', text: 'Loops, graphs and harness engineering: what they improve, how context and verification fail, and what research is doing about it.', href: '/papers/how-ai-agent-systems-work-and-where', draw: 'agent-system' },
  { type: 'Essay', label: 'Essay', when: 'September 2026', title: 'Why Isn’t Everyone Using AI Agents All the Time?', text: 'Agents can do extraordinary things. The open question is whether that becomes an everyday habit.', href: '/essays/why-isnt-everyone-using-ai-agents', draw: 'habit-gap' },
  { type: 'Essay', label: 'Essay', when: 'June 2026', title: 'It Feels Faster Than It Is', text: 'The gap between how fast AI-assisted work feels and how fast it measures.', href: '/essays/it-feels-faster-than-it-is', draw: 'felt-measured' },
  { type: 'Essay', label: 'Essay', when: 'May 2026', title: 'Taste Was Always the Scarce Thing', text: 'What judgement is worth once production gets cheap.', href: '/essays/taste-was-always-the-scarce-thing', draw: 'taste' },
  { type: 'Paper', label: 'Methodology', when: 'Ongoing', title: 'The LLM Perception Index', text: 'Combines 90 metrics into one 0 to 100 score that can be broken back down into its drivers. The published notebook runs on synthetic data.', href: '/papers/llm-perception-index', draw: 'perception-index' },
  { type: 'Paper', label: 'In preparation', when: '', title: 'The Ouroboros Economy', text: 'Asks what thirty years of talent and capital invested in communication software means now that AI can automate much of what it created.' },
  { type: 'Paper', label: 'Proposed', when: '', title: 'A Source Register for AI, Robots and Energy', text: 'Describes 529 datasets from 37 publishers, what can legally be redistributed, and where no official open data exists.' },
  { type: 'Essay', label: 'Essay', when: 'August 2025', title: 'The Lead Scoring Trap', text: 'When predictive models learn the wrong patterns, and how to correct them.', href: '/essays/the-lead-scoring-trap-when-predictive', draw: 'lead-score' },
  { type: 'Essay', label: 'Essay', when: 'February 2025', title: 'How Do You Build a Marketplace?', text: 'Ten growth ideas, with how to run them.', href: '/essays/how-to-build-a-marketplace', draw: 'marketplace' },
  { type: 'Essay', label: 'Essay', when: 'February 2025', title: 'Why Behavioural Science Is the Missing Link in Product Growth', text: 'How behavioural science can drive engagement and retention.', href: '/essays/why-behavioural-science-is-the-missing', draw: 'behaviour' },
];
