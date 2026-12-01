'use strict';
(() => {
 const D = window.CORE_MONTHLY; if (!D) return;
 const groups = [['diagnostics','Diagnostic & laboratory reagents (3822.19)','#246b70'],['surgical','Electrosurgical instruments, parts & accessories (9018.90.60)','#b6422b']];
 const months = [...new Set(D.records.map(r => r.month))];
 function draw(){
 const W=Math.max(280,Math.round($('monthly-chart').clientWidth||800)),narrow=W<480,L=narrow?50:64,T=24,CW=W-L-(narrow?10:20),CH=narrow?210:250,H=T+CH+34;
 const max = Math.ceil(Math.max(...D.records.map(r => r.value))/2e7)*2e7;
 const x = i => L + i/(months.length-1)*CW, y = v => T + CH - v/max*CH;
 let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Monthly U.S. imports from Canada, January 2023 to September 2026, for the two main-analysis categories">`;
 for (let v=0; v<=max; v+=2e7) svg += `<line x1="${L}" x2="${L+CW}" y1="${y(v)}" y2="${y(v)}" stroke="#dce1de"/><text x="${L-8}" y="${y(v)+4}" text-anchor="end">$${v/1e6}m</text>`;
 months.forEach((m,i) => { if (m.endsWith('-01')) svg += `<line x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${T+CH}" stroke="#eef1ef"/><text x="${x(i)}" y="${T+CH+20}" text-anchor="middle">${m.slice(0,4)}</text>`; });
 groups.forEach(([g,label,color]) => {
  const pts = D.records.filter(r => r.group===g);
  svg += `<polyline fill="none" stroke="${color}" stroke-width="2.2" points="${pts.map((r,i)=>`${x(i).toFixed(1)},${y(r.value).toFixed(1)}`).join(' ')}"/>`;
  pts.forEach((r,i) => svg += `<circle cx="${x(i)}" cy="${y(r.value)}" r="${narrow?1.8:2.4}" fill="${color}"><title>${label}, ${r.month}: ${money(r.value)}</title></circle>`);
 });
 svg += `<text x="${L+CW}" y="${T-10}" text-anchor="end">${narrow?'Data end Sep 2026':'Data end September 2026 · tariff coverage effective October 30'}</text></svg>`;
 $('monthly-chart').innerHTML = svg;
 }
 draw();
 let w0=innerWidth,tm; addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(innerWidth!==w0){w0=innerWidth;draw();}},150);});
 $('monthly-legend').innerHTML = groups.map(([g,l,c]) => `<span style="margin-right:18px"><i style="display:inline-block;width:14px;height:3px;background:${c};vertical-align:middle;margin-right:6px"></i>${l}</span>`).join('');
 $('monthly-table').innerHTML = `<details class="chart-data"><summary>View exact monthly values</summary><div class="table-wrap"><table><thead><tr><th>Month</th><th>Diagnostics (USD)</th><th>Surgical (USD)</th><th>Imputed-zero lines</th></tr></thead><tbody>${months.map(m => { const a = D.records.find(r=>r.month===m&&r.group==='diagnostics'), b = D.records.find(r=>r.month===m&&r.group==='surgical'); return `<tr><td>${m}</td><td>${money(a.value)}</td><td>${money(b.value)}</td><td>${a.lines_imputed_zero+b.lines_imputed_zero}</td></tr>`; }).join('')}</tbody></table></div></details>`;
})();
