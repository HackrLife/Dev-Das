---
title: The LLM Perception Index
sub: A repeatable way to measure what the market thinks of an AI product. Every result here comes from synthetic data.
---
## Overview

The LLM Perception Index (LPI) is a rigorous, codified methodology for measuring how the market perceives a product, brand, or platform across multiple dimensions. Originally designed for evaluating Large Language Model products, the framework is generalizable to any domain requiring multi-dimensional perception measurement.

**Core Capability:** Transform 90 heterogeneous metrics into a single 0-100 score with full decomposition—know exactly which factors drive perception up or down.

---

## The Problem We Solved

Organizations collect vast amounts of data across brand awareness, social engagement, product usage, developer experience, and trust metrics. But these metrics exist in incompatible formats:

- **Counts** (downloads, mentions, API calls) — scale from 0 to millions
- **Rates** (churn rate, error rate) — bounded 0% to 100%
- **Indices** (NPS, satisfaction scores) — arbitrary scales like -100 to +100

**The challenge:** How do you combine a 15% churn rate with 2 million downloads and an NPS of +45 into a single, meaningful perception score?

**Our solution:** A 6-step transformation pipeline that normalizes all metric types to a common scale, applies behavioral economics principles (loss aversion for "hygiene" factors), and uses Bayesian regression to derive empirically-grounded weights.

---

## What We Built

### Data Architecture

```
90 Metrics organized as:
├── 5 Buckets (perception dimensions)
│   ├── Brand & Demand Signals (18 metrics)
│   ├── Social & Community Engagement (18 metrics)
│   ├── Usage & Retention (18 metrics)
│   ├── Developer & API Experience (18 metrics) [HYGIENE]
│   └── Trust, Quality & Commercial (18 metrics) [HYGIENE]
│
└── Each Bucket contains:
    └── 3 Factors × 6 Metrics each
```

### Transformation Pipeline

1. **Period Change Transform** — Convert raw values to period-over-period changes using appropriate math for each metric type
2. **Direction Normalization** — Flip "detractor" metrics (where increases are bad) so all metrics point the same direction
3. **Standardization** — Convert to z-scores using calibrated business-meaningful standard deviations
4. **Outlier Capping** — Prevent any single metric from dominating the score
5. **Asymmetric Penalty** — Apply 1.5× weight to negative performance in "hygiene" buckets (failures hurt more than successes help)
6. **Weighted Aggregation** — Combine bucket scores using Bayesian-derived weights

### Key Innovation: Bayesian Weight Derivation

With only 2 time periods, traditional regression would overfit. We solve this by:

- Fitting Bayesian Ridge regression to survey data
- Blending data-derived weights (60%) with expert priors (40%)
- Result: Stable, interpretable weights that won't swing wildly with new data

---

## Results: Executive Summary

> **Important:** These findings are from synthetic validation data. They demonstrate the framework works correctly but do not represent real market insights.

### Headline Result

```
┌─────────────────────────────────────────────────────────┐
│              LLM PERCEPTION INDEX (LPI)                 │
├─────────────────────────────────────────────────────────┤
│  H1 Baseline:     50.0                                  │
│  H2 Current:      51.6                                  │
│  Change:          +1.64 points                          │
│  Direction:       IMPROVED ↑                            │
└─────────────────────────────────────────────────────────┘
```

### Model Configuration

| Parameter | Value |
|-----------|-------|
| Weight Method | Bayesian Ridge + Informed Priors |
| Data/Prior Blend | 60% / 40% |
| Model R² | 9.3% |
| Metric-Survey Correlation | 0.263 |
| Asymmetric Penalty (λ) | 1.5 for hygiene bucket negatives |
| Metrics Penalized | 19 of 90 |

### Bucket Weights (Bayesian-derived)

| Bucket | Weight | Role |
|--------|--------|------|
| Brand & Demand | 24.6% | Growth driver |
| Usage & Retention | 22.9% | Engagement signal |
| Social & Community | 18.1% | Momentum indicator |
| Developer & API | 17.2% | Hygiene factor |
| Trust & Commercial | 17.2% | Hygiene factor |

### Bucket Contributions to LPI Change

| Bucket | Contribution | Direction |
|--------|--------------|-----------|
| Usage & Retention | +0.162 | ↑ Positive |
| Social & Community | +0.088 | ↑ Positive |
| Brand & Demand | -0.045 | ↓ Negative |
| Trust, Quality & Commercial | -0.055 | ↓ Negative |
| Developer & API | -0.085 | ↓ Negative |

**Net Effect:** Usage and Social gains (+0.25) outweighed Brand, Trust, and Developer losses (-0.18), resulting in +1.64 point improvement.

---

## Key Perception Drivers

### Top 10 Positive Drivers

| Rank | Metric | Bucket | Contribution |
|------|--------|--------|--------------|
| 1 | Refund rate (usage) | Usage & Retention | +3.82 bp |
| 2 | Abandonment rate | Usage & Retention | +3.35 bp |
| 3 | Trial signups | Brand & Demand | +3.17 bp |
| 4 | Safety sentiment | Social & Community | +3.02 bp |
| 5 | Power-user retention | Usage & Retention | +2.44 bp |
| 6 | Cost sentiment | Social & Community | +2.35 bp |
| 7 | Influencer mentions | Social & Community | +2.34 bp |
| 8 | Paid active users | Usage & Retention | +2.31 bp |
| 9 | Factuality score | Trust & Commercial | +2.25 bp |
| 10 | Community NPS | Social & Community | +2.01 bp |

### Top 10 Negative Drivers

| Rank | Metric | Bucket | Contribution | Penalty |
|------|--------|--------|--------------|---------|
| 1 | Toxicity rate | Trust & Commercial | -4.27 bp | λ=1.5 |
| 2 | Perceived value score | Brand & Demand | -4.10 bp | — |
| 3 | API error rate | Developer & API | -4.09 bp | λ=1.5 |
| 4 | Onboarding drop-off | Brand & Demand | -3.60 bp | — |
| 5 | Tool calls share | Developer & API | -3.14 bp | λ=1.5 |
| 6 | Incident communications reach | Trust & Commercial | -2.41 bp | λ=1.5 |
| 7 | Active API keys | Developer & API | -2.13 bp | λ=1.5 |
| 8 | Net revenue retention | Trust & Commercial | -2.00 bp | λ=1.5 |
| 9 | p95 latency (ms) | Developer & API | -1.74 bp | λ=1.5 |
| 10 | Regression releases | Trust & Commercial | -1.69 bp | λ=1.5 |

**Key Observation:** 8 of the top 10 negative drivers are from hygiene buckets (Developer & API, Trust & Commercial), and all receive the λ=1.5 asymmetric penalty. This demonstrates the hygiene factor logic: failures in reliability and trust dimensions hurt perception disproportionately.

---

## Strategic Recommendations (Synthetic Data)

### FIX: Address Negative Drivers

| Priority | Metric | Owner | Action |
|----------|--------|-------|--------|
| 1 | Toxicity rate | Trust & Safety | Content moderation intervention |
| 2 | API error rate | Engineering | Reliability improvements |
| 3 | Perceived value | Marketing/Pricing | Value proposition review |
| 4 | Onboarding drop-off | Product | UX optimization |
| 5 | Tool calls share | Developer Relations | API engagement programs |

### PROTECT: Maintain Positive Drivers

| Priority | Metric | Owner | Action |
|----------|--------|-------|--------|
| 1 | Trial signups | Marketing | Capitalize on momentum |
| 2 | Refund rate (usage) | Product | Understand what's working |
| 3 | Safety sentiment | Communications | Amplify messaging |
| 4 | Power-user retention | Product | Loyalty programs |
| 5 | Influencer mentions | Social Media | Partnership expansion |

---

## Learnings from Synthetic Validation

### What the Synthetic Exercise Validated

**Mathematical Correctness**
- Exact decomposition verified: contributions sum to ΔP with error < 10⁻¹⁵
- All 90 metrics correctly transformed based on type (count/rate/index)
- Direction normalization correctly flipped 28 detractor metrics

**Asymmetric Penalty Application**
- 19 of 90 metrics received the λ=1.5 penalty
- All penalized metrics were in hygiene buckets with negative z-scores
- Penalty logic working as designed

**Bayesian Weight Stability**
- Weights are sensible despite small sample (n=200 per period)
- 60/40 blend prevents overfitting to noise
- Hygiene buckets correctly identified and weighted

**Pipeline Robustness**
- No NaN or infinite values in any transformation step
- Outlier capping correctly applied (z-scores capped at ±3)
- All intermediate values auditable in detailed CSV

### What the Synthetic Exercise CANNOT Tell Us

**Real Market Dynamics**
- "Toxicity rate is the top detractor" is an artifact of random number generation
- Actual perception drivers depend on real data

**Optimal Calibration**
- σ values (0.20 for log, 0.25 for logit, 5.0 for diff) are business assumptions
- Real-world calibration requires empirical data across multiple periods

**True Weight Distribution**
- Survey responses were synthetic
- Real weights will reflect actual user priorities

**Predictive Power**
- R² = 9.3% is expected with random data
- Real data should show stronger metric-perception correlation

---

## Critical Caveats

### What This Framework IS
A rigorous, mathematically sound methodology  
Repeatable and fully codified  
Produces exact decomposition (contributions sum to total)  
Grounded in behavioral economics (Herzberg, Kahneman-Tversky)  
Handles heterogeneous metric types correctly  

### What This Framework IS NOT
A source of market insights (synthetic data = synthetic insights)  
A replacement for domain expertise in metric selection  
Valid for causal claims (2 periods insufficient for causality)  
Self-calibrating (σ values require business judgment or H3+ data)  

### Synthetic vs. Real Data

| Aspect | Synthetic | Real Data |
|--------|-----------|-----------|
| Weights | Random correlation artifacts | Genuine user preferences |
| Drivers | Meaningless | Actionable insights |
| R² | ~10% (noise) | Higher (actual signal) |
| LPI Movement | Arbitrary | Meaningful trend |

**The framework is validated. The findings are illustrative.**

---
