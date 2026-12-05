/* VagHaus Performance — core runtime (every page). Sheet VH-00 */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const LS={get(k,d){try{const v=localStorage.getItem('vh-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('vh-'+k,JSON.stringify(v))}catch(e){}}};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const P=window.VH_PRODUCTS||[], CATS=window.VH_CATS||{};
const BYH=Object.fromEntries(P.map(p=>[p.h,p]));

const VH=window.VH={$,$$,LS,RM,FINE,P,CATS,BYH,
  store:'https://vaghausperformance.co.za',
  wa:'27636912618', phone:'063 691 2618', phoneIntl:'+27 63 691 2618',
  email:'info@vaghausperformance.co.za',
  freeShip:null, // client sets a free-shipping threshold (R) — bar hidden until then
  insta:'https://www.instagram.com/vaghaus_sa/', tiktok:'https://www.tiktok.com/@vaghaus_sa'
};

/* ---------- helpers ---------- */
VH.money=n=>{const v=Math.round(Number(n)*100)/100;const [i,d]=v.toFixed(2).split('.');return 'R '+i.replace(/\B(?=(\d{3})+(?!\d))/g,',')+'.'+d};
VH.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
VH.img=(u,w)=>u?(u+(u.includes('?')?'&':'?')+'width='+(w||600)):'';
VH.track=(e,d)=>{(window.dataLayer=window.dataLayer||[]).push(Object.assign({event:'vh_'+e},d||{}));};
VH.waLink=t=>'https://wa.me/'+VH.wa+'?text='+encodeURIComponent(t);
VH.toast=(t)=>{let el=$('.toast');if(!el){el=document.createElement('div');el.className='toast frost';el.setAttribute('role','status');document.body.appendChild(el)}el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),2600)};
VH.q=k=>new URLSearchParams(location.search).get(k);
VH.catName=c=>(CATS[c]||{}).n||c;

/* ---------- trading hours (SAST) ---------- */
VH.hours=function(){
  const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Africa/Johannesburg'}));
  const d=now.getDay(), m=now.getHours()*60+now.getMinutes();
  const open=d>=1&&d<=5&&m>=540&&m<1110;
  let next='';
  if(!open){ let nd=d, add=0; if(d>=1&&d<=5&&m<540){next='today at 09:00'} else { do{nd=(nd+1)%7;add++}while(nd===0||nd===6); next=(add===1?'tomorrow':['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][nd])+' at 09:00'; } }
  return {open,next,label:open?'Open now · until 18:30':'Closed · opens '+next};
};

/* ---------- vehicles (My Garage) ---------- */
VH.VEHICLES={
 'BMW':{'M2':[['F87','N55/S55','2016-2021'],['G87','S58','2023+']],'M3':[['E90/E92/E93','S65','2008-2013'],['F80','S55','2014-2018'],['G80','S58','2021+'],['G81 Touring','S58','2022+']],'M4':[['F82','S55','2014-2020'],['G82','S58','2021+']],
   'M5':[['F90','S63','2018-2024']],'X3M / X4M':[['F97/F98','S58','2019+']],'X5M / X6M':[['F95/F96','S63','2020+']],'M340i':[['G20','B58','2019+']],'M240i':[['F22','B58','2017-2021'],['G42','B58','2022+']],'M440i':[['G22','B58','2020+']],
   '330i / 320i':[['G20','B48','2019+']],'3 Series':[['F30','N20/B48/B58','2012-2019']],'M135i':[['F40','B48','2019+']],'M140i':[['F20','B58','2016-2019']],'135i / 235i':[['F20/F22','N55','2012-2016']],'X6':[['G06','B58','2020+']]},
 'Volkswagen':{'Golf R':[['MK7/MK7.5','EA888','2014-2020'],['MK8','EA888','2022+']],'Golf GTI':[['MK5','EA113','2005-2009'],['MK6','EA888','2009-2013'],['MK7/MK7.5','EA888','2013-2020'],['MK8','EA888','2021+']],'Golf R32':[['MK5','VR6','2005-2009']],'Golf':[['MK4','1.8T','1999-2005'],['MK7','EA211','2013-2020']],'Polo GTI':[['6C','1.8 TFSI','2015-2017']],'Up GTI':[['AA','1.0 TSI','2018+']],'Tiguan R':[['AD1','EA888','2021+']],'Scirocco':[['137','1.4 TFSI','2008-2017']]},
 'Audi':{'RS3':[['8P','2.5 TFSI','2011-2012'],['8V','2.5 TFSI','2015-2020'],['8Y','2.5 TFSI','2022-2024'],['8Y.5','2.5 TFSI','2025+']],'S3':[['8P','2.0 TFSI','2006-2012'],['8V','EA888','2013-2020'],['8Y','EA888','2021+']],'TT RS':[['8J','2.5 TFSI','2009-2014']],'TT':[['8J','EA888','2006-2014'],['8S','EA888','2015-2023']],'A3':[['8Y','EA888','2021+']],'A4 / A5':[['B8/B9','EA888','2008+']],'RSQ3':[['F3','2.5 TFSI','2019+']],'R8':[['42','V8/V10','2007-2015']]},
 'Mercedes-Benz':{'A45 AMG':[['W176','M133','2013-2018'],['W177','M139','2020+']],'A35 AMG':[['W177','M260','2019+']],'A250 / A220':[['W177','M260','2019+']],'A180 / A200':[['W177','M282','2018+']],'CLA45 AMG':[['C118','M139','2020+']],'CLA35 / CLA250':[['C118','M260','2020+']],'C63 AMG':[['W204','M156','2008-2014'],['W205','M177','2015-2021'],['W206','M139l','2023+']],'G63 AMG':[['W464','M177','2018+']]}
};
VH.splitCh=s=>s.split(/\//).map(x=>x.trim().replace(/ Touring/,'')).flatMap(x=>/^[A-Z]\d{2}$/.test(x)?[x]:[x]).concat(s.includes('/')&&/^[EFG]\d{2}\/[EFG]?\d{2}/.test(s)?[]:[]);
function expandCh(car){
  // "E90/E92/E93" -> [E90,E92,E93]; "F97/F98" -> [...]; "MK7/MK7.5" -> [MK7,MK7.5]
  const out=[]; car.ch.split('/').forEach(x=>{x=x.replace(' Touring','').trim(); if(/^\d{2}$/.test(x)) x=car.ch[0]+x; out.push(x.toUpperCase())}); return out;
}
VH.garage={
  list(){return LS.get('garage',[])}, active(){const g=this.list(), i=LS.get('garageActive',0);return g[i]||null},
  save(list,ai){LS.set('garage',list);LS.set('garageActive',ai??0);VH.renderGarage();document.dispatchEvent(new CustomEvent('vh:garage'))},
  add(car){const g=this.list();const i=g.findIndex(c=>c.make===car.make&&c.model===car.model&&c.ch===car.ch&&c.year===car.year);if(i>=0){this.save(g,i)}else{g.push(car);this.save(g,g.length-1)}VH.track('fitment_set',car)},
  remove(i){const g=this.list();g.splice(i,1);this.save(g,0)}, clear(){LS.set('garageActive',-1);VH.renderGarage();document.dispatchEvent(new CustomEvent('vh:garage'))},
  label(c){return c?`${c.make==='Mercedes-Benz'?'Mercedes':c.make} ${c.model} ${c.ch} ${c.year||''}`.trim():''}
};
// fitment: 'ok' | 'warn' | 'no' | null(no car)
VH.fit=function(p,car){
  car=car===undefined?VH.garage.active():car; if(!car) return null;
  const chs=expandCh(car), ens=String(car.en||'').toUpperCase().split('/');
  const pch=p.ch.map(x=>x.toUpperCase()), pen=p.en.map(x=>x.toUpperCase());
  if(pch.some(x=>chs.includes(x))) return 'ok';
  if(pen.length && pen.some(x=>ens.includes(x))) return 'ok';
  if(!p.mk.length) return 'warn';
  if(!p.mk.includes(car.make)) return 'no';
  if(pch.length||pen.length) return 'no';
  const mdl=car.model.toUpperCase();
  if(p.mdl&&p.mdl.length){ return p.mdl.some(m=>mdl.includes(m.toUpperCase())||m.toUpperCase().includes(mdl.split(' ')[0]))?'warn':'no'; }
  return 'warn';
};
VH.fitHTML=function(p,car){const f=VH.fit(p,car);if(!f)return '';const t={ok:['✓','Fits your car'],warn:['!','Check fitment'],no:['✕',"Doesn't fit"]}[f];return `<span class="fit ${f}"><i aria-hidden="true">${t[0]}</i>${t[1]}</span>`};

/* ---------- cart (Shopify cart permalink checkout) ---------- */
VH.cart={
  items(){return LS.get('cart',[])},
  save(it){LS.set('cart',it);VH.renderCart();VH.updateCounts()},
  add(h,vid,qty=1,silent){const p=BYH[h];if(!p)return;const v=vid?p.v.find(x=>x.id==vid):p.v[0];const it=this.items();const e=it.find(x=>x.vid==v.id);if(e)e.q+=qty;else it.push({h,vid:v.id,q:qty});this.save(it);VH.track('add_to_cart',{handle:h,variant:v.id,price:v.p,qty});if(!silent){VH.toast('Added · '+p.t.slice(0,48)+(p.t.length>48?'…':''));VH.openCart()}},
  addMany(list){list.forEach(x=>this.add(x.h,x.vid,x.q||1,true));VH.toast(list.length+' parts added to your cart');VH.openCart()},
  setQ(vid,q){let it=this.items();const e=it.find(x=>x.vid==vid);if(!e)return;e.q=Math.max(0,q);it=it.filter(x=>x.q>0);this.save(it)},
  lines(){return this.items().map(x=>{const p=BYH[x.h];if(!p)return null;const v=p.v.find(y=>y.id==x.vid)||p.v[0];return {p,v,q:x.q,sub:v.p*x.q}}).filter(Boolean)},
  total(){return this.lines().reduce((a,l)=>a+l.sub,0)},
  count(){return this.items().reduce((a,x)=>a+x.q,0)},
  checkoutURL(code){const l=this.items();if(!l.length)return VH.store+'/cart';return VH.store+'/cart/'+l.map(x=>x.vid+':'+x.q).join(',')+(code?'?discount='+encodeURIComponent(code):'')}
};
VH.updateCounts=()=>{const n=VH.cart.count();$$('[data-cart-count]').forEach(e=>{e.textContent=n;e.dataset.n=n})};

/* ---------- compare + wishlist ---------- */
VH.compare={list(){return LS.get('compare',[])},toggle(h){let l=this.list();if(l.includes(h))l=l.filter(x=>x!==h);else{if(l.length>=4){VH.toast('Compare holds up to 4 parts');return}l.push(h)}LS.set('compare',l);VH.renderCompareTray();VH.toast(l.includes(h)?'Added to compare':'Removed from compare')}};
VH.wish={list(){return LS.get('wish',[])},toggle(h){let l=this.list();l=l.includes(h)?l.filter(x=>x!==h):l.concat(h);LS.set('wish',l);VH.toast(l.includes(h)?'Saved to wishlist':'Removed from wishlist');$$(`[data-wish="${h}"]`).forEach(b=>b.setAttribute('aria-pressed',l.includes(h)))}};

/* ---------- product card ---------- */
const ICO={
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
 cmp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 4v16M16 4v16M4 8h8M12 16h8"/></svg>',
 eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
};
VH.ICO=ICO;
VH.card=function(p,o={}){
  const sale=p.cp&&p.cp>p.p, from=p.pmax>p.p?'From ':'';
  const codes=(p.ch.length?p.ch:p.en).slice(0,4).map(c=>`<span class="code">${VH.esc(c)}</span>`).join('');
  const img=p.img[0], img2=p.img[1]||p.img[0];
  return `<article class="pcard tilt" data-h="${p.h}">
  <div class="ph" data-cursor="view">
    <img class="ph0" src="${VH.img(img,500)}" srcset="${VH.img(img,360)} 360w, ${VH.img(img,600)} 600w, ${VH.img(img,900)} 900w" sizes="(max-width:600px) 50vw, 300px" alt="${VH.esc(p.t)}" loading="lazy" decoding="async" width="600" height="600">
    <img class="bp" src="${VH.img(img2,500)}" alt="" aria-hidden="true" loading="lazy" decoding="async" width="600" height="600">
    <span class="marks"></span>
    <div class="tags">${sale?'<span class="chip red">Sale</span>':''}${p.mat[0]?`<span class="chip">${VH.esc(p.mat[0])}</span>`:''}</div>
    <div class="acts"><button class="frost" data-quick="${p.h}" aria-label="Quick view ${VH.esc(p.t)}">${ICO.eye}</button><button class="frost" data-cmp="${p.h}" aria-label="Compare ${VH.esc(p.t)}">${ICO.cmp}</button><button class="frost" data-wish="${p.h}" aria-pressed="${VH.wish.list().includes(p.h)}" aria-label="Save ${VH.esc(p.t)}">${ICO.heart}</button></div>
  </div>
  <div class="bd">
    <div class="pn"><span>${p.pnRef?'REF':'P/N'} ${VH.esc(p.pn)}</span><span>${VH.esc(p.b)}</span></div>
    <h3><a class="cover" href="product.html?h=${p.h}"></a>${VH.esc(p.t)}</h3>
    <div>${codes}</div>
    <div class="fitslot">${VH.fitHTML(p)}</div>
    <div class="ft"><span class="price">${from}${VH.money(p.p)}${sale?`<s>${VH.money(p.cp)}</s>`:''}</span>
    ${p.v.length>1?`<a class="add" href="product.html?h=${p.h}">Options</a>`:`<button class="add" data-add="${p.h}">Add</button>`}</div>
  </div></article>`;
};
VH.refreshFit=()=>{$$('.pcard').forEach(c=>{const p=BYH[c.dataset.h];const s=$('.fitslot',c);if(p&&s)s.innerHTML=VH.fitHTML(p)})};

/* ---------- delegated actions ---------- */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-add],[data-quick],[data-cmp],[data-wish],[data-open],[data-close],[data-ai],[data-wa]');
  if(!t) return;
  if(t.dataset.add){e.preventDefault();VH.cart.add(t.dataset.add,t.dataset.vid)}
  else if(t.dataset.quick){e.preventDefault();VH.quick(t.dataset.quick)}
  else if(t.dataset.cmp){e.preventDefault();VH.compare.toggle(t.dataset.cmp)}
  else if(t.dataset.wish){e.preventDefault();VH.wish.toggle(t.dataset.wish)}
  else if(t.dataset.open){e.preventDefault();VH.open(t.dataset.open)}
  else if(t.dataset.close!=null){e.preventDefault();VH.closeAll()}
  else if(t.dataset.ai!=null){e.preventDefault();VH.ai.open(t.dataset.ai||'')}
  else if(t.dataset.wa!=null){VH.track('whatsapp_click',{ctx:t.dataset.wa})}
});

/* ---------- overlays ---------- */
let lastFocus=null;
VH.open=function(id){
  VH.closeAll(true); const el=document.getElementById(id); if(!el) return; lastFocus=document.activeElement;
  el.classList.add('on'); el.setAttribute('aria-hidden','false'); $('#scrim')?.classList.add('on'); document.documentElement.style.overflow='hidden';
  if(id==='cart') VH.renderCart(); if(id==='garage') VH.renderGarage(); if(id==='search') setTimeout(()=>$('#sq')?.focus(),50);
  const f=el.querySelector('input,button,a,select'); if(f&&id!=='search') setTimeout(()=>f.focus(),60);
  VH.lenis&&VH.lenis.stop();
};
VH.closeAll=function(keep){
  $$('.drawer.on,.modal.on,.search.on,.ai-panel.on').forEach(el=>{el.classList.remove('on');el.setAttribute('aria-hidden','true')});
  $('#scrim')?.classList.remove('on'); document.documentElement.style.overflow=''; VH.lenis&&VH.lenis.start();
  if(!keep&&lastFocus) try{lastFocus.focus()}catch(e){}
};
VH.openCart=()=>VH.open('cart');
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') VH.closeAll();
  if((e.key==='k'&&(e.metaKey||e.ctrlKey))||(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName))){e.preventDefault();VH.open('search')}
  // focus trap
  if(e.key==='Tab'){const o=$('.drawer.on,.modal.on,.search.on,.ai-panel.on');if(!o)return;const f=$$('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]',o).filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],b=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}}
});

/* ---------- cart drawer ---------- */
VH.renderCart=function(){
  const b=$('#cart .dr-b'), f=$('#cart .dr-f'); if(!b) return;
  const L=VH.cart.lines(); const car=VH.garage.active();
  if(!L.length){ b.innerHTML=`<div class="empty"><p class="h3" style="margin-bottom:12px">Your cart is idling.</p><p>Pick your car, then shop parts that fit.</p><a class="btn btn-red" href="shop.html">Shop all parts</a></div>`; f.innerHTML=''; return; }
  b.innerHTML=L.map(l=>`<div class="citem"><img src="${VH.img(l.p.img[0],160)}" alt="" loading="lazy" width="72" height="72"><div><h4><a href="product.html?h=${l.p.h}">${VH.esc(l.p.t)}</a></h4><div class="mono" style="color:var(--meta)">${l.v.t!=='Default Title'?VH.esc(l.v.t)+' · ':''}${l.p.pnRef?'REF':'P/N'} ${VH.esc(l.p.pn)}</div><div style="margin:6px 0">${VH.fitHTML(l.p,car)||'<span class="fit warn"><i>!</i>Add your car to check fitment</span>'}</div><div class="qty"><button aria-label="Decrease" data-q="${l.v.id}" data-d="-1">−</button><span>${l.q}</span><button aria-label="Increase" data-q="${l.v.id}" data-d="1">+</button></div></div><div class="price">${VH.money(l.sub)}</div></div>`).join('')+completeBuild(L);
  const tot=VH.cart.total();
  const ship=VH.freeShip?`<div style="margin-bottom:14px"><div class="mono" style="margin-bottom:6px">${tot>=VH.freeShip?'Free delivery unlocked':VH.money(VH.freeShip-tot)+' to free delivery'}</div><div class="prog"><i style="width:${Math.min(100,tot/VH.freeShip*100)}%"></i></div></div>`:'';
  f.innerHTML=`${ship}<form class="row" id="promo" style="margin-bottom:14px;flex-wrap:nowrap"><label class="sr" for="promo-in">Promo code</label><input id="promo-in" class="inp" placeholder="Promo code (e.g. CBW)" value="${VH.esc(LS.get('promo',''))}" autocomplete="off" style="min-height:44px"><button class="btn btn-sm">Apply</button></form>
  <div class="row" style="justify-content:space-between;margin-bottom:6px"><span class="mono">Subtotal</span><span class="price" style="font-size:1.2rem">${VH.money(tot)}</span></div>
  <p class="mono" style="color:var(--meta);margin-bottom:14px">VAT incl. Delivery and promo codes are calculated at secure Shopify checkout.</p>
  <a class="btn btn-red" style="width:100%" href="${VH.cart.checkoutURL(LS.get('promo',''))}" data-checkout>Secure checkout <span class="k"></span></a>
  <div class="row" style="margin-top:10px;justify-content:space-between"><a class="btn btn-sm btn-ghost" href="cart.html">View cart</a><a class="btn btn-sm btn-ghost" href="${VH.waLink('Hi VagHaus, I\'d like help with my cart:\n'+L.map(l=>'• '+l.q+' × '+l.p.t+' — '+VH.money(l.sub)).join('\n'))}" target="_blank" rel="noopener" data-wa="cart">WhatsApp us</a></div>`;
};
function completeBuild(L){
  const car=VH.garage.active(); const inCart=new Set(L.map(l=>l.p.h));
  let sug=[]; if(car) sug=P.filter(p=>!inCart.has(p.h)&&VH.fit(p,car)==='ok').slice(0,3);
  else { const ch=new Set(L.flatMap(l=>l.p.ch)); sug=P.filter(p=>!inCart.has(p.h)&&p.ch.some(c=>ch.has(c))).slice(0,3); }
  if(!sug.length) return '';
  return `<div style="margin-top:22px"><div class="eyebrow" style="margin-bottom:10px">Complete the build</div>${sug.map(p=>`<div class="citem" style="grid-template-columns:56px 1fr auto"><img src="${VH.img(p.img[0],120)}" alt="" width="56" height="56" style="width:56px;height:56px" loading="lazy"><div><h4 style="font-size:.84rem"><a href="product.html?h=${p.h}">${VH.esc(p.t)}</a></h4><span class="price" style="font-size:.8rem">${VH.money(p.p)}</span></div><button class="btn btn-sm" data-add="${p.h}" aria-label="Add ${VH.esc(p.t)}">+</button></div>`).join('')}</div>`;
}
document.addEventListener('click',e=>{const q=e.target.closest('[data-q]');if(q){const it=VH.cart.items().find(x=>x.vid==q.dataset.q);if(it)VH.cart.setQ(it.vid,it.q+ +q.dataset.d)}
  if(e.target.closest('[data-checkout]')) VH.track('begin_checkout',{value:VH.cart.total()});});
document.addEventListener('submit',e=>{if(e.target.id==='promo'){e.preventDefault();const v=$('#promo-in').value.trim().toUpperCase();LS.set('promo',v);VH.renderCart();VH.toast(v?`Code ${v} will be applied at checkout`:'Code cleared')}});

/* ---------- garage drawer ---------- */
VH.renderGarage=function(){
  const car=VH.garage.active(), lbl=car?VH.garage.label(car):'Add your car';
  $$('[data-garage-label]').forEach(e=>e.textContent=lbl);
  $$('[data-garage-sub]').forEach(e=>e.textContent=car?'Shopping for':'My Garage');
  $$('[data-garage-dot]').forEach(e=>e.hidden=!car); $$('.garage-ico').forEach(e=>e.title=car?'My Garage · '+lbl:'My Garage');
  const b=$('#garage .dr-b'); if(!b) return;
  const list=VH.garage.list(), ai=LS.get('garageActive',0);
  b.innerHTML=`${list.length?`<div class="eyebrow" style="margin-bottom:10px">Saved cars</div><div style="display:grid;gap:8px;margin-bottom:22px">${list.map((c,i)=>`<div class="card row" style="padding:12px 14px;justify-content:space-between;flex-wrap:nowrap;${i===ai?'border-color:var(--red)':''}"><button style="text-align:left;flex:1" data-gsel="${i}"><b style="color:var(--h);display:block">${VH.esc(VH.garage.label(c))}</b><span class="mono" style="color:var(--meta)">${VH.esc(c.en)} ${i===ai?'· ACTIVE':''}</span></button><button class="x" aria-label="Remove ${VH.esc(VH.garage.label(c))}" data-gdel="${i}">✕</button></div>`).join('')}</div>`:''}
  <div class="eyebrow" style="margin-bottom:12px">${list.length?'Add another car':'Add your car'}</div>
  ${VH.fitmentForm('gf')}
  <div class="notice" style="margin-top:18px"><span>🔎</span><div><b>Not sure of your chassis?</b> Send us your VIN or registration and the team will confirm fitment. <a class="red link-u" href="${VH.waLink('Hi VagHaus, please help me confirm fitment. My VIN / registration is: ')}" target="_blank" rel="noopener" data-wa="vin">Send VIN on WhatsApp →</a></div></div>
  ${car?`<button class="btn btn-sm btn-ghost" style="margin-top:14px" data-gclear>Shop without a car</button>`:''}`;
  VH.bindFitmentForm($('#gf',b),()=>{VH.toast('Garage updated');VH.closeAll()});
};
document.addEventListener('click',e=>{const s=e.target.closest('[data-gsel]'),d=e.target.closest('[data-gdel]'),c=e.target.closest('[data-gclear]');
  if(s){VH.garage.save(VH.garage.list(),+s.dataset.gsel);VH.toast('Active car: '+VH.garage.label(VH.garage.active()))}
  if(d){VH.garage.remove(+d.dataset.gdel)} if(c){VH.garage.clear()}});
VH.fitmentForm=function(id,inline){
  const mk=Object.keys(VH.VEHICLES);
  return `<form id="${id}" class="fitform ${inline?'inline':''}" novalidate><div class="ff-grid">
   <div class="field"><label for="${id}-mk">Make</label><select class="sel" id="${id}-mk" name="mk" required><option value="">Make</option>${mk.map(m=>`<option>${m}</option>`).join('')}</select></div>
   <div class="field"><label for="${id}-md">Model</label><select class="sel" id="${id}-md" name="md" disabled required><option value="">Model</option></select></div>
   <div class="field"><label for="${id}-ch">Chassis</label><select class="sel" id="${id}-ch" name="ch" disabled required><option value="">Chassis</option></select></div>
   <div class="field"><label for="${id}-en">Engine</label><select class="sel" id="${id}-en" name="en" disabled><option value="">Engine</option></select></div>
   <div class="field"><label for="${id}-yr">Year</label><select class="sel" id="${id}-yr" name="yr" disabled><option value="">Year</option></select></div>
   <button class="btn btn-red ff-go" type="submit">Set car</button></div></form>`;
};
VH.bindFitmentForm=function(f,done){
  if(!f) return; const mk=f.mk, md=f.md, ch=f.ch, en=f.en, yr=f.yr;
  const opt=(s,arr,ph)=>{s.innerHTML=`<option value="">${ph}</option>`+arr.map(a=>`<option>${a}</option>`).join('');s.disabled=!arr.length};
  mk.onchange=()=>{opt(md,mk.value?Object.keys(VH.VEHICLES[mk.value]):[],'Model');opt(ch,[],'Chassis');opt(en,[],'Engine');opt(yr,[],'Year')};
  md.onchange=()=>{const g=(VH.VEHICLES[mk.value]||{})[md.value]||[];opt(ch,g.map(x=>x[0]),'Chassis');if(g.length===1){ch.value=g[0][0];ch.onchange()}};
  ch.onchange=()=>{const g=((VH.VEHICLES[mk.value]||{})[md.value]||[]).find(x=>x[0]===ch.value);if(!g){opt(en,[],'Engine');opt(yr,[],'Year');return}
    opt(en,[g[1]],'Engine');en.value=g[1];const [a,b]=g[2].split('-');const y0=+a.replace('+',''),y1=b?+b:new Date().getFullYear()+1;const ys=[];for(let y=y1;y>=y0;y--)ys.push(y);opt(yr,ys,'Year')};
  f.onsubmit=e=>{e.preventDefault();if(!mk.value||!md.value||!ch.value){VH.toast('Choose make, model and chassis');(!mk.value?mk:!md.value?md:ch).focus();return}
    VH.garage.add({make:mk.value,model:md.value,ch:ch.value,en:en.value,year:yr.value});done&&done()};
};

/* ---------- quick view ---------- */
VH.quick=function(h){
  const p=BYH[h]; if(!p) return; let m=$('#quick'); const b=$('.qv-b',m);
  b.innerHTML=`<div class="qv"><div class="qv-img"><img src="${VH.img(p.img[0],900)}" alt="${VH.esc(p.t)}" width="900" height="900"></div><div class="qv-info"><div class="mono" style="color:var(--meta)">${p.pnRef?'REF':'P/N'} ${VH.esc(p.pn)} · ${VH.esc(p.b)}</div><h3 class="h3" style="margin:10px 0 14px;text-transform:none;font-family:var(--f-body);font-weight:700;letter-spacing:0">${VH.esc(p.t)}</h3><div>${p.ch.concat(p.en).map(c=>`<span class="code">${VH.esc(c)}</span>`).join('')}</div><div style="margin:12px 0">${VH.fitHTML(p)||''}</div><p class="price" style="font-size:1.5rem">${p.pmax>p.p?'From ':''}${VH.money(p.p)}</p><p style="font-size:.92rem">${VH.esc(p.d.slice(0,260))}${p.d.length>260?'…':''}</p><div class="row">${p.v.length>1?`<a class="btn btn-red" href="product.html?h=${p.h}">Choose options</a>`:`<button class="btn btn-red" data-add="${p.h}">Add to cart</button>`}<a class="btn btn-tq" href="product.html?h=${p.h}">Full spec sheet</a></div></div></div>`;
  VH.open('quick');
};

/* ---------- compare tray ---------- */
VH.renderCompareTray=function(){
  let t=$('#cmp-tray'); const l=VH.compare.list();
  if(!t){t=document.createElement('div');t.id='cmp-tray';t.className='frost';t.setAttribute('role','region');t.setAttribute('aria-label','Compare tray');document.body.appendChild(t)}
  t.classList.toggle('on',l.length>0);
  t.innerHTML=`<span class="mono">Compare ${l.length}/4</span>${l.map(h=>BYH[h]?`<img src="${VH.img(BYH[h].img[0],100)}" alt="${VH.esc(BYH[h].t)}" width="40" height="40">`:'').join('')}<a class="btn btn-sm btn-red" href="compare.html">Compare</a><button class="btn btn-sm btn-ghost" data-cmpclear>Clear</button>`;
};
document.addEventListener('click',e=>{if(e.target.closest('[data-cmpclear]')){LS.set('compare',[]);VH.renderCompareTray()}});

/* ---------- search ---------- */
const SYN={exhaust:'exhausts',intake:'intakes',induction:'intakes',tune:'ecu',tuning:'ecu',remap:'ecu',software:'ecu',coilover:'suspension',coilovers:'suspension',springs:'suspension',brake:'brakes',wheel:'wheels',rims:'wheels',spoiler:'aero',wing:'aero',lip:'aero',splitter:'aero',diffuser:'aero',e85:'ethanol',flex:'ethanol',intercooler:'turbo',merc:'mercedes',vw:'volkswagen'};
function searchIndex(q,lim=12){
  q=q.trim().toLowerCase(); if(!q) return [];
  const terms=q.split(/\s+/).map(t=>SYN[t]&&!/^(vw|merc)$/.test(t)?t:t);
  return P.map(p=>{const hay=(p.t+' '+p.pn+' '+p.ch.join(' ')+' '+p.en.join(' ')+' '+p.b+' '+p.c.map(VH.catName).join(' ')).toLowerCase();let s=0;for(const t of terms){if(!hay.includes(t))return null;s+=p.t.toLowerCase().includes(t)?2:1;if(p.ch.some(c=>c.toLowerCase()===t)||p.en.some(c=>c.toLowerCase()===t))s+=3}return {p,s}}).filter(Boolean).sort((a,b)=>b.s-a.s).slice(0,lim).map(x=>x.p);
}
// fuzzy fallback: if a term matches nothing, try its synonym (exhaust -> exhausts category etc.)
function searchAll(q){ let r=searchIndex(q,500); if(r.length) return r;
  const t=q.trim().toLowerCase().split(/\s+/).map(w=>SYN[w]||w.replace(/s$/,'')).join(' '); return t!==q.trim().toLowerCase()?searchIndex(t,500):r }
VH.searchAll=searchAll;
VH.searchIndex=searchIndex;
function hl(t,q){let s=VH.esc(t);q.trim().split(/\s+/).filter(x=>x.length>1).forEach(w=>{s=s.replace(new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig'),'<mark>$1</mark>')});return s}
function bindSearch(){
  const inp=$('#sq'), out=$('#sres'); if(!inp) return; let hi=-1;
  let cat='';
  const CATS=()=>[...new Set(P.flatMap(p=>p.c))].filter(c=>VH.catName(c)&&VH.catName(c)!==c||true);
  const sysLink=c=>c==='ecu'?'ecu.html':c==='ethanol'?'ethanol.html':`category.html?c=${c}`;
  const run=()=>{const q=inp.value; hi=-1; const qt=q.trim();
    if(!qt){cat='';const cs=CATS().map(c=>[c,P.filter(p=>p.c.includes(c)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,10);
      out.innerHTML=`<div class="grp">Popular searches</div><div class="sq-pop">${['G80','S58','B58','RS3 8Y','W177','Golf R MK8','Ethanol','bootmod3'].map(x=>`<button class="code" data-sq="${x}">${x}</button>`).join('')}</div>
      <div class="grp">Systems &amp; parts</div><div class="sq-sys">${cs.map(([c,n])=>`<a href="${sysLink(c)}"><b>${VH.esc(VH.catName(c))}</b><small class="mono">${n} parts</small></a>`).join('')}</div>
      <div class="grp">Plan a build</div><div class="sq-acts"><a href="plan.html"><b>Plan a build</b><small>Pick a goal, add parts by system, get a build code</small></a><a href="studio.html"><b>Open the Studio</b><small>See paint, wheels and parts in 3D</small></a><a href="source.html"><b>Source it for me</b><small>Can't find it? We'll find it</small></a></div>`;return}
    const all=searchAll(q); const nl=qt.split(/\s+/).length>=4||/\?|want|need|budget|which|what|fit/i.test(q);
    const counts={}; all.forEach(p=>p.c.forEach(c=>counts[c]=(counts[c]||0)+1));
    if(cat&&!counts[cat]) cat='';
    const list=(cat?all.filter(p=>p.c.includes(cat)):all), shown=list.slice(0,12);
    const terms=qt.toLowerCase().split(/\s+/);
    const sysHits=CATS().filter(c=>{const n=VH.catName(c).toLowerCase();return terms.some(t=>t.length>2&&(n.includes(t)||c.includes(t)||SYN[t]===c))}).slice(0,4);
    const brands=[...new Set(P.map(p=>p.b).filter(Boolean))].filter(b=>terms.some(t=>t.length>1&&b.toLowerCase().includes(t))).slice(0,4);
    const chips=Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,8);
    out.innerHTML=(nl?`<a href="#" data-ai="${VH.esc(q)}"><span style="width:56px;height:56px;border-radius:10px;background:var(--red);display:grid;place-items:center;color:#fff;font:700 .7rem var(--f-mono)">AI</span><span><b style="color:var(--h)">Ask VagHaus</b><br><span class="mono" style="color:var(--meta)">“${VH.esc(q)}”</span></span><span class="mono">↵</span></a>`:'')+
      (chips.length>1?`<div class="sq-chips" role="group" aria-label="Filter results by system"><button data-cat="" aria-pressed="${!cat}">All <i>${all.length}</i></button>${chips.map(([c,n])=>`<button data-cat="${c}" aria-pressed="${cat===c}">${VH.esc(VH.catName(c))} <i>${n}</i></button>`).join('')}</div>`:'')+
      (sysHits.length||brands.length?`<div class="grp">Systems &amp; brands</div><div class="sq-sys">${sysHits.map(c=>`<a href="${sysLink(c)}"><b>${VH.esc(VH.catName(c))}</b><small class="mono">System · ${P.filter(p=>p.c.includes(c)).length} parts</small></a>`).join('')}${brands.map(b=>`<a href="shop.html?q=${encodeURIComponent(b)}"><b>${VH.esc(b)}</b><small class="mono">Brand · ${P.filter(p=>p.b===b).length} parts</small></a>`).join('')}</div>`:'')+
      (shown.length?`<div class="grp">Parts · ${list.length}${cat?' in '+VH.esc(VH.catName(cat)):''}</div>`+shown.map(p=>`<a href="product.html?h=${p.h}"><img src="${VH.img(p.img[0],120)}" alt="" width="56" height="56" loading="lazy"><span><span style="color:var(--h)">${hl(p.t,q)}</span><br><span class="mono" style="color:var(--meta)">${p.pnRef?'REF':'P/N'} ${VH.esc(p.pn)} · ${p.ch.concat(p.en).slice(0,4).join(' · ')}</span></span><span class="price">${VH.money(p.p)}</span></a>`).join('')+
        (list.length>12?`<a class="sq-all" href="shop.html?q=${encodeURIComponent(qt)}${cat?'&c='+cat:''}"><span>View all ${list.length} results</span><span class="mono">→</span></a>`:'')+
        `<div class="sq-acts sq-acts-row"><a href="plan.html"><b>Plan a build</b><small>Add these parts to a build plan</small></a><a href="source.html?q=${encodeURIComponent(qt)}"><b>Not quite it?</b><small>We'll source it for you</small></a></div>`
      :`<div class="empty" style="margin:10px"><p class="h3">No exact match for “${VH.esc(q)}”.</p><p>Try a chassis code (G80, 8Y, W177), an engine (S58, B58, EA888) or a brand, or let us source it for you.</p><div class="row" style="justify-content:center"><a class="btn btn-sm btn-red" href="source.html?q=${encodeURIComponent(q)}">Source it for me</a><button class="btn btn-sm" data-ai="${VH.esc(q)}">Ask VagHaus</button></div></div>`);
    if(q.length>2) VH.track('search',{q});
  };
  inp.addEventListener('input',run); run();
  out.addEventListener('click',e=>{const b=e.target.closest('[data-sq]');if(b){inp.value=b.dataset.sq;run();inp.focus()}const c=e.target.closest('[data-cat]');if(c){cat=c.dataset.cat;run();inp.focus()}});
  inp.addEventListener('keydown',e=>{const a=$$('a',out);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();hi=(hi+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach((x,i)=>x.classList.toggle('hi',i===hi));a[hi]&&a[hi].scrollIntoView({block:'nearest'})}
    if(e.key==='Enter'){e.preventDefault();if(a[hi])a[hi].click();else if(a[0])a[0].click()}});
}

/* ---------- ASK VAGHAUS (catalogue-grounded) ---------- */
const AI={log:[],open(seed){VH.open('ai');VH.track('ai_open');if(!$('#ai-log').children.length)this.welcome();if(seed)this.send(seed);setTimeout(()=>$('#ai-q').focus(),80)},
  welcome(){this.bot(`<b>What are you driving, and what do you want it to do?</b><br><span class="mono">I only use the live VagHaus catalogue — real parts, real prices. ${VH.garage.active()?'Shopping for: '+VH.esc(VH.garage.label(VH.garage.active())):''}</span>`)},
  me(t){this.add('me',VH.esc(t))}, bot(h){this.add('bot',h)},
  add(w,h){const d=document.createElement('div');d.className='msg '+w;d.innerHTML=h;$('#ai-log').appendChild(d);this.log.push({w,t:d.textContent});d.scrollIntoView({block:'end',behavior:RM?'auto':'smooth'})},
  send(t){t=t.trim();if(!t)return;this.me(t);document.body.classList.add('ai-busy');const ty=document.createElement('div');ty.className='msg bot';ty.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';$('#ai-log').appendChild(ty);
    setTimeout(()=>{ty.remove();document.body.classList.remove('ai-busy');this.bot(this.answer(t))},RM?50:650+Math.random()*500)},
  parseCar(t){
    const s=' '+t.toLowerCase()+' ';
    for(const [mk,models] of Object.entries(VH.VEHICLES)) for(const [md,gens] of Object.entries(models)){
      const mdn=md.toLowerCase().split(' / ')[0].replace(' amg','');
      const alias=[mdn]; if(mdn==='golf r')alias.push('golf r'); if(mdn==='a45')alias.push('a45s');
      if(!alias.some(a=>new RegExp('\\b'+a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(s))) continue;
      let g=gens.find(x=>x[0].toLowerCase().split('/').some(c=>new RegExp('\\b'+c.trim().toLowerCase().replace('.','\\.')+'\\b').test(s)));
      const ym=s.match(/\b(19|20)\d{2}\b/); const y=ym?+ym[0]:null;
      if(!g&&y) g=gens.find(x=>{const [a,b]=x[2].split('-');return y>=+a.replace('+','')&&(!b||y<=+b)});
      if(!g) g=gens[gens.length-1];
      return {make:mk,model:md,ch:g[0],en:g[1],year:y?String(y):''};
    }
    // chassis only
    const cm=s.match(/\b(g8[0-7]|f8[0-7]|w177|8y|8v|mk[78])\b/);
    if(cm){for(const [mk,models] of Object.entries(VH.VEHICLES))for(const [md,gens] of Object.entries(models)){const g=gens.find(x=>x[0].toLowerCase().split('/').includes(cm[1]));if(g)return {make:mk,model:md,ch:g[0],en:g[1],year:''}}}
    return null;
  },
  goals(t){const s=t.toLowerCase(),g=[];
    if(/sound|loud|exhaust|crackle|pop|downpipe|catback|valvetronic/.test(s))g.push('exhausts');
    if(/front end|look|aero|lip|splitter|diffuser|spoiler|styling|aggressive|kit|carbon/.test(s))g.push('aero');
    if(/power|faster|tune|stage|kw|hp|ecu|map|remap|software|package/.test(s))g.push('packages','ecu');
    if(/intake|induction|breath|filter|turbo sound/.test(s))g.push('intakes');
    if(/intercooler|cool|heat soak|track/.test(s))g.push('turbo');
    if(/handling|lower|stance|coilover|suspension/.test(s))g.push('suspension');
    if(/brake|stopping/.test(s))g.push('brakes');
    if(/ethanol|e85|e95|flex/.test(s))g.push('ethanol');
    return [...new Set(g)]},
  budget(t){const m=t.toLowerCase().replace(/,/g,'').match(/r\s?(\d+(?:\.\d+)?)\s?(k|m|000)?|(\d+(?:\.\d+)?)\s?(k|m)\b|budget\s?(?:of\s?)?r?\s?(\d+)/);if(!m)return null;const n=parseFloat(m[1]||m[3]||m[5]);const u=m[2]||m[4];return u==='k'?n*1000:u==='m'?n*1e6:n},
  answer(t){
    const s=t.toLowerCase(); const hrs=VH.hours();
    const handoff=(sum)=>`<div class="row" style="margin-top:10px"><a class="btn btn-sm btn-red" target="_blank" rel="noopener" data-wa="ai" href="${VH.waLink(sum)}">Hand over on WhatsApp</a></div><p class="mono" style="margin:8px 0 0">${hrs.open?'Team is online now (Mon–Fri 09:00–18:30) — expect a reply shortly.':'We\'re closed right now — the team replies '+hrs.next+'.'}</p>`;
    if(/track|order\s?#?\d|where.*order|delivery status/.test(s)){
      const on=s.match(/#?\s?(\d{4,})/);
      return `For an order update, message the team with your order number — they'll check the courier status for you. ${on?`I've noted order <b>#${on[1]}</b>.`:''} Your confirmation email from checkout also carries the tracking link once it ships. ${handoff('Hi VagHaus, I need an update on my order'+(on?' #'+on[1]:'')+'.')}`;}
    if(/source|can.?t find|not listed|special order|import/.test(s)) return `We source parts that aren't listed — locally and internationally. Tell us the car, part, brand and budget on the <a class="red link-u" href="source.html?q=${encodeURIComponent(t)}">Source-it form</a>, or hand it straight to the team. ${handoff('Hi VagHaus, can you source this for me: '+t)}`;
    if(/workshop|install|fit it|fitting centre|who can fit/.test(s)) return `VagHaus supplies the parts and can recommend a trusted installation workshop near you. Tell the team your area and the job. ${handoff('Hi VagHaus, please recommend a workshop for: '+t)}`;
    if(/ethanol|e85|e95|methanol|flex/.test(s)&&!this.parseCar(t)) {const eth=P.filter(p=>p.c.includes('ethanol'));return `Ethanol (E85/E95) has a higher octane rating and cooling effect, which is why tuners use it — but it needs a fuel system and tune that support it. <b>Only run ethanol blends with a tune built for them, set up by a qualified workshop</b>; it can affect warranty and roadworthiness. VagHaus stocks:${planHTML(eth.slice(0,4),false)}<a class="red link-u" href="ethanol.html">Ethanol & flex-fuel guide →</a>`;}
    if(/warranty|legal|roadworth|safe/.test(s)) return `Straight answer: performance upgrades (especially ECU tunes, downpipes and ethanol) can affect your manufacturer warranty, emissions compliance and roadworthiness. Always have tuning done by a qualified workshop, and check insurance. I won't give advice that compromises safety. ${handoff('Hi VagHaus, I have a question about warranty/roadworthiness: '+t)}`;
    let car=this.parseCar(t)||VH.garage.active(); const goals=this.goals(t); const budget=this.budget(t);
    const fitQ=/fit|compatible|work on|suit/.test(s);
    if(fitQ){ const hits=searchIndex(t.replace(/(does|will|the|fit|my|on|a|an|for|compatible|with|work)\b/gi,' ')).slice(0,4);
      if(!car) return `Happy to check. What car is it for? (e.g. <i>“2023 BMW M3 G80”</i>) — or send your VIN/registration and the team will confirm. ${handoff('Hi VagHaus, please confirm fitment for: '+t)}`;
      if(!hits.length) return `I couldn't find that part in the catalogue. Want us to source it for your ${VH.esc(VH.garage.label(car))}? <a class="red link-u" href="source.html">Source it →</a>`;
      return `Fitment for <b>${VH.esc(VH.garage.label(car))}</b>:${planHTML(hits,false,car)}<p class="mono" style="margin-top:8px">“Check fitment” means the listing doesn't name your chassis — send your VIN and we'll confirm before you order.</p>`;}
    if(car&&!goals.length) { VH.garage.add(car); return `Got it — <b>${VH.esc(VH.garage.label(car))}</b> is in your garage (${VH.esc(car.en)}). What's the goal: more sound, a sharper front end, more power, better handling? Add a budget and I'll plan the build.<div class="row" style="margin-top:10px"><a class="btn btn-sm" href="shop.html?fit=1">Shop parts that fit</a><a class="btn btn-sm" href="plan.html">Plan a build</a></div>`; }
    if(goals.length){
      if(!car) return `Which car? Tell me make, model and year (e.g. <i>“2022 Golf R, more sound, R60k”</i>) and I'll build the plan from parts that fit.`;
      VH.garage.add(car);
      let pool=P.filter(p=>VH.fit(p,car)==='ok');
      const picks=[]; let total=0;
      for(const g of goals){ const c=pool.filter(p=>p.c.includes(g)&&!picks.includes(p)).sort((a,b)=>a.p-b.p); if(!c.length)continue;
        const mid=c[Math.min(c.length-1,Math.floor(c.length/3))]; const pick=budget?c.filter(p=>total+p.p<=budget).pop()||null:mid; if(pick){picks.push(pick);total+=pick.p} }
      const missing=goals.filter(g=>!picks.some(p=>p.c.includes(g))&&!(g==='ecu'&&picks.some(p=>p.c.includes('packages')))&&!(g==='packages'&&picks.some(p=>p.c.includes('ecu'))));
      if(!picks.length) return `I don't have parts listed that are confirmed for the <b>${VH.esc(VH.garage.label(car))}</b> in ${goals.map(VH.catName).join(', ')}${budget?' within '+VH.money(budget):''}. The team can source them. ${handoff('Hi VagHaus, I\'m looking for '+goals.map(VH.catName).join(', ')+' for my '+VH.garage.label(car)+(budget?' — budget '+VH.money(budget):''))}`;
      const code=VH.buildCode({car,parts:picks.map(p=>p.h)}); this.lastPlan={car,picks,total,code};
      return `Build plan for <b>${VH.esc(VH.garage.label(car))}</b>${budget?' · budget '+VH.money(budget):''}:${planHTML(picks,true,car)}<div class="tot"><span>Total</span><span>${VH.money(total)}</span></div>${missing.length?`<p class="mono" style="margin-top:8px">No confirmed-fit ${missing.map(VH.catName).join(' / ')} for this chassis in stock — we can source it.</p>`:''}<p class="mono" style="margin-top:6px">Gains are only quoted where the listing states them. Installation by a qualified workshop.</p><div class="row" style="margin-top:10px"><button class="btn btn-sm btn-red" data-aiadd>Add all to cart</button><a class="btn btn-sm" href="plan.html#${code}">Open in Plan a Build</a></div><p class="mono" style="margin-top:8px">Build code: ${code}</p>${handoff('Hi VagHaus, I\'d like a quote for this build ('+code+') on my '+VH.garage.label(car)+':\n'+picks.map(p=>'• '+p.t+' — '+VH.money(p.p)).join('\n')+'\nTotal: '+VH.money(total))}`;
    }
    const hits=searchIndex(t); if(hits.length) return `Here's what matches in the catalogue:${planHTML(hits.slice(0,4),false)}`;
    return `I can find parts for your car, plan a build with a budget, check fitment, explain ECU & ethanol, track an order or source something unlisted. Try: <i>“2022 Golf R, want more sound and a cleaner front end, budget R60k”.</i> ${handoff('Hi VagHaus, '+t)}`;
  }
};
function planHTML(list,add,car){return `<div class="plan">${list.map(p=>`<div class="pl"><img src="${VH.img(p.img[0],100)}" alt="" width="44" height="44" loading="lazy"><div><a href="product.html?h=${p.h}">${VH.esc(p.t)}</a><div>${VH.fitHTML(p,car)}</div></div><span class="price" style="font-size:.78rem">${VH.money(p.p)}</span></div>`).join('')}</div>`}
VH.ai=AI;
document.addEventListener('click',e=>{if(e.target.closest('[data-aiadd]')&&AI.lastPlan){VH.cart.addMany(AI.lastPlan.picks.map(p=>({h:p.h})));VH.track('ai_add_to_cart')}});

/* ---------- build codes ---------- */
VH.buildCode=function(o){const s=btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_');return 'VH-'+s};
VH.readCode=function(c){try{c=c.replace(/^#/,'').replace(/^VH-/,'').replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(escape(atob(c))))}catch(e){return null}};

/* ---------- forms (lead capture → WhatsApp / store) ---------- */
/* ---------- form sending: company email + customer confirmation (FormSubmit) ----------
   live:false keeps everything local (demo). Set live:true once the store owner agrees: the first
   real submission sends a one-time activation email to VH.email; after that every form emails the
   team and sends the customer an automatic confirmation (the `email` field). */
VH.forms={live:false, endpoint:'https://formsubmit.co/ajax/'};
const KIND_NAME={contact:'Contact message',source:'Sourcing request','studio-quote':'Studio build quote',plan:'Build plan quote',newsletter:'Newsletter'};
VH.sendForm=async function(kind,data,opt={}){
  const leads=LS.get('leads',[]); leads.push({kind,data,at:new Date().toISOString()}); LS.set('leads',leads); VH.track('form_submit',{kind});
  const name=KIND_NAME[kind]||'Website form', who=(data.name||'').split(' ')[0];
  if(!VH.forms.live) return {ok:false,demo:true};
  const body=Object.assign({},data,{
    _subject:`${name} — ${data.name||'website'}${opt.subject?' · '+opt.subject:''}`,
    _template:'table', _captcha:'false',
    _replyto:data.email||'',
    _autoresponse:`Hi ${who||'there'}, thanks for contacting VagHaus Performance. We've received your ${name.toLowerCase()} and the team will reply within one business day (Mon–Fri 09:00–18:30). Need us sooner? WhatsApp ${VH.phone}.${opt.summary?'\n\nWhat you sent:\n'+opt.summary:''}`
  });
  try{const r=await fetch(VH.forms.endpoint+encodeURIComponent(VH.email),{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(body)});
    const j=await r.json().catch(()=>({})); return {ok:r.ok&&String(j.success)!=='false',res:j};
  }catch(e){return {ok:false,error:String(e)}}
};
VH.formOkHTML=function(kind,res,data,sum){
  const sent=res&&res.ok;
  return `<p class="h3" style="margin-bottom:10px">${sent?'Sent. ✓':'Locked in. ✓'}</p><p>${sent?`The team has your ${kind==='newsletter'?'subscription':'request'}${data.email?` and a confirmation is on its way to <b>${VH.esc(data.email)}</b>`:''}.`:`We've logged your ${kind==='newsletter'?'subscription':'request'}.`} ${kind==='newsletter'?'':'To reach the team instantly, send the summary on WhatsApp:'}</p>${kind==='newsletter'?'':`<a class="btn btn-red" href="${VH.waLink(sum)}" target="_blank" rel="noopener" data-wa="${kind}">Send on WhatsApp</a>`}<p class="mono" style="margin-top:12px;color:var(--meta)">${VH.hours().open?'Team online now':'Team replies '+VH.hours().next} · Mon–Fri 09:00–18:30</p>`;
};
VH.bindLeadForm=function(f,kind,summaryFn){
  if(!f) return; f.noValidate=true;
  f.addEventListener('submit',e=>{e.preventDefault();let ok=true;
    $$('[required]',f).forEach(i=>{const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value))||(i.type==='tel'&&i.value.replace(/\D/g,'').length<9);i.setAttribute('aria-invalid',bad);const er=i.closest('.field')?.querySelector('.err');if(er)er.textContent=bad?(i.type==='email'?'Enter a valid email':'Required'):'';if(bad&&ok){ok=false;i.focus()}});
    if(!ok) return;
    const data=Object.fromEntries(new FormData(f).entries());
    const sum=summaryFn?summaryFn(data):Object.entries(data).map(([k,v])=>k+': '+v).join('\n');
    const btn=f.querySelector('[type=submit]'); if(btn){btn.disabled=true;btn.dataset.t=btn.textContent;btn.textContent='Sending…'}
    VH.sendForm(kind,data,{summary:sum}).then(res=>{ if(btn){btn.disabled=false;btn.textContent=btn.dataset.t}
    const ok_=f.parentElement.querySelector('.form-ok')||document.createElement('div'); ok_.className='form-ok card'; ok_.setAttribute('role','status');
    ok_.innerHTML=VH.formOkHTML(kind,res,data,sum);
    f.after(ok_); f.hidden=true; ok_.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'}); });
  });
};

/* ---------- theme ---------- */
VH.theme=function(){return document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')};
function toggleTheme(){
  const next=VH.theme()==='dark'?'light':'dark'; const sw=$('#sweep');
  const apply=()=>{document.documentElement.dataset.theme=next;LS.set('theme',next);document.dispatchEvent(new CustomEvent('vh:theme',{detail:next}));$$('.ignition').forEach(b=>b.setAttribute('aria-label','Switch to '+(next==='dark'?'light':'dark')+' theme'))};
  if(RM||!sw){apply();return} sw.classList.remove('go');void sw.offsetWidth;sw.classList.add('go');setTimeout(apply,380);
}
document.addEventListener('click',e=>{if(e.target.closest('.ignition,.theme-m'))toggleTheme()});

/* ---------- cursor ---------- */
function cursor(){
  if(!FINE||RM) return; const c=$('.cur'); if(!c) return; document.documentElement.classList.add('has-cursor');
  let x=innerWidth/2,y=innerHeight/2,cx=x,cy=y; const ring=$('.cur-ring',c);
  addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;document.documentElement.style.setProperty('--mx',x+'px');document.documentElement.style.setProperty('--my',y+'px')},{passive:true});
  (function loop(){cx+=(x-cx)*.35;cy+=(y-cy)*.35;c.style.transform=`translate3d(${cx}px,${cy}px,0)`;requestAnimationFrame(loop)})();
  document.addEventListener('pointerover',e=>{const t=e.target.closest('[data-cursor]');c.classList.toggle('ring',!!t&&t.dataset.cursor!=='torch');if(t&&t.dataset.cursor!=='torch')ring.textContent=t.dataset.cursor.toUpperCase();document.documentElement.classList.toggle('torch-on',!!t&&t.dataset.cursor==='torch')});
  document.addEventListener('pointerover',e=>{const f=e.target.closest('.frost');if(f)f.addEventListener('pointermove',ev=>{const r=f.getBoundingClientRect();f.style.setProperty('--mx',(ev.clientX-r.left)+'px');f.style.setProperty('--my',(ev.clientY-r.top)+'px')},{passive:true,once:false})},{once:false});
}

/* ---------- reveals, tilt, magnetic, title block ---------- */
function reveals(){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px',threshold:.12});
  $$('.rv,.mask-line,.drawme,[data-reveal]').forEach(el=>{if(RM)el.classList.add('in');else io.observe(el)});
  $$('.drawme').forEach(p=>{try{p.style.setProperty('--len',Math.ceil(p.getTotalLength()))}catch(e){}});
  VH.observe=el=>{if(RM)el.classList.add('in');else io.observe(el)};
}
function tilt(){ if(!FINE||RM) return;
  document.addEventListener('pointermove',e=>{const c=e.target.closest('.tilt');$$('.tilt.tilting').forEach(t=>{if(t!==c){t.classList.remove('tilting');t.style.transform=''}});if(!c)return;const r=c.getBoundingClientRect();const px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;c.classList.add('tilting');c.style.transform=`perspective(900px) rotateY(${px*6}deg) rotateX(${-py*6}deg)`},{passive:true});
  $$('.mag').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`});b.addEventListener('pointerleave',()=>b.style.transform='')});
}
function titleBlock(){
  const tb=$('.tblock'), g=$('.eng-grid'); let tick=false;
  const upd=()=>{tick=false;const h=document.documentElement.scrollHeight-innerHeight;const p=h>0?scrollY/h:0;if(tb)tb.style.setProperty('--p',(p*100).toFixed(1)+'%');const pc=$('.tb-pct');if(pc)pc.textContent=String(Math.round(p*100)).padStart(3,'0')+'%';if(g)g.style.setProperty('--gy',(-scrollY*.15)+'px')};
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true}); upd();
}
function dotnav(){
  const secs=$$('[data-dot]'); if(secs.length<3) return; const n=document.createElement('nav'); n.className='dotnav'; n.setAttribute('aria-label','Sections');
  n.innerHTML=secs.map((s,i)=>{s.id=s.id||'sec-'+i;return `<a href="#${s.id}" aria-label="${VH.esc(s.dataset.dot)}"><span>${VH.esc(s.dataset.dot)}</span><i></i></a>`}).join(''); document.body.appendChild(n);
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){$$('a',n).forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s=>io.observe(s));
  n.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const t=$(a.getAttribute('href'));VH.lenis?VH.lenis.scrollTo(t,{offset:-20}):t.scrollIntoView({behavior:RM?'auto':'smooth'})});
}

/* ---------- mega menu ---------- */
function mega(){
  const pairs=$$('[data-mega]').map(b=>[b,document.getElementById(b.dataset.mega)]).filter(x=>x[1]); if(!pairs.length) return; let t;
  const shut=(m,b)=>{m.classList.remove('open');b.setAttribute('aria-expanded','false')};
  const open=(b,m)=>{clearTimeout(t);pairs.forEach(([b2,m2])=>{if(m2!==m)shut(m2,b2)});m.classList.add('open');b.setAttribute('aria-expanded','true')};
  pairs.forEach(([b,m])=>{
    const close=()=>{t=setTimeout(()=>shut(m,b),200)};
    if(b.tagName==='BUTTON') b.addEventListener('click',()=>m.classList.contains('open')?shut(m,b):open(b,m));
    else b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();open(b,m);m.querySelector('a')?.focus()}});
    if(FINE){b.addEventListener('pointerenter',()=>open(b,m));b.addEventListener('pointerleave',close);m.addEventListener('pointerenter',()=>clearTimeout(t));m.addEventListener('pointerleave',close)}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')pairs.forEach(([b,m])=>shut(m,b))});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.mega,[data-mega]'))pairs.forEach(([b,m])=>shut(m,b))});
  const cc=c=>P.filter(p=>(Array.isArray(p.c)?p.c:[p.c]).includes(c)).length;
  $$('[data-count-mk]').forEach(el=>{el.textContent=P.filter(p=>p.mk.includes(el.dataset.countMk)).length+' parts'});
  $$('[data-count-ch]').forEach(el=>{const cs=el.dataset.countCh.split(',');el.textContent=P.filter(p=>p.ch.some(c=>cs.includes(c))||(el.dataset.countEn&&p.en.includes(el.dataset.countEn))).length});
  $$('[data-count-cat]').forEach(el=>{const n=el.dataset.countCat==='ecu'?cc('ecu')+cc('packages'):cc(el.dataset.countCat);el.textContent=n?n+(el.tagName==='SMALL'?' parts':''):''});
  $$('[data-count-all]').forEach(el=>el.textContent=P.length);
  const BR=new Map(); P.forEach(p=>{if(!p.b)return;const b=BR.get(p.b)||{n:0,img:null,cats:new Set()};b.n++;if(!b.img&&p.img[0])b.img=p.img[0];(Array.isArray(p.c)?p.c:[p.c]).forEach(c=>b.cats.add(c));BR.set(p.b,b)});
  const brs=[...BR].sort((a,b)=>b[1].n-a[1].n), bu=b=>'shop.html?q='+encodeURIComponent(b);
  const g=$('[data-brand-grid]'); if(g) g.innerHTML=brs.slice(0,8).map(([b,d])=>`<a class="mb-card" href="${bu(b)}"><span class="mb-img">${d.img?`<img src="${VH.img(d.img,300)}" alt="" loading="lazy" width="300" height="300">`:''}</span><span class="mb-t"><b>${VH.esc(b)}</b><small class="mono">${d.n} part${d.n>1?'s':''} · ${[...d.cats].slice(0,2).map(VH.catName).join(' · ')}</small></span></a>`).join('');
  const l=$('[data-brand-list]'); if(l) l.innerHTML=brs.slice(8).map(([b,d])=>`<li><a href="${bu(b)}">${VH.esc(b)}<span>${d.n}</span></a></li>`).join('');
  const ch=$('[data-brand-chips]'); if(ch) ch.innerHTML=brs.map(([b,d])=>`<a href="${bu(b)}">${VH.esc(b)}<span>${d.n}</span></a>`).join('');
  const pg=document.body.dataset.page||''; $$('.mbar [data-mb]').forEach(a=>{if(a.dataset.mb===pg||(a.dataset.mb==='home'&&pg==='index')||(a.dataset.mb==='shop'&&/shop|category|product/.test(pg)))a.setAttribute('aria-current','page')});
}

/* ---------- page transitions ---------- */
function transitions(){
  const rl=$('.revline'); if(!rl||RM) return;
  if(sessionStorage.getItem('vh-trans')){rl.classList.add('in');sessionStorage.removeItem('vh-trans');setTimeout(()=>rl.classList.remove('in'),700)}
  document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank'||a.hasAttribute('download'))return;
    const u=new URL(a.href,location.href);if(u.origin!==location.origin||u.pathname===location.pathname&&u.search===location.search||!/\.html$|\/$/.test(u.pathname))return;
    e.preventDefault();rl.classList.add('out');sessionStorage.setItem('vh-trans','1');setTimeout(()=>location.href=a.href,520)});
  addEventListener('pageshow',e=>{if(e.persisted)rl.classList.remove('out')});
}

/* ---------- loader (first visit per session) ---------- */
function loader(){
  const l=$('.loader'); if(!l) return;
  if(sessionStorage.getItem('vh-loaded')||RM){l.remove();return}
  sessionStorage.setItem('vh-loaded','1'); document.documentElement.style.overflow='hidden';
  const n=$('.ld-needle',l), pc=$('.ld-pct',l), kmh=$('.ld-kmh',l), gear=$('.ld-gear',l), trail=$('.ld-trail',l), cv=$('.ld-cv',l), x=cv.getContext('2d');
  const dpr=Math.min(2,devicePixelRatio||1); let W,H; const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}; size();
  const dark=VH.theme()==='dark'; const mark=dark?'rgba(245,245,244,.10)':'rgba(14,15,17,.14)'; const smoke=dark?'200,200,205':'120,120,125';
  const D=2600, t0=performance.now(); let done=false; const marks=[[],[]], puffs=[];
  const end=()=>{if(done)return;done=true;l.classList.add('done');document.documentElement.style.overflow='';setTimeout(()=>l.remove(),700)};
  $('.ld-skip',l).onclick=end; addEventListener('keydown',function k(e){if(e.key==='Escape'){end();removeEventListener('keydown',k)}});
  const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  (function f(t){ if(done) return; const k=Math.min(1,(t-t0)/D);
    // rev: blip to redline twice, settle as progress fills
    const rpm=Math.min(9,.8+6.4*Math.abs(Math.sin(k*Math.PI*2.2))*(1-k*.35)+k*1.2);
    if(n)n.style.transform=`rotate(${-135+rpm/9*270}deg)`; if(trail)trail.style.strokeDashoffset=100-rpm/9*100;
    const sp=Math.round(ease(k)*186); if(kmh)kmh.textContent=String(sp).padStart(3,'0'); if(gear)gear.textContent=sp<8?'N':sp<45?'1':sp<80?'2':sp<120?'3':sp<160?'4':'5';
    if(pc)pc.textContent=Math.round(ease(k)*100)+'%';
    if(k<1) requestAnimationFrame(f); else setTimeout(end,250); })(t0);
}

/* ---------- cookie banner (POPIA) ---------- */
function cookies(){
  if(LS.get('consent',null)!==null) return; const c=document.createElement('div'); c.className='cookie frost'; c.setAttribute('role','dialog'); c.setAttribute('aria-label','Cookie preferences');
  c.innerHTML=`<p style="margin:0;font-size:.88rem;color:var(--h)">We use essential cookies to run the store and, with your OK, analytics to improve it. Read our <a class="red link-u" href="policy.html?p=privacy">POPIA privacy notice</a>.</p><div class="row" style="flex-wrap:nowrap"><button class="btn btn-sm" data-ck="0">Essential only</button><button class="btn btn-sm btn-red" data-ck="1">Accept all</button></div>`;
  document.body.appendChild(c); c.addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(!b)return;LS.set('consent',b.dataset.ck==='1');c.remove()});
}

/* ---------- smooth scroll ---------- */
function smooth(){
  if(RM||!window.Lenis||document.body.dataset.nolenis!=null) return;
  const l=new Lenis({lerp:.11,smoothWheel:true,prevent:n=>n.matches?.('.drawer,.modal,.search,.ai-panel,.cart-modal,[role=dialog]')}); VH.lenis=l;
  if(window.gsap&&window.ScrollTrigger){l.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>l.raf(t*1000));gsap.ticker.lagSmoothing(0)}
  else (function r(t){l.raf(t);requestAnimationFrame(r)})(performance.now());
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.closest('.dotnav')||a.getAttribute('href').length<2)return;const t=$(a.getAttribute('href'));if(t){e.preventDefault();l.scrollTo(t,{offset:-90})}});
}

/* ---------- low power ---------- */
if((navigator.hardwareConcurrency||8)<=4||navigator.connection&&navigator.connection.saveData) document.documentElement.classList.add('lowpower');

/* ---------- init ---------- */
function init(){
  loader(); smooth(); cursor(); reveals(); tilt(); titleBlock(); mega(); transitions(); bindSearch(); cookies(); VH.bindLeadForm($('#nl-foot'),'newsletter');
  VH.updateCounts(); VH.renderGarage(); VH.renderCompareTray();
  $('#ai-form')?.addEventListener('submit',e=>{e.preventDefault();const i=$('#ai-q');AI.send(i.value);i.value=''});
  $('.ai-reset')?.addEventListener('click',()=>{$('#ai-log').innerHTML='';AI.log=[];AI.lastPlan=null;AI.welcome();$('#ai-q').focus();VH.track('ai_restart')});
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition, mic=$('.ai-mic');
  if(SR&&mic){ mic.hidden=false; let rec=null;
    mic.addEventListener('click',()=>{ if(rec){rec.stop();return} rec=new SR(); rec.lang='en-ZA'; rec.interimResults=true; rec.maxAlternatives=1; const q=$('#ai-q'); mic.classList.add('on'); mic.setAttribute('aria-label','Stop listening'); q.placeholder='Listening…';
      rec.onresult=e=>{let t='';for(const r of e.results)t+=r[0].transcript;q.value=t;if(e.results[e.results.length-1].isFinal){AI.send(t);q.value=''}};
      const stop=()=>{mic.classList.remove('on');mic.setAttribute('aria-label','Speak your question');q.placeholder='e.g. 2022 Golf R, more sound, budget R60k';rec=null};
      rec.onend=stop; rec.onerror=e=>{stop();if(e.error==='not-allowed')VH.toast('Allow the microphone to use voice')}; try{rec.start()}catch(err){stop()} }); }
  $$('#ai .ai-chips button').forEach(b=>b.addEventListener('click',()=>{const m={find:'Find parts for my car',plan:'Plan a build',fit:'Check fitment',ecu:'ECU & ethanol questions',track:'Track my order',source:'Source a part'}[b.dataset.chip];
    if(b.dataset.chip==='plan'){location.href='plan.html';return}
    if(b.dataset.chip==='find'){const c=VH.garage.active();if(c){location.href='shop.html?fit=1';return}AI.me(m);AI.bot('Tell me your make, model and year — e.g. <i>“2023 BMW M3 G80”</i> — or <button class="red link-u" data-open="garage">set it in My Garage</button>.');return}
    if(b.dataset.chip==='ecu'){AI.me(m);AI.bot(`ECU upgrades (like the <b>bootmod3</b> tunes and VagHaus <b>S100 performance packages</b> we list) remap fuelling, boost and ignition. Ethanol blends need a tune built for them. Rules I stick to: gains are only quoted where the listing states them; tuning must be done by a qualified workshop; it can affect warranty and roadworthiness. <div class="row" style="margin-top:10px"><a class="btn btn-sm" href="ecu.html">ECU & packages</a><a class="btn btn-sm" href="ethanol.html">Ethanol guide</a></div>`);return}
    AI.send(m)}));
  document.addEventListener('vh:garage',VH.refreshFit);
  { const ft=$('.foot'); if(ft&&'IntersectionObserver' in window) new IntersectionObserver(es=>es.forEach(e=>document.body.classList.toggle('foot-in',e.isIntersecting)),{rootMargin:'0px 0px -80px 0px'}).observe(ft); }
  { const g=$('[data-hours-grid] .fh-days'); if(g){ const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Africa/Johannesburg'})), td=now.getDay();
    const D=[['Mon',1],['Tue',2],['Wed',3],['Thu',4],['Fri',5],['Sat',6],['Sun',0]];
    g.innerHTML=D.map(([n,i])=>{const op=i>=1&&i<=5, t=i===td;return `<div class="fh-d${t?' today':''}${op?'':' shut'}"${t?' aria-current="date"':''}><span class="mono">${n}${t?' · Today':''}</span><b>${op?'09:00 – 18:30':'Closed'}</b></div>`}).join(''); } }
  const hs=$$('[data-hours]'); const h=VH.hours(); hs.forEach(e=>{e.textContent=h.label;e.dataset.open=h.open}); $$('[data-live]').forEach(e=>e.dataset.open=h.open);
  addEventListener('storage',e=>{if(e.key==='vh-cart'){VH.updateCounts();VH.renderCart()}});
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();

/* ---------- phone menu tabs ---------- */
(function(){
  const tl=document.querySelector('.mn-tabs'); if(!tl) return; const tabs=[...tl.querySelectorAll('[data-mtab]')];
  const pick=(t,focus)=>{ tabs.forEach(b=>{const on=b===t; b.setAttribute('aria-selected',on); b.tabIndex=on?0:-1; const p=document.getElementById('mp-'+b.dataset.mtab); if(p) p.hidden=!on;}); if(focus) t.focus(); const b=t.closest('.dr-b'); if(b&&b.scrollTop>(tl.offsetTop||0)) b.scrollTop=tl.offsetTop; };
  tl.addEventListener('click',e=>{const t=e.target.closest('[data-mtab]'); if(t) pick(t)});
  tl.addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement); if(i<0) return; let j=null; if(e.key==='ArrowRight')j=(i+1)%tabs.length; else if(e.key==='ArrowLeft')j=(i-1+tabs.length)%tabs.length; else if(e.key==='Home')j=0; else if(e.key==='End')j=tabs.length-1; if(j!=null){e.preventDefault();pick(tabs[j],true)}});
})();
