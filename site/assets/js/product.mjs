/* VH-06 · Product "Spec Sheet" */
const VH=window.VH; const {$,$$,P,BYH}=VH;
const el=$('#pdp'); const h=VH.q('h'); const p=BYH[h]||null;
if(!p){ el.innerHTML=`<div class="wrap empty card" style="margin-top:40px"><span class="mono red">P/N NOT FOUND</span><h1 class="h2" style="margin:12px 0">That part isn't in the catalogue.</h1><p>It may have sold out or been renamed. Search for it, or ask us to source it.</p><div class="row"><a class="btn btn-red" href="shop.html">Shop all parts</a><a class="btn btn-tq" href="source.html">Source it</a></div></div>`; }
else render();

function render(){
  document.title=`${p.t} | VagHaus Performance`;
  const tbn=$('.tblock div:nth-child(3) b'); if(tbn) tbn.textContent=p.pn;
  let vi=0, q=1, bp=false, gi=0;
  const mk=p.mk[0], mkUrl={Volkswagen:'volkswagen',Audi:'audi',BMW:'bmw','Mercedes-Benz':'mercedes'}[mk];
  const codes=p.ch.concat(p.en);
  const desc=(p.d||'').replace(/\s*(✅|✔️|✔|•|🔥|⚡|📦|🛠️|🛠)\s*/g,'\n$1 ').split(/\n+/).map(s=>s.trim()).filter(Boolean);
  const sale=p.cp&&p.cp>p.p;
  el.innerHTML=`
  <div class="wrap pdp-top">
    <nav class="crumbs mono" aria-label="Breadcrumb"><a href="index.html">Home</a><a href="shop.html">Shop</a>${mkUrl?`<a href="${mkUrl}.html">${mk}</a>`:''}${p.c[0]?`<a href="category.html?c=${p.c[0]}">${VH.catName(p.c[0])}</a>`:''}<span>${VH.esc(p.pnRef?'REF '+p.pn:p.pn)}</span></nav>
  </div>
  <div class="wrap pdp">
    <div class="gal">
      <div class="gal-main" data-cursor="view">
        <img id="gimg" src="${VH.img(p.img[0],1200)}" alt="${VH.esc(p.t)}" width="1200" height="1200">
        <span class="gal-dims mono" aria-hidden="true">${(p.pnRef?'REF ':'P/N ')+VH.esc(p.pn)} · SCALE 1:1</span>
        <div class="gal-tools"><button class="btn btn-sm frost" id="bpt" aria-pressed="false">Blueprint view</button><span class="mono gal-n"></span></div>
      </div>
      <div class="gal-th" role="list">${p.img.slice(0,10).map((u,i)=>`<button role="listitem" data-gi="${i}" aria-label="Image ${i+1}" aria-pressed="${i===0}"><img src="${VH.img(u,160)}" alt="" width="160" height="160" loading="lazy"></button>`).join('')}</div>
    </div>
    <div class="buy">
      <div class="mono buy-pn"><span>${p.pnRef?'REF':'P/N'} ${VH.esc(p.pn)}</span><span>${VH.esc(p.b)}</span></div>
      <h1 class="pdp-t">${VH.esc(p.t)}</h1>
      <div class="buy-codes">${codes.map(c=>`<a class="code" href="chassis.html?c=${encodeURIComponent(c)}">${VH.esc(c)}</a>`).join('')}</div>
      <div class="buy-price"><span class="price" id="pprice"></span>${sale?`<s class="mono">${VH.money(p.cp)}</s><span class="chip red">Sale</span>`:''}<span class="mono vat">VAT incl.</span></div>
      <div class="fitbox card" id="fitbox"></div>
      ${p.v.length>1?`<fieldset class="vsel"><legend class="mono">Option</legend>${p.v.map((v,i)=>`<label class="vopt"><input type="radio" name="v" value="${i}"${i===0?' checked':''}${v.a?'':' disabled'}><span>${VH.esc(v.t)}<em class="mono">${VH.money(v.p)}${v.a?'':' · sold out'}</em></span></label>`).join('')}</fieldset>`:''}
      <div class="buy-row"><div class="qty" role="group" aria-label="Quantity"><button data-qd="-1" aria-label="Decrease quantity">−</button><output id="qv">1</output><button data-qd="1" aria-label="Increase quantity">+</button></div>
        <button class="btn btn-red mag" id="addb">Add to cart <span class="k"></span></button></div>
      <div class="buy-row2"><a class="btn btn-tq" id="buyb" href="#">Buy now</a><a class="btn" id="wab" target="_blank" rel="noopener" data-wa="product">Ask on WhatsApp</a><button class="btn-ico frost" data-cmp="${p.h}" aria-label="Compare">${VH.ICO.cmp}</button><button class="btn-ico frost" data-wish="${p.h}" aria-pressed="${VH.wish.list().includes(p.h)}" aria-label="Save to wishlist">${VH.ICO.heart}</button></div>
      <dl class="spec-dash">
        <div><dt>Brand</dt><dd>${VH.esc(p.b)}</dd></div>
        <div><dt>System</dt><dd>${p.c.map(VH.catName).join(' · ')||'—'}</dd></div>
        <div><dt>Material</dt><dd>${p.mat.join(' · ')||'See description'}</dd></div>
        <div><dt>Platform</dt><dd>${p.mk.join(' · ')||'Universal'}</dd></div>
        <div><dt>Lead time</dt><dd>Confirmed on order</dd></div>
        <div><dt>Delivery</dt><dd>Nationwide courier</dd></div>
      </dl>
      <p class="mono buy-note">${p.pnRef?'REF is a VagHaus catalogue reference — the supplier part number is confirmed on your invoice. ':''}Secure checkout on vaghausperformance.co.za.</p>
    </div>
  </div>
  <section class="wrap pdp-tabs">
    <div class="tabs" role="tablist" aria-label="Product information">
      <button role="tab" id="t-d" aria-controls="p-d" aria-selected="true">Description</button>
      <button role="tab" id="t-f" aria-controls="p-f" aria-selected="false" tabindex="-1">Fitment</button>
      <button role="tab" id="t-s" aria-controls="p-s" aria-selected="false" tabindex="-1">Shipping &amp; returns</button>
      <button role="tab" id="t-i" aria-controls="p-i" aria-selected="false" tabindex="-1">Installation</button>
    </div>
    <div role="tabpanel" id="p-d" aria-labelledby="t-d" class="tp prose">${desc.length?desc.map(s=>`<p>${VH.esc(s)}</p>`).join(''):'<p>Full description on request — message the team.</p>'}</div>
    <div role="tabpanel" id="p-f" aria-labelledby="t-f" class="tp" hidden>
      <p>Listed for: ${codes.length?codes.map(c=>`<span class="code">${VH.esc(c)}</span>`).join(' '):'see description'} ${p.mdl.length?'· '+p.mdl.map(VH.esc).join(', '):''}</p>
      <p>Fitment is based on the listing. Facelift / LCI, body style and option packs can change fitment — send your VIN or registration and the team confirms before you order.</p>
      <a class="btn btn-tq" target="_blank" rel="noopener" href="${VH.waLink('Hi VagHaus, please confirm fitment for '+p.t+' ('+p.pn+'). My VIN / registration is: ')}" data-wa="vin">Confirm with my VIN</a></div>
    <div role="tabpanel" id="p-s" aria-labelledby="t-s" class="tp" hidden><p>Shipped nationwide with our courier partners. Lead time depends on local or international stock and is confirmed on order.</p><p>Read the full <a class="red link-u" href="policy.html?p=shipping">shipping policy</a> and <a class="red link-u" href="policy.html?p=returns">returns policy</a>.</p></div>
    <div role="tabpanel" id="p-i" aria-labelledby="t-i" class="tp" hidden><p>VagHaus supplies the parts. Fitting should be done by a qualified workshop — especially for ECU, fuel and brake components. Ask us for a workshop recommendation in your area.</p><div class="notice">Safety: ECU tunes and ethanol changes affect your engine and warranty. Check local roadworthy rules and your insurer before fitting.</div></div>
  </section>
  <section class="sec wrap" aria-labelledby="ctb-h"><div class="sec-head"><div><span class="eyebrow">Complete the build</span><h2 id="ctb-h" class="h2" style="margin-top:12px">Pairs with this part</h2></div></div><div class="pgrid" id="ctb"></div></section>`;

  // gallery
  const gimg=$('#gimg'), gn=$('.gal-n'); const setG=i=>{gi=i;gimg.src=VH.img(p.img[i],1200);gn.textContent=String(i+1).padStart(2,'0')+' / '+String(p.img.length).padStart(2,'0');$$('[data-gi]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.gi===i))}; setG(0);
  $('.gal-th').addEventListener('click',e=>{const b=e.target.closest('[data-gi]');if(b)setG(+b.dataset.gi)});
  const gm=$('.gal-main'); gm.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=gm.getBoundingClientRect();gimg.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;gm.classList.add('zoom')});
  gm.addEventListener('pointerleave',()=>gm.classList.remove('zoom'));
  $('#bpt').addEventListener('click',e=>{bp=!bp;gm.classList.toggle('bp',bp);e.currentTarget.setAttribute('aria-pressed',bp);e.currentTarget.textContent=bp?'Photo view':'Blueprint view'});
  // price / variant
  const upd=()=>{const v=p.v[vi];$('#pprice').textContent=VH.money(v.p*q);$('#qv').textContent=q;$('#buyb').href=VH.store+'/cart/'+v.id+':'+q;
    $('#wab').href=VH.waLink(`Hi VagHaus, I'm interested in: ${p.t}${p.v.length>1?' ('+v.t+')':''} — ${VH.money(v.p)} ×${q}. P/N ${p.pn}. ${location.href}`);
    $('#addb').disabled=!v.a; $('#addb').firstChild.textContent=v.a?'Add to cart ':'Sold out — ask us '};
  el.addEventListener('change',e=>{if(e.target.name==='v'){vi=+e.target.value;upd()}});
  el.addEventListener('click',e=>{const d=e.target.closest('[data-qd]');if(d){q=Math.max(1,Math.min(20,q+ +d.dataset.qd));upd()}});
  $('#addb').addEventListener('click',()=>VH.cart.add(p.h,p.v[vi].id,q));
  $('#buyb').addEventListener('click',()=>VH.track('begin_checkout',{h:p.h,buy_now:true}));
  upd();
  // fitment box
  const fb=$('#fitbox'); const fbr=()=>{const car=VH.garage.active();const f=VH.fit(p,car);
    fb.className='fitbox card '+(f||'none');
    fb.innerHTML=!car?`<span class="mono">FITMENT</span><p>Add your car to check this part.</p><button class="btn btn-sm" data-open="garage">Add my car</button>`
     :`<span class="mono">FITMENT · ${VH.esc(VH.garage.label(car))}</span>${VH.fitHTML(p,car)}<p>${{ok:'Listed for your chassis or engine. Facelift and option packs can still matter — VIN check is free.',warn:'Not listed for your exact chassis. Send your VIN and the team will confirm.',no:"This listing doesn't cover your car. Ask us to source the right part."}[f]}</p><div class="row">${f==='no'?`<a class="btn btn-sm btn-red" href="source.html?q=${encodeURIComponent(p.t)}">Source the right part</a>`:''}<a class="btn btn-sm" target="_blank" rel="noopener" data-wa="vin" href="${VH.waLink('Hi VagHaus, please confirm '+p.t+' ('+p.pn+') fits my '+VH.garage.label(car)+'. VIN / reg: ')}">VIN check</a><button class="btn btn-sm" data-open="garage">Change car</button></div>`};
  fbr(); document.addEventListener('vh:garage',fbr);
  // tabs
  const tabs=$$('[role=tab]',el); const sel=t=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});t.focus()};
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>sel(t));t.addEventListener('keydown',e=>{if(e.key==='ArrowRight')sel(tabs[(i+1)%tabs.length]);if(e.key==='ArrowLeft')sel(tabs[(i-1+tabs.length)%tabs.length])})});
  // complete the build
  const same=P.filter(x=>x.h!==p.h&&x.ch.some(c=>p.ch.includes(c))&&!x.c.some(c=>p.c.includes(c)));
  const alt=P.filter(x=>x.h!==p.h&&x.mk.some(m=>p.mk.includes(m))&&!same.includes(x));
  $('#ctb').innerHTML=same.concat(alt).slice(0,4).map(x=>VH.card(x)).join('');
  // structured data
  const ld={"@context":"https://schema.org","@type":"Product",name:p.t,sku:p.pn,brand:{"@type":"Brand",name:p.b},image:p.img.slice(0,4),description:desc.join(' ').slice(0,500),
    offers:{"@type":"AggregateOffer",priceCurrency:"ZAR",lowPrice:p.p,highPrice:p.pmax,offerCount:p.v.length,availability:p.v.some(v=>v.a)?"https://schema.org/InStock":"https://schema.org/OutOfStock",url:VH.store+'/products/'+p.h}};
  const s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify(ld);document.head.appendChild(s);
  VH.track('view_item',{h:p.h,price:p.p});
  // recently viewed
  const rv=VH.LS.get('recent',[]).filter(x=>x!==p.h);rv.unshift(p.h);VH.LS.set('recent',rv.slice(0,12));
}
