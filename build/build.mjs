// Static site generator: src/pages/*.html  ->  site/*.html
// Each page starts with <!--{json front matter}-->.
import fs from 'node:fs'; import path from 'node:path';
const ROOT=decodeURIComponent(new URL('..',import.meta.url).pathname); const SRC=path.join(ROOT,'src/pages'); const OUT=path.join(ROOT,'site');
const V=Date.now().toString(36);
const BASE='https://demo.pixelcode.co.za/vaghaus/';
const CDN={
  gsap:'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  st:'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
  lenis:'https://cdn.jsdelivr.net/npm/lenis@1.1.13/dist/lenis.min.js'
};
const IMPORTMAP=`<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>`;

// NOTE: vector redraw of the VagHaus Performance wordmark (VAG / HAUS red / PERFORMANCE & PARTS).
// Replace site/assets/img/logo.svg with the client's original vector file when supplied.
const LOGO=`<svg class="vh-logo" viewBox="0 0 300 54" role="img" aria-label="VagHaus Performance"><g font-family="Archivo,Arial Black,sans-serif" font-weight="900" font-style="italic" font-stretch="125%"><text x="0" y="34" font-size="38" fill="currentColor" letter-spacing="-1">VAG</text><text x="104" y="34" font-size="38" fill="#E1251B" letter-spacing="-1">HAUS</text></g><text x="2" y="51" font-family="Archivo,Arial,sans-serif" font-size="10.5" font-weight="600" font-style="italic" letter-spacing="7.2" fill="currentColor" opacity=".8">PERFORMANCE &amp; PARTS</text></svg>`;

const I={
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
 car:'<svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 14v-3l3-1 4-5h10l5 5 5 1v3"/><circle cx="8" cy="15" r="2.5"/><circle cx="24" cy="15" r="2.5"/><path d="M10.5 15h11"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
 cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4h2l2.4 11h11l2-8H6.3"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>',
 garage:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M2.5 10 12 3.5l9.5 6.5V21h-3.2v-9H5.7v9H2.5z"/><path d="M5.7 15h12.6M5.7 18h12.6"/></svg>',
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 10.5 12 4l9 6.5V20h-6v-6H9v6H3z"/></svg>',
 parts:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><circle cx="17" cy="17" r="3.6"/></svg>',
 menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8h16M4 16h16"/></svg>',
 close:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m6 6 12 12M18 6 6 18"/></svg>',
 shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16l-1 13H5L4 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>',
 ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
 tt:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 3a4.8 4.8 0 0 0 3.9 4.2v3.1a8 8 0 0 1-3.9-1.2v6.3A5.6 5.6 0 1 1 11 9.8v3.2a2.5 2.5 0 1 0 2.4 2.5V3h3.2Z"/></svg>',
 gauge:'<svg viewBox="0 0 58 58" fill="none"><defs><radialGradient id="gzf" cx="50%" cy="36%" r="72%"><stop offset="0" stop-color="#26282c"/><stop offset="1" stop-color="#060607"/></radialGradient></defs><circle cx="29" cy="29" r="28.2" fill="#0b0b0c"/><circle cx="29" cy="29" r="27.4" stroke="#E1251B" stroke-width=".9"/><circle cx="29" cy="29" r="25.6" fill="url(#gzf)"/><path d="M52.49 26.69A23.6 23.6 0 0 1 45.69 45.69" stroke="#E1251B" stroke-width="1.4" opacity=".85"/><line x1="15.14" y1="42.86" x2="12.60" y2="45.40" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="1"/><line x1="10.30" y1="38.99" x2="8.54" y2="39.94" stroke="#fff" stroke-width="0.6" stroke-linecap="round" opacity="0.55"/><line x1="9.78" y1="32.82" x2="6.25" y2="33.53" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="1"/><line x1="7.90" y1="26.92" x2="5.91" y2="26.73" stroke="#fff" stroke-width="0.6" stroke-linecap="round" opacity="0.55"/><line x1="10.89" y1="21.50" x2="7.57" y2="20.12" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="1"/><line x1="12.61" y1="15.55" x2="11.07" y2="14.28" stroke="#fff" stroke-width="0.6" stroke-linecap="round" opacity="0.55"/><line x1="18.11" y1="12.70" x2="16.11" y2="9.71" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="1"/><line x1="22.85" y1="8.71" x2="22.27" y2="6.80" stroke="#fff" stroke-width="0.6" stroke-linecap="round" opacity="0.55"/><line x1="29.00" y1="9.40" x2="29.00" y2="5.80" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="1"/><line x1="35.15" y1="8.71" x2="35.73" y2="6.80" stroke="#fff" stroke-width="0.6" stroke-linecap="round" opacity="0.55"/><line x1="39.89" y1="12.70" x2="41.89" y2="9.71" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="1"/><line x1="45.39" y1="15.55" x2="46.93" y2="14.28" stroke="#fff" stroke-width="0.6" stroke-linecap="round" opacity="0.55"/><line x1="47.11" y1="21.50" x2="50.43" y2="20.12" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="1"/><line x1="50.10" y1="26.92" x2="52.09" y2="26.73" stroke="#E1251B" stroke-width="0.6" stroke-linecap="round" opacity="0.55"/><line x1="48.22" y1="32.82" x2="51.75" y2="33.53" stroke="#E1251B" stroke-width="1.3" stroke-linecap="round" opacity="1"/><line x1="47.70" y1="38.99" x2="49.46" y2="39.94" stroke="#E1251B" stroke-width="0.6" stroke-linecap="round" opacity="0.55"/><line x1="42.86" y1="42.86" x2="45.40" y2="45.40" stroke="#E1251B" stroke-width="1.3" stroke-linecap="round" opacity="1"/><text x="18.25" y="41.25" text-anchor="middle" font-family="Archivo,Arial,sans-serif" font-weight="800" font-size="4.6" fill="#fff">0</text><text x="14.96" y="24.68" text-anchor="middle" font-family="Archivo,Arial,sans-serif" font-weight="800" font-size="4.6" fill="#fff">2</text><text x="29.00" y="15.30" text-anchor="middle" font-family="Archivo,Arial,sans-serif" font-weight="800" font-size="4.6" fill="#fff">4</text><text x="43.04" y="24.68" text-anchor="middle" font-family="Archivo,Arial,sans-serif" font-weight="800" font-size="4.6" fill="#fff">6</text><text x="39.75" y="41.25" text-anchor="middle" font-family="Archivo,Arial,sans-serif" font-weight="800" font-size="4.6" fill="#E1251B">8</text><g class="needle"><path d="M28.25 31 28.85 10.5h.3l.6 20.5z" fill="#ff3b2f"/></g><circle cx="29" cy="29" r="3.1" fill="#151619" stroke="#3d3f44" stroke-width=".7"/><circle cx="29" cy="29" r="1.1" fill="#E1251B"/></svg>'
};

const NAV=[['shop.html','Upgrades','shop','parts'],['brands.html','Brands','brands','brand'],[null,'Platforms','platforms','mega'],['builds.html','Build Gallery','builds'],['plan.html','Plan a Build','plan'],['dyno.html','Dyno','dyno'],['studio.html','Studio','studio'],['story.html','Our Story','story'],['contact.html','Contact','contact']];
const MEGA=[
 ['volkswagen.html','Volkswagen','Volkswagen','vw','Golf R · GTI · Polo GTI',[['Golf R MK8','chassis.html?c=MK8','MK8','EA888'],['Golf R / GTI MK7','chassis.html?c=MK7','MK7,MK7.5',''],['Polo GTI 6C','chassis.html?c=6C','6C',''],['Golf GTI MK5 / MK6','chassis.html?c=MK5','MK5,MK6','']]],
 ['audi.html','Audi','Audi','audi','RS3 · S3 · TT RS · R8',[['RS3 8Y / 8Y.5','chassis.html?c=8Y','8Y,8Y.5',''],['RS3 / S3 8V','chassis.html?c=8V','8V',''],['RS3 8P · TT RS 8J','chassis.html?c=8P','8P,8J',''],['R8 V8 / V10','shop.html?q=R8','','']]],
 ['bmw.html','BMW','BMW','bmw','M2 · M3 · M4 · X5M',[['M3 / M4 G80 · G82','chassis.html?c=G80','G80,G81,G82',''],['M2 G87','chassis.html?c=G87','G87,G8X',''],['M2 / M3 / M4 F8X','chassis.html?c=F80','F80,F82,F87',''],['X5M / X6M F95 · F96','chassis.html?c=F96','F95,F96,G06',''],['B58 · M340i / M240i','chassis.html?c=B58','G20,G42','B58']]],
 ['mercedes.html','Mercedes-Benz','Mercedes-Benz','mercedes','A45 · CLA45 · C63 · G63',[['A35 / A45 W177','chassis.html?c=W177','W177,V177',''],['CLA45 / CLA35 C118','chassis.html?c=C118','C118,X118',''],['C63 W204 · W205 · W206','chassis.html?c=W205','W204,W205,W206,S205,S206',''],['G63 W464','chassis.html?c=W464','W464','']]]
];
const SYS=[['aero','Aero & body kits','category.html?c=aero'],['intakes','Intakes','category.html?c=intakes'],['carbon','Carbon parts','category.html?c=carbon'],['exhausts','Exhausts','category.html?c=exhausts'],['turbo','Turbo & intercoolers','category.html?c=turbo'],['ecu','ECU & packages','ecu.html'],['suspension','Suspension','category.html?c=suspension'],['ethanol','Ethanol & flex-fuel','ethanol.html']];
const MORE=[['category.html?c=interior','Interior','interior'],['category.html?c=lighting','Lighting','lighting'],['category.html?c=brakes','Brakes','brakes'],['category.html?c=accessories','Accessories','accessories'],['category.html?c=packages','Performance packages','packages']];
const CHEV='<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"><path d="m2 4 3 3 3-3"/></svg>';
function header(cur){
  const nav=NAV.map(([h,l,k,m])=>(m==='parts'||m==='brand')?`<a href="${h}" data-mega="mega-${m}" aria-expanded="false" aria-controls="mega-${m}"${cur===k?' aria-current="page"':''}>${l} ${CHEV}</a>`:m?`<button type="button" data-mega="mega" aria-expanded="false" aria-controls="mega">${l} ${CHEV}</button>`:`<a href="${h}"${cur===k?' aria-current="page"':''}>${l}</a>`).join('');
  const mega=MEGA.map(([href,name,mk,img,sub,list])=>`<div class="mega-col"><a href="${href}" class="mega-ph" tabindex="-1" aria-hidden="true"><img src="assets/img/photo-${img}.jpg" alt="" loading="lazy" width="600" height="400"><span>${sub}</span></a><h4><a href="${href}">${name}</a><small data-count-mk="${mk}"></small></h4><ul>${list.map(([t,u,cs,en])=>`<li><a href="${u}">${t}<span data-count-ch="${cs}" data-count-en="${en}"></span></a></li>`).join('')}</ul></div>`).join('');
  const parts=`<div class="mp-grid">${SYS.map(([c,n,u],i)=>`<a class="mp-card" href="${u}"><img src="assets/img/${c==='ecu'?'photo-ecu':'sys-'+c}.jpg" alt="" loading="lazy" width="600" height="400"><span class="mp-n mono">${String(i+1).padStart(2,'0')}</span><span class="mp-t"><b>${n}</b><small data-count-cat="${c}"></small></span></a>`).join('')}</div>
   <div class="mp-side"><h4>More systems</h4><ul>${MORE.map(([u,n,c])=>`<li><a href="${u}">${n}<span data-count-cat="${c}"></span></a></li>`).join('')}</ul>
   <h4 style="margin-top:18px">Shop</h4><ul><li><a href="shop.html">All parts<span data-count-all></span></a></li><li><a href="shop.html?sort=new">New in</a></li><li><a href="brands.html">Brands we stock</a></li><li><a href="source.html">Source it for me</a></li></ul>
   <a class="mega-feat" href="studio.html"><img src="assets/img/gt3-hero34-sm.webp" alt="" loading="lazy" width="960" height="540"><div><div class="eyebrow" style="color:#fff">The Studio · 3D</div><p>See parts on your car</p></div></a></div>`;
  return `<a class="skip" href="#main">Skip to content</a>
<div class="announce" role="region" aria-label="Announcements"><div class="track" data-announce>${Array(2).fill(`<span>Cyber Week is live · Massive discounts · Code: CBW</span><span>Nationwide delivery</span><span>We source what you can't find</span><span>Fitment help from your VIN</span>`).join('')}</div></div>
<header class="hdr"><div class="hdr-in frost">
  <a class="logo" href="index.html" aria-label="VagHaus Performance — home">${LOGO}</a>
  <nav class="nav" aria-label="Primary">${nav}</nav>
  <div class="hdr-tools">
    <button class="tool hsearch" data-open="search" aria-label="Search parts, part numbers or chassis codes">${I.search}<span class="hs-t">Search parts</span><kbd class="hs-k">⌘K</kbd></button>
    <a class="tool garage-ico" href="account.html#garage-sec" aria-label="My Garage" title="My Garage"${cur==='account'?' aria-current="page"':''}>${I.garage}<i class="g-dot" data-garage-dot hidden></i></a>
    
    <button class="tool" data-open="cart" aria-label="Cart">${I.cart}<span class="count" data-cart-count data-n="0">0</span></button>
    <button class="ignition" aria-label="Switch theme"><span>ENGINE<br>START<br>STOP</span></button>
    <button class="tool burger" data-open="mnav" aria-label="Menu">${I.menu}</button>
  </div></div>
  <div class="mega mega-parts frost" id="mega-parts" role="region" aria-label="Upgrades">${parts}</div>
  <div class="mega mega-brand frost" id="mega-brand" role="region" aria-label="Brands"><div class="mb-grid" data-brand-grid></div><div class="mp-side"><h4>All brands</h4><ul data-brand-list></ul><a class="btn btn-sm btn-red mb-all" href="brands.html">See every brand →</a><p class="mono mb-note">From authorised distributors and trusted suppliers. Brand names belong to their owners.</p></div></div>
  <div class="mega mega-plat frost" id="mega" role="region" aria-label="Platforms">${mega}</div>
</header>`;
}
function footer(){
  const col=(t,l)=>`<div><h5>${t}</h5><ul>${l.map(([h,x])=>`<li><a href="${h}">${x}</a></li>`).join('')}</ul></div>`;
  const NAME='VAGHAUS PERFORMANCE';
  return `<footer class="foot" role="contentinfo">
 <div class="foot-mark" aria-hidden="true"><svg viewBox="0 0 1440 260" preserveAspectRatio="none" class="fm-dyno"><defs><linearGradient id="fdyno" x1="0" x2="1"><stop offset="0" stop-color="#2B4BFF"/><stop offset=".55" stop-color="#8A3FFC"/><stop offset="1" stop-color="#E0A63A"/></linearGradient></defs><path class="drawme" d="M0 250 C 120 248, 200 236, 280 196 C 340 150, 380 96, 470 74 C 560 56, 700 52, 860 56 C 1020 60, 1160 74, 1280 104 C 1360 124, 1410 150, 1440 176" fill="none" stroke="url(#fdyno)" stroke-width="2"/><path class="drawme" d="M0 256 C 160 254, 260 246, 340 222 C 420 196, 520 150, 640 128 C 760 112, 900 112, 1040 124 C 1160 136, 1300 168, 1440 210" fill="none" stroke="#E1251B" stroke-width="1.2" stroke-dasharray="4 6" opacity=".7"/></svg></div>
 <a class="foot-name" href="story.html" aria-label="Our story — VagHaus Performance"><div class="fn-track" aria-hidden="true">${Array(4).fill(`<span>${NAME}</span><i>✦</i>`).join('')}</div></a>
 <div class="wrap">
  <div class="foot-tb">
   <div class="foot-brand"><a href="index.html" class="foot-logo" aria-label="VagHaus Performance">${LOGO}</a><p>Built Different. Driven By Passion.</p>
    <div class="social"><a href="https://www.instagram.com/vaghaus_sa/" target="_blank" rel="noopener" aria-label="Instagram @vaghaus_sa">${I.ig}</a><a href="https://www.tiktok.com/@vaghaus_sa" target="_blank" rel="noopener" aria-label="TikTok @vaghaus_sa">${I.tt}</a><a href="https://wa.me/27636912618" target="_blank" rel="noopener" aria-label="WhatsApp 063 691 2618" data-wa="footer">${I.wa}</a></div></div>
   ${col('Parts',[['shop.html','All parts'],['category.html?c=aero','Aero & body kits'],['category.html?c=intakes','Intakes'],['category.html?c=exhausts','Exhausts'],['ecu.html','ECU & packages'],['ethanol.html','Ethanol & flex-fuel'],['brands.html','Brands we stock']])}
   ${col('Platforms',[['volkswagen.html','Volkswagen'],['audi.html','Audi'],['bmw.html','BMW'],['mercedes.html','Mercedes-Benz'],['chassis.html?c=G80','BMW M3/M4 G80 · G82'],['chassis.html?c=8Y','Audi RS3 8Y']])}
   ${col('Build',[['studio.html','The Studio (3D)'],['plan.html','Plan a build'],['dyno.html','Virtual dyno'],['builds.html','Build gallery'],['inspiration.html','Build inspiration'],['source.html','Source it for me'],['compare.html','Compare parts']])}
   ${col('Help',[['contact.html','Contact'],['faq.html','FAQ'],['policy.html?p=shipping','Shipping'],['policy.html?p=returns','Returns'],['account.html','Sign in / register'],['garage.html','My Garage']])}
   ${col('Company',[['story.html','Our story'],['brands.html','Brands'],['policy.html?p=terms','Terms'],['policy.html?p=privacy','Privacy (POPIA)']])}
  </div>
  <div class="foot-hours" data-hours-grid><div class="fh-top"><span class="fh-l">Workshop hours</span><span class="fh-s" data-hours>Trading hours</span></div><div class="fh-days"></div></div>
  <div class="foot-meta">
   <div><b>WhatsApp / phone</b><a href="https://wa.me/27636912618" data-wa="footer-meta">063 691 2618</a> · <a href="tel:+27636912618">+27 63 691 2618</a></div>
   <div><b>Email</b><a class="link-u" href="mailto:info@vaghausperformance.co.za">info@vaghausperformance.co.za</a></div>
   <div class="pay-w"><b>We accept</b><div class="pay"><span class="pay-c"><img src="assets/img/pay-1.png" alt="Visa" width="62" height="20"></span><span class="pay-c"><img src="assets/img/pay-2.png" alt="Mastercard" width="33" height="20"></span></div><small>Secure Shopify checkout</small></div>
  </div>
  <div class="legal"><span>© ${new Date().getFullYear()} VagHaus Performance. All rights reserved.</span><nav aria-label="Legal"><a href="policy.html?p=shipping">Shipping</a><a href="policy.html?p=returns">Returns</a><a href="policy.html?p=terms">Terms</a><a href="policy.html?p=privacy">Privacy</a></nav></div>
 </div>
 <div class="madeby"><a class="mb-pill" href="https://pixelcode.co.za" target="_blank" rel="noopener" aria-label="Made with love by Pixel Code (opens in a new tab)"><span>Made with</span><svg class="mb-heart" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21Z"/></svg><span>by</span><b>Pixel Code</b><span class="mb-arr" aria-hidden="true">↗</span></a></div>
</footer>`;
}
function overlays(){
  return `<div class="scrim" id="scrim" data-close></div>
<div class="search" id="search" role="dialog" aria-modal="true" aria-label="Search" aria-hidden="true"><div class="box frost"><div class="q">${I.search}<label class="sr" for="sq">Search parts</label><input id="sq" type="search" placeholder="Part, P/N, chassis (G80, 8Y, W177) or ask a question" autocomplete="off"><button class="x" data-close aria-label="Close search">${I.close}</button></div><div class="sres" id="sres" aria-live="polite"></div></div></div>
<aside class="drawer frost" id="cart" role="dialog" aria-modal="true" aria-label="Cart" aria-hidden="true"><div class="dr-h"><h3>Cart</h3><button class="x" data-close aria-label="Close cart">${I.close}</button></div><div class="dr-b"></div><div class="dr-f"></div></aside>
<aside class="drawer frost" id="garage" role="dialog" aria-modal="true" aria-label="My Garage" aria-hidden="true"><div class="dr-h"><h3>My Garage</h3><button class="x" data-close aria-label="Close garage">${I.close}</button></div><div class="dr-b"></div></aside>
<aside class="drawer left frost mnav" id="mnav" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true"><div class="dr-h"><span class="mn-logo">${LOGO}</span><button class="x" data-close aria-label="Close menu">${I.close}</button></div><div class="dr-b">
 <button class="mn-search" data-open="search">${I.search}<span>Search parts, P/N or chassis</span></button>
 <div class="mn-tabs" role="tablist" aria-label="Menu sections"><button type="button" role="tab" id="mt-menu" aria-controls="mp-menu" aria-selected="true" tabindex="0" data-mtab="menu">Menu</button><button type="button" role="tab" id="mt-cats" aria-controls="mp-cats" aria-selected="false" tabindex="-1" data-mtab="cats">Categories</button><button type="button" role="tab" id="mt-brands" aria-controls="mp-brands" aria-selected="false" tabindex="-1" data-mtab="brands">Brands</button><button type="button" role="tab" id="mt-plat" aria-controls="mp-plat" aria-selected="false" tabindex="-1" data-mtab="plat">Platforms</button></div>
 <div class="mn-panel" id="mp-menu" role="tabpanel" aria-labelledby="mt-menu" data-mpanel="menu">${[['Shop',[['index.html','Home'],['shop.html','All parts'],['ecu.html','ECU & packages'],['ethanol.html','Ethanol & flex-fuel'],['brands.html','Brands we stock'],['chassis.html','Parts by chassis'],['compare.html','Compare parts'],['source.html','Source it for me']]],['Build',[['builds.html','Build Gallery'],['plan.html','Plan a Build'],['dyno.html','Virtual Dyno'],['studio.html','The Studio (3D)'],['inspiration.html','Inspiration']]],['Company & help',[['story.html','Our Story'],['contact.html','Contact'],['faq.html','FAQ'],['account.html','Account & garage'],['cart.html','Cart'],['policy.html?p=shipping','Shipping'],['policy.html?p=returns','Returns'],['policy.html?p=terms','Terms'],['policy.html?p=privacy','Privacy (POPIA)']]]].map(([g,l])=>`<div class="mn-sec"><div class="mn-h"><span class="mono">${g}</span></div><nav class="mn-links" aria-label="${g}">${l.map(([h,t])=>`<a href="${h}">${t}<span aria-hidden="true">→</span></a>`).join('')}</nav></div>`).join('')}</div>
 <div class="mn-panel" id="mp-cats" role="tabpanel" aria-labelledby="mt-cats" data-mpanel="cats" hidden><div class="mn-sec"><div class="mn-h"><span class="mono">Shop by product</span><a class="mono red" href="shop.html">All parts →</a></div><div class="mn-sys">${SYS.map(([c,n,u])=>`<a href="${u}"><img src="assets/img/${c==='ecu'?'photo-ecu':'sys-'+c}.jpg" alt="" loading="lazy" width="120" height="120"><span>${n}</span></a>`).join('')}</div></div></div>
 <div class="mn-panel" id="mp-brands" role="tabpanel" aria-labelledby="mt-brands" data-mpanel="brands" hidden><div class="mn-sec"><div class="mn-h"><span class="mono">Shop by brand</span><a class="mono red" href="brands.html">All brands →</a></div><div class="mn-brands" data-brand-chips></div></div></div>
 <div class="mn-panel" id="mp-plat" role="tabpanel" aria-labelledby="mt-plat" data-mpanel="plat" hidden><div class="mn-sec"><div class="mn-h"><span class="mono">Shop by platform</span><a class="mono red" href="chassis.html">By chassis →</a></div><div class="mn-plat">${MEGA.map(([h,n,,img,sub])=>`<a href="${h}"><img src="assets/img/photo-${img}.jpg" alt="" loading="lazy" width="300" height="200"><b>${n}</b><small>${sub}</small></a>`).join('')}</div></div></div>
 <div class="mn-foot"><a class="btn btn-red" href="https://wa.me/27636912618" target="_blank" rel="noopener" data-wa="mnav">${I.wa}WhatsApp us</a><button class="ignition" aria-label="Switch theme"><span>ENGINE<br>START<br>STOP</span></button></div>
 <p class="mono mn-hours"><span data-hours></span> · Mon–Fri 09:00–18:30</p></div></aside>
<div class="modal frost" id="quick" role="dialog" aria-modal="true" aria-label="Quick view" aria-hidden="true"><div class="dr-h"><h3>Quick view</h3><button class="x" data-close aria-label="Close">${I.close}</button></div><div class="qv-b" style="padding:22px"></div></div>
<section class="ai-panel frost" id="ai" role="dialog" aria-modal="true" aria-label="Ask VagHaus" aria-hidden="true">
 <div class="dr-h ai-hd"><div class="ai-hl"><a class="ai-wa" href="https://wa.me/27636912618?text=${encodeURIComponent("Hi VagHaus Performance, I'd like to enquire about your products.")}" target="_blank" rel="noopener" data-wa="chat" aria-label="Chat to the team on WhatsApp" title="WhatsApp the team">${I.wa}<span class="ai-wa-t">WhatsApp</span><i class="ai-wa-dot" aria-hidden="true"></i></a></div><div class="ai-hc"><span class="gauge-btn" style="width:34px;height:34px">${I.gauge}</span><h3>Ask VagHaus</h3></div><div class="ai-hr"><button class="x ai-reset" type="button" aria-label="Restart chat" title="Restart chat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5"/></svg></button><button class="x" data-close aria-label="Close Ask VagHaus">${I.close}</button></div></div>
 <div class="ai-log" id="ai-log" aria-live="polite"></div>
 <div class="ai-chips"><button data-chip="find">Find parts for my car</button><button data-chip="plan">Plan a build</button><button data-chip="fit">Check fitment</button><button data-chip="ecu">ECU &amp; ethanol questions</button><button data-chip="source">Source a part</button></div>
 <form class="ai-in" id="ai-form"><label class="sr" for="ai-q">Message Ask VagHaus</label><input id="ai-q" placeholder="e.g. 2022 Golf R, more sound, budget R60k" autocomplete="off"><button class="btn btn-ico ai-mic" type="button" aria-label="Speak your question" title="Voice" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button class="btn btn-red btn-ico" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16M14 6l6 6-6 6"/></svg></button></form>
</section>
<div class="ai-fab"><button class="ask-fab" data-ai aria-label="Open Ask VagHaus" title="Ask VagHaus"><span class="gauge-btn" aria-hidden="true">${I.gauge}</span></button></div>
<nav class="mbar frost" aria-label="Quick actions"><a href="index.html" data-mb="home">${I.home}<span>Home</span></a><a href="shop.html" data-mb="shop">${I.parts}<span>Parts</span></a><button class="mb-ai" data-ai aria-label="Ask VagHaus"><span class="mb-ai-g">${I.gauge.replace('viewBox="0 0 58 58"','viewBox="0 0 58 58" width="52" height="52"')}</span><span>Ask</span></button><a href="account.html#garage-sec" data-mb="account" aria-label="My Garage">${I.garage}<span>Garage</span></a><button data-open="cart">${I.cart}<span>Cart</span><span class="count" data-cart-count data-n="0">0</span></button></nav>
<div class="cur" aria-hidden="true"><div class="cur-x"></div><div class="cur-ring">VIEW</div></div>
<div class="sweep" id="sweep" aria-hidden="true"></div>
<div class="revline" aria-hidden="true"><i></i><i></i></div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="vh-blueprint" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/><feComponentTransfer><feFuncR type="linear" slope="2.6"/><feFuncG type="linear" slope="2.6"/><feFuncB type="linear" slope="2.6"/></feComponentTransfer></filter><filter id="vh-blueprint-l" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/><feComponentTransfer><feFuncR type="linear" slope="-2.6" intercept="1"/><feFuncG type="linear" slope="-2.6" intercept="1"/><feFuncB type="linear" slope="-2.6" intercept="1"/></feComponentTransfer></filter></svg>`;
}
function gaugeSVG(){
  const cx=160,cy=160,A0=-225,SPAN=270,ang=v=>(A0+v/9*SPAN)*Math.PI/180,pt=(v,r)=>[cx+r*Math.cos(ang(v)),cy+r*Math.sin(ang(v))];
  let t='';
  for(let i=0;i<=36;i++){const v=i/4,maj=i%4===0,half=i%2===0,[x1,y1]=pt(v,maj?112:half?118:122),[x2,y2]=pt(v,130);t+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${v>=7?'#E1251B':'currentColor'}" stroke-width="${maj?3:half?1.6:1}" opacity="${maj?1:.7}"/>`}
  for(let v=0;v<=9;v++){const [x,y]=pt(v,96);t+=`<text x="${x.toFixed(1)}" y="${(y+6).toFixed(1)}" text-anchor="middle" font-family="Archivo,Arial Black,sans-serif" font-style="italic" font-weight="800" font-size="17" fill="${v>=7?'#E1251B':'currentColor'}">${v}</text>`}
  const arc=(v1,v2,r)=>{const [x1,y1]=pt(v1,r),[x2,y2]=pt(v2,r);return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 ${(v2-v1)/9*SPAN>180?1:0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`};
  return `<svg class="tach" viewBox="0 0 320 320" aria-hidden="true"><defs><radialGradient id="ldf" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="var(--ld-face1)"/><stop offset="1" stop-color="var(--ld-face2)"/></radialGradient><linearGradient id="ldb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8d92"/><stop offset=".5" stop-color="#2a2c30"/><stop offset="1" stop-color="#9a9da2"/></linearGradient><filter id="ldg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
<circle cx="160" cy="160" r="156" fill="url(#ldb)"/><circle cx="160" cy="160" r="149" fill="url(#ldf)"/><circle cx="160" cy="160" r="149" fill="none" stroke="rgba(255,255,255,.08)"/>
<path class="ld-trail" d="${arc(0,9,138)}" fill="none" stroke="#E1251B" stroke-width="3" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
<path d="${arc(7,9,124)}" fill="none" stroke="#E1251B" stroke-width="10" opacity=".22"/>
<g style="color:var(--ld-ink)">${t}</g>
<text x="160" y="112" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="8.5" letter-spacing="2" fill="var(--ld-meta)">RPM ×1000</text>
<g style="color:var(--ld-ink)">${LOGO.replace('<svg ','<svg x="112" y="180" width="96" height="17.3" ')}</g>
<rect x="118" y="216" width="84" height="30" rx="6" fill="rgba(0,0,0,.35)" stroke="rgba(255,255,255,.08)"/><text class="ld-kmh" x="172" y="238" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="19" fill="var(--ld-ink)">000</text><text x="160" y="258" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="7.5" letter-spacing="2" fill="var(--ld-meta)">GEAR · KM/H</text>
<line x1="143" y1="221" x2="143" y2="241" stroke="rgba(255,255,255,.18)"/><text class="ld-gear" x="131" y="238" text-anchor="middle" font-family="Archivo,Arial Black,sans-serif" font-style="italic" font-weight="900" font-size="18" fill="#E1251B">N</text>
<g class="ld-needle" style="transform-origin:160px 160px;transform:rotate(-135deg)"><path d="M157 172 159.2 34h1.6L163 172z" fill="#E1251B" filter="url(#ldg)" opacity=".7"/><path d="M157 172 159.2 34h1.6L163 172z" fill="#ff3b2f"/></g>
<circle cx="160" cy="160" r="15" fill="#151619" stroke="#3a3c40" stroke-width="2"/><circle cx="160" cy="160" r="5" fill="#E1251B"/></svg>`}
function loader(){return `<div class="loader" aria-hidden="true"><canvas class="ld-cv"></canvas><div class="ld-in">${gaugeSVG()}<div class="lbl">IGNITION · <span class="ld-pct">0%</span></div></div><button class="ld-skip mono" type="button" tabindex="-1">Skip</button></div>`}

function page(fm,body,file){
  const sheet=fm.sheet||'VH-00', name=fm.name||'PAGE';
  const title=fm.title?`${fm.title} | VagHaus Performance`:'VagHaus Performance — Performance Parts for VW, Audi, BMW & Mercedes-Benz | South Africa';
  const desc=fm.desc||'South African performance parts for Volkswagen, Audi, BMW and Mercedes-Benz — aero, carbon, intakes, exhausts, ECU upgrades and ethanol. Built Different. Driven By Passion.';
  const url=BASE+(file==='index.html'?'':file);
  const ld={"@context":"https://schema.org","@type":"Organization","name":"VagHaus Performance","url":"https://vaghausperformance.co.za","logo":BASE+"assets/img/logo.svg","telephone":"+27636912618","sameAs":["https://www.instagram.com/vaghaus_sa/","https://www.tiktok.com/@vaghaus_sa"],"contactPoint":{"@type":"ContactPoint","telephone":"+27636912618","contactType":"sales","areaServed":"ZA","availableLanguage":"en"}};
  return `<!DOCTYPE html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0B0B0C" media="(prefers-color-scheme: dark)"><meta name="theme-color" content="#F4F4F2" media="(prefers-color-scheme: light)">
<meta property="og:type" content="website"><meta property="og:site_name" content="VagHaus Performance"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:image" content="${BASE}assets/img/og.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<script>(function(){try{var t=JSON.parse(localStorage.getItem('vh-theme'));if(t)document.documentElement.dataset.theme=t}catch(e){}})()</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://cdn.shopify.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/site.css?v=${V}"><link rel="stylesheet" href="assets/css/pages.css?v=${V}">${(fm.css||[]).map(c=>`<link rel="stylesheet" href="assets/css/${c}?v=${V}">`).join('')}
${fm.three?IMPORTMAP:''}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${fm.head||''}
</head>
<body data-page="${fm.key||''}"${fm.nolenis?' data-nolenis':''}>
${fm.loader!==false?loader():''}
<div class="eng-grid" aria-hidden="true"></div>
${header(fm.nav)}
<main id="main" tabindex="-1">
${body}
</main>
${fm.nofooter?'':footer()}
${overlays()}
<script src="${CDN.gsap}" defer></script><script src="${CDN.st}" defer></script><script src="${CDN.lenis}" defer></script>
<script src="assets/js/catalog.js?v=${V}" defer></script>
<script src="assets/js/core.js?v=${V}" defer></script>
${(fm.scripts||[]).map(s=>s.endsWith('.mjs')?`<script type="module" src="assets/js/${s}?v=${V}"></script>`:`<script src="assets/js/${s}?v=${V}" defer></script>`).join('\n')}
</body>
</html>`;
}
const files=fs.readdirSync(SRC).filter(f=>f.endsWith('.html'));
const only=process.argv[2];
for(const f of files){ if(only&&!f.startsWith(only)) continue;
  const s=fs.readFileSync(path.join(SRC,f),'utf8'); const m=s.match(/^<!--(\{[\s\S]*?\})-->\n?/);
  const fm=m?JSON.parse(m[1]):{}; const body=m?s.slice(m[0].length):s;
  if(fm.variants){ for(const v of fm.variants){ const fm2={...fm,...v}; delete fm2.variants; let b=body; for(const [k,val] of Object.entries(v.vars||{})) b=b.split('{{'+k+'}}').join(val); fs.writeFileSync(path.join(OUT,v.file),page(fm2,b,v.file)); console.log('built',v.file);} continue; }
  fs.writeFileSync(path.join(OUT,f),page(fm,body,f)); console.log('built',f);
}
fs.writeFileSync(path.join(OUT,'assets/img/logo.svg'),`<?xml version="1.0" encoding="UTF-8"?>\n<!-- Vector redraw of the VagHaus Performance wordmark. Replace with the client's original vector artwork. -->\n`+LOGO.replace('class="vh-logo" ','xmlns="http://www.w3.org/2000/svg" ').replace(/currentColor/g,'#F5F5F4'));
