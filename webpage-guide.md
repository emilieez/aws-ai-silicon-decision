# AWS AI Silicon Decision: Webpage Guide

This guide explains the exhibit section by section: what each interaction does and how every displayed number is derived.

**Data disclaimer.** All model figures (policy cash flows, scenario probabilities, NPVs, Monte Carlo results, risk tolerances, decision-quality scores) are synthetic teaching values from the team workbook. They are not Amazon forecasts or Amazon internal data. Facts in the opening section and the history timeline are public and linked on the page.

## Section map

| Page section | Interaction |
|---|---|
| Opening | optional starting-point pick (saved in your browser) |
| 01 How we got here | — |
| 02 Decision frame | Examples of what AWS controls vs what is uncertain · working assumptions |
| 03 The choice | Policy cards with NPV-by-future bars; highlights the matrix row |
| 04 Engineering economics | Cash-flow chart (annual / cumulative toggle) · model assumptions, definitions and limitations |
| 05 Risk | Three tabs: Downturn odds · Risk appetite · Both together (winner map) |
| 06 Real options & information | Pilot-signal explorer (Bayes) |
| 07 Decision quality & readiness | Five-rules stepper · spider and score table (scores adjustable on demand) |
| 08 Trade-off synthesis | Priority picker |
| 09 Discussion questions (after the decision) | — |
| 10 Decision request | Committee simulator (three gates with inputs) · "Your starting point vs the result" |

## Reading aids for newcomers

- **Navigation** groups the ten sections into five tabs: Decision, Context, Analysis, Risk & options, Decide.
- **One disclaimer banner** at the top explains that model values are synthetic; individual figures carry a small SYNTHETIC tag instead of repeated sentences.
- **"New to this case? Read this first"** (in the opening) gives a one-paragraph primer on AWS, Nvidia and Amazon's own chips.
- **Glossary tooltips:** the first use of each technical term (GPUs, Trainium, CUDA, NPV, EBITDA, IRR, ROI, payback, hyperscalers, anchor customer, Monte Carlo, certainty equivalent, EVPI, Bayes' rule, TSMC and others) has a dotted underline; hover or tap it for a plain-English definition.
- **Consistent colors:** A is always orange, B purple and C blue, in tables, bars, the winner map and the cash-flow chart. A star marks the preferred policy in each live panel.
- **Takeaways** ("In short", "Reading the map") sit above the densest blocks.
- **Visual rule:** only interactive elements (policy cards, tabs, sliders, toggles, gates) have borders and hover states; static information is plain text, rows or a light tint. A "Run the decision ↓" button appears in the top bar once you scroll past the opening.
- **Optional detail is folded:** the five-rules walkthrough and the calculation notes open on click.

## Opening: the decision in November 2026

A simulated AWS investment committee decides how to split new AI-chip capital for 2027–2031 between Nvidia GPUs and Amazon's own chips. Public stakes: AWS Q3 2026 sales $45.98B (+39%), AWS operating income $17.77B, Amazon consolidated trailing free cash flow −$42.4B.

**Recommendation:** approve Policy C (adaptive dual-track) as direction and authorize a 90-day validation. Do not release the full $3.48B now.

**The brief.** One block under the opening gives the recommendation, why, the catch, and what the committee is asked to do today: approve Policy C as the direction, authorize the 90-day validation (owned by the CFO and AWS finance), and decide within one week. Its button and a floating "Run the decision ↓" button (shown mid-page) jump to the simulator.

**Starting point.** Visitors can optionally choose A, B or C before reading, as a reference point rather than a commitment; each button carries a one-line description of the policy. Picking gives immediate feedback: the box turns solid with a check on the chosen option, a one-line take on that policy appears (with links to its numbers and to the comparison), a "Starting point" chip appears in the top bar, and the policy is labelled "Starting point" on its card, in the payoff table and in the risk-appetite and downturn-odds charts. The choice is stored in the browser (localStorage, if available) and compared with the result of the simulator in section 10.

## 01. How we got here (history timeline)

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


## 02. Decision frame

Four boxes set out the frame: what we control (policy, timing, contract flexibility, stage gates), what we value (expected NPV first; EBITDA, ROI, IRR, payback, downside), what we don't control (demand, price competition, supplier terms, adoption, supply shocks), and non-negotiables (service quality, capacity, compliance, capital discipline). Below them, eight example items are listed in two groups: what AWS controls and what is uncertain.

**Working assumptions** (from the team's tasking): find the top three ways to expand AI compute within 12–18 months, judged on price, development time and scalability; vetting covered other hyperscalers' strategies, supply-chain constraints and the 3–5-year demand signal; no internal Amazon data (public data frames the decision, validation supplies unit economics); Amazon takes a high-investment, medium-risk posture relative to other hyperscalers, so the Risk section tests cautious and bold committees.

## 03. The choice: three policies, three futures

The three futures are defined first, then the policies. A note explains there is no "do nothing" option: AWS must place the next chip orders either way, A is closest to continuing as today, and AWS's exact current mix is not public.

- **A, GPU-led:** 20% custom throughout; prioritizes commercial accelerators (Nvidia, AMD). **B, Custom-first:** 70% throughout. **C, Adaptive:** 35% in 2027 with a pilot, then 70% after a positive signal or 10% after a negative one.
- **Futures:** Scale 32%, Mixed 38%, Shock 30% (Shock includes loss of an anchor customer, CUDA lock-in and TSMC disruption).

Clicking a card shows that policy's NPV in each future as bars, with a "How these NPVs are calculated" link that opens the calculation notes in the economics section, (★ marks the futures it wins; negative values are orange), its strengths and its decision rule, and outlines its row in the payoff matrix. Cards don't change any calculation.

## 04. Engineering economics

The value chain shows how value is computed: revenue → EBITDA → free cash flow → NPV at 10%. A note explains why custom chips need volume (fixed design cost per generation; Rainier ≈ 500,000 chips).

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

The live panels compute from the workbook's unrounded NPVs (A 11.544 / 5.924 / −0.534; B 15.339 / 4.945 / −3.723; C 14.612 / 5.002 / −1.697), so every live number matches the tables and the deck: expected NPV 5.785 / 5.671 / 6.067, B-vs-C crossover 9.8%, EVPI $0.93B.

B wins in Scale; A wins in Mixed and Shock; C wins on expected NPV. C leads A by $0.28B and B by $0.40B, which is modest against about $6B of value.

### Financial scorecard (synthetic, five years)

| Metric | A | B | C |
|---|---|---|---|
| Initial capital | $3.14B | $3.71B | $3.48B |
| Total 5-year capital | $6.30B | $6.70B | $6.73B |
| Revenue | $54.49B | $54.20B | $54.45B |
| EBITDA (margin) | $17.96B (33.0%) | $19.05B (35.1%) | $19.47B (35.8%) |
| Expected NPV | $5.79B | $5.67B | $6.07B |
| Five-year cash ROI | 143.1% | 138.7% | 144.7% |
| IRR (expected cash flows) | 61.2% | 49.1% | 53.9% |
| Expected payback | 1.7 yrs | 2.1 yrs | 2.0 yrs |

Cash ROI is undiscounted five-year net cash profit divided by total five-year capex. IRR is computed on the probability-weighted cash-flow stream. A high IRR can sit beside a lower NPV because investment size and timing differ. EBITDA is not cash flow, and the modeled portfolio is a ring-fenced AWS-like AI business, not Amazon's AWS segment.


### Cash-flow timing

Expected annual free cash flow ($B, synthetic), read from the team's chart (about ±$0.05B); the 2026 values equal each policy's initial capital:

| Policy | 2026 | 2027 | 2028 | 2029 | 2030 | 2031 | Sum |
|---|---|---|---|---|---|---|---|
| A | −3.14 | 1.90 | 1.88 | 2.18 | 2.62 | 3.57 | 9.01 |
| B | −3.71 | 1.23 | 2.12 | 2.51 | 3.05 | 4.09 | 9.29 |
| C | −3.48 | 1.37 | 2.01 | 2.59 | 3.11 | 4.15 | 9.75 |

The cumulative view shows payback of about 1.7 / 2.1 / 2.0 years, matching the scorecard. A small investment and early recovery lift A's IRR; larger later cash flows lift C's NPV.

### Model assumptions, definitions and limitations

A collapsible panel lists the policy levers (custom-chip targets; platform investment $0.15B / $0.90B / $0.55B; 2027 non-recurring engineering $0.15B / $1.10B / $0.65B; pilot expense $0.08B for C), the other assumptions (10% discount rate, 24% cash tax, 35% residual recovery), metric definitions and the model's limitations.

## 05. Risk, risk attitude and sensitivity

### Monte Carlo (12,000 paired synthetic trials)

| Measure | A | B | C |
|---|---|---|---|
| P(NPV < 0) | 19.4% | 29.5% | 25.2% |
| 10th percentile NPV | −$1.58B | −$4.91B | −$2.78B |
| Average of the worst 10% | −$3.15B | −$6.54B | −$4.42B |
| 90th percentile NPV | +$13.35B | +$17.10B | +$16.51B |

Trials share macro shocks and differ in policy response. They use made-up distributions and are not empirical AWS loss estimates. C buys expected value but keeps material downside; A is safest in the tail; B has the widest spread.


### Risk appetite

With exponential utility \(U(x) = -e^{-x/R}\), the certainty equivalent of each policy is

\[
CE = -R \ln \sum_i p_i\, e^{-\text{NPV}_i / R}
\]

using the 3 × 3 matrix and probabilities 0.32 / 0.38 / 0.30. Smaller R means more risk aversion; as R grows, CE approaches expected NPV.


| R | A | B | C | Preferred |
|---|---|---|---|---|
| $10B | 4.66 | 3.06 | 4.15 | A |
| $50B | 5.56 | 5.11 | 5.65 | C |

**Order.** The three panels sit behind tabs; Downturn odds comes first because Risk appetite uses its value.

**B vs C at your risk appetite.** The risk-appetite panel shows where B overtakes C *for the chosen R* (about 6.6% at $50B, 8.1% at $100B, 1.1% at $10B, where A leads anyway). The 9.8% in the downturn panel is the risk-neutral crossover; a more cautious committee needs lower downturn odds before B wins.

**Plain-language framing.** The page calls the certainty equivalent a "risk-adjusted value" and explains R as roughly the loss the committee can absorb ($10B cautious, $50B bold).

**Flip points.** The risk-appetite panel uses the chance of Shock set in the downturn-odds panel. Orange markers show every R in $5–100B where the preferred policy changes: at 30%, A gives way to C at about **$33B**; at 5%, A→C at $20B and C→B at $31B.

**Risk cost** = expected NPV − CE, drawn as a hatched segment after each bar. At R = $50B: C 6.07 − 5.65 ≈ $0.41B, A 5.78 − 5.56 ≈ $0.23B.

### Downturn odds

The slider sets s = P(Shock) from 0% to 68%, holding P(Scale) at 32% and P(Mixed) = 0.68 − s:

\[
E[\text{NPV}](s) = 0.32\,\text{NPV}_{\text{Scale}} + (0.68 - s)\,\text{NPV}_{\text{Mixed}} + s\,\text{NPV}_{\text{Shock}}
\]

Markers show our estimate (30%) and the B↔C crossover (≈ 9.8%). Moving this slider also updates the risk-appetite panel, the winner map and gate 1 of the simulator.

**Crossover.** With the rounded table values, B and C tie where

\[
0.32(15.34 - 14.61) + (0.68 - s)(4.95 - 5.00) + s(-3.72 + 1.70) = 0
\quad\Rightarrow\quad
s = \frac{0.32(0.73) + 0.68(-0.05)}{-0.05 + 2.02} = \frac{0.1996}{1.97} \approx 10.1\%
\]

The unrounded workbook values used on the page give 9.8%. Below the crossover B has the higher expected NPV; above it C does. A never overtakes C on this slider: C − A = 0.357 − 0.25s, which stays positive from 0.36 at s = 0 to 0.19 at s = 68%.

At s = 5%: A 7.40, B 7.84, C 7.74 (B leads). At s = 30%: A 5.78, B 5.67, C 6.07.


### Both together: winner map

A grid of P(Shock) (0–60%, rows) by risk tolerance R ($5B–$100B plus risk-neutral ∞, columns). Each cell shows the policy with the highest certainty equivalent using probabilities 0.32 / (0.68 − s) / s. The ringed cell is the nearest cell to the current risk-appetite and downturn-odds settings; clicking a cell (or using the arrow keys and Enter) moves both sliders there. Pattern: A wins for cautious committees, B only when Shock is very unlikely and the committee is bold, C across the middle.

## 06. Real options and value of information

**Pilot-signal explorer.** The pilot reads positive with P(positive | Scale) = 0.90, P(positive | Mixed) = 0.45, P(positive | Shock) = 0.10, so

\[
P(\text{positive}) = 0.32(0.90) + 0.38(0.45) + 0.30(0.10) = 0.489, \quad P(\text{negative}) = 0.511
\]

Bayes' rule updates the committee's beliefs: P(future | signal) = P(signal | future) × P(future) ÷ P(signal).

| Pilot | Scale | Mixed | Shock | C's custom target |
|---|---|---|---|---|
| Before pilot | 32.0% | 38.0% | 30.0% | 35% |
| Positive | 58.9% | 35.0% | 6.1% | 70% |
| Negative | 6.3% | 40.9% | 52.8% | 10% |

This shows why C expands after a positive pilot and cuts back after a negative one. The pilot itself is worth less than the $0.93B ceiling because it is imperfect and costs $0.08B; the model includes its effect in C's value but does not break out its exact worth. Compared with B, C gives up $0.73B in Scale to reduce the Shock loss by $2.02B.

**Expected value of perfect information (EVPI).** If the future were known before choosing, AWS would pick B in Scale, A in Mixed and A in Shock:

\[
0.32(15.34) + 0.38(5.92) + 0.30(-0.53) = 4.909 + 2.250 - 0.159 = 7.00
\]

\[
\text{EVPI} = 7.00 - 6.07 = \$0.93\text{B}
\]

EVPI is a ceiling on the gross value of perfect information, not a pilot budget and not the value of the imperfect pilot. Information is worth buying only if it can change the action: matched unit economics, workload eligibility, contract exposure and switching cost.


## 07. Decision quality

**Five rules stepper.** Steps through probability (32/38/30), order (best +$15.34B, worst −$3.72B), equivalence (needs the committee's risk preference, illustrated with the risk appetite's R), substitution (each policy's CE at the current R) and choice (the highest CE). Steps 4 and 5 update when the risk-appetite panel changes.

**Readiness spider ("Where we're not ready yet").** Six sliders, preset to the team's illustrative self-assessment: frame 85, alternatives 80, information 55, values 70, reasoning 75, commitment 55. The lowest score is flagged as the weakest link, which caps overall decision quality. Each slider shows what the element checks and a one-line reason for the team's score:

| Element | Score | Why |
|---|---|---|
| Appropriate frame | 85 | Scope, horizon and controls are explicit, but the baseline against Amazon's current committed capital is unvalidated. |
| Creative, doable alternatives | 80 | Three distinct, feasible policies including an adaptive one; variants like an AMD second source were not modeled. |
| Meaningful, reliable information | 55 | Public facts are solid, but costs, contracts, workload eligibility and probabilities are synthetic. |
| Clear values and trade-offs | 70 | NPV leads and the trade-offs are named, but the committee's risk tolerance has not been measured. |
| Logically correct reasoning | 75 | One consistent model across futures, simulation and utility, but only C can adapt and probabilities are uncalibrated. |
| Commitment to action | 55 | A 90-day plan and one-week ask exist, but owners, thresholds and funding are not yet agreed. |

A "What the 90 days fixes" list names the gate that addresses each weakest element (for example, information → gates 1–2 replace synthetic figures with real data). "Reset to team scores" restores the defaults.

## 08. Trade-off synthesis

The priority picker:

| Priority | Favored | Values (A / B / C) |
|---|---|---|
| Highest expected NPV | C | $5.79B / $5.67B / $6.07B |
| Smallest Shock loss | A | −$0.53B / −$3.72B / −$1.70B |
| Lowest chance of loss | A | 19.4% / 29.5% / 25.2% |
| Largest upside | B | +$11.54B / +$15.34B / +$14.61B |
| Fastest payback | A | 1.7 / 2.1 / 2.0 years |
| Highest EBITDA | C | $17.96B / $19.05B / $19.47B |

## 09. Case questions

The case's five discussion questions, each answered on the page with a short claim and supporting evidence:

1. **Microsoft comparison.** *Same logic:* both pay to keep a switch option (Policy C). *Differences:* Microsoft hedges AI models (OpenAI plus in-house models, and the Maia chip unveiled in Nov 2023); AWS hedges hardware (Nvidia plus Trainium), has designed chips since 2015 and runs them at Rainier scale.
2. **Captive customer.** *Volume* spreads each generation's fixed cost (most of Alexa moved to Inferentia; Rainier runs about 500,000 Trainium2 chips). *Learning:* real workloads mature the Neuron software. The case contrasts Google's TPU (captive demand) with Project Loon (none). *Risk:* one anchor customer is part of the Shock future.
3. **Meta signal.** Amazon can direct its own teams; Meta chose AWS silicon while owning an alternative (MTIA), so it is an independent test of price-performance and software.
4. **"Half the cost" vs CUDA.** Not enough: porting costs engineering time and risk. It also takes Neuron support for standard PyTorch and JAX, migration help and credits, guaranteed capacity, and reference customers.
5. **When to cut Nvidia.** Once Trainium sustains, for two or more generations, verified savings of 30%+ per workload after porting, service-level performance, growing paid outside use and secure supply. Then shift workload by workload and never go to zero (Policy C, not B).

**Fact-check:** the case says Meta adopted Trainium and Inferentia. April 2026 reporting describes a deal for Graviton chips (AWS's general-purpose CPU). The Q3 answer holds either way.

## 10. Decision request: committee simulator

The committee is asked to approve Policy C as a direction, not a $3.48B check. Visitors play the committee through three sequential gates:

Each gate shows an owner and due day: gate 1 CFO + AWS finance (day 30), gate 2 AWS finance + Annapurna Labs (day 60), gate 3 the investment committee (day 90). The committee is asked to decide within one week of the briefing.

1. **Gate 1, validate the inputs (days 0–30).** Set the validated chance of a Shock (0–60%) and the committee's risk tolerance R ($5B–$100B). These sliders are linked to Risk the risk-appetite and downturn-odds panels, so moving one moves the other. A readout shows the leading policy and all three certainty equivalents. "Sign off inputs" snapshots the values.
2. **Gate 2, test the economics (days 30–60).** Set the verified saving per workload after porting (threshold 30%) and tick three maturity checks: service levels met, paid outside adoption growing, supply secured without a new single point of failure. Custom-chip economics are "Verified" only if all four pass. This is a pass/fail test: the NPVs already assume the model's savings, and the gate checks that real workloads deliver them. If gate 1 favors A, a note explains that the test can't change the decision. "Sign off economics" unlocks gate 3.
3. **Gate 3, release decision (days 60–90).** Computed from the signed-off values:

| Leading policy at gate 1 | Gate 2 economics | Decision | Capital released |
|---|---|---|---|
| A | either | Fund A · GPU-led (custom stays at 20%) | $3.14B |
| B or C | verified | Release that policy | B $3.71B · C $3.48B |
| B or C | not verified | Hold the custom expansion · fund A, re-test next generation | $3.14B |

Amounts are each policy's synthetic initial capital, released in stages. "What would flip it" finds the nearest chance of Shock and risk tolerance at which the leading policy changes, by bisection (for example, at 30% and $50B: a chance of Shock below about 6.6% would favor B; a risk tolerance below about $33B would favor A). Editing an input after sign-off marks the gate "Changed · sign off again". "Start over" resets the gates.

**Your starting point vs the result** compares the visitor's optional starting point with the result of the gates, the expected-NPV winner at their P(Shock), and the winner for their chosen priority. If the committee chose differently, it explains what would flip the decision.

The thresholds are the team's proposed criteria (the same maturity triggers as case question 5), not Amazon policy.

## Using the exhibit in a presentation

Use the deck for the narrative and the webpage for live what-ifs. Good moments: switch the risk-appetite panel from Bold to Cautious and watch A take over; drag the downturn-odds panel below the 10% marker and watch B overtake C; click "Negative" in the pilot explorer to show Shock jumping to 53%; and run the committee simulator with a 20% verified saving to show the custom expansion being held. The winner map (winner map) is a good Q&A visual for "what would change your answer?"
