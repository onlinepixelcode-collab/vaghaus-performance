/* VH-06 · Product "Spec Sheet" */
const {enhanceCards,ICON}=await import('./shop.mjs'+new URL(import.meta.url).search);
const VH=window.VH; const {$,$$,P,BYH}=VH;
const el=$('#pdp'); const h=VH.q('h'); const p=BYH[h]||null;

const sv=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
  expand:sv('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>'),
  x:sv('<path d="M6 6l12 12M18 6 6 18"/>'),
  copy:sv('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>'),
  share:sv('<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1"/>'),
  ret:sv('<path d="M4 9h11a5 5 0 0 1 0 10H9"/><path d="m8 5-4 4 4 4"/>'),
  wrench:sv('<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5Z"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/>'),
  bp:sv('<path d="M4 4h16v16H4z"/><path d="M4 9h16M9 4v16"/>')
};

/* Listing copy → structured blocks: paragraphs, sub-heads, check-lists and callouts. */
const HEADS=/(PACKAGE INCLUDES:?|Package includes:?|Package highlights:|Complete set contains:|Key Selling Features|Key Features|Features:|Benefits|Specifications:?|Dyno results:|This product fits the following:|Compatible Vehicles:|Vehicle Fitment:|Includes:|Description(?= [A-Z]))/;
function parseDesc(d){
  let s=(d||'').trim();
  s=s.replace(/\s*(✅|✔️|✔|•)\s*/g,'\n• ')
     .replace(/\p{Extended_Pictographic}\uFE0F?/gu,'')
     .replace(new RegExp('\\s+'+HEADS.source,'g'),'\n$1')
     .replace(/\s+(IMPORTANT:|Note:|\*?Please note)/g,'\n$1');
  const out=[];
  s.split(/\n+/).map(x=>x.replace(/\s{2,}/g,' ').trim()).filter(Boolean).forEach(l=>{
    if(l.startsWith('• ')){const t=l.slice(2).trim();if(t)out.push({k:'li',t});return}
    if(/^(IMPORTANT:|Note:|\*?Please note)/.test(l)){out.push({k:'note',t:l.replace(/^\*/,'')});return}
    const m=l.match(new RegExp('^'+HEADS.source+'\\s*(.*)$'));
    if(m){let hd=m[1].replace(/:$/,'').trim();if(hd===hd.toUpperCase())hd=hd.charAt(0)+hd.slice(1).toLowerCase();out.push({k:'h',t:hd});if(m[2])out.push({k:'p',t:m[2]});return}
    out.push({k:'p',t:l});
  });
  // "Key features" written as run-on sentences → a list
  for(let i=out.length-1;i>0;i--){const b=out[i];if(b.k!=='p'||out[i-1].k!=='h'||!/features|benefits|highlights/i.test(out[i-1].t))continue;
    const parts=b.t.split(/(?<=\.)\s+(?=[A-Z])/).map(x=>x.trim()).filter(Boolean);
    if(parts.length>=3&&parts.every(x=>x.length<=150))out.splice(i,1,...parts.map(t=>({k:'li',t:t.replace(/\.$/,'')})))}
  // catalogue copy is capped at 900 chars — end on a full sentence rather than mid-word
  if((d||'').length>=900){const last=out[out.length-1];
    if(last&&last.k==='h')out.pop();
    else if(last&&last.k==='li'){const n=out.filter(b=>b.k==='li').length;if(n>3)out.pop();else last.t+='…'}
    else if(last&&!/[.!?)]$/.test(last.t)){const t=last.t,k=Math.max(t.lastIndexOf('. '),t.lastIndexOf('! '),t.lastIndexOf('? '));last.t=k>40?t.slice(0,k+1):t+'…'}}
  return out;
}
function descHTML(blocks){
  let html='',ul=[];
  const li=t=>{t=t.replace(/\.$/,'');const m=t.match(/^(.{3,48}?) [–-] (.+)$/);return m?`<b>${VH.esc(m[1])}</b> ${VH.esc(m[2])}`:VH.esc(t)};
  const flush=()=>{if(ul.length){html+=`<ul class="pd-check">${ul.map(t=>`<li>${ICON.check}<span>${li(t)}</span></li>`).join('')}</ul>`;ul=[]}};
  blocks.forEach(b=>{if(b.k==='li'){ul.push(b.t);return}flush();
    html+=b.k==='h'?`<h3 class="pd-sub mono">${VH.esc(b.t)}</h3>`:b.k==='note'?`<p class="pd-note-c">${VH.esc(b.t)}</p>`:`<p>${VH.esc(b.t)}</p>`});
  flush(); return html;
}
/* Store policy excerpts (policies.js — same text as the policy pages) */
function polSec(key,re){const d=(window.VH_POLICIES||{})[key];if(!d)return null;const s=d.s.find(x=>re.test(x[0]));return s?s[1]:null}
const polList=a=>(a||[]).map(x=>Array.isArray(x)?`<ul class="pd-dots">${x.map(i=>`<li>${VH.esc(i)}</li>`).join('')}</ul>`:`<p>${VH.esc(x)}</p>`).join('');

function render(){
  document.title=`${p.t} | VagHaus Performance`;
  const tbn=$('.tblock div:nth-child(3) b'); if(tbn) tbn.textContent=p.pn;
  let vi=Math.max(0,p.v.findIndex(v=>v.a)), q=1, bp=false, gi=0;
  const mk=p.mk[0], mkUrl={Volkswagen:'volkswagen',Audi:'audi',BMW:'bmw','Mercedes-Benz':'mercedes'}[mk];
  const codes=p.ch.concat(p.en);
  const blocks=parseDesc(p.d);
  const imgs=p.img.slice(0,12), N=imgs.length, multi=N>1;
  const pnL=p.pnRef?'REF':'P/N';
  const pad=n=>String(n).padStart(2,'0');
  const inW=()=>VH.wish.list().includes(p.h), inC=()=>VH.compare.list().includes(p.h);
  const codeA=c=>`<a class="code" href="chassis.html?c=${encodeURIComponent(c)}">${VH.esc(c)}</a>`;
  const brandUrl='shop.html?q='+encodeURIComponent(p.b);
  const multiV=p.v.length>1;
  const shortV=multiV&&p.v.every(v=>v.t.length<=14);

  // policy excerpts
  const shipProc=polSec('shipping',/processing/i), shipTimes=polSec('shipping',/delivery times/i), shipCost=polSec('shipping',/costs/i);
  const retMain=polSec('returns',/^returns$/i), retNon=polSec('returns',/non-returnable/i), retFit=polSec('returns',/fitment/i);
  const findLi=(a,re)=>{const l=(a||[]).find(Array.isArray);return l?l.find(x=>re.test(x)):null};
  const cities=findLi(shipTimes,/major cities/i);

  const specs=[
    ['Brand',`<a class="link-u" href="${brandUrl}">${VH.esc(p.b)}</a>`],
    [p.pnRef?'Catalogue ref':'Part number',`<span class="mono">${VH.esc(p.pn)}</span>`],
    ['System',p.c.map(c=>`<a class="link-u" href="category.html?c=${c}">${VH.esc(VH.catName(c))}</a>`).join(', ')||'—'],
    ['Make',p.mk.map(VH.esc).join(', ')||(p.uni?'Universal':'See description')],
    ...(p.ch.length?[['Chassis',p.ch.map(codeA).join('')]]:[]),
    ...(p.en.length?[['Engine',p.en.map(codeA).join('')]]:[]),
    ...(p.mdl.length?[['Models',p.mdl.map(VH.esc).join(', ')]]:[]),
    ...(p.mat.length?[['Material',p.mat.map(VH.esc).join(', ')]]:[]),
    ['Options',multiV?`${p.v.length} options · ${VH.money(p.p)} – ${VH.money(p.pmax)}`:'Single option'],
    ['Lead time','Confirmed on order'],
    ['Delivery',cities?'Nationwide courier · '+VH.esc(cities):'Nationwide courier']
  ];
  const facts=[
    ['Brand',VH.esc(p.b)],[pnL,`<span class="mono">${VH.esc(p.pn)}</span>`],
    ['System',VH.esc(p.c.map(VH.catName).join(' · ')||'—')],
    ['Fits',codes.length?VH.esc(codes.slice(0,3).join(' · '))+(codes.length>3?` <em>+${codes.length-3}</em>`:''):VH.esc(p.mk.join(' · ')||(p.uni?'Universal':'See fitment'))],
    ['Options',multiV?p.v.length+' options':'Single option']
  ];
  const toc=[['pd-ov','Overview'],['pd-sp','Spec sheet'],['pd-fi','Fitment'],['pd-sh','Delivery & returns'],['pd-in','Installation']];
  const thumb=(u,i,cls)=>`<button type="button" class="${cls}" data-${cls==='pd-lbt'?'lbi':'gi'}="${i}" aria-label="Show image ${i+1} of ${N}" aria-pressed="${i===0}"><img src="${VH.img(u,200)}" alt="" width="100" height="100" loading="${i<6?'eager':'lazy'}" decoding="async"></button>`;

  el.innerHTML=`
  <div class="wrap pd-top">
    <nav class="crumbs mono" aria-label="Breadcrumb"><a href="index.html">Home</a><a href="shop.html">Shop</a>${mkUrl?`<a href="${mkUrl}.html">${mk}</a>`:''}${p.c[0]?`<a href="category.html?c=${p.c[0]}">${VH.catName(p.c[0])}</a>`:''}<span>${pnL} ${VH.esc(p.pn)}</span></nav>
  </div>
  <div class="wrap pd">
    <div class="pd-gal${multi?' multi':''}">
      <div class="pd-main">
        <div class="pd-track" id="gtrack" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Product images${multi?' — use arrow keys to browse':''}">
          ${imgs.map((u,i)=>`<figure class="pd-slide" role="group" aria-roledescription="slide" aria-label="${i+1} of ${N}"><img src="${VH.img(u,1200)}" srcset="${VH.img(u,700)} 700w, ${VH.img(u,1000)} 1000w, ${VH.img(u,1400)} 1400w" sizes="(max-width:980px) 100vw, 56vw" alt="${i?'':VH.esc(p.t)}" width="1200" height="1200" loading="${i?'lazy':'eager'}"${i?'':' fetchpriority="high"'} decoding="async" draggable="false"></figure>`).join('')}
        </div>
        <span class="pd-pn mono" aria-hidden="true">${pnL} ${VH.esc(p.pn)}</span>
        ${p.cp>p.p?'<span class="chip red pd-sale">Sale</span>':''}
        ${multi?`<button type="button" class="pd-nav prev frost" data-gstep="-1" aria-label="Previous image">${ICON.chevL}</button><button type="button" class="pd-nav next frost" data-gstep="1" aria-label="Next image">${ICON.chevR}</button>`:''}
        <div class="pd-gtools">
          ${multi?`<span class="pd-count mono" aria-live="polite"></span>`:''}
          <span class="pd-hint mono">Hover to zoom · click to expand</span>
          <button type="button" class="pd-gbtn frost" id="bpt" aria-pressed="false" title="Blueprint view">${IC.bp}<span>Blueprint</span></button>
          <button type="button" class="pd-gbtn frost" id="lbo" aria-label="Open full-screen image viewer" title="Full screen">${IC.expand}</button>
        </div>
        ${multi?`<div class="pd-dots-m" aria-hidden="true">${imgs.map(()=>'<i></i>').join('')}</div>`:''}
      </div>
      ${multi?`<div class="pd-th" role="group" aria-label="Choose image">${imgs.map((u,i)=>thumb(u,i,'pd-tb')).join('')}</div>`:''}
    </div>

    <aside class="pd-buy" aria-label="Buy this part">
      <div class="pd-brandrow">
        <a href="${brandUrl}" class="pd-brand">${VH.esc(p.b)}</a>
        <button type="button" class="pd-pnc mono" id="pnc" title="Copy part number">${pnL} ${VH.esc(p.pn)}${IC.copy}<span class="pd-sr">Copy part number</span></button>
      </div>
      <h1 class="pd-t">${VH.esc(p.t)}</h1>
      ${codes.length?`<div class="pd-codes" aria-label="Listed fitment">${codes.slice(0,8).map(codeA).join('')}${codes.length>8?`<a class="code pd-more" href="#pd-fi">+${codes.length-8} more</a>`:''}</div>`:''}
      <div class="pd-pricebox">
        <div class="pd-price"><span class="price" id="pprice"></span><s class="mono" id="pcp" hidden></s><span class="chip red" id="psave" hidden></span></div>
        <p class="pd-vat mono">VAT incl.${multiV?` · ${p.v.length} options from ${VH.money(p.p)}`:''} · Shipping at checkout</p>
      </div>
      ${multiV?`<fieldset class="pd-var${shortV?' short':''}"><legend class="mono"><span>Choose option</span></legend><div class="pd-var-g">${p.v.map((v,i)=>`<label class="pd-vo"><input type="radio" name="v" value="${i}"${i===vi?' checked':''}${v.a?'':' disabled'}><span class="pd-vo-b"><b>${VH.esc(v.t)}</b><em class="mono">${v.a?VH.money(v.p):'Sold out'}</em></span></label>`).join('')}</div></fieldset>`:''}
      <div class="pd-fit" id="fitbox"></div>
      <div class="pd-cta">
        <div class="pd-row">
          <div class="qty pd-qty" role="group" aria-label="Quantity"><button type="button" data-qd="-1" aria-label="Decrease quantity">−</button><output id="qv" aria-live="polite">1</output><button type="button" data-qd="1" aria-label="Increase quantity">+</button></div>
          <button type="button" class="btn btn-red pd-add" id="addb">${ICON.bag}<span>Add to cart</span></button>
        </div>
        <div class="pd-row2">
          <a class="btn pd-buynow" id="buyb" href="#">Buy now</a>
          <a class="btn pd-wa" id="wab" target="_blank" rel="noopener" data-wa="product">${ICON.wa}<span class="pd-wa-l">Ask about this part</span><span class="pd-wa-s">WhatsApp us</span></a>
        </div>
      </div>
      <div class="pd-acts">
        <button type="button" class="pd-act" data-wish="${p.h}" aria-pressed="${inW()}">${ICON.heart}<span class="on">Saved</span><span class="off">Save</span></button>
        <button type="button" class="pd-act" data-cmp="${p.h}" aria-pressed="${inC()}">${ICON.cmp}<span class="on">In compare</span><span class="off">Compare</span></button>
        <button type="button" class="pd-act" id="shr">${IC.share}<span>Share</span></button>
      </div>
      <ul class="pd-assure">
        <li>${ICON.truck}<span><b>Nationwide courier</b><em>${cities?VH.esc(cities.replace(':',' ·'))+' (estimate)':'Delivered anywhere in South Africa'}</em></span></li>
        <li>${ICON.vin}<span><b>Fitment check from your VIN</b><em>Free — we confirm before you order</em></span></li>
        <li>${IC.ret}<span><b>Returns within 7 days</b><em>On eligible, unused items · <a class="link-u" href="#pd-sh">details</a></em></span></li>
      </ul>
      ${p.pnRef?'<p class="mono pd-fine">REF is a VagHaus catalogue reference — the supplier part number is confirmed on your invoice.</p>':''}
    </aside>
  </div>

  <section class="wrap pd-facts" aria-label="Key facts"><dl>${facts.map(([k,v])=>`<div><dt class="mono">${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>

  <div class="wrap pd-info">
    <aside class="pd-side">
      <nav class="pd-toc" aria-label="On this page"><span class="eyebrow">VH-06 · Spec sheet</span><ol>${toc.map(([id,t],i)=>`<li><a href="#${id}"><span class="mono">${pad(i+1)}</span>${t}</a></li>`).join('')}</ol></nav>
      <div class="pd-mini" aria-hidden="true">
        <img src="${VH.img(imgs[0],160)}" alt="" width="56" height="56" loading="lazy">
        <div><b>${VH.esc(p.t)}</b><span class="price" id="mini-p"></span></div>
        <button type="button" class="btn btn-red btn-sm" id="mini-b" tabindex="-1">Add to cart</button>
      </div>
    </aside>
    <div class="pd-secs">
      <section class="pd-sec" id="pd-ov" aria-labelledby="pd-ov-h">
        <header class="pd-sh"><span class="mono">01</span><h2 id="pd-ov-h">Overview</h2></header>
        <div class="pd-prose">${blocks.length?descHTML(blocks):'<p>Full description on request — message the team.</p>'}</div>
      </section>
      <section class="pd-sec" id="pd-sp" aria-labelledby="pd-sp-h">
        <header class="pd-sh"><span class="mono">02</span><h2 id="pd-sp-h">Spec sheet</h2></header>
        <dl class="pd-specs">${specs.map(([k,v])=>`<div><dt class="mono">${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      </section>
      <section class="pd-sec" id="pd-fi" aria-labelledby="pd-fi-h">
        <header class="pd-sh"><span class="mono">03</span><h2 id="pd-fi-h">Fitment</h2></header>
        <div class="pd-fitg">
          ${p.ch.length?`<div><span class="pd-k mono">Chassis</span><div class="pd-chips">${p.ch.map(codeA).join('')}</div></div>`:''}
          ${p.en.length?`<div><span class="pd-k mono">Engine</span><div class="pd-chips">${p.en.map(codeA).join('')}</div></div>`:''}
          ${p.mdl.length?`<div><span class="pd-k mono">Models</span><p>${p.mdl.map(VH.esc).join(', ')}</p></div>`:''}
          ${!codes.length?`<div><span class="pd-k mono">Listed for</span><p>${VH.esc(p.mk.join(', ')||(p.uni?'Universal fitment':'See the overview for fitment details'))}</p></div>`:''}
        </div>
        <div class="pd-fit pd-fit-l" id="fitbox2"></div>
        <p class="pd-small">Fitment is based on the listing. Facelift / LCI, body style and option packs can change fitment — send your VIN or registration and the team confirms before you order.${retFit?' '+VH.esc(retFit[0]):''}</p>
      </section>
      <section class="pd-sec" id="pd-sh" aria-labelledby="pd-sh-h">
        <header class="pd-sh"><span class="mono">04</span><h2 id="pd-sh-h">Delivery &amp; returns</h2></header>
        <div class="pd-pol">
          <article class="pd-card">${ICON.truck}<h3>Delivery</h3>${shipTimes?polList(shipTimes.slice(1,3)):'<p>Shipped nationwide with our courier partners.</p>'}${findLi(shipProc,/./)?`<p class="pd-small">Order processing — ${VH.esc((shipProc.find(Array.isArray)||[]).join(' · '))}.</p>`:''}${shipCost?`<p class="pd-small">${VH.esc(shipCost[0])}</p>`:''}<a class="link-u red" href="policy.html?p=shipping">Full shipping policy</a></article>
          <article class="pd-card">${IC.ret}<h3>Returns</h3>${retMain?polList(retMain.slice(0,2)):'<p>Returns are handled per our returns policy.</p>'}${retNon?`<p class="pd-small">${VH.esc(retNon[0].replace(/:$/,''))}: ${VH.esc((retNon[1]||[]).join(', '))}.</p>`:''}<a class="link-u red" href="policy.html?p=returns">Full returns policy</a></article>
        </div>
      </section>
      <section class="pd-sec" id="pd-in" aria-labelledby="pd-in-h">
        <header class="pd-sh"><span class="mono">05</span><h2 id="pd-in-h">Installation</h2></header>
        <div class="pd-inst">${IC.wrench}<p>VagHaus supplies the parts. Fitting should be done by a qualified workshop — especially for ECU, fuel and brake components. Ask us for a workshop recommendation in your area.</p></div>
        <div class="notice">Safety: ECU tunes and ethanol changes affect your engine and warranty. Check local roadworthy rules and your insurer before fitting.</div>
        <div class="row pd-help"><a class="btn btn-tq" target="_blank" rel="noopener" data-wa="vin" href="${VH.waLink('Hi VagHaus, please confirm fitment for '+p.t+' ('+p.pn+'). My VIN / registration is: ')}">Confirm fitment with my VIN</a><a class="btn btn-ghost" href="source.html?q=${encodeURIComponent(p.t)}">Can't find a part? We source it</a></div>
      </section>
    </div>
  </div>

  <section class="wrap pd-rail" id="rel-1" aria-labelledby="ctb-h"><div class="pd-rail-h"><div><span class="eyebrow">Complete the build</span><h2 id="ctb-h" class="h3">Pairs with this part</h2></div></div><div class="pgrid" id="ctb"></div></section>
  <section class="wrap pd-rail" id="rel-2" aria-labelledby="more-h"><div class="pd-rail-h"><div><span class="eyebrow" id="more-e">More from the brand</span><h2 id="more-h" class="h3"></h2></div><a class="btn btn-sm" id="more-a" href="shop.html">View all</a></div><div class="pgrid" id="more"></div></section>
  <section class="wrap pd-rail" id="rel-3" aria-labelledby="rec-h"><div class="pd-rail-h"><div><span class="eyebrow">Your history</span><h2 id="rec-h" class="h3">Recently viewed</h2></div></div><div class="pgrid" id="rec"></div></section>

  <div class="pd-sticky frost" id="pxs" aria-hidden="true">
    <img src="${VH.img(imgs[0],120)}" alt="" width="44" height="44">
    <div class="pd-s-t"><b>${VH.esc(p.t)}</b><span class="price" id="pxs-p"></span></div>
    <button type="button" class="btn btn-red btn-sm" id="pxs-b" tabindex="-1">Add to cart</button>
  </div>

  <div class="pd-lb" id="pdlb" role="dialog" aria-modal="true" aria-label="Image viewer — ${VH.esc(p.t)}" hidden data-lenis-prevent>
    <div class="pd-lb-top"><span class="mono pd-lb-n" aria-live="polite"></span><b class="pd-lb-t">${VH.esc(p.t)}</b><button type="button" class="pd-lb-x" id="lbx" aria-label="Close image viewer">${IC.x}</button></div>
    <div class="pd-lb-track" id="lbtrack">${imgs.map((u,i)=>`<figure class="pd-lb-s"><img src="${VH.img(u,1800)}" alt="${VH.esc(p.t)} — image ${i+1} of ${N}" loading="lazy" decoding="async" draggable="false"></figure>`).join('')}</div>
    ${multi?`<button type="button" class="pd-lb-nav prev" data-lbstep="-1" aria-label="Previous image">${ICON.chevL}</button><button type="button" class="pd-lb-nav next" data-lbstep="1" aria-label="Next image">${ICON.chevR}</button><div class="pd-lb-th">${imgs.map((u,i)=>thumb(u,i,'pd-lbt')).join('')}</div>`:''}
    <p class="pd-lb-hint mono">Click image to zoom · Esc to close</p>
  </div>`;

  /* ---------- gallery (scroll-snap track: native swipe on touch) ---------- */
  const main=$('.pd-main'), track=$('#gtrack'), gcount=$('.pd-count'), dots=$$('.pd-dots-m i');
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setActive=i=>{gi=i;if(gcount)gcount.textContent=pad(i+1)+' / '+pad(N);dots.forEach((d,k)=>d.classList.toggle('on',k===i));
    $$('[data-gi]',el).forEach(b=>{const on=+b.dataset.gi===i;b.setAttribute('aria-pressed',on);if(on){const r=b.parentElement;if(r.scrollWidth>r.clientWidth)r.scrollTo({left:b.offsetLeft-r.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});if(r.scrollHeight>r.clientHeight)r.scrollTo({top:b.offsetTop-r.clientHeight/2+b.offsetHeight/2,behavior:'smooth'})}})};
  let lockG=0; const go=(i,smooth=true)=>{i=(i+N)%N;lockG=performance.now()+700;track.scrollTo({left:i*track.clientWidth,behavior:smooth&&!RM?'smooth':'auto'});setActive(i)};
  let st=0; track.addEventListener('scroll',()=>{cancelAnimationFrame(st);st=requestAnimationFrame(()=>{if(performance.now()<lockG)return;const i=Math.round(track.scrollLeft/track.clientWidth);if(i!==gi&&i>=0&&i<N)setActive(i)})},{passive:true});
  setActive(0);
  addEventListener('resize',()=>track.scrollTo({left:gi*track.clientWidth}));
  el.addEventListener('click',e=>{const b=e.target.closest('[data-gi]');if(b)go(+b.dataset.gi);const s=e.target.closest('[data-gstep]');if(s)go(gi+ +s.dataset.gstep)});
  track.addEventListener('keydown',e=>{if(!multi)return;if(e.key==='ArrowRight'){e.preventDefault();go(gi+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(gi-1)}if(e.key==='Enter')openLB(gi)});
  // hover zoom (mouse only)
  let zImg=null; const unzoom=()=>{if(zImg){zImg.style.transform='';zImg=null}main.classList.remove('zoom')};
  track.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||bp)return;const img=e.target.closest('.pd-slide')?.querySelector('img');if(!img)return;if(zImg&&zImg!==img)zImg.style.transform='';zImg=img;
    const r=img.getBoundingClientRect();img.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;img.style.transform='scale(2)';main.classList.add('zoom')});
  track.addEventListener('pointerleave',unzoom); track.addEventListener('scroll',unzoom,{passive:true});
  // click / tap opens the viewer (ignore swipes)
  let down=null; track.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
  track.addEventListener('click',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8)return;if(e.target.closest('.pd-slide'))openLB(gi)});
  $('#lbo').addEventListener('click',()=>openLB(gi));
  $('#bpt').addEventListener('click',e=>{bp=!bp;main.classList.toggle('bp',bp);unzoom();e.currentTarget.setAttribute('aria-pressed',bp);$('span',e.currentTarget).textContent=bp?'Photo':'Blueprint'});
  // warm the next images
  imgs.slice(1,3).forEach(u=>{const i=new Image();i.src=VH.img(u,1000)});

  /* ---------- lightbox ---------- */
  const lb=$('#pdlb'), lbt=$('#lbtrack'), lbn=$('.pd-lb-n'); let li=0, lastF=null;
  const lbSet=i=>{li=i;lbn.textContent=pad(i+1)+' / '+pad(N);$$('[data-lbi]',lb).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lbi===i))};
  let lockL=0; const lbGo=(i,smooth=true)=>{i=(i+N)%N;lockL=performance.now()+700;$$('.pd-lb-s.z',lb).forEach(s=>s.classList.remove('z'));lbt.scrollTo({left:i*lbt.clientWidth,behavior:smooth&&!RM?'smooth':'auto'});lbSet(i)};
  function openLB(i){lastF=document.activeElement;lb.hidden=false;document.documentElement.style.overflow='hidden';VH.lenis&&VH.lenis.stop();
    void lb.offsetWidth;lbGo(i,false);lb.classList.add('on');$('#lbx').focus();VH.track('product_gallery_open',{h:p.h})}
  function closeLB(){lb.classList.remove('on');lb.hidden=true;document.documentElement.style.overflow='';VH.lenis&&VH.lenis.start();if(li!==gi)go(li,false);(lastF||$('#lbo')).focus()}
  $('#lbx').addEventListener('click',closeLB);
  lb.addEventListener('click',e=>{const s=e.target.closest('[data-lbstep]');if(s)lbGo(li+ +s.dataset.lbstep);const t=e.target.closest('[data-lbi]');if(t)lbGo(+t.dataset.lbi);
    const fig=e.target.closest('.pd-lb-s');if(fig&&e.target.tagName==='IMG'){const img=e.target,r=img.getBoundingClientRect();img.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`;fig.classList.toggle('z');lbt.classList.toggle('lock',fig.classList.contains('z'))}
    else if(fig&&e.target===fig){closeLB()}});
  lb.addEventListener('pointermove',e=>{const fig=e.target.closest('.pd-lb-s.z');if(!fig||e.pointerType!=='mouse')return;const img=$('img',fig),r=img.getBoundingClientRect();img.style.transformOrigin=`${(e.clientX-r.left)/r.width*100}% ${(e.clientY-r.top)/r.height*100}%`});
  let lst=0; lbt.addEventListener('scroll',()=>{cancelAnimationFrame(lst);lst=requestAnimationFrame(()=>{if(performance.now()<lockL)return;const i=Math.round(lbt.scrollLeft/lbt.clientWidth);if(i!==li&&i>=0&&i<N){$$('.pd-lb-s.z',lb).forEach(s=>s.classList.remove('z'));lbt.classList.remove('lock');lbSet(i)}})},{passive:true});
  lb.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeLB()}else if(e.key==='ArrowRight'&&multi)lbGo(li+1);else if(e.key==='ArrowLeft'&&multi)lbGo(li-1);
    else if(e.key==='Tab'){const f=$$('button',lb).filter(b=>b.offsetParent);const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
  addEventListener('resize',()=>{if(!lb.hidden)lbt.scrollTo({left:li*lbt.clientWidth})});

  /* ---------- price / variant / quantity ---------- */
  const upd=()=>{const v=p.v[vi]; const cp=v.c||(p.v.length===1?p.cp:null); const sale=cp&&cp>v.p;
    $('#pprice').textContent=VH.money(v.p); $('#qv').textContent=q;
    const pcp=$('#pcp'), ps=$('#psave'); pcp.hidden=ps.hidden=!sale; if(sale){pcp.textContent=VH.money(cp);ps.textContent='Save '+VH.money(cp-v.p)}
    const pl=VH.money(v.p)+(q>1?' × '+q:''); $('#pxs-p').textContent=pl; $('#mini-p').textContent=pl;
    $('#buyb').href=VH.store+'/cart/'+v.id+':'+q;
    $('#wab').href=VH.waLink(`Hi VagHaus, I'm interested in: ${p.t}${multiV?' ('+v.t+')':''} — ${VH.money(v.p)} ×${q}. ${pnL} ${p.pn}. ${location.href}`);
    const lbl=v.a?(q>1?`Add ${q} to cart · ${VH.money(v.p*q)}`:'Add to cart'):'Sold out — ask us';
    $('#addb').disabled=!v.a; $('#addb span').textContent=lbl;
    ['#pxs-b','#mini-b'].forEach(s=>{$(s).disabled=!v.a;$(s).textContent=v.a?'Add to cart':'Sold out'})};
  el.addEventListener('change',e=>{if(e.target.name==='v'){vi=+e.target.value;upd()}});
  el.addEventListener('click',e=>{const d=e.target.closest('[data-qd]');if(d){q=Math.max(1,Math.min(20,q+ +d.dataset.qd));upd()}});
  const add=()=>{const b=$('#addb');VH.cart.add(p.h,p.v[vi].id,q);b.classList.add('done');setTimeout(()=>b.classList.remove('done'),1200)};
  ['#addb','#pxs-b','#mini-b'].forEach(s=>$(s).addEventListener('click',add));
  $('#buyb').addEventListener('click',()=>VH.track('begin_checkout',{h:p.h,buy_now:true}));
  upd();

  // copy part number / share
  $('#pnc').addEventListener('click',async e=>{try{await navigator.clipboard.writeText(p.pn);VH.toast(pnL+' '+p.pn+' copied')}catch(_){VH.toast(pnL+' '+p.pn)}});
  $('#shr').addEventListener('click',async()=>{const url=location.href;try{if(navigator.share){await navigator.share({title:p.t,url});return}await navigator.clipboard.writeText(url);VH.toast('Link copied')}catch(_){}});

  /* ---------- sticky add-to-cart: mobile bar + desktop mini card ---------- */
  const bar=$('#pxs'), mini=$('.pd-mini'), row=$('.pd-row'); let tk=0;
  const chk=()=>{tk=0;const show=row.getBoundingClientRect().bottom<0;if(show===bar.classList.contains('on'))return;
    bar.classList.toggle('on',show);bar.setAttribute('aria-hidden',!show);$('#pxs-b').tabIndex=show?0:-1;
    mini.classList.toggle('on',show);mini.setAttribute('aria-hidden',!show);$('#mini-b').tabIndex=show?0:-1};
  addEventListener('scroll',()=>{if(!tk)tk=requestAnimationFrame(chk)},{passive:true}); addEventListener('resize',chk); chk();

  /* ---------- fitment vs My Garage ---------- */
  const fitMsg={ok:'Listed for your chassis or engine. Facelift and option packs can still matter — the VIN check is free.',warn:'Not listed for your exact chassis. Send your VIN and the team will confirm.',no:"This listing doesn't cover your car. Ask us to source the right part."};
  const fbr=()=>{const car=VH.garage.active();const f=VH.fit(p,car);
    const vin=VH.waLink('Hi VagHaus, please confirm '+p.t+' ('+p.pn+') fits '+(car?'my '+VH.garage.label(car):'my car')+'. VIN / reg: ');
    const html=!car?`<div class="pd-fit-h">${ICON.car}<span><b>Will it fit?</b><em>Add your car to My Garage and we check this part against it.</em></span></div><div class="pd-fit-a"><button type="button" class="btn btn-sm btn-red" data-open="garage">Add my car</button><a class="btn btn-sm" target="_blank" rel="noopener" data-wa="vin" href="${vin}">Check with my VIN</a></div>`
     :`<div class="pd-fit-h">${ICON.car}<span><b>${VH.esc(VH.garage.label(car))}</b>${VH.fitHTML(p,car)}</span></div><p>${fitMsg[f]}</p><div class="pd-fit-a">${f==='no'?`<a class="btn btn-sm btn-red" href="source.html?q=${encodeURIComponent(p.t)}">Source the right part</a>`:''}<a class="btn btn-sm" target="_blank" rel="noopener" data-wa="vin" href="${vin}">VIN check</a><button type="button" class="btn btn-sm btn-ghost" data-open="garage">Change car</button></div>`;
    ['#fitbox','#fitbox2'].forEach((s,i)=>{const b=$(s);b.className='pd-fit '+(i?'pd-fit-l ':'')+(f||'none');b.innerHTML=html})};
  fbr(); document.addEventListener('vh:garage',fbr);

  /* ---------- on-this-page nav (scroll-spy) ---------- */
  const tocA=$$('.pd-toc a');
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)tocA.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-30% 0px -60% 0px'});
  $$('.pd-sec').forEach(s=>io.observe(s));
  el.addEventListener('click',e=>{const a=e.target.closest('a[href^="#pd-"]');if(!a)return;const t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();
    const off=-(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr'))||76)-24;
    VH.lenis?VH.lenis.scrollTo(t,{offset:off}):scrollTo({top:t.getBoundingClientRect().top+scrollY+off,behavior:RM?'auto':'smooth'})});

  /* ---------- rails — real catalogue only ---------- */
  const withImg=a=>a.filter(x=>x.img.length&&x.h!==p.h);
  const near=x=>(x.ch.some(c=>p.ch.includes(c))||x.en.some(c=>p.en.includes(c))?2:0)+(x.mk.some(m=>p.mk.includes(m))?1:0);
  const mkFirst=(a,b)=>near(b)-near(a);
  const same=withImg(P.filter(x=>x.ch.some(c=>p.ch.includes(c))||x.en.some(c=>p.en.includes(c)))).filter(x=>!x.c.some(c=>p.c.includes(c)));
  const alt=withImg(P.filter(x=>x.mk.some(m=>p.mk.includes(m))&&!same.includes(x)&&!x.c.some(c=>p.c.includes(c))));
  const ctb=same.concat(alt).slice(0,4);
  const rail=(sel,list)=>{$(sel).innerHTML=list.map(x=>VH.card(x)).join('')};
  if(ctb.length)rail('#ctb',ctb); else $('#rel-1').remove();
  let more=withImg(P.filter(x=>x.b===p.b&&!ctb.includes(x))).sort(mkFirst).slice(0,4);
  if(more.length>=2){$('#more-h').textContent='More from '+p.b;$('#more-a').href=brandUrl}
  else{const c0=p.c[0];more=c0?withImg(P.filter(x=>x.c.includes(c0)&&!ctb.includes(x))).sort(mkFirst).slice(0,4):[];$('#more-e').textContent='Same system';$('#more-h').textContent=c0?'More '+VH.catName(c0).toLowerCase():'';$('#more-a').href='category.html?c='+c0}
  if(more.length)rail('#more',more); else $('#rel-2').remove();
  const prev=VH.LS.get('recent',[]).filter(x=>x!==p.h).map(x=>BYH[x]).filter(x=>x&&x.img.length).slice(0,4);
  if(prev.length>=3)rail('#rec',prev); else $('#rel-3').remove();
  $$('.pd-rail').forEach(s=>VH.observe&&(s.classList.add('rv'),VH.observe(s)));

  /* ---------- structured data + tracking ---------- */
  const ld={"@context":"https://schema.org","@type":"Product",name:p.t,sku:p.pn,brand:{"@type":"Brand",name:p.b},image:p.img.slice(0,4),description:blocks.map(b=>b.t).join(' ').slice(0,500),
    offers:{"@type":"AggregateOffer",priceCurrency:"ZAR",lowPrice:p.p,highPrice:p.pmax,offerCount:p.v.length,availability:p.v.some(v=>v.a)?"https://schema.org/InStock":"https://schema.org/OutOfStock",url:VH.store+'/products/'+p.h}};
  const s=document.createElement('script');s.type='application/ld+json';s.textContent=JSON.stringify(ld);document.head.appendChild(s);
  VH.track('view_item',{h:p.h,price:p.p});
  // recently viewed
  const rv=VH.LS.get('recent',[]).filter(x=>x!==p.h);rv.unshift(p.h);VH.LS.set('recent',rv.slice(0,12));
}

if(!p){ el.innerHTML=`<div class="wrap"><div class="empty card px-404"><span class="mono red">P/N NOT FOUND</span><h1 class="h2" style="margin:12px 0">That part isn't in the catalogue.</h1><p>It may have sold out or been renamed. Search for it, or ask us to source it.</p><div class="row" style="justify-content:center"><a class="btn btn-red" href="shop.html">Shop all parts</a><a class="btn btn-tq" href="source.html">Source it</a></div></div></div>`; }
else render();
enhanceCards();
