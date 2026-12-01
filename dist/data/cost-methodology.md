# Medical trade cost scenarios

Prepared 2026-12-01. Direction: Canadian-origin products entering the United States. Currency: nominal USD. Scenario horizon: January–December 2027, the next complete calendar year after preparation. Local review only.

## What is modelled

Only the two main-analysis categories are included: 38221900 diagnostic/laboratory reagents and 90189060 electrosurgical instruments, parts and accessories. Other dashboard categories remain outside this calculation. No Ontario procurement restriction or Canadian counter-tariff is applied. Canadian consumer costs cannot be inferred by applying a U.S. import tariff to Ontario imports.

The output is incremental importer acquisition-cost pressure relative to a no-additional-tariff counterfactual with the same assumed trade basket. It is not total healthcare spending, collected duties, a patient invoice, a shortage forecast, lost GDP or a causal estimate of observed changes. Nonmedical uses within the codes remain included. Switching only reduces the modelled Canadian basket; replacement procurement, qualification, transport and switching costs are unknown and excluded, so a lower output need not imply lower total costs.

## Data and freshness

- Existing USITC DataWeb imports-for-consumption customs values: retrieved November 11, 2026, annual 2025 and January–September 2025/2026. Input rows are reproduced in cost-inputs.json; SHA-256 identifies imports.json. Original country data are unchanged.
- Main-category totals were reconciled against core-monthly.csv (monthly extract retrieved November 24); all three periods for both categories match exactly. Monthly missing lines are imputed zero in the original monthly dataset, as documented on the dashboard. There is no new imputation in this model.
- Availability checked December 1: detailed September release November 4; detailed October scheduled December 8. Advance aggregate October indicators cannot replace product-level observations. DataWeb generally updates about three business days after Census.
- A direct Census API refresh was attempted, but returned an HTML Missing Key response. No new trade download or revision check was completed. Retrieval dates have not been relabelled as December 1. No observed post-expansion trade or duty data are loaded.

## Baselines and formula

For each category c, A is observed full-year 2025 value, Y25/Y26 are observed January–September values. The user chooses:

1. 2025 observed annual reference: B = A.
2. 2026 pattern continued (default): B = A × Y26/Y25. This assumes every 2025 month scales by the matched 2026 year-to-date ratio, retaining 2025 seasonality. It is an annual reference for 2027, not observed full-year 2026 or an extrapolation of a causal tariff effect. The 2025 electrosurgical spike makes that category especially baseline-sensitive; comparing both reference settings is essential. Jan–Sep ratios are not compounded annually; another year's growth is not silently added.

Covered continuation value V = B × (1 + g) × (1 − s) × e.
Additional importer cost C = V × t × p.
Onward cost portion H = C × h.

Here g is an assumed nominal demand/value change (default 0%, range −50% to +50%), s the fraction switched out of the Canadian basket (default 0%), e the share subject to the additional duty after entry-specific treatment (default 100%), t the verified additional statutory rate (50%), p assumed border-cost pass-through, and h assumed share passed to subsequent buyers (default 50%). e/s/h range 0–100%. Defaults for entry coverage, switching and onward share are illustrative, not estimates. Importer cost and onward portion must not be added together.

The simplified linear incidence approximation uses pre-tariff customs value, not retail spending. It does not model endogenous export prices, demand elasticity, correlations, exchange rates, inflation, markups, domestic substitution, general-equilibrium effects, policy expiry or tariff stacking. The 50% persists for all twelve scenario months, not for all of 2026. Other existing duties are excluded; entry eligibility should be checked with CBP.

## Evidence and scenario selection

| Source | Evidence reviewed | Role and limitation |
| --- | --- | --- |
| [New York Fed, October 6, 2026](https://libertystreeteconomics.newyorkfed.org/2026/10/how-fast-do-tariffs-pass-through-into-consumer-prices/) | Reports about 90% border pass-through using observations through February 2026. | Informs the middle sensitivity setting; broad U.S. goods evidence, not an estimate for these Canadian medtech codes or hospital prices. |
| [USITC, March 15, 2023](https://www.usitc.gov/press_room/news_release/2023/er0315_63679.htm) | Studies Section 232/301 tariffs across affected industries during 2018–2021; finds importers bore nearly all tariff cost. | Context for a full-pass-through stress case; different policy episode and product scope. |
| [Kang, Meng, Russ and Waters, National Tax Journal, February 27, 2026](https://www.journals.uchicago.edu/doi/abs/10.1086/739621) | Public abstract reports 55.8% border pass-through for narrowly defined medical goods and discusses February–July 2025 duties. | Medical-specific lead, not used as a coefficient: full methods were not accessible, and the abstract does not establish comparability to our incidence parameter. NBER PDF request returned 403. No paywall bypass attempted. |
| [CBP, October 29, 2026](https://content.govdelivery.com/accounts/USDHSCBP/bulletins/430e931) | Additional 50% rate, October 30 coverage revision, entry instructions and exceptions. | Statutory input; not a measured effective duty rate or proof all entries pay full duty. |
| [Census release schedule](https://www.census.gov/foreign-trade/schedule.html), [USITC update timing](https://www.usitc.gov/faq/question/when_are_data_updated_each_month.htm) | Current release availability and update lag checked December 1. | Confirms observation cutoff, not revised values. |

Source summaries checked December 1, 2026. Links identify originals. Separate registry: cost-sources.json.

Settings: lower 50%, research-informed benchmark 90%, full 100% border pass-through. The 50% lower setting is an illustrative sensitivity assumption, not a lower confidence bound. The 90% setting is a transferable research benchmark, not a medical-specific estimate. No probability distribution, median, confidence interval or Monte Carlo likelihood is asserted. Deterministic scenarios were chosen because category-specific incidence and onward-price evidence do not support calibrated probabilities.

## Consumer interpretation

The experiment shows how a trade cost could reach buyers. Hospitals and laboratories may absorb some costs, renegotiate or find alternatives; those responses are not observed here. The user-selected onward share illustrates a potential transmission channel, not a measured hospital rate. No conversion into insurance premiums, taxes, waiting times or out-of-pocket charges is supported. A $100 customs-value example is not a $100 retail device or medical procedure.

## Reproduce and update

Run `node scripts/test_cost_model.cjs` from work 2 to check baseline reconciliation, boundary cases, scenario ordering, exports and trade direction. Browser inputs calculate locally using cost-model.js; Download scenarios exports six category/scenario rows with all assumptions. Default results are also in data/cost-scenarios-default.csv. The archived builder `scripts/build_cost_inputs.py` regenerates inputs from the existing imports.json and validates monthly totals; it never fetches new observations.

Before updating: obtain a revised official DataWeb export, verify country/code/period/value definitions, recheck policy and exceptions, regenerate inputs and default CSV, update actual retrieval metadata, rerun checks. Retain missing-data flags. Do not treat a trade-value/quantity ratio as a product price without composition and unit checks. A future Monte Carlo extension needs justified distributions and dependence assumptions plus sensitivity analysis.
