# Review of Ontario origin concentration v2 and work 3

Checked December 1, 2026. Destination for verified additions: local `work 2`. No deployment. Existing CCC design, consumer explanations, three-decimal U.S. country shares, five-group Ontario Monte Carlo and separate U.S. cost scenarios are retained.

## Inputs examined

- User-provided `ontario_2025_origin_concentration_by_hs6_v2.csv` (35 rows).
- User-provided `analyze_v2.py` (read, not executed).
- `work 3` source, README, Ontario origin CSV, generated JS and Python builder.
- Existing Ontario detail/HS6 extracts and November 26 audit package.
- Saved official `CIMT-CICM_Imp_2025.zip`, 86,840,318 bytes; SHA-256 `b4e36e0cfd5e8a3927cf76a7a16fc820dd599320757f134891c7494990f6f777`. Size and digest also match the earlier audit's source manifest. The archive was not newly downloaded for this review; it identifies the source vintage checked, not a current revision pull.

Official source: https://www150.statcan.gc.ca/n1/pub/71-607-x/2021004/zip/CIMT-CICM_Imp_2025.zip

## Independent reproduction

Read the archive's detailed HS10 import file ODPFN014 using CP1252, filtered to province ON, all 12 months of 2025, and the exact 35 HS6 groups represented in work 3. Summed integer CAD values by HS6 and origin code. These checks were independent of both supplied Python builders.

| Check | Result |
| --- | --- |
| Selected raw detail rows | 28,239 |
| Category–origin cells | 1,501 |
| Cell values compared with work 3 | All 1,501 match exactly |
| Missing/extra or zero-only origin keys | None |
| Product groups | 35 |
| Concentration CSV checks | All numeric measures match within its four-decimal rounding; country labels match after the United States naming alias |
| Total selected imports | C$9,611,291,551 |
| Canadian-origin import lines | C$65,102,884 |
| Foreign-origin value | C$9,546,188,667 |
| U.S.-origin value | C$4,152,448,352 |
| U.S. share of foreign-origin value | 43.4984945% |
| U.S. share of all recorded import value | 43.2038538% (rounded display 43.2%) |
| Namibia (`NA`) | C$963, included correctly |

See `ontario-origins-verification.json` for the machine-readable check and `ontario-origins-metrics-verified.json` for independently calculated per-category metrics. The separate source table has 155 positive-value foreign origins across the basket; this is not a supplier count.

## What was added

- A 2025 origin-value overview and top-eight-origin chart, with residual origins explicitly identified.
- Expandable, searchable 35-group table: all-origin value, U.S.-origin value, U.S. share of foreign-origin value, largest non-U.S. origin, top-three origin share, country-origin HHI, and number of origins with at least 1% share.
- Heading-based filters for 26 medical-use and nine mixed/nonmedical-use groups. Labels follow the supplied study grouping; they are editorial labels based on headings, not independently observed healthcare use or a clinical classification. Dental and veterinary goods remain possible in medical-use headings.
- Full-precision reproducible metrics CSV, raw country-by-category values, verification files and this review.

## Script review and corrections

`analyze_v2.py` correctly protects Namibia with `keep_default_na=False` and excludes CA from foreign-origin denominators. Its aggregate computations reproduce. It expects an unprovided monthly raw CSV and a `/home/claude/...2026.zip` metadata path, so it cannot be run unchanged on this Mac. It also labels groups by heading wording and explicitly leaves that classification to review. These labels must not be presented as actual medical purchases.

The work 3 builder expects one annual row per category/origin. That condition holds in this file. The replacement standard-library `scripts/build_ontario_origins.py` checks duplicate keys, integer values, country names, expected scope and total, preserves NA as text, and supports an optional independent source-ZIP comparison. It does not need pandas or a hard-coded country-metadata path. Labels are stored separately in `ontario-origin-labels.json` for review. Original user files remain unchanged and copies are archived under `research/ontario-origins-review/`.

The unsupported work 3 phrase “mostly returned goods” is not adopted. Canadian-origin import lines are kept separate without inferring the transaction's reason. They are not a measure of Canadian-made goods supplied directly to Ontario buyers.

The similarly named `ontario_2025_origin_share_matrix_top8.csv` in Downloads was not merged. Its shares use a different denominator (for example, 901890 U.S. share 39.0% of all imports versus 39.2% of foreign-origin imports). Mixing it with the v2 denominator would be misleading. Its underlying sourcing shares are not substituted into the unit-share chart or Monte Carlo.

## Calculations

For a category, let F be recorded positive-value origins excluding CA, with country value v_i and T=sum(v_i). Share s_i=v_i/T. U.S. foreign-origin share is v_US/T. Top-three share sums the three largest s_i. HHI=sum((100×s_i)^2). Number of origins ≥1% counts s_i≥0.01. Largest non-U.S. origin is selected from F excluding US. These metrics use countries of origin, not supplier identities.

All-origin import totals include CA. The five-group unit chart and Monte Carlo retain their original denominators and U.S.-origin value baselines. The new overview neither reselects the five groups by dollar exposure nor expands the hypothetical shock to all 35 groups. No additional tariff coverage is inferred from high concentration.

## Interpretation and source limitations

Ontario is the province of clearance, not necessarily consumption. The basket is selected medtech-related headings, not all healthcare goods; it excludes many supplies in other chapters. Country diversity does not establish clinically acceptable alternatives, capacity, delivery times, Buy Ontario supplier eligibility or actual shortage risk. No market-wide procurement, production, tariff-payment or patient-price conclusions are added.

Statistics Canada's [2025 CIMT reference guide](https://www150.statcan.gc.ca/n1/pub/13-605-x/2025001/article/00003-eng.htm), reviewed December 1, explains that HS describes product characteristics rather than actual end use. Confidential detailed commodity trade may be recoded to HS 9901. Matching the observed category totals cannot establish that all underlying medical trade is disclosed. No confidential values are imputed here.

## Reproduce

From work 2:

```sh
python3 scripts/build_ontario_origins.py
python3 scripts/build_ontario_origins.py --source-zip /path/to/CIMT-CICM_Imp_2025.zip
python3 scripts/test_ontario_origins.py
node scripts/test_ontario_mc.cjs
node scripts/test_cost_model.cjs
```

The first command rebuilds from saved annual country values. The optional ZIP command checks every origin cell against the original detailed official source before generating outputs. The tests compare all published v2 measures, original value totals, denomination identities, Namibia and largest-origin calculations. Generated origin JSON includes input SHA-256. No check fetches a newer source release. The dashboard uses the same generated metrics, not separately keyed summaries.
