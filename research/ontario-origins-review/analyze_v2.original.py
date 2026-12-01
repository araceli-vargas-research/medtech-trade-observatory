import re, zipfile, pandas as pd
d=pd.read_csv('ontario_imports_by_origin_inscope_raw.csv',dtype=str,keep_default_na=False)  # 'NA' = Namibia, not missing
d['value']=d.value.astype(float)
names={}
z=zipfile.ZipFile('/home/claude/cimt/raw/CIMT-CICM_Imp_2026.zip')
for l in z.open(next(n for n in z.namelist() if 'CtyDesc' in n)).read().decode('latin-1').splitlines():
    m=re.match(r'^(\S+)\s+\d+\s+\d{6}\s+\d{6}\s+(.+?)\s{2,}',l)
    if m: names[m.group(1)]=m.group(2)
d['country']=d.cty.map(names)
assert d.country.notna().all()
# Use class from HS heading wording only (not from actual end use). Reviewer to confirm.
MIXED={'382219':'laboratory/diagnostic reagents, not necessarily patient care','902000':'breathing appliances and gas masks, includes protective/industrial',
 '901910':'massage/mechano-therapy and psychological-testing apparatus','902219':'X-ray apparatus for other than medical uses','902229':'alpha/beta/gamma apparatus for other uses',
 '902230':'X-ray tubes, medical and industrial','902290':'X-ray/radiation parts, medical and industrial','902300':'demonstration models (instructional)','902730':'spectrometers, lab and industrial'}
d['use_class']=d.hs6.map(lambda h:'mixed or nonmedical-use heading' if h in MIXED else 'medical-use heading')
d25=d[d.year=='2025'].copy()
assert d25.hs6.nunique()==35 and round(d25.value.sum())==9611291551
print('2025 total',d25.value.sum(),'categories',d25.hs6.nunique(),'countries',d25.cty.nunique())
ca=d25[d25.cty=='CA'].value.sum(); print('Canadian-origin',ca,round(ca/d25.value.sum()*100,2))
for cls,g in d25.groupby('use_class'):
    f=g[g.cty!='CA']; us=f[f.cty=='US'].value.sum()
    print(cls,'cats',g.hs6.nunique(),'total',round(g.value.sum()/1e9,3),'foreign-origin',round(f.value.sum()/1e9,3),'US share of foreign',round(us/f.value.sum()*100,1))
def stats(g):
    f=g[g.cty!='CA']; c=f.groupby('country').value.sum().sort_values(ascending=False); t=c.sum(); s=c/t; us=c.get('United States of America',0); non=c.drop('United States of America',errors='ignore')
    return pd.Series({'total_cad':g.value.sum(),'canadian_origin_cad':g[g.cty=='CA'].value.sum(),'foreign_origin_cad':t,'us_cad':us,'us_share_of_foreign':us/t,
     'top_origin':c.index[0],'top_origin_share':s.iloc[0],'top3_share':s.iloc[:3].sum(),'origin_hhi':(s*100).pow(2).sum(),'n_origins_ge1pct':int((s>=.01).sum()),
     'largest_non_us':non.index[0],'largest_non_us_share':non.iloc[0]/t})
r=d25.groupby('hs6').apply(stats).join(d25.groupby('hs6').use_class.first()).sort_values('us_cad',ascending=False)
r['use_note']=r.index.map(MIXED).fillna('')
r.round(4).to_csv('ontario_2025_origin_concentration_by_hs6_v2.csv')
pd.set_option('display.width',250)
print(r.head(6)[['us_cad','us_share_of_foreign','largest_non_us','largest_non_us_share','use_class']].round(3).to_string())
t=stats(d25); print(t.round(4).to_dict())
tm=stats(d25[d25.use_class=='medical-use heading']); print('medical-only',tm.round(4).to_dict())
