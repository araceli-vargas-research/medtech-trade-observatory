'use strict';
(()=>{
 const data=window.COST_INPUTS,model=window.CostModel,$=id=>document.getElementById(id);
 if(!data||!model)return;
 const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
 let result;
 function render(){
  result=model.calculate(data,{baseline:$('cost-baseline').value,growth:+$('cost-growth').value/100,switchShare:+$('cost-switch').value/100,coverage:+$('cost-coverage').value/100,onward:+$('cost-onward').value/100});
  for(const name of ['growth','switch','coverage','onward'])$('cost-'+name+'-value').textContent=$('cost-'+name).value+'%';
  const reference=result.rows.reduce((n,r)=>n+r.baseline,0);
  $('cost-summary').textContent=`For January–December 2027, these two categories have a reference annual customs value of ${money(reference)} under the selected baseline. The scenarios below hold the additional 50% tariff in place for the whole year. These are conditional estimates, not observed 2027 costs.`;
  const max=Math.max(...result.totals.map(s=>s.importerCost),1);
  $('cost-chart').innerHTML=result.totals.map(s=>`<div class="cost-bar"><div><strong>${s.label}</strong><span>${Math.round(s.pass*100)}% at the border</span></div><div class="cost-track"><div style="width:${s.importerCost/max*100}%"></div></div><strong>${money(s.importerCost)}</strong></div>`).join('');
  $('cost-table').innerHTML=result.rows.map(r=>`<tr><th scope="row">${r.name}<small>HTS ${r.code}</small></th><td>${(r.observedChange*100).toFixed(1)}%</td><td>${money(r.baseline)}</td>${r.results.map(s=>`<td>${money(s.importerCost)}</td>`).join('')}</tr>`).join('');
  $('cost-onward-summary').textContent=`If sellers pass ${Math.round(result.options.onward*100)}% of their additional importer cost to subsequent buyers, the corresponding portion is ${money(result.totals[0].onwardCost)}–${money(result.totals[2].onwardCost)}. This is part of the importer cost above, not an additional cost to add to it. The onward percentage is your assumption; hospital contract prices and patient bills are not observed here.`;
  $('cost-example').textContent=`For a fully covered item with a $100 pre-tariff customs value, the border-cost increment is $25, $45 or $50 across these scenarios. Those percentages apply to customs value, not the final price of a medical procedure.`;
 }
 document.querySelectorAll('#cost-scenarios input,#cost-scenarios select').forEach(e=>e.addEventListener('input',render));
 $('cost-reset').onclick=()=>{$('cost-baseline').value='2026-run-rate';$('cost-growth').value=0;$('cost-switch').value=0;$('cost-coverage').value=100;$('cost-onward').value=50;render();};
 $('cost-download').onclick=()=>{const url=URL.createObjectURL(new Blob([model.csv(data,result)],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='medtech-cost-scenarios-2027.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};render();
})();
