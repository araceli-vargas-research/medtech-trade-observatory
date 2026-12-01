# RETIRED: Ontario hypothetical cost model

Retired December 1, 2026. The dashboard no longer presents this model. Ontario procurement is now discussed qualitatively; the active numerical analysis is U.S. continued purchasing with 90% pass-through. See cost-methodology.md. The notes below preserve the earlier experiment for reproducibility and must not be treated as the current dashboard method.

# Ontario: five-group Monte Carlo stress test

Prepared December 1, 2026. Local dashboard analysis. Horizon: a hypothetical annual 2027 scenario. Currency: nominal CAD. Trade direction: U.S.-origin imports cleared through Ontario customs. This is separate from the dashboard's Canada-to-U.S. Section 338 analysis.

## Findings and policy status

The five groups are syringes (901831), nuclear medicine apparatus (901814), medical X-ray apparatus (902214), MRI apparatus (901813), and dental X-ray apparatus (902213). They have the highest U.S.-origin shares of reported 2025 unit counts among the 11 selected groups with counts. This selection is not the five highest import values, five largest hospital purchases, or a validated ranking of clinical vulnerability. All five are included in the model.

The Finance Canada counter-tariff list and linked United States Surtax Order (2026) were checked December 1. No tariff-item matches were identified under these HS6 groups. The downloaded list was parsed for dotted eight-digit tariff items and matched by six-digit prefix; the saved input file records the matching result and snapshot digest. The order was independently checked for 9018 and 9022 headings; neither was present in the reviewed text. This is a scoped check of this additional counter-tariff measure, not a declaration that all customs duties, taxes, future measures or entry-specific treatments are zero.

The default is therefore explicitly an **illustrative 10% cost shock**, not a Canadian tariff forecast. Alternatives of 25% and 50% are stress settings only. A 0% setting represents no matched additional shock and returns zero. The U.S. 50% tariff on Canadian exports is never assigned to these Ontario imports. Product origin also does not establish supplier eligibility under Buy Ontario. No legal instrument is inferred from the chosen slider settings.

## Sources and what each supports

1. [Statistics Canada CIMT bulk data](https://www150.statcan.gc.ca/n1/pub/71-607-x/2021004/zip) underpin the existing Ontario extract, retrieved November 26, 2026. Data are imports by province of clearance and country of origin, not procurement. Existing `ontario_medtech_cimt_hs6_2023-01_2026-09.csv` provides 45 months per selected group from January 2023 to September 2026. Original monthly source ZIP URLs are retained in that file. `ontario-sourcing-2025.csv` provides annual values and counts. Neither file was newly downloaded in this update; hashes identify exact versions used.
2. [Finance Canada's published counter-tariff list](https://www.canada.ca/en/department-finance/programs/international-trade-finance-policy/canadas-response-us-tariffs/complete-list-us-products-subject-to-counter-tariffs.html), downloaded December 1, is the product-coverage check. The list is at tariff-item level, not a hospital purchasing list.
3. [CBSA Customs Notice 26-23](https://www.cbsa-asfc.gc.ca/publications/cn-ad/cn26-23-eng.html), downloaded December 1, supplies the administration context for Canada's counter-tariff measure; entry treatment and remission require separate checks. Successful direct download followed timeouts from the web-reader tool.
4. [United States Surtax Order (2026), PC 2026-0785](https://orders-in-council.canada.ca/attachment.php?attach=48943&lang=en), reviewed December 1, is the linked legal instrument. Nothing in this model assumes a new tariff has been announced on these groups.
5. [New York Fed, Amiti, Heise and Weinstein, October 6, 2026](https://libertystreeteconomics.newyorkfed.org/2026/10/how-fast-do-tariffs-pass-through-into-consumer-prices/) reports about 90% border pass-through for U.S. imports using observations through February 2026. We transfer 90% as a fixed illustration for Ontario. The research does not estimate Ontario hospital incidence or patient charges, and does not validate applying this coefficient to every type of non-tariff cost shock.

All external checks dated December 1, 2026. Machine-readable registry: `ontario-mc-sources.json`. Government webpage snapshots are saved under `research/ontario-monte-carlo/` for the coverage audit. Research content is linked rather than copied in full.

## Observed inputs and annual reference

For category c, A_c is observed 2025 annual U.S.-origin import value; Y25_c and Y26_c are January–September values in each year. The reference is either:

- 2025 reference B_c = A_c; or
- 2026-pattern reference B_c = A_c × Y26_c / Y25_c (default).

This annual reference is used in the 2027 experiment. It is not measured full-year 2026 or a full forecast for 2027. The matched-year ratio is not compounded for another year. Changes may reflect product mix, quantities, prices and timing; none is interpreted as a causal tariff effect or a measured quantity-demand change. Unit counts are not assumed clinically comparable between codes. Average import unit values, particularly for MRI, are not complete-system purchase prices.

## Monte Carlo specification

10,000 trials, fixed seed 20261201, Mulberry32 generator (32-bit integer arithmetic). The same settings and inputs reproduce the same draws. Percentiles use linear interpolation at index (N−1)×p.

1. For each of the five categories, take its 36 monthly U.S.-origin import values for 2023–2025. Divide each month by that category's mean monthly value in its own calendar year. Each year's normalized factors have mean 1. This removes annual levels; it does not isolate pure economic shocks or remove within-year seasonality.
2. In each trial, independently choose four start indices uniformly from 0–35. Each selects a circular three-month block (start, start+1, start+2 modulo 36). The same four indices apply to all five categories. Average the 12 selected normalized factors within each category to obtain R_c. This retains paired monthly co-movement and short blocks of serial variation. Circular wrapping and mixing months are explicit simplifying choices. Turn bootstrap off to set R_c=1 for sensitivity checking.
3. Draw a **shared** triangular annual trade-value factor D with bounds [1−w, 1+w] and mode 1. Default w=0.10. This extra variation is an illustrative stress overlay; it is not estimated from the data and may overlap with historical monthly variation. Set w=0 to remove it.
4. Draw a **shared** triangular switching fraction S with minimum 0, mode 0.10 and maximum 0.30 by default. Switching assumptions are not estimated supplier substitution probabilities. Controls change mode/maximum; mode must not exceed maximum. UI adjusts the other endpoint to keep the distribution valid. If both are zero, switching is fixed at zero. A triangular (0,1,1) is skewed toward full switching, not fixed 100% switching.
5. Fixed inputs: exposed share E=1, illustrative cost shock T=0.10, transferred border pass-through P=0.90. UI permits sensitivity changes. P is never randomly sampled from an invented Fed confidence interval.
6. Compute each category's incremental importer-cost pressure C_c = B_c × R_c × D × (1−S) × E × T × P. Add categories within each trial to get total C. Compute the total's percentiles from those joint totals; do not sum category percentiles.

The shared factor/switching shocks impose common stress across groups. Bootstrap blocks use their joint historical paths. This dependence structure is a modelling assumption, not a fitted structural covariance or a model of supplier networks. Fixed pass-through and shock rates do not represent the universe of uncertainty.

## Reading the output

The median and 5th–95th percentiles describe the **chosen simulation distribution**. The interval contains the middle 90% of model draws, not a 90% confidence interval or a calibrated prediction of actual costs. No chance of a tariff announcement or hospital price increase is estimated. All results are conditional on the assumed shock; the default is not observed policy.

No probability distribution is claimed for observed trade itself. Historical resampling is a sensitivity device; annual normalization, a short history and capital-equipment lumpiness limit extrapolation. Results should be compared under both references and with/without bootstrap and extra variation. 2026 YTD changes cannot establish the cause of those changes.

Costs refer to retained U.S.-origin import values, not total Ontario imports or domestic supply. The model does not reduce total Ontario consumption when it removes U.S. sourcing, nor estimate replacement acquisition costs. A smaller retained basket can produce a smaller modelled increment without lowering total procurement spending. Coverage and pass-through are simplified linear coefficients.

Canadian-made supply, imports cleared elsewhere, stockpiles, clinical substitutability, contract terms, currency changes, inflation, indirect manufacturing inputs, markups, taxes, ordinary duties, actual entry remissions, alternative supplier prices and capacity are not modelled. No causal shortage, waiting-time, taxpayer, insurer or patient-payment result is supported.

## Files and reproduction

- `dist/data/ontario-mc-inputs.json`: observed baseline values, 36 normalized factors per group, source hashes, coverage-check result, dates and defaults. JS wrapper supports file-based preview.
- `dist/ontario-mc-model.js`: pure shared calculation code used by the browser and Node checks.
- `dist/ontario-mc-ui.js`: controls, charts and downloads.
- `dist/data/ontario-mc-default-summary.csv` and `ontario-mc-default-settings.json`: reproducible default outputs.
- Browser summary export: five category rows plus the joint total, selected inputs and percentile costs.
- Browser draws export: all 10,000 trials, common factors, block starts, category costs and joint totals. Settings export includes seed, inputs' hashes, coverage check, selected assumptions and total statistics. The draw CSV must be interpreted with its settings/input exports.

From `work 2`: run `python3 scripts/build_ontario_mc_inputs.py`, then `node scripts/test_ontario_mc.cjs --write-default`. The builder uses saved data and the archived official list; it does not fetch new observations. Tests cover five-group selection, exact source reconciliation, normalized means, repeatability, zero-cost limits, formula scaling, joint aggregation, invalid inputs and exports. Review policy again before making any legal-rate claims or changing an input's verification status.

This Ontario Monte Carlo supersedes the earlier decision to avoid Monte Carlo for the separate U.S. cost section only in the sense that a **clearly hypothetical simulation** is now available for Ontario. The original U.S. section remains deterministic; its methods still apply to it.
