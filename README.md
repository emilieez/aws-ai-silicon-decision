# AWS AI Silicon Decision

An interactive exhibit for the CSCI E-188 case study on AWS's custom AI silicon. It presents a simulated AWS investment committee in November 2026 deciding how to allocate AI-accelerator capital for 2027–2031 between Nvidia GPUs and Amazon's own chips.

**Recommendation:** approve Policy C (adaptive dual-track) as the direction, plus a 90-day validation. Do not release the full $3.48B now.

## View locally

Open `index.html` in a browser, or serve this folder with a local static web server (for example `python3 -m http.server`).

## Contents

- `index.html`: decision context, history, decision frame, policies and futures, economics, risk labs, real option and pilot signal, decision quality, trade-offs, case questions, committee simulator, sources
- `styles.css`: responsive styling
- `script.js`: your-pick hook, frame chips, policy cards, risk-tolerance and P(Shock) labs, winner map, pilot-signal (Bayes) explorer, five-rules stepper, decision-quality spider, priority picker, committee simulator (three gates with inputs), your-call verdict
- `webpage-guide.md` (source) and `guide.html` (formatted page linked from the footer): section-by-section explanation and every calculation

## Data

All model figures (policy cash flows, scenario probabilities, NPVs, Monte Carlo results, utilities) are **synthetic teaching values** from the team's workbook and briefing deck. They are not Amazon forecasts or Amazon internal data. Historical and financial facts in the timeline and opening section are public and linked on the page.
