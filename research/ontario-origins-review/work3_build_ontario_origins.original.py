"""Build dist/data/ontario-origins.js from dist/data/ontario-origins-2025.csv
(Ontario imports by country of origin, 2025, selected HS-6 categories; Statistics Canada CIMT).
Canadian-origin lines (country code CA, returned Canadian goods) are reported separately and
excluded from origin shares. 'NA' is Namibia: read the CSV with keep_default_na=False.
Usage: python3 -I scripts/build_ontario_origins.py
"""
import json, pandas as pd
from pathlib import Path
root = Path(__file__).resolve().parents[1]
g = pd.read_csv(root/'dist/data/ontario-origins-2025.csv', dtype=str, keep_default_na=False); g['value'] = g.value.astype(float)
NAMES = {'382219':'Diagnostic and laboratory reagents','901811':'Electro-cardiographs','901812':'Ultrasonic scanning apparatus','901813':'Magnetic resonance imaging apparatus',
'901814':'Scintigraphic apparatus','901819':'Other electro-diagnostic apparatus','901820':'Ultraviolet or infrared apparatus','901831':'Syringes, with or without needles',
'901832':'Tubular metal needles and suture needles','901839':'Catheters, cannulae and similar instruments','901841':'Dental drill engines','901849':'Other dental instruments',
'901850':'Other ophthalmic instruments','901890':'Other medical, surgical, dental or veterinary instruments','901910':'Massage and mechano-therapy apparatus',
'901920':'Ozone, oxygen or aerosol therapy; artificial respiration apparatus','902000':'Other breathing appliances and gas masks','902110':'Orthopaedic or fracture appliances',
'902121':'Artificial teeth','902129':'Other dental fittings','902131':'Artificial joints','902139':'Other artificial body parts','902140':'Hearing aids',
'902150':'Pacemakers','902190':'Other appliances worn, carried or implanted','902212':'Computed tomography apparatus','902213':'Other X-ray apparatus, dental',
'902214':'Other X-ray apparatus, medical, surgical or veterinary','902219':'X-ray apparatus, other uses','902221':'Alpha, beta or gamma apparatus, medical',
'902229':'Alpha, beta or gamma apparatus, other uses','902230':'X-ray tubes','902290':'X-ray and radiation apparatus parts','902300':'Demonstration instruments (instructional)',
'902730':'Spectrometers and spectrophotometers (optical)'}
MIXED = {'382219','902000','901910','902219','902229','902230','902290','902300','902730'}
recs = []
for h, s in g.groupby('hs6'):
    f = s[s.cty != 'CA'].sort_values('value', ascending=False); t = f.value.sum(); c = s[s.cty == 'CA'].value.sum()
    us = f[f.cty == 'US'].value.sum(); non = f[f.cty != 'US']
    recs.append({'hs6': h, 'name': NAMES[h], 'group': 'mixed' if h in MIXED else 'medical',
      'total_cad': round(s.value.sum()), 'canadian_origin_cad': round(c), 'foreign_cad': round(t), 'us_cad': round(us), 'us_share': us/t,
      'top3_share': f.value.iloc[:3].sum()/t, 'hhi': float(((f.value/t*100)**2).sum()),
      'non_us_1': non.country.iloc[0], 'non_us_1_share': non.value.iloc[0]/t})
recs.sort(key=lambda r: -r['us_cad'])
f = g[g.cty != 'CA'].groupby('country').value.sum().sort_values(ascending=False); T = f.sum()
out = {'year': 2025, 'retrieved': '2026-11-26', 'total_cad': round(g.value.sum()), 'canadian_origin_cad': round(g[g.cty=='CA'].value.sum()),
       'foreign_cad': round(T), 'origins': [{'country': k, 'cad': round(v), 'share': v/T} for k, v in f.head(8).items()], 'records': recs}
(root/'dist/data/ontario-origins.js').write_text('window.ONTARIO_ORIGINS = ' + json.dumps(out) + ';\n')
print(len(recs), out['total_cad'], out['canadian_origin_cad'], [(o['country'], round(o['share']*100, 1)) for o in out['origins']])
