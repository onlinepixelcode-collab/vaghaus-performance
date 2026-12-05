/* VH-07 … VH-22 — page behaviours (one module, dispatched by body[data-page]) */
const VH=window.VH; const {$,$$,P,BYH,LS,RM}=VH;
let ICON=new Proxy({},{get:()=>''}); try{const m=await import('./shop.mjs'+new URL(import.meta.url).search);ICON=m.ICON;m.enhanceCards()}catch(e){}
const page=document.body.dataset.page;
const carLabel=()=>VH.garage.label(VH.garage.active());
// prefill "car" inputs from My Garage
$$('[data-carfill]').forEach(i=>{const c=carLabel();if(c&&!i.value)i.value=c});
const R={account,policy,story:()=>{},faq,contact,source,track,ecu,ethanol:()=>{},brands,garage,cart,confirm,compare,plan:()=>{},builds,build,inspiration,'404':()=>VH.track('404',{path:location.pathname})};
(R[page]||(()=>{}))();

/* ---------- policies ---------- */
function policy(){
  const k=VH.q('p')||'shipping'; const d=(window.VH_POLICIES||{})[k]||window.VH_POLICIES.shipping;
  document.title=d.t+' | VagHaus Performance'; $('[data-pol-title]').textContent=d.t; $('[data-pol-crumb]').textContent=d.t;
  $('[data-pol-meta]').textContent='LAST UPDATED · '+d.u.toUpperCase();
  $$('.pol-tabs a').forEach(a=>{if(a.href.endsWith('p='+k))a.setAttribute('aria-current','page')});
  const li=x=>Array.isArray(x)?`<ul>${x.map(i=>`<li>${VH.esc(i)}</li>`).join('')}</ul>`:`<p>${VH.esc(x)}</p>`;
  $('#pol').innerHTML=`<div class="pol-g"><nav class="pol-toc mono" aria-label="On this page">${d.s.map((s,i)=>`<a href="#s${i}">${VH.esc(s[0])}</a>`).join('')}</nav><div class="prose pol-body"><p class="lead">${VH.esc(d.intro)}</p>${d.s.map((s,i)=>`<h2 id="s${i}" class="h3">${VH.esc(s[0])}</h2>${s[1].map(li).join('')}`).join('')}
   <h2 class="h3">Contact</h2><p>Email <a class="red link-u" href="mailto:info@vaghausperformance.co.za">info@vaghausperformance.co.za</a> · WhatsApp <a class="red link-u" href="https://wa.me/27636912618" target="_blank" rel="noopener">063 691 2618</a> · Mon–Fri 09:00–18:30</p>
   <p class="mono" style="font-size:12px;color:var(--meta)">Source: <a class="link-u" href="${d.src}" target="_blank" rel="noopener">${d.src.replace('https://','')}</a>${k==='privacy'?' — the full store privacy policy takes precedence over this summary.':''}</p></div></div>`;
}

/* ---------- FAQ (accordion) ---------- */
function faq(){
  const Q=[
   ['Fitment','How do I know a part fits my car?','Add your car in My Garage — every product card then shows ✓ fits, ! check or ✕ doesn’t fit, based on the chassis and engine codes in the listing. Facelift and option packs can still matter, so send your VIN or registration on WhatsApp and the team confirms before you order.'],
   ['Fitment','What if my car isn’t listed?','Use Source it, or use Ask VagHaus. VagHaus sources parts locally and internationally.'],
   ['Orders','How long does delivery take?','In-stock items are processed in 1–3 business days. Typical delivery is 1–4 business days to major cities and 3–7 to regional areas. Special-order and imported items are estimated individually.'],
   ['Orders','Do you ship outside South Africa?','Not yet — VagHaus currently ships within South Africa.'],
   ['Orders','How do I track my order?','Use Track your order — it opens the store’s 17TRACK page. Tracking is shared once your order is dispatched.'],
   ['Returns','Can I return a part?','Eligible items can be returned within 7 days of delivery if unused, uninstalled and in original packaging. Special-order/imported, custom, electrical, tuning/software, sale and ethanol/fuel products can’t be returned. See the returns policy for the details.'],
   ['Returns','My part arrived damaged — what now?','Contact us within 48 hours of delivery with your order number, photos and a description of the problem.'],
   ['ECU & ethanol','Do you install or tune cars?','VagHaus supplies the parts and software. Fitting and flashing should be done by a qualified workshop — ask us for a recommendation.'],
   ['ECU & ethanol','Will a tune void my warranty?','It can. Tuning and ethanol affect manufacturer warranties and may affect insurance and road legality. Check before you modify.'],
   ['ECU & ethanol','Can I run ethanol on my stock car?','Not safely without the right tune and, often, fuel system upgrades. See the ethanol page and talk to us first.'],
   ['Payments','Which payment methods do you accept?','Checkout runs on the secure VagHaus Shopify store; all available payment methods are shown at checkout.'],
   ['Payments','How do promo codes work?','Enter the code in the cart — it’s applied at checkout. The current announcement shows any live code.'],
   ['The Studio','Is the Studio car my car?','No — it’s a generic 3D model of the car type. Paint, carbon, wheel and caliper colours are a visual guide; parts are priced from the live catalogue.']
  ];
  const cats=[...new Set(Q.map(q=>q[0]))];
  $('#faq').innerHTML=`<div class="faq-g"><nav class="pol-toc mono" aria-label="Topics">${cats.map(c=>`<a href="#f-${c.replace(/\W/g,'')}">${c}</a>`).join('')}</nav><div>${cats.map(c=>`<h2 class="h3 faq-c" id="f-${c.replace(/\W/g,'')}">${c}</h2>${Q.filter(q=>q[0]===c).map(q=>`<details class="faq-i"><summary>${VH.esc(q[1])}<i aria-hidden="true"></i></summary><p>${VH.esc(q[2])}</p></details>`).join('')}`).join('')}
   <div class="card" style="margin-top:40px;padding:24px"><h3 class="h3">Still stuck?</h3><p>Ask VagHaus or message the team.</p><div class="row"><button class="btn btn-red" data-ai>Ask VagHaus</button><a class="btn btn-tq" href="https://wa.me/27636912618" target="_blank" rel="noopener" data-wa="faq">WhatsApp</a></div></div></div></div>`;
  const ld={"@context":"https://schema.org","@type":"FAQPage",mainEntity:Q.map(q=>({"@type":"Question",name:q[1],acceptedAnswer:{"@type":"Answer",text:q[2]}}))};
  const s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify(ld);document.head.appendChild(s);
}

/* ---------- forms ---------- */
function contact(){
  const h=VH.hours(); const st=$('[data-status]'); st.innerHTML=`<i class="${h.open?'on':''}"></i>${VH.esc(h.label)}`; st.dataset.open=h.open;
  VH.bindLeadForm($('#contact-f'),'contact',d=>`Hi VagHaus — ${d.topic}\nName: ${d.name}\n${d.car?'Car: '+d.car+'\n':''}${d.message}`);
}
function source(){
  const q=VH.q('q'); if(q) $('#sq2').value=q;
  VH.bindLeadForm($('#source-f'),'source',d=>`Hi VagHaus, please source: ${d.part}\nCar: ${d.car}${d.vin?'\nVIN/reg: '+d.vin:''}${d.budget?'\nBudget: '+d.budget:''}${d.needed?'\nNeeded by: '+d.needed:''}${d.link?'\nRef: '+d.link:''}\nName: ${d.name}`);
}
function track(){
  const f=$('#track-f'); const o=VH.q('o'); if(o) f.order.value=o;
  f.addEventListener('submit',e=>{e.preventDefault();const v=f.order.value.trim();const er=$('.err',f);if(!v){er.textContent='Enter your order or tracking number';f.order.setAttribute('aria-invalid','true');f.order.focus();return}
    er.textContent='';f.order.setAttribute('aria-invalid','false');VH.track('track_order');window.open('https://vaghausperformance.co.za/apps/17TRACK?nums='+encodeURIComponent(v.replace(/^#/,'')),'_blank','noopener')});
}

/* ---------- ECU ---------- */
function ecu(){
  const pk=P.filter(p=>p.c.includes('packages'));
  $('#pk').innerHTML=pk.map(p=>`<article class="pk card"><div class="pk-img"><img src="${VH.img(p.img[0],700)}" alt="${VH.esc(p.t)}" width="700" height="700" loading="lazy"></div><div class="pk-b"><span class="mono">${p.en.concat(p.ch).slice(0,4).join(' · ')||'BMW'}</span><h3 class="h3">${VH.esc(p.t)}</h3><ul class="pk-v">${p.v.map(v=>`<li><span>${VH.esc(v.t)}</span><b class="mono">${VH.money(v.p)}</b></li>`).join('')}</ul><div class="row"><a class="btn btn-red btn-sm" href="product.html?h=${p.h}">Spec sheet</a><button class="btn btn-sm btn-tq" data-ai>Is it right for my car?</button></div></div></article>`).join('');
  const eng=new Map(); P.filter(p=>p.c.includes('ecu')||p.c.includes('packages')).forEach(p=>p.en.forEach(e=>eng.set(e,(eng.get(e)||0)+1)));
  $('[data-eng]').innerHTML=[...eng].sort((a,b)=>b[1]-a[1]).map(([e,n])=>`<a class="chip" href="chassis.html?c=${encodeURIComponent(e)}">${e} <em>${n}</em></a>`).join('');
}

/* ---------- brands ---------- */
function brands(){
  const m=new Map(); P.forEach(p=>{const b=m.get(p.b)||{n:0,c:new Set(),img:p.img[0]};b.n++;p.c.forEach(c=>b.c.add(c));m.set(p.b,b)});
  $('#brands').innerHTML=`<div class="br-g">${[...m].sort((a,b)=>b[1].n-a[1].n).map(([b,d],i)=>`<a class="br card rv" href="shop.html?q=${encodeURIComponent(b)}" style="transition-delay:${(i%8)*40}ms"><span class="mono">${String(i+1).padStart(2,'0')}</span><b class="br-n">${VH.esc(b)}</b><span class="mono br-c">${[...d.c].slice(0,3).map(VH.catName).join(' · ')}</span><em class="mono">${d.n} part${d.n>1?'s':''} →</em></a>`).join('')}</div>`;
  $$('#brands .rv').forEach(VH.observe);
}

/* ---------- account / garage ---------- */
function garage(){
  if(!$('#acct-cars')) return;
  const cars=()=>{const g=VH.garage.list(),a=VH.garage.active();$('#acct-cars').innerHTML=g.length?`<ul class="acct-l">${g.map((c,i)=>`<li><span><b>${VH.esc(VH.garage.label(c))}</b><em class="mono">${VH.esc(c.en||'')}</em></span>${c===a||JSON.stringify(c)===JSON.stringify(a)?'<span class="chip red">Active</span>':`<button class="btn btn-sm" data-gsel="${i}">Make active</button>`}<a class="btn btn-sm" href="chassis.html?c=${encodeURIComponent(c.ch)}">Parts</a><button class="x" data-gdel="${i}" aria-label="Remove ${VH.esc(VH.garage.label(c))}">✕</button></li>`).join('')}</ul>`:'<div class="empty"><p>No cars yet. Add one to see fitment on every part.</p></div>'};
  cars(); document.addEventListener('vh:garage',cars);
  const drawB=()=>{const sb=LS.get('studioBuilds',[]).map((x,i)=>`<li>${x.img?`<img src="${x.img}" alt="" width="120" height="68">`:''}<span><b>${VH.esc(x.name)}</b><em class="mono">${x.n} parts · ${VH.money(x.total)} · ${new Date(x.date).toLocaleDateString('en-ZA')}</em></span><a class="btn btn-sm" href="studio.html#${VH.buildCode(x.s)}">Open</a><button class="x" data-sbdel="${i}" aria-label="Delete ${VH.esc(x.name)}">✕</button></li>`).join('');
  const pl=LS.get('plans',[]).map(x=>`<li><span><b>${VH.esc(x.name)}</b><em class="mono">${x.n} parts · ${VH.money(x.total)}</em></span><a class="btn btn-sm" href="plan.html#${x.code}">Open</a></li>`).join('');
  $('#acct-builds').innerHTML=(sb||pl)?`<ul class="acct-l">${sb}${pl}</ul>`:'<div class="empty"><p>No saved builds. Make one in <a class="red link-u" href="studio.html">the Studio</a> or <a class="red link-u" href="plan.html">Plan a build</a>.</p></div>';};
  drawB(); $('#acct-builds').addEventListener('click',e=>{const d=e.target.closest('[data-sbdel]');if(!d)return;const l=LS.get('studioBuilds',[]);l.splice(+d.dataset.sbdel,1);LS.set('studioBuilds',l);drawB()});
  const grid=(id,list,empty)=>{const el=$(id);el.innerHTML=list.length?list.map(h=>BYH[h]).filter(Boolean).map(p=>VH.card(p)).join(''):`<div class="empty card" style="grid-column:1/-1"><p>${empty}</p></div>`};
  grid('#acct-wish',VH.wish.list(),'Tap the heart on any part to save it here.'); grid('#acct-recent',LS.get('recent',[]),'Parts you view show up here.');
}

/* ---------- cart page ---------- */
function cart(){
  const el=$('#cartp'), more=$('#cart-more'), sug=$('#cart-sug');
  const pnL=p=>p.pnRef?'REF':'P/N';
  const draw=()=>{const L=VH.cart.lines(); const promo=LS.get('promo','');
    if(!L.length){
      el.innerHTML=`<div class="ct-empty"><div class="ct-empty-c"><span class="mono red">CART · EMPTY</span><h2 class="h2">Nothing on the bench yet.</h2><p>Add your car to My Garage and every part shows whether it fits. Can't find it? We source parts locally and internationally.</p>
        <div class="row"><a class="btn btn-red" href="shop.html">Shop all parts</a><button type="button" class="btn" data-open="garage">${ICON.car} Add my car</button><a class="btn btn-tq" href="source.html">Source it for me</a></div></div>
        <div class="ct-cats">${[['aero','Aero','category.html?c=aero'],['exhausts','Exhausts','category.html?c=exhausts'],['intakes','Intakes','category.html?c=intakes'],['ecu','ECU & packages','ecu.html']].map(([i,n,u])=>`<a href="${u}"><img src="assets/img/photo-${i}.jpg" alt="" width="600" height="400" loading="lazy"><b>${n}</b></a>`).join('')}</div></div>`;
      suggest([]);return}
    const total=VH.cart.total(), n=VH.cart.count(); const car=VH.garage.active();
    const wa=VH.waLink('Hi VagHaus, I\'d like to order:\n'+L.map(l=>`• ${l.p.t}${l.p.v.length>1?' ('+l.v.t+')':''} ×${l.q} — ${VH.money(l.sub)}`).join('\n')+'\nSubtotal '+VH.money(total)+(promo?'\nPromo code: '+promo:''));
    el.innerHTML=`<div class="ct"><div>
      <div class="ct-list"><div class="ct-lh" aria-hidden="true"><span>Part</span><span>Quantity</span><span>Total</span></div>
      <ul class="ct-l">${L.map(l=>`<li class="ct-i">
        <div class="ct-p"><a href="product.html?h=${l.p.h}" tabindex="-1" aria-hidden="true"><img src="${VH.img(l.p.img[0],240)}" alt="" width="96" height="96"></a>
          <div class="ct-b"><span class="mono">${VH.esc(l.p.b)} · ${pnL(l.p)} ${VH.esc(l.p.pn)}</span><a class="ct-t" href="product.html?h=${l.p.h}">${VH.esc(l.p.t)}</a>${l.p.v.length>1?`<span class="ct-v">${VH.esc(l.v.t)}</span>`:''}
          <span class="ct-unit">${VH.money(l.v.p)} each</span>${car?`<div>${VH.fitHTML(l.p,car)}</div>`:''}
          <button type="button" class="ct-rm" data-cq="${l.v.id}" data-d="-999" aria-label="Remove ${VH.esc(l.p.t)}">${ICON.trash}Remove</button></div></div>
        <div class="qty ct-q" role="group" aria-label="Quantity for ${VH.esc(l.p.t)}"><button type="button" data-cq="${l.v.id}" data-d="-1" aria-label="Decrease quantity"${l.q<=1?' title="Remove"':''}>−</button><span aria-live="polite">${l.q}</span><button type="button" data-cq="${l.v.id}" data-d="1" aria-label="Increase quantity">+</button></div>
        <b class="price ct-sub">${VH.money(l.sub)}</b></li>`).join('')}</ul>
      <div class="ct-foot"><a class="btn btn-sm btn-ghost" href="shop.html">← Continue shopping</a><span class="mono">${car?'Fitment shown for '+VH.esc(carLabel()):'<button type="button" class="link-u red" data-open="garage">Add your car</button> to check fitment'}</span></div></div>
      ${car&&L.some(l=>VH.fit(l.p,car)==='no')?`<div class="notice ct-warn"><b>Fitment check:</b>&nbsp;one or more parts aren't listed for your ${VH.esc(carLabel())}. <a class="red link-u" target="_blank" rel="noopener" href="${VH.waLink('Hi VagHaus, please check my cart fits my '+carLabel()+': '+L.map(l=>l.p.t).join('; '))}">Ask before you order</a></div>`:''}
    </div>
    <aside class="ct-s" aria-labelledby="ct-sum"><h2 class="h3" id="ct-sum">Order summary</h2>
      <div class="ct-kv"><span>Items · ${n}</span><span class="price">${VH.money(total)}</span></div>
      <div class="ct-kv"><span>Delivery</span><span class="mono">Calculated at checkout</span></div>
      ${VH.freeShip?`<div class="prog"><i style="width:${Math.min(100,total/VH.freeShip*100)}%"></i></div>`:''}
      <form class="ct-promo" id="promo-f"><label for="pc">${ICON.tag}Promo code</label><div class="row"><input class="inp" id="pc" name="code" placeholder="Enter code" value="${VH.esc(promo)}" autocomplete="off"><button class="btn btn-sm">Apply</button></div>
        ${promo?`<p class="ct-applied" role="status">${ICON.check}<span>${VH.esc(promo)} is applied at checkout</span><button type="button" data-promo-x>Remove</button></p>`:''}</form>
      <div class="ct-kv ct-tot"><span>Subtotal</span><span class="price">${VH.money(total)}</span></div>
      <p class="mono" style="font-size:11px;color:var(--meta);margin:-8px 0 0">VAT incl. Delivery and any promo discount are calculated at checkout.</p>
      <a class="btn btn-red ct-go" href="${VH.cart.checkoutURL(promo)}" data-checkout>${ICON.lock}Secure checkout</a>
      <a class="btn ct-alt" target="_blank" rel="noopener" data-wa="cart" href="${wa}">${ICON.wa}Order on WhatsApp</a>
      <div class="ct-pay"><img src="assets/img/pay-1.png" alt="Visa" width="62" height="20"><img src="assets/img/pay-2.png" alt="Mastercard" width="33" height="20"><span>Checkout opens the VagHaus Shopify store with these items in your cart.</span></div>
      <ul class="ct-trust"><li>${ICON.truck}<span><b>Nationwide delivery</b>Courier to your door, anywhere in South Africa.</span></li><li>${ICON.vin}<span><b>Fitment help from your VIN</b>Not sure? Send your VIN before you pay.</span></li><li>${ICON.search}<span><b>We source what you can't find</b><a class="link-u" href="source.html">Tell us what you need</a>.</span></li></ul>
    </aside></div>`;
    suggest(L)};
  // suggestions: fit the active car first, else share a chassis with the cart; fall back to newest with photos
  const suggest=L=>{const inCart=new Set(L.map(l=>l.p.h)); const car=VH.garage.active(); let s=[];
    if(car) s=P.filter(p=>!inCart.has(p.h)&&p.img.length&&VH.fit(p,car)==='ok');
    if(!s.length&&L.length){const ch=new Set(L.flatMap(l=>l.p.ch));s=P.filter(p=>!inCart.has(p.h)&&p.img.length&&p.ch.some(c=>ch.has(c)))}
    const eye=$('[data-cm-eye]'), hh=$('[data-cm-h]');
    if(!s.length){s=P.filter(p=>!inCart.has(p.h)&&p.img.length).sort((a,b)=>b.date.localeCompare(a.date));eye.textContent='New in';hh.textContent='Latest parts'}
    else{eye.textContent='Complete the build';hh.textContent=car?'Fits your '+carLabel():'Pairs with your cart'}
    s=s.slice(0,4); more.hidden=!s.length; sug.innerHTML=s.map(p=>VH.card(p)).join('')};
  draw();
  document.addEventListener('vh:garage',draw);
  addEventListener('storage',e=>{if(e.key==='vh-cart')draw()});
  // cart drawer / card "Add" buttons change the cart too
  document.addEventListener('click',e=>{if(e.target.closest('[data-add],[data-q]'))setTimeout(draw,0)});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-cq]');if(b){const it=VH.cart.items().find(x=>x.vid==b.dataset.cq);if(it){const removing=it.q+ +b.dataset.d<=0;VH.cart.setQ(it.vid,it.q+ +b.dataset.d);if(removing)VH.toast('Removed from cart')}draw()}
    if(e.target.closest('[data-promo-x]')){LS.set('promo','');draw();VH.toast('Code removed')}
    if(e.target.closest('[data-checkout]'))VH.track('begin_checkout',{value:VH.cart.total()})});
  el.addEventListener('submit',e=>{if(e.target.id==='promo-f'){e.preventDefault();const v=e.target.code.value.trim().toUpperCase();LS.set('promo',v);draw();VH.toast(v?`Code ${v} will be applied at checkout`:'Code cleared')}});
}
function confirm(){ VH.track('purchase_confirm_view'); }

/* ---------- compare page ---------- */
function compare(){
  const el=$('#cmpp');
  const draw=()=>{const L=VH.compare.list().map(h=>BYH[h]).filter(Boolean); const car=VH.garage.active();
    if(!L.length){el.innerHTML=`<div class="empty card"><p>No parts to compare yet. Use the compare button on any product card.</p><a class="btn btn-red" href="shop.html">Shop parts</a></div>`;return}
    const row=(l,f)=>`<tr><th scope="row">${l}</th>${L.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`;
    el.innerHTML=`<div class="cmp-wrap"><table class="cmp-t"><thead><tr><td></td>${L.map(p=>`<th scope="col"><img src="${VH.img(p.img[0],300)}" alt="" width="150" height="150"><a href="product.html?h=${p.h}">${VH.esc(p.t)}</a><button class="x" data-cmp="${p.h}" aria-label="Remove ${VH.esc(p.t)} from compare">✕</button></th>`).join('')}</tr></thead><tbody>
     ${row('Price',p=>`<b class="mono">${p.pmax>p.p?'From ':''}${VH.money(p.p)}</b>`)}${row('Brand',p=>VH.esc(p.b))}${row('System',p=>p.c.map(VH.catName).join(', '))}${row('Material',p=>p.mat.join(', ')||'—')}${row('Chassis / engine',p=>p.ch.concat(p.en).map(c=>`<span class="code">${c}</span>`).join(' ')||'—')}${car?row('Fits '+VH.esc(carLabel()),p=>VH.fitHTML(p,car)):''}${row('Options',p=>p.v.length)}${row('',p=>p.v.length>1?`<a class="btn btn-sm" href="product.html?h=${p.h}">Choose option</a>`:`<button class="btn btn-sm btn-red" data-add="${p.h}">Add to cart</button>`)}
     </tbody></table></div>`};
  draw(); document.addEventListener('click',e=>{if(e.target.closest('[data-cmp]'))setTimeout(draw,0)}); document.addEventListener('vh:garage',draw);
}

/* ---------- plan a build ---------- */
function plan(){
  const SYS=[['aero','Aero'],['carbon','Carbon'],['intakes','Intake'],['exhausts','Exhaust'],['turbo','Turbo & cooling'],['ecu','ECU'],['packages','Packages'],['ethanol','Ethanol'],['suspension','Suspension'],['brakes','Brakes'],['wheels','Wheels'],['lighting','Lighting'],['interior','Interior'],['accessories','Protection & extras']];
  const PRE={daily:['intakes','lighting','interior','accessories'],street:['aero','intakes','exhausts','ecu'],track:['turbo','ecu','accessories','suspension','brakes'],show:['aero','carbon','lighting','interior']};
  let st={goal:null,budget:60000,sys:[],parts:[]}; const code=location.hash.length>4?VH.readCode(location.hash):null; if(code&&code.plan) st=Object.assign(st,code.plan);
  const carEl=$('#pl-car');
  const drawCar=()=>{const c=VH.garage.active(); carEl.innerHTML=c?`<div class="row" style="justify-content:space-between"><b class="pl-car">${VH.esc(carLabel())}</b><button class="btn btn-sm" data-open="garage">Change</button></div>`:VH.fitmentForm('pf',true); if(!c)VH.bindFitmentForm($('#pf'),()=>{}); drawParts()};
  const fits=p=>{const c=VH.garage.active();return c?VH.fit(p,c):'warn'};
  function drawParts(){
    $$('.goal').forEach(g=>g.setAttribute('aria-checked',g.dataset.goal===st.goal));
    $('#pl-b').value=st.budget; $('#pl-bv').textContent=VH.money(st.budget)+(st.budget>=200000?'+':'');
    $('#pl-sys').innerHTML=SYS.map(([k,n])=>`<button class="chip${st.sys.includes(k)?' on':''}" aria-pressed="${st.sys.includes(k)}" data-sys="${k}">${n}</button>`).join('');
    const c=VH.garage.active();
    $('#pl-parts').innerHTML=st.sys.map(k=>{const L=P.filter(p=>p.c.includes(k)&&fits(p)!=='no').sort((a,b)=>(fits(a)==='ok'?0:1)-(fits(b)==='ok'?0:1)||a.p-b.p).slice(0,8);
      return `<div class="pl-sec"><h3 class="mono">${VH.catName(k)} <span>${L.length?L.length+' matches':'none listed'}</span></h3>${L.length?`<ul class="st-plist">${L.map(p=>`<li><label class="st-pi"><input type="checkbox" data-pp="${p.h}"${st.parts.includes(p.h)?' checked':''}><img src="${VH.img(p.img[0],120)}" alt="" width="56" height="56" loading="lazy"><span><b>${VH.esc(p.t)}</b><em class="mono">${VH.money(p.p)}${p.pmax>p.p?' +':''} · ${c?{ok:'✓ fits',warn:'! check fitment'}[fits(p)]:VH.esc(p.b)}</em></span></label><a class="mono st-spec" href="product.html?h=${p.h}" target="_blank" rel="noopener">SPEC ↗</a></li>`).join('')}</ul>`:`<div class="notice">Nothing listed${c?' for your car':''} in ${VH.catName(k)}. <a class="red link-u" href="source.html?q=${encodeURIComponent(VH.catName(k)+(c?' for '+carLabel():''))}">Source it →</a></div>`}</div>`}).join('')||'<p class="mono" style="color:var(--meta)">Pick a goal or tap systems above.</p>';
    sum();
  }
  function sum(){
    const items=st.parts.map(h=>BYH[h]).filter(Boolean), total=items.reduce((a,p)=>a+p.p,0), over=total>st.budget&&st.budget<200000;
    const cd=VH.buildCode({plan:st}); history.replaceState(null,'','#'+cd);
    const link=location.href; const c=VH.garage.active(); const g8x=c&&['G80','G82','G83','G87'].includes(c.ch);
    $('#pl-sum').innerHTML=`<span class="mono">BUILD SHEET · ${st.goal?st.goal.toUpperCase():'NO GOAL'}</span><h2 class="h3" style="margin:10px 0">${c?VH.esc(carLabel()):'Your car'}</h2>
     <div class="ring-wrap"><svg viewBox="0 0 120 120" class="ring" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="60" cy="60" r="52" fill="none" stroke="${over?'var(--red)':'url(#rg)'}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${Math.min(1,total/st.budget)*326.7} 326.7" transform="rotate(-90 60 60)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#2B4BFF"/><stop offset="1" stop-color="#E0A63A"/></linearGradient></defs></svg><div><b>${VH.money(total)}</b><span class="mono">${Math.round(total/st.budget*100)}% of ${VH.money(st.budget)}</span></div></div>
     ${over?'<div class="notice" style="margin:10px 0">Over budget — untick a part or raise the budget.</div>':''}
     ${items.length?`<ul class="st-sl">${items.map(p=>`<li><span>${VH.esc(p.t)}</span><b class="mono">${VH.money(p.p)}</b></li>`).join('')}</ul>`:'<p class="mono" style="color:var(--meta);font-size:12px">No parts picked yet.</p>'}
     <div class="st-acts">${items.length?`<button class="btn btn-red" data-pl="cart">Add all to cart</button>`:''}<a class="btn btn-tq" target="_blank" rel="noopener" data-wa="plan" href="${VH.waLink(`Hi VagHaus, please quote my build plan${c?' for my '+carLabel():''} (${st.goal||'custom'}, budget ${VH.money(st.budget)}):\n`+items.map(p=>'• '+p.t).join('\n')+`\nTotal ${VH.money(total)}\n${link}`)}">Quote on WhatsApp</a><button class="btn" data-pl="copy">Copy link</button><button class="btn" data-pl="save">Save build</button>${g8x?`<a class="btn" style="grid-column:1/-1" href="studio.html#${VH.buildCode({parts:st.parts})}">See it in the Studio</a>`:''}</div>
     <p class="mono" style="font-size:11px;color:var(--meta);margin-top:12px">Prices from the live catalogue. Fitting not included. Fitment confirmed on VIN check.</p>`;
  }
  const P0=$('#plan');
  P0.addEventListener('click',e=>{const g=e.target.closest('[data-goal]');if(g){st.goal=g.dataset.goal;st.sys=[...PRE[st.goal]];drawParts();VH.track('plan_goal',{goal:st.goal});return}
    const s=e.target.closest('[data-sys]');if(s){const k=s.dataset.sys;st.sys=st.sys.includes(k)?st.sys.filter(x=>x!==k):st.sys.concat(k);drawParts();return}
    const a=e.target.closest('[data-pl]');if(!a)return;const k=a.dataset.pl;
    if(k==='cart')VH.cart.addMany(st.parts.map(h=>({h})));
    if(k==='copy')navigator.clipboard?.writeText(location.href).then(()=>VH.toast('Build link copied'));
    if(k==='save'){const items=st.parts.map(h=>BYH[h]).filter(Boolean);const pl=LS.get('plans',[]);pl.unshift({name:(carLabel()||'Build')+' · '+(st.goal||'custom'),n:items.length,total:items.reduce((a,p)=>a+p.p,0),code:VH.buildCode({plan:st})});LS.set('plans',pl.slice(0,8));VH.toast('Saved to My Garage')}});
  P0.addEventListener('change',e=>{const h=e.target.dataset.pp;if(h){st.parts=e.target.checked?[...new Set(st.parts.concat(h))]:st.parts.filter(x=>x!==h);sum()}});
  $('#pl-b').addEventListener('input',e=>{st.budget=+e.target.value;$('#pl-bv').textContent=VH.money(st.budget)+(st.budget>=200000?'+':'');sum()});
  document.addEventListener('vh:garage',drawCar); drawCar();
}

/* ---------- build gallery ---------- */
// Fitted builds (manufacturer photos of real cars wearing catalogue parts), customer builds, Studio concepts.
function FITTED(){return (window.VH_FITTED||[]).map(window.VH_resolveFitted).filter(b=>b.items.length&&b.photos.length)}
function CUSTOMER(){return (window.VH_CUSTOMER_BUILDS||[]).map(b=>{const items=(b.parts||[]).map(h=>BYH[h]).filter(Boolean);
  return Object.assign({style:'Customer',kit:b.name||'',chassis:'',model:b.car||''},b,{kind:'customer',car:b.car||'',items,photos:(b.photos||[]).map(u=>({u,own:true})),total:items.reduce((a,p)=>a+p.p,0)})}).filter(b=>b.photos.length)}
function gMakes(){return [['Volkswagen','VW'],['Audi','Audi'],['BMW','BMW'],['Mercedes-Benz','Mercedes']]}
function gSrc(ph,w){return ph.local?ph.u:VH.img(ph.u,w)}
function gCredit(ph){return ph.own?'Photo: the owner, shared with permission':ph.local?'3D Studio render, not a real car':`Photo: ${ph.p.b==='VagHaus Performance'?'manufacturer':VH.esc(ph.p.b)} product imagery`}
function gFitsMine(b){const c=VH.garage.active();return !!c&&b.items.some(p=>VH.fit(p,c)==='ok')}
function gCard(b,i){
  const a=b.photos[0], c=b.photos[1], href=`build.html?id=${encodeURIComponent(b.id)}`, n=b.items.length;
  return `<article class="fg-card rv" data-make="${VH.esc(b.make)}" data-style="${VH.esc(b.style)}">
  <a class="fg-ph" href="${href}" tabindex="-1" aria-hidden="true">
    <img class="fg-a" src="${gSrc(a,800)}" srcset="${gSrc(a,480)} 480w, ${gSrc(a,800)} 800w, ${gSrc(a,1200)} 1200w" sizes="(max-width:700px) 100vw, (max-width:1100px) 50vw, 33vw" alt="" loading="${i<3?'eager':'lazy'}" decoding="async" width="1200" height="800">
    ${c?`<img class="fg-b" src="${gSrc(c,800)}" alt="" loading="lazy" decoding="async" width="1200" height="800">`:''}
    <span class="fg-tags"><span class="chip">${VH.esc(b.chassis||b.make)}</span><span class="chip">${b.kind==='customer'?'Customer build':VH.esc(b.style)}</span>${gFitsMine(b)?'<span class="chip fg-mine">Fits your car</span>':''}</span>
    <span class="fg-n mono">${b.photos.length} photo${b.photos.length>1?'s':''}</span>
  </a>
  <div class="fg-body">
    <span class="mono fg-make">${VH.esc(b.make)}</span>
    <h3 class="fg-t"><a href="${href}">${VH.esc(b.model)}${b.chassis?` <span>${VH.esc(b.chassis)}</span>`:''}</a></h3>
    <p class="fg-kit">${VH.esc(b.kit)}</p>
    ${n?`<ul class="fg-parts" aria-label="Parts on this car">${b.items.slice(0,4).map(p=>`<li title="${VH.esc(p.t)}"><img src="${VH.img(p.img[0],120)}" alt="" width="48" height="48" loading="lazy" decoding="async"></li>`).join('')}${n>4?`<li class="more">+${n-4}</li>`:''}</ul>`:''}
    <div class="fg-f"><span class="fg-pr">${n?`<b class="price">${VH.money(b.total)}</b><em class="mono">${n} part${n>1?'s':''}</em>`:''}</span><a class="btn btn-sm" href="${href}" aria-label="View build: ${VH.esc(b.make+' '+b.model+' '+(b.chassis||''))}, ${VH.esc(b.kit)}">View build →</a></div>
    <p class="fg-cr mono">${gCredit(a)}</p>
  </div></article>`;
}
async function snapshots(B){
  // render each concept build's paint on the real model (falls back to the static render)
  try{ const M=await import('./car3d.mjs'+new URL(import.meta.url).search); if(!M.supportsWebGL()) return null; const {THREE}=M;
    const c=document.createElement('canvas'); const R=M.makeRenderer(c,{alpha:true,preserve:true}); R.setPixelRatio(1); R.setSize(1200,720,false);
    const sc=new THREE.Scene(); sc.environment=M.hexEnvironment(R); const cam=new THREE.PerspectiveCamera(30,1200/720,.1,100); cam.position.set(5.1,1.55,-5.4); cam.lookAt(0,.6,0);
    const ctl=await M.loadCar("g82"); sc.add(ctl.root); const f=M.floor(); f.userData.f.visible=false; sc.add(f);
    const out=B.map(b=>{ctl.setPaint(b.paint,b.finish);ctl.setCaliper(b.caliper);ctl.setWheel(b.wheel);R.render(sc,cam);return c.toDataURL('image/webp',.86)});
    R.dispose(); return out; }catch(e){ return null; }
}
async function builds(){
  const F=FITTED(), el=$('#fg');
  // hero collage: three different makes (portrait-friendly photo first)
  const pick=["a45-w177-armorextend","m4-f82-splitters","rs3-8y5-sooqoo-aero"].map(i=>F.find(b=>b.id===i)).filter(Boolean);F.forEach(b=>{if(pick.length<3&&!pick.some(x=>x.make===b.make))pick.push(b)});
  $('#fg-hero').innerHTML=pick.map((b,i)=>`<a class="fg-hi fg-hi${i}" href="build.html?id=${b.id}" tabindex="-1"><img src="${gSrc(b.photos[0],i?700:1100)}" alt="" width="1200" height="800" decoding="async" fetchpriority="${i?'auto':'high'}"><span class="mono">${VH.esc(b.make+' '+b.model+' '+b.chassis)}</span></a>`).join('');
  el.innerHTML=F.map(gCard).join('');
  // filters (state in the URL: ?make=BMW&style=Carbon)
  const STY=[...new Set(F.map(b=>b.style))];
  const st={make:VH.q('make')||'all',style:VH.q('style')||'all'};
  if(st.make!=='all'&&!gMakes().some(m=>m[0]===st.make))st.make='all'; if(st.style!=='all'&&!STY.includes(st.style))st.style='all';
  const cnt=(k,v)=>F.filter(b=>(v==='all'||b[k]===v)&&(k==='make'?(st.style==='all'||b.style===st.style):(st.make==='all'||b.make===st.make))).length;
  function draw(){
    $('#fg-make').innerHTML=[['all','All makes']].concat(gMakes()).map(([v,n])=>`<button class="fg-chip${cnt("make",v)?"":" z"}" data-fk="make" data-fv="${v}" aria-pressed="${st.make===v}">${n}<em>${cnt('make',v)}</em></button>`).join('');
    $('#fg-style').innerHTML=[['all','All styles']].concat(STY.map(s=>[s,s])).map(([v,n])=>`<button class="fg-chip${cnt("style",v)?"":" z"}" data-fk="style" data-fv="${v}" aria-pressed="${st.style===v}">${n}<em>${cnt('style',v)}</em></button>`).join('');
    let n=0; $$('.fg-card',el).forEach(c=>{const ok=(st.make==='all'||c.dataset.make===st.make)&&(st.style==='all'||c.dataset.style===st.style);c.hidden=!ok;if(ok){n++;c.classList.add('in')}});
    $('#fg-count').textContent=n?`${n} build${n>1?'s':''}`:'';
    let empty=$('.fg-empty',el); if(!n&&!empty){el.insertAdjacentHTML('beforeend',`<div class="fg-empty card"><p>No builds for that combination yet.</p><button class="btn btn-sm" data-freset>Show all builds</button></div>`)} else if(n&&empty) empty.remove();
    const u=new URL(location.href); ['make','style'].forEach(k=>st[k]==='all'?u.searchParams.delete(k):u.searchParams.set(k,st[k])); history.replaceState(null,'',u);
  }
  $('.fg-bar').addEventListener('click',e=>{const b=e.target.closest('[data-fk]');if(!b)return;st[b.dataset.fk]=b.dataset.fv;draw();const sc=$(".fg-sec");if(sc.getBoundingClientRect().top<0)scrollTo({top:scrollY+sc.getBoundingClientRect().top-90,behavior:RM?"auto":"smooth"});VH.track('gallery_filter',{[b.dataset.fk]:b.dataset.fv})});
  el.addEventListener('click',e=>{if(e.target.closest('[data-freset]')){st.make=st.style='all';draw()}});
  draw(); document.addEventListener('vh:garage',()=>{el.innerHTML=F.map(gCard).join('');draw()});
  // customer builds — client-supplied only (VH_CUSTOMER_BUILDS)
  const C=CUSTOMER();
  $('#cbuilds').innerHTML=(C.length?`<div class="fg-grid">${C.map(gCard).join('')}</div>`:'')+`<div class="card cb-cta"><div><h3 class="h3">${C.length?'Built something with VagHaus parts?':'No customer builds published yet.'}</h3><p>Customer builds from @vaghaus_sa go here, with the owner's permission and the exact parts fitted. Send us photos of your car and your parts list.</p></div><div class="row"><a class="btn btn-red" target="_blank" rel="noopener" data-wa="submit-build" href="${VH.waLink('Hi VagHaus, I\'d like to submit my build for the gallery. Car: ')}">Submit my build</a><a class="btn btn-tq" href="https://www.instagram.com/vaghaus_sa/" target="_blank" rel="noopener">Tag @vaghaus_sa</a></div></div>`;
  $$('.fg-card',$('#cbuilds')).forEach(c=>c.classList.add('in'));
  // Studio concepts (3D renders) — lower, clearly labelled
  const B=(window.VH_BUILDS||[]).map(window.VH_resolveBuild), ce=$('#cpts');
  ce.innerHTML=B.map(b=>`<article class="cpt" style="--bg:${b.bg}"><a class="cpt-ph" href="build.html?id=${b.id}" tabindex="-1" aria-hidden="true"><img class="cpt-img" src="assets/img/m4-rear34-sm.webp" alt="" width="1200" height="675" loading="lazy" decoding="async"><span class="chip">3D concept</span></a>
    <div class="cpt-b"><span class="mono">${VH.esc(b.style)} · ${b.items.length} parts</span><h3 class="h3"><a href="build.html?id=${b.id}">${VH.esc(b.name)}</a></h3><p>${VH.esc(b.note)}</p><div class="cpt-f"><b class="price">${VH.money(b.total)}</b><a class="btn btn-sm btn-ghost" href="build.html?id=${b.id}" aria-label="${VH.esc(b.name)} concept build sheet">Build sheet →</a></div></div></article>`).join('');
  const io=new IntersectionObserver(async es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();const shots=await snapshots(B);if(shots)$$('.cpt-img',ce).forEach((im,i)=>{im.src=shots[i];im.classList.add('shot')})},{rootMargin:'300px'}); io.observe(ce);
}
async function build(){
  const id=VH.q('id'), el=$('#bdet'), F=FITTED();
  let b=F.find(x=>x.id===id)||CUSTOMER().find(x=>x.id===id), concept=null;
  if(!b){const c0=(window.VH_BUILDS||[]).find(x=>x.id===id); if(c0){concept=window.VH_resolveBuild(c0); b=Object.assign({},concept,{kind:'concept',make:'BMW',model:concept.name,chassis:'G82',kit:'Studio concept on a BMW M4 G82',photos:[{u:'assets/img/m4-hero34.webp',local:true}]})}}
  if(!b) b=F[0];
  const title=b.kind==='concept'?`${b.name} concept build`:`${b.make} ${b.model} ${b.chassis} · ${b.kit}`;
  document.title=`${title} | VagHaus Performance`; VH.track('build_view',{id:b.id,kind:b.kind});
  const N=b.photos.length, carName=b.kind==='concept'?'BMW M4 Competition G82 (3D model)':`${b.make} ${b.model} ${b.chassis}`.trim();
  const note={fitted:`These photos are the manufacturer's product imagery from the listings below, showing the parts fitted on a real car. It is not a VagHaus customer car. Fitment depends on your exact model and year, so send us your VIN and we'll confirm.`,
    customer:'Customer build: photos shared by the owner with permission. Parts listed are the ones fitted to this car.',
    concept:'3D Studio render of a generic BMW M4 G82, not a real car. Every part is a live catalogue listing; prices are base prices.'}[b.kind];
  const pTitle=ph=>ph.p?` · ${VH.esc(ph.p.t)}`:'';
  el.innerHTML=`<nav class="crumbs mono" aria-label="Breadcrumb"><a href="index.html">Home</a><a href="builds.html">Build gallery</a><span>${VH.esc(b.kind==='concept'?b.name:b.model+' '+b.chassis)}</span></nav>
  <div class="bx">
   <div class="bx-gal">
    <div class="bx-stage" role="region" aria-roledescription="carousel" aria-label="Photos of the ${VH.esc(carName)}">
     <div class="bx-track" data-lenis-prevent tabindex="0" aria-label="Use the arrow keys to change photo">${b.photos.map((ph,i)=>`<figure class="bx-slide" role="group" aria-roledescription="slide" aria-label="Photo ${i+1} of ${N}">
       <img class="bx-bg" src="${gSrc(ph,80)}" alt="" aria-hidden="true" decoding="async"${i?' loading="lazy"':''}>
       <img class="bx-img" src="${gSrc(ph,1400)}"${ph.local?'':` srcset="${gSrc(ph,800)} 800w, ${gSrc(ph,1200)} 1200w, ${gSrc(ph,1600)} 1600w" sizes="(max-width:1000px) 100vw, 62vw"`} alt="${VH.esc(carName)}${b.kind==='fitted'?' fitted with the '+VH.esc(b.kit):''}, photo ${i+1}" width="2000" height="1333" decoding="async"${i?' loading="lazy"':' fetchpriority="high"'}>
       <figcaption class="mono">${gCredit(ph)}${pTitle(ph)}</figcaption></figure>`).join('')}</div>
     ${N>1?`<button class="bx-nav bx-prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m15 5-7 7 7 7"/></svg></button><button class="bx-nav bx-next" aria-label="Next photo"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 5 7 7-7 7"/></svg></button><span class="bx-ct mono" aria-hidden="true">1 / ${N}</span>`:''}
    </div>
    ${N>1?`<div class="bx-thumbs" aria-label="Choose a photo">${b.photos.map((ph,i)=>`<button class="bx-th" data-go="${i}" aria-label="Show photo ${i+1}" aria-current="${i===0}"><img src="${gSrc(ph,240)}" alt="" width="240" height="160" loading="lazy" decoding="async"></button>`).join('')}</div>`:''}
   </div>
   <aside class="bx-side">
    <span class="eyebrow">VH-09 · ${VH.esc(b.make)} · ${VH.esc(b.kind==='concept'?'3D concept':b.style)}</span>
    <h1 class="bx-h1">${b.kind==='concept'?VH.esc(b.name):`${VH.esc(b.model)} <span class="red">${VH.esc(b.chassis)}</span>`}</h1>
    <p class="bx-kit">${VH.esc(b.kit)}</p>
    <p class="bx-note">${VH.esc(b.note||'')}</p>
    <dl class="bx-spec"><div><dt>Car</dt><dd>${VH.esc(carName)}</dd></div><div><dt>Parts</dt><dd>${b.items.length}</dd></div><div><dt>Photos</dt><dd>${N}</dd></div><div><dt>Total</dt><dd>${VH.money(b.total)}</dd></div></dl>
    <div class="card bx-box">
     <h2 class="h3">Parts on this car</h2>
     <ul class="bx-pl">${b.items.map(p=>`<li><label><input type="checkbox" checked data-bp="${p.h}" aria-label="Include ${VH.esc(p.t)}"><img src="${VH.img(p.img[0],120)}" alt="" width="52" height="52" loading="lazy" decoding="async"><span><a href="product.html?h=${p.h}">${VH.esc(p.t)}</a><em class="mono">${VH.esc(p.b)}</em>${VH.fitHTML(p)}</span><b class="mono">${VH.money(p.p)}${p.pmax>p.p?'+':''}</b></label></li>`).join('')}</ul>
     <div class="bx-tot"><span>Total <em class="mono" id="bx-n"></em></span><b class="price" id="bx-t"></b></div>
     <p class="mono bx-fine">Base prices from the live catalogue. Options such as finish or material can change the price.</p>
     <div class="bx-acts"><button class="btn btn-red" data-ball>Add all to cart</button><a class="btn" id="bx-plan" href="plan.html">Plan this build</a><a class="btn btn-tq bx-wa" id="bx-wa" target="_blank" rel="noopener" data-wa="build" href="#">WhatsApp us about this build</a>${concept?`<a class="btn btn-tq" href="studio.html#${VH.buildCode({car:'g82',paint:concept.paint,finish:concept.finish,caliper:concept.caliper,wheel:concept.wheel,parts:concept.items.map(p=>p.h)})}">Open in the Studio</a>`:''}</div>
    </div>
    <div class="notice bx-honest"><span aria-hidden="true">ⓘ</span><div>${note}</div></div>
   </aside>
  </div>
  <section class="sec bx-sec" aria-labelledby="bx-ph"><div class="sec-head"><div><span class="eyebrow">In this build</span><h2 id="bx-ph" class="h2" style="margin-top:12px">Every part, ready to order.</h2></div></div><div class="pgrid">${b.items.map(p=>VH.card(p)).join('')}</div></section>
  <section class="sec bx-sec" aria-labelledby="bx-mh"><div class="sec-head"><div><span class="eyebrow">Keep looking</span><h2 id="bx-mh" class="h2" style="margin-top:12px">More ${b.kind==='concept'?'':VH.esc(b.make)+' '}builds.</h2></div><a class="btn btn-tq" href="builds.html${b.kind==='concept'?'':'?make='+encodeURIComponent(b.make)}">See all →</a></div><div class="fg-grid" id="bx-more"></div></section>`;
  const more=F.filter(x=>x.id!==b.id&&x.make===b.make).concat(F.filter(x=>x.id!==b.id&&x.make!==b.make)).slice(0,3);
  $('#bx-more').innerHTML=more.map(gCard).join(''); $$('#bx-more .fg-card').forEach(c=>c.classList.add('in'));
  // parts selection → totals, cart, plan and WhatsApp links
  const sel=()=>$$('[data-bp]',el).filter(i=>i.checked).map(i=>BYH[i.dataset.bp]).filter(Boolean);
  function sync(){const L=sel(), t=L.reduce((a,p)=>a+p.p,0), all=L.length===b.items.length;
    $('#bx-t').textContent=VH.money(t); $('#bx-n').textContent=`(${L.length} of ${b.items.length} part${b.items.length>1?'s':''})`;
    const ba=$('[data-ball]'); ba.textContent=all?'Add all to cart':L.length?`Add ${L.length} part${L.length>1?'s':''} to cart`:'Select a part'; ba.disabled=!L.length;
    $('#bx-plan').href='plan.html#'+VH.buildCode({plan:{goal:null,budget:Math.min(200000,Math.max(60000,Math.ceil(t/10000)*10000)),sys:[...new Set(L.flatMap(p=>p.c))],parts:L.map(p=>p.h)},parts:L.map(p=>p.h)});
    const g=VH.garage.active(), car=g&&(b.kind==="concept"||g.make===b.make)?carLabel():"";
    $('#bx-wa').href=VH.waLink(`Hi VagHaus, I like the ${b.kind==='concept'?b.name+' concept build':b.kit+' on the '+carName} in your build gallery. Please quote these parts for ${car?'my '+car:'my car'}:\n`+L.map(p=>'• '+p.t+' ('+VH.money(p.p)+')').join('\n'));
  }
  el.addEventListener('change',e=>{if(e.target.matches('[data-bp]'))sync()}); sync();
  $('[data-ball]').addEventListener('click',()=>{const L=sel();if(L.length){VH.cart.addMany(L.map(p=>({h:p.h})));VH.track('build_add_all',{id:b.id,n:L.length})}});
  // gallery: native scroll-snap track (swipe), arrows, thumbnails, keyboard
  const tr=$('.bx-track',el); let cur=0;
  const go=i=>{i=Math.max(0,Math.min(N-1,i));tr.scrollTo({left:i*tr.clientWidth,behavior:RM?'auto':'smooth'})};
  const mark=i=>{if(i===cur)return;cur=i;const ct=$('.bx-ct',el);if(ct)ct.textContent=`${i+1} / ${N}`;$$('.bx-th',el).forEach((t,k)=>t.setAttribute('aria-current',k===i));const th=$$('.bx-th',el)[i];if(th)th.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'})};
  tr.addEventListener('scroll',()=>mark(Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth))),{passive:true});
  el.addEventListener('click',e=>{const t=e.target.closest('[data-go]');if(t)go(+t.dataset.go);if(e.target.closest('.bx-prev'))go(cur-1);if(e.target.closest('.bx-next'))go(cur+1)});
  tr.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}});
  addEventListener('resize',()=>{tr.scrollLeft=cur*tr.clientWidth},{passive:true});
  if(concept){const shots=await snapshots([concept]); if(shots){$('.bx-img',el).src=shots[0];$('.bx-img',el).removeAttribute('srcset');$('.bx-bg',el).src=shots[0];const sl=$('.bx-slide',el);sl.classList.add('shot');sl.style.background=`radial-gradient(90% 90% at 50% 60%,${concept.bg} 0%,#0b0b0c 100%)`}}
}

/* ---------- inspiration moodboards ---------- */
function inspiration(){
  const T=(re,c)=>P.filter(p=>(!c||p.c.some(x=>c.includes(x)))&&re.test(p.t));
  const BOARDS=[
   ['oem','OEM+','Factory-plus. Subtle lips, smoked lights, quality interior touches — looks like it left the factory that way.',['#d9dbde','#2a2d31','#7d828a'],T(/lip|grille|paddle|tail light|light/i,['aero','lighting','interior']),'daily'],
   ['street','Street','Aero that works, a valved exhaust you can choose to wake up, and a tune.',['#C81E16','#151619','#E1251B'],T(/./,['exhausts','intakes','aero']),'street'],
   ['track','Track','Cool, fed and protected. Oil coolers, guards, braces and the software to use them.',['#2B4BFF','#0B0B0C','#E0A63A'],T(/./,['turbo','accessories','ecu','packages']),'track'],
   ['stealth','Stealth Black','Gloss black everything, smoked glass, carbon in the right places. Seen before it is heard.',['#0f1012','#1b1c1f','#3a3d42'],T(/black|carbon|smoke|tail/i,['aero','carbon','lighting']),'street'],
   ['show','Show','Loud colour, big carbon, details people photograph at the meet.',['#E0A63A','#8A3FFC','#121316'],T(/carbon|csl|wing|spoiler|red/i,['aero','carbon','interior']),'show']];
  const nav=$('#ins-nav'); nav.setAttribute('role','group'); nav.setAttribute('aria-label','Filter inspiration boards');
  nav.innerHTML=`<button type="button" class="chip" data-ins="all" aria-pressed="true">All inspirations <em>${BOARDS.length}</em></button>`+BOARDS.map(b=>`<button type="button" class="chip" data-ins="${b[0]}" aria-pressed="false">${b[1]}</button>`).join('');
  const ov=document.createElement('section'); ov.className='wrap ins-all'; ov.setAttribute('aria-labelledby','ins-all-h');
  ov.innerHTML=`<div class="ins-all-h"><span class="eyebrow">All inspirations</span><h2 id="ins-all-h" class="h2">Every board at a glance</h2></div><div class="ins-grid">${BOARDS.map((b,i)=>{const L=b[4].filter(p=>p.img[0]);return `<a class="ins-card rv" href="#b-${b[0]}" data-go="${b[0]}" style="transition-delay:${i*70}ms"><div class="ins-col">${L.slice(0,3).map(p=>`<img src="${VH.img(p.img[0],400)}" alt="" width="400" height="400" loading="lazy">`).join('')}</div><div class="ins-meta"><span class="mono">Board ${String(i+1).padStart(2,'0')} · ${Math.min(L.length,7)} parts</span><h3>${b[1]}</h3><p>${b[2]}</p><div class="pal">${b[3].map(c=>`<span style="background:${c}"></span>`).join('')}</div></div></a>`}).join('')}</div>`;
  $('#ins').before(ov);
  const show=id=>{$$('[data-ins]',nav).forEach(x=>x.setAttribute('aria-pressed',x.dataset.ins===id));ov.hidden=id!=='all';$$('#ins .board').forEach(bd=>bd.hidden=id!=='all'&&bd.id!=='b-'+id);(id==='all'?ov:$('#b-'+id)).scrollIntoView({behavior:'smooth',block:'start'})};
  nav.addEventListener('click',e=>{const b=e.target.closest('[data-ins]');if(b)show(b.dataset.ins)});
  ov.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a){e.preventDefault();show(a.dataset.go)}});
  $('#ins').innerHTML=BOARDS.map((b,i)=>{const L=b[4].filter(p=>p.img[0]).slice(0,7);return `<section class="board" id="b-${b[0]}" aria-labelledby="bh-${b[0]}"><div class="board-h"><span class="mono">BOARD ${String(i+1).padStart(2,'0')} · ${L.length} parts</span><h2 id="bh-${b[0]}" class="h1">${b[1]}</h2><p class="lead">${b[2]}</p><div class="pal">${b[3].map(c=>`<span style="background:${c}" title="${c}"></span>`).join('')}</div><div class="row"><a class="btn btn-red btn-sm" href="plan.html#${VH.buildCode({plan:{goal:b[5],budget:60000,sys:[...new Set(L.flatMap(p=>p.c))].slice(0,4),parts:[]}})}">Plan this look</a><a class="btn btn-sm btn-tq" href="studio.html">Try it in the Studio</a></div></div>
   <div class="mood">${L.map((p,j)=>`<a class="mood-i m${j} rv" href="product.html?h=${p.h}" data-cursor="view"><img src="${VH.img(p.img[0],700)}" alt="${VH.esc(p.t)}" width="700" height="700" loading="lazy"><span class="mono">${VH.esc(p.t)} · ${VH.money(p.p)}</span></a>`).join('')}</div></section>`}).join('');
  $$('#ins .rv,.ins-all .rv').forEach(VH.observe);
}

/* VH-16A account — sign in / register (posts to the Shopify store) */
function account(){
  const tabs=$$('.acc-tabs [role=tab]'), ind=$('.acc-ind');
  const go=id=>{tabs.forEach(t=>{const on=t.id===id;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;document.getElementById(t.getAttribute('aria-controls')).hidden=!on;if(on&&ind){ind.style.width=t.offsetWidth+'px';ind.style.transform=`translateX(${t.offsetLeft}px)`}});if(location.hash!=='#garage-sec')history.replaceState(null,'',id==='t-up'?'#register':'#signin')};
  tabs.forEach(t=>{t.addEventListener('click',()=>go(t.id));t.addEventListener('keydown',e=>{if(/Arrow(Left|Right)/.test(e.key)){const n=tabs[(tabs.indexOf(t)+1)%2];n.focus();go(n.id)}})});
  $$('[data-acc]').forEach(b=>b.addEventListener('click',()=>{go(b.dataset.acc==='up'?'t-up':'t-in');$('.acc-panel:not([hidden]) input:not([type=hidden])')?.focus()}));
  go(location.hash==='#register'?'t-up':'t-in');
  garage(); if(location.hash==='#garage-sec')requestAnimationFrame(()=>$('#garage-sec')?.scrollIntoView()); addEventListener('resize',()=>go($('.acc-tabs [aria-selected=true]').id));
  $$('.pw-t').forEach(b=>b.addEventListener('click',()=>{const i=b.previousElementSibling,show=i.type==='password';i.type=show?'text':'password';b.textContent=show?'Hide':'Show';b.setAttribute('aria-label',show?'Hide password':'Show password')}));
  const m=$('.pw-meter i'), sp=$('#su-p'); sp&&sp.addEventListener('input',()=>{const v=sp.value;let sc=(v.length>=8)+(/[A-Z]/.test(v)&&/[a-z]/.test(v))+/\d/.test(v)+/[^A-Za-z0-9]/.test(v);m.style.width=(v?Math.max(1,sc)*25:0)+'%';m.dataset.s=sc});
  $$('.acc-f').forEach(f=>f.addEventListener('submit',e=>{let ok=true;
    $$('input[required]',f).forEach(i=>{const er=i.closest('.field').querySelector('.err');let msg='';
      if(!i.value.trim())msg='Required';else if(i.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value))msg='Enter a valid email';else if(i.minLength>0&&i.value.length<i.minLength)msg=`At least ${i.minLength} characters`;
      er.textContent=msg;i.setAttribute('aria-invalid',!!msg);if(msg&&ok){ok=false;i.focus()}});
    if(!ok){e.preventDefault();return}
    const b=$('.acc-go',f);b.disabled=true;b.innerHTML='Connecting to the store…';VH.track(f.querySelector('[name=form_type]').value);}));
}
