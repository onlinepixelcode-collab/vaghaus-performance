/* VH-07 … VH-22 — page behaviours (one module, dispatched by body[data-page]) */
const VH=window.VH; const {$,$$,P,BYH,LS,RM}=VH;
const page=document.body.dataset.page;
const carLabel=()=>VH.garage.label(VH.garage.active());
// prefill "car" inputs from My Garage
$$('[data-carfill]').forEach(i=>{const c=carLabel();if(c&&!i.value)i.value=c});
const R={policy,story:()=>{},faq,contact,source,track,ecu,ethanol:()=>{},brands,garage,cart,confirm,compare,plan,builds,build,inspiration,'404':()=>VH.track('404',{path:location.pathname})};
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
  const cars=()=>{const g=VH.garage.list(),a=VH.garage.active();$('#acct-cars').innerHTML=g.length?`<ul class="acct-l">${g.map((c,i)=>`<li><span><b>${VH.esc(VH.garage.label(c))}</b><em class="mono">${VH.esc(c.en||'')}</em></span>${c===a||JSON.stringify(c)===JSON.stringify(a)?'<span class="chip red">Active</span>':`<button class="btn btn-sm" data-gsel="${i}">Make active</button>`}<a class="btn btn-sm" href="chassis.html?c=${encodeURIComponent(c.ch)}">Parts</a><button class="x" data-gdel="${i}" aria-label="Remove ${VH.esc(VH.garage.label(c))}">✕</button></li>`).join('')}</ul>`:'<div class="empty"><p>No cars yet. Add one to see fitment on every part.</p></div>'};
  cars(); document.addEventListener('vh:garage',cars);
  const sb=[['studioA','Studio build A'],['studioB','Studio build B']].map(([k,l])=>{const x=LS.get(k,null);if(!x)return '';const items=x.s.parts.map(h=>BYH[h]).filter(Boolean);return `<li>${x.img?`<img src="${x.img}" alt="" width="120" height="75">`:''}<span><b>${l}</b><em class="mono">${items.length} parts · ${VH.money(items.reduce((a,p)=>a+p.p,0))}</em></span><a class="btn btn-sm" href="studio.html#${VH.buildCode(x.s)}">Open</a></li>`}).join('');
  const pl=LS.get('plans',[]).map(x=>`<li><span><b>${VH.esc(x.name)}</b><em class="mono">${x.n} parts · ${VH.money(x.total)}</em></span><a class="btn btn-sm" href="plan.html#${x.code}">Open</a></li>`).join('');
  $('#acct-builds').innerHTML=(sb||pl)?`<ul class="acct-l">${sb}${pl}</ul>`:'<div class="empty"><p>No saved builds. Make one in <a class="red link-u" href="studio.html">the Studio</a> or <a class="red link-u" href="plan.html">Plan a build</a>.</p></div>';
  const grid=(id,list,empty)=>{const el=$(id);el.innerHTML=list.length?list.map(h=>BYH[h]).filter(Boolean).map(p=>VH.card(p)).join(''):`<div class="empty card" style="grid-column:1/-1"><p>${empty}</p></div>`};
  grid('#acct-wish',VH.wish.list(),'Tap the heart on any part to save it here.'); grid('#acct-recent',LS.get('recent',[]),'Parts you view show up here.');
}

/* ---------- cart page ---------- */
function cart(){
  const el=$('#cartp');
  const draw=()=>{const L=VH.cart.lines(); const promo=LS.get('promo','');
    if(!L.length){el.innerHTML=`<div class="empty card"><span class="mono">CART · EMPTY</span><h2 class="h3" style="margin:12px 0">Nothing on the bench yet.</h2><div class="row"><a class="btn btn-red" href="shop.html">Shop parts</a><a class="btn btn-tq" href="plan.html">Plan a build</a></div></div>`;return}
    const total=VH.cart.total(); const car=VH.garage.active();
    el.innerHTML=`<div class="cart-g"><div><ul class="cart-l">${L.map(l=>`<li class="cart-i card"><img src="${VH.img(l.p.img[0],240)}" alt="" width="120" height="120"><div class="ci-b"><span class="mono">${l.p.pnRef?'REF':'P/N'} ${VH.esc(l.p.pn)} · ${VH.esc(l.p.b)}</span><a class="ci-t" href="product.html?h=${l.p.h}">${VH.esc(l.p.t)}</a>${l.p.v.length>1?`<span class="mono">${VH.esc(l.v.t)}</span>`:''}${car?VH.fitHTML(l.p,car):''}</div><div class="qty" role="group" aria-label="Quantity"><button data-cq="${l.v.id}" data-d="-1" aria-label="Decrease">−</button><span>${l.q}</span><button data-cq="${l.v.id}" data-d="1" aria-label="Increase">+</button></div><b class="mono ci-p">${VH.money(l.sub)}</b><button class="x" data-cq="${l.v.id}" data-d="-999" aria-label="Remove ${VH.esc(l.p.t)}">✕</button></li>`).join('')}</ul>
      ${car&&L.some(l=>VH.fit(l.p,car)==='no')?`<div class="notice" style="margin-top:14px"><b>Fitment check:</b>&nbsp;one or more parts aren't listed for your ${VH.esc(carLabel())}. <a class="red link-u" target="_blank" rel="noopener" href="${VH.waLink('Hi VagHaus, please check my cart fits my '+carLabel()+': '+L.map(l=>l.p.t).join('; '))}">Ask before you order</a></div>`:''}</div>
      <aside class="cart-s card"><h2 class="h3">Summary</h2><div class="kvr"><span>Subtotal</span><b>${VH.money(total)}</b></div><div class="kvr"><span>Shipping</span><span>Calculated at checkout</span></div>
       ${VH.freeShip?`<div class="prog"><i style="width:${Math.min(100,total/VH.freeShip*100)}%"></i></div>`:''}
       <form class="promo" id="promo-f"><label class="sr" for="pc">Promo code</label><input class="inp" id="pc" name="code" placeholder="Promo code" value="${VH.esc(promo)}"><button class="btn btn-sm">Apply</button></form>${promo?`<p class="mono" style="font-size:12px;color:var(--ok)">Code ${VH.esc(promo)} will be applied at checkout.</p>`:''}
       <a class="btn btn-red co" href="${VH.cart.checkoutURL(promo)}" data-checkout>Secure checkout</a>
       <a class="btn btn-tq co" target="_blank" rel="noopener" data-wa="cart" href="${VH.waLink('Hi VagHaus, I\'d like to order:\n'+L.map(l=>`• ${l.p.t}${l.p.v.length>1?' ('+l.v.t+')':''} ×${l.q} — ${VH.money(l.sub)}`).join('\n')+'\nTotal '+VH.money(total))}">Order on WhatsApp</a>
       <p class="mono" style="font-size:11px;color:var(--meta)">Checkout opens the VagHaus Shopify store with these items in your cart.</p></aside></div>`};
  draw();
  el.addEventListener('click',e=>{const b=e.target.closest('[data-cq]');if(b){const it=VH.cart.items().find(x=>x.vid==b.dataset.cq);if(it)VH.cart.setQ(it.vid,it.q+ +b.dataset.d);draw()}if(e.target.closest('[data-checkout]'))VH.track('begin_checkout',{value:VH.cart.total()})});
  el.addEventListener('submit',e=>{if(e.target.id==='promo-f'){e.preventDefault();LS.set('promo',e.target.code.value.trim().toUpperCase());draw();VH.toast('Code saved for checkout')}});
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

/* ---------- build gallery + 5.2 drag-to-reveal cover ---------- */
async function snapshots(B){
  // render each concept build's paint on the real model (falls back to the static render)
  try{ const M=await import('./car3d.mjs'); if(!M.supportsWebGL()) return null; const {THREE}=M;
    const c=document.createElement('canvas'); const R=M.makeRenderer(c,{alpha:true,preserve:true}); R.setPixelRatio(1); R.setSize(1200,720,false);
    const sc=new THREE.Scene(); sc.environment=M.hexEnvironment(R); const cam=new THREE.PerspectiveCamera(30,1200/720,.1,100); cam.position.set(5.1,1.55,-5.4); cam.lookAt(0,.6,0);
    const ctl=await M.loadCar("g82"); sc.add(ctl.root); const f=M.floor(); f.userData.f.visible=false; sc.add(f);
    const out=B.map(b=>{ctl.setPaint(b.paint,b.finish);ctl.setCaliper(b.caliper);ctl.setWheel(b.wheel);R.render(sc,cam);return c.toDataURL('image/webp',.86)});
    R.dispose(); return out; }catch(e){ return null; }
}
function cover(card){
  const cv=$('.cover',card), btn=$('[data-reveal]',card); let x0=null,y0=0,d=0,done=false;
  const set=k=>{cv.style.setProperty('--k',k)};
  const finish=()=>{if(done)return;done=true;card.classList.add('revealed');btn.hidden=true;VH.track('cover_reveal',{id:card.dataset.id})};
  cv.addEventListener('pointerdown',e=>{if(done)return;x0=e.clientX;y0=e.clientY;cv.setPointerCapture(e.pointerId);cv.classList.add('grab')});
  cv.addEventListener('pointermove',e=>{if(x0==null)return;const r=cv.getBoundingClientRect();d=Math.min(1,Math.max(0,(Math.abs(e.clientX-x0)+Math.max(0,y0-e.clientY))/(r.width*.55)));set(d)});
  const up=()=>{if(x0==null)return;x0=null;cv.classList.remove('grab');if(d>.35)finish();else set(0)};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  btn.addEventListener('click',finish);
  if(RM) finish();
}
async function builds(){
  const B=(window.VH_BUILDS||[]).map(window.VH_resolveBuild); const el=$('#bgal');
  el.innerHTML=B.map((b,i)=>`<article class="bgc" data-id="${b.id}" style="--bg:${b.bg}">
    <div class="bgc-stage"><img class="bgc-img" src="assets/img/m4-rear34-sm.webp" alt="${VH.esc(b.name)} concept build — ${VH.esc(b.car)}" width="1200" height="675" loading="lazy">
      <div class="cover" aria-hidden="true"><span class="mono">VH-08.${i+1} · DRAG TO PULL THE COVER</span></div>
      <button class="btn btn-sm frost reveal-b" data-reveal>Reveal</button></div>
    <div class="bgc-b"><span class="mono">${b.style} · ${b.stage} · concept</span><h2 class="h2">${b.name}</h2><p>${VH.esc(b.note)}</p>
      <div class="row" style="justify-content:space-between"><span class="mono">${b.items.length} parts · <b>${VH.money(b.total)}</b></span><a class="btn btn-sm btn-tq" href="build.html?id=${b.id}">Build sheet →</a></div></div></article>`).join('');
  $$('.bgc',el).forEach(cover);
  $('#cbuilds').innerHTML=(window.VH_CUSTOMER_BUILDS||[]).length?'':`<div class="card cb-empty"><p>Customer builds from @vaghaus_sa appear here — with the owner's permission and the exact parts fitted. Built something with VagHaus parts? Send photos and your parts list.</p><div class="row"><a class="btn btn-red" target="_blank" rel="noopener" data-wa="submit-build" href="${VH.waLink('Hi VagHaus, I\'d like to submit my build for the gallery. Car: ')}">Submit my build</a><a class="btn btn-tq" href="https://www.instagram.com/vaghaus_sa/" target="_blank" rel="noopener">Tag @vaghaus_sa</a></div></div>`;
  const io=new IntersectionObserver(async es=>{if(!es.some(e=>e.isIntersecting))return;io.disconnect();const shots=await snapshots(B);if(shots)$$('.bgc-img',el).forEach((im,i)=>{im.src=shots[i];im.classList.add('shot')})},{rootMargin:'200px'}); io.observe(el);
}
async function build(){
  const b0=(window.VH_BUILDS||[]).find(x=>x.id===VH.q('id'))||window.VH_BUILDS[0]; const b=window.VH_resolveBuild(b0); const el=$('#bdet');
  document.title=`${b.name} concept build | VagHaus Performance`;
  el.innerHTML=`<nav class="crumbs mono" aria-label="Breadcrumb"><a href="index.html">Home</a><a href="builds.html">Build gallery</a><span>${b.name}</span></nav>
   <div class="bd-hero" style="--bg:${b.bg}"><img class="bd-img" src="assets/img/m4-hero34.webp" alt="${VH.esc(b.name)} — concept render, ${VH.esc(b.car)}" width="2400" height="1350"><div class="ghost bd-ghost" aria-hidden="true">${b.chassis}</div></div>
   <div class="bd-g"><div><span class="eyebrow">VH-09 · ${b.style} · concept</span><h1 class="display" style="font-size:clamp(3rem,8vw,7rem);margin:14px 0">${b.name}</h1><p class="lead">${VH.esc(b.note)}</p>
     <dl class="spec-dash" style="margin-top:28px"><div><dt>Car</dt><dd>${b.car}</dd></div><div><dt>Stage</dt><dd>${b.stage.replace('Stage: ','')}</dd></div><div><dt>Parts</dt><dd>${b.items.length}</dd></div><div><dt>Paint</dt><dd><i class="dot" style="background:${b.paint}"></i>${b.finish}</dd></div><div><dt>Calipers</dt><dd><i class="dot" style="background:${b.caliper}"></i>Studio colour</dd></div><div><dt>Total</dt><dd>${VH.money(b.total)}</dd></div></dl>
     <p class="mono" style="font-size:11px;color:var(--meta);margin-top:14px">Studio render of a generic BMW M4 G82 — not a customer car. Every part is a live catalogue listing; prices are base prices.</p></div>
    <aside class="card bd-parts"><h2 class="h3">Parts list</h2><ul class="st-sl">${b.items.map(p=>`<li><a href="product.html?h=${p.h}">${VH.esc(p.t)}</a><b class="mono">${VH.money(p.p)}${p.pmax>p.p?'+':''}</b></li>`).join('')}</ul><div class="tot" style="display:flex;justify-content:space-between;padding:12px 0"><span>Total</span><b class="price">${VH.money(b.total)}</b></div>
     <div class="st-acts"><button class="btn btn-red" data-ball>Add all to cart</button><a class="btn btn-tq" href="studio.html#${VH.buildCode({car:'g82',paint:b.paint,finish:b.finish,caliper:b.caliper,wheel:b.wheel,parts:b.items.map(p=>p.h)})}">Open in the Studio</a><a class="btn" style="grid-column:1/-1" target="_blank" rel="noopener" data-wa="build" href="${VH.waLink('Hi VagHaus, I like the '+b.name+' concept build. Please quote it for my car: ')}">Quote it for my car</a></div></aside></div>
   <section class="sec" style="padding-bottom:0"><div class="sec-head"><div><span class="eyebrow">In this build</span><h2 class="h2" style="margin-top:12px">The parts</h2></div></div><div class="pgrid">${b.items.map(p=>VH.card(p)).join('')}</div></section>`;
  $('[data-ball]').addEventListener('click',()=>VH.cart.addMany(b.items.map(p=>({h:p.h}))));
  const shots=await snapshots([b]); if(shots) $('.bd-img').src=shots[0];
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
  $('#ins-nav').innerHTML=BOARDS.map(b=>`<a class="chip" href="#b-${b[0]}">${b[1]}</a>`).join('');
  $('#ins').innerHTML=BOARDS.map((b,i)=>{const L=b[4].filter(p=>p.img[0]).slice(0,7);return `<section class="board" id="b-${b[0]}" aria-labelledby="bh-${b[0]}"><div class="board-h"><span class="mono">BOARD ${String(i+1).padStart(2,'0')} · ${L.length} parts</span><h2 id="bh-${b[0]}" class="h1">${b[1]}</h2><p class="lead">${b[2]}</p><div class="pal">${b[3].map(c=>`<span style="background:${c}" title="${c}"></span>`).join('')}</div><div class="row"><a class="btn btn-red btn-sm" href="plan.html#${VH.buildCode({plan:{goal:b[5],budget:60000,sys:[...new Set(L.flatMap(p=>p.c))].slice(0,4),parts:[]}})}">Plan this look</a><a class="btn btn-sm btn-tq" href="studio.html">Try it in the Studio</a></div></div>
   <div class="mood">${L.map((p,j)=>`<a class="mood-i m${j} rv" href="product.html?h=${p.h}" data-cursor="view"><img src="${VH.img(p.img[0],700)}" alt="${VH.esc(p.t)}" width="700" height="700" loading="lazy"><span class="mono">${VH.esc(p.t)} · ${VH.money(p.p)}</span></a>`).join('')}</div></section>`}).join('');
  $$('#ins .rv').forEach(VH.observe);
}
