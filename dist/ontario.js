'use strict';
(() => {
 const D = window.ONTARIO_SOURCING; if (!D) return;
 const pct = v => (v * 100).toFixed(1) + '%', n = v => v.toLocaleString('en-CA');

 const uses = {
 '901831': ['Syringes', 'Used to give injections, draw fluids and deliver medicines in hospitals, clinics and home care.'],
 '901814': ['Nuclear medicine imaging', 'Used to detect signals from radioactive tracers during scans that help assess organ function and disease.'],
 '902214': ['Medical X-ray equipment', 'Used to produce images that help clinicians assess injuries and diagnose conditions.'],
 '901813': ['MRI equipment', 'Used to produce detailed images of organs, joints and other soft tissues.'],
 '902213': ['Dental X-ray equipment', 'Used to examine teeth, roots and jaw structures when planning dental care.']
 };
 const priorities = [...D.records].sort((a,b)=>b.units_us/b.units_world-a.units_us/a.units_world).slice(0,5);
 $('ontario-priorities').innerHTML = priorities.map(r=>{const use=uses[String(r.hs6)] || [r.product,''];return `<article class="priority-card"><h4>${use[0]}</h4><p class="priority-share">${pct(r.units_us/r.units_world)} <span>U.S.-origin share of imported units</span></p><p>${use[1]}</p><p class="priority-count">${n(r.units_us)} of ${n(r.units_world)} reported units · HS ${r.hs6}</p></article>`;}).join('');
 function draw(){
 const W = Math.max(280, Math.round($('ontario-chart').clientWidth || 800)), narrow = W < 560, L = narrow ? 0 : 290, R = 56, BH = narrow ? 18 : 26, G = narrow ? 26 : 8, H = D.records.length * (BH + G) + 30 + (narrow ? 18 : 0), CW = W - L - R, top = narrow ? 18 : 0;
 let svg = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="U.S.-origin share of units imported through Ontario customs, 2025, products with published counts" style="font-size:12px">`;
 [0, .25, .5, .75, 1].forEach(v => svg += `<line x1="${L + v * CW}" x2="${L + v * CW}" y1="${top}" y2="${H - 24}" stroke="#dce1de"/><text x="${L + v * CW}" y="${H - 8}" text-anchor="${v===0?'start':v===1?'end':'middle'}">${v * 100}%</text>`);
 D.records.forEach((r, i) => {
  const y = top + i * (BH + G);
  svg += narrow ? `<text x="0" y="${y - 6}">${r.product}</text>` : `<text x="${L - 10}" y="${y + BH / 2 + 4}" text-anchor="end">${r.product}</text>`;
  svg += `<rect x="${L}" y="${y}" width="${r.us_share_units * CW}" height="${BH}" fill="#246b70"><title>${r.product}: ${n(r.units_us)} of ${n(r.units_world)} units U.S.-origin (${pct(r.us_share_units)}); ${pct(r.us_share_value)} of value</title></rect>`;
  svg += `<text x="${L + r.us_share_units * CW + 6}" y="${y + BH / 2 + 4}">${pct(r.us_share_units)}</text>`;
 });
 $('ontario-chart').innerHTML = svg + '</svg>';
 }
 draw();
 let w0=innerWidth,tm; addEventListener('resize',()=>{clearTimeout(tm);tm=setTimeout(()=>{if(innerWidth!==w0){w0=innerWidth;draw();}},150);});
 $('ontario-total').textContent = `In 2025, C$${(D.totals.imports_us_cad / 1e9).toFixed(2)} billion of the C$${(D.totals.imports_world_cad / 1e9).toFixed(2)} billion in selected medtech-related imports cleared through Ontario customs was U.S.-origin (${pct(D.totals.imports_us_cad / D.totals.imports_world_cad)}).`;
 $('ontario-table').innerHTML = `<details class="chart-data" open><summary>Exact counts and values</summary><div class="table-wrap"><table><thead><tr><th style="text-align:left">Product (HS-6)</th><th>Units imported</th><th>U.S.-origin units</th><th>U.S. share, units</th><th>U.S. share, value</th></tr></thead><tbody>${D.records.map(r => `<tr><td style="text-align:left">${r.product}<small>${r.hs6}</small></td><td>${n(r.units_world)}</td><td>${n(r.units_us)}</td><td>${pct(r.us_share_units)}</td><td>${pct(r.us_share_value)}</td></tr>`).join('')}</tbody></table></div></details>`;
})();
