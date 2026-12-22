export interface Work { ask?: string; name: string; text: string; kind: string; href: string; cta: string; img?: string; alt?: string; code?: string; file?: string; paper?: string; dark?: boolean }
const hl = 'https://www.hackrlife.com/', notes = 'https://notes.dev-das.com/p/', gh = 'https://github.com/HackrLife/';

export const growth: Work[] = [
  { ask: 'We’re starting from zero with no audience', name: 'Zero to One Distribution', text: 'Turning attention in the feed into an audience you own, then into first customers.', kind: 'Deck, 45 slides', img: 'deck-zero', href: hl + 'products/zero-to-one-distribution-playbook-deck', cta: 'Get the deck' },
  { ask: 'Buyers can’t find us in AI answers', name: 'The AEO Operating Manual', text: 'Map buyer prompts, diagnose lost citations and fix them in priority order.', kind: 'Deck, 40 slides', img: 'deck-aeo', href: hl + 'products/aeo-operating-manual-deck', cta: 'Get the deck' },
  { ask: 'Our ad costs keep rising', name: 'Creator-Led Paid Media', text: 'Treating creators as a production pipeline, with budgets set by incremental results.', kind: 'Deck, 50 slides', img: 'deck-creator', href: hl + 'products/creator-led-paid-media-playbook-deck', cta: 'Get the deck' },
  { ask: 'Growth stops when we stop spending', name: 'Referral and Embedded Growth', text: 'Building sharing into the task customers already do. Includes a loop calculator.', kind: 'Framework, with deck', img: 'deck-referral', href: '/referral', cta: 'Open the framework' },
];
export const revenue: Work[] = [
  { ask: 'Marketing and sales don’t run as one system', name: 'Building the Revenue System', text: 'Connects demand, product adoption, qualification, handoffs and expansion.', kind: 'Full paper', img: 'revenue-card', alt: 'Flow diagram of BANT discovery from the paper', href: '/papers/building-the-revenue-system', cta: 'Read the paper' },
  { ask: 'Our lead scores can’t be trusted', name: 'The Lead Scoring Trap', text: 'How predictive models learn the wrong patterns, and how to correct them.', kind: 'Essay', paper: 'When predictive models learn the wrong patterns', href: notes + 'the-lead-scoring-trap-when-predictive', cta: 'Read the essay' },
];
export const agentic: Work[] = [
  { ask: 'Which workflow should we automate first?', name: 'Value versus exposure scoring', text: 'Ranks candidates by what a task returns and what a wrong answer costs.', kind: 'Essay and scoring sheet', img: 'which-workflow', href: notes + 'which-workflow-should-you-automate', cta: 'Read the essay' },
  { ask: 'When should a person approve what an agent does?', name: 'Escalation routing', text: 'Weighs confidence against how easily an action can be reversed.', kind: 'Essay and routing matrix', img: 'escalation', href: notes + 'human-in-the-loop-escalation-design', cta: 'Read the essay' },
  { ask: 'One agent or several?', name: 'Five-gate decision tree', text: 'Tests whether a team of agents will beat a single loop.', kind: 'Essay and decision tree', img: 'single-agent', href: notes + 'single-agent-loops-vs-multi-agent', cta: 'Read the essay' },
  { ask: 'How do we grade work that takes many steps?', name: 'Trajectory evaluation', text: 'A rubric for reasoning, tool choice and recovery.', kind: 'Essay and rubric', img: 'trajectory', href: notes + 'trajectory-evaluation-grading-multi', cta: 'Read the essay' },
];
export const data: Work[] = [
  { ask: 'What is AI doing to jobs?', name: 'Labour Market Policy', text: 'Official statistics refreshed automatically, with a notebook for each data type.', kind: 'Data and code', img: 'labour', alt: 'Nine charts on growth, migration, AI exposure and training need', href: gh + 'Labour-Market-Policy', cta: 'Open the repository' },
  { ask: 'How do we measure what people think of an AI product?', name: 'The LLM Perception Index', text: '90 metrics, one score, and a Bayesian method for the weights. Runs on synthetic data.', kind: 'Method and notebook', img: 'lpi', alt: 'Bar chart of the factors that raise the index', href: gh + 'Research-Projects', cta: 'Open the notebook' },
  { ask: 'How do we turn raw data into a decision?', name: 'Data Analysis with Python', text: 'A free course, from framing the question to publishing the chart.', kind: 'Course', file: 'Pizza Charts Notebook.ipynb', code: `for i, (fraction, colour) in enumerate(
        [(0.9, ROSE), (0.5, SKY), (0.7, MINT)]):
    theta2 = 90 - i * step
    theta1 = theta2 - step
    radius = 0.28 + fraction * 0.60
    ax.add_patch(Wedge((0, 0), radius,
        theta1, theta2, width=radius - 0.28,
        facecolor=colour.fill,
        edgecolor=colour.edge))`, href: gh + 'FootBall-Analytics-Course', cta: 'Open the course' },
];
export const builder: { title: string; items: Work[] }[] = [
  { title: 'Agents and automations', items: [
    { name: 'Agent Lab', text: '22 small-business automations, each with a demo you can try and its workflow drawn out.', kind: 'Live site', img: 'agent-lab', href: 'https://agents.hackrlife.com', cta: 'Open Agent Lab' },
    { name: 'Privilege Action Agent', text: 'An agent proposes an action, a policy checks it, and a person approves the risky ones.', kind: 'Agent harness', file: 'lib/policy.js', code: `"github.merge_pr": {
  allowed_base_branches: ["staging"],
  requires_approval_base_branches:
    ["main"],
},`, href: 'https://agents.hackrlife.com/agents/privilege-action-agent#demo', cta: 'Try the demo' },
    { name: 'News Tracker', text: 'Scores the mood of any topic in the news twice a day and posts an alert when it turns.', kind: 'n8n automation', img: 'news-tracker', href: gh + 'Automations/tree/main/news-tracker', cta: 'Get the workflow' },
    { name: 'Competitor page watch', text: 'One morning email that says which rival pages changed, and how.', kind: 'n8n automation', img: 'page-watch', href: hl + 'p/competitor-page-watch-openai-n8n', cta: 'Open the build' },
    { name: 'Blog post to social drafts', text: 'Turns one link into LinkedIn, X and newsletter drafts, with lengths checked.', kind: 'n8n automation', img: 'social-drafts', href: hl + 'p/blog-post-to-social-drafts-n8n', cta: 'Open the build' },
    { name: 'Architecture', text: 'Blueprints for agents, growth loops and go-to-market systems.', kind: 'Library', img: 'architecture', href: 'https://hackrlife.github.io/Architecture/', cta: 'Open the library' },
  ] },
  { title: 'AI evals', items: [
    { name: 'Trajectory Evaluation', text: 'A scoring rubric for how an agent got there, as well as where it landed.', kind: 'Rubric', img: 'trajectory', href: notes + 'trajectory-evaluation-grading-multi', cta: 'Open the rubric' },
    { name: 'Offline-to-Online Eval Loops', text: 'A spec for turning failed live runs into regression tests.', kind: 'Spec', img: 'eval-loops', href: notes + 'unified-offline-to-online-eval-loops', cta: 'Open the spec' },
  ] },
  { title: 'Web apps and plug-ins', items: [
    { name: 'HackrTools', text: 'SaaS vitals, market sizing and viral growth calculators that run in the browser.', kind: 'Web app', img: 'hackrtools', href: 'https://hackrlife.github.io/Tools/', cta: 'Open the tools' },
    { name: 'DailyBarca', text: 'A daily football briefing in five languages, built on a match-data pipeline.', kind: 'Web app', img: 'dailybarca', href: 'https://dailybarca.vercel.app', cta: 'Open today’s edition' },
    { name: 'Voice Match', text: 'Rewrites selected text in your own voice, then checks the facts survived.', kind: 'Chrome plug-in', img: 'voice-match', href: hl + 'p/voice-match-chrome-extension', cta: 'Get the extension' },
    { name: 'UTM Tagger', text: 'Tags a link in two clicks and keeps a history you can export.', kind: 'Chrome plug-in', img: 'utm-tagger', href: hl + 'p/utm-tagger-chrome-extension', cta: 'Get the extension' },
    { name: 'Retake', text: 'Screen recorder with drawing tools and a callout editor.', kind: 'Chrome plug-in, in development', img: 'retake', href: gh + 'Chrome-Extensions/tree/main/retake', cta: 'See the code' },
    { name: 'Literature Matrix', text: 'Compares research papers side by side and shows what is missing.', kind: 'Obsidian plug-in', img: 'literature-matrix', href: gh + 'literature-matrix', cta: 'Get the plug-in' },
    { name: 'Citation Snowball', text: 'Finds the next papers through what one cites and what cites it.', kind: 'Obsidian plug-in', file: 'src/main.ts', code: `export function extractIdentifiers(
  text: string): PaperId[]

export function workFromOpenAlex(
  raw: Json): Work`, href: gh + 'Citation-Snowball', cta: 'Get the plug-in' },
    { name: 'Zotero Relay', text: 'Imports literature notes on desktop and mobile without overwriting what you wrote.', kind: 'Obsidian plug-in', paper: 'Your own writing survives every re-import', href: gh + 'Zotero-Relay', cta: 'Get the plug-in' },
  ] },
];

export interface Post { type: 'Paper' | 'Essay'; label: string; when: string; title: string; text: string; href?: string; cta?: string; img?: string; alt?: string }
export const feed: Post[] = [
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Which Workflow Should You Automate First?', text: 'A value-versus-exposure matrix and a scoring sheet, with the error rate above which a first agent loses money.', href: notes + 'which-workflow-should-you-automate', img: 'which-workflow' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Human-in-the-Loop Escalation Design', text: 'A confidence-versus-reversibility matrix for agent actions, and the point where an approval queue starts to fail.', href: notes + 'human-in-the-loop-escalation-design', img: 'escalation' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Workflow Discovery Before Code', text: 'A worksheet that gives every step of a process a verdict: automate, assist or leave.', href: notes + 'workflow-discovery-before-code-turning', img: 'workflow-discovery' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Trajectory Evaluation', text: 'A rubric for grading multi-step reasoning, tool selection and recovery, and the rule for when grading the path pays.', href: notes + 'trajectory-evaluation-grading-multi', img: 'trajectory' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Deterministic Guardrails for Probabilistic Agents', text: 'An execution state machine and a checkpoint spec for each class of action an agent can take.', href: notes + 'deterministic-guardrails-for-probabilistic', img: 'guardrails' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Three Steps to Scoping an Agent Deployment', text: 'A five-phase swimlane with exit gates. Without a measured baseline and live data access by day ten, nothing gets built.', href: notes + 'three-steps-to-scoping-an-agent-deployment', img: 'scoping' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Unified Offline-to-Online Eval Loops', text: 'A spec that turns failed live traces into regression cases, and the gap at which a golden set stops predicting production.', href: notes + 'unified-offline-to-online-eval-loops', img: 'eval-loops' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Single-Agent Loops vs. Multi-Agent Orchestration', text: 'A five-gate decision tree for choosing between one loop and a team of agents.', href: notes + 'single-agent-loops-vs-multi-agent', img: 'single-agent' },
  { type: 'Essay', label: 'Essay', when: 'December 2026', title: 'Agent = Model + Harness', text: 'Where every rule, procedure, fact and function an agent carries should live.', href: notes + 'agent-model-harness-separating-memory', img: 'harness' },
  { type: 'Paper', label: 'Working paper', when: 'October 2026', title: 'Building the Revenue System', text: 'A framework for connecting marketing strategy, product adoption, inside sales and enterprise growth, with a worked opportunity example.', href: '/papers/building-the-revenue-system', cta: 'Read the full paper', img: 'revenue-card', alt: 'BANT discovery flow from the paper' },
  { type: 'Paper', label: 'Technical review', when: 'September 2026', title: 'How AI Agent Systems Work, and Where They Break Down', text: 'Loops, graphs and harness engineering: what they improve, how context and verification fail, and what research is doing about it.', href: notes + 'how-ai-agent-systems-work-and-where', cta: 'Read the review' },
  { type: 'Essay', label: 'Essay', when: 'September 2026', title: 'Why Isn’t Everyone Using AI Agents All the Time?', text: 'Agents can do extraordinary things. The open question is whether that becomes an everyday habit.', href: notes + 'why-isnt-everyone-using-ai-agents' },
  { type: 'Essay', label: 'Essay', when: 'June 2026', title: 'It Feels Faster Than It Is', text: 'The gap between how fast AI-assisted work feels and how fast it measures.', href: notes + 'it-feels-faster-than-it-is' },
  { type: 'Essay', label: 'Essay', when: 'May 2026', title: 'Taste Was Always the Scarce Thing', text: 'What judgement is worth once production gets cheap.', href: notes + 'taste-was-always-the-scarce-thing' },
  { type: 'Paper', label: 'Methodology', when: 'Ongoing', title: 'The LLM Perception Index', text: 'Combines 90 metrics into one 0 to 100 score that can be broken back down into its drivers. The published notebook runs on synthetic data.', href: gh + 'Research-Projects', cta: 'Method and notebook', img: 'lpi', alt: 'Bar chart of the factors that raise the index' },
  { type: 'Paper', label: 'In preparation', when: '', title: 'The Ouroboros Economy', text: 'Asks what thirty years of talent and capital invested in communication software means now that AI can automate much of what it created.' },
  { type: 'Paper', label: 'Proposed', when: '', title: 'A Source Register for AI, Robots and Energy', text: 'Describes 529 datasets from 37 publishers, what can legally be redistributed, and where no official open data exists.', href: gh + 'Labour-Market-Policy', cta: 'See the data' },
  { type: 'Essay', label: 'Essay', when: 'August 2025', title: 'The Lead Scoring Trap', text: 'When predictive models learn the wrong patterns, and how to correct them.', href: notes + 'the-lead-scoring-trap-when-predictive' },
  { type: 'Essay', label: 'Essay', when: 'February 2025', title: 'How Do You Build a Marketplace?', text: 'Ten growth ideas, with how to run them.', href: notes + 'how-to-build-a-marketplace' },
  { type: 'Essay', label: 'Essay', when: 'February 2025', title: 'Why Behavioural Science Is the Missing Link in Product Growth', text: 'How behavioural science can drive engagement and retention.', href: notes + 'why-behavioural-science-is-the-missing' },
];
