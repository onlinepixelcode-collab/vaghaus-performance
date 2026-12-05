/* VH-07B · THE STUDIO — 3D configurator on a showroom turntable (three.js r170 via car3d.mjs) */
import * as M from './car3d.mjs?v=hdr1';
const {THREE}=M; const VH=window.VH; const {$,$$,P,BYH,LS}=VH;
const S=$('#studio'); const canvas=$('#vst-canvas'); const panel=$('#vst-panel'); const stage=$('.vst-stage',S);
const e=VH.esc;

/* ---------- cars (every model in car3d CARS) ---------- */
const chIn=list=>p=>p.ch.some(c=>list.includes(c));
const CARS=[
  {id:'g82',  n:'BMW M4 Competition',  img:'assets/img/m4-hero34-sm.webp',  caps:{wheel:1,caliper:1,carbon:1,roof:1,drop:1,tips:1,mirror:1}, fit:chIn(['G80','G81','G82','G83']), garage:{make:'BMW',model:'M4',ch:'G82',en:'S58',year:'2021+'}},
  {id:'g87',  n:'BMW M2',              img:'assets/img/m2-hero34-sm.webp',  caps:{}, pinY:.88, fit:chIn(['G87']), garage:{make:'BMW',model:'M2',ch:'G87',en:'S58',year:'2023+'}}
].filter(c=>M.CARS[c.id]).map(c=>{const s=M.CARS[c.id];return Object.assign(c,{ch:s.ch,en:s.en,dims:s.dims,c:`${s.ch} · ${s.en}`})});
const carOf=id=>CARS.find(c=>c.id===id)||CARS[0];

/* ---------- paint palette: generic names, no OEM paint trademarks. [name,hex,type,popular,hint] ---------- */
const PAINT=[
  ['VagHaus Red','#E1251B','solid',1,'The house colour'],['Pure White','#f1f1ee','solid',1],['Jet Black','#0b0b0c','solid',1],['Track Grey','#8a8e8d','solid',1,'Flat, Nardo-style grey'],
  ['Stone Grey','#b8b5aa','solid'],['Signal Red','#c4161c','solid',1],['Racing Yellow','#f2c014','solid'],['Blaze Orange','#e8561a','solid'],['Bright Blue','#1f5fd6','solid'],
  ['Royal Blue','#1b3fa8','solid'],['Sky Blue','#86b9e0','solid'],['Racing Green','#13402e','solid'],['Lime Green','#7bc043','solid'],['Mint','#9fd3c0','solid'],['Sand Beige','#c8b48f','solid'],['Olive Drab','#4f5a3a','solid'],
  ['Silver','#c3c6ca','metallic',1],['Graphite','#2c2f33','metallic',1],['Gunmetal','#474b50','metallic'],['Slate Grey','#5d6268','metallic',1],['Titanium','#8e9093','metallic'],['Deep Black','#121316','metallic',1],
  ['Midnight Blue','#14244d','metallic',1],['Ocean Blue','#1f50a3','metallic'],['Electric Blue','#2563eb','metallic'],['Dark Red','#7a0d12','metallic'],['Burgundy','#5a0f1c','metallic'],['British Racing Green','#1d3b2f','metallic'],
  ['Emerald','#0f5a3e','metallic'],['Bronze','#7a5a3a','metallic'],['Champagne','#b6a37f','metallic'],['Copper','#9a4b24','metallic'],['Gold','#b8902f','metallic'],['Night Purple','#2d1b4e','metallic'],
  ['Pearl White','#ece9e2','pearl',1],['Black Pearl','#131417','pearl'],['Ruby Pearl','#9c0d16','pearl'],['Sapphire Pearl','#2a5fb8','pearl'],['Forest Pearl','#2f6b4f','pearl'],['Deep Violet','#4a2a6a','pearl'],['Teal Pearl','#2c6f74','pearl'],['Sunset Pearl','#d4561c','pearl'],
  ['Teal Shift','#1f5f7a','shift'],['Violet Shift','#6b2d8f','shift'],['Copper Shift','#8a4a2a','shift'],['Emerald Shift','#0f6b5a','shift'],['Gold Shift','#a07a22','shift']
];
const GROUPS=[['pop','Popular'],['all','All'],['solid','Solid'],['metallic','Metallic'],['pearl','Pearl'],['shift','Colour-shift']];
const TYPE_N={solid:'Solid',metallic:'Metallic',pearl:'Pearl',shift:'Colour-shift'};
const FINISH=[['gloss','Gloss','Deep clear coat, crisp reflections'],['satin','Satin','Soft sheen, blurred highlights'],['matte','Matte','Flat, no clear coat, no shine']];
const WHEELS=[['Gloss black','#141517',.55,.22],['Satin black','#1e1f22',.4,.55],['Gunmetal','#3a3d42',.8,.32],['Hyper silver','#9da1a6',.95,.24],['Silver','#b5b8bd',.9,.3],['Bronze','#7a5a32',.85,.32],['Gold','#a8842e',.92,.28],['Satin white','#dfe0e1',.2,.5],['VagHaus red','#b81d15',.35,.3]];
const CALIPERS=[['Red','#E1251B'],['Yellow','#eab308'],['Orange','#ea580c'],['Blue','#2B4BFF'],['Green','#16a34a'],['Black','#1b1c1f'],['Silver','#a7aaaf'],['Gold','#b8902f'],['White','#e9e9e6']];
const TINT=[['clear','Factory',.5],['50','50%',.66],['35','35%',.78],['20','20%',.88],['5','Limo 5%',.96]];
const TIPS=[['polished','Polished','#c9cbcf',1,.15],['black','Black','#111214',.4,.35],['titanium','Burnt titanium','#5a4a7a',1,.2],['carbon','Carbon black','#1a1b1e',.2,.3]];
const MIRROR=[['body','Body colour'],['black','Gloss black'],['carbon','Carbon']];
const LIGHTS=[['show','Showroom'],['sunset','Golden hour'],['night','Night']];
const BGS=[['auto','Follow site theme'],['dark','Dark garage'],['light','White studio']];
const SPEEDS=[['slow','Slow',.12],['normal','Normal',.26],['fast','Fast',.5]];
const NOTE_TAGS=['Daily driver','Track days','Show car','Wrap instead of paint','Ceramic coat / PPF','Book fitment','Need a VIN check','Budget to discuss'];

/* ---------- parts (live catalogue only) ---------- */
const UNIV=P.filter(p=>p.uni);
const SYS=[['aero','Aero & carbon',['aero','carbon','lighting']],['power','Power & sound',['intakes','ecu','packages','turbo','exhausts','ethanol']],['chassis','Wheels, brakes & suspension',['wheels','tyres','suspension','brakes']],['cabin','Cabin & extras',['interior','accessories']]];
function partsFor(car){ const fit=P.filter(car.fit); return fit.length?fit:UNIV; }

/* ---------- state ---------- */
const def={car:'g82',paint:'#E1251B',ptype:'solid',pname:'VagHaus Red',finish:'gloss',roof:true,cf:'gloss',wheel:'#141517',caliper:'#E1251B',tint:'35',tips:'polished',mirror:'body',wing:true,drop:0,light:'show',bg:'auto',speed:'normal',parts:[],notes:'',tags:[]};
const fresh=()=>Object.assign({},def,{parts:[],tags:[]});
let st=fresh();
function load(o){ if(!o||typeof o!=='object') return; for(const k in def) if(o[k]!==undefined) st[k]=o[k];
  st.parts=(Array.isArray(o.parts)?o.parts:[]).filter(h=>BYH[h]); st.tags=Array.isArray(o.tags)?o.tags.filter(t=>NOTE_TAGS.includes(t)):[]; st.notes=String(st.notes||'').slice(0,1200);
  if(!CARS.some(c=>c.id===st.car)) st.car=def.car; if(!/^#[0-9a-f]{6}$/i.test(st.paint)) st.paint=def.paint; }
const fromHash=location.hash.length>4?VH.readCode(location.hash):null;
load(fromHash||LS.get('studioDraft',null));
const qCar=VH.q('car'); if(qCar&&CARS.some(c=>c.id===qCar)&&!fromHash) st.car=qCar;

let ctl=null, step=1, grp='pop', psys='all', pq='', loadTok=0, saved=null;
let R, scene, cam, controls, envD, envL, world, plinth, lights={}, bgTex={}, bodyParts=[], mirrorMeshes=[];
let spinning=!VH.RM, spinTo=null;

/* ---------- panel ---------- */
const STEPS=['Car','Paint','Wheels','Details','Parts','Notes','Summary','Quote'];
const QS=7; // quote step
const caps=()=>carOf(st.car).caps;
const radio=on=>`role="radio" aria-checked="${on}"`;
const swatchList=(list,key,cur)=>`<div class="vst-sw" role="radiogroup">${list.map(r=>`<button type="button" class="vst-swb" ${radio(cur===r[1])} data-set="${key}" data-v="${r[1]}" title="${r[0]}"><i style="--c:${r[1]}"></i><span>${r[0]}</span></button>`).join('')}</div>`;
const seg=(list,key,cur,label)=>`<div class="vst-seg" role="radiogroup" aria-label="${label}">${list.map(([v,n])=>`<button type="button" ${radio(String(cur)===String(v))} data-set="${key}" data-v="${v}">${n}</button>`).join('')}</div>`;
const H=(t,extra='')=>`<h3 class="vst-h"><span>${t}</span>${extra}</h3>`;
const fitCount=c=>P.filter(c.fit).length;

function plist(list){ if(!list.length) return `<div class="notice">Nothing matches that search. <a class="red link-u" href="source.html">Ask us to source it →</a></div>`;
  return `<ul class="vst-pl">${list.map(p=>`<li><label class="vst-pi"><input type="checkbox" data-part="${p.h}"${st.parts.includes(p.h)?' checked':''}><img src="${VH.img(p.img[0],120)}" alt="" width="56" height="56" loading="lazy"><span><b>${e(p.t)}</b><em class="mono">${VH.money(p.p)}${p.pmax>p.p?' +':''} · ${e(p.b)}</em></span></label><a class="vst-pd" href="product.html?h=${p.h}" target="_blank" rel="noopener" aria-label="Open ${e(p.t)} in a new tab">↗</a></li>`).join('')}</ul>`}

function body(){
  const c=caps(), car=carOf(st.car);
  switch(step){
   case 0: return `<p class="vst-lead">Pick a car. Every model sits on the turntable in full 3D.</p>
     <div class="vst-cars">${CARS.map(k=>{const n=fitCount(k);return `<button type="button" class="vst-car" data-car="${k.id}" aria-pressed="${st.car===k.id}"><span class="vst-car-ph"><img src="${k.img}" alt="" width="960" height="540" loading="lazy"></span><b>${e(k.n)}</b><em class="mono">${e(k.c)}</em><i class="mono">${n?n+' parts listed':'Paint, finish & look'}</i></button>`}).join('')}</div>
     <p class="mono vst-hon">Models are generic 3D renders of each car type, not a specific customer car.</p>`;
   case 1:{ const inG=r=>grp==='all'||(grp==='pop'?r[3]:r[2]===grp); const list=PAINT.filter(inG); const cur=PAINT.find(r=>r[1].toLowerCase()===st.paint.toLowerCase());
     return `<div class="vst-chips" role="group" aria-label="Colour groups">${GROUPS.map(([g,n])=>`<button type="button" aria-pressed="${grp===g}" data-grp="${g}">${n} <span>${PAINT.filter(r=>g==='all'||(g==='pop'?r[3]:r[2]===g)).length}</span></button>`).join('')}</div>
     <div class="vst-pnt" role="radiogroup" aria-label="Paint colour">${list.map(r=>`<button type="button" class="vst-pb" ${radio(st.paint.toLowerCase()===r[1].toLowerCase())} data-paint="${r[1]}" data-pt="${r[2]}" data-pn="${r[0]}" title="${r[0]}${r[4]?' · '+r[4]:''}"><i class="t-${r[2]}" style="--c:${r[1]}"></i><span>${r[0]}</span></button>`).join('')}</div>
     <label class="vst-cust"><input type="color" value="${st.paint}" data-custom aria-label="Custom paint colour"><span><b>Custom colour</b><em class="mono">${cur?'Pick any colour or wrap code':e(st.pname)+' · '+st.paint.toUpperCase()}</em></span></label>
     ${H('Finish','<em class="mono">Watch the reflections change</em>')}<div class="vst-fin" role="radiogroup" aria-label="Paint finish">${FINISH.map(([v,n,d])=>`<button type="button" ${radio(st.finish===v)} data-set="finish" data-v="${v}"><i class="fin-${v}" style="--c:${st.paint}"></i><b>${n}</b><small>${d}</small></button>`).join('')}</div>
     <p class="mono vst-hon">Colours are a visual guide and differ between screens. Final paint or wrap is matched on a physical sample.</p>`;}
   case 2: return c.wheel?`${H('Wheel finish')}${swatchList(WHEELS,'wheel',st.wheel)}${H('Brake calipers')}${swatchList(CALIPERS,'caliper',st.caliper)}<p class="mono vst-hon">Colour preview on the stock wheel design. Wheels and big brake kits are sourced to order.</p><a class="btn btn-sm" href="source.html?q=${encodeURIComponent('Wheels for '+car.n)}">Source wheels for this car →</a>`
     :`<div class="notice">Wheels and calipers are one piece on the ${e(car.n)} model, so their colour can't be changed here yet. Paint, finish, tint, studio and parts all work.</div><a class="btn btn-sm" style="margin-top:14px" href="source.html?q=${encodeURIComponent('Wheels for '+car.n)}">Source wheels for this car →</a>`;
   case 3: return `${H('Window tint')}${seg(TINT.map(t=>[t[0],t[1]]),'tint',st.tint,'Window tint')}
     ${c.mirror?H('Mirror caps')+seg(MIRROR,'mirror',st.mirror,'Mirror caps'):''}
     ${c.carbon?H('Carbon finish')+seg([['gloss','Gloss'],['matte','Matte'],['forged','Forged']],'cf',st.cf,'Carbon finish'):''}
     ${c.roof?H('Roof')+seg([[true,'Carbon'],[false,'Body colour']],'roof',st.roof,'Roof'):''}
     ${c.wing?H('Rear wing')+seg([[true,'Fixed wing'],[false,'Wingless']],'wing',st.wing,'Rear wing'):''}
     ${c.tips?H('Exhaust tips')+seg(TIPS.map(t=>[t[0],t[1]]),'tips',st.tips,'Exhaust tips'):''}
     ${c.drop?H('Ride height',`<em class="mono" id="vst-dropv">−${st.drop} mm</em>`)+`<input type="range" min="0" max="40" step="5" value="${st.drop}" data-drop aria-label="Visual drop in millimetres" class="vst-range"><p class="mono vst-hon">Visual drop only. Real ride height depends on the kit and an alignment.</p>`:''}
     <div class="vst-div"></div>
     ${H('Studio lighting')}${seg(LIGHTS,'light',st.light,'Studio lighting')}
     ${H('Backdrop')}${seg(BGS,'bg',st.bg,'Backdrop')}
     ${H('Turntable speed')}${seg(SPEEDS.map(s=>[s[0],s[1]]),'speed',st.speed,'Turntable speed')}
     <p class="mono vst-hon">Tint shows visible light transmission. Check the legal limit before you fit.</p>`;
   case 4:{ const all=partsFor(car), fitted=all!==UNIV;
     let list=all.filter(p=>psys==='all'||p.c.some(x=>(SYS.find(s=>s[0]===psys)||[0,0,[]])[2].includes(x)));
     if(pq){const q=pq.toLowerCase().split(/\s+/).filter(Boolean);list=list.filter(p=>q.every(w=>(p.t+' '+p.b+' '+p.c.join(' ')+' '+(p.pn||'')).toLowerCase().includes(w)))}
     return `<p class="vst-lead">${fitted?`<b>${all.length}</b> catalogue parts listed for the ${e(car.n)}.`:`No parts are listed for the ${e(car.n)} yet. These universal parts fit, or <a class="red link-u" href="source.html?q=${encodeURIComponent('Parts for '+car.n)}">ask us to source</a>.`}</p>
     <label class="vst-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input type="search" placeholder="Search parts, brands, part numbers" value="${e(pq)}" data-pq aria-label="Search parts"></label>
     <div class="vst-chips" role="group" aria-label="Part systems">${[['all','All'],...SYS.map(s=>[s[0],s[1]])].map(([k,n])=>`<button type="button" aria-pressed="${psys===k}" data-sys="${k}">${n}</button>`).join('')}</div>
     ${plist(list)}<p class="mono vst-hon">Prices from the live catalogue. + means higher-priced options exist. Fitting not included.</p>`;}
   case 5: return `<p class="vst-lead">Anything we should know? Notes are saved with the build and printed on the build sheet.</p>
     <div class="vst-chips" role="group" aria-label="Quick notes">${NOTE_TAGS.map(t=>`<button type="button" aria-pressed="${st.tags.includes(t)}" data-tag="${t}">${t}</button>`).join('')}</div>
     <label class="sr" for="vst-notes">Build notes</label><textarea class="vst-notes" id="vst-notes" data-notes rows="8" maxlength="1200" placeholder="Budget, timeline, how you use the car, wrap colour codes, parts you already have…">${e(st.notes)}</textarea>
     <p class="mono vst-hon"><span data-ncount>${st.notes.length}</span> / 1200 · saved with the build</p>`;
   case 6: return summary();
   case 7: return quote();
  }
}
const items=()=>st.parts.map(h=>BYH[h]).filter(Boolean);
const total=()=>items().reduce((a,p)=>a+p.p,0);
const nm=(list,v)=>(list.find(x=>String(x[0])===String(v)||x[1]===v)||['Custom','Custom']);
function specRows(){ const car=carOf(st.car), c=car.caps, f=nm(FINISH,st.finish)[1];
  const rows=[['Car',`${car.n}`],['Chassis · engine',car.c],['Paint',`${st.pname} · ${TYPE_N[st.ptype]||'Custom'} · ${f}`,st.paint],['Window tint',nm(TINT,st.tint)[1]]];
  if(c.wheel) rows.push(['Wheels',nm(WHEELS,st.wheel)[0],st.wheel],['Calipers',nm(CALIPERS,st.caliper)[0],st.caliper]);
  if(c.mirror) rows.push(['Mirror caps',nm(MIRROR,st.mirror)[1]]);
  if(c.carbon) rows.push(['Carbon',st.cf[0].toUpperCase()+st.cf.slice(1)+(c.roof?(st.roof?' · carbon roof':' · body-colour roof'):'')]);
  if(c.wing) rows.push(['Rear wing',st.wing?'Fixed wing':'Wingless']);
  if(c.tips) rows.push(['Exhaust tips',nm(TIPS,st.tips)[1]]);
  if(c.drop) rows.push(['Visual drop',st.drop+' mm']);
  return rows; }
function summary(){
  const it=items(), list=LS.get('studioBuilds',[]);
  return `<div class="vst-sum"><dl class="vst-kv">${specRows().map(([k,v,col])=>`<div><dt>${k}</dt><dd>${col?`<i style="background:${col}"></i>`:''}${e(v)}</dd></div>`).join('')}</dl>
   ${it.length?`<ul class="vst-sl">${it.map(p=>`<li><a href="product.html?h=${p.h}" target="_blank" rel="noopener">${e(p.t)}</a><b class="mono">${VH.money(p.p)}${p.pmax>p.p?'+':''}</b><button type="button" class="x" data-part-rm="${p.h}" aria-label="Remove ${e(p.t)}">✕</button></li>`).join('')}</ul><div class="vst-stot"><span class="mono">Parts total</span><b>${VH.money(total())}</b></div>`:`<div class="notice">No parts picked yet. <button type="button" class="red link-u" data-vst-goto="4">Add parts →</button></div>`}
   ${st.notes||st.tags.length?`<div class="vst-nsum"><span class="mono">Notes</span><p>${e([st.tags.join(' · '),st.notes].filter(Boolean).join(' — '))}</p></div>`:''}
   <div class="vst-acts"><button type="button" class="btn btn-red" data-vst-goto="${QS}">Get a quote by email</button>${it.length?'<button type="button" class="btn vst-wide" data-vst="cart">Add all parts to cart</button>':''}
    <button type="button" class="btn" data-vst="garage">Save build to garage</button><button type="button" class="btn" data-vst="pdf">Save as PDF</button>
    <a class="btn btn-tq" target="_blank" rel="noopener" data-wa="studio" href="${VH.waLink(waText())}">Get a quote on WhatsApp</a>
    <button type="button" class="btn" data-vst="copy">Copy build link</button><button type="button" class="btn" data-vst="reset">Start again</button></div>
   ${saved?`<p class="vst-ok mono" role="status">Saved · ${e(saved)} · <a class="red link-u" href="garage.html">View in My Garage →</a></p>`:''}
   ${list.length?`${H('Your saved builds',`<a class="mono red" href="garage.html">My Garage →</a>`)}<ul class="vst-saved">${list.slice(0,6).map((b,i)=>`<li>${b.img?`<img src="${b.img}" alt="" width="96" height="54">`:'<span class="vst-noimg"></span>'}<span><b>${e(b.name)}</b><em class="mono">${b.n} parts · ${VH.money(b.total)} · ${new Date(b.date).toLocaleDateString('en-ZA')}</em></span><button type="button" class="btn btn-sm" data-sb-open="${i}">Open</button><button type="button" class="x" data-sb-del="${i}" aria-label="Delete ${e(b.name)}">✕</button></li>`).join('')}</ul>`:''}
  </div>`;
}
function waText(){const it=items();return `Hi VagHaus, please quote my Studio build:\n${specRows().map(r=>r[0]+': '+r[1]).join('\n')}\n${it.length?'\nParts ('+it.length+', '+VH.money(total())+'):\n'+it.map(p=>'• '+p.t+' — '+VH.money(p.p)).join('\n'):''}${st.notes||st.tags.length?'\n\nNotes: '+[st.tags.join(', '),st.notes].filter(Boolean).join(' — '):''}\n\n${link()}`}
function stateOut(){const o={};for(const k in def)o[k]=st[k];return o}
function link(){return location.origin+location.pathname+'#'+VH.buildCode(stateOut())}

/* ---------- quote request: customer details → VH.sendForm (emails the team + confirmation to the customer when live) ---------- */
let sheetRef=null; const getRef=()=>sheetRef||(sheetRef='VH-'+Date.now().toString(36).toUpperCase().slice(-6)); // shared with the PDF build sheet
let qd={preferred_contact:'WhatsApp'}, quoteSent=null, qBusy=false; // kept in memory only
const Q_CONTACT=['WhatsApp','Call','Email'], Q_TIME=['ASAP','1–3 months','Just pricing'];
const PROVINCES=['Gauteng','Western Cape','KwaZulu-Natal','Eastern Cape','Free State','Limpopo','Mpumalanga','North West','Northern Cape'];
const qDone=()=>!!quoteSent&&quoteSent.code===VH.buildCode(stateOut());
const qNotes=()=>qd.notes!==undefined?qd.notes:st.notes;
const saPhone=v=>{let d=String(v).replace(/\D/g,''); if(d.startsWith('27')) d='0'+d.slice(2); else if(d.length===9&&d[0]!=='0') d='0'+d; return /^0\d{9}$/.test(d)};
const QV={
  name:v=>v.trim().length>=2||'Enter your full name',
  email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())||'Enter a valid email, e.g. name@example.com',
  phone:v=>saPhone(v)||'Enter a South African number with at least 9 digits, e.g. 082 123 4567',
  preferred_contact:v=>!!v||'Choose how we should contact you',
  location:v=>v.trim().length>=2||'Enter your province or city',
  timeline:v=>!!v||'Choose a timeline',
  consent:v=>v===true||'Tick this so VagHaus can contact you about the quote'
};
function quote(){
  if(qDone()) return quoteOk();
  const car=carOf(st.car), it=items(), v=k=>e(qd[k]||'');
  const req='aria-required="true"';
  const fld=(k,label,inp)=>`<div class="field vst-qfl"><label for="q-${k}">${label}</label>${inp}<span class="err" id="q-${k}-err" aria-live="polite"></span></div>`;
  const rad=(k,label,list)=>`<fieldset class="vst-qfl"><legend id="q-${k}-lg">${label}</legend><div class="vst-qseg" role="radiogroup" id="q-${k}" aria-labelledby="q-${k}-lg" aria-describedby="q-${k}-err" ${req}>${list.map(o=>`<label><input type="radio" name="${k}" value="${o}"${qd[k]===o?' checked':''}><span>${o}</span></label>`).join('')}</div><span class="err" id="q-${k}-err" aria-live="polite"></span></fieldset>`;
  return `${quoteSent?`<div class="notice vst-qchg">You changed the build after request ${e(quoteSent.ref)}. Check your details and send the updated build.</div>`:''}
   <div class="vst-qrec"><img src="${car.img}" alt="" width="96" height="54"><span><b>${e(car.n)}</b><em class="mono">${e(st.pname)} ${e(nm(FINISH,st.finish)[1].toLowerCase())} · <span>${it.length} part${it.length===1?'':'s'}</span> · <span>${VH.money(total())}</span></em></span><button type="button" class="red link-u mono" data-vst-goto="6" aria-label="Review the build summary">Review</button></div>
   <p class="vst-lead">Send this build to the VagHaus team for a quote. You'll get a confirmation email with the same details.</p>
   <form class="vst-qf" id="vst-qf" novalidate aria-label="Quote request">
    ${fld('name','Full name',`<input class="inp" id="q-name" name="name" type="text" autocomplete="name" ${req} aria-describedby="q-name-err" value="${v('name')}">`)}
    ${fld('email','Email',`<input class="inp" id="q-email" name="email" type="email" autocomplete="email" inputmode="email" spellcheck="false" ${req} aria-describedby="q-email-err" value="${v('email')}">`)}
    ${fld('phone','Phone',`<input class="inp" id="q-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="082 123 4567" ${req} aria-describedby="q-phone-err" value="${v('phone')}">`)}
    ${rad('preferred_contact','Preferred contact',Q_CONTACT)}
    ${fld('location','Province or city',`<input class="inp" id="q-location" name="location" type="text" autocomplete="address-level1" list="q-provinces" ${req} aria-describedby="q-location-err" value="${v('location')}"><datalist id="q-provinces">${PROVINCES.map(p=>`<option value="${p}">`).join('')}</datalist>`)}
    ${rad('timeline','Timeline',Q_TIME)}
    ${fld('budget','Budget <span class="vst-qopt">(optional)</span>',`<input class="inp" id="q-budget" name="budget" type="text" inputmode="text" placeholder="e.g. R60 000" maxlength="60" aria-describedby="q-budget-err" value="${v('budget')}">`)}
    ${fld('notes','Notes for the team',`<textarea class="inp vst-qnotes" id="q-notes" name="notes" rows="4" maxlength="1200" aria-describedby="q-notes-err" placeholder="How you use the car, timing, parts you already have…">${e(qNotes())}</textarea>`)}
    ${st.tags.length?`<p class="mono vst-hon vst-qtags">Tags sent with the request: ${e(st.tags.join(' · '))} · <button type="button" class="red link-u" data-vst-goto="5">Edit</button></p>`:''}
    <div class="vst-qfl"><label class="check vst-qc"><input type="checkbox" id="q-consent" name="consent" value="yes" ${req} aria-describedby="q-consent-err"${qd.consent?' checked':''}><span>VagHaus may contact me about this quote</span></label><span class="err" id="q-consent-err" aria-live="polite"></span></div>
    <p class="mono vst-hon">All fields are required unless marked optional. The build link, paint, options and parts list are sent with your details.</p>
   </form>`;
}
function quoteOk(){
  const q=quoteSent, first=e((q.name||'').trim().split(/\s+/)[0]||''), carN=e(carOf(st.car).n);
  const how={WhatsApp:'WhatsApp you',Call:'call you',Email:'email you'}[q.contact]||'contact you', h=VH.hours();
  const msg=q.ok?`Thanks ${first}. The team has your ${carN} build, and a confirmation is on its way to <b>${e(q.email)}</b>.`
    :q.err?`We couldn't send the email just now. Your request is saved on this device. Send it on WhatsApp so the team gets it straight away.`
    :`Thanks ${first}. We've logged your ${carN} build request. To reach the team instantly, send it on WhatsApp.`;
  return `<div class="vst-qok" role="status" tabindex="-1" aria-labelledby="vst-qok-t">
   <div class="vst-qok-hd"><span class="vst-qok-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span><div><span class="mono">Quote request · ${e(q.ref)}</span><h3 id="vst-qok-t">${q.ok?'Sent to the team':q.err?'Not sent yet':'Request logged'}</h3></div></div>
   <p class="vst-qok-msg">${msg}</p>
   <dl class="vst-qok-ref"><div><dt>Reference</dt><dd>${e(q.ref)}</dd></div><div><dt>Parts total</dt><dd>${VH.money(q.total)}</dd></div><div><dt>Contact by</dt><dd>${e(q.contact)}</dd></div></dl>
   ${H('What happens next')}
   <ol class="vst-qnext"><li><b>01</b><span>We check fitment against your VIN and confirm stock and lead times.</span></li><li><b>02</b><span>We ${how} with your quote, usually within one business day.</span></li><li><b>03</b><span>Order online and book fitting with a qualified workshop.</span></li></ol>
   <p class="mono vst-hon">${h.open?'Team online now':'Team replies '+e(h.next)} · Mon–Fri 09:00–18:30</p>
   <div class="vst-acts"><button type="button" class="btn btn-red" data-vst="pdf">Download PDF build sheet</button>
    <a class="btn btn-tq" target="_blank" rel="noopener" data-wa="studio-quote" href="${VH.waLink(`Hi VagHaus, I've sent a Studio quote request (${q.ref}).\n\n`+q.summary)}">WhatsApp the team</a>
    <button type="button" class="btn" data-q-back>Back to the build</button><button type="button" class="btn" data-q-edit>Edit my details</button></div>
  </div>`;
}
function qBack(){ goStep(6); if(isMob()) openPanel(false); }
function quoteData(ref){
  const car=carOf(st.car), it=items(), rows=specRows(), f=nm(FINISH,st.finish)[1], plus=it.some(p=>p.pmax>p.p);
  const pl=it.map((p,i)=>`${String(i+1).padStart(2,'0')}. ${p.t} — ${p.b}${p.pn?' · '+p.pn:''} — ${VH.money(p.p)}${p.pmax>p.p?'+':''}`);
  const tot=VH.money(total())+(plus?' (+ means higher-priced options exist)':'');
  const d={reference:ref,name:qd.name.trim(),email:qd.email.trim(),phone:qd.phone.trim(),preferred_contact:qd.preferred_contact,location:qd.location.trim(),timeline:qd.timeline,budget:(qd.budget||'').trim()||'Not given',consent:'Yes, VagHaus may contact me about this quote',
    car:car.n,chassis_engine:car.c,paint:`${st.pname} · ${TYPE_N[st.ptype]||'Custom'}`,finish:f,paint_hex:st.paint.toUpperCase()};
  rows.slice(3).forEach(([k,v])=>{ d[k.toLowerCase().replace(/[^a-z]+/g,'_')]=v; });
  Object.assign(d,{parts_count:String(it.length),parts:pl.join('\n')||'No parts picked',parts_total:tot,build_link:link(),tags:st.tags.join(', ')||'None',notes:qNotes().trim()||'None'});
  const summary=[`VagHaus Studio quote request · ${ref}`,'',
    `Name: ${d.name}`,`Email: ${d.email}`,`Phone: ${d.phone}`,`Preferred contact: ${d.preferred_contact}`,`Province / city: ${d.location}`,`Timeline: ${d.timeline}`,`Budget: ${d.budget}`,'',
    'BUILD',...rows.map(([k,v,c])=>`${k}: ${v}${k==='Paint'?' ('+st.paint.toUpperCase()+')':''}`),'',
    `PARTS (${it.length})`,...(pl.length?pl:['No parts picked']),`Parts total: ${tot}`,'Fitting not included.','',
    'NOTES',`Tags: ${d.tags}`,`Notes: ${d.notes}`,'',`Build link: ${d.build_link}`].join('\n');
  return {data:d,summary};
}
function qTarget(f,k){ return k==='preferred_contact'||k==='timeline'?$('#q-'+k,f):f.elements[k]; }
function qVal(f,k){ const el=f.elements[k]; return k==='consent'?el.checked:(el.value||''); }
function qCheck(f,k){ const r=QV[k]?QV[k](qVal(f,k)):true, bad=r!==true, t=qTarget(f,k), er=$('#q-'+k+'-err',f);
  t.setAttribute('aria-invalid',bad); if(er) er.textContent=bad?r:''; return !bad; }
function qRead(f){ for(const k of ['name','email','phone','location','budget','notes']) qd[k]=f.elements[k].value; qd.consent=f.elements.consent.checked;
  for(const k of ['preferred_contact','timeline']) qd[k]=f.elements[k].value||''; }
S.addEventListener('submit',async ev=>{
  const f=ev.target; if(f.id!=='vst-qf') return; ev.preventDefault(); if(qBusy) return;
  qRead(f); let first=null;
  for(const k in QV) if(!qCheck(f,k)&&!first) first=k;
  if(first){ const t=qTarget(f,first); (t.matches('[role="radiogroup"]')?$('input',t):t).focus(); return; }
  qBusy=true; const nx=$('.vst-next',S); nx.disabled=true; nx.textContent='Sending…';
  const ref=getRef(), {data,summary}=quoteData(ref);
  let res; try{ res=await VH.sendForm('studio-quote',data,{summary,subject:data.car}); }catch(err){ res={ok:false,error:String(err)}; }
  qBusy=false; res=res||{};
  quoteSent={ref,ok:!!res.ok,err:!res.ok&&!res.demo,name:data.name,email:data.email,contact:data.preferred_contact,total:total(),summary,code:VH.buildCode(stateOut())};
  VH.track('studio_quote',{car:st.car,sent:!!res.ok});
  renderPanel(); $('.vst-body',S).scrollTop=0; $('.vst-qok',S)?.focus({preventScroll:true});
});
S.addEventListener('input',ev=>{ const t=ev.target, f=t.form; if(!f||f.id!=='vst-qf'||!t.name) return;
  qd[t.name]=t.type==='checkbox'?t.checked:t.value;
  if(qTarget(f,t.name)?.getAttribute('aria-invalid')==='true'||t.type==='radio'||t.type==='checkbox') qCheck(f,t.name); });
S.addEventListener('focusout',ev=>{ const t=ev.target, f=t.form; if(!f||f.id!=='vst-qf'||!QV[t.name]||t.type==='radio'||t.type==='checkbox') return;
  if(t.value.trim()||t.getAttribute('aria-invalid')==='true') qCheck(f,t.name); });

function renderPanel(focusTab){
  const tabs=$('.vst-tabs',S);
  tabs.innerHTML=STEPS.map((s,i)=>`<button type="button" role="tab" id="vst-tab-${i}" aria-controls="vst-body" aria-selected="${i===step}" tabindex="${i===step?0:-1}" data-step="${i}"><span class="mono">${String(i+1).padStart(2,'0')}</span>${s}</button>`).join('');
  const b=$('.vst-body',S); b.id='vst-body'; b.setAttribute('role','tabpanel'); b.setAttribute('aria-labelledby','vst-tab-'+step); b.innerHTML=body();
  $('.vst-prev',S).disabled=step===0;
  const nx=$('.vst-next',S), qf=step===QS&&!qDone(); nx.disabled=false; nx.type=qf?'submit':'button'; if(qf) nx.setAttribute('form','vst-qf'); else nx.removeAttribute('form');
  nx.textContent=step===QS?(qf?'Send quote request':'Back to the build'):'Next: '+STEPS[step+1];
  const at=$(`[data-step="${step}"]`,tabs); at&&at.scrollIntoView({block:'nearest',inline:'nearest'}); if(focusTab) at&&at.focus();
  chips(); updTotal();
}
function chips(){ const car=carOf(st.car);
  $('[data-vst-carname]').textContent=car.n; $('[data-vst-carsub]').textContent=car.c;
  $('[data-vst-paintname]').textContent=st.pname; $('[data-vst-paintsub]').textContent=`${TYPE_N[st.ptype]||'Custom'} · ${nm(FINISH,st.finish)[1]}`;
  $('[data-vst-paintdot]').style.background=st.paint; $('[data-vst-paintdot]').className='t-'+st.ptype+' f-'+st.finish; }
function updTotal(){ const it=items(); $('[data-vst-total]').textContent=VH.money(total()); $('[data-vst-n]').textContent=it.length;
  const code=VH.buildCode(stateOut()); history.replaceState(null,'','#'+code); LS.set('studioDraft',stateOut()); }
function goStep(i,focus){ step=Math.max(0,Math.min(STEPS.length-1,i)); renderPanel(focus); $('.vst-body',S).scrollTop=0; }

/* ---------- interactions ---------- */
S.addEventListener('click',ev=>{
  const t=ev.target;
  const sp=t.closest('[data-step]'); if(sp){goStep(+sp.dataset.step);return}
  const gt=t.closest('[data-vst-goto]'); if(gt){goStep(+gt.dataset.vstGoto); if(isMob()) openPanel(true); return}
  if(t.closest('.vst-prev')){goStep(step-1);return}
  if(t.closest('.vst-next')){ if(step===QS){ if(qDone()) qBack(); return } goStep(step+1); return} // on the quote form the button submits #vst-qf
  if(t.closest('[data-q-back]')){qBack();return}
  if(t.closest('[data-q-edit]')){quoteSent=null;renderPanel();$('#q-name')?.focus();return}
  const car=t.closest('[data-car]'); if(car){ if(car.dataset.car!==st.car){ st.car=car.dataset.car; saved=null; renderPanel(); swapCar(); } else goStep(1); return}
  const g=t.closest('[data-grp]'); if(g){grp=g.dataset.grp;renderPanel();return}
  const sy=t.closest('[data-sys]'); if(sy){psys=sy.dataset.sys;renderPanel();return}
  const tg=t.closest('[data-tag]'); if(tg){const v=tg.dataset.tag;st.tags=st.tags.includes(v)?st.tags.filter(x=>x!==v):st.tags.concat(v);tg.setAttribute('aria-pressed',st.tags.includes(v));updTotal();return}
  const pt=t.closest('[data-paint]'); if(pt){st.paint=pt.dataset.paint;st.ptype=pt.dataset.pt;st.pname=pt.dataset.pn;apply();renderPanel();return}
  const s=t.closest('button[data-set]'); if(s){let v=s.dataset.v;if(v==='true')v=true;else if(v==='false')v=false;st[s.dataset.set]=v;apply();renderPanel();return}
  const rm=t.closest('[data-part-rm]'); if(rm){st.parts=st.parts.filter(h=>h!==rm.dataset.partRm);renderPanel();return}
  const so=t.closest('[data-sb-open]'); if(so){const b=LS.get('studioBuilds',[])[+so.dataset.sbOpen]; if(b){const prev=st.car; st=fresh(); load(b.s); saved=null; renderPanel(); if(st.car!==prev) swapCar(); else apply(); VH.toast('Opened '+b.name)} return}
  const sd=t.closest('[data-sb-del]'); if(sd){const l=LS.get('studioBuilds',[]); const [x]=l.splice(+sd.dataset.sbDel,1); LS.set('studioBuilds',l); renderPanel(); x&&VH.toast('Deleted '+x.name); return}
  const z=t.closest('[data-zoom]'); if(z){zoom(z.dataset.zoom);return}
  const v=t.closest('[data-view]'); if(v){view(v.dataset.view);return}
  const a=t.closest('[data-vst]'); if(a){act(a.dataset.vst);return}
  const md=t.closest('[data-mode]'); if(md){ md.dataset.mode==='bonnet'?setBonnet(!bonnetOn):setXray(!xrayOn); return}
  const pn=t.closest('[data-pin]'); if(pn){ openPin(pn.dataset.pin); return}
  const pa=t.closest('[data-pin-all]'); if(pa){ closePin(); const k=pa.dataset.pinAll; if(k==='wheels') goStep(2); else {psys=k; goStep(4);} openPanel(true); return}
  if(t.closest('[data-pin-x]')){ closePin(); return}
  const hs=t.closest('[data-hot]'); if(hs){ const k=hs.dataset.hot; if(k==='wheels') goStep(2); else {psys=k; goStep(4);} openPanel(true); return}
  if(t.closest('[data-vst-panel]')) openPanel(!panel.classList.contains('open'));
});
$('.vst-tabs',S).addEventListener('keydown',ev=>{ if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key)) return; ev.preventDefault();
  goStep(ev.key==='Home'?0:ev.key==='End'?STEPS.length-1:step+(ev.key==='ArrowRight'?1:-1),true); });
S.addEventListener('input',ev=>{const t=ev.target;
  if(t.matches('[data-custom]')){st.paint=t.value;st.pname='Custom';st.ptype=st.ptype==='solid'?'solid':'metallic';apply();chips();const em=t.closest('.vst-cust').querySelector('em');em.textContent='Custom · '+t.value.toUpperCase();$$('.vst-fin i',S).forEach(i=>i.style.setProperty('--c',t.value))}
  if(t.matches('[data-drop]')){st.drop=+t.value;$('#vst-dropv').textContent='−'+st.drop+' mm';apply();updTotal()}
  if(t.matches('[data-notes]')){st.notes=t.value;$('[data-ncount]').textContent=t.value.length;clearTimeout(t._t);t._t=setTimeout(updTotal,350)}
  if(t.matches('[data-pq]')){pq=t.value;clearTimeout(t._t);t._t=setTimeout(()=>{const pos=t.selectionStart;renderPanel();const n=$('[data-pq]');n.focus();n.setSelectionRange(pos,pos)},250)}});
S.addEventListener('change',ev=>{const t=ev.target; if(t.dataset.part){const h=t.dataset.part;st.parts=t.checked?[...new Set(st.parts.concat(h))]:st.parts.filter(x=>x!==h);updTotal(); syncPinChecks(); if(t.closest('.vst-pop')&&step===4) renderPanel();VH.track('studio_part',{h,on:t.checked})} if(t.matches('[data-custom]'))renderPanel()});
const isMob=()=>matchMedia('(max-width: 820px)').matches;
function openPanel(on){ panel.classList.toggle('open',on); $$('[data-vst-panel][aria-expanded]').forEach(b=>b.setAttribute('aria-expanded',on)); if(on&&isMob()) setTimeout(()=>$('.vst-body',S).focus({preventScroll:true}),300); }
document.addEventListener('keydown',ev=>{ if(ev.key==='Escape'&&panel.classList.contains('open')&&isMob()) openPanel(false); });

/* ---------- actions ---------- */
function snap(type='image/jpeg',q=.88){ if(!R) return ''; R.render(scene,cam); return R.domElement.toDataURL(type,q); }
function act(k){
  if(k==='cart'){VH.cart.addMany(st.parts.map(h=>({h})));VH.track('studio_add_all',{n:st.parts.length})}
  if(k==='copy'){const l=link();(navigator.clipboard?navigator.clipboard.writeText(l):Promise.reject()).then(()=>VH.toast('Build link copied'),()=>prompt('Copy your build link',l))}
  if(k==='shot'){ if(!R){VH.toast('Photos need 3D on this device');return} const a=document.createElement('a'); a.download=`vaghaus-studio-${st.car}.png`; a.href=snap('image/png'); a.click(); VH.track('studio_screenshot'); }
  if(k==='garage') saveGarage();
  if(k==='pdf') printSheet();
  if(k==='ar') ar();
  if(k==='spin') setSpin(!spinning);
  if(k==='full'){ if(!document.fullscreenElement) stage.requestFullscreen?.().catch(()=>VH.toast('Full screen is not available here')); else document.exitFullscreen(); }
  if(k==='reset'&&confirm('Start a new build? Saved builds stay in My Garage.')){ const car=st.car; st=fresh(); st.car=car; saved=null; goStep(1); apply(); }
}
function thumb(){ if(!R) return Promise.resolve(''); const src=snap('image/jpeg',.82); return new Promise(res=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=480;c.height=Math.round(480*i.height/i.width);c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.72))};i.onerror=()=>res('');i.src=src}); }
async function saveGarage(){
  const list=LS.get('studioBuilds',[]); const car=carOf(st.car); const img=await thumb();
  const b={id:Date.now().toString(36).toUpperCase(),name:`${car.n} · ${st.pname} ${nm(FINISH,st.finish)[1].toLowerCase()}`,date:new Date().toISOString(),s:stateOut(),img,total:total(),n:items().length};
  list.unshift(b); while(list.length>12) list.pop();
  try{localStorage.setItem('vh-studioBuilds',JSON.stringify(list))}catch(err){b.img='';LS.set('studioBuilds',list)}
  // put the car itself in My Garage when the site's fitment list knows it — without changing the car you shop for
  if(car.garage){ const g=VH.garage.list(), had=g.length, ai=LS.get('garageActive',0); if(!g.some(x=>x.make===car.garage.make&&x.model===car.garage.model&&x.ch===car.garage.ch)){ g.push(car.garage); VH.garage.save(g,had&&ai>=0?ai:g.length-1); } }
  saved=b.name; VH.toast('Build saved to My Garage'); VH.track('studio_save',{car:st.car});
  document.dispatchEvent(new CustomEvent('vh:garage'));
  if(step!==6) goStep(6); else renderPanel(); if(isMob()) openPanel(true);
}
function ar(){
  const glb=new URL(M.CARS[st.car].url,location.href).href; const android=/Android/i.test(navigator.userAgent);
  if(android&&location.protocol==='https:'){location.href=`intent://arvr.google.com/scene-viewer/1.2?file=${encodeURIComponent(glb)}&mode=ar_preferred&title=${encodeURIComponent('VagHaus Studio · '+carOf(st.car).n)}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(location.href)};end;`;VH.track('studio_ar')}
  else VH.toast(android?'AR opens on the live https site':'AR works on Android phones. On iPhone, use Photo or PDF.');
}

/* ---------- build sheet (print-only markup + window.print) ---------- */
function captureViews(){
  if(!R||!ctl) return {};
  const keep={p:cam.position.clone(),t:controls.target.clone(),fov:cam.fov,rot:plinth.spin.rotation.y,spin:spinning};
  spinning=false; anim=null; plinth.spin.rotation.y=0; hotsVisible(false);
  R.setSize(1600,900,false); cam.aspect=16/9; cam.fov=30; cam.updateProjectionMatrix();
  const out={};
  for(const v of ['q34','side','front','rear']){ const {p,t}=viewPos(v); p.sub(t).multiplyScalar(.84).add(t); cam.position.copy(p); controls.target.copy(t); cam.lookAt(t); out[v]=snap('image/jpeg',.9); }
  cam.position.copy(keep.p); controls.target.copy(keep.t); plinth.spin.rotation.y=keep.rot; spinning=keep.spin; hotsVisible(true); resize();
  return out;
}
function sheetHTML(){
  const views=captureViews(), car=carOf(st.car), it=items(), sum=total(), d=car.dims||{};
  const ref=getRef(), date=new Date().toLocaleDateString('en-ZA',{day:'numeric',month:'long',year:'numeric'});
  const logo=($('.hdr .logo svg')?.outerHTML||'<b>VAGHAUS PERFORMANCE</b>').replace(/currentColor/g,'#0E0F11');
  const hero=views.q34||car.img;
  const sw=col=>col?`<i class="pp-sw" style="background:${col}"></i>`:'';
  const look=specRows().filter(r=>!['Car','Chassis · engine'].includes(r[0]));
  return `<section class="pp">
   <div class="pp-bar"></div>
   <header class="pp-hd">${logo}<div class="pp-meta">Studio build sheet<b>${ref}</b>${date}</div></header>
   <h1 class="pp-t">${e(car.n)} <span>build</span></h1>
   <p class="pp-sub">${e(car.c)} · ${e(st.pname)} ${e(nm(FINISH,st.finish)[1].toLowerCase())} · ${it.length} part${it.length===1?'':'s'} picked in the VagHaus Studio</p>
   <img class="pp-hero" src="${hero}" alt="${e(car.n)} three-quarter view">
   ${views.side?`<div class="pp-views">${[['side','Side'],['front','Front'],['rear','Rear']].map(([k,n])=>`<figure><img src="${views[k]}" alt="${n} view"><figcaption>${n}</figcaption></figure>`).join('')}</div>`:''}
   <div class="pp-cols">
    <div><h2>Vehicle</h2><table class="pp-spec"><tr><td>Model</td><td>${e(car.n)}</td></tr><tr><td>Chassis</td><td>${e(car.ch)}</td></tr><tr><td>Engine</td><td>${e(car.en)}</td></tr>${d.L?`<tr><td>Length × width × height</td><td>${d.L} × ${d.W} × ${d.H} mm</td></tr><tr><td>Wheelbase</td><td>${d.WB} mm</td></tr>`:''}</table></div>
    <div><h2>Colour &amp; options</h2><table class="pp-spec">${look.map(([k,v,col])=>`<tr><td>${k}</td><td>${sw(col)}${e(v)}${k==='Paint'?` <small>${st.paint.toUpperCase()}</small>`:''}</td></tr>`).join('')}</table></div>
   </div>
   <footer class="pp-ft"><span>vaghausperformance.co.za</span><span>${ref} · Page 1 of 2</span></footer>
  </section>
  <section class="pp">
   <div class="pp-bar"></div>
   <header class="pp-hd">${logo}<div class="pp-meta">Parts, notes &amp; contact<b>${ref}</b>${date}</div></header>
   <h2>Parts list</h2>
   ${it.length?`<table class="pp-parts"><thead><tr><th>#</th><th>Part</th><th>Brand · part no.</th><th>Price</th></tr></thead><tbody>${it.map((p,i)=>`<tr><td>${String(i+1).padStart(2,'0')}</td><td>${e(p.t)}<small>${e(VH.store)}/products/${e(p.h)}</small></td><td>${e(p.b)}${p.pn?' · '+e(p.pn):''}</td><td>${VH.money(p.p)}${p.pmax>p.p?'+':''}</td></tr>`).join('')}</tbody></table>
   <div class="pp-tot"><span>Parts total · ${it.length} item${it.length===1?'':'s'}</span><b>${VH.money(sum)}</b></div>`:'<p class="pp-empty">No parts picked yet. This sheet covers the look of the build.</p>'}
   <h2>Notes</h2>${st.tags.length?`<div class="pp-tags">${st.tags.map(t=>`<span>${e(t)}</span>`).join('')}</div>`:''}<div class="pp-notes">${e(st.notes)||'No notes added.'}</div>
   <h2>Next steps</h2><div class="pp-steps"><div><b>01</b>Send this sheet to us on WhatsApp ${e(VH.phone)}</div><div><b>02</b>We check fitment against your VIN and confirm stock and lead times</div><div><b>03</b>Order online and book fitting with a qualified workshop</div></div>
   <h2>Contact VagHaus Performance</h2>
   <div class="pp-contact"><div><span>WhatsApp / phone</span><b>${e(VH.phone)}</b><small>${e(VH.phoneIntl)}</small></div><div><span>Email</span><b>${e(VH.email)}</b></div><div><span>Online store</span><b>vaghausperformance.co.za</b></div><div><span>Trading hours</span><b>Mon–Fri 09:00–18:30</b><small>Sat &amp; Sun closed</small></div><div><span>Instagram · TikTok</span><b>@vaghaus_sa</b></div></div>
   <h2>Open this build again</h2><p class="pp-lnk">${e(link())}</p>
   <p class="pp-fine">Renders are a visual guide made on a generic 3D model of the car type, not a specific customer car. Colours differ between screens and print. Prices are as listed in the VagHaus catalogue on ${date}; prices marked + have higher-priced options. Fitting is not included. ECU, fuel and ethanol changes affect your engine and warranty.</p>
   <footer class="pp-ft"><span>VagHaus Performance · ${e(VH.email)} · ${e(VH.phone)}</span><span>${ref} · Page 2 of 2</span></footer>
  </section>`;
}
let sheetReady=false;
function buildSheet(){ $('#vst-print').innerHTML=sheetHTML(); sheetReady=true; }
async function printSheet(){
  buildSheet(); VH.toast('Preparing your build sheet…'); VH.track('studio_pdf',{car:st.car});
  await Promise.all($$('#vst-print img').map(i=>i.decode?i.decode().catch(()=>{}):0));
  try{ await document.fonts.ready }catch(err){}
  window.print();
}
addEventListener('beforeprint',()=>{ if(!sheetReady) buildSheet(); });
addEventListener('afterprint',()=>{ sheetReady=false; });

/* ---------- camera ---------- */
let dist0=8, tgtY=.6, anim=null, PH=.08;
function viewPos(v){ const a=cam?cam.aspect:1.6, hw=Math.tan((cam?cam.fov:30)*Math.PI/360)*a, ak=Math.max(1,.33/hw), d=dist0*ak*(v==='top'?1.1:v==='side'?.94:1);
  const dir={q34:[.8,.3,.95],front:[.02,.2,1],side:[1,.16,.02],rear:[-.05,.24,-1],top:[.001,1,.002]}[v]||[.8,.3,.95];
  const p=new THREE.Vector3(...dir).normalize().multiplyScalar(d); p.y+=tgtY*.3; return {p,t:new THREE.Vector3(0,tgtY,0)} }
function view(v){ if(!cam) return; $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v)); setSpin(false);
  if(plinth){ const r=plinth.spin.rotation.y; spinTo={from:r,to:Math.round(r/(Math.PI*2))*Math.PI*2}; }
  const {p,t}=viewPos(v); const p0=cam.position.clone(), t0=controls.target.clone(), T=VH.RM?1:800, s=performance.now();
  anim=now=>{const k=Math.min(1,(now-s)/T), q=1-Math.pow(1-k,3); cam.position.lerpVectors(p0,p,q); controls.target.lerpVectors(t0,t,q); if(spinTo) plinth.spin.rotation.y=spinTo.from+(spinTo.to-spinTo.from)*q; if(k>=1){anim=null;spinTo=null}}; }
function zoom(k){ if(!cam) return;
  if(k==='reset'){ S.classList.toggle('touched',false); $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view==='q34')); const {p,t}=viewPos('q34'); const p0=cam.position.clone(), t0=controls.target.clone(), s=performance.now(); anim=now=>{const q=Math.min(1,(now-s)/600), x=1-Math.pow(1-q,3); cam.position.lerpVectors(p0,p,x); controls.target.lerpVectors(t0,t,x); if(q>=1) anim=null}; return }
  S.classList.add('touched'); const f=k==='in'?.8:1.25; const off=cam.position.clone().sub(controls.target); const len=THREE.MathUtils.clamp(off.length()*f,controls.minDistance,controls.maxDistance);
  const goal=controls.target.clone().add(off.setLength(len)); const p0=cam.position.clone(), s=performance.now();
  anim=now=>{const q=Math.min(1,(now-s)/300); cam.position.lerpVectors(p0,goal,1-Math.pow(1-q,3)); if(q>=1) anim=null}; }
function setSpin(on){ spinning=!!on; const b=$('[data-vst="spin"]'); if(b){ b.setAttribute('aria-pressed',spinning); $('[data-vst-spinlbl]').textContent=spinning?'Turntable on':'Turntable off'; } }
let zlast='';
function zoomLabel(){ if(!cam) return; let zz=Math.round(viewPos('q34').p.distanceTo(controls.target)/cam.position.distanceTo(controls.target)*100); if(Math.abs(zz-100)<4) zz=100; const z=zz+'%'; if(z!==zlast){ $('[data-vst-zoom]').textContent=z; zlast=z; } }

/* ---------- 3D: backdrop, turntable, lights ---------- */
const isDark=()=>st.bg==='auto'?VH.theme()==='dark':st.bg==='dark';
function gradTex(dark){ const c=document.createElement('canvas'); c.width=c.height=512; const x=c.getContext('2d');
  const g=x.createRadialGradient(256,200,20,256,256,380); if(dark){g.addColorStop(0,'#24262b');g.addColorStop(.55,'#121315');g.addColorStop(1,'#060607')}else{g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#ecece8');g.addColorStop(1,'#d3d3ce')}
  x.fillStyle=g; x.fillRect(0,0,512,512); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function plinthTex(dark){ const N=1024, c=document.createElement('canvas'); c.width=c.height=N; const x=c.getContext('2d'), m=N/2;
  const g=x.createRadialGradient(m,m,0,m,m,m); if(dark){g.addColorStop(0,'#1c1d21');g.addColorStop(1,'#0c0c0e')}else{g.addColorStop(0,'#f2f2ef');g.addColorStop(1,'#d9d9d4')}
  x.fillStyle=g; x.beginPath(); x.arc(m,m,m,0,7); x.fill();
  x.strokeStyle=dark?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)'; x.lineWidth=1; for(let r=40;r<m-60;r+=7){x.beginPath();x.arc(m,m,r,0,7);x.stroke()}
  x.strokeStyle=dark?'rgba(255,255,255,.16)':'rgba(0,0,0,.18)'; x.lineWidth=2; x.beginPath(); x.arc(m,m,m-56,0,7); x.stroke(); x.beginPath(); x.arc(m,m,m-14,0,7); x.stroke();
  for(let i=0;i<120;i++){ const a=i/120*Math.PI*2, L=i%10===0?26:i%5===0?18:10; x.strokeStyle=i%30===0?'#E1251B':(dark?'rgba(255,255,255,.28)':'rgba(0,0,0,.3)'); x.lineWidth=i%10===0?3:1.5;
    x.beginPath(); x.moveTo(m+Math.cos(a)*(m-20),m+Math.sin(a)*(m-20)); x.lineTo(m+Math.cos(a)*(m-20-L),m+Math.sin(a)*(m-20-L)); x.stroke(); }
  x.save(); x.translate(m,m); x.fillStyle=dark?'rgba(255,255,255,.22)':'rgba(0,0,0,.28)'; x.font='italic 900 22px Archivo, Arial Black, sans-serif'; x.textAlign='center';
  for(const a of [0,Math.PI]){ x.save(); x.rotate(a); x.fillText('VAGHAUS PERFORMANCE',0,m-70); x.restore(); } x.restore();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
function shadowTex(){ const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); const g=x.createRadialGradient(128,128,8,128,128,128);
  g.addColorStop(0,'rgba(0,0,0,.9)'); g.addColorStop(.5,'rgba(0,0,0,.5)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,256,256); return new THREE.CanvasTexture(c); }
function makePlinth(r){
  const g=new THREE.Group(), h=PH;
  const base=new THREE.Mesh(new THREE.CylinderGeometry(r*1.035,r*1.07,h*.86,128,1),new THREE.MeshStandardMaterial({color:0x17181b,metalness:.85,roughness:.32}));
  base.position.y=h*.43; g.add(base);
  const led=new THREE.Mesh(new THREE.TorusGeometry(r*1.04,.012,8,200),new THREE.MeshBasicMaterial({color:0xE1251B,toneMapped:false}));
  led.rotation.x=Math.PI/2; led.position.y=h*.55; g.add(led);
  const spin=new THREE.Group(); spin.position.y=h*.86; g.add(spin);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h*.14,128,1),[new THREE.MeshStandardMaterial({color:0x2a2b2f,metalness:.9,roughness:.25}),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:.15}),new THREE.MeshStandardMaterial({color:0x111}) ]);
  top.position.y=h*.07; spin.add(top);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,opacity:.85}));
  sh.rotation.x=-Math.PI/2; sh.position.y=h*.14+.002; spin.add(sh);
  const car=new THREE.Group(); car.position.y=h*.14; spin.add(car);
  const floorM=new THREE.MeshStandardMaterial({color:0x0d0d0f,roughness:.2,metalness:.25});
  const fl=new THREE.Mesh(new THREE.CircleGeometry(40,96),floorM); fl.rotation.x=-Math.PI/2; fl.position.y=-.001;
  const halo=new THREE.Mesh(new THREE.RingGeometry(r*1.07,r*1.6,128),new THREE.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false,opacity:.35}));
  halo.rotation.x=-Math.PI/2; halo.position.y=.001;
  return {g,spin,top,sh,car,led,base,fl,floorM,halo};
}
function backdrop(){ const d=isDark(); S.dataset.bg=d?'dark':'light'; if(!scene||!plinth) return;
  scene.background=bgTex[d?'d':'l']||(bgTex[d?'d':'l']=gradTex(d));
  const fc=d?0x131417:0xe4e4e0; scene.fog=new THREE.Fog(fc,9,24);
  scene.environment=d?envD:envL;
  plinth.floorM.color.set(d?0x0c0c0e:0xe2e2de); plinth.floorM.roughness=d?.55:.5; plinth.floorM.metalness=0; plinth.floorM.envMapIntensity=d?.12:.5;
  const tm=plinth.top.material[1]; tm.map&&tm.map.dispose(); tm.map=plinthTex(d); tm.needsUpdate=true; tm.envMapIntensity=d?.3:.65;
  plinth.base.material.color.set(d?0x17181b:0xbfc0bd); plinth.halo.material.opacity=d?.4:.18; plinth.sh.material.opacity=d?.88:.6;
  lightPreset(); }
function lightPreset(){ if(!scene||!plinth) return; const d=isDark(), L=st.light;
  const cfg={show:{env:d?1:1.05,key:[0xffffff,1.1],rim:[0xffffff,.5],exp:.92,led:1},
             sunset:{env:.8,key:[0xffb36b,1.9],rim:[0xff7a3d,.9],exp:1,led:.7},
             night:{env:.45,key:[0x9db6ff,.5],rim:[0xE1251B,2.4],exp:.95,led:1.8}}[L]||{};
  scene.environmentIntensity=cfg.env; lights.key.color.set(cfg.key[0]); lights.key.intensity=cfg.key[1]; lights.rim.color.set(cfg.rim[0]); lights.rim.intensity=cfg.rim[1];
  lights.key.position.set(L==='sunset'?6:3,L==='sunset'?2.2:6,L==='sunset'?2:4); R.toneMappingExposure=cfg.exp; plinth.led.material.color.setHex(0xE1251B).multiplyScalar(cfg.led); }

/* paint tuned so gloss, satin and matte read clearly differently (gloss = clear coat over a coloured base, never chrome) */
function applyPaint(Pm,hex,finish,type){
  Pm.color.set(hex);
  const met={solid:0,metallic:.6,pearl:.38,shift:.6}[type]??.5;
  Pm.iridescence=type==='pearl'?.45:type==='shift'?1:0; Pm.iridescenceIOR=type==='shift'?2.1:1.6; Pm.iridescenceThicknessRange=type==='shift'?[250,950]:[180,480];
  Pm.sheenRoughness=.8; Pm.sheenColor.copy(Pm.color).multiplyScalar(1.2);
  // values matched to the Argentum configurator (real HDR studio light; neutral tone mapping keeps paint hues true)
  if(finish==='matte'){ Pm.metalness=met*.12; Pm.roughness=.82; Pm.clearcoat=0; Pm.clearcoatRoughness=.8; Pm.specularIntensity=.35; Pm.envMapIntensity=.9; Pm.sheen=.2; }
  else if(finish==='satin'){ Pm.metalness=.05+met*.3; Pm.roughness=.48; Pm.clearcoat=.35; Pm.clearcoatRoughness=.4; Pm.specularIntensity=.5; Pm.envMapIntensity=.8; Pm.sheen=.08; }
  else { Pm.metalness=met*.7; Pm.roughness=type==='solid'?.2:.3; Pm.clearcoat=1; Pm.clearcoatRoughness=.04; Pm.specularIntensity=type==='solid'?.5:.7; Pm.envMapIntensity=1.1; Pm.sheen=0; }
  Pm.needsUpdate=true;
}
function apply(){
  document.documentElement.style.setProperty('--vst-paint',st.paint); backdrop(); if(!ctl){chips();return} const c=caps(), Mt=ctl.M;
  applyPaint(Mt.paint,st.paint,st.finish,st.ptype);
  if(c.roof) ctl.setCarbonRoof(st.roof); if(c.carbon) ctl.setCarbonFinish(st.cf);
  if(c.wheel){ const w=WHEELS.find(x=>x[1]===st.wheel)||WHEELS[0]; ctl.setWheel(w[1],w[2]); Mt.wheel.roughness=w[3]; Mt.wheel.clearcoat=w[3]<.3?.6:.1; ctl.setCaliper(st.caliper); }
  const t=TINT.find(x=>x[0]===st.tint)||TINT[2]; Mt.glass.opacity=t[2]; Mt.glass.color.setRGB(.03,.035,.04);
  if(c.tips){ const tp=TIPS.find(x=>x[0]===st.tips)||TIPS[0]; Mt.tips.color.set(tp[2]); Mt.tips.metalness=tp[3]; Mt.tips.roughness=tp[4]; Mt.tips.iridescence=tp[0]==='titanium'?1:0; Mt.tips.iridescenceIOR=2; Mt.tips.needsUpdate=true; }
  if(c.mirror){ const m=st.mirror==='black'?Mt.black:st.mirror==='carbon'?Mt.carbon:Mt.paint; mirrorMeshes.forEach(([o,i])=>{ if(i<0) o.material=m; else o.material[i]=m; }); }
  if(c.wing&&ctl.parts.wing) ctl.parts.wing.visible=st.wing!==false;
  bodyParts.forEach(o=>o.position.y=o.userData.y0-(c.drop?st.drop/1000:0));
  chips();
}
/* model-specific material hookups that car3d.mjs doesn't map (Turbo S rims, calipers, tailpipes) + mirror meshes */
function wire(id){
  mirrorMeshes=[];
  const mats=ctl.M;
  ctl.root.traverse(o=>{ if(!o.isMesh) return; const arr=Array.isArray(o.material)?o.material:[o.material];
    // the M2 model ships a full-body "glass" shell over the paint, which darkens every colour: hide it
    if(id==='g87'&&arr.includes(mats.glass)&&o.geometry.index&&o.geometry.index.count>50000){ o.visible=false; return; }
    if(id==='turbo') arr.forEach((m,i)=>{ const n=m.name||''; const to=n==='rim_black'?mats.wheel:n==='brakes'?mats.caliper:n==='pipes_chrom'?mats.tips:null; if(to){ if(Array.isArray(o.material)) o.material[i]=to; else o.material=to; } }); });
  for(const k of ['mirror_L','mirror_R']){ const p=ctl.parts[k]; if(!p) continue; p.traverse(o=>{ if(!o.isMesh) return;
    if(Array.isArray(o.material)) o.material.forEach((m,i)=>{ if(m===mats.paint) mirrorMeshes.push([o,i]); }); else if(o.material===mats.paint) mirrorMeshes.push([o,-1]); }); }
}

/* ---------- look inside: part pins, bonnet, under-the-skin view ---------- */
// zones in car space: [lateral -.5..5, height 0..1, length: front +.5 .. rear -.5]
const PIN_DEF=[
  {k:'ecu',    n:'ECU & tuning',          sys:'power',  part:'enginecover',             f:[0,.74,.30],  tech:1, m:p=>p.c.some(c=>c==='ecu'||c==='packages')},
  {k:'intake', n:'Intakes & turbo inlet', sys:'power',  part:'v8_intake',               f:[.2,.72,.37], tech:1, m:p=>p.c.some(c=>c==='intakes'||c==='turbo')},
  {k:'bay',    n:'Engine bay',            sys:'power',  part:'strutbrace_F',            f:[-.2,.74,.22],tech:1, m:p=>/strut|oil cooler|brace/i.test(p.t)},
  {k:'front',  n:'Front lip & splitters', sys:'aero',   part:'bumper_F',                f:[0,.22,.5],          m:p=>p.c.includes('aero')&&/lip|splitter|vent|widebody|body kit/i.test(p.t)},
  {k:'grille', n:'Grilles',               sys:'aero',   part:'grille_F_competi',        f:[0,.42,.5],          m:p=>/grille/i.test(p.t)},
  {k:'side',   n:'Side skirts',           sys:'aero',   part:'sideskirt',               f:[.5,.12,0],          m:p=>/skirt/i.test(p.t)},
  {k:'wing',   n:'Spoilers',              sys:'aero',   part:'trunk',                   f:[0,.8,-.44],         m:p=>/spoiler|wing/i.test(p.t)},
  {k:'diff',   n:'Diffuser & rear spats', sys:'aero',   part:'diffuser',                f:[0,.16,-.5],         m:p=>/diffuser|spat/i.test(p.t)},
  {k:'exhaust',n:'Exhaust',               sys:'power',  part:'exhaust_double_straight', f:[.22,.16,-.5], tech:1, m:p=>p.c.includes('exhausts')},
  {k:'lights', n:'Lighting',              sys:'aero',   part:'taillight_L',             f:[.38,.55,-.48],      m:p=>p.c.includes('lighting')},
  {k:'cabin',  n:'Interior',              sys:'aero',   part:'interior',                f:[0,.62,-.02],        m:p=>p.c.includes('interior')}
];
const TECH_RX=/engine|v8_|intake|intercooler|radiator|radsupport|exh|muffler|diff(?!user)|heatshield|strut|spring|shock|brakedisc|caliper|hub_|BRAKE|Brake|Exhaust/;
let PINS=[], pinEls=[], pinOpen=null, bonnetOn=false, xrayOn=false, hinge=null, hingeK=0, XM=null;
function carProducts(car){ return P.filter(p=>car.fit(p)||(p.en||[]).includes(car.en)); }
function localPoint(f){ // car-space fraction -> root-local point
  const b=ctl.box, c=b.getCenter(new THREE.Vector3()), z=ctl.size.z>=ctl.size.x, fr=carOf(st.car).front||1, side=carOf(st.car).side||1;
  const lat=f[0]*(z?ctl.size.x:ctl.size.z)*side, lon=f[2]*(z?ctl.size.z:ctl.size.x)*fr, y=b.min.y+f[1]*(carOf(st.car).pinY||1)*ctl.size.y;
  return z?new THREE.Vector3(c.x+lat,y,c.z+lon):new THREE.Vector3(c.x+lon,y,c.z+lat);
}
function buildPins(){
  closePin(); const car=carOf(st.car), all=carProducts(car); let n=0;
  PINS=PIN_DEF.map(d=>({...d,items:all.filter(d.m)})).filter(d=>d.items.length).map(d=>{
    const o=ctl.parts[d.part]; let lp;
    if(o){ const bb=new THREE.Box3(); ctl.root.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(ctl.root.matrixWorld).invert();
      o.traverse(m=>{ if(m.isMesh&&m.geometry){ if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld))); } });
      lp=bb.isEmpty()?localPoint(d.f):bb.getCenter(new THREE.Vector3()); if(d.k==='wing') lp.y=bb.max.y; }
    else lp=localPoint(d.f);
    return {...d,lp,no:++n};
  });
  $('.vst-hots',S).innerHTML=PINS.map(p=>`<button type="button" class="vst-hot${p.tech?' tech':''}" data-pin="${p.k}" aria-label="${e(p.n)}: ${p.items.length} part${p.items.length>1?'s':''} for this car"><i>${String(p.no).padStart(2,'0')}</i><span>${e(p.n)} <em>${p.items.length}</em></span></button>`).join('');
  pinEls=$$('.vst-hot',S);
}
const _w=new THREE.Vector3(), _c=new THREE.Vector3();
function placePins(r,v){
  if(!PINS.length) return; ctl.root.getWorldPosition(_c); _c.y+=ctl.size.y*.4; const dc=cam.position.distanceTo(_c);
  PINS.forEach((p,i)=>{ const el=pinEls[i]; if(!el) return; _w.copy(p.lp); ctl.root.localToWorld(_w); const back=cam.position.distanceTo(_w)>dc+ctl.size.x*.12&&!xrayOn;
    v.copy(_w).project(cam); el.hidden=v.z>1; el.classList.toggle('back',back); el.style.transform=`translate(${(v.x*.5+.5)*r.width}px,${(-v.y*.5+.5)*r.height}px)`; });
}
function openPin(k){
  const p=PINS.find(x=>x.k===k); if(!p) return; pinOpen=k; pinEls.forEach(el=>el.classList.toggle('on',el.dataset.pin===k));
  const pop=$('.vst-pop',S), list=p.items.slice().sort((a,b)=>a.p-b.p);
  pop.innerHTML=`<div class="vst-pop-h"><span class="mono">${String(p.no).padStart(2,'0')} · ${list.length} part${list.length>1?'s':''} fit this ${e(carOf(st.car).n)}</span><b>${e(p.n)}</b><button type="button" class="vst-pop-x" data-pin-x aria-label="Close">×</button></div>
    <div class="vst-pop-l">${list.map(x=>`<label class="vst-pop-i"><img src="${VH.img(x.img[0],120)}" alt="" width="52" height="52" loading="lazy"><span><em class="mono">${e(x.b)}</em><b>${e(x.t)}</b><i class="price">${VH.money(x.p)}</i></span><input type="checkbox" data-part="${x.h}"${st.parts.includes(x.h)?' checked':''}><s aria-hidden="true"></s></label>`).join('')}</div>
    <div class="vst-pop-f"><button type="button" class="btn btn-sm btn-red" data-pin-all="${p.sys}">All options</button><a class="btn btn-sm" href="product.html?h=${encodeURIComponent(list[0].h)}" target="_blank" rel="noopener">View first part</a></div>`;
  pop.hidden=false; S.classList.add('pop-open'); requestAnimationFrame(()=>pop.classList.add('on'));
  if(p.tech&&ctl.parts.hood&&!bonnetOn&&!xrayOn) setBonnet(true);
  VH.track('studio_pin',{car:st.car,pin:k});
}
function closePin(){ pinOpen=null; pinEls.forEach(el=>el.classList.remove('on')); const pop=$('.vst-pop',S); if(pop){ pop.classList.remove('on'); pop.hidden=true; } S.classList.remove('pop-open'); }
function syncPinChecks(){ $$('.vst-pop [data-part]',S).forEach(i=>i.checked=st.parts.includes(i.dataset.part)); }
function modeBtns(){ const b=$('[data-mode="bonnet"]',S), x=$('[data-mode="xray"]',S); if(b){ b.hidden=!(ctl&&ctl.parts.hood); b.setAttribute('aria-pressed',bonnetOn); $('span',b).textContent=bonnetOn?'Close bonnet':'Open bonnet'; }
  if(x){ x.setAttribute('aria-pressed',xrayOn); $('span',x).textContent=xrayOn?'Show paint':'Under the skin'; } S.classList.toggle('xray',xrayOn); }
function modesReset(){ bonnetOn=false; xrayOn=false; hinge=null; hingeK=0; FLOW=null; if(S) flowKey(false); modeBtns(); }
function setBonnet(on){
  const h=ctl&&ctl.parts.hood; if(!h) return; bonnetOn=!!on;
  if(!hinge){ // pivot at the hood's rear edge, in car space
    ctl.root.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(ctl.root.matrixWorld).invert(), bb=new THREE.Box3();
    h.traverse(m=>{ if(m.isMesh){ if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld))); } });
    const zl=ctl.size.z>=ctl.size.x, cc0=ctl.box.getCenter(new THREE.Vector3()), hc0=bb.getCenter(new THREE.Vector3()), fr=Math.sign(zl?hc0.z-cc0.z:hc0.x-cc0.x)||1, pt=zl?new THREE.Vector3((bb.min.x+bb.max.x)/2,bb.max.y,fr>0?bb.min.z:bb.max.z):new THREE.Vector3(fr>0?bb.min.x:bb.max.x,bb.max.y,(bb.min.z+bb.max.z)/2);
    const piv=new THREE.Object3D(); h.parent.add(piv); h.parent.updateMatrixWorld(true); piv.position.copy(h.parent.worldToLocal(ctl.root.localToWorld(pt.clone())));
    // rotation axis = car's lateral axis expressed in the parent's frame
    const ax=(zl?new THREE.Vector3(1,0,0):new THREE.Vector3(0,0,1)).transformDirection(ctl.root.matrixWorld); const pq=new THREE.Quaternion(); h.parent.getWorldQuaternion(pq); ax.applyQuaternion(pq.invert()).normalize();
    piv.updateMatrixWorld(true); piv.attach(h); hinge={piv,ax,sign:zl?-fr:fr}; }
  if(bonnetOn){ setSpin(false); if(!S.classList.contains('touched')) view('q34'); }
  modeBtns(); VH.track('studio_bonnet',{on:bonnetOn});
}
function ghostMats(){ const d=isDark();
  return {ghost:new THREE.MeshBasicMaterial({color:d?0x8fa0b3:0x2a3442,transparent:true,opacity:d?.07:.08,depthWrite:false,side:THREE.DoubleSide}),
    hot:new THREE.MeshStandardMaterial({color:0x2a0806,emissive:0xff3b2f,emissiveIntensity:.9,roughness:.45,metalness:.4})}; }
function setXray(on){
  if(!ctl) return; xrayOn=!!on; if(!XM) XM=ghostMats();
  const owner=o=>{let p=o,s='';while(p&&p!==ctl.root){s+=' '+(p.name||'');p=p.parent}return s};
  ctl.root.traverse(o=>{ if(!o.isMesh||o.userData.edge) return;
    if(xrayOn){ if(o.userData.m0===undefined){ o.userData.m0=o.material; o.userData.v0=o.visible; o.userData.tech=TECH_RX.test(owner(o)); }
      o.material=o.userData.tech?XM.hot:XM.ghost; o.renderOrder=o.userData.tech?1:0; }
    else if(o.userData.m0!==undefined){ o.material=o.userData.m0; o.renderOrder=0; } });
  if(xrayOn&&!ctl._edges){ let big=0; ctl.root.traverse(o=>{ if(o.isMesh&&o.geometry.index&&o.geometry.index.count>900000) big=1; }); if(!big) ctl._edges=M.addEdges(ctl,{color:0xff6a5f,angle:32}); }
  if(ctl._edges){ ctl._edges.setDraw(1); ctl._edges.mat.opacity=xrayOn?(isDark()?.32:.42):0; ctl._edges.lines.forEach(l=>l.visible=xrayOn); }
  if(xrayOn){ setSpin(false); }
  flowKey(xrayOn);
  modeBtns(); VH.track('studio_xray',{on:xrayOn});
}
function tickModes(dt){
  if(!hinge) return; const goal=bonnetOn?1:0; if(Math.abs(goal-hingeK)<.001) return;
  hingeK+=(goal-hingeK)*Math.min(1,dt*(VH.RM?60:5)); if(Math.abs(goal-hingeK)<.002) hingeK=goal;
  const k=hingeK<.5?2*hingeK*hingeK:1-Math.pow(-2*hingeK+2,2)/2; hinge.piv.quaternion.setFromAxisAngle(hinge.ax,hinge.sign*.95*k);
}

/* M2 (one-piece model): carve an opening bonnet out of the paint shell and drop the S58 engine bay (shared with the M4) underneath */
const S58_PARTS=['enginebay','engine','enginecover','v8_block','v8_intake','intake','intercooler','radiator','strutbrace_F'];
async function carveHood(c){
  if(c.parts.hood) return;
  c.root.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(c.root.matrixWorld).invert(), b=c.box, z=c.size.z>=c.size.x, fr=carOf(st.car).front||1;
  const ctr=b.getCenter(new THREE.Vector3()), L=z?c.size.z:c.size.x, W=z?c.size.x:c.size.z, H=c.size.y;
  const HZ=carOf(st.car).hood||{lon:[.2,.47],lat:.37,y:.58,ny:.45};
  const shells=[]; c.root.traverse(o=>{ if(o.isMesh&&o.material===c.M.paint&&o.geometry.index) shells.push(o); });
  const hood=new THREE.Group(); hood.name='hood_carved'; let tris=0;
  const a=new THREE.Vector3(), bb=new THREE.Vector3(), cc=new THREE.Vector3(), n=new THREE.Vector3(), e1=new THREE.Vector3(), e2=new THREE.Vector3();
  shells.forEach(o=>{
    const g=o.geometry, P=g.attributes.position, I=g.index.array, mt=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);
    const keep=[], cut=[];
    for(let i=0;i<I.length;i+=3){
      a.fromBufferAttribute(P,I[i]).applyMatrix4(mt); bb.fromBufferAttribute(P,I[i+1]).applyMatrix4(mt); cc.fromBufferAttribute(P,I[i+2]).applyMatrix4(mt);
      const mx=(a.x+bb.x+cc.x)/3, my=(a.y+bb.y+cc.y)/3, mz=(a.z+bb.z+cc.z)/3;
      const lon=((z?mz-ctr.z:mx-ctr.x)/L)*fr, lat=(z?mx-ctr.x:mz-ctr.z)/W, y=(my-b.min.y)/H;
      e1.subVectors(bb,a); e2.subVectors(cc,a); n.crossVectors(e1,e2).normalize();
      const inHood=lon>HZ.lon[0]&&lon<HZ.lon[1]&&Math.abs(lat)<HZ.lat&&y>HZ.y&&Math.abs(n.y)>HZ.ny;
      (inHood?cut:keep).push(I[i],I[i+1],I[i+2]);
    }
    if(!cut.length) return; tris+=cut.length/3;
    const mk=idx=>{ const ng=new THREE.BufferGeometry(); for(const k in g.attributes) ng.setAttribute(k,g.attributes[k]); ng.setIndex(idx); return ng; };
    const compact=idx=>{ const map=new Map(), ni=new Uint32Array(idx.length); idx.forEach((v,i)=>{ if(!map.has(v)) map.set(v,map.size); ni[i]=map.get(v); });
      const ng=new THREE.BufferGeometry(); for(const k in g.attributes){ const at=g.attributes[k], sz=at.itemSize, arr=new at.array.constructor(map.size*sz);
        map.forEach((nv,ov)=>{ for(let q=0;q<sz;q++) arr[nv*sz+q]=at.getComponent(ov,q); }); ng.setAttribute(k,new THREE.BufferAttribute(arr,sz,at.normalized)); }
      ng.setIndex(new THREE.BufferAttribute(ni,1)); ng.computeBoundingBox(); ng.computeBoundingSphere(); return ng; };
    o.geometry=mk(keep);
    const top=new THREE.Mesh(compact(cut),c.M.paint), under=new THREE.Mesh(top.geometry,new THREE.MeshStandardMaterial({color:0x1a1b1e,roughness:.8,metalness:.1,side:THREE.BackSide}));
    [top,under].forEach(m=>{ m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.name=o.name+'_hood'; });
    o.parent.add(hood); hood.add(top,under);
  });
  if(!tris) return;
  c.parts.hood=hood;
  // S58 engine bay from the M4 model (same engine), fitted under the carved bonnet
  try{
    const m4=await M.loadCar('g82'); m4.root.updateMatrixWorld(true);
    const inv4=new THREE.Matrix4().copy(m4.root.matrixWorld).invert(), hb4=new THREE.Box3(), hb2=new THREE.Box3(), eb=new THREE.Group(); eb.name='s58_bay';
    const boxOf=(obj,iv,out)=>obj.traverse(m=>{ if(m.isMesh){ if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); out.union(m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(iv,m.matrixWorld))); } });
    boxOf(m4.parts.hood,inv4,hb4); c.root.updateMatrixWorld(true); boxOf(hood,inv,hb2);
    const s=W/(Math.min(m4.size.x,m4.size.z));
    S58_PARTS.forEach(k=>{ const p=m4.parts[k]; if(!p) return; const cl=p.clone(true); cl.matrix.copy(new THREE.Matrix4().multiplyMatrices(inv4,p.matrixWorld)); cl.matrix.decompose(cl.position,cl.quaternion,cl.scale); cl.name='M4_2024_'+k; eb.add(cl); c.parts[k]=cl; });
    const frame=(car,hb)=>{ const zl=car.size.z>=car.size.x, cc=car.box.getCenter(new THREE.Vector3()), hc=hb.getCenter(new THREE.Vector3());
      const f=zl?new THREE.Vector3(0,0,Math.sign(hc.z-cc.z)||1):new THREE.Vector3(Math.sign(hc.x-cc.x)||1,0,0), hl=zl?hb.max.z-hb.min.z:hb.max.x-hb.min.x;
      return {f,anchor:new THREE.Vector3(hc.x,hb.max.y,hc.z).addScaledVector(f,-hl/2)}; };
    const F4=frame(m4,hb4), F2=frame(c,hb2), inner=new THREE.Group();
    eb.children.slice().forEach(ch=>inner.add(ch)); inner.position.copy(F4.anchor).negate(); eb.add(inner);
    eb.rotation.y=Math.atan2(F2.f.x,F2.f.z)-Math.atan2(F4.f.x,F4.f.z); eb.scale.setScalar(s); eb.position.copy(F2.anchor).y-=.01;
    c.root.add(eb);
  }catch(err){ /* bonnet still opens without the bay */ }
}

/* Under the skin: animated air path — cold air in through the grille/intakes, boost through the charge cooler into the engine, hot exhaust out the back */
const FLOW_DEF=[
  {k:'cold', col:0x58c4ff, n:70, sp:.34, size:.05, pts:[[.3,.32,.46],[.28,.5,.42],[.2,.62,.36],[.08,.62,.31]]},
  {k:'cold', col:0x58c4ff, n:70, sp:.34, size:.05, pts:[[-.3,.32,.46],[-.28,.5,.42],[-.2,.62,.36],[-.08,.62,.31]]},
  {k:'boost',col:0xe8f6ff, n:60, sp:.5,  size:.045,pts:[[.08,.6,.31],[.12,.42,.4],[0,.32,.44],[-.12,.42,.4],[-.04,.66,.3],[0,.7,.22]]},
  {k:'hot',  col:0xff5a1f, n:90, sp:.42, size:.055,pts:[[.1,.55,.24],[.14,.25,.2],[.12,.1,.05],[.14,.1,-.25],[.22,.13,-.44],[.24,.16,-.56]]},
  {k:'hot',  col:0xff5a1f, n:90, sp:.42, size:.055,pts:[[-.1,.55,.24],[-.14,.25,.2],[-.12,.1,.05],[-.14,.1,-.25],[-.22,.13,-.44],[-.24,.16,-.56]]}
];
let FLOW=null, flowT=0;
function dotTex(){ const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.35,'rgba(255,255,255,.55)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,64,64);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; }
function buildFlow(){
  if(!ctl) return; const tex=dotTex(), L=Math.max(ctl.size.x,ctl.size.z), grp=new THREE.Group(); grp.name='vh_flow';
  const lines=FLOW_DEF.map(d=>{
    const curve=new THREE.CatmullRomCurve3(d.pts.map(localPoint),false,'centripetal'), n=d.n, pos=new Float32Array(n*3), off=new Float32Array(n);
    for(let i=0;i<n;i++) off[i]=i/n+Math.random()*.012;
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const m=new THREE.PointsMaterial({color:d.col,map:tex,size:d.size*L/1.6,sizeAttenuation:true,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,toneMapped:false});
    const p=new THREE.Points(g,m); p.renderOrder=5; p.frustumCulled=false; grp.add(p);
    const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,80,L*.006,8,false),new THREE.MeshBasicMaterial({color:d.col,transparent:true,opacity:0,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,toneMapped:false}));
    tube.renderOrder=4; grp.add(tube);
    return {d,curve,pos,off,g,m,tube};
  });
  ctl.root.add(grp); FLOW={grp,lines,k:0};
}
function flowKey(on){ let el=$('.vst-flowkey',S);
  if(!el){ el=document.createElement('div'); el.className='vst-flowkey'; el.setAttribute('aria-hidden','true');
    el.innerHTML='<span><i style="--c:#58c4ff"></i>Cold air in</span><span><i style="--c:#e8f6ff"></i>Boost to engine</span><span><i style="--c:#ff5a1f"></i>Exhaust out</span><span><i style="--c:#ff3b2f"></i>Upgrade zones</span>';
    $('.vst-stage',S).appendChild(el); }
  el.classList.toggle('on',!!on); }
function tickFlow(dt){
  if(!FLOW&&!xrayOn) return; if(xrayOn&&!FLOW) buildFlow(); if(!FLOW) return;
  const goal=xrayOn?1:0; FLOW.k+=(goal-FLOW.k)*Math.min(1,dt*4); if(!xrayOn&&FLOW.k<.01){ FLOW.k=0; FLOW.grp.visible=false; return; } FLOW.grp.visible=true;
  flowT+=dt; const v=new THREE.Vector3(), slow=VH.RM?.25:1;
  FLOW.lines.forEach(l=>{ const n=l.d.n;
    for(let i=0;i<n;i++){ const t=(l.off[i]+flowT*l.d.sp*slow)%1; l.curve.getPointAt(t,v); l.pos[i*3]=v.x; l.pos[i*3+1]=v.y; l.pos[i*3+2]=v.z; }
    l.g.attributes.position.needsUpdate=true; l.m.opacity=.95*FLOW.k; l.tube.material.opacity=.35*FLOW.k; });
  if(XM&&XM.hot){ XM.hot.emissiveIntensity=.55+.45*(.5+.5*Math.sin(flowT*3.2)); }
}

let hotEls=[], HOTS=[];
const hotsVisible=on=>{ $('.vst-hots',S).style.visibility=on?'':'hidden'; };
async function swapCar(){
  const tok=++loadTok, car=carOf(st.car); $('[data-vst-loadname]').textContent=car.n; $('[data-vst-poster]').src=car.img;
  if(!R){ apply(); return; }
  const ld=$('.vst-load',S); ld.hidden=false; S.classList.remove('ready');
  const ring=$('.vst-ring .fg',S), pct=$('.vst-ring b',S); const prog=k=>{ring.style.strokeDashoffset=100-k*100;pct.textContent=Math.round(k*100)+'%'}; prog(0);
  let next; try{ next=await M.loadCar(st.car,{onProgress:prog}); }catch(err){ if(tok===loadTok){ld.hidden=true;VH.toast('Could not load the '+car.n+' model. Check your connection and try again.')} return }
  if(tok!==loadTok) return;
  if(ctl) plinth.car.remove(ctl.root); ctl=next; plinth.car.add(ctl.root); bodyParts=[];
  const box=ctl.box; ctl.root.position.set(-(box.min.x+box.max.x)/2,-box.min.y,-(box.min.z+box.max.z)/2);
  const L=Math.max(ctl.size.x,ctl.size.z), Wd=Math.min(ctl.size.x,ctl.size.z);
  dist0=L*1.85+1.6; tgtY=PH+ctl.size.y*.4; controls.minDistance=L*.6; controls.maxDistance=L*4.4;
  plinth.sh.scale.set(Wd*1.35,L*1.18,1); if(ctl.size.x>ctl.size.z) plinth.sh.scale.set(L*1.18,Wd*1.35,1);
  wire(st.car);
  const kids=ctl.root.children.length===1&&ctl.root.children[0].children.length>1?ctl.root.children[0].children:ctl.root.children;
  if(caps().drop) kids.forEach(o=>{ if(!/wheel|tire|tyre|caliper|brake|corner|disc|hub/i.test(o.name||'')){o.userData.y0=o.position.y;bodyParts.push(o)} });
  const sp=viewPos('q34'); cam.position.copy(sp.p); controls.target.copy(sp.t); $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view==='q34'));
  if(st.car==='g87'){ await carveHood(ctl); if(tok!==loadTok) return; }
  modesReset(); buildPins();
  ld.hidden=true; S.classList.add('ready'); apply(); VH.track('studio_car',{car:st.car});
}
function resize(){ if(!R) return; const r=canvas.getBoundingClientRect(); if(!r.width||!r.height) return; R.setSize(r.width,r.height,false); cam.aspect=r.width/r.height; cam.fov=r.width<r.height?38:30; cam.updateProjectionMatrix();
  if(ctl&&!anim&&!S.classList.contains('touched')){ const v=($('[data-view][aria-pressed="true"]')||{}).dataset?.view||'q34'; const sp=viewPos(v); cam.position.copy(sp.p); controls.target.copy(sp.t); } }
async function boot3d(){
  const fb=$('.vst-fallback',S);
  if(!M.supportsWebGL()){ fb.hidden=false; $('.vst-load',S).hidden=true; S.classList.add('no3d'); return; }
  R=M.makeRenderer(canvas,{preserve:true}); scene=new THREE.Scene(); envD=M.hexEnvironment(R); envL=M.hexEnvironment(R,{light:true});
  cam=new THREE.PerspectiveCamera(30,1,.1,120);
  const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
  controls=new OrbitControls(cam,canvas); controls.enableDamping=true; controls.maxPolarAngle=Math.PI*.49; controls.enablePan=false; controls.zoomSpeed=.8;
  controls.addEventListener('start',()=>{anim=null;spinTo=null;S.classList.add('touched');$$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',false))});
  plinth=makePlinth(2.6); scene.add(plinth.fl,plinth.halo,plinth.g);
  lights.key=new THREE.DirectionalLight(0xffffff,1.1); lights.key.position.set(3,6,4); lights.rim=new THREE.DirectionalLight(0xffffff,.5); lights.rim.position.set(-5,3,-5);
  scene.add(lights.key,lights.rim);
  resize(); new ResizeObserver(resize).observe(canvas); backdrop();
  M.hdrEnvironment?.(R)?.then(t=>{ envD=envL=t; backdrop(); }).catch(()=>{}); // real studio light; hex box stays as the instant fallback
  document.addEventListener('vh:theme',()=>{ if(st.bg==='auto') backdrop(); });
  await swapCar();
  const v=new THREE.Vector3(); let last=performance.now(), fr=0;
  R.setAnimationLoop(now=>{ const dt=Math.min(.05,(now-last)/1000); last=now;
    if(spinning&&!spinTo) plinth.spin.rotation.y+=dt*(SPEEDS.find(s=>s[0]===st.speed)||SPEEDS[1])[2];
    anim&&anim(now); tickModes(dt); tickFlow(dt); controls.update(); R.render(scene,cam); zoomLabel();
    if(!ctl||(++fr&1)) return; const r=canvas.getBoundingClientRect();
    placePins(r,v); });
  VH.track('studio_ready');
}

/* ---------- layout: header offset + keep the Ask VagHaus button clear of Studio controls ---------- */
const setTop=()=>{ const t=Math.round(S.getBoundingClientRect().top+scrollY); S.style.setProperty('--vst-top',t+'px'); };
const fab=()=>{ const r=S.getBoundingClientRect(); document.body.classList.toggle('vst-fabin',r.bottom>innerHeight-110&&r.top<innerHeight*.5); };
setTop(); fab(); addEventListener('resize',()=>{setTop();fab()}); addEventListener('scroll',fab,{passive:true});

setSpin(spinning); renderPanel(); apply(); boot3d();
