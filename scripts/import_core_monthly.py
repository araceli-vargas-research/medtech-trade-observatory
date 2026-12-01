"""Build monthly Canada-origin series for the two main-analysis categories from
the November 24, 2026 DataWeb pilot export (HTS-10, monthly, Jan 2023-Sep 2026).
Usage: python scripts/import_core_monthly.py path/to/pilot.xlsx
Absent product-months (missing from both the value and quantity sheets) are
counted as zero trade and flagged as imputed zeros. Months after the
September 2026 cutoff are never filled.
"""
import csv, json, sys, shutil
from pathlib import Path
import pandas as pd

LAST = (2026, 9)
root = Path(__file__).resolve().parents[1]
out = root / 'dist' / 'data'
src = Path(sys.argv[1])
x = pd.read_excel(src, sheet_name=None, dtype={'HTS Number': str})
v = x['Customs Value']; q = x['First Unit of Quantity']
v = v[v['Year'].notna() & v['HTS Number'].notna()].copy()
v['Customs Value'] = pd.to_numeric(v['Customs Value'])
assert v['Customs Value'].sum() == 2526920807, 'value total does not match the download total row'
for d in (v, q):
    d['Year'] = d['Year'].astype(int); d['Month'] = d['Month'].astype(int)
m = v.merge(q, on=['HTS Number', 'Year', 'Month'], how='outer', indicator=True)
assert (m['_merge'] == 'both').all(), 'value and quantity sheets disagree'
assert (q['Suppressed'] == 0).all(), 'suppression flags present: review before publishing'
group = lambda h: 'diagnostics' if h.startswith('382219') else 'surgical'
months = [(y, mo) for y in range(2023, 2027) for mo in range(1, 13) if (y, mo) <= LAST]
rows = []
for g in ('diagnostics', 'surgical'):
    codes = sorted(h for h in v['HTS Number'].unique() if group(h) == g)
    for y, mo in months:
        cell = v[(v.Year == y) & (v.Month == mo) & v['HTS Number'].isin(codes)]
        rows.append({'month': f'{y}-{mo:02d}', 'group': g, 'value': int(cell['Customs Value'].sum()),
                     'lines_reported': len(cell), 'lines_imputed_zero': len(codes) - len(cell)})
with (out / 'core-monthly.csv').open('w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
payload = {'retrieved': '2026-11-24', 'last_observed_month': '2026-09', 'records': rows}
(out / 'core-monthly.js').write_text('window.CORE_MONTHLY = ' + json.dumps(payload) + ';\n')
dest = out / 'dataweb-core-monthly-2026-11-24.xlsx'
if src.resolve() != dest.resolve():  # rebuilding from the bundled workbook: nothing to copy
    shutil.copyfile(src, dest)
print('wrote', len(rows), 'rows')
