# Ontario medtech trade, Statistics Canada CIMT, January 2023 to September 2026

Retrieved November 26, 2026 from Statistics Canada's official CIMT bulk files (catalogue 71-607-X2021004):
https://open.canada.ca/data/en/dataset/2909a648-5753-4924-878a-b069392d9cde

Each row carries the URL of the zip file it came from, for example
https://www150.statcan.gc.ca/n1/pub/71-607-x/2021004/zip/CIMT-CICM_Imp_2026.zip

## Files

- `ontario_medtech_cimt_detail_2023-01_2026-09.csv`: finest published level. Imports at HS-10, domestic exports at HS-8.
- `ontario_medtech_cimt_hs6_2023-01_2026-09.csv`: the same data summed to HS-6.

Do not add rows from the two files together. They are the same trade at two levels of detail.

## Scope

- Province: Ontario only.
- Flows: imports and domestic exports, in separate rows.
- Partners: United States, and World (all countries, including the United States), in separate rows. Do not add them together.
- Products: HS 3822.19 (diagnostic and laboratory reagents), all of HS 9018 to 9022 (medical, surgical, orthopedic, therapy and imaging equipment), 9023.00 (demonstration models) and 9027.30 (spectrometers). Selected at the HS-6 level. Nothing broader, such as HS Section XVIII, is used.
- Months: 2023-01 to 2026-09, the latest month in the bulk files.
- Value: Canadian dollars, current prices.

## Quantity: read this first

CIMT reports a physical quantity only where Canada's statistical unit for a code is a count ("Number"). For most medtech codes, no quantity is collected or published.

- Imports: about 10% of Ontario's medtech import value (2023 to September 2026, all countries) has a reported quantity. Covered codes include 9018.12/.13/.14/.31, 9021.40/.50, 9022.12/.13/.14/.30 and 9027.30.
- Domestic exports: about 2.5% of value has a reported quantity. Only spectrometers (9027.30) carry quantities.
- No quantity is published for diagnostic reagents (3822.19), other medical instruments (9018.90), orthopedic appliances and implants (most of 9021), or demonstration models (9023.00).

Where a quantity is not reported, `quantity` is blank and `quantity_unit` says "Not reported". No quantities were estimated or imputed.

In the HS-6 file, a quantity is shown only if every sub-code in that month carries the same unit. Otherwise it is blank.

## Definitions and caveats

- Imports are by province of clearance, the province where goods cleared customs, which may not be where they are used. Domestic exports are by province of origin. These definitions follow StatCan's table titles 12-10-0045 and 12-10-0046.
- Domestic exports exclude re-exports.
- StatCan notes that its import source data are in transition because of CBSA's CARM initiative. Check the CIMT notes before comparing import levels across 2024 to 2026.
- HS-10 and HS-8 codes can change during the year. Codes were not concorded across changes. Use the HS-6 file for consistent time series.
- Validation: for every month, the sum of the detailed rows for HS chapters 38 and 90 (Ontario, all partners) equals StatCan's own HS-2 totals in the same files exactly.
