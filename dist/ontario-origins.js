'use strict';
(()=>{
 const D=window.ONTARIO_ORIGINS,$=id=>document.getElementById(id);if(!D||!$('ontario-origins'))return;
 const money=n=>'C$'+new Intl.NumberFormat('en-CA',{maximumFractionDigits:0}).format(n),pct=n=>(n*100).toFixed(1)+'%',esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const us=D.records.reduce((s,r)=>s+r.us_cad,0);
 $('ontario-origins-summary').textContent=`In 2025, ${money(D.total_cad)} of the 35 selected product groups cleared through Ontario customs. The U.S. supplied ${pct(us/D.foreign_cad)} of foreign-origin import value, followed by Mexico (${pct(D.origins.find(o=>o.code==='MX').share)}) and Ireland (${pct(D.origins.find(o=>o.code==='IE').share)}). These figures describe recorded trade, not hospital purchasing or clinically interchangeable alternatives.`;
 $('ontario-origins-denominator').textContent=`Origin shares use ${money(D.foreign_cad)} of foreign-origin imports. Canadian-origin import lines of ${money(D.canadian_origin_cad)} (${pct(D.canadian_origin_cad/D.total_cad)} of recorded imports) are shown separately and excluded from these shares. They do not measure domestic supply. Including those lines, the U.S. share of all recorded import value is ${pct(us/D.total_cad)}.`;
 const top=D.origins.slice(0,8),max=top[0].share;
 $('ontario-origins-chart').innerHTML=top.map(o=>`<div class="origin-bar"><span>${esc(o.country)}</span><div class="origin-track"><div style="width:${o.share/max*100}%"></div></div><span>${pct(o.share)}</span></div>`).join('');
 $('ontario-origins-chart').setAttribute('aria-label','Largest foreign origins by recorded customs value. '+top.map(o=>o.country+' '+pct(o.share)).join('; '));
 $('ontario-origins-other').textContent=`Other origins together: ${pct(1-top.reduce((s,o)=>s+o.share,0))}. Shares are of foreign-origin value, not unit counts.`;
 function render(){
  const group=$('origin-group').value,term=$('origin-search').value.trim().toLowerCase();const rows=D.records.filter(r=>(group==='all'||r.group===group)&&`${r.name} ${r.hs6} ${r.non_us_1}`.toLowerCase().includes(term));
  $('origin-row-count').textContent=`${rows.length} of 35 groups · ordered by U.S.-origin value`;
  $('ontario-origins-table').innerHTML=rows.length?rows.map(r=>`<tr><th scope="row">${esc(r.name)}<small>HS ${r.hs6} · ${r.group==='medical'?'Medical-use heading':'Mixed/nonmedical-use heading'}</small></th><td>${money(r.total_cad)}</td><td>${money(r.us_cad)}</td><td>${pct(r.us_share)}</td><td>${esc(r.non_us_1)}<small>${pct(r.non_us_1_share)} of foreign-origin value</small></td><td>${pct(r.top3_share)}</td><td>${r.hhi.toFixed(1)}</td><td>${r.n_origins_ge1pct}</td></tr>`).join(''):'<tr><td colspan="8">No matching product groups.</td></tr>';
 }
 $('origin-group').addEventListener('change',render);$('origin-search').addEventListener('input',render);render();
})();
