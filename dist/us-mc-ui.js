'use strict';
(()=>{
const data=window.US_MC_INPUTS,model=window.USMonteCarlo,$=id=>document.getElementById(id);if(!data||!model)return;
const money=n=>'US$'+new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);let result;
function render(){
 result=model.simulate(data,{scope:$('usmc-scope').value,baseline:$('usmc-baseline').value,coverage:+$('usmc-coverage').value/100,valueSpread:+$('usmc-spread').value/100});
 $('usmc-coverage-value').textContent=$('usmc-coverage').value+'%';$('usmc-spread-value').textContent='±'+$('usmc-spread').value+'%';
 $('usmc-anchor').textContent=`If U.S. buyers keep purchasing the selected Canadian basket with a reference customs value of ${money(result.reference)}, the additional annual importer cost is ${money(result.fixedIncrement)} at 90% pass-through and the selected duty coverage. No suppliers or Canadian purchases are removed from this calculation.`;
 $('usmc-metrics').innerHTML=[['Fixed-basket additional cost',result.fixedIncrement],['Simulated 5th percentile',result.stats.p05],['Simulated 95th percentile',result.stats.p95]].map(([label,n])=>`<div class="omc-metric"><span>${label}</span><strong>${money(n)}</strong></div>`).join('');
 $('usmc-summary').textContent=`The Monte Carlo varies only the reference basket’s nominal value within an illustrative ±${$('usmc-spread').value}% triangular range. Its median additional cost is ${money(result.stats.median)}. The middle 90% of draws span ${money(result.stats.p05)}–${money(result.stats.p95)}. This is an assumed-value sensitivity range, not a confidence interval or a prediction of patient bills.`;
 const h=result.histogram,peak=Math.max(...h.bins);
 $('usmc-histogram').innerHTML=result.options.valueSpread===0||h.max===0?'<p class="omc-empty">All draws have the same additional cost under these fixed settings.</p>':`<div class="omc-hist-bars" role="img" aria-label="10,000 hypothetical annual additional U.S. importer cost draws in USD. Fifth percentile ${Math.round(result.stats.p05)}; median ${Math.round(result.stats.median)}; ninety-fifth percentile ${Math.round(result.stats.p95)}.">${h.bins.map((n,i)=>`<div class="omc-bin" style="height:${n/peak*100}%" title="${money(h.max*i/16)}–${money(h.max*(i+1)/16)}: ${n} draws"></div>`).join('')}</div><div class="omc-axis"><span>${money(0)}</span><span>${money(h.max)}</span></div>`;
 $('usmc-table').innerHTML=result.rows.map(c=>`<tr><th scope="row">${c.name}<small>HTS ${c.code} · ${c.tier.replaceAll('_',' ')}</small></th><td>${money(c.reference)}</td><td>${money(c.fixedIncrement)}</td><td>${money(c.stats.p05)}</td><td>${money(c.stats.median)}</td><td>${money(c.stats.p95)}</td></tr>`).join('');
 $('usmc-scope-note').textContent=result.scopeNote+' The five-category total is separate from the study’s two-category main-analysis headline.';
}
const dl=(name,text,type)=>{const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
 document.querySelectorAll('#us-monte-carlo input,#us-monte-carlo select').forEach(e=>e.addEventListener('input',render));
 $('usmc-reset').onclick=()=>{$('usmc-scope').value='all-five';$('usmc-baseline').value='2025';$('usmc-coverage').value=100;$('usmc-spread').value=10;render();};
 $('usmc-export').onclick=()=>dl('us-continued-canadian-purchases-summary.csv',model.summaryCSV(data,result),'text/csv;charset=utf-8');
 $('usmc-draws').onclick=()=>dl('us-continued-canadian-purchases-10000-draws.csv',model.drawsCSV(result),'text/csv;charset=utf-8');
 $('usmc-settings').onclick=()=>dl('us-continued-purchasing-settings.json',JSON.stringify({direction:data.direction,horizon:data.horizon,currency:data.currency,additionalRate:data.additionalRate,passThrough:data.passThrough,sourceFileSha256:data.sourceFileSha256,assumptions:result.options,switchingShare:0,fixedIncrement:result.fixedIncrement,statistics:result.stats},null,2),'application/json');render();
})();
