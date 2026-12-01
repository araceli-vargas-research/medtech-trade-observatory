/* Deterministic sensitivity scenarios. Shared unchanged by browser and Node checks. */
(function(root){
'use strict';
const scenarios=[{id:'lower',label:'Lower pass-through',pass:.5},{id:'middle',label:'Research-informed benchmark',pass:.9},{id:'higher',label:'Full pass-through',pass:1}];
function bounded(v,lo,hi){if(!Number.isFinite(v)||v<lo||v>hi)throw new Error('Input outside supported range');return v;}
function calculate(data,options={}){
 const o={baseline:'2026-run-rate',growth:0,switchShare:0,coverage:1,onward:.5,...options};
 if(!['2025','2026-run-rate'].includes(o.baseline))throw new Error('Unknown baseline');
 bounded(o.growth,-.5,.5);for(const k of ['switchShare','coverage','onward'])bounded(o[k],0,1);
 const rows=data.categories.map(c=>{
  if(!(c.annual2025>=0&&c.ytd2025>0&&c.ytd2026>=0))throw new Error('Invalid baseline');
  const ratio=c.ytd2026/c.ytd2025;
  const baseline=c.annual2025*(o.baseline==='2025'?1:ratio);
  const continuation=baseline*(1+o.growth),retained=continuation*(1-o.switchShare),covered=retained*o.coverage;
  const results=scenarios.map(s=>({id:s.id,label:s.label,pass:s.pass,importerCost:covered*data.additionalRate*s.pass,onwardCost:covered*data.additionalRate*s.pass*o.onward}));
  return {code:c.code,name:c.name,annual2025:c.annual2025,ytd2025:c.ytd2025,ytd2026:c.ytd2026,observedChange:ratio-1,baseline,continuation,retained,covered,results};
 });
 return {options:o,rows,totals:scenarios.map(s=>({id:s.id,label:s.label,pass:s.pass,importerCost:rows.reduce((n,r)=>n+r.results.find(x=>x.id===s.id).importerCost,0),onwardCost:rows.reduce((n,r)=>n+r.results.find(x=>x.id===s.id).onwardCost,0)}))};
}
function csv(data,result){
 const q=s=>'"'+String(s).replaceAll('"','""')+'"';
 const header=['horizon','direction','currency','code','category','baseline','annual2025_usd','jan_sep2025_usd','jan_sep2026_usd','observed_value_change','reference_annual_value_usd','demand_value_change_assumption','switch_share_assumption','covered_share_assumption','onward_share_assumption','additional_rate','scenario','border_pass_through_assumption','covered_value_usd','additional_importer_cost_usd','onward_cost_portion_usd'];
 return [header.join(','),...result.rows.flatMap(r=>r.results.map(s=>[data.horizon,'Canada to United States','USD',r.code,r.name,result.options.baseline,r.annual2025,r.ytd2025,r.ytd2026,r.observedChange,r.baseline,result.options.growth,result.options.switchShare,result.options.coverage,result.options.onward,data.additionalRate,s.label,s.pass,r.covered,s.importerCost,s.onwardCost].map(q).join(',')))].join('\n');
}
root.CostModel={calculate,csv,scenarios};if(typeof module!=='undefined')module.exports=root.CostModel;
})(typeof window==='undefined'?globalThis:window);
