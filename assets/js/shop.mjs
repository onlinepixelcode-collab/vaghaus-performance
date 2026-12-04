/* VH-02 · VH-03 · VH-04 · VH-05 — listing engine (shop all, platform, chassis, category) */
const VH=window.VH; const {$,$$,P,CATS,LS}=VH;
const root=$('[data-listing]'); if(root) init(root);

function init(root){
  const fixed={mk:root.dataset.make||null, c:root.dataset.cat||null, ch:root.dataset.ch||null};
  const qp=new URLSearchParams(location.search);
  if(root.dataset.param==='c' && qp.get('c')) fixed[root.dataset.kind]=qp.get('c');
  if(root.dataset.kind==='ch' && fixed.ch) fixed.ch=fixed.ch.toUpperCase();
  const st={q:qp.get('q')||'', mk:qp.get('mk')?qp.get('mk').split(','):[], c:qp.get('cat')?qp.get('cat').split(','):[], ch:[], b:[], mat:[], fit:qp.get('fit')==='1', sale:qp.get('sale')==='1', min:0, max:0, sort:qp.get('sort')||'featured', view:LS.get('view','grid'), n:24};
  // base set for this page
  const base=P.filter(p=>(!fixed.mk||p.mk.includes(fixed.mk))&&(!fixed.c||p.c.includes(fixed.c))&&(!fixed.ch||p.ch.map(x=>x.toUpperCase()).includes(fixed.ch)||p.en.map(x=>x.toUpperCase()).includes(fixed.ch)));
  pageHead(fixed,base);
  const hi=Math.ceil(Math.max(0,...base.map(p=>p.p))/1000)*1000||1000; st.max=hi;
  const grid=$('.pgrid',root), side=$('.filters',root), cnt=$('[data-count]',root), chips=$('.act-chips',root), more=$('[data-more]',root), sortS=$('#sort',root);
  sortS.value=st.sort;
  // facets
  const facet=(key,label,vals,fmt=v=>v)=>{ if(vals.length<2) return ''; return `<fieldset class="fset"><legend>${label}</legend><div class="fopts${vals.length>8?' long':''}">${vals.map(([v,n])=>`<label class="check"><input type="checkbox" name="${key}" value="${VH.esc(v)}"${st[key].includes(v)?' checked':''}><span>${VH.esc(fmt(v))}</span><em>${n}</em></label>`).join('')}</div>${vals.length>8?'<button type="button" class="link-u mono fmore">Show all</button>':''}</fieldset>`};
  const count=(f)=>{const m=new Map();base.forEach(p=>f(p).forEach(v=>m.set(v,(m.get(v)||0)+1)));return [...m].sort((a,b)=>b[1]-a[1])};
  side.innerHTML=`<div class="fhead"><span class="h3">Filters</span><button type="button" class="btn btn-sm" data-clear>Clear</button><button type="button" class="btn-ico frost fclose" aria-label="Close filters" data-fclose>✕</button></div>
   <div class="field"><label for="fq">Search in results</label><input class="inp" id="fq" type="search" value="${VH.esc(st.q)}" placeholder="Part, P/N or chassis code"></div>
   <label class="check sw"><input type="checkbox" id="ffit"${st.fit?' checked':''}><span>Fits my car only</span></label>
   <p class="mono fitnote" data-fitnote></p>
   <label class="check sw"><input type="checkbox" id="fsale"${st.sale?' checked':''}><span>On sale</span></label>
   ${fixed.mk?'':facet('mk','Make',count(p=>p.mk))}
   ${fixed.c?'':facet('c','System',count(p=>p.c),VH.catName)}
   ${fixed.ch?'':facet('ch','Chassis / engine',count(p=>p.ch.concat(p.en)))}
   ${facet('b','Brand',count(p=>[p.b]))}
   ${facet('mat','Material',count(p=>p.mat))}
   <fieldset class="fset"><legend>Max price</legend><input type="range" id="fmax" min="0" max="${hi}" step="500" value="${st.max}" aria-label="Maximum price"><div class="mono prow"><span>R 0</span><output id="fmaxo">${VH.money(st.max)}</output></div></fieldset>`;
  const fitnote=$('[data-fitnote]',side);
  function apply(){
    const car=VH.garage.active();
    fitnote.innerHTML=car?`Showing for <b>${VH.esc(VH.garage.label(car))}</b>`:`<button type="button" class="link-u red" data-open="garage">Add your car</button> to filter by fitment`;
    let L=base.filter(p=>{
      if(st.q){const t=(p.t+' '+p.pn+' '+p.ch.join(' ')+' '+p.en.join(' ')+' '+p.b).toLowerCase();if(!st.q.toLowerCase().split(/\s+/).every(w=>t.includes(w)))return false}
      if(st.mk.length&&!st.mk.some(v=>p.mk.includes(v)))return false;
      if(st.c.length&&!st.c.some(v=>p.c.includes(v)))return false;
      if(st.ch.length&&!st.ch.some(v=>p.ch.includes(v)||p.en.includes(v)))return false;
      if(st.b.length&&!st.b.includes(p.b))return false;
      if(st.mat.length&&!st.mat.some(v=>p.mat.includes(v)))return false;
      if(st.sale&&!(p.cp>p.p))return false;
      if(p.p>st.max)return false;
      if(st.fit&&car&&VH.fit(p,car)==='no')return false;
      return true});
    const fr={ok:0,warn:1,no:2,null:1};
    const S={featured:(a,b)=>(car?fr[VH.fit(a,car)]-fr[VH.fit(b,car)]:0)||(b.img.length>0)-(a.img.length>0)||b.date.localeCompare(a.date),
      'price-asc':(a,b)=>a.p-b.p,'price-desc':(a,b)=>b.p-a.p,newest:(a,b)=>b.date.localeCompare(a.date),az:(a,b)=>a.t.localeCompare(b.t)};
    L.sort(S[st.sort]||S.featured);
    cnt.textContent=`${L.length} part${L.length===1?'':'s'}`;
    root.classList.toggle('list-view',st.view==='list'); $$('[data-view]',root).forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===st.view));
    grid.innerHTML=L.length?L.slice(0,st.n).map(p=>VH.card(p)).join(''):empty();
    more.hidden=L.length<=st.n; more.textContent=`Load more · ${L.length-st.n} left`;
    $$('.pcard',grid).forEach((c,i)=>{c.style.animationDelay=Math.min(i,12)*30+'ms'});
    // chips
    const ch=[]; if(st.q)ch.push(['q',st.q,'“'+st.q+'”']); if(st.fit)ch.push(['fit',1,'Fits my car']); if(st.sale)ch.push(['sale',1,'On sale']);
    ['mk','c','ch','b','mat'].forEach(k=>st[k].forEach(v=>ch.push([k,v,k==='c'?VH.catName(v):v])));
    if(st.max<hi)ch.push(['max',hi,'≤ '+VH.money(st.max)]);
    chips.innerHTML=ch.map(([k,v,l])=>`<button class="chip x" data-rm="${k}" data-v="${VH.esc(v)}">${VH.esc(l)} <span aria-hidden="true">✕</span><span class="sr">Remove filter</span></button>`).join('');
    const u=new URL(location.href); ['q','fit','sale','sort','mk','cat'].forEach(k=>u.searchParams.delete(k));
    if(st.q)u.searchParams.set('q',st.q); if(st.fit)u.searchParams.set('fit','1'); if(st.sale)u.searchParams.set('sale','1'); if(st.sort!=='featured')u.searchParams.set('sort',st.sort); if(st.mk.length)u.searchParams.set('mk',st.mk.join(',')); if(st.c.length)u.searchParams.set('cat',st.c.join(','));
    history.replaceState(null,'',u); VH.track('view_item_list',{n:L.length});
  }
  function empty(){
    const what=fixed.c?VH.catName(fixed.c):fixed.ch||fixed.mk||'that';
    return `<div class="empty card" style="grid-column:1/-1"><span class="mono red">NO MATCH · ${VH.esc(what)}</span><h3 class="h3" style="margin:12px 0">Nothing listed for that yet.</h3><p>We source parts that aren't on the site — locally and internationally. Tell us what you need, or use Ask VagHaus.</p><div class="row"><a class="btn btn-red" href="source.html?q=${encodeURIComponent(st.q||what)}">Source it for me</a><button class="btn btn-tq" data-ai>Ask VagHaus</button>${base.length?'<button class="btn" data-clear>Clear filters</button>':''}</div></div>`}
  side.addEventListener('change',e=>{const t=e.target;
    if(t.id==='ffit'){st.fit=t.checked;if(st.fit&&!VH.garage.active()){VH.open('garage')}}
    else if(t.id==='fsale')st.sale=t.checked;
    else if(t.name&&st[t.name]){st[t.name]=$$(`input[name="${t.name}"]:checked`,side).map(i=>i.value)}
    st.n=24;apply()});
  side.addEventListener('input',e=>{if(e.target.id==='fmax'){st.max=+e.target.value;$('#fmaxo').textContent=VH.money(st.max);apply()}if(e.target.id==='fq'){st.q=e.target.value.trim();clearTimeout(st._t);st._t=setTimeout(apply,180)}});
  side.addEventListener('click',e=>{const m=e.target.closest('.fmore');if(m){m.previousElementSibling.classList.toggle('open');m.textContent=m.previousElementSibling.classList.contains('open')?'Show less':'Show all'}});
  root.addEventListener('click',e=>{
    const rm=e.target.closest('[data-rm]'); if(rm){const k=rm.dataset.rm,v=rm.dataset.v;if(k==='q'){st.q='';$('#fq').value=''}else if(k==='fit'){st.fit=false;$('#ffit').checked=false}else if(k==='sale'){st.sale=false;$('#fsale').checked=false}else if(k==='max'){st.max=hi;$('#fmax').value=hi;$('#fmaxo').textContent=VH.money(hi)}else{st[k]=st[k].filter(x=>x!==v);const i=$(`input[name="${k}"][value="${CSS.escape(v)}"]`,side);if(i)i.checked=false}apply();return}
    if(e.target.closest('[data-clear]')){Object.assign(st,{q:'',mk:[],c:[],ch:[],b:[],mat:[],fit:false,sale:false,max:hi});$$('input[type=checkbox]',side).forEach(i=>i.checked=false);$('#fq').value='';$('#fmax').value=hi;$('#fmaxo').textContent=VH.money(hi);apply();return}
    const v=e.target.closest('[data-view]'); if(v){st.view=v.dataset.view;LS.set('view',st.view);apply();return}
    if(e.target.closest('[data-more]')){st.n+=24;apply();return}
    if(e.target.closest('[data-fopen]')){side.classList.add('on');document.body.classList.add('noscroll');$('#fq').focus();return}
    if(e.target.closest('[data-fclose]')){side.classList.remove('on');document.body.classList.remove('noscroll');$('[data-fopen]',root).focus()}
  });
  sortS.addEventListener('change',()=>{st.sort=sortS.value;apply()});
  document.addEventListener('vh:garage',apply);
  apply();
}

/* page header content for platform / chassis / category pages */
function pageHead(fixed,base){
  const t=$('[data-ph-title]'), s=$('[data-ph-sub]'), chipsEl=$('[data-ph-chips]'), ghost=$('[data-ph-ghost]'), crumb=$('[data-ph-crumb]');
  if(fixed.ch){
    const code=fixed.ch; const mods=[];Object.entries(VH.VEHICLES).forEach(([mk,ms])=>Object.entries(ms).forEach(([md,g])=>g.forEach(x=>{if(x[0].toUpperCase()===code||String(x[1]).toUpperCase().split('/').includes(code))mods.push([mk,md,x])})));
    document.title=`${code} parts | VagHaus Performance`;
    if(t)t.textContent=code; if(ghost)ghost.textContent=code;
    if(s)s.textContent=mods.length?mods.map(m=>`${m[0]==='Mercedes-Benz'?'Mercedes':m[0]} ${m[1]} (${m[2][2]})`).join(' · '):'Parts listed for this chassis / engine code.';
    if(crumb&&mods[0])crumb.innerHTML=`<a href="${{'Volkswagen':'volkswagen','Audi':'audi','BMW':'bmw','Mercedes-Benz':'mercedes'}[mods[0][0]]}.html">${mods[0][0]}</a>`;
    if(chipsEl&&mods.length)chipsEl.innerHTML=mods.map(m=>`<button class="chip" data-setcar='${VH.esc(JSON.stringify({make:m[0],model:m[1],ch:m[2][0],en:m[2][1],year:''}))}'>Set ${VH.esc(m[1])} as my car</button>`).join('');
  }
  if(fixed.c && !fixed.mk){
    const n=VH.catName(fixed.c); if(t) document.title=`${n} | VagHaus Performance`; if(t)t.textContent=n; if(ghost)ghost.textContent=(CATS[fixed.c]||{}).s||n;
    const blurb={aero:'Front lips, splitters, diffusers, spoilers, side skirts and grilles — OEM+ to full aero.',carbon:'Pre-preg and dry carbon trim, covers and interior pieces.',intakes:'Cold air intakes, turbo inlets and induction kits.',exhausts:'Cat-backs, valved systems, downpipes and tips.',turbo:'Intercoolers, charge pipes and turbo upgrades.',ecu:'bootmod3 tunes, iDrive performance software and flash tools.',packages:'VagHaus S100 performance packages — matched parts, one price.',suspension:'Coilovers, springs and lowering kits.',brakes:'Big brake kits, pads and discs.',wheels:'Forged and flow-formed wheels — sourced to order.',tyres:'Performance tyres — sourced to order.',ethanol:'Flex-fuel kits and E85/E95 solutions.',lighting:'Tail lights, headlights and lighting upgrades.',interior:'Steering wheels, paddles, seat covers and cabin upgrades.',accessories:'Guards, braces, plates and the small parts that finish a build.',dot:'DOT-marked parts.'}[fixed.c];
    const tc=$("[data-ph-title-c]");if(tc)tc.textContent=n;
    if(s)s.textContent=(blurb||'')+(base.length?'':' Nothing listed right now — we source to order.');
    if(chipsEl){const m=new Map();base.forEach(p=>p.ch.forEach(c=>m.set(c,(m.get(c)||0)+1)));chipsEl.innerHTML=[...m].sort((a,b)=>b[1]-a[1]).slice(0,14).map(([c,n])=>`<a class="chip" href="chassis.html?c=${encodeURIComponent(c)}">${c} <em>${n}</em></a>`).join('')}
  }
  if(fixed.mk && chipsEl && !fixed.ch){
    const ms=VH.VEHICLES[fixed.mk]||{}; const seen=new Set(); const out=[];
    Object.entries(ms).forEach(([md,g])=>g.forEach(x=>{if(seen.has(x[0]))return;seen.add(x[0]);const n=P.filter(p=>p.ch.includes(x[0])).length;out.push(`<a class="chip" href="chassis.html?c=${encodeURIComponent(x[0])}">${x[0]} <em>${n}</em></a>`)}));
    chipsEl.innerHTML=out.join('');
  }
  $$('[data-ph-count]').forEach(e=>e.textContent=base.length);
  document.addEventListener('click',e=>{const b=e.target.closest('[data-setcar]');if(b){VH.garage.add(JSON.parse(b.dataset.setcar));VH.toast('Car saved to My Garage')}});
}
