"""Build the Ontario import-sourcing table for the dashboard from the audited
Statistics Canada CIMT detail file. Usage: python scripts/build_ontario_sourcing.py
Only HS-6 products where every 2025 import row (world partner) carries a count
are included. Shares are U.S.-origin shares of imports cleared through Ontario."""
import json, csv
from pathlib import Path
import pandas as pd
root = Path(__file__).resolve().parents[1]; data = root / 'dist' / 'data'
d = pd.read_csv(data / 'ontario_medtech_cimt_detail_2023-01_2026-09.csv', dtype={'code': str, 'hs6': str})
imp = d[d.flow.str.startswith('Imports') & d.month.str.startswith('2025')]
labels = {'901831': 'Syringes, with or without needles', '901814': 'Scintigraphic (nuclear medicine) apparatus',
          '902214': 'Medical X-ray apparatus', '901813': 'Magnetic resonance imaging apparatus',
          '902213': 'Dental X-ray apparatus', '902230': 'X-ray tubes', '902730': 'Spectrometers and spectrophotometers',
          '901812': 'Ultrasonic scanning apparatus', '902212': 'Computed tomography apparatus',
          '902150': 'Pacemakers', '902140': 'Hearing aids', '901811': 'Electro-cardiographs'}
rows = []
for h6, g in imp.groupby('hs6'):
    w = g[g.partner.str.startswith('World')]; u = g[g.partner == 'United States']
    if w.quantity.isna().any() or len(w) == 0: continue
    rows.append({'hs6': h6, 'product': labels.get(h6, w.description.iloc[0]), 'units_world': int(w.quantity.sum()),
                 'units_us': int(u.quantity.sum()), 'value_world_cad': int(w.value_cad.sum()), 'value_us_cad': int(u.value_cad.sum())})
t = pd.DataFrame(rows)
t['us_share_units'] = (t.units_us / t.units_world).round(3); t['us_share_value'] = (t.value_us_cad / t.value_world_cad).round(3)
t = t.sort_values('us_share_units', ascending=False)
t.to_csv(data / 'ontario-sourcing-2025.csv', index=False)
allv = d[d.flow.str.startswith('Imports') & d.month.str.startswith('2025')]
tot = {'imports_world_cad': int(allv[allv.partner.str.startswith('World')].value_cad.sum()),
       'imports_us_cad': int(allv[allv.partner == 'United States'].value_cad.sum())}
(data / 'ontario-sourcing.js').write_text('window.ONTARIO_SOURCING = ' + json.dumps({'year': 2025, 'retrieved': '2026-11-26', 'totals': tot, 'records': t.to_dict('records')}) + ';\n')
print(t.to_string(index=False)); print(tot)
