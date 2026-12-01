from pathlib import Path
import csv,json,hashlib,shutil,re
root=Path(__file__).resolve().parents[1];src=root
rows=list(csv.DictReader((src/'dist/data/ontario_medtech_cimt_hs6_2023-01_2026-09.csv').open()));annual=list(csv.DictReader((src/'dist/data/ontario-sourcing-2025.csv').open()));selected=sorted(annual,key=lambda r:int(r['units_us'])/int(r['units_world']),reverse=True)[:5]
months=[f'{y}-{m:02}' for y in range(2023,2026) for m in range(1,13)];cats=[]
for r in selected:
 code=r['hs6'];m=[x for x in rows if x['flow']=='Imports (province of clearance)' and x['province']=='Ontario' and x['partner']=='United States' and x['hs6']==code];by={x['month']:float(x['value_cad']) for x in m};assert len(by)==45
 total=sum(by[k] for k in months if k.startswith('2025'));assert total==int(r['value_us_cad'])
 yt25=sum(by[f'2025-{i:02}'] for i in range(1,10));yt26=sum(by[f'2026-{i:02}'] for i in range(1,10));assert yt25>0
 yearlymean={y:sum(by[f'{y}-{i:02}'] for i in range(1,13))/12 for y in range(2023,2026)}
 factors=[by[k]/yearlymean[int(k[:4])] for k in months];assert abs(sum(factors)/36-1)<1e-12
 cats.append(dict(hs6=code,product=r['product'],unitsWorld2025=int(r['units_world']),unitsUS2025=int(r['units_us']),worldValue2025=int(r['value_world_cad']),usValue2025=int(r['value_us_cad']),usYtd2025=yt25,usYtd2026=yt26,normalizedMonthlyFactors=factors,canadianCounterTariffMatch=False,matchedAdditionalRate=0))
# Independent audit of downloaded current official list: parse tariff-item cells, not loose string matching.
from html.parser import HTMLParser
class ListParser(HTMLParser):
 def __init__(self):super().__init__();self.incell=False;self.text='';self.codes=[]
 def handle_starttag(self,t,a):
  if t in ['td','th']:self.incell=True;self.text=''
 def handle_data(self,d):
  if self.incell:self.text+=d
 def handle_endtag(self,t):
  if t in ['td','th'] and self.incell:
   self.codes+=re.findall(r'\b\d{4}\.\d{2}\.\d{2}\b',self.text);self.incell=False
source=root/'research/ontario-monte-carlo/canada-counter-tariffs.html';parser=ListParser();parser.feed(source.read_text());assert len(parser.codes)>100
matches={r['hs6']:[c for c in parser.codes if c.replace('.','').startswith(r['hs6'])] for r in selected};assert not any(matches.values()),matches
inputs=dict(prepared='2026-12-01',dataRetrieved='2026-11-26',dataCutoff='2026-09',horizon='2027 annual scenario',direction='United States origin, imports cleared through Ontario',currency='CAD',selection='Five largest U.S.-origin unit shares among 11 groups with published counts, 2025',months=months,categories=cats,sourceHashes={n:hashlib.sha256((src/'dist/data'/n).read_bytes()).hexdigest() for n in ['ontario-sourcing-2025.csv','ontario_medtech_cimt_hs6_2023-01_2026-09.csv']},policyCheck=dict(checked='2026-12-01',codesExamined=len(parser.codes),matchingItems=matches,listUrl='https://www.canada.ca/en/department-finance/programs/international-trade-finance-policy/canadas-response-us-tariffs/complete-list-us-products-subject-to-counter-tariffs.html',snapshotSha256=hashlib.sha256(source.read_bytes()).hexdigest(),scope='No match in this counter-tariff list; not a determination of all duties or entry eligibility.'),defaultAssumptions=dict(trials=10000,seed=20261201,baseline='2026-pattern',rate=.1,passThrough=.9,valueSpread=.1,switchMode=.1,switchMax=.3,coverage=1,bootstrap=True))
for ext in ['json','js']:
 p=root/'dist/data'/('ontario-mc-inputs.'+ext);p.write_text(('window.ONTARIO_MC_INPUTS = ' if ext=='js' else '')+json.dumps(inputs,indent=2)+(';' if ext=='js' else '')+'\n')
print('Prepared five groups, matched official tariff items:',matches,'list cells examined:',len(parser.codes))
