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
 menu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 8h16M4 16h16"/></svg>',
 close:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m6 6 12 12M18 6 6 18"/></svg>',
 shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h16l-1 13H5L4 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
 wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.7a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>',
 ig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
 tt:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 3a4.8 4.8 0 0 0 3.9 4.2v3.1a8 8 0 0 1-3.9-1.2v6.3A5.6 5.6 0 1 1 11 9.8v3.2a2.5 2.5 0 1 0 2.4 2.5V3h3.2Z"/></svg>',
 gauge:'<svg viewBox="0 0 58 58" fill="none"><circle cx="29" cy="29" r="24" stroke="rgba(255,255,255,.18)" stroke-width="2"/><path d="M12 41A20 20 0 1 1 46 41" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-dasharray="1.5 4.2"/><path d="M41 16a20 20 0 0 1 5 25" stroke="#E1251B" stroke-width="2.5"/><g class="needle"><path d="M29 29 29 9" stroke="#E1251B" stroke-width="2" stroke-linecap="round"/></g><circle cx="29" cy="29" r="3" fill="#fff"/></svg>'
};

const NAV=[['shop.html','Shop','shop'],[null,'Platforms','platforms'],['builds.html','Build Gallery','builds'],['plan.html','Plan a Build','plan'],['studio.html','Studio','studio'],['inspiration.html','Inspiration','inspiration'],['story.html','Our Story','story'],['contact.html','Contact','contact']];
const MEGA=[
 ['volkswagen.html','Volkswagen','Volkswagen','MK8',[['Golf R MK8','chassis.html?c=MK8','MK8','EA888'],['Golf R / GTI MK7','chassis.html?c=MK7','MK7,MK7.5',''],['Polo GTI 6C','chassis.html?c=6C','6C',''],['Golf GTI MK5 / MK6','chassis.html?c=MK5','MK5,MK6','']]],
 ['audi.html','Audi','Audi','8Y',[['RS3 8Y / 8Y.5','chassis.html?c=8Y','8Y,8Y.5',''],['RS3 / S3 8V','chassis.html?c=8V','8V',''],['RS3 8P · TT RS 8J','chassis.html?c=8P','8P,8J',''],['R8 V8 / V10','shop.html?q=R8','','']]],
 ['bmw.html','BMW','BMW','G80',[['M3 / M4 G80 · G82','chassis.html?c=G80','G80,G81,G82',''],['M2 G87','chassis.html?c=G87','G87,G8X',''],['M2 / M3 / M4 F8X','chassis.html?c=F80','F80,F82,F87',''],['X5M / X6M F95 · F96','chassis.html?c=F96','F95,F96,G06',''],['B58 · M340i / M240i','chassis.html?c=B58','G20,G42','B58']]],
 ['mercedes.html','Mercedes-Benz','Mercedes-Benz','W177',[['A35 / A45 W177','chassis.html?c=W177','W177,V177',''],['CLA45 / CLA35 C118','chassis.html?c=C118','C118,X118',''],['C63 W204 · W205 · W206','chassis.html?c=W205','W204,W205,W206,S205,S206',''],['G63 W464','chassis.html?c=W464','W464','']]]
];
function header(cur){
  const nav=NAV.map(([h,l,k])=>h?`<a href="${h}"${cur===k?' aria-current="page"':''}>${l}</a>`:`<button type="button" data-mega aria-expanded="false" aria-controls="mega">${l} <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"><path d="m2 4 3 3 3-3"/></svg></button>`).join('');
  const mega=MEGA.map(([href,name,mk,code,list])=>`<div class="mega-col"><a href="${href}" class="mega-bp" aria-hidden="true" tabindex="-1"><span class="ghost">${code}</span></a><h4><a href="${href}">${name}</a><small data-count-mk="${mk}"></small></h4><ul>${list.map(([t,u,cs,en])=>`<li><a href="${u}">${t}<span data-count-ch="${cs}" data-count-en="${en}"></span></a></li>`).join('')}</ul></div>`).join('');
  return `<a class="skip" href="#main">Skip to content</a>
<div class="announce" role="region" aria-label="Announcements"><div class="track" data-announce>${Array(2).fill(`<span>Cyber Week is live · Massive discounts · Code: CBW</span><span>Nationwide delivery</span><span>We source what you can't find</span><span>Fitment help from your VIN</span>`).join('')}</div></div>
<header class="hdr"><div class="hdr-in frost">
  <a class="logo" href="index.html" aria-label="VagHaus Performance — home">${LOGO}</a>
  <nav class="nav" aria-label="Primary">${nav}</nav>
  <div class="hdr-tools">
    <button class="tool" data-open="search" aria-label="Search parts, part numbers or chassis codes">${I.search}</button>
    <button class="garage-pill" data-open="garage" aria-label="My Garage">${I.car}<span class="gtxt"><small data-garage-sub>My Garage</small><b data-garage-label>Add your car</b></span></button>
    <a class="tool hide-m" href="garage.html" aria-label="Account">${I.user}</a>
    <button class="tool" data-open="cart" aria-label="Cart">${I.cart}<span class="count" data-cart-count data-n="0">0</span></button>
    <button class="ignition hide-m" aria-label="Switch theme"><span>ENGINE<br>START<br>STOP</span></button>
    <button class="tool burger" data-open="mnav" aria-label="Menu">${I.menu}</button>
  </div></div>
  <div class="mega frost" id="mega" role="region" aria-label="Platforms">${mega}<a class="mega-feat" href="studio.html"><img src="assets/img/m4-hero34-sm.webp" alt="" loading="lazy" width="800" height="450"><div><div class="eyebrow" style="color:#fff">VH-07B · The Studio</div><p style="margin:.4em 0 0;font:800 1.3rem/1 var(--f-display);font-stretch:125%;text-transform:uppercase">See parts on your car in 3D</p></div></a></div>
</header>`;
}
function footer(){
  const col=(t,l)=>`<div><h5>${t}</h5><ul>${l.map(([h,x])=>`<li><a href="${h}">${x}</a></li>`).join('')}</ul></div>`;
  return `<footer class="foot" role="contentinfo">
 <div class="foot-mark" aria-hidden="true"><div class="ghost">VAGHAUS</div><svg viewBox="0 0 1440 300" preserveAspectRatio="none"><defs><linearGradient id="fdyno" x1="0" x2="1"><stop offset="0" stop-color="#2B4BFF"/><stop offset=".55" stop-color="#8A3FFC"/><stop offset="1" stop-color="#E0A63A"/></linearGradient></defs><path class="drawme" d="M0 280 C 200 270, 330 230, 470 160 S 760 40, 980 46 S 1290 90, 1440 150" fill="none" stroke="url(#fdyno)" stroke-width="2"/><path class="drawme" d="M0 290 C 240 286, 420 250, 600 200 S 900 120, 1100 118 S 1340 140, 1440 170" fill="none" stroke="#E1251B" stroke-width="1.2" stroke-dasharray="4 6" opacity=".7"/></svg></div>
 <div class="wrap">
  <div class="foot-tb">
   <div><a href="index.html" style="display:block;width:220px;color:var(--h)" aria-label="VagHaus Performance">${LOGO}</a><p style="margin:16px 0 18px;color:var(--h);font-weight:600">Built Different. Driven By Passion.</p>
    <form class="nl" id="nl-foot" novalidate><div class="field"><label for="nl-e">Newsletter — drops, restocks &amp; promo codes</label><div class="row" style="flex-wrap:nowrap"><input class="inp" id="nl-e" name="email" type="email" required placeholder="you@email.co.za" autocomplete="email"><button class="btn btn-red btn-sm">Join</button></div><span class="err" aria-live="polite"></span></div></form>
    <div class="social" style="margin-top:16px"><a href="https://www.instagram.com/vaghaus_sa/" target="_blank" rel="noopener" aria-label="Instagram @vaghaus_sa">${I.ig}</a><a href="https://www.tiktok.com/@vaghaus_sa" target="_blank" rel="noopener" aria-label="TikTok @vaghaus_sa">${I.tt}</a><a href="https://wa.me/27636912618" target="_blank" rel="noopener" aria-label="WhatsApp 063 691 2618" data-wa="footer">${I.wa}</a></div></div>
   ${col('Shop',[['shop.html','All parts'],['category.html?c=aero','Aero & body kits'],['category.html?c=intakes','Intakes'],['category.html?c=exhausts','Exhausts'],['ecu.html','ECU & packages'],['ethanol.html','Ethanol & flex-fuel'],['brands.html','Brands we stock']])}
   ${col('Platforms',[['volkswagen.html','Volkswagen'],['audi.html','Audi'],['bmw.html','BMW'],['mercedes.html','Mercedes-Benz'],['chassis.html?c=G80','BMW M3/M4 G80 · G82'],['chassis.html?c=8Y','Audi RS3 8Y']])}
   ${col('Build',[['studio.html','The Studio (3D)'],['plan.html','Plan a build'],['builds.html','Build gallery'],['inspiration.html','Build inspiration'],['source.html','Source it for me'],['compare.html','Compare parts']])}
   ${col('Help',[['contact.html','Contact'],['faq.html','FAQ'],['track.html','Track your order'],['policy.html?p=shipping','Shipping'],['policy.html?p=returns','Returns'],['garage.html','My Garage &amp; account']])}
   ${col('Company',[['story.html','Our story'],['brands.html','Brands'],['policy.html?p=terms','Terms'],['policy.html?p=privacy','Privacy (POPIA)']])}
  </div>
  <div class="foot-meta">
   <div><b>Trading hours</b>Mon–Fri 09:00–18:30<br>Sat &amp; Sun closed<br><span data-hours></span></div>
   <div><b>WhatsApp / phone</b><a href="https://wa.me/27636912618" data-wa="footer-meta">063 691 2618</a><br><a href="tel:+27636912618">+27 63 691 2618</a></div>
   <div><b>Email</b><a class="link-u" href="mailto:info@vaghausperformance.co.za">info@vaghausperformance.co.za</a></div>
   <div><b>We accept</b><div class="pay" style="margin-top:6px"><span>VISA</span><span>Mastercard</span></div><small>Secure Shopify checkout — all payment options shown at checkout</small></div>
  </div>
  <div class="legal"><span>© ${new Date().getFullYear()} VagHaus Performance. All rights reserved.</span><nav aria-label="Legal"><a href="policy.html?p=shipping">Shipping</a><a href="policy.html?p=returns">Returns</a><a href="policy.html?p=terms">Terms</a><a href="policy.html?p=privacy">Privacy</a></nav></div>
  <div class="madeby">Made with ❤️ by <a href="https://pixelcode.co.za" target="_blank" rel="noopener">Pixel Code</a></div>
 </div>
</footer>`;
}
function overlays(){
  return `<div class="scrim" id="scrim" data-close></div>
<div class="search" id="search" role="dialog" aria-modal="true" aria-label="Search" aria-hidden="true"><div class="box frost"><div class="q">${I.search}<label class="sr" for="sq">Search parts</label><input id="sq" type="search" placeholder="Part, P/N, chassis (G80, 8Y, W177) or ask a question" autocomplete="off"><button class="x" data-close aria-label="Close search">${I.close}</button></div><div class="sres" id="sres" aria-live="polite"></div></div></div>
<aside class="drawer frost" id="cart" role="dialog" aria-modal="true" aria-label="Cart" aria-hidden="true"><div class="dr-h"><h3>Cart</h3><button class="x" data-close aria-label="Close cart">${I.close}</button></div><div class="dr-b"></div><div class="dr-f"></div></aside>
<aside class="drawer frost" id="garage" role="dialog" aria-modal="true" aria-label="My Garage" aria-hidden="true"><div class="dr-h"><h3>My Garage</h3><button class="x" data-close aria-label="Close garage">${I.close}</button></div><div class="dr-b"></div></aside>
<aside class="drawer left frost mnav" id="mnav" role="dialog" aria-modal="true" aria-label="Menu" aria-hidden="true"><div class="dr-h"><span style="width:150px;color:var(--h)">${LOGO}</span><button class="x" data-close aria-label="Close menu">${I.close}</button></div><div class="dr-b">
 ${[['shop.html','Shop','VH-02'],['volkswagen.html','Volkswagen','VH-03'],['audi.html','Audi','VH-03'],['bmw.html','BMW','VH-03'],['mercedes.html','Mercedes-Benz','VH-03'],['builds.html','Build Gallery','VH-08'],['plan.html','Plan a Build','VH-07'],['studio.html','The Studio','VH-07B'],['inspiration.html','Inspiration','VH-10'],['story.html','Our Story','VH-14'],['contact.html','Contact','VH-19'],['garage.html','Account','VH-16']].map(([h,t,s])=>`<a href="${h}">${t}<span>${s}</span></a>`).join('')}
 <div class="row" style="margin-top:20px;justify-content:space-between"><span class="mono">Theme</span><button class="ignition" aria-label="Switch theme"><span>ENGINE<br>START<br>STOP</span></button></div></div></aside>
<div class="modal frost" id="quick" role="dialog" aria-modal="true" aria-label="Quick view" aria-hidden="true"><div class="dr-h"><h3>Quick view</h3><button class="x" data-close aria-label="Close">${I.close}</button></div><div class="qv-b" style="padding:22px"></div></div>
<section class="ai-panel frost" id="ai" role="dialog" aria-modal="true" aria-label="Ask VagHaus" aria-hidden="true">
 <div class="dr-h"><div class="row" style="gap:10px;flex-wrap:nowrap"><span class="gauge-btn" style="width:40px;height:40px">${I.gauge}</span><div><h3 style="font-size:1rem">Ask VagHaus</h3><span class="mono" style="color:var(--meta)" data-hours></span></div></div><button class="x" data-close aria-label="Close Ask VagHaus">${I.close}</button></div>
 <div class="ai-log" id="ai-log" aria-live="polite"></div>
 <div class="ai-chips"><button data-chip="find">Find parts for my car</button><button data-chip="plan">Plan a build</button><button data-chip="fit">Check fitment</button><button data-chip="ecu">ECU &amp; ethanol questions</button><button data-chip="track">Track my order</button><button data-chip="source">Source a part</button></div>
 <a class="ai-wa" href="https://wa.me/27636912618?text=${encodeURIComponent("Hi VagHaus Performance, I'd like to enquire about your products.")}" target="_blank" rel="noopener" data-wa="chat">${I.wa}<span><b>Chat to the team on WhatsApp</b><small class="mono">063 691 2618 · Mon–Fri 09:00–18:30</small></span><span aria-hidden="true">↗</span></a>
 <form class="ai-in" id="ai-form"><label class="sr" for="ai-q">Message Ask VagHaus</label><input id="ai-q" placeholder="e.g. 2022 Golf R, more sound, budget R60k" autocomplete="off"><button class="btn btn-red btn-ico" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16M14 6l6 6-6 6"/></svg></button></form>
</section>
<div class="ai-fab"><button class="ask-fab" data-ai aria-label="Open Ask VagHaus"><span class="gauge-btn" aria-hidden="true">${I.gauge}</span><b>Ask VagHaus</b></button></div>
<nav class="mbar frost" aria-label="Quick actions"><a href="shop.html">${I.shop}Shop</a><button data-open="garage">${I.car}Garage</button><button data-ai>${I.gauge.replace('viewBox="0 0 58 58"','viewBox="0 0 58 58" width="22" height="22"')}Ask VagHaus</button><button data-open="cart">${I.cart}Cart<span class="count" data-cart-count data-n="0">0</span></button></nav>
<div class="cur" aria-hidden="true"><div class="cur-x"></div><div class="cur-xy"></div><div class="cur-ring">VIEW</div></div>
<div class="sweep" id="sweep" aria-hidden="true"></div>
<div class="revline" aria-hidden="true"><i></i><i></i></div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="vh-blueprint" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/><feComponentTransfer><feFuncR type="linear" slope="2.6"/><feFuncG type="linear" slope="2.6"/><feFuncB type="linear" slope="2.6"/></feComponentTransfer></filter><filter id="vh-blueprint-l" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true"/><feComponentTransfer><feFuncR type="linear" slope="-2.6" intercept="1"/><feFuncG type="linear" slope="-2.6" intercept="1"/><feFuncB type="linear" slope="-2.6" intercept="1"/></feComponentTransfer></filter></svg>`;
}
function loader(){return `<div class="loader" aria-hidden="true"><div><svg class="tach" viewBox="0 0 200 200"><circle cx="100" cy="100" r="86" fill="none" stroke="var(--line-2)" stroke-width="1"/><path d="M39 161A86 86 0 1 1 161 161" fill="none" stroke="var(--meta)" stroke-width="1" stroke-dasharray="1 9.3"/><path d="M152 46A86 86 0 0 1 161 161" fill="none" stroke="#E1251B" stroke-width="4"/>${[0,1,2,3,4,5,6,7,8].map(i=>{const a=(-225+i*33.75)*Math.PI/180;return `<text x="${100+66*Math.cos(a)}" y="${104+66*Math.sin(a)}" text-anchor="middle" font-family="JetBrains Mono" font-size="10" fill="${i>6?'#E1251B':'var(--meta)'}">${i}</text>`}).join('')}<g class="ld-needle" style="transform-origin:100px 100px;transform:rotate(-135deg)"><path d="M100 100 100 26" stroke="#E1251B" stroke-width="2.5" stroke-linecap="round"/></g><circle cx="100" cy="100" r="6" fill="var(--h)"/><g transform="translate(55 128) scale(.3)" style="color:var(--h)">${LOGO}</g></svg><div class="lbl">IGNITION · <span class="ld-pct">0%</span></div></div></div>`}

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
<link rel="stylesheet" href="assets/css/site.css?v=${V}"><link rel="stylesheet" href="assets/css/pages.css?v=${V}">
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
<div class="tblock" aria-hidden="true"><div class="tb-brand"><span>VAGHAUS PERFORMANCE</span><span class="tb-pct">000%</span></div><div>Sheet<b>${sheet}</b></div><div>Title<b>${name}</b></div><div>Rev<b>A</b></div><div>Scale<b>1:1</b></div><div class="tb-prog"><i></i></div></div>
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
