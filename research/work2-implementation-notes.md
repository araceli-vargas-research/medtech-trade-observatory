# Medtech Trade Observatory

A buildless, public-facing dashboard on Canadian medical technology and diagnostics exports exposed to the additional 50% U.S. Section 338 duty (effective October 30, 2026), covering five US import categories in three scope tiers. No accounts, API keys, dependencies, analytics, or backend required. Includes 1,015 observations from the original USITC DataWeb export (retrieved November 11, 2026), a monthly HTS-10 extract for the two main categories (retrieved November 24, 2026), and Statistics Canada CIMT data for Ontario (retrieved November 26, 2026).

## Cloudflare Pages through GitHub

1. Unzip this package and upload its contents to a GitHub repository, preserving the `dist` directory.
2. In Cloudflare Pages, connect that repository and select your production branch.
3. Framework preset: **None**. Build command: **`exit 0`**. Build output directory: **`dist`**. Leave root directory blank if these files are at the repository root.
4. Deploy. Cloudflare supplies a public URL. Attach your domain in the project's Custom domains settings if desired.

Official instructions: https://developers.cloudflare.com/pages/framework-guides/deploy-anything/

For a direct upload, upload the contents of `dist` (the directory containing `index.html`), rather than this entire source package. For GitHub Pages, use the included workflow and select GitHub Actions as the Pages deployment source in repository settings.

## Local preview

Open `dist/index.html` in a browser. Data is bundled as JavaScript, so file-based previews work without a server. Alternatively, run `python3 -m http.server 8000 --directory dist` and open http://localhost:8000.

## Data and interpretation

Source: https://dataweb.usitc.gov/trade/search/Import/HTS

Imports for consumption, customs value in actual USD, HTS8; all countries, programs, provision codes and districts. Five codes: 38221900, 38229000, 90189060, 90230000, 90273080. Annual 2025 and January–September 2025/2026. Incomplete annual 2026 zeros are excluded, not interpreted as actual zero imports.

Country share = country value / total value within code and period. CR3 sums the three largest shares. Country HHI sums squared percentage shares across all countries. Positive-value countries are ranked. The country table excludes zero values; the complete CSV/JSON preserves them. Search filters the table only; selected-category export downloads all positive-value countries in the selected code and period.

Country concentration is not firm concentration, substitutability, or imports' share of US consumption. Categories may include nonmedical products. This dashboard does not establish tariff liability, identify affected companies, or demonstrate causation. No tariff rates or unverified company lists are presented.

## Files

- `dist/`: deployable site, styles, script, downloadable CSV/JSON and original Excel source.
- `scripts/import_data.py`: standard-library extraction and reconciliation script.
- `.github/workflows/pages.yml`: optional GitHub Pages deployment.

To reproduce the bundled data: `python3 scripts/import_data.py dist/data/original-dataweb-export.xlsx` (use a separate source path if replacing the included workbook). The script checks all three grand totals and duplicate keys. For a new release, update reporting-period metadata, expected totals, script mappings, and all dates in the UI before publishing. Do not simply replace the workbook with an unrelated export. The snapshot does not auto-update.

Before publishing, review the figures and scope. Source data remain attributable to USITC/Census; the presentation is independent and does not imply agency endorsement.


## Version 2: Section 338
(Version 2 note, superseded: the duty calculator described here was removed in Version 4.) Adds the verified 50% additional rate, October 30 coverage date, CBP/proclamation sources, a policy timeline, OECD context, and an explicitly modeled historical-basket duty calculator and concentration/exposure scatterplot. All five selected codes appear on CBP’s revised list. Trade data end September; no post-expansion duties are claimed. Coverage defaults to 100% as a scenario assumption, not entry-level verification. The statutory rate remains 50% when scenario sliders change.

You can now run `npm run dev` (requires Node.js and npm), then open http://localhost:8000. No npm install is needed.

## Canada charts (November 17 update)
Four new charts in the Canada section: 2024 domestic merchandise export destinations (Global Affairs Canada Figure 8, customs basis), imports from Canada by category, comparable Jan-Sep growth, and Canada shares of US imports. Values tables and data/canada-charts.csv included. The national chart is historical context, not a current observation; the three category charts use existing DataWeb records. A long historical export-dependence series is not loaded.


## Version 3: aligned with the study (November 26 update)
- Removed the historical-basket duty calculator, its sliders, table and HHI scatterplot (`tariffs.js` deleted). No duty or revenue figures are presented anywhere.
- Organized all five codes into the study's three tiers: main analysis (38221900, 90189060), broader sensitivity (90230000, 90273080), excluded from headline (38229000). Tier totals are never combined across tiers.
- "Newly covered" is claimed only for 38221900 and 90189060, whose October 30 addition was confirmed in Annex I, Part B. The other three are marked "Added October 30 (shown as new on CBP list)" because CBP's list prints them in bold; that is a CBP source, not Annex I itself, and 9031.49.90 is not bold on that list (previously covered).
- Added a pre-tariff exposure table by tier and the customs-value explanation with its qualification.
- Added a monthly trend chart (Jan 2023 to Sep 2026) for the two main-analysis categories, from the November 24 HTS-10 monthly extract (`dist/data/dataweb-core-monthly-2026-11-24.xlsx`). Rebuild with `python3 scripts/import_core_monthly.py <pilot.xlsx>` (needs pandas and openpyxl). Absent product-months are counted as zero and flagged; values only, no quantities.
- The November 11 and November 24 extracts agree exactly on Canada's 2025 and Jan to Sep 2026 values for both main-analysis codes.
- Monthly Canada share of US imports is not shown: that needs an all-country monthly pull.

## Version 4: Ontario import sourcing (November 26 update)
- New "Ontario sourcing" section: the U.S.-origin share of units imported through Ontario customs in 2025, for the selected medtech-related products where Statistics Canada publishes counts (11 HS-6 products). There's a bar chart, an exact-figures table, a downloadable CSV and the full audited Ontario dataset.
- Labelled "U.S.-origin share of imports", never "supply at risk" or "access lost".
- Policy box updated: Buy Ontario Procurement Directive (effective April 13, 2026), the U.S. business definition (U.S. headquarters or U.S. control, and fewer than 250 full-time employees in Canada), the only-viable-source exception, and existing vendor-of-record arrangements. It states that product origin is neither an upper nor a lower bound on affected procurement.
- A "What these figures do not show" list covers supplier identity, alternatives, province of clearance, exports versus production, 2026 changes not attributable to policy, and unexplained unit values.
- Rebuild the table with `python3 scripts/build_ontario_sourcing.py` (needs pandas).

## Version 4.1: data check and small-screen readability (November 26)
- Data check: the monthly series (HTS-10 extract, November 24) sum exactly to the annual and January to September figures (HTS-8 extract, November 11) for both main-analysis categories, for 2025, Jan to Sep 2025 and Jan to Sep 2026. The Ontario sourcing table matches the audited Ontario file for all 11 products, with 12 months present for each.
- All charts now draw at the width of their container, so chart text stays at 12px on phones instead of shrinking to about 6px or forcing a sideways scroll. On narrow screens, labels sit above their bars. Charts redraw when the window is resized.
- End-of-axis labels no longer get clipped.
- Fixed product order: categories now always appear in tier order (main, broader, excluded). Before, numeric-looking codes were sorted by the browser, which put reference materials second.

## Version 4.2
- Fixed SameFileError when rebuilding from the bundled workbook.
- Updated addition status for 9023.00.00, 9027.30.80 and 3822.90.00 (new on CBP list; Annex I Part B itself not read); 9031.49.90 is not bold on that list.
- Footer and README source statements updated.
- Not yet done: real-browser render test.


## December 1, 2026: conditional cost scenarios

The local dashboard now includes a 2027 cost sensitivity section for the two main categories only. It retains observed 2025 and Jan–Sep 2026 trade; no new trade download was completed. September is the latest scheduled detailed release as of preparation; the Census API returned Missing Key. This section supersedes earlier statements that no scenario cost figures appear: observed duty collections still do not appear.

Three deterministic border pass-through settings (50%, 90%, 100%) are conditional assumptions, not confidence bounds or Monte Carlo probabilities. Users can select a 2025 or 2026-pattern reference and vary trade value, switching, entry coverage and onward transmission. The additional rate stays at 50%; it applies only in the Canada-to-U.S. direction. No Canadian patient-cost projection is made.

See `dist/data/cost-methodology.md` for formulas, evidence, limitations and refresh instructions; `dist/data/cost-sources.json` records checked sources. `cost-inputs.json` contains the exact baseline values and original dataset hash. Default outputs are in `cost-scenarios-default.csv`; the browser exports current assumptions.

Run `python3 scripts/build_cost_inputs.py` to rebuild from existing source files, then `node scripts/test_cost_model.cjs --write-default` to verify and regenerate default outputs. Browser and Node checks use the same model code. Desktop/mobile checks at 1440, 768, 390 and 320px passed in Edge; Safari automation was not verified. This update is local only.


## December 1: Ontario five-group Monte Carlo

A separate Ontario cost analysis now includes all five groups with the highest 2025 U.S.-origin shares of imported unit counts among the selected count-reporting products: syringes, nuclear medicine imaging, medical X-ray, MRI and dental X-ray. The 10,000-draw simulation uses CAD values, 2025 or 2026-pattern reference values, shared monthly block resampling and explicit triangular stress assumptions. The New York Fed 90% U.S. border-cost pass-through is the default fixed transferred assumption; it is not an Ontario hospital estimate.

The official Canadian counter-tariff list checked December 1 has no matching selected tariff items. Consequently, the default 10% shock is prominently hypothetical, and a zero-shock view is available. No U.S. Section 338 tariff is applied to Ontario imports. Percentiles describe model draws, not calibrated forecasts or confidence intervals. The U.S. two-category sensitivity section remains separate.

See `dist/data/ontario-mc-methodology.md`, the source register and input JSON for distributions, scope and limitations. Downloads include summary, all draws and model settings. Reproduce with `python3 scripts/build_ontario_mc_inputs.py` and `node scripts/test_ontario_mc.cjs --write-default`. The builder uses saved source files and the archived Finance tariff list.

Calculation checks and Edge desktop/mobile checks (1440, 768, 390 and 320px) passed; controls, downloads and original U.S. cost rows were verified. Opened for local review in Safari, without claiming automated Safari verification. No deployment.


## December 1: verified all-origin sourcing from work 3 and v2 analysis

Merged the 35-group Ontario origin-value analysis into the CCC design, retaining consumer explanations and both cost analyses. Independent raw-ZIP aggregation matched all 1,501 category-origin cells and every numeric concentration measure in the supplied v2 CSV within its rounding. Namibia (NA) contributes C$963 and is preserved as a country code. The selected basket totals C$9,611,291,551; Canadian-origin imports C$65,102,884 are separated from foreign-origin denominators. These lines are not domestic supply. No reason for their importation is inferred.

The new section contains top-origin bars and an expandable searchable table with U.S. values/shares, largest non-U.S. origin, top-three origin share, HHI and origins above 1%. Medical/mixed filters follow editorial tariff-heading groups (26/9), not observed end use or clinical substitutability. The original 11-group unit chart and five-group Monte Carlo inputs are unchanged.

See `dist/data/ontario-origins-review.md` and `ontario-origins-verification.json` for the audit and qualifications. Portable standard-library builder: `python3 scripts/build_ontario_origins.py`; optional raw archive check: `--source-zip /path/to/CIMT-CICM_Imp_2025.zip`. Run `python3 scripts/test_ontario_origins.py`. The supplied analyze_v2.py and original work 3 builder are archived unchanged under research; original Downloads files are untouched.

Browser checks at 1440, 768, 390 and 320px passed in Edge: no page overflow or JavaScript errors; filters, full 35 rows, consumer cards and Monte Carlo rows checked. Opened in Safari for local review; automated Safari testing remains unverified. No publication or deployment.
