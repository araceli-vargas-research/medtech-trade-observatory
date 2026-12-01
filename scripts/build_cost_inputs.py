from pathlib import Path
import json,csv,hashlib
root=Path(__file__).resolve().parents[1]; target=root;dst=root/'dist';d=json.loads((target/'dist/data/imports.json').read_text());monthly=list(csv.DictReader((target/'dist/data/core-monthly.csv').open()))
categories=[]
for code,name,group in [('38221900','Diagnostic & laboratory reagents','diagnostics'),('90189060','Electrosurgical instruments, parts & accessories','surgical')]:
 vals={p:sum(r['value'] for r in d['records'] if r['code']==code and r['country']=='Canada' and r['period']==p) for p in ['2025','2025-ytd','2026-ytd']}
 categories.append(dict(code=code,name=name,annual2025=vals['2025'],ytd2025=vals['2025-ytd'],ytd2026=vals['2026-ytd']))
 # Monthly group name from file is explicitly checked, never silently filled.
 matches=[r for r in monthly if r['group']==group]
 if not matches:print('Monthly group unavailable:',group)
 else:
  for prefix,period in [('2025','2025'),('2025','2025-ytd'),('2026','2026-ytd')]:
   value=sum(int(r['value']) for r in matches if r['month'].startswith(prefix) and (period=='2025' or int(r['month'][-2:])<=9))
   assert value==vals[period],(group,period,value,vals[period])
data=dict(checkedOn='2026-12-01',tradeRetrieved=d['retrieved'],tradeCutoff='2026-09-30',horizon='2027-01-01/2027-12-31',direction='Canada to United States',additionalRate=.5,effective='2026-10-30',categories=categories,sourceFileSha256=hashlib.sha256((target/'dist/data/imports.json').read_bytes()).hexdigest(),availability='September latest scheduled detailed month as of Dec 1; October scheduled Dec 8. Existing extract retained; Census API returned Missing Key.',scenarioType='deterministic sensitivity; no probabilities or confidence intervals')
(dst/'data/cost-inputs.json').write_text(json.dumps(data,indent=2)+'\n');(dst/'data/cost-inputs.js').write_text('window.COST_INPUTS = '+json.dumps(data)+';\n')
print(json.dumps(data,indent=2))
