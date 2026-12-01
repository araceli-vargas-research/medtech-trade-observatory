/* U.S. continued-Canadian-purchasing model. Fixed 90% border pass-through. */
(function(root){'use strict';
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function triangular(u,w){return w===0?1:u<.5?1-w+Math.sqrt(u*2*w*w):1+w-Math.sqrt((1-u)*2*w*w);}
function summary(values){const a=[...values].sort((a,b)=>a-b),q=p=>{const x=(a.length-1)*p,i=Math.floor(x);return a[i]+(a[Math.min(i+1,a.length-1)]-a[i])*(x-i)};return {p05:q(.05),median:q(.5),p95:q(.95),mean:a.reduce((s,x)=>s+x,0)/a.length};}
function simulate(data,options={}){
 const o={...data.defaults,...options};if(!['all-five','main'].includes(o.scope)||!['2025','2026-pattern'].includes(o.baseline))throw Error('Unknown scope or baseline');
 for(const k of ['coverage','valueSpread'])if(!Number.isFinite(o[k])||o[k]<0||o[k]>1)throw Error('Invalid '+k);
 if(!Number.isInteger(o.trials)||o.trials<100||o.trials>50000||!Number.isInteger(o.seed)||o.seed<0||o.seed>4294967295)throw Error('Invalid trial count or seed');
 if(data.passThrough!==.9||data.additionalRate!==.5)throw Error('Policy/research inputs require explicit review');
 const rows=data.categories.filter(c=>o.scope==='all-five'||c.tier==='main').map(c=>{
  if(![c.annual2025,c.ytd2025,c.ytd2026].every(Number.isFinite)||c.annual2025<0||c.ytd2025<=0||c.ytd2026<0)throw Error('Invalid source values');
  const reference=c.annual2025*(o.baseline==='2025'?1:c.ytd2026/c.ytd2025);
  return {...c,reference,fixedIncrement:reference*o.coverage*data.additionalRate*data.passThrough,draws:[]};
 });
 const random=rng(o.seed),draws=[],totals=[];
 for(let i=0;i<o.trials;i++){
  const factor=triangular(random(),o.valueSpread),costs=rows.map(r=>r.fixedIncrement*factor),total=costs.reduce((s,x)=>s+x,0);
  rows.forEach((r,j)=>r.draws.push(costs[j]));draws.push({trial:i+1,valueFactor:factor,costs,total});totals.push(total);
 }
 rows.forEach(r=>{r.stats=summary(r.draws);delete r.draws;});const max=Math.max(...totals),bins=Array(16).fill(0);
 for(const t of totals)bins[max===0?0:Math.min(15,Math.floor(t/max*16))]++;
 return {options:o,rows,reference:rows.reduce((s,r)=>s+r.reference,0),fixedIncrement:rows.reduce((s,r)=>s+r.fixedIncrement,0),stats:summary(totals),draws,histogram:{max,bins},incrementRate:data.additionalRate*data.passThrough,scopeNote:o.scope==='all-five'?'All five displayed categories; includes broader/nonmedical uses and reference materials.':'Two main study categories only.'};
}
const quote=s=>'"'+String(s).replaceAll('"','""')+'"';
function summaryCSV(data,r){const header=['direction','horizon','currency','scope','baseline','code','category','study_tier','reference_customs_value','covered_share_assumption','additional_tariff','border_pass_through','fixed_basket_increment','p05_simulated_increment','median_simulated_increment','p95_simulated_increment','value_spread_assumption','switching_share','trials','seed'];return [header,...r.rows.map(c=>[data.direction,data.horizon,data.currency,r.options.scope,r.options.baseline,c.code,c.name,c.tier,c.reference,r.options.coverage,data.additionalRate,data.passThrough,c.fixedIncrement,c.stats.p05,c.stats.median,c.stats.p95,r.options.valueSpread,0,r.options.trials,r.options.seed])].map(x=>x.map(quote).join(',')).join('\n');}
function drawsCSV(r){return [['trial','common_basket_value_factor',...r.rows.map(c=>'increment_usd_'+c.code),'joint_increment_usd'].join(','),...r.draws.map(d=>[d.trial,d.valueFactor,...d.costs,d.total].map(quote).join(','))].join('\n');}
root.USMonteCarlo={simulate,summaryCSV,drawsCSV};if(typeof module!=='undefined')module.exports=root.USMonteCarlo;
})(typeof window==='undefined'?globalThis:window);
