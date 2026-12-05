/* VH-13 DYNO — Stock vs Stage: full dyno page (dyno.html) and the homepage teaser */
const VH=window.VH; const {$,$$,RM,P}=VH;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lerp=(a,b,t)=>a+(b-a)*t;
// Published manufacturer figures: [version, engine, kW, Nm, redline, naturally aspirated]
const F={
 'BMW':{
  'M2':{'F87':[['M2','N55',272,465,7000],['M2 Competition','S55',302,550,7600]],'G87':[['M2','S58',338,550,7200]]},
  'M3':{'E90/E92/E93':[['M3','S65',309,400,8400,1]],'F80':[['M3','S55',317,550,7600],['M3 Competition','S55',331,550,7600]],'G80':[['M3','S58',353,550,7200],['M3 Competition','S58',375,650,7200]],'G81 Touring':[['M3 Competition Touring','S58',375,650,7200]]},
  'M4':{'F82':[['M4','S55',317,550,7600],['M4 Competition','S55',331,550,7600]],'G82':[['M4','S58',353,550,7200],['M4 Competition','S58',375,650,7200]]},
  'M5':{'F90':[['M5','S63',441,750,7200],['M5 Competition','S63',460,750,7200]]},
  'X3M / X4M':{'F97/F98':[['X3 M / X4 M','S58',353,600,7200],['X3 M / X4 M Competition','S58',375,600,7200]]},
  'X5M / X6M':{'F95/F96':[['X5 M / X6 M','S63',441,750,7200],['X5 M / X6 M Competition','S63',460,750,7200]]},
  'M340i':{'G20':[['M340i','B58',275,500,7000]]},
  'M240i':{'F22':[['M240i','B58',250,500,7000]],'G42':[['M240i','B58',275,500,7000]]},
  'M440i':{'G22':[['M440i','B58',275,500,7000]]},
  '330i / 320i':{'G20':[['320i','B48',135,300,6500],['330i','B48',190,400,6500]]},
  'M135i':{'F40':[['M135i','B48',225,450,6500]]},
  'M140i':{'F20':[['M140i','B58',250,500,7000]]},
  '135i / 235i':{'F20/F22':[['M135i','N55',235,450,7000],['M235i','N55',240,450,7000]]},
  'X6':{'G06':[['X6 xDrive40i','B58',250,450,7000]]}},
 'Volkswagen':{
  'Golf R':{'MK7/MK7.5':[['Golf R (MK7)','EA888',206,380,6800],['Golf R (MK7.5)','EA888',213,380,6800]],'MK8':[['Golf R','EA888',235,420,6800]]},
  'Golf GTI':{'MK5':[['Golf GTI','EA113',147,280,6800]],'MK6':[['Golf GTI','EA888',155,280,6800]],'MK7/MK7.5':[['Golf GTI (MK7)','EA888',162,350,6800],['Golf GTI (MK7.5)','EA888',169,350,6800]],'MK8':[['Golf GTI','EA888',180,370,6800]]},
  'Golf R32':{'MK5':[['Golf R32','VR6',184,320,6800,1]]},
  'Tiguan R':{'AD1':[['Tiguan R','EA888',235,400,6800]]}},
 'Audi':{
  'RS3':{'8V':[['RS3 (2015–2016)','2.5 TFSI',270,465,7000],['RS3 (2017+)','2.5 TFSI',294,480,7000]],'8Y':[['RS3','2.5 TFSI',294,500,7000]]},
  'S3':{'8V':[['S3','EA888',206,380,6800]],'8Y':[['S3','EA888',228,400,6800]]},
  'TT RS':{'8J':[['TT RS','2.5 TFSI',250,450,7000]]},
  'RSQ3':{'F3':[['RS Q3','2.5 TFSI',294,480,7000]]}},
 'Mercedes-Benz':{
  'A45 AMG':{'W176':[['A45 AMG (2013–2015)','M133',265,450,6700],['A45 AMG (2016+)','M133',280,475,6700]],'W177':[['A45 S AMG','M139',310,500,7200]]},
  'A35 AMG':{'W177':[['A35 AMG','M260',225,400,6500]]},
  'A250 / A220':{'W177':[['A220','M260',140,300,6500],['A250','M260',165,350,6500]]},
  'CLA45 AMG':{'C118':[['CLA45 S AMG','M139',310,500,7200]]},
  'CLA35 / CLA250':{'C118':[['CLA250','M260',165,350,6500],['CLA35 AMG','M260',225,400,6500]]},
  'C63 AMG':{'W204':[['C63 AMG','M156',336,600,7200,1]],'W205':[['C63 AMG','M177',350,650,7000],['C63 S AMG','M177',375,700,7000]]},
  'G63 AMG':{'W464':[['G63 AMG','M177',430,850,6500]]}}
};
// Only parts whose listing states a gain. Where a range is listed, the top figure is used.
const bhp=n=>+(n*0.7457).toFixed(1), S58C=['G80','G82','G87','G81 Touring'];
const GAINS=[
 {h:'vaghaus-s100-bmw-s58-performance-package',vt:'+90kW +140Nm + APP',g:'tune',kw:90,nm:140,txt:'+90 kW · +140 Nm',en:['S58']},
 {h:'vaghaus-s100-s55-performance-package',vt:'+74kW +136Nm +APP',g:'tune',kw:74,nm:136,txt:'+74 kW · +136 Nm',en:['S55']},
 {h:'vaghaus-s100-s55-performance-package',vt:'+64kW +125Nm + APP',g:'tune',kw:64,nm:125,txt:'+64 kW · +125 Nm',en:['S55']},
 {h:'bmw-b58-s100-performance-package',vt:'+68kW +128.9Nm + APP',g:'tune',kw:68,nm:128.9,txt:'+68 kW · +128.9 Nm',en:['B58']},
 {h:'bmw-b58-s100-performance-package',vt:'+50kW +111.9Nm +APP',g:'tune',kw:50,nm:111.9,txt:'+50 kW · +111.9 Nm',en:['B58']},
 {h:'mst-performance-intake-kit-g80-g82-g87-m2-m3-m4-competition-bmw-s58-21',g:'intake',kw:bhp(14),nm:0,txt:'up to 14 bhp',ch:S58C},
 {h:'mst-performance-turbo-inlet-kit-for-bmw-g87-m2-g80-m3-g82-m4-s58',g:'inlet',kw:bhp(20),nm:20,txt:'up to 20 hp · 20 Nm',ch:S58C},
 {h:'mst-performance-induction-kit-for-3-0-s55-bmw-m2-m3-m4',g:'intake',kw:bhp(14),nm:0,txt:'up to 14 bhp',en:['S55']},
 {h:'mst-performance-intake-air-kit-induction-for-bmw-m340i-m240i-b58-2019-g20-g42',g:'intake',kw:bhp(14),nm:0,txt:'up to 14 bhp',en:['B58'],ch:['G20','G42']},
 {h:'mst-performance-induction-kit-for-bmw-240i-340i-440i-3-0t-b58-2019',g:'intake',kw:bhp(20),nm:0,txt:'15–20 hp',en:['B58'],ch:['G20','G42','G22','F22']},
 {h:'mst-performance-induction-kit-for-g20-g21-320i-330i-b48',g:'intake',kw:bhp(14),nm:0,txt:'12–14 bhp',en:['B48'],ch:['G20']},
 {h:'mst-performance-induction-kit-for-bmw-1-2-3-4-series-n55-3-0t-engine-inc-m2',g:'intake',kw:bhp(15.9),nm:19.8,txt:'15.9 bhp · 19.8 Nm',en:['N55']},
 {h:'mst-performance-intake-hose-for-mk8-golf-r-evo-ea888',g:'hose',kw:bhp(7),nm:0,txt:'up to 7 bhp',md:['Golf R'],ch:['MK8']},
 {h:'mst-performance-induction-air-intake-system-kit-golf-mk8-gti-a3',g:'intake',kw:bhp(14),nm:0,txt:'12–14 bhp',md:['Golf GTI'],ch:['MK8']},
 {h:'mst-performance-induction-kit-2-0-tsi-golf-mk7-gti',g:'intake',kw:bhp(14),nm:0,txt:'12–14 bhp',md:['Golf GTI'],ch:['MK7/MK7.5']},
 {h:'mst-performance-induction-kit-for-a35-a250-cla250-mercedes',g:'intake',kw:bhp(14),nm:0,txt:'up to 14 bhp',en:['M260']},
 {h:'forge-motorsport-intake-filter-and-adaptor-for-mercedes-a-cl-gla45-amg',g:'intake',kw:bhp(20),nm:0,txt:'up to 20 bhp',en:['M133']}];
const GN={tune:'ECU package',intake:'Intake',inlet:'Turbo inlet',hose:'Intake hose'}, EX={tune:['intake'],intake:['tune']};
const B=(h,vt)=>{const p=P.find(x=>x.h===h); if(!p||!p.img||!p.img[0]) return null; const v=vt?p.v.find(x=>x.t===vt):p.v[0]; return v?{p,v}:null};
const CC={S58:3.0,S55:3.0,S63:4.4,B58:3.0,B48:2.0,N55:3.0,S65:4.0,EA888:2.0,EA113:2.0,VR6:3.2,'2.5 TFSI':2.5,M133:2.0,M139:2.0,M260:2.0,M156:6.2,M177:4.0};
const fmt=n=>Math.round(n).toLocaleString('en-ZA'), k1=n=>+n.toFixed(1);

// ---- torque / power curve shaped from the published peaks ----
const SPOOL={S58:2750,S55:1850,S63:1800,B58:1600,B48:1550,N55:1300,EA888:1800,EA113:1900,'2.5 TFSI':2250,M139:3500,M133:2250,M260:1800,M177:2000};
function curve(kw,nm,rl,en,na){
  const sp=na?rl*.55:(SPOOL[en]||2000), end=Math.max(sp+200,Math.min(kw*9549/nm,rl*.9)), top=rl*.95, pts=[]; let pk=[0,0],pn=[0,0];
  for(let r=1000;r<=rl;r+=25){ let T;
    if(r<sp){ const t=(r-1000)/(sp-1000); T=nm*(na?.72+.28*ease(t):.42+.58*ease(t)); }
    else if(r<=end) T=nm;
    else { const pe=nm*end/9549, P=r<=top?pe+(kw-pe)*clamp((r-end)/Math.max(1,top-end)):kw*(1-.06*(r-top)/(rl-top)); T=P*9549/r; }
    const P=T*r/9549; pts.push([r,P,T]); if(P>pk[0]) pk=[P,r]; if(T>pn[0]) pn=[T,r]; }
  const at=r=>{ r=clamp(r,1000,rl); const i=Math.min(pts.length-2,Math.floor((r-1000)/25)), a=pts[i], b=pts[i+1], t=(r-a[0])/25; return [lerp(a[1],b[1],t),lerp(a[2],b[2],t)]; };
  return {pts,at,rl,pk,pn};
}


/* ================= STOCK vs STAGE: rev the dash ================= */
function revdash(){
  const sec=$('#rev'); if(!sec) return;
  // ---- DOM ----
  const pick=$('[data-rev-pick]',sec), S=k=>$(`[data-k="${k}"]`,pick), mkS=S('make'), mdS=S('model'), chS=S('ch'), vS=S('var'), varL=vS.closest('label'), garB=$('[data-rev-gar]',sec);
  const elParts=$('[data-rev-parts]',sec), elAlso=$('[data-rev-also]',sec), tipE=$('[data-rev-tip]',sec), readE=$('[data-rev-read]',sec);
  const startB=$('[data-rev-start]',sec), pedal=$('[data-rev-pedal]',sec), pullB=$('[data-rev-pull]',sec), sndB=$('[data-rev-snd]',sec), addB=$('[data-rev-add]',sec);
  const cv=$('[data-rev-cv]',sec), ctx=cv.getContext('2d');
  const G={}; $$('.rev-g',sec).forEach(f=>G[f.dataset.g]={f,svg:$('svg',f),v:$('[data-v]',f),s:$('[data-s]',f)});
  const A0=135,SW=270, pt=(a,r)=>[100+r*Math.cos(a*Math.PI/180),100+r*Math.sin(a*Math.PI/180)];
  const arc=(a1,a2,r)=>{const [x1,y1]=pt(a1,r),[x2,y2]=pt(a2,r);return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${a2-a1>180?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`};
  function face(g,max,step,red,label,lab){
    let t=`<circle cx="100" cy="100" r="92" class="rg-bez"/><circle cx="100" cy="100" r="84" class="rg-face"/>`;
    if(red!=null) t+=`<path d="${arc(A0+SW*red,A0+SW,76)}" class="rg-red"/>`;
    const n=Math.round(max/step);
    t+=`<path d="${arc(A0,A0+SW,69)}" class="rg-ring"/>`;
    for(let i=0;i<=n*4;i++){const f=i/(n*4), a=A0+SW*f, big=i%4===0, mid=!big&&i%2===0, hot=red!=null&&f>=red-1e-6, [x1,y1]=pt(a,big?77:mid?79:81), [x2,y2]=pt(a,70);t+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${big?'rg-tk':mid?'rg-tk2':'rg-tk3'}${hot?' hot':''}"/>`;
      if(big){const [lx,ly]=pt(a,58);t+=`<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" class="rg-n${hot?' hot':''}" text-anchor="middle">${lab(i/4*step)}</text>`}}
    if(label)t+=`<text x="100" y="66" class="rg-u" text-anchor="middle">${label}</text>`;
    t+=`<g class="rg-mark" opacity="0"><path d="" class="rg-stk"/></g><g class="rg-ndl rg-ghost"><path d="M100 104 L97.5 100 L100 26 L102.5 100 Z"/></g><g class="rg-ndl rg-main"><path d="M100 106 L97 100 L100 22 L103 100 Z"/></g><circle cx="100" cy="100" r="9" class="rg-hub"/><circle cx="100" cy="100" r="3.2" class="rg-hub2"/>`;
    g.svg.innerHTML=t; g.max=max; g.mark=$('.rg-mark',g.svg);
    g.nm={el:$('.rg-main',g.svg),x:g.nm?g.nm.x:0,v:0}; g.ng={el:$('.rg-ghost',g.svg),x:g.ng?g.ng.x:0,v:0};
  }
  const markAt=(g,val)=>{const a=A0+SW*clamp(val/g.max), [x1,y1]=pt(a,86), [x2,y2]=pt(a,66); g.mark.firstElementChild.setAttribute('d',`M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`); g.mark.setAttribute('opacity','1')};
  // spring-damped needle: fast, slightly underdamped, like a real gauge
  function spring(n,t,dt){ if(RM){n.x=t;n.v=0} else { const k=900,c=2*Math.sqrt(k)*.7, h=dt/3; for(let s=0;s<3;s++){ n.v+=(k*(t-n.x)-c*n.v)*h; n.x+=n.v*h; } }
    n.el.style.transform=`rotate(${A0+SW*Math.min(1.02,Math.max(-.01,n.x))-270}deg)`; return Math.abs(t-n.x)>.0015||Math.abs(n.v)>.01; }

  // ---- state ----
  let make,model,chas,vi,V,parts=[],st={},cS,cB,cA,MAXR=8000,kG=500,nG=800,RATE=2600;
  let on=false,held=false,load=0,rpm=0,pull=0,sweep=0,trace=0,raf=0,last=0,cut=0;
  const fill=(s,arr,v)=>{s.innerHTML=arr.map(a=>`<option${a===v?' selected':''}>${VH.esc(a)}</option>`).join('')};
  function choose(mk,md,ch,v){
    make=F[mk]?mk:'BMW'; const ms=Object.keys(F[make]); model=ms.includes(md)?md:ms[0];
    const cs=Object.keys(F[make][model]); chas=cs.includes(ch)?ch:cs[cs.length-1];
    const vs=F[make][model][chas]; vi=v!=null&&v<vs.length?v:vs.length-1;
    fill(mkS,Object.keys(F),make); fill(mdS,ms,model); fill(chS,cs,chas);
    vS.innerHTML=vs.map((x,i)=>`<option value="${i}"${i===vi?' selected':''}>${VH.esc(x[0])} · ${x[2]} kW</option>`).join(''); varL.hidden=vs.length<2;
    const a=vs[vi]; V={n:a[0],en:a[1],kw:a[2],nm:a[3],rl:a[4],na:!!a[5]}; setCar();
  }
  mkS.addEventListener('change',()=>choose(mkS.value)); mdS.addEventListener('change',()=>choose(make,mdS.value));
  chS.addEventListener('change',()=>choose(make,model,chS.value)); vS.addEventListener('change',()=>choose(make,model,chas,+vS.value));
  const fits=x=>(!x.en||x.en.includes(V.en))&&(!x.ch||x.ch.includes(chas))&&(!x.md||x.md.includes(model));
  function setCar(){
    parts=GAINS.map((x,gi)=>({...x,gi})).filter(fits).map(x=>{const b=B(x.h,x.vt);return b?{...x,...b}:null}).filter(Boolean); st={};
    $('[data-rev-name]',sec).textContent=`${make==='Mercedes-Benz'?'Mercedes-Benz':make} ${V.n} · ${chas}`;
    $('[data-rev-fac]',sec).textContent=`${V.en} · factory ${V.kw} kW · ${V.nm} Nm`;
    // gauge scales fixed per car (factory + best listed gain), so they don't jump while you pick parts
    const best={}; parts.forEach(x=>{if(!best[x.g]||best[x.g].kw<x.kw)best[x.g]=x});
    let bk=0,bn=0; Object.values(best).forEach(x=>{bk+=x.kw;bn+=x.nm}); if(best.tune&&best.intake){bk-=best.intake.kw;bn-=best.intake.nm}
    kG=Math.ceil((V.kw+bk)*1.12/50)*50; nG=Math.ceil((V.nm+bn)*1.12/50)*50; MAXR=Math.ceil((V.rl+500)/1000)*1000; RATE=(V.rl-1000)/2.1;
    face(G.rpm,MAXR,1000,V.rl/MAXR,'×1000',v=>v/1000);
    face(G.kw,kG,kG>500?100:50,null,'kW',v=>v); face(G.nm,nG,nG>700?100:50,null,'Nm',v=>v);
    markAt(G.kw,V.kw); markAt(G.nm,V.nm);
    elParts.innerHTML=parts.length?parts.map((x,i)=>`<div class="rev-part" data-i="${i}"><img src="${VH.img(x.p.img[0],160)}" alt="" width="64" height="64" loading="lazy"><span class="rev-pt"><span class="mono">${GN[x.g]} · ${VH.esc(x.p.b)}</span><a href="product.html?h=${encodeURIComponent(x.p.h)}"><b>${VH.esc(x.p.t)}</b></a><span class="mono rev-gain">Listed: ${x.txt}${x.vt?' · option “'+VH.esc(x.vt)+'”':''}</span></span><span class="price">${VH.money(x.v.p)}</span><span class="rev-seg" role="group" aria-label="Status of this part"><button type="button" data-s="0" aria-pressed="true">No</button><button type="button" data-s="1" aria-pressed="false">Fitted</button><button type="button" data-s="2" aria-pressed="false">Want</button></span></div>`).join('')
      :`<p class="rev-none">No part in the store lists a gain figure for the ${VH.esc(V.n)} yet, so this curve is the factory one. <a href="contact.html">Ask us what a tune would do →</a></p>`;
    const car={make,model,ch:chas,en:V.en,year:''}, used=new Set(GAINS.map(x=>x.h));
    const also=P.filter(p=>!used.has(p.h)&&['exhausts','turbo','intakes','ecu','ethanol'].some(c=>p.c.includes(c))&&VH.fit(p,car)==='ok').slice(0,4);
    elAlso.innerHTML=also.length?`<span class="mono">Also fits your ${VH.esc(V.n)} · no gain figure listed</span>`+also.map(p=>`<a href="product.html?h=${encodeURIComponent(p.h)}"><span>${VH.esc(p.t)}</span><b class="price">${VH.money(p.p)}</b></a>`).join(''):'';
    on&&(trace=0); upd();
  }
  function upd(){
    const add=w=>parts.reduce((m,x,i)=>{if(st[i]&&st[i]<=w){m.kw+=x.kw;m.nm+=x.nm}return m},{kw:0,nm:0}), b=add(1), a=add(2);
    cS=curve(V.kw,V.nm,V.rl,V.en,V.na); cB=curve(V.kw+b.kw,V.nm+b.nm,V.rl,V.en,V.na); cA=curve(V.kw+a.kw,V.nm+a.nm,V.rl,V.en,V.na);
    $$('.rev-part',elParts).forEach(el=>{const s=st[el.dataset.i]||0; el.className='rev-part s'+s; $$('button',el).forEach(bt=>bt.setAttribute('aria-pressed',+bt.dataset.s===s))});
    const pk=c=>`${fmt(c.pk[0])} kW · ${fmt(c.pn[0])} Nm`;
    $('[data-l="s"]',sec).textContent=pk(cS); $('[data-l="b"]',sec).textContent=pk(cB); $('[data-l="a"]',sec).textContent=pk(cA);
    $('[data-s="s"]',sec).textContent=pk(cS); $('[data-s="b"]',sec).textContent=pk(cB); $('[data-s="a"]',sec).textContent=pk(cA);
    sec.classList.toggle('has-b',b.kw>0||b.nm>0);
    const dk=a.kw-b.kw, dn=a.nm-b.nm; $('[data-rev-dkw]',sec).textContent='+'+k1(dk)+' kW'; $('[data-rev-dnm]',sec).textContent='+'+k1(dn)+' Nm';
    let tot=0,n=0; parts.forEach((x,i)=>{if(st[i]===2){tot+=x.v.p;n++}});
    $('[data-rev-total]',sec).textContent=VH.money(tot); addB.disabled=!n; addB.textContent=n?`Add ${n} wanted part${n>1?'s':''} to cart`:'Add wanted to cart';
    sec.classList.toggle('tuned',dk>0||dn>0);
    // suggestion: the biggest listed gain that is still open
    const taken=new Set(); parts.forEach((x,i)=>{if(st[i]){taken.add(x.g);(EX[x.g]||[]).forEach(g=>taken.add(g))}});
    const open=parts.map((x,i)=>({x,i})).filter(o=>!st[o.i]&&!taken.has(o.x.g)).sort((p,q)=>q.x.kw-p.x.kw)[0];
    tipE.innerHTML=!parts.length?`<span class="mono">Suggestion</span>Send us your VIN and we will tell you what this car responds to.`
      :open?`<span class="mono">Suggested next</span><b>${VH.esc(open.x.p.t)}</b> · listed ${open.x.txt}. <button type="button" class="rev-tipb mono" data-tip="${open.i}">Add to my wants</button>`
      :`<span class="mono">Suggestion</span>Every part with a listed gain for this car is in your build. For more, talk to us about turbo and fuel upgrades.`;
    draw(); if(!raf) needles(0); sync(); deep();
  }

  // ---- the full read-out ----
  const dd=$('[data-dd]');
  function deep(){
    if(!dd) return; const hb=sec.classList.contains('has-b'), cols=[['Stock',cS],...(hb?[['Now',cB]]:[]),['With wants',cA]];
    const rng=(c,j,f)=>{ const pk=j===1?c.pk[0]:c.pn[0], ok=c.pts.filter(p=>p[j]>=pk*f); return ok.length?[ok[0][0],ok[ok.length-1][0]]:[0,0] };
    const avg=c=>{ const ps=c.pts.filter(p=>p[0]>=2000); return ps.reduce((m,p)=>m+p[1],0)/ps.length };
    const cc=CC[V.en], R=a=>`${fmt(a[0])}–${fmt(a[1])}`, sg=n=>(n>=0?'+':'−')+fmt(Math.abs(n));
    const rows=[
      ['Peak power','kW',c=>c.pk[0],c=>'at '+fmt(c.pk[1])+' rpm'],
      ['Peak power','hp',c=>c.pk[0]*1.341],['Peak power','PS',c=>c.pk[0]*1.3596],
      ['Peak torque','Nm',c=>c.pn[0]],['Peak torque','lb-ft',c=>c.pn[0]*.7376],
      ['Torque plateau','rpm',null,c=>R(rng(c,2,.98))],
      ['Power band (90% of peak)','rpm',null,c=>R(rng(c,1,.9))],
      ['Average power, 2 000 rpm to redline','kW',avg],
      ...(cc?[[`Specific output (${cc.toFixed(1)} L)`,'kW/L',c=>c.pk[0]/cc],[`Specific output (${cc.toFixed(1)} L)`,'hp/L',c=>c.pk[0]*1.341/cc]]:[])];
    $('[data-dd-car]').textContent=`${make} ${V.n} · ${chas} · ${V.en}`;
    $('[data-dd-spec]').innerHTML=`<thead><tr><th></th>${cols.map(c=>`<th>${c[0]}</th>`).join('')}<th class="dd-g">Gain</th></tr></thead><tbody>`+rows.map(([l,u,v,sub])=>
      `<tr><th scope="row">${l} <span>${u}</span></th>${cols.map(([,c])=>`<td>${v?fmt(v(c)):''}${sub?`<small>${sub(c)}</small>`:''}</td>`).join('')}<td class="dd-g">${v?(v(cA)-v(cS)>.4?sg(v(cA)-v(cS)):'—'):'—'}</td></tr>`).join('')+'</tbody>';
    // gain by rpm
    const steps=[]; for(let r=1500;r<=V.rl;r+=500) steps.push(r); if(steps[steps.length-1]!==V.rl) steps.push(V.rl);
    const gk=steps.map(r=>cA.at(r)[0]-cS.at(r)[0]), gn=steps.map(r=>cA.at(r)[1]-cS.at(r)[1]), mk=Math.max(1,...gk), mn=Math.max(1,...gn), any=Math.max(...gk)>.4||Math.max(...gn)>.4;
    $('[data-dd-bars]').innerHTML=any?steps.map((r,i)=>`<div class="dd-bar" title="${fmt(r)} rpm: +${fmt(gk[i])} kW, +${fmt(gn[i])} Nm"><b class="tabnum">+${fmt(gk[i])}</b><span class="dd-bk" style="height:${(gk[i]/mk*100).toFixed(1)}%"></span><span class="dd-bn" style="height:${(gn[i]/mn*100).toFixed(1)}%"></span><em>${(r/1000).toFixed(r%1000?1:0)}</em></div>`).join('')
      :'<p class="dd-empty">Mark parts as Fitted or Want above to see where the gain lands across the rev range.</p>';
    const bi=gk.indexOf(Math.max(...gk)), ag=avg(cA)-avg(cS);
    $('[data-dd-bx]').innerHTML=any?`<span><i class="k"></i>kW gain</span><span><i class="n"></i>Nm gain</span><span>Biggest gain <b>+${fmt(gk[bi])} kW at ${fmt(steps[bi])} rpm</b></span><span>Average gain from 2 000 rpm <b>+${fmt(ag)} kW</b></span>`:'';
    // part by part
    const list=parts.map((x,i)=>({x,i,s:st[i]||0})).sort((a,b)=>b.x.kw-a.x.kw), top=Math.max(1,...list.map(o=>o.x.kw));
    $('[data-dd-parts]').innerHTML=list.length?`<div class="dd-pl">`+list.map(({x,s})=>`<div class="dd-p s${s}"><img src="${VH.img(x.p.img[0],120)}" alt="" width="48" height="48" loading="lazy"><div class="dd-pi"><span class="mono">${GN[x.g]} · ${['Not in build','Fitted','Want'][s]}</span><a href="product.html?h=${encodeURIComponent(x.p.h)}">${VH.esc(x.p.t)}</a><span class="dd-pb"><span style="width:${(x.kw/top*100).toFixed(1)}%"></span></span><span class="mono">Listed ${x.txt}</span></div><div class="dd-pn"><b class="tabnum">+${k1(x.kw)} kW</b><span class="tabnum">+${k1(x.nm)} Nm</span></div><div class="dd-pn"><b class="price">${VH.money(x.v.p)}</b><span class="mono">${x.kw?VH.money(x.v.p/x.kw)+' per kW':''}</span></div></div>`).join('')+'</div><p class="dd-fn mono">Rand per kW = the listed price divided by the listed power gain. Only one ECU package or intake counts at a time; the packages already include an intake.</p>'
      :`<p class="dd-empty">No part in the store lists a gain for the ${VH.esc(V.n)} yet. <a href="contact.html">Ask us what this car responds to →</a></p>`;
    // rpm table
    $('[data-dd-rpm]').innerHTML=`<thead><tr><th>rpm</th>${cols.map(c=>`<th>${c[0]} kW</th>`).join('')}<th class="dd-g">Gain kW</th>${cols.map(c=>`<th>${c[0]} Nm</th>`).join('')}<th class="dd-g">Gain Nm</th></tr></thead><tbody>`+steps.map((r,i)=>
      `<tr${any&&i===bi?' class="dd-best"':''}><th scope="row">${fmt(r)}</th>${cols.map(([,c])=>`<td>${fmt(c.at(r)[0])}</td>`).join('')}<td class="dd-g">${gk[i]>.4?'+'+fmt(gk[i]):'—'}</td>${cols.map(([,c])=>`<td>${fmt(c.at(r)[1])}</td>`).join('')}<td class="dd-g">${gn[i]>.4?'+'+fmt(gn[i]):'—'}</td></tr>`).join('')+'</tbody>';
  }
  const saveB=$('[data-dd-save]');
  if(saveB) saveB.addEventListener('click',()=>{ full=true; draw(); const d=cv.width/cv.clientWidth, hd=70*d, ft=44*d, o=document.createElement('canvas'); o.width=cv.width+40*d; o.height=cv.height+hd+ft;
    const x=o.getContext('2d'), M='ui-monospace,SFMono-Regular,Menlo,monospace'; x.fillStyle='#0e0f11'; x.fillRect(0,0,o.width,o.height); x.drawImage(cv,20*d,hd);
    x.fillStyle='#fff'; x.font=`700 ${16*d}px ${M}`; x.fillText(`${make} ${V.n} · ${chas}`,20*d,30*d);
    x.font=`600 ${11*d}px ${M}`; x.fillStyle='#9a9ea5'; x.fillText(`Stock ${fmt(cS.pk[0])} kW / ${fmt(cS.pn[0])} Nm`,20*d,52*d); x.fillStyle='#ff6a5f'; x.fillText(`With wants ${fmt(cA.pk[0])} kW / ${fmt(cA.pn[0])} Nm`,250*d,52*d);
    x.fillStyle='#6d7178'; x.font=`500 ${10*d}px ${M}`; x.fillText('VagHaus Performance · Virtual Dyno · modelled from published figures and listed gains, not a measured run',20*d,o.height-18*d);
    full=false; draw(); o.toBlob(b=>{ if(!b) return; const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download=`vaghaus-dyno-${(model+'-'+chas).toLowerCase().replace(/[^a-z0-9]+/g,'-')}.png`; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500); VH.track&&VH.track('rev_save',{car:V.n}); },'image/png'); });
  elParts.addEventListener('click',e=>{const bt=e.target.closest('.rev-seg button'); if(!bt) return; const i=+bt.closest('.rev-part').dataset.i, s=+bt.dataset.s, x=parts[i];
    if(s){ parts.forEach((y,j)=>{ if(j!==i&&st[j]&&(y.g===x.g||(EX[x.g]||[]).includes(y.g))){ st[j]=0; VH.toast&&VH.toast(y.g===x.g?`Swapped: only one ${GN[x.g].toLowerCase()} at a time`:x.g==='tune'?'The package already includes an intake':'Intake swapped in for the package') } }); }
    st[i]=s; upd(); });
  tipE.addEventListener('click',e=>{const bt=e.target.closest('[data-tip]'); if(!bt) return; const i=+bt.dataset.tip; st[i]=2; upd(); VH.track&&VH.track('rev_suggest',{h:parts[i].p.h})});
  addB.addEventListener('click',()=>{const items=parts.filter((x,i)=>st[i]===2).map(x=>({h:x.p.h,vid:x.v.id})); if(!items.length) return; VH.cart.addMany(items); VH.track&&VH.track('rev_add',{car:V.n,n:items.length})});
  function garage(){ const a=VH.garage&&VH.garage.active&&VH.garage.active(); const ok=a&&F[a.make]&&F[a.make][a.model]&&F[a.make][a.model][a.ch];
    garB.hidden=!ok; if(ok) garB.textContent=`Use my ${a.model} ${a.ch}`; return ok?a:null }
  garB.addEventListener('click',()=>{const a=garage(); if(a) choose(a.make,a.model,a.ch)});
  document.addEventListener('vh:garage',garage);

  // ---- dyno graph (canvas) ----
  let CW=0,CH=0;
  let hov=null, full=false;
  function draw(){
    const w=cv.clientWidth,h=cv.clientHeight; if(!w||!h||!cA) return; const d=Math.min(2,devicePixelRatio||1);
    if(CW!==w||CH!==h){CW=w;CH=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d)} ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,w,h);
    const L=48,R=50,T=28,Bm=30, pw=w-L-R, ph=h-T-Bm, rl=V.rl, km=Math.ceil(kG/50)*50, nm=Math.ceil(nG/50)*50;
    const X=r=>L+(r-1000)/(rl-1000)*pw, Yk=v=>T+ph-v/km*ph, Yn=v=>T+ph-v/nm*ph, MONO='ui-monospace,SFMono-Regular,Menlo,monospace';
    const vline=(x,a)=>{ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,T+ph);ctx.stroke()}, hline=(y,a)=>{ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(L+pw,y);ctx.stroke()};
    ctx.lineWidth=1; ctx.font=`600 10px ${MONO}`;
    // measuring grid: 250 rpm minor, 500 mid, 1000 major; 10 power/torque divisions
    for(let r=1000;r<=rl;r+=250){ const x=X(r), maj=r%1000===0, mid=r%500===0; vline(x,maj?.085:mid?.045:.025);
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(x,T+ph); ctx.lineTo(x,T+ph+(maj?7:mid?5:3)); ctx.stroke();
      if(maj||(mid&&pw>520)){ ctx.fillStyle=maj?'#9a9ea5':'#5c6066'; ctx.textAlign='center'; ctx.fillText(maj?r/1000:(r/1000).toFixed(1),x,T+ph+19); } }
    ctx.fillStyle='#6d7178'; ctx.textAlign='right'; ctx.fillText('rpm ×1000',L+pw,T+ph+29>h-1?T+ph+19:T+ph+29);
    for(let i=0;i<=10;i++){ const y=T+ph-ph*i/10, maj=i%2===0; hline(y,maj?.085:.03);
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(L-(maj?6:3),y); ctx.lineTo(L,y); ctx.moveTo(L+pw,y); ctx.lineTo(L+pw+(maj?6:3),y); ctx.stroke();
      if(maj){ ctx.fillStyle='#ff6a5f'; ctx.textAlign='right'; ctx.fillText(Math.round(km*i/10),L-9,y+3.5); ctx.fillStyle='#8a8f96'; ctx.textAlign='left'; ctx.fillText(Math.round(nm*i/10),L+pw+9,y+3.5); } }
    ctx.strokeStyle='rgba(255,255,255,.22)'; ctx.strokeRect(L+.5,T+.5,pw-1,ph-1);
    // redline band
    ctx.fillStyle='rgba(225,37,27,.07)'; ctx.fillRect(X(rl-250),T,X(rl)-X(rl-250),ph);
    ctx.font=`700 10px ${MONO}`; ctx.fillStyle='#ff6a5f'; ctx.textAlign='left'; ctx.fillText('kW',L-34,15); ctx.fillStyle='#8a8f96'; ctx.textAlign='right'; ctx.fillText('Nm',L+pw+36,15);
    const path=(c,j,Y,upto,move=true)=>{ let f=move; for(const p of c.pts){ if(p[0]>upto) break; const x=X(p[0]),y=Y(p[j]); if(f){ctx.moveTo(x,y);f=false} else ctx.lineTo(x,y); } if(upto<rl){const v=c.at(upto); ctx.lineTo(X(upto),Y(v[j-1]))} };
    const stroke=(c,j,Y,upto)=>{ ctx.beginPath(); path(c,j,Y,upto); ctx.stroke(); };
    const line=(c,col,wk,wn,dash,upto=rl,coln)=>{ ctx.strokeStyle=col; ctx.setLineDash(dash); ctx.lineWidth=wk; stroke(c,1,Yk,upto); if(coln) ctx.strokeStyle=coln; ctx.lineWidth=wn; stroke(c,2,Yn,upto); ctx.setLineDash([]); };
    const tr=on&&!full?trace:rl;
    // shaded gain between stock and with-wants power
    if(tr>1000&&cA.pk[0]>cS.pk[0]+.5){ ctx.beginPath(); path(cA,1,Yk,tr); for(let i=cS.pts.length-1;i>=0;i--){ const p=cS.pts[i]; if(p[0]<=tr) ctx.lineTo(X(p[0]),Yk(p[1])); } ctx.closePath();
      const g=ctx.createLinearGradient(0,T,0,T+ph); g.addColorStop(0,'rgba(255,59,47,.2)'); g.addColorStop(1,'rgba(255,59,47,.02)'); ctx.fillStyle=g; ctx.fill(); }
    line(cS,'#6d7178',1.6,1.1,[5,5]);
    if(sec.classList.contains('has-b')) line(cB,'rgba(230,231,233,.75)',1.8,1.2,[]);
    line(cA,'rgba(255,59,47,.22)',2,1.4,[]);
    if(tr>1000){ ctx.shadowColor='rgba(255,59,47,.85)'; ctx.shadowBlur=10; line(cA,'#ff3b2f',2.8,1.8,[],tr,'#ff8a80'); ctx.shadowBlur=0; }
    { const e=cA.pts[cA.pts.length-1]; ctx.font=`700 10px ${MONO}`; ctx.textAlign='right'; ctx.fillStyle='#ff3b2f'; ctx.fillText('POWER kW',L+pw-8,Yk(e[1])-8); ctx.fillStyle='#ff8a80'; ctx.fillText('TORQUE Nm',L+pw-8,Yn(e[2])+16); }
    // peak markers with drop lines to both axes
    const peak=(x,y,txt,col,toLeft)=>{ ctx.setLineDash([2,3]); ctx.strokeStyle=col; ctx.globalAlpha=.55; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,T+ph); if(toLeft){ctx.moveTo(x,y);ctx.lineTo(L,y)} else {ctx.moveTo(x,y);ctx.lineTo(L+pw,y)} ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1;
      ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,4,0,7); ctx.fill(); ctx.font=`700 11px ${MONO}`; ctx.fillStyle='#fff'; ctx.textAlign=x>L+pw-120?'right':'left'; ctx.fillText(txt,x+(ctx.textAlign==='right'?-8:8),y-9); };
    if(tr>=cA.pk[1]) peak(X(cA.pk[1]),Yk(cA.pk[0]),`${fmt(cA.pk[0])} kW @ ${fmt(cA.pk[1])}`,'#ff3b2f',true);
    if(tr>=cA.pn[1]) peak(X(cA.pn[1]),Yn(cA.pn[0]),`${fmt(cA.pn[0])} Nm`,'#ff8a80',false);
    const dots=(x,r)=>{ const va=cA.at(r), vb=cB.at(r), vs=cS.at(r); [[Yk(vs[0]),'#8a8f96'],[Yk(vb[0]),'#e6e7e9'],[Yk(va[0]),'#ff3b2f'],[Yn(va[1]),'#ff8a80']].forEach(([y,c])=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,3.6,0,7);ctx.fill()}); return [va,vb,vs]; };
    if(on&&!full&&rpm>=1000){ const x=X(Math.min(rl,rpm)); ctx.lineWidth=1; vline(x,.4); dots(x,Math.min(rl,rpm)); }
    // hover: measuring crosshair with axis tags and a readout box
    if(!full&&hov&&hov.x>=L&&hov.x<=L+pw&&hov.y>=T&&hov.y<=T+ph){
      const r=1000+(hov.x-L)/pw*(rl-1000); ctx.setLineDash([3,4]); ctx.lineWidth=1; vline(hov.x,.5); hline(hov.y,.5); ctx.setLineDash([]);
      const [va,vb,vs]=dots(hov.x,r);
      const tag=(x,y,txt,al,bg)=>{ ctx.font=`700 10px ${MONO}`; const tw=ctx.measureText(txt).width+10, bx=al==='r'?x-tw:al==='c'?x-tw/2:x; ctx.fillStyle=bg; ctx.fillRect(bx,y-8,tw,16); ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(txt,bx+5,y+3.5); };
      tag(L-2,hov.y,fmt(km*(T+ph-hov.y)/ph),'r','#b51d15'); tag(L+pw+2,hov.y,fmt(nm*(T+ph-hov.y)/ph),'l','#3a3d42'); tag(hov.x,T+ph+12,fmt(r)+' rpm','c','#3a3d42');
      const rows=[[`${fmt(r)} rpm`,'#fff'],[`Stock  ${fmt(vs[0])} kW · ${fmt(vs[1])} Nm`,'#9a9ea5'],[`Now    ${fmt(vb[0])} kW · ${fmt(vb[1])} Nm`,'#e6e7e9'],[`Wants  ${fmt(va[0])} kW · ${fmt(va[1])} Nm`,'#ff6a5f']];
      ctx.font=`600 10.5px ${MONO}`; const bw=Math.max(...rows.map(x=>ctx.measureText(x[0]).width))+20, bh=rows.length*16+12;
      let bx=hov.x+14, by=hov.y-bh-10; if(bx+bw>L+pw) bx=hov.x-bw-14; if(by<T) by=hov.y+14; if(by+bh>T+ph) by=T+ph-bh;
      ctx.fillStyle='rgba(12,12,14,.92)'; ctx.strokeStyle='rgba(255,255,255,.14)'; ctx.beginPath(); ctx.roundRect?ctx.roundRect(bx,by,bw,bh,8):ctx.rect(bx,by,bw,bh); ctx.fill(); ctx.stroke();
      rows.forEach(([t,c],i)=>{ ctx.fillStyle=c; ctx.textAlign='left'; ctx.fillText(t,bx+10,by+18+i*16); });
    }
  }
  cv.addEventListener('pointermove',e=>{ if(e.pointerType==='touch') return; const r=cv.getBoundingClientRect(); hov={x:e.clientX-r.left,y:e.clientY-r.top}; if(!raf) draw(); });
  cv.addEventListener('pointerleave',()=>{ hov=null; if(!raf) draw(); });
  if('ResizeObserver' in window) new ResizeObserver(()=>{CW=0;draw()}).observe(cv); else addEventListener('resize',()=>{CW=0;draw()});

  // ---- engine ----
  function needles(dt){
    const sw=sweep>0?Math.sin(Math.PI*(1-sweep)):0, r=Math.max(1000,rpm), va=cA.at(r), vb=cB.at(r), L=on?load:0;
    let m=false;
    m=spring(G.rpm.nm,Math.max(sw,rpm/MAXR),dt||1)|m; G.rpm.ng.el.style.opacity=0;
    m=spring(G.kw.nm,Math.max(sw,va[0]*L/kG),dt||1)|m; m=spring(G.kw.ng,Math.max(sw,vb[0]*L/kG),dt||1)|m;
    m=spring(G.nm.nm,Math.max(sw,va[1]*L/nG),dt||1)|m; m=spring(G.nm.ng,Math.max(sw,vb[1]*L/nG),dt||1)|m;
    G.rpm.v.textContent=fmt(Math.round(rpm/10)*10); G.kw.v.textContent=fmt(va[0]*L); G.nm.v.textContent=fmt(va[1]*L);
    G.kw.s.textContent='Now '+fmt(vb[0]*L); G.nm.s.textContent='Now '+fmt(vb[1]*L);
    G.rpm.f.classList.toggle('shift',on&&rpm>V.rl-350);
    readE.innerHTML=on&&rpm>=1000?`<b>${fmt(rpm)} rpm</b> · now ${fmt(vb[0])} kW / ${fmt(vb[1])} Nm · <em>with wants ${fmt(va[0])} kW / ${fmt(va[1])} Nm</em>`
      :`Peak with wants <em>${fmt(cA.pk[0])} kW at ${fmt(cA.pk[1])} rpm</em> · ${fmt(cA.pn[0])} Nm · Start the engine, then hold the pedal or run a dyno pull`;
    return m;
  }
  function loop(){ if(!raf){ last=performance.now(); raf=requestAnimationFrame(tick) } }
  function tick(now){ raf=0; const dt=Math.min(.04,Math.max(.001,(now-last)/1000)); last=now; let busy=false; const idle=on?850:0;
    if(sweep>0){ sweep=Math.max(0,sweep-dt/1.1); busy=true }
    if(pull){ load=Math.min(1,load+dt*12); if(rpm<1000) rpm=1000; rpm+=(V.rl-1000)/3.4*dt; if(rpm>=V.rl){ rpm=V.rl; pull=0; pullB.classList.remove('run') } busy=true }
    else { const tgt=held&&on?1:0; load+=(tgt-load)*Math.min(1,dt*(tgt?16:9)); if(Math.abs(tgt-load)<.004) load=tgt;
      if(on){ const T=cA.at(Math.max(1000,rpm))[1], acc=load*T/V.nm*RATE-(1-load)*3200-300*rpm/V.rl;
        if(load>.01||rpm>idle) rpm+=acc*dt; if(rpm<idle) rpm+=(idle-rpm)*Math.min(1,dt*5);
        if(rpm>=V.rl){ rpm=V.rl-220-Math.random()*90; cut=.07 } }
      else rpm+=(0-rpm)*Math.min(1,dt*3.5);
      if(load>0||Math.abs(rpm-idle)>4) busy=true; }
    if(cut>0) cut-=dt;
    if(load>.5&&rpm>trace) trace=Math.min(V.rl,rpm);
    if(needles(dt)) busy=true; draw(); sound();
    if(busy) raf=requestAnimationFrame(tick);
  }
  function start(v){ on=v; startB.setAttribute('aria-pressed',on); sec.classList.toggle('on',on);
    if(on){ sweep=RM?0:1; trace=0; } else { held=false; pull=0; pedal.classList.remove('down'); pullB.classList.remove('run') } loop(); }
  startB.addEventListener('click',()=>start(!on));
  const press=v=>{ if(v&&!on) start(true); if(v&&rpm<V.rl*.5) trace=Math.max(1000,rpm); held=v; pull=0; pullB.classList.remove('run'); pedal.classList.toggle('down',v); loop(); };
  pedal.addEventListener('pointerdown',e=>{e.preventDefault();pedal.setPointerCapture&&pedal.setPointerCapture(e.pointerId);press(true)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>pedal.addEventListener(t,()=>{if(held)press(false)}));
  pedal.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();press(true)}});
  pedal.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')press(false)});
  pedal.addEventListener('contextmenu',e=>e.preventDefault());
  pullB.addEventListener('click',()=>{ if(!on) start(true); held=false; pedal.classList.remove('down'); rpm=Math.max(rpm,1000); trace=1000; pull=1; pullB.classList.add('run'); loop(); VH.track&&VH.track('rev_pull',{car:V.n}) });
  // sound (only after a tap, off by default)
  let ac=null,osc=null,osc2=null,gn=null,snd=false;
  function sound(){ if(!snd||!ac) return; const f=28+rpm/60; osc.frequency.setTargetAtTime(f,ac.currentTime,.02); osc2.frequency.setTargetAtTime(f*1.5,ac.currentTime,.02); gn.gain.setTargetAtTime(on?(cut>0?.01:.035+.08*load):0,ac.currentTime,.03) }
  sndB.addEventListener('click',()=>{snd=!snd;sndB.setAttribute('aria-pressed',snd);sndB.textContent=snd?'Sound on':'Sound off';
    if(snd&&!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();gn=ac.createGain();gn.gain.value=0;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;osc=ac.createOscillator();osc.type='sawtooth';osc2=ac.createOscillator();osc2.type='square';const g2=ac.createGain();g2.gain.value=.35;osc.connect(lp);osc2.connect(g2).connect(lp);lp.connect(gn).connect(ac.destination);osc.start();osc2.start()}catch(e){snd=false}}
    if(gn&&!snd)gn.gain.setTargetAtTime(0,ac.currentTime,.05); sound()});

  // keep the floating chat button off the dash while it fills the screen
  const dashEl=$('[data-rev-dash]',sec); new IntersectionObserver(es=>document.body.classList.toggle('rev-in',es[0].intersectionRatio>.6),{threshold:[0,.6,1]}).observe(dashEl);
  // shareable link: car, version and parts live in the address bar
  let ready=false;
  function link(){ const q=new URLSearchParams({mk:make,md:model,ch:chas,v:vi}); const f=[],w=[]; parts.forEach((x,i)=>{if(st[i]===1)f.push(x.gi);if(st[i]===2)w.push(x.gi)}); if(f.length)q.set('f',f.join('.')); if(w.length)q.set('w',w.join('.')); return q.toString(); }
  function sync(){ if(!ready||!history.replaceState) return; history.replaceState(null,'',location.pathname+'?'+link()); }
  const shareB=$('[data-rev-share]',sec), waB=$('[data-rev-wa]',sec);
  const summary=()=>{ const pk=c=>`${fmt(c.pk[0])} kW / ${fmt(c.pn[0])} Nm`, w=parts.filter((x,i)=>st[i]===2).map(x=>'• '+x.p.t).join('\n');
    return `My ${make} ${V.n} (${chas}) on the VagHaus dyno:\nStock ${pk(cS)}\nNow ${pk(cB)}\nWith wants ${pk(cA)}${w?'\n\nParts I want:\n'+w:''}\n\n${location.origin+location.pathname}?${link()}`; };
  if(shareB) shareB.addEventListener('click',async()=>{ const url=location.origin+location.pathname+'?'+link();
    try{ if(navigator.share&&matchMedia('(pointer:coarse)').matches){ await navigator.share({title:'My VagHaus dyno build',text:summary().split('\n\n').slice(0,-1).join('\n\n'),url}); }
      else { await navigator.clipboard.writeText(url); VH.toast&&VH.toast('Link copied. Anyone who opens it sees this exact build.'); } VH.track&&VH.track('rev_share',{car:V.n}); }catch(e){} });
  if(waB) waB.addEventListener('click',()=>{ waB.href=VH.waLink(summary()); VH.track&&VH.track('rev_wa',{car:V.n}); });
  const q=new URLSearchParams(location.search), a=garage();
  if(q.get('mk')&&F[q.get('mk')]){ choose(q.get('mk'),q.get('md'),q.get('ch'),q.get('v')!=null?+q.get('v'):null);
    const put=(k,val)=>(q.get(k)||'').split('.').filter(Boolean).forEach(g=>{const i=parts.findIndex(x=>x.gi===+g); if(i>=0) st[i]=val});
    put('f',1); put('w',2); }
  else if(a) choose(a.make,a.model,a.ch); else choose('BMW','M4','G82');
  ready=true; upd();
  sec._rev={get rpm(){return rpm},get load(){return load},get trace(){return trace},get V(){return V},cA:()=>cA,cB:()=>cB,get st(){return st},choose};
}

/* ================= HOMEPAGE TEASER: a live dyno that cycles through real cars ================= */
function teaser(){
  const sec=$('[data-revt]'); if(!sec) return;
  const go=$('[data-t-go]',sec), cv=$('[data-t-cv]',sec), ctx=cv.getContext('2d'), MONO='ui-monospace,SFMono-Regular,Menlo,monospace';
  const PICK=[['BMW','M4','G82'],['Volkswagen','Golf GTI','MK8'],['BMW','M340i','G20'],['BMW','M2','F87'],['Mercedes-Benz','A45 AMG','W176'],['BMW','135i / 235i','F20/F22'],['Mercedes-Benz','A35 AMG','W177']];
  const cars=PICK.filter(([m,d,c])=>F[m]&&F[m][d]&&F[m][d][c]).map(([make,model,chas])=>{
    const vs=F[make][model][chas], vi=vs.length-1, a=vs[vi], V={n:a[0],en:a[1],kw:a[2],nm:a[3],rl:a[4],na:!!a[5]};
    const fits=x=>(!x.en||x.en.includes(V.en))&&(!x.ch||x.ch.includes(chas))&&(!x.md||x.md.includes(model));
    const bg={}; GAINS.map((x,gi)=>({...x,gi})).filter(x=>fits(x)&&B(x.h,x.vt)).forEach(x=>{if(!bg[x.g]||bg[x.g].kw<x.kw)bg[x.g]=x}); if(bg.tune&&bg.intake) delete bg.intake;
    const best=Object.values(bg), gk=best.reduce((m,x)=>m+x.kw,0), gn=best.reduce((m,x)=>m+x.nm,0);
    const q=new URLSearchParams({mk:make,md:model,ch:chas,v:vi}); if(best.length) q.set('w',best.map(x=>x.gi).join('.'));
    return {make,model,chas,V,best,gk,gn,cS:curve(V.kw,V.nm,V.rl,V.en,V.na),cA:curve(V.kw+gk,V.nm+gn,V.rl,V.en,V.na),href:'dyno.html?'+q};
  }).filter(c=>c.best.length);
  if(!cars.length) return;
  const IN=.5,SW=2.8,HOLD=2.2,OUT=.45,CYC=IN+SW+HOLD+OUT;
  let ci=0,t=0,last=0,raf=0,vis=false;
  function draw(c,tt){
    const w=cv.clientWidth,h=cv.clientHeight; if(!w||!h) return; const d=Math.min(2,devicePixelRatio||1);
    if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)} ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,w,h);
    const sm=w<480, L=sm?34:44, R=sm?36:46, T=sm?70:78, Bm=28, pw=w-L-R, ph=h-T-Bm, V=c.V, rl=V.rl, km=Math.ceil(c.cA.pk[0]*1.15/50)*50, nm=Math.ceil(c.cA.pn[0]*1.15/50)*50;
    const X=r=>L+(r-1000)/(rl-1000)*pw, Yk=v=>T+ph-v/km*ph, Yn=v=>T+ph-v/nm*ph;
    const a=tt<IN?ease(tt/IN):tt>CYC-OUT?1-ease((tt-(CYC-OUT))/OUT):1, k=clamp((tt-IN)/SW), upto=1000+(rl-1000)*k;
    // grid stays, data fades between cars
    ctx.lineWidth=1; ctx.font=`600 10px ${MONO}`;
    for(let r=1000;r<=rl;r+=250){ const x=X(r), maj=r%1000===0; ctx.strokeStyle=`rgba(255,255,255,${maj?.08:.03})`; ctx.beginPath(); ctx.moveTo(x,T); ctx.lineTo(x,T+ph); ctx.stroke(); if(maj){ctx.fillStyle='#6d7178';ctx.textAlign='center';ctx.fillText(r/1000,x,T+ph+17)} }
    for(let i=0;i<=10;i++){ const y=T+ph-ph*i/10, maj=i%2===0; ctx.strokeStyle=`rgba(255,255,255,${maj?.08:.03})`; ctx.beginPath(); ctx.moveTo(L,y); ctx.lineTo(L+pw,y); ctx.stroke();
      if(maj){ctx.globalAlpha=a;ctx.fillStyle='#ff6a5f';ctx.textAlign='right';ctx.fillText(Math.round(km*i/10),L-7,y+3.5);ctx.fillStyle='#8a8f96';ctx.textAlign='left';ctx.fillText(Math.round(nm*i/10),L+pw+7,y+3.5);ctx.globalAlpha=1} }
    ctx.strokeStyle='rgba(255,255,255,.16)'; ctx.strokeRect(L+.5,T+.5,pw-1,ph-1);
    ctx.globalAlpha=a;
    const path=(cv_,j,Y,u)=>{ ctx.beginPath(); let f=1; for(const p of cv_.pts){ if(p[0]>u) break; const x=X(p[0]),y=Y(p[j]); if(f){ctx.moveTo(x,y);f=0} else ctx.lineTo(x,y); } if(u<rl){const v=cv_.at(u);ctx.lineTo(X(u),Y(v[j-1]))} ctx.stroke(); };
    ctx.setLineDash([5,5]); ctx.strokeStyle='#6d7178'; ctx.lineWidth=1.5; path(c.cS,1,Yk,rl); ctx.lineWidth=1; path(c.cS,2,Yn,rl); ctx.setLineDash([]);
    if(k>0){
      // gain fill
      ctx.beginPath(); let f=1; for(const p of c.cA.pts){ if(p[0]>upto) break; const x=X(p[0]),y=Yk(p[1]); if(f){ctx.moveTo(x,y);f=0} else ctx.lineTo(x,y) } for(let i=c.cS.pts.length-1;i>=0;i--){const p=c.cS.pts[i]; if(p[0]<=upto) ctx.lineTo(X(p[0]),Yk(p[1]))} ctx.closePath();
      const g=ctx.createLinearGradient(0,T,0,T+ph); g.addColorStop(0,'rgba(255,59,47,.22)'); g.addColorStop(1,'rgba(255,59,47,.02)'); ctx.fillStyle=g; ctx.fill();
      ctx.shadowColor='rgba(255,59,47,.85)'; ctx.shadowBlur=12; ctx.strokeStyle='#ff3b2f'; ctx.lineWidth=2.8; path(c.cA,1,Yk,upto); ctx.strokeStyle='#ff8a80'; ctx.lineWidth=1.7; path(c.cA,2,Yn,upto); ctx.shadowBlur=0;
    }
    const v=c.cA.at(upto), live=k>0&&k<1;
    if(live){ const x=X(upto); ctx.strokeStyle='rgba(255,255,255,.45)'; ctx.beginPath(); ctx.moveTo(x,T); ctx.lineTo(x,T+ph); ctx.stroke();
      [[Yk(v[0]),'#ff3b2f'],[Yn(v[1]),'#ff8a80'],[Yk(c.cS.at(upto)[0]),'#8a8f96']].forEach(([y,col])=>{ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,3.8,0,7);ctx.fill()}); }
    if(k>=1){ const x=X(c.cA.pk[1]),y=Yk(c.cA.pk[0]); ctx.fillStyle='#ff3b2f'; ctx.beginPath(); ctx.arc(x,y,4.5,0,7); ctx.fill(); ctx.font=`700 11px ${MONO}`; ctx.fillStyle='#fff'; ctx.textAlign=x>L+pw-120?'right':'left'; ctx.fillText(`${fmt(c.cA.pk[0])} kW`,x+(ctx.textAlign==='right'?-9:9),y-10); }
    // header: car + live readout
    const nm_=`${c.make==='Mercedes-Benz'?'Mercedes':c.make} ${c.V.n} · ${c.chas}`;
    ctx.textAlign='left'; ctx.fillStyle='#fff'; ctx.font=`700 ${sm?12:14}px ${MONO}`; ctx.fillText(nm_.length>(sm?26:40)?`${c.V.n} · ${c.chas}`:nm_,L,22);
    ctx.font=`600 ${sm?10:11}px ${MONO}`; ctx.fillStyle='#8a8f96'; ctx.fillText(`STOCK ${c.V.kw} kW`,L,42); const sw_=ctx.measureText(`STOCK ${c.V.kw} kW  `).width; ctx.fillStyle='#ff6a5f'; ctx.fillText(`+${fmt(c.gk)} kW LISTED`,L+sw_,42);
    ctx.textAlign='right'; const rp=live?upto:k>=1?c.cA.pk[1]:1000, vv=live?v:k>=1?[c.cA.pk[0],c.cA.at(c.cA.pk[1])[1]]:[0,0];
    ctx.fillStyle='#fff'; ctx.font=`800 ${sm?18:24}px ${MONO}`; ctx.fillText(fmt(Math.round(rp/10)*10),L+pw,sm?24:26); ctx.font=`600 10px ${MONO}`; ctx.fillStyle='#8a8f96'; ctx.fillText('RPM',L+pw,sm?38:42);
    ctx.font=`700 ${sm?10:11}px ${MONO}`; ctx.fillStyle='#ff3b2f'; ctx.fillText(`${fmt(vv[0])} kW · ${fmt(vv[1])} Nm`,L+pw,sm?54:60);
    ctx.globalAlpha=1;
    ctx.font=`600 9.5px ${MONO}`; ctx.fillStyle='#5c6066'; ctx.textAlign='right'; ctx.fillText('rpm ×1000',L+pw,h-2);
  }
  function tick(now){ raf=0; const dt=Math.min(.05,(now-last)/1000); last=now; t+=dt; if(t>=CYC){ t=0; ci=(ci+1)%cars.length; go.href=cars[ci].href; } draw(cars[ci],t); if(vis&&!document.hidden) raf=requestAnimationFrame(tick); }
  const run=()=>{ if(!raf&&vis&&!RM){ last=performance.now(); raf=requestAnimationFrame(tick); } };
  go.href=cars[0].href;
  if(RM){ t=IN+SW+.1; draw(cars[0],t); if('ResizeObserver' in window) new ResizeObserver(()=>draw(cars[ci],t)).observe(cv); return; }
  new IntersectionObserver(es=>{ vis=es[0].isIntersecting; run(); },{threshold:.15}).observe(cv);
  document.addEventListener('visibilitychange',run);
  if('ResizeObserver' in window) new ResizeObserver(()=>draw(cars[ci],t)).observe(cv);
  draw(cars[0],0);
}

function boot(){ revdash(); teaser(); }
if(window.VH) boot(); else addEventListener('DOMContentLoaded',boot);
