/* VH-07 — Plan a build. Car → goal & budget → search/browse parts that fit → build sheet → quote.
   State is shared through build codes (plan.html#VH-…, {plan:{goal,budget,sys,parts,opt,car}}) and autosaved to localStorage (vh-planDraft). */
const VH=window.VH; const {$,$$,P,BYH,LS,RM}=VH;

/* ---------- constants ---------- */
const GOALS=[
  ['daily','Daily+','OEM+ looks, intake and comfort upgrades you can live with every day.',['intakes','lighting','interior','accessories']],
  ['street','Street','Aero, intake, exhaust and ECU: the full street package.',['aero','intakes','exhausts','ecu']],
  ['track','Track','Cooling, protection, ECU and chassis parts for hard laps.',['turbo','ecu','suspension','brakes','accessories']],
  ['show','Show','Carbon, aero, lighting and interior details for the meet.',['aero','carbon','lighting','interior']],
  ['sound','Sound','Exhaust and intake parts that change how the car sounds.',['exhausts','intakes']]
];
const GOAL=Object.fromEntries(GOALS.map(g=>[g[0],g]));
const CATKEYS=Object.keys(VH.CATS).filter(c=>c!=='dot'&&P.some(p=>p.c.includes(c)));
const BMIN=5000, BMAX=300000, PAGE=24, QMAX=9;
const rand=n=>VH.money(n).replace(/\.00$/,'');
const esc=VH.esc;
const pnOf=p=>p.pn&&p.pn.trim().toLowerCase()!==p.t.trim().toLowerCase()?p.pn:'';

/* ---------- state ---------- */
const fresh=()=>({car:null,goal:null,budget:60000,sys:[],parts:[],opt:{}});
let st=fresh();
const ui={q:'',cat:'all',brand:'',fitf:'fits',sort:'rec',page:1,carForm:false,shared:null,clearArm:0,qDirty:false};

function load(o){
  if(!o||typeof o!=='object') return false;
  const src=o.plan&&typeof o.plan==='object'?o.plan:o;
  const n=fresh();
  if(GOAL[src.goal]) n.goal=src.goal;
  if(Number.isFinite(+src.budget)&&+src.budget>0) n.budget=Math.min(BMAX,Math.max(BMIN,Math.round(+src.budget/2500)*2500));
  if(Array.isArray(src.sys)) n.sys=src.sys.filter(k=>VH.CATS[k]);
  if(Array.isArray(src.parts)) n.parts=[...new Set(src.parts.map(x=>Array.isArray(x)?x[0]:x).filter(h=>BYH[h]))];
  if(src.opt&&typeof src.opt==='object') for(const h of n.parts){const x=src.opt[h];if(!x)continue;const p=BYH[h];const v=p.v.find(y=>String(y.id)===String(x.v));n.opt[h]={v:v?v.id:p.v[0].id,q:Math.min(QMAX,Math.max(1,parseInt(x.q)||1))}}
  const c=src.car||o.car; if(c&&typeof c==='object'&&c.make&&c.model&&c.ch) n.car={make:String(c.make),model:String(c.model),ch:String(c.ch),en:String(c.en||''),year:String(c.year||'')};
  if(!n.sys.length&&n.goal) n.sys=[...GOAL[n.goal][3]];
  st=n; return true;
}
const sameCar=(a,b)=>!!a&&!!b&&a.make===b.make&&a.model===b.model&&a.ch===b.ch&&String(a.year||'')===String(b.year||'');
const label=c=>VH.garage.label(c);
const fitOf=p=>st.car?VH.fit(p,st.car):null;

/* line items with variant + qty */
function lines(){return st.parts.map(h=>{const p=BYH[h];if(!p)return null;const o=st.opt[h]||{};const v=p.v.find(x=>x.id==o.v)||p.v[0];const q=o.q||1;return {h,p,v,q,sub:v.p*q,fit:fitOf(p),cat:CATKEYS.find(k=>p.c[0]===k)||p.c.find(k=>CATKEYS.includes(k))||p.c[0]||'accessories'}}).filter(Boolean)}
const total=L=>L.reduce((a,l)=>a+l.sub,0);
const qty=L=>L.reduce((a,l)=>a+l.q,0);

/* ---------- build code, link, summary ---------- */
function codeObj(){const o={goal:st.goal,budget:st.budget,sys:st.sys,parts:st.parts};const opt={};for(const h of st.parts){const x=st.opt[h];if(x&&(x.q>1||x.v!==BYH[h].v[0].id))opt[h]=x}if(Object.keys(opt).length)o.opt=opt;if(st.car)o.car=st.car;return {plan:o}}
const code=()=>VH.buildCode(codeObj());
const link=()=>location.origin+location.pathname+'#'+code();
function summary(L=lines()){
  const g=st.goal?GOAL[st.goal][1]:'Custom';
  const rows=L.map(l=>`• ${l.p.t}${l.p.v.length>1?' ('+l.v.t+')':''}${l.q>1?' ×'+l.q:''}: ${VH.money(l.sub)}${l.fit==='no'?' [not listed for this car]':l.fit==='warn'?' [check fitment]':''}`);
  return `Build plan${st.car?' for '+label(st.car):''}\nGoal: ${g} · Budget: ${rand(st.budget)}\n\n${rows.length?rows.join('\n'):'No parts picked yet'}\n\nTotal: ${VH.money(total(L))} (${qty(L)} item${qty(L)===1?'':'s'})\nBuild link: ${link()}`;
}

/* ---------- persistence ---------- */
function save(){
  LS.set('planDraft',codeObj().plan);
  const empty=!st.parts.length&&!st.goal&&!st.car;
  try{history.replaceState(null,'',empty?location.pathname+location.search:'#'+code())}catch(e){}
}
function commit(){save();drawBrowser();drawSheet();drawBar();drawQuoteSum();drawGoals()}

/* ---------- smooth jump (Lenis-aware) ---------- */
function go(el){el=typeof el==='string'?document.getElementById(el):el;if(!el)return;if(VH.lenis)VH.lenis.scrollTo(el,{offset:-90});else el.scrollIntoView({behavior:RM?'auto':'smooth',block:'start'})}

/* ---------- 01 car ---------- */
function drawCar(){
  const box=$('#pb-car-body'), g=VH.garage.list();
  const n=st.car?P.filter(p=>VH.fit(p,st.car)==='ok').length:0;
  const inGarage=st.car&&g.some(c=>sameCar(c,st.car));
  let h='';
  if(st.car){
    h+=`<div class="pb-carnow"><span class="pb-carico" aria-hidden="true"><svg viewBox="0 0 32 20"><path d="M2 14v-3l3-1 4-5h10l5 5 5 1v3"/><circle cx="8" cy="15" r="2.5"/><circle cx="24" cy="15" r="2.5"/><path d="M10.5 15h11"/></svg></span>
      <div class="pb-carnm"><b>${esc(label(st.car))}</b><span class="mono">${esc(st.car.ch)}${st.car.en?' · '+esc(st.car.en):''} · ${n} part${n===1?'':'s'} listed for it</span></div>
      <button type="button" class="btn btn-sm" data-pb="carform" aria-expanded="${ui.carForm}">${ui.carForm?'Close':'Change car'}</button></div>`;
    if(!inGarage) h+=`<div class="notice pb-note"><span>${ui.shared?'This build was shared for this car.':'This car isn\'t in My Garage yet.'}</span><button type="button" class="red link-u" data-pb="cargarage">Add it to My Garage</button></div>`;
  }
  if(g.length>(st.car&&inGarage?1:0)||(!st.car&&g.length)){
    h+=`<div class="pb-garage"><span class="mono">My Garage</span><div class="pb-gl">${g.map((c,i)=>`<button type="button" class="pb-gc" data-pb-car="${i}" aria-pressed="${sameCar(c,st.car)}"><b>${esc(c.model)}</b><span class="mono">${esc(c.ch)}${c.year?' · '+esc(c.year):''}</span></button>`).join('')}</div></div>`;
  }
  if(!st.car||ui.carForm){
    h+=`<div class="pb-ffw">${!st.car?'<p class="pb-ffh">Choose your car so we only show parts listed for it.</p>':'<p class="pb-ffh">Add another car</p>'}${VH.fitmentForm('pb-ff',true)}</div>`;
    if(!st.car) h+=`<p class="pb-skip mono">Just browsing? Skip this and every part shows, with fitment marked “check”.</p>`;
  } else h+=`<button type="button" class="pb-skip mono link-u" data-pb="nocar">Plan without a car</button>`;
  box.innerHTML=h;
  const f=$('#pb-ff'); if(f) VH.bindFitmentForm(f,()=>{});
}

/* ---------- 02 goal & budget ---------- */
function drawGoals(){
  const pool=st.car?P.filter(p=>VH.fit(p,st.car)!=='no'):P;
  $('#pb-goals').innerHTML=GOALS.map(([k,n,d,sys])=>{const on=st.goal===k;const c=pool.filter(p=>p.c.some(x=>sys.includes(x))).length;
    return `<button type="button" class="pb-goal" role="radio" aria-checked="${on}" data-pb-goal="${k}"><span class="pb-gk mono">${on?'Selected':'Goal'}</span><b>${n}</b><span class="pb-gd">${d}</span><span class="pb-gs mono">${sys.map(VH.catName).map(s=>s.replace(/ &.*| Upgrades| Parts/,'')).join(' · ')}</span><span class="pb-gc2 mono">${c} part${c===1?'':'s'}${st.car?' for your car':''}</span></button>`}).join('');
}
function drawBudget(){
  $('#pb-b').value=st.budget; $('#pb-bv').textContent=rand(st.budget)+(st.budget>=BMAX?'+':'');
  const pct=(st.budget-BMIN)/(BMAX-BMIN)*100; $('#pb-b').style.setProperty('--p',pct+'%');
  $('.pb-bq').innerHTML=[25000,50000,100000,150000,250000].map(v=>`<button type="button" class="chip" data-pb-bud="${v}" aria-pressed="${st.budget===v}">${rand(v).replace(',000','k')}</button>`).join('');
}

/* ---------- 03 browser ---------- */
function baseList(){
  let L=ui.q.trim()?VH.searchAll(ui.q):P.slice();
  if(st.car&&ui.fitf!=='all') L=L.filter(p=>{const f=VH.fit(p,st.car);return ui.fitf==='ok'?f==='ok':f!=='no'});
  return L;
}
const inCat=(p,cat)=>cat==='all'?true:cat==='goal'?p.c.some(x=>st.sys.includes(x)):p.c.includes(cat);
function drawBrowser(){
  const base=baseList();
  if(ui.cat==='goal'&&!st.sys.length) ui.cat='all';
  const cnt=k=>base.filter(p=>inCat(p,k)).length;
  const chips=[['all','All']].concat(st.sys.length?[['goal',st.goal?'For '+GOAL[st.goal][1]:'Your systems']]:[]).concat(CATKEYS.map(k=>[k,VH.catName(k)]));
  $('#pb-sys').innerHTML=chips.map(([k,n])=>{const c=cnt(k);if(!c&&k!==ui.cat&&k!=='all')return '';return `<button type="button" class="pb-chip${k==='goal'?' g':''}" data-pb-cat="${k}" aria-pressed="${ui.cat===k}">${esc(n)}<i>${c}</i></button>`}).join('');
  const byCat=base.filter(p=>inCat(p,ui.cat));
  const bc={}; byCat.forEach(p=>bc[p.b]=(bc[p.b]||0)+1);
  if(ui.brand&&!bc[ui.brand]) bc[ui.brand]=0;
  $('#pb-brand').innerHTML=`<option value="">All brands (${byCat.length})</option>`+Object.entries(bc).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).map(([b,c])=>`<option value="${esc(b)}"${b===ui.brand?' selected':''}>${esc(b)} (${c})</option>`).join('');
  let L=ui.brand?byCat.filter(p=>p.b===ui.brand):byCat;
  const rank=new Map(L.map((p,i)=>[p.h,i]));
  const fr={ok:0,warn:1,no:2};
  const s=ui.sort;
  L=L.slice().sort(s==='pa'?(a,b)=>a.p-b.p:s==='pd'?(a,b)=>b.p-a.p:s==='new'?(a,b)=>String(b.date).localeCompare(String(a.date)):
    (a,b)=>((fr[fitOf(a)]??1)-(fr[fitOf(b)]??1))||((st.sys.length?(a.c.some(x=>st.sys.includes(x))?0:1)-(b.c.some(x=>st.sys.includes(x))?0:1):0))||(ui.q?rank.get(a.h)-rank.get(b.h):String(b.date).localeCompare(String(a.date))));
  const shown=L.slice(0,ui.page*PAGE);
  $('#pb-count').textContent=`${L.length} part${L.length===1?'':'s'}${ui.q.trim()?` for “${ui.q.trim()}”`:''}${st.car&&ui.fitf!=='all'?' · '+(ui.fitf==='ok'?'confirmed for':'listed for')+' your '+st.car.model:''}`;
  $('#pb-res').innerHTML=shown.map(p=>{const on=st.parts.includes(p.h);const f=fitOf(p);
    return `<li class="pb-it${on?' on':''}${f==='no'?' nofit':''}"><a class="pb-im" href="product.html?h=${esc(p.h)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${p.img[0]?`<img src="${VH.img(p.img[0],240)}" alt="" width="120" height="120" loading="lazy">`:''}</a>
      <div class="pb-ib"><span class="pb-ibr mono">${esc(p.b)}</span><a class="pb-it-t" href="product.html?h=${esc(p.h)}" target="_blank" rel="noopener">${esc(p.t)}</a>
      <div class="pb-im2"><b class="mono">${p.pmax>p.p?'From ':''}${VH.money(p.p)}</b>${VH.fitHTML(p,st.car)||''}${p.v.length>1?`<span class="mono pb-opts">${p.v.length} options</span>`:''}</div></div>
      <button type="button" class="pb-add" data-pb-add="${esc(p.h)}" aria-pressed="${on}" aria-label="${on?'Remove':'Add'} ${esc(p.t)} ${on?'from':'to'} build">${on?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>Added</span>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Add</span>'}</button></li>`}).join('');
  const left=L.length-shown.length;
  $('#pb-more').innerHTML=left>0?`<button type="button" class="btn btn-sm" data-pb="more">Show ${Math.min(PAGE,left)} more <span class="mono">(${left} left)</span></button>`:'';
  if(!L.length){const q=ui.q.trim()||(ui.cat!=='all'&&ui.cat!=='goal'?VH.catName(ui.cat):'');
    $('#pb-res').innerHTML=`<li class="pb-empty"><p><b>Nothing matches${q?` “${esc(q)}”`:''}${st.car&&ui.fitf!=='all'?' for your '+esc(st.car.model):''}.</b> ${ui.brand||ui.cat!=='all'||ui.q||ui.fitf!=='all'?'Try clearing a filter, or':'We can'} source parts we don't list.</p><div class="row">${ui.brand||ui.cat!=='all'||ui.q||(st.car&&ui.fitf!=='all')?'<button type="button" class="btn btn-sm" data-pb="reset">Clear filters</button>':''}<a class="btn btn-sm btn-tq" href="source.html?q=${encodeURIComponent((q||'Parts')+(st.car?' for '+label(st.car):''))}">Source it for me</a></div></li>`}
  $('.pb-qx').hidden=!ui.q;
}

/* ---------- 04 build sheet ---------- */
const ICO={
  x:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  cart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11h11l2-8H6.3"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
  link:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  pdf:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>',
  cube:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/></svg>',
  save:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 10 12 3.5l9.5 6.5V21h-3.2v-9H5.7v9H2.5z"/></svg>',
  wa:'<svg viewBox="0 0 24 24" aria-hidden="true" class="f"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>',
  mail:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>'
};
function studioCar(){const c=st.car;if(!c)return null;const ch=c.ch.toUpperCase();if(/G8[0-3]/.test(ch))return 'g82';if(/G87/.test(ch))return 'g87';return null}
function meterHTML(L,compact){
  const t=total(L), b=st.budget, over=t>b&&b<BMAX, pct=Math.min(100,b?t/b*100:0);
  return `<div class="pb-mt${over?' over':''}"><div class="pb-mt-n"><span><em class="mono">Spent</em><b>${VH.money(t)}</b></span><span><em class="mono">${over?'Over by':'Remaining'}</em><b>${over?VH.money(t-b):b>=BMAX?'Open':VH.money(b-t)}</b></span></div>
    <div class="pb-mt-bar" role="meter" aria-label="Budget used" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(t/b*100)}"><i style="width:${pct}%"></i></div>
    ${compact?'':`<div class="pb-mt-f mono"><span>${Math.round(t/b*100)}% of ${rand(b)}${b>=BMAX?'+':''}</span><span>${qty(L)} item${qty(L)===1?'':'s'}</span></div>`}</div>`;
}
function drawSheet(){
  const L=lines(), t=total(L), over=t>st.budget&&st.budget<BMAX;
  $('#pb-sh-eb').textContent=`Build sheet · ${st.goal?GOAL[st.goal][1]:'Custom'}`;
  $('#pb-sh-car').innerHTML=st.car?esc(label(st.car)):'<button type="button" class="link-u" data-pb-go="pb-car">Set your car</button> to check fitment';
  const nNo=L.filter(l=>l.fit==='no').length, nW=L.filter(l=>l.fit==='warn').length;
  $('#pb-meter').innerHTML=meterHTML(L)+(over?`<div class="pb-warn" role="alert"><b>Over budget by ${VH.money(t-st.budget)}.</b> Remove a part, pick a cheaper option or raise the budget.</div>`:'')
    +(nNo?`<div class="pb-warn"><b>${nNo} part${nNo>1?'s aren\'t':' isn\'t'} listed for your ${esc(st.car.model)}.</b> Marked in red below. Swap ${nNo>1?'them':'it'} or ask us to confirm.</div>`:'')
    +(nW?`<p class="pb-info mono">${nW} part${nW>1?'s':''} to check: the listing doesn't name your chassis. We confirm on your VIN.</p>`:'');
  if(!L.length){
    $('#pb-list').innerHTML=`<div class="pb-none"><p><b>No parts yet.</b> Search or browse on the left${st.car?'':' (set your car first for fitment)'}, or let us suggest a starter build for your goal.</p><div class="row"><button type="button" class="btn btn-sm" data-pb-go="pb-parts">Find parts</button><button type="button" class="btn btn-sm btn-tq" data-pb="auto">Suggest a build</button></div></div>`;
  } else {
    const groups=[]; for(const l of L){let g=groups.find(x=>x.k===l.cat);if(!g){g={k:l.cat,L:[]};groups.push(g)}g.L.push(l)}
    groups.sort((a,b)=>CATKEYS.indexOf(a.k)-CATKEYS.indexOf(b.k));
    $('#pb-list').innerHTML=groups.map(g=>`<section class="pb-grp"><h3 class="mono"><span>${esc(VH.catName(g.k))}</span><em>${VH.money(total(g.L))}</em></h3><ul>${g.L.map(l=>{const p=l.p;
      return `<li class="pb-ln${l.fit==='no'?' nofit':''}"><a class="pb-lim" href="product.html?h=${esc(p.h)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">${p.img[0]?`<img src="${VH.img(p.img[0],120)}" alt="" width="52" height="52" loading="lazy">`:''}</a>
        <div class="pb-lb"><a class="pb-lt" href="product.html?h=${esc(p.h)}" target="_blank" rel="noopener">${esc(p.t)}</a>
        ${p.v.length>1?`<label class="sr" for="pv-${esc(p.h)}">Option for ${esc(p.t)}</label><select class="pb-var" id="pv-${esc(p.h)}" data-pb-var="${esc(p.h)}">${p.v.map(v=>`<option value="${v.id}"${v.id===l.v.id?' selected':''}>${esc(v.t)} · ${rand(v.p)}</option>`).join('')}</select>`:''}
        <div class="pb-lm">${l.fit?`<span class="pb-lf ${l.fit}">${{ok:'✓ Fits',warn:'! Check fitment',no:'✕ Not listed for your car'}[l.fit]}</span>`:''}
          <div class="pb-qty" role="group" aria-label="Quantity for ${esc(p.t)}"><button type="button" data-pb-q="${esc(p.h)}" data-d="-1" aria-label="Decrease quantity"${l.q<=1?' disabled':''}>−</button><output aria-live="polite">${l.q}</output><button type="button" data-pb-q="${esc(p.h)}" data-d="1" aria-label="Increase quantity"${l.q>=QMAX?' disabled':''}>+</button></div>
          <b class="mono pb-lp">${VH.money(l.sub)}</b></div></div>
        <button type="button" class="pb-rm" data-pb-rm="${esc(p.h)}" aria-label="Remove ${esc(p.t)}">${ICO.x}</button></li>`}).join('')}</ul></section>`).join('')
      +`<div class="pb-tot"><span class="mono">Total · ${qty(L)} item${qty(L)===1?'':'s'}</span><b>${VH.money(t)}</b></div><p class="pb-fine mono">Live catalogue prices incl. VAT. Fitting not included. Fitment confirmed on a VIN check.</p>`;
  }
  const sc=studioCar(); const has=L.length>0;
  $('#pb-acts').innerHTML=`<button type="button" class="btn btn-red pb-a-cart" data-pb="cart"${has?'':' disabled'}>${ICO.cart}Add all to cart</button>
    <button type="button" class="btn pb-a-quote" data-pb-go="pb-quote">${ICO.mail}Get a quote</button>
    <div class="pb-a-row">
      <a class="pb-ab" data-wa="plan" target="_blank" rel="noopener" href="${VH.waLink('Hi VagHaus, please quote my build.\n\n'+summary(L))}">${ICO.wa}<span>WhatsApp</span></a>
      <button type="button" class="pb-ab" data-pb="copy">${ICO.link}<span>Copy link</span></button>
      <button type="button" class="pb-ab" data-pb="print">${ICO.pdf}<span>PDF</span></button>
      <a class="pb-ab" href="studio.html#${VH.buildCode(sc?{car:sc,parts:st.parts}:{parts:st.parts})}">${ICO.cube}<span>Studio</span></a>
      <button type="button" class="pb-ab" data-pb="save">${ICO.save}<span>Save</span></button>
    </div>
    <div class="pb-code"><span class="mono">Build code</span><code title="${esc(code())}">${esc(code().slice(0,28))}…</code></div>
    ${has||st.goal?`<button type="button" class="pb-clear mono" data-pb="clear">${ui.clearArm?'Tap again to clear the build':'Clear build'}</button>`:''}`;
  const sv=LS.get('plans',[]).slice(0,4);
  $('#pb-saved').innerHTML=sv.length?`<details><summary class="mono">Saved builds (${sv.length})</summary><ul>${sv.map(x=>`<li><span><b>${esc(x.name)}</b><em class="mono">${x.n} parts · ${VH.money(x.total)}</em></span><a class="btn btn-sm" href="plan.html#${esc(x.code)}">Open</a></li>`).join('')}</ul></details>`:'';
}

/* ---------- mobile totals bar ---------- */
let barHide=false;
function drawBar(){
  const L=lines(), b=$('#pb-bar');
  b.classList.toggle('on',L.length>0&&!barHide);
  if(!L.length){b.innerHTML='';return}
  const t=total(L), over=t>st.budget&&st.budget<BMAX;
  b.innerHTML=`<div class="pb-bar-in frost"><div class="pb-bar-t"><span class="mono">${qty(L)} item${qty(L)===1?'':'s'} · ${over?'<em>over budget</em>':Math.round(t/st.budget*100)+'% of budget'}</span><b>${VH.money(t)}</b><div class="pb-bar-m${over?' over':''}"><i style="width:${Math.min(100,t/st.budget*100)}%"></i></div></div><button type="button" class="btn btn-sm btn-red" data-pb-go="pb-sheet">View build</button></div>`;
}

/* ---------- 05 quote ---------- */
function drawQuoteSum(){
  const L=lines();
  $('#pb-q-sum').innerHTML=`<div class="pb-qs"><span class="mono">Sending with your request</span><dl><div><dt>Car</dt><dd>${st.car?esc(label(st.car)):'Not set'}</dd></div><div><dt>Goal</dt><dd>${st.goal?GOAL[st.goal][1]:'Custom'}</dd></div><div><dt>Budget</dt><dd>${rand(st.budget)}${st.budget>=BMAX?'+':''}</dd></div><div><dt>Parts</dt><dd>${qty(L)} item${qty(L)===1?'':'s'} · ${VH.money(total(L))}</dd></div></dl><button type="button" class="link-u mono" data-pb-go="pb-sheet">Edit build</button></div>`;
  const ci=$('#pf-car'); if(ci&&!ui.qDirty) ci.value=st.car?label(st.car):'';
}
function bindForm(){
  const f=$('#pb-form'); if(!f) return;
  $('#pf-car').addEventListener('input',()=>{ui.qDirty=true});
  f.addEventListener('submit',e=>{e.preventDefault();let ok=true;
    $$('[required]',f).forEach(i=>{const v=i.value.trim();const bad=!v||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(v))||(i.type==='tel'&&v.replace(/\D/g,'').length<9);i.setAttribute('aria-invalid',bad);const er=i.closest('.field')?.querySelector('.err');if(er)er.textContent=bad?(!v?'Required':i.type==='email'?'Enter a valid email':'Enter a valid phone number'):'';if(bad&&ok){ok=false;i.focus()}});
    if(!ok) return;
    const L=lines(), sum=summary(L);
    const data=Object.assign(Object.fromEntries(new FormData(f).entries()),{
      goal:st.goal?GOAL[st.goal][1]:'Custom', budget:rand(st.budget), items:String(qty(L)), total:VH.money(total(L)),
      parts:L.map(l=>`${l.p.t}${l.p.v.length>1?' ('+l.v.t+')':''} ×${l.q}${pnOf(l.p)?' · '+pnOf(l.p):''} · ${VH.money(l.sub)}`).join('\n')||'None picked', build_link:link()});
    const btn=f.querySelector('[type=submit]'); btn.disabled=true; btn.textContent='Sending…';
    VH.sendForm('plan',data,{summary:sum,subject:st.car?label(st.car):'Build plan'}).then(res=>{
      btn.disabled=false; btn.textContent='Send build for a quote';
      const ok_=document.createElement('div'); ok_.className='form-ok pb-ok'; ok_.setAttribute('role','status');
      ok_.innerHTML=VH.formOkHTML('plan',res,data,'Hi VagHaus, please quote my build.\n\n'+sum)+`<button type="button" class="btn btn-sm pb-again" data-pb="again">Send another request</button>`;
      f.after(ok_); f.hidden=true; VH.track('plan_quote',{items:L.length,total:total(L)}); go(ok_);
    });
  });
}

/* ---------- print sheet ---------- */
function drawPrint(){
  const L=lines(), logo=$('.hdr .logo svg')?.outerHTML||'<b>VAGHAUS PERFORMANCE</b>';
  const d=new Date().toLocaleDateString('en-ZA',{day:'2-digit',month:'short',year:'numeric'});
  const groups=[]; for(const l of L){let g=groups.find(x=>x.k===l.cat);if(!g){g={k:l.cat,L:[]};groups.push(g)}g.L.push(l)}
  groups.sort((a,b)=>CATKEYS.indexOf(a.k)-CATKEYS.indexOf(b.k));
  let i=0;
  $('#pb-print').innerHTML=`<div class="pr"><div class="pr-bar"></div><header class="pr-hd">${logo}<div class="pr-meta">Build plan<b>${d}</b>VH-07 · Plan a build</div></header>
    <h1 class="pr-t">${st.car?esc(label(st.car)):'Build plan'}<span>.</span></h1>
    <div class="pr-tags"><span>Goal: ${st.goal?GOAL[st.goal][1]:'Custom'}</span><span>Budget: ${rand(st.budget)}${st.budget>=BMAX?'+':''}</span><span>${qty(L)} item${qty(L)===1?'':'s'}</span>${st.car?`<span>${esc(st.car.ch)}${st.car.en?' · '+esc(st.car.en):''}</span>`:''}</div>
    <h2>Parts</h2>${L.length?`<table class="pr-parts"><thead><tr><th>#</th><th>Part</th><th>Option</th><th>Qty</th><th>Price</th></tr></thead>${groups.map(g=>`<tbody><tr class="pr-g"><td colspan="5">${esc(VH.catName(g.k))}</td></tr>${g.L.map(l=>`<tr><td>${String(++i).padStart(2,'0')}</td><td>${esc(l.p.t)}<small>${esc(l.p.b)}${pnOf(l.p)?` · ${l.p.pnRef?'REF':'P/N'} ${esc(pnOf(l.p))}`:''}${l.fit==='no'?' · NOT LISTED FOR THIS CAR':l.fit==='warn'?' · CHECK FITMENT':''}</small></td><td>${l.p.v.length>1?esc(l.v.t):'Standard'}</td><td>${l.q}</td><td>${VH.money(l.sub)}</td></tr>`).join('')}</tbody>`).join('')}</table>
    <div class="pr-tot"><span>Total incl. VAT</span><b>${VH.money(total(L))}</b></div>`:'<p class="pr-empty">No parts picked yet.</p>'}
    <h2>Notes</h2><p class="pr-n">Prices from the live VagHaus catalogue on ${d}. Fitting not included. Fitment is confirmed on a VIN check before you order.</p>
    <h2>Open this build</h2><p class="pr-link">${esc(link())}</p>
    <h2>Contact</h2><div class="pr-contact"><div><span>WhatsApp / phone</span>${esc(VH.phone)}</div><div><span>Email</span>${esc(VH.email)}</div><div><span>Hours</span>Mon–Fri 09:00–18:30</div></div></div>`;
}

/* ---------- actions ---------- */
function toggle(h){const p=BYH[h];if(!p)return;
  if(st.parts.includes(h)){st.parts=st.parts.filter(x=>x!==h);delete st.opt[h];VH.toast('Removed · '+p.t.slice(0,44))}
  else{st.parts.push(h);VH.toast('Added to build · '+p.t.slice(0,40)+(p.t.length>40?'…':''));VH.track('plan_add',{handle:h})}
  commit();
}
function autoFill(){
  if(!st.car){VH.toast('Set your car first so we only suggest parts that fit');go('pb-car');return}
  const sys=st.goal?GOAL[st.goal][3]:st.sys;
  if(!sys.length){VH.toast('Pick a goal first');go('pb-goal');return}
  let t=total(lines()); const add=[];
  for(const k of sys){
    if(st.parts.some(h=>BYH[h].c.includes(k))) continue;
    const c=P.filter(p=>p.c.includes(k)&&VH.fit(p,st.car)==='ok'&&!st.parts.includes(p.h)&&!add.includes(p.h)).sort((a,b)=>a.p-b.p);
    if(!c.length) continue;
    const mid=c[Math.min(c.length-1,Math.floor(c.length/3))];
    const pick=t+mid.p<=st.budget||st.budget>=BMAX?mid:c.filter(p=>t+p.p<=st.budget).pop();
    if(pick){add.push(pick.h);t+=pick.p}
  }
  if(!add.length){VH.toast(st.parts.length?'Your build already covers what fits in your budget':'No parts confirmed for your car in these systems within budget. Try search, or ask us to source.');return}
  st.parts.push(...add); VH.track('plan_auto',{n:add.length}); VH.toast(`Added ${add.length} part${add.length>1?'s':''}. Swap anything you like.`); commit();
}
async function copyLink(){
  const u=link();
  try{await navigator.clipboard.writeText(u);VH.toast('Build link copied')}
  catch(e){const t=document.createElement('textarea');t.value=u;t.setAttribute('readonly','');t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}t.remove();VH.toast(ok?'Build link copied':'Copy failed. The link is in your address bar.')}
  VH.track('plan_copy');
}
function saveBuild(){
  const L=lines(); const pl=LS.get('plans',[]); const c=code();
  const name=(st.car?label(st.car):'Build')+' · '+(st.goal?GOAL[st.goal][1]:'Custom');
  const i=pl.findIndex(x=>x.code===c); if(i>=0) pl.splice(i,1);
  pl.unshift({name,n:qty(L),total:total(L),code:c}); LS.set('plans',pl.slice(0,8));
  VH.toast('Saved to My Garage'); drawSheet();
}

function onClick(e){
  const t=e.target;
  const goEl=t.closest('[data-pb-go]'); if(goEl){go(goEl.dataset.pbGo);return}
  const add=t.closest('[data-pb-add]'); if(add){toggle(add.dataset.pbAdd);return}
  const rm=t.closest('[data-pb-rm]'); if(rm){toggle(rm.dataset.pbRm);return}
  const q=t.closest('[data-pb-q]'); if(q){const h=q.dataset.pbQ;const o=st.opt[h]||{v:BYH[h].v[0].id,q:1};o.q=Math.min(QMAX,Math.max(1,o.q+ +q.dataset.d));st.opt[h]=o;commit();return}
  const g=t.closest('[data-pb-goal]'); if(g){const k=g.dataset.pbGoal;if(st.goal===k){st.goal=null;st.sys=[];ui.cat='all'}else{st.goal=k;st.sys=[...GOAL[k][3]];ui.cat='goal';VH.track('plan_goal',{goal:k})}ui.page=1;drawGoals();commit();return}
  const bud=t.closest('[data-pb-bud]'); if(bud){st.budget=+bud.dataset.pbBud;drawBudget();commit();return}
  const cat=t.closest('[data-pb-cat]'); if(cat){ui.cat=cat.dataset.pbCat;ui.page=1;drawBrowser();return}
  const car=t.closest('[data-pb-car]'); if(car){VH.garage.save(VH.garage.list(),+car.dataset.pbCar);return}
  const a=t.closest('[data-pb]'); if(!a) return; const k=a.dataset.pb;
  if(k==='carform'){ui.carForm=!ui.carForm;drawCar();if(ui.carForm)$('#pb-ff-mk')?.focus()}
  else if(k==='nocar'){st.car=null;ui.carForm=false;drawCar();commit()}
  else if(k==='cargarage'){VH.garage.add(st.car);VH.toast('Added to My Garage')}
  else if(k==='auto') autoFill();
  else if(k==='more'){ui.page++;drawBrowser()}
  else if(k==='qclear'){ui.q='';$('#pb-q').value='';ui.page=1;drawBrowser();$('#pb-q').focus()}
  else if(k==='reset'){ui.q='';$('#pb-q').value='';ui.cat='all';ui.brand='';if(ui.fitf==='ok')ui.fitf='fits';else if(ui.fitf==='fits'&&st.car)ui.fitf='all';$('#pb-fitf').value=ui.fitf;ui.page=1;drawBrowser()}
  else if(k==='cart'){const L=lines();if(!L.length)return;VH.cart.addMany(L.map(l=>({h:l.h,vid:l.v.id,q:l.q})));VH.track('plan_cart',{n:L.length})}
  else if(k==='copy') copyLink();
  else if(k==='print'){drawPrint();VH.track('plan_pdf');window.print()}
  else if(k==='save') saveBuild();
  else if(k==='clear'){if(!ui.clearArm){ui.clearArm=1;drawSheet();clearTimeout(ui._ct);ui._ct=setTimeout(()=>{ui.clearArm=0;drawSheet()},3500);return}
    ui.clearArm=0;const car=st.car,b=st.budget;st=fresh();st.car=car;st.budget=b;ui.cat='all';ui.page=1;VH.toast('Build cleared');drawGoals();commit()}
  else if(k==='again'){const f=$('#pb-form');$('.pb-ok')?.remove();f.hidden=false;f.reset();ui.qDirty=false;drawQuoteSum();go('pb-quote')}
}

/* ---------- init ---------- */
function init(){
  const hc=location.hash.length>4?VH.readCode(location.hash):null;
  if(hc&&load(hc)) ui.shared=true; else load(LS.get('planDraft',null));
  if(!st.car) st.car=VH.garage.active();
  if(st.sys.length) ui.cat='goal';
  if(VH.q('q')){ui.q=VH.q('q');$('#pb-q').value=ui.q}
  drawCar(); drawGoals(); drawBudget(); drawBrowser(); drawSheet(); drawBar(); drawQuoteSum(); save();

  document.addEventListener('click',e=>{if(e.target.closest('#pb,#pb-quote,#pb-bar,.pb-head'))onClick(e)});
  let qt; $('#pb-q').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{ui.q=e.target.value;ui.page=1;drawBrowser();if(ui.q.trim().length>2)VH.track('plan_search',{q:ui.q.trim()})},140)});
  $('#pb-q').addEventListener('keydown',e=>{if(e.key==='Escape'&&ui.q){ui.q='';e.target.value='';drawBrowser()}});
  $('#pb-brand').addEventListener('change',e=>{ui.brand=e.target.value;ui.page=1;drawBrowser()});
  $('#pb-fitf').addEventListener('change',e=>{ui.fitf=e.target.value;ui.page=1;drawBrowser()});
  $('#pb-sort').addEventListener('change',e=>{ui.sort=e.target.value;ui.page=1;drawBrowser()});
  const r=$('#pb-b'); r.addEventListener('input',()=>{st.budget=+r.value;drawBudget();drawSheet();drawBar();drawQuoteSum()}); r.addEventListener('change',save);
  document.addEventListener('change',e=>{const v=e.target.closest('[data-pb-var]');if(!v)return;const h=v.dataset.pbVar;const o=st.opt[h]||{q:1};o.v=+v.value||v.value;st.opt[h]=o;commit()});
  document.addEventListener('vh:garage',()=>{const a=VH.garage.active();if(a){st.car=a;ui.carForm=false}ui.shared=false;ui.page=1;drawCar();commit()});
  addEventListener('hashchange',()=>{const c=location.hash.length>4?VH.readCode(location.hash):null;if(c&&load(c)){ui.shared=true;ui.cat=st.sys.length?'goal':'all';ui.page=1;if(!st.car)st.car=VH.garage.active();drawCar();drawGoals();drawBudget();commit();go('pb-sheet');VH.toast('Build loaded')}});
  addEventListener('beforeprint',drawPrint);
  bindForm();
  // hide the mobile totals bar while the sheet, quote or footer is on screen
  const vis=new Set(); const io=new IntersectionObserver(es=>{es.forEach(x=>x.isIntersecting?vis.add(x.target):vis.delete(x.target));const h=vis.size>0;if(h!==barHide){barHide=h;drawBar()}},{rootMargin:'0px 0px -15% 0px'});
  ['#pb-sheet','#pb-quote','.foot'].forEach(s=>{const el=$(s);if(el)io.observe(el)});
  VH.track('plan_view',{shared:!!ui.shared});
}
init();
