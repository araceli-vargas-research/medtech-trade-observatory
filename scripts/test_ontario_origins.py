"""Verify source-data identities and every provided v2 concentration measure."""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
import csv,json,math
root=Path(__file__).resolve().parents[1];data=root/'dist/data';d=json.loads((data/'ontario-origins.json').read_text());claim={r['hs6']:r for r in csv.DictReader((data/'ontario_2025_origin_concentration_by_hs6_v2.csv').open())};raw=list(csv.DictReader((data/'ontario-origins-2025.csv').open()));metrics=json.loads((data/'ontario-origins-metrics-verified.json').read_text());by=defaultdict(dict)
for r in raw:
 assert r['cty'] not in by[r['hs6']];by[r['hs6']][r['cty']]=int(Decimal(r['value']))
assert len(raw)==1501 and len(d['records'])==35 and len(claim)==35;assert sum(v.get('NA',0) for v in by.values())==963
mapping={'foreign_cad':'foreign_origin_cad','us_share':'us_share_of_foreign','hhi':'origin_hhi','non_us_1':'largest_non_us','non_us_1_share':'largest_non_us_share'}
for r in d['records']:
 h=r['hs6'];v=by[h];assert sum(v.values())==r['total_cad'];assert r['foreign_cad']+r['canadian_origin_cad']==r['total_cad'];assert r['us_cad']==v.get('US',0);assert math.isclose(r['us_share'],r['us_cad']/r['foreign_cad']);assert 0<=r['us_share']<=r['top3_share']<=1;assert 0<r['hhi']<=10000
 for field in ['total_cad','canadian_origin_cad','foreign_cad','us_cad','us_share','top_origin','top_origin_share','top3_share','hhi','n_origins_ge1pct','non_us_1','non_us_1_share']:
  key=mapping.get(field,field);a=r[field];b=claim[h][key]
  if isinstance(a,(int,float)):assert abs(a-float(b))<=.000051,(h,key,a,b);assert math.isclose(a,metrics[h][key],rel_tol=1e-12,abs_tol=1e-9)
  else:assert a==b or (a=='United States' and b=='United States of America')
assert d['total_cad']==9611291551 and d['canadian_origin_cad']==65102884 and d['foreign_cad']==9546188667
assert sum(r['us_cad'] for r in d['records'])==4152448352
assert sum(r['cad'] for r in d['origins'])==d['foreign_cad'];assert math.isclose(sum(r['share'] for r in d['origins']),1)
assert sum(r['group']=='medical' for r in d['records'])==26;assert sum(r['group']=='mixed' for r in d['records'])==9
check=json.loads((data/'ontario-origins-verification.json').read_text());assert not check['country_value_mismatches'] and not check['concentration_mismatches']
print('Passed: 1,501 country cells; all v2 concentration metrics; totals and denominators; Namibia; 35-category grouping; independent-check record.')
