'use strict';
(() => {
 const short={'38221900':'Diagnostic reagents','90189060':'Electrosurgical','90230000':'Demonstration models*','90273080':'Spectrometers*','38229000':'Reference materials†'};
 const rows=['38221900','90189060','90230000','90273080','38229000'].map(c=>({c,label:short[c],a:stats(c,'2025-ytd'),b:stats(c,'2026-ytd')}));
 const destinations=[['United States',75.9],['Indo-Pacific',10.5],['Europe & Central Asia',9.5],['Latin America & Caribbean',2.6],['Middle East',0.7],['Africa',0.7]];
 const text=(x,y,s,anchor='start')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${esc(s)}</text>`;
 const table=(head,body)=>`<details class="chart-data"><summary>View exact chart values</summary><div class="table-wrap"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${body.map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
 // Layout adapts to the panel's real width so text is drawn at 12px on every screen.
 // Narrow panels put each label on its own line above its bar.
 function layout(id,n,rowH){
  const W=Math.max(280,Math.round($(id).clientWidth||600)), narrow=W<480;
  const left=narrow?8:205, right=narrow?52:Math.max(60,W-500), width=W-left-right;
  const step=narrow?rowH+18:rowH, top=narrow?44:25, H=top+n*step+38;
  const rowY=i=>top+(narrow?18:0)+i*step+(narrow?0:18);
  const label=(i,s)=>narrow?text(8,rowY(i)-16,s):text(8,rowY(i)+5,s);
  const grid=(ticks,scale,format)=>ticks.map((t,i)=>`<line x1="${scale(t)}" x2="${scale(t)}" y1="${top-8}" y2="${H-32}" stroke="#dce1de"/>${text(scale(t),H-12,format(t),i===0?'start':i===ticks.length-1?'end':'middle')}`).join('');
  const svg=(aria,body)=>`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(aria)}">${body}</svg>`;
  return {W,left,width,rowY,label,grid,svg,narrow};
 }
 function draw(){
  let L=layout('ca-destinations',destinations.length,40);
  $('ca-destinations').innerHTML=L.svg('Canadian domestic merchandise export destinations, 2024',L.grid([0,25,50,75,100],v=>L.left+L.width*v/100,v=>v+'%')+destinations.map(([n,v],i)=>{const y=L.rowY(i);return L.label(i,n)+`<rect x="${L.left}" y="${y-10}" width="${L.width*v/100}" height="20" fill="${i?'#246b70':'#b6422b'}"/>`+text(L.left+L.width*v/100+7,y+5,pct(v));}).join(''))+table(['Destination','Share'],destinations.map(([n,v])=>[n,pct(v)]));
  const max=Math.ceil(Math.max(...rows.flatMap(r=>[r.a.canada,r.b.canada]))/1e8)*1e8;
  L=layout('ca-values',rows.length,48);
  $('ca-values').innerHTML=L.svg('U.S. imports from Canada by category, Jan–Sep 2025 and 2026',L.grid([0,max/2,max],v=>L.left+L.width*v/max,v=>'$'+v/1e6+'m')+rows.map((r,i)=>{const y=L.rowY(i);return L.label(i,r.label)+[r.a,r.b].map((s,j)=>`<rect x="${L.left}" y="${y-12+j*14}" width="${L.width*s.canada/max}" height="11" fill="${j?'#b6422b':'#246b70'}"><title>${r.c}: ${j?2026:2025} ${money(s.canada)}</title></rect>`).join('');}).join(''))+table(['Code','2025 USD','2026 USD'],rows.map(r=>[r.c,money(r.a.canada),money(r.b.canada)]));
  L=layout('ca-growth',rows.length,48);
  const gx=v=>L.left+(v+100)/125*L.width;
  $('ca-growth').innerHTML=L.svg('Percentage change in Canadian supply, Jan–Sep 2026 vs 2025',L.grid([-100,-50,0,25],gx,v=>v+'%')+rows.map((r,i)=>{const v=(r.b.canada/r.a.canada-1)*100,y=L.rowY(i);return L.label(i,r.label)+`<rect x="${Math.min(gx(0),gx(v))}" y="${y-10}" width="${Math.abs(gx(v)-gx(0))}" height="20" fill="${v<0?'#b6422b':'#246b70'}"/>`+text(L.W-6,y+5,(v>0?'+':'')+pct(v),'end');}).join(''))+table(['Code','Change'],rows.map(r=>[r.c,pct((r.b.canada/r.a.canada-1)*100)]));
  L=layout('ca-shares',rows.length,48);
  const sx=v=>L.left+L.width*v/20;
  $('ca-shares').innerHTML=L.svg('Canada share of U.S. imports, Jan–Sep 2025 and 2026',L.grid([0,5,10,15,20],sx,v=>v+'%')+rows.map((r,i)=>{const y=L.rowY(i);return L.label(i,r.label)+`<line x1="${sx(r.a.share)}" x2="${sx(r.b.share)}" y1="${y}" y2="${y}" stroke="#88999a" stroke-width="3"/>`+[r.a,r.b].map((s,j)=>`<circle cx="${sx(s.share)}" cy="${y}" r="6" fill="${j?'#b6422b':'#246b70'}"><title>${r.c}: ${j?2026:2025} ${pct(s.share)}</title></circle>`).join('');}).join(''))+table(['Code','2025 share','2026 share','Change (pp)'],rows.map(r=>[r.c,pct(r.a.share),pct(r.b.share),(r.b.share-r.a.share).toFixed(2)]));
 }
 draw();
 let w=innerWidth, t; addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(()=>{if(innerWidth!==w){w=innerWidth;draw();}},150);});
})();
