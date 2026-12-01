# U.S. continued-Canadian-purchasing Monte Carlo

Revised December 1, 2026. This replaces the earlier active Ontario hypothetical cost-shock model and the two-category U.S. deterministic presentation. Archived models remain reproducible but are not the dashboard's current analysis.

## Question and direction

If U.S. buyers continue purchasing Canadian products in the displayed tariff categories, how much additional importer cost follows from a 50% additional U.S. tariff with 90% border pass-through?

Direction: Canadian-origin goods entering the United States. Currency: nominal USD. Annual scenario: 2027. No Ontario import tariff is assumed, and no Canadian suppliers or purchases are eliminated in this calculation. Continued purchasing is represented by applying no switching reduction to the reference basket. Comparable item quantities are unavailable for the full basket, so the model does not claim to hold measured physical quantities constant.

## Observed reference values

The existing USITC DataWeb export was retrieved November 11, 2026: imports for consumption, customs value, HTS8, Canada origin. Observations cover full-year 2025 and January–September 2025/2026. No new trade download was performed in this revision.

| U.S. code | Category | Study tier | 2025 Canada value, USD | Fixed additional cost at 50% × 90%, USD |
| --- | --- | --- | ---: | ---: |
| 38221900 | Diagnostic and laboratory reagents | Main | 436,339,877 | 196,352,944.65 |
| 90189060 | Electrosurgical instruments, parts and accessories | Main | 465,990,353 | 209,695,658.85 |
| 90230000 | Demonstration apparatus and models | Broader sensitivity | 96,961,637 | 43,632,736.65 |
| 90273080 | Nonelectrical optical spectrometers | Broader sensitivity | 3,759,493 | 1,691,771.85 |
| 38229000 | Certified reference materials | Excluded from main headline | 21,171,632 | 9,527,234.40 |
| All five | Descriptive basket, not the study main headline | Mixed tiers | 1,024,222,992 | 460,900,346.40 |
| Two main only | Optional model scope | Main | 902,330,230 | 406,048,603.50 |

Some categories include nonmedical goods. The all-five result is not the study's two-category headline or a clinically pure medtech total. Values and tier distinctions remain separate in the output.

Users choose the observed 2025 basket (default) or an annual reference A_c × Y26_c / Y25_c, where A is annual 2025 value and Y are matched January–September values. The second option extrapolates a nominal value pattern, not measured full-year 2026, physical demand or a causal tariff effect. No additional year's decline is compounded. Other reference values are calculated for all five codes from the same dataset.

## Fixed-basket calculation

For category c, reference value B_c, assumed share paying the additional duty E, tariff t=0.50 and pass-through p=0.90:

    Fixed additional importer cost = B_c × E × 0.50 × 0.90.

At full coverage, that is an extra US$45 for each US$100 of pre-tariff customs value. It is not a 45% increase in the final retail price, duty-inclusive landed spending, a hospital procedure bill or patient charge. Other duties, transport, distribution margins and indirect effects are excluded. The tariff is assumed to persist for the whole 2027 scenario year; it is not back-applied to all of 2026.

## What the Monte Carlo does

The tariff, pass-through and switching remain fixed at 50%, 90% and zero, respectively. It draws only a common nominal basket-value factor D from a triangular distribution with minimum 1−w, mode 1 and maximum 1+w. The default illustrative spread is w=0.10; users may set 0–50%. The distribution is an assumption, not an estimated demand process. It combines unknown price, quantity and product-mix variation rather than identifying those components.

For draw b:

    C_c(b) = B_c × D(b) × E × 0.50 × 0.90.
    Total(b) = sum of C_c(b) over the selected scope.

One factor is applied to every category, imposing perfectly shared proportional basket-value variation. This transparent dependence assumption is not a fitted covariance model. There are 10,000 draws with Mulberry32 seed 20261201. Percentiles use linear interpolation at (N−1)q. Total percentiles are taken over joint totals. Because this is a common positive factor, category percentiles align proportionally; no independent-demand uncertainty is claimed.

At w=0, every draw equals the exact fixed-basket result. At E=0, every draw has zero additional cost. The default all-five median is US$460,928,895.68, with 5th/95th percentiles US$429,115,713.66 and US$492,448,203.96. These are conditional simulated value-sensitivity results, not confidence intervals or calibrated forecasts. The exact fixed-basket increment remains US$460,900,346.40; the simulated median differs slightly due to finite draws.

## Policy and research sources

- [CBP guidance, October 29, 2026](https://content.govdelivery.com/accounts/USDHSCBP/bulletins/430e931): additional 50% Section 338 duty, revised coverage effective October 30, entry exceptions and implementation. The covered-share slider is assumed, not a measured effective duty rate. The selected five codes are documented in the existing tariff-policy metadata.
- [Proclamation and annexes](https://www.govinfo.gov/content/pkg/FR-2026-10-30/pdf/2026-22292.pdf): official policy scope. Main versus broader study tiers do not determine whether an entry is covered.
- [New York Fed, Amiti, Heise and Weinstein, October 6, 2026](https://libertystreeteconomics.newyorkfed.org/2026/10/how-fast-do-tariffs-pass-through-into-consumer-prices/): approximately 90% pass-through at the U.S. import border, based on broad goods evidence through February 2026. It is a fixed benchmark, not an estimate for these individual Canadian medical categories or patient prices. Applying it linearly to a 50% additional duty is a modelling approximation.
- [USITC DataWeb](https://dataweb.usitc.gov/trade/search/Import/HTS): stored source values. The inputs file records the imports.json digest; actual extraction date remains November 11.

Sources reconsulted December 1; recorded data retrieval dates have not been changed. Machine-readable source register: us-mc-sources.json.

## Ontario context, separately

The numerical Ontario Monte Carlo has been retired. Ontario's supplier restrictions are a procurement-policy issue, not an application of the U.S. tariff to Canadian buyers. Excluding an ineligible supplier can require a different supplier, product specification or delivery plan; higher acquisition costs can pressure public budgets. Actual prices, supplier eligibility, clinical equivalence, exemptions and delivery performance are required to estimate those outcomes. The observed import-origin data do not establish that purchases disappear or that alternatives are necessarily lower quality.

The five highlighted Ontario groups had no matches in the published Canadian counter-tariff list reviewed. [Finance Canada's relief finder](https://www.canada.ca/en/department-finance/programs/international-trade-finance-policy/canadas-tariff-responses/tariff-relief-canadian-importing-goods-us/tariff-relief-finder.html) and the [United States Surtax Remission Order (2025)](https://laws-lois.justice.gc.ca/eng/Regulations/SOR-2025-122/FullText.html) document conditional healthcare remission. The law reviewed was current to November 12 and last amended November 9, 2026. These sources do not verify a blanket future pledge by the Prime Minister or guarantee relief for every entry. No such pledge is attributed on the dashboard.

## Files and reproduction

- data/us-mc-inputs.json and JS wrapper: five source categories, tiers, dates, original digest and defaults.
- us-mc-model.js: same calculation code used by browser and Node tests.
- us-mc-ui.js: controls, chart and downloads.
- data/us-mc-default-results.json and us-mc-default-summary.csv: saved default results.
- scripts/build_us_mc_inputs.py: rebuilds inputs from imports.json and tariff-policy.json; does not fetch observations.
- scripts/test_us_mc.cjs: checks every source baseline, exact all-five/main totals, 45% arithmetic, zero-variation/coverage cases, seeded repeatability, aggregation, validation and exports.

Run python3 scripts/build_us_mc_inputs.py, then node scripts/test_us_mc.cjs --write-default. Browser exports include all selected category costs, full draws and reproducible settings. Original Ontario and deterministic U.S. code/data are historical archives only; see analysis-status.json for their retirement status.
