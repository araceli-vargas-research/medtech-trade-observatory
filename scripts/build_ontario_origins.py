"""Reproduce 2025 Ontario origin concentration, preserving Namibia code NA.
Run from any directory. Optional: --source-zip /path/CIMT-CICM_Imp_2025.zip
No network, pandas, absolute machine paths or assumptions of clinical end use.
"""
from pathlib import Path
from collections import defaultdict
from decimal import Decimal
import argparse,csv,json,hashlib,zipfile,io

def build(root,archive=None):
 data=root/'dist/data';labels=json.loads((data/'ontario-origin-labels.json').read_text());raw=list(csv.DictReader((data/'ontario-origins-2025.csv').open()));origins={};by=defaultdict(dict);seen=set()
 for r in raw:
  assert set(['hs6','cty','country','value'])<=r.keys()
  h,c=r['hs6'],r['cty'];assert h in labels and len(c)==2 and r['country'];assert (h,c) not in seen;seen.add((h,c))
  v=Decimal(r['value']);assert v>=0 and v==v.to_integral_value();by[h][c]=int(v)
  assert c not in origins or origins[c]==r['country'];origins[c]=r['country']
 assert len(by)==35 and origins['NA']=='Namibia';assert sum(sum(v.values()) for v in by.values())==9611291551
 if archive:
  check=defaultdict(int)
  with zipfile.ZipFile(archive) as z:
   n=next(n for n in z.namelist() if '/ODPFN014_' in n)
   for r in csv.reader(io.TextIOWrapper(z.open(n),encoding='cp1252')):
    if len(r)>=8 and r[3]=='ON' and r[0].startswith('2025') and r[1][:6] in by:check[(r[1][:6],r[2])]+=int(r[5])
  assert dict(check)=={(h,c):v for h,values in by.items() for c,v in values.items()},'Raw archive country values do not match'
 records=[];allforeign=defaultdict(int)
 for h,vals in by.items():
  f={c:v for c,v in vals.items() if c!='CA' and v>0};t=sum(f.values());assert t>0
  ordered=sorted(f,key=lambda c:(-f[c],c));non=[c for c in ordered if c!='US'];shares={c:v/t for c,v in f.items()}
  for c,v in f.items():allforeign[c]+=v
  records.append(dict(hs6=h,**labels[h],total_cad=sum(vals.values()),canadian_origin_cad=vals.get('CA',0),foreign_cad=t,us_cad=vals.get('US',0),us_share=vals.get('US',0)/t,top_origin=origins[ordered[0]],top_origin_share=shares[ordered[0]],top3_share=sum(shares[c] for c in ordered[:3]),hhi=sum((s*100)**2 for s in shares.values()),n_origins_ge1pct=sum(s>=.01 for s in shares.values()),non_us_1=origins[non[0]],non_us_1_share=shares[non[0]]))
 records.sort(key=lambda r:(-r['us_cad'],r['hs6']));total=sum(r['total_cad'] for r in records);foreign=sum(allforeign.values())
 out=dict(year=2025,retrieved='2026-11-26',verified='2026-12-01',total_cad=total,canadian_origin_cad=total-foreign,foreign_cad=foreign,origins=[dict(code=c,country=origins[c],cad=v,share=v/foreign) for c,v in sorted(allforeign.items(),key=lambda x:(-x[1],x[0]))],records=records,source_sha256=hashlib.sha256((data/'ontario-origins-2025.csv').read_bytes()).hexdigest(),denominator='Foreign-origin customs value excludes Canadian-origin import lines; not domestic market supply.')
 (data/'ontario-origins.json').write_text(json.dumps(out,indent=2)+'\n');(data/'ontario-origins.js').write_text('window.ONTARIO_ORIGINS = '+json.dumps(out)+';\n')
 columns=['hs6','name','group','total_cad','canadian_origin_cad','foreign_cad','us_cad','us_share','top_origin','top_origin_share','top3_share','hhi','n_origins_ge1pct','non_us_1','non_us_1_share']
 with (data/'ontario-origins-concentration-verified.csv').open('w',newline='') as f:
  w=csv.DictWriter(f,fieldnames=columns);w.writeheader();w.writerows(records)
 return out
if __name__=='__main__':
 parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--source-zip',type=Path);args=parser.parse_args();out=build(Path(__file__).resolve().parents[1],args.source_zip);print('Rebuilt:',len(out['records']),'groups;',out['total_cad'],'CAD;',len(out['origins']),'foreign origins')
