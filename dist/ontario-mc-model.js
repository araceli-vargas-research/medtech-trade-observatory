/* Conditional stress test, never a tariff forecast. Shared with reproducibility checks. */
(function(root){'use strict';
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function triangular(u,a,m,b){if(a===b)return a;const f=(m-a)/(b-a);return u<f?a+Math.sqrt(u*(b-a)*(m-a)):b-Math.sqrt((1-u)*(b-a)*(b-m));}
function quantile(sorted,p){const x=(sorted.length-1)*p,i=Math.floor(x);return sorted[i]+(sorted[Math.min(i+1,sorted.length-1)]-sorted[i])*(x-i);}
function summary(values){const sorted=[...values].sort((a,b)=>a-b);return {p05:quantile(sorted,.05),median:quantile(sorted,.5),p95:quantile(sorted,.95),mean:values.reduce((a,b)=>a+b,0)/values.length};}
function validate(o,data){
 if(!Number.isInteger(o.trials)||o.trials<100||o.trials>50000)throw new Error('Trial count out of range');
 if(!Number.isInteger(o.seed)||o.seed<0||o.seed>4294967295)throw new Error('Invalid seed');
 for(const key of ['rate','passThrough','valueSpread','switchMode','switchMax','coverage'])if(!Number.isFinite(o[key])||o[key]<0||o[key]>1)throw new Error('Invalid '+key);
 if(o.switchMode>o.switchMax)throw new Error('Switching mode exceeds maximum');
 if(!['2025','2026-pattern'].includes(o.baseline))throw new Error('Invalid baseline');if(typeof o.bootstrap!=='boolean')throw new Error('Invalid bootstrap setting');
 if(data.categories.length!==5)throw new Error('Expected five Ontario groups');
 for(const c of data.categories){if(![c.usValue2025,c.usYtd2025,c.usYtd2026,c.worldValue2025].every(Number.isFinite)||c.usValue2025<0||c.usYtd2025<=0||c.usYtd2026<0||c.worldValue2025<=0)throw new Error('Invalid source values');if(c.normalizedMonthlyFactors.length!==36||!c.normalizedMonthlyFactors.every(x=>Number.isFinite(x)&&x>=0))throw new Error('Invalid monthly factors');}
}
function simulate(data,options={}){
 const o={...data.defaultAssumptions,...options};validate(o,data);const random=rng(o.seed);
 const rows=data.categories.map(c=>({hs6:c.hs6,product:c.product,baselineUS:c.usValue2025*(o.baseline==='2026-pattern'?c.usYtd2026/c.usYtd2025:1),referenceWorld:c.worldValue2025,observedUnitShare:c.unitsUS2025/c.unitsWorld2025,observedValueShare:c.usValue2025/c.worldValue2025,observedYtdChange:c.usYtd2026/c.usYtd2025-1,draws:[]}));
 const totals=[],draws=[];
 for(let i=0;i<o.trials;i++){
  // Shared draws keep monthly co-movement and common economic stress across groups.
  const valueFactor=triangular(random(),1-o.valueSpread,1,1+o.valueSpread),switched=triangular(random(),0,o.switchMode,o.switchMax);
  const starts=Array.from({length:4},()=>Math.floor(random()*36));let total=0;const costs=[];
  for(let k=0;k<rows.length;k++){
   let monthlyFactor=1;
   if(o.bootstrap){let sum=0;for(const start of starts)for(let j=0;j<3;j++)sum+=data.categories[k].normalizedMonthlyFactors[(start+j)%36];monthlyFactor=sum/12;}
   const cost=rows[k].baselineUS*monthlyFactor*valueFactor*(1-switched)*o.coverage*o.rate*o.passThrough;
   rows[k].draws.push(cost);costs.push(cost);total+=cost;
  }
  totals.push(total);draws.push({trial:i+1,valueFactor,switchShare:switched,blockStarts:starts,costs,total});
 }
 rows.forEach(r=>{r.stats=summary(r.draws);delete r.draws;});const stats=summary(totals);
 const max=Math.max(...totals),bins=Array(16).fill(0);for(const t of totals)bins[max===0?0:Math.min(15,Math.floor(t/max*16))]++;
 return {options:o,rows,stats,draws,histogram:{max,bins},policy:'Hypothetical shock unless rate is zero; no listed Canadian counter-tariff match identified for selected groups.'};
}
const quote=s=>'"'+String(s).replaceAll('"','""')+'"';
function summaryCSV(data,result){const o=result.options;const header=['scope','horizon','currency','hs6','product','baseline','reference_us_origin_value','observed_unit_share_2025','observed_value_share_2025','p05_simulated_cost','median_simulated_cost','p95_simulated_cost','mean_simulated_cost','hypothetical_shock','transferred_pass_through','coverage_assumption','value_spread','switch_mode','switch_max','monthly_bootstrap','trials','seed'];const config=[o.rate,o.passThrough,o.coverage,o.valueSpread,o.switchMode,o.switchMax,o.bootstrap,o.trials,o.seed];const rows=result.rows.map(r=>[data.direction,data.horizon,data.currency,r.hs6,r.product,o.baseline,r.baselineUS,r.observedUnitShare,r.observedValueShare,r.stats.p05,r.stats.median,r.stats.p95,r.stats.mean,...config]);rows.push([data.direction,data.horizon,data.currency,'TOTAL','Joint simulated total',o.baseline,result.rows.reduce((s,r)=>s+r.baselineUS,0),'','',result.stats.p05,result.stats.median,result.stats.p95,result.stats.mean,...config]);return [header,...rows].map(r=>r.map(quote).join(',')).join('\n');}
function drawsCSV(result){return [['trial','value_factor','switch_share','block_starts_0_based',...result.rows.map(r=>'increment_cad_'+r.hs6),'joint_total_cad'].join(','),...result.draws.map(d=>[d.trial,d.valueFactor,d.switchShare,d.blockStarts.join('|'),...d.costs,d.total].map(quote).join(','))].join('\n');}
root.OntarioMC={simulate,summaryCSV,drawsCSV,rng,triangular,quantile};if(typeof module!=='undefined')module.exports=root.OntarioMC;
})(typeof window==='undefined'?globalThis:window);
