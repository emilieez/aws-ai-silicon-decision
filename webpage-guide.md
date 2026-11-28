# AWS AI Silicon Decision: Webpage Guide

This guide explains the exhibit section by section: what each interaction means and how every displayed number is derived. The page follows the team briefing deck, *Amazon Custom Silicon: a C-suite capital allocation decision under uncertainty*.

**Data disclaimer.** All model figures (policy cash flows, scenario probabilities, NPVs, Monte Carlo results, risk tolerances) are synthetic teaching values from the team workbook. They are not Amazon forecasts or Amazon internal data. Facts in the opening section and the history timeline are public and linked on the page.

## Context: the decision in November 2026

The page is framed as a simulated AWS investment committee in November 2026. AWS already sells Nvidia GPU instances and builds its own Trainium chips, so the question is not whether to make custom silicon. It is how to split new AI-accelerator capital for 2027–2031.

Three public facts set the stakes (from the Amazon Q3 2026 earnings release): AWS Q3 2026 sales of $45.98B (+39% year over year), AWS operating income of $17.77B, and Amazon consolidated trailing free cash flow of −$42.4B. The free-cash-flow figure is company-wide, not AWS-only.

**Recommendation:** approve Policy C (adaptive dual-track) as the direction and authorize a 90-day validation. Do not release the full $3.48B initial capital now.

## 1. How we got here (history timeline)

Public, cited events:

| Date | Event |
|---|---|
| Jan 2015 | Amazon buys Annapurna Labs (~$350M) |
| Dec 2019 | Inferentia ships in EC2 Inf1 |
| Oct 2022 | Trainium (Trn1) generally available |
| Sep 2023 – Nov 2024 | Amazon invests $8B in Anthropic in stages |
| Dec 2024 | Trainium2: 30–40% better price-performance than comparable GPU instances (an AWS claim; the shareholder letter says ~30%) |
| Jun 2025 | AWS cuts Nvidia H100 instance prices by up to 45% |
| Oct 2025 | Project Rainier live: ~500,000 Trainium2 chips, $11B Indiana campus |
| Dec 2025 | Trainium3 UltraServers available |
| Apr 2026 | Amazon chips business passes a $20B annual run rate |

The callout explains why the captive customer mattered: each chip generation has a large fixed design and software cost, so deployed volume decides whether it pays off. Anthropic and Project Rainier supplied that volume. The same dependence is now a risk, which is why losing an anchor customer is part of the Shock future.

## 2. The choice: three policies, three futures

**Policies** (what AWS controls), defined by custom-chip share of new capacity:

- **A, GPU-led:** 20% custom throughout.
- **B, Custom-first:** 70% custom throughout.
- **C, Adaptive dual-track:** 35% custom in 2027 with a pilot, then 70% after a positive pilot signal or 10% after a negative one.

**Futures** (what AWS does not control), with synthetic probabilities:

- **Scale (32%):** high demand, high utilization, favorable custom adoption.
- **Mixed (38%):** moderate growth, uneven adoption, margin pressure.
- **Shock (30%):** weak demand and rising costs, including loss of an anchor customer, CUDA lock-in that slows porting, and TSMC supply disruption.

Clicking a policy card updates the detail panel with where it wins, its worst-future NPV, and its decision rule. The cards are presentation aids; they do not change any calculation.

## 3. Engineering economics: payoff matrix, scorecard and sensitivity

### Payoff matrix (NPV by future, $B, 10% discount rate)

| Policy | Scale 32% | Mixed 38% | Shock 30% |
|---|---|---|---|
| A GPU-led | +11.54 | +5.92 | −0.53 |
| B Custom-first | +15.34 | +4.95 | −3.72 |
| C Adaptive | +14.61 | +5.00 | −1.70 |

Expected NPV is the probability-weighted average:

\[
E[\text{NPV}] = 0.32\,\text{NPV}_{\text{Scale}} + 0.38\,\text{NPV}_{\text{Mixed}} + 0.30\,\text{NPV}_{\text{Shock}}
\]

- A: 0.32(11.54) + 0.38(5.92) + 0.30(−0.53) = 3.693 + 2.250 − 0.159 = **5.78** (workbook 5.785, shown as 5.79)
- B: 0.32(15.34) + 0.38(4.95) + 0.30(−3.72) = 4.909 + 1.881 − 1.116 = **5.67** (workbook 5.671)
- C: 0.32(14.61) + 0.38(5.00) + 0.30(−1.70) = 4.675 + 1.900 − 0.510 = **6.07** (workbook 6.067)

The rounded matrix reproduces the workbook within $0.01B. The static tables show the workbook values; the live lab computes from the rounded matrix.

B wins in Scale; A wins in Mixed and Shock; C wins on expected NPV. C leads A by $0.28B and B by $0.40B, which is modest against about $6B of value.

### Financial scorecard (synthetic, five years)

| Metric | A | B | C |
|---|---|---|---|
| Initial capital | $3.14B | $3.71B | $3.48B |
| Total 5-year capital | $6.30B | $6.70B | $6.73B |
| EBITDA | $17.96B | $19.05B | $19.47B |
| Expected NPV | $5.79B | $5.67B | $6.07B |
| Five-year cash ROI | 143.1% | 138.7% | 144.7% |
| IRR (expected cash flows) | 61.2% | 49.1% | 53.9% |
| Expected payback | 1.7 yrs | 2.1 yrs | 2.0 yrs |

Cash ROI is undiscounted five-year net cash profit divided by total five-year capex. IRR is computed on the probability-weighted cash-flow stream. A high IRR can sit beside a lower NPV because investment size and timing differ. EBITDA is not cash flow.

### Sensitivity lab: P(Shock)

The slider sets s = P(Shock) from 0% to 68%. P(Scale) stays at 32% and P(Mixed) = 0.68 − s. For each policy:

\[
E[\text{NPV}](s) = 0.32\,\text{NPV}_{\text{Scale}} + (0.68 - s)\,\text{NPV}_{\text{Mixed}} + s\,\text{NPV}_{\text{Shock}}
\]

The bars, the winner label, and the C − A and C − B gaps update live.

**Crossover.** B and C tie where

\[
0.32(15.34 - 14.61) + (0.68 - s)(4.95 - 5.00) + s(-3.72 + 1.70) = 0
\quad\Rightarrow\quad
s = \frac{0.32(0.73) + 0.68(-0.05)}{-0.05 + 2.02} = \frac{0.1996}{1.97} \approx 10.1\%
\]

The team workbook, using unrounded NPVs, gives 9.8%. Below the crossover B has the higher expected NPV; above it C does. A never overtakes C on this slider: C − A = 0.357 − 0.25s, which stays positive from 0.36 at s = 0 to 0.19 at s = 68%.

At s = 5%: A 7.40, B 7.84, C 7.74 (B leads). At s = 30%: A 5.78, B 5.67, C 6.07.

## 4. Risk and risk attitude

### Monte Carlo (12,000 paired synthetic trials)

| Measure | A | B | C |
|---|---|---|---|
| P(NPV < 0) | 19.4% | 29.5% | 25.2% |
| 10th percentile NPV | −$1.58B | −$4.91B | −$2.78B |
| 90th percentile NPV | +$13.35B | +$17.10B | +$16.51B |

Trials share macro shocks and differ in policy response. They use made-up distributions and are not empirical AWS loss estimates. C buys expected value but keeps material downside; A is safest in the tail; B has the widest spread.

### Certainty equivalents

With exponential utility \(U(x) = -e^{-x/R}\), the certainty equivalent of each policy is

\[
CE = -R \ln \sum_i p_i\, e^{-\text{NPV}_i / R}
\]

using the 3 × 3 matrix and probabilities 0.32 / 0.38 / 0.30. Smaller R means more risk aversion; as R grows, CE approaches expected NPV.

| R | A | B | C | Preferred |
|---|---|---|---|---|
| $10B | 4.66 | 3.07 (workbook 3.06) | 4.15 | A |
| $50B | 5.56 | 5.11 | 5.65 | C |

The toggle buttons set R to $10B or $50B; the slider covers $5B–$100B. The badge shows whether risk aversion flips the choice away from the expected-NPV winner. These R values are illustrative; the committee's real risk tolerance has not been elicited and must be before anyone calls a policy the risk-adjusted optimum.

## 5. Real option and value of information

Policy B locks in 70% custom. Policy C starts at 35% with a pilot, then moves to 70% after a positive signal or 10% after a negative one. The reveal button shows C's path. Compared with B, C gives up 15.34 − 14.61 = $0.73B in Scale to reduce the Shock loss by −1.70 − (−3.72) = $2.02B.

**Probability of a positive pilot signal.** The signal is noisy: P(positive | Scale) = 0.90, P(positive | Mixed) = 0.45, P(positive | Shock) = 0.10.

\[
P(\text{positive}) = 0.32(0.90) + 0.38(0.45) + 0.30(0.10) = 0.288 + 0.171 + 0.030 = 0.489
\]

so P(negative) = 0.511.

**Expected value of perfect information (EVPI).** If the future were known before choosing, AWS would pick B in Scale, A in Mixed and A in Shock:

\[
0.32(15.34) + 0.38(5.92) + 0.30(-0.53) = 4.909 + 2.250 - 0.159 = 7.00
\]

\[
\text{EVPI} = 7.00 - 6.07 = \$0.93\text{B}
\]

EVPI is a ceiling on the gross value of perfect information, not a pilot budget and not the value of the imperfect pilot. Information is worth buying only if it can change the action: matched unit economics, workload eligibility, contract exposure and switching cost.

## 6. Case questions

1. **Microsoft comparison:** same real-options logic. Microsoft partners with OpenAI and builds Maia; AWS buys Nvidia and builds Trainium. Both pay to keep a switch option, which is Policy C.
2. **Captive customer:** Anthropic and Project Rainier supplied the volume that fixed-cost chip programs need. Going forward, that dependence is the concentration risk in the Shock future.
3. **Meta signal:** an outside buyer with its own chip program choosing AWS silicon is stronger evidence than internal use.
4. **"Half the cost" vs CUDA:** not enough alone. Porting effort, software maturity and guaranteed capacity matter as much, which is why custom adoption is uncertain in all three futures.
5. **When to cut Nvidia:** workload by workload, once validated economics pass the 90-day gates, and never to zero (Policy C, not B).

**Fact-check:** the case says Meta adopted Trainium. April 2026 reporting describes a deal for Graviton chips (AWS's general-purpose CPU). The answer to Q3 holds either way.

## 7. Decision request: 90-day plan

- **Days 0–30, validate the inputs:** CFO and AWS finance reconcile demand, price, capex and contracted commitments.
- **Days 30–60, test the economics:** matched cost per workload; portability, capacity and switching costs.
- **Days 60–90, release by gates:** recompute NPV and risk under an agreed risk tolerance; stage spending only if thresholds pass.

Clicking a gate marks it passed. The gates start open and are display aids; they do not verify evidence. They are proposed case-study criteria, not Amazon policy.

What would reverse the choice: P(Shock) below about 10% (favors B), a committee as risk averse as R ≈ $10B (favors A), or validated unit economics that replace the synthetic numbers.

## Using the exhibit in a presentation

Use the slides for the narrative and the webpage for live what-ifs. Two moments work best: move the P(Shock) slider below 10% to show B overtaking C, and switch R from $50B to $10B to show A becoming preferred. Both make the point that the recommendation depends on probabilities and risk attitude the committee must own.
