// Builds site/assets/js/catalog.js from the live Shopify export (build/products.raw.json).
// Everything is derived from real product titles/descriptions — no invented data.
import fs from 'node:fs';
const raw = JSON.parse(fs.readFileSync(new URL('./products.raw.json', import.meta.url)));

const BRANDS = ['Aero Republic','ARMASPEED','ArmorExtend AE','BC Racing','bootmod3','MST Performance','Ramair','Forge Motorsport','Wagner Tuning','Kline','SOOQOO USA','CMST Tuning','Republic Exhaust','TAKD','Geex Village','Karbel','Robot Craftsman','VLAND','Magic Mount'];
function brandOf(t){
  const s=t.toLowerCase();
  if(/^vaghaus|vaghaus s100|vaghaus idrive/i.test(t)) return 'VagHaus Performance';
  for(const b of BRANDS){ if(s.includes(b.toLowerCase().replace(' ae',''))) return b; }
  if(/^mst\b|\bmst\b/i.test(t)) return 'MST Performance';
  if(/republic exhaust/i.test(t)) return 'Republic Exhaust';
  return 'VagHaus Performance';
}

const CATS = {
  'aero':{n:'Aero & Body Kits',s:'Aero'}, 'carbon':{n:'Carbon Parts',s:'Carbon'}, 'intakes':{n:'Intakes',s:'Intake'},
  'exhausts':{n:'Exhausts',s:'Exhaust'}, 'turbo':{n:'Turbo & Intercoolers',s:'Turbo'}, 'ecu':{n:'ECU Upgrades',s:'ECU'},
  'packages':{n:'Performance Packages',s:'Packages'}, 'suspension':{n:'Suspension',s:'Suspension'}, 'brakes':{n:'Brakes',s:'Brakes'},
  'wheels':{n:'Wheels',s:'Wheels'}, 'tyres':{n:'Tyres',s:'Tyres'}, 'ethanol':{n:'Ethanol & Flex-fuel',s:'Ethanol'},
  'lighting':{n:'Lighting',s:'Lighting'}, 'interior':{n:'Interior',s:'Interior'}, 'accessories':{n:'Accessories',s:'Accessories'}, 'dot':{n:'DOT',s:'DOT'}
};
function catsOf(t,d){
  const s=t.toLowerCase(), out=[];
  const add=c=>{ if(!out.includes(c)) out.push(c); };
  if(t.trim()==='DOT') add('dot');
  if(/ethanol|methanol|\be9[05]\b|\be100\b/.test(s)) add('ethanol');
  if(/performance package/.test(s)) add('packages');
  if(/bootmod3|\btune\b|software|idrive|ots maps|flash adapter/.test(s)) add('ecu');
  if(/intercooler|turbo inlet|turbo intake|recirculating valve|atmospheric valve/.test(s)) add('turbo');
  if(/downpipe|exhaust|cat-back|catback|catalyst|rear section/.test(s)) add('exhausts');
  if(!out.includes('turbo')&&/intake|induction|inlet|air filter|replacement filter/.test(s)) add('intakes');
  if(/coilover|suspension/.test(s)) add('suspension');
  if(/brake kit/.test(s)) add('brakes');
  if(/tail lights|stop light/.test(s)) add('lighting');
  if(/paddle|m1\/m2 buttons|seat covers|display|quickshifter/.test(s)) add('interior');
  if(/oil cooler guard|catch can|strut brace|number plate|obd2|arch guards/.test(s)) add('accessories');
  if(/splitter|front lip|diffuser|spoiler|side skirts|valance|canard|hood|bonnet|fender|grille|widebody|bodykit|body kit|mirror caps|spats|bumper vents|air duct|upper valences|emblem|bumper/.test(s)) add('aero');
  if(/carbon|pre-?preg/.test(s) && (out.includes('aero')||/strut brace|seat covers|exhaust tip|arch guards/.test(s))) add('carbon');
  if(!out.length) add('accessories');
  return out;
}

// chassis + engine code extraction
const EXPAND = { 'G8X':['G80','G81','G82','G83','G87'], 'F8X':['F80','F82','F83','F87'], 'G2X':['G20','G21','G22','G23','G26','G42'] };
function codesOf(t){
  const T=' '+t.replace(/&nbsp;/g,' ').toUpperCase()+' ';
  const ch=new Set(), en=new Set();
  for(const [k,v] of Object.entries(EXPAND)) if(new RegExp('\\b'+k+'\\b').test(T)) v.forEach(x=>ch.add(x));
  (T.match(/\b[GF]\d{2}\b/g)||[]).forEach(x=>ch.add(x));
  (T.match(/\bE(8[27]|9[0-3])\b/g)||[]).forEach(x=>ch.add(x));
  (T.match(/\b[WSCXV]\d{3}\b/g)||[]).forEach(x=>{ if(!/^S\d{3}$/.test(x)||/S20[56]/.test(x)) ch.add(x); });
  (T.match(/\bMK\s?\d(\.5)?\b/g)||[]).forEach(x=>ch.add(x.replace(/\s/,'')));
  (T.match(/\b8[YVPJS](\.5)?\b/g)||[]).forEach(x=>ch.add(x));
  if(/POLO GTI \(6C\)/.test(T)) ch.add('6C');
  if(/RSQ3 SPORTBACK F3/.test(T)) { ch.delete('F3'); ch.add('F3 (RSQ3)'); }
  if(/\bA9[01]\b/.test(T)) ['A90','A91'].forEach(x=>{ if(T.includes(x)) ch.add(x); });
  (T.match(/\b(B38|B48|B58|S58|S55|S65|N55|N13|N20|N26|N63T?U?\d?|S63TU\d?|M133|M139|M270|M274|M260|EA888|EA113|EA211)\b/g)||[]).forEach(x=>en.add(x.replace(/N63TU|N63T\d/,'N63')));
  if(/2\.5 TFSI/.test(T)) en.add('2.5 TFSI');
  if(/S5801/.test(T)) en.add('S58');
  // Remove chassis false-positives that are actually engine codes or sizes
  ['G42'].forEach(()=>{});
  return { ch:[...ch].sort(), en:[...en].sort() };
}
function makesOf(t,codes){
  const s=t.toLowerCase(), m=new Set();
  if(/\bbmw\b|m\d40i|\bm[2-5]\b|x[3-6]m|b58|s58|s55|n55|b48|b38|n13|n63|s63|s65|idrive|g8x|f8x|\bg[0-9]{2}\b|\bf[0-9]{2}\b|e9[0-3]|e82/.test(s)) m.add('BMW');
  if(/\bvw\b|volkswagen|golf|polo|scirocco|tiguan|\bup gti|seat leon|mqb|ea211|ea113|r32/.test(s)) m.add('Volkswagen');
  if(/audi|\brs3\b|\bs3\b|\btt\b|\ba3\b|\ba4\b|\ba5\b|rsq3|\br8\b/.test(s)) m.add('Audi');
  if(/mercedes|amg|w177|c63|a45|a35|cla|g63|m270|m274|m133|a250|a180|a200/.test(s)) m.add('Mercedes-Benz');
  if(/supra|toyota/.test(s) && !/bmw/.test(s)) { m.delete('BMW'); m.add('Toyota'); }
  if(/mini/.test(s)) m.add('MINI');
  if(/supra and z4|supra a90 bmw z4|supra gr z4/.test(s)) m.add('BMW');
  if(/vaghaus performance e|vaghaus e95|methanol/.test(s)) return [];
  return [...m];
}
const MODEL_RX=[['M2',/\bm2\b/i],['M3',/\bm3\b/i],['M4',/\bm4\b/i],['M5',/\bm5\b/i],['M240i',/m240i|\b240i/i],['M340i',/m340i|\b340i/i],['M440i',/440i/i],['M135i',/m135i|135i/i],['M140i',/m140i/i],['X3M',/x3m/i],['X4M',/x4m/i],['X5M',/x5m/i],['X6M',/x6m/i],['Golf R',/golf r\b|golf r32|golf r hatch|gti\/golf r|gti \/ r|golf gti \/ r|gti r s3/i],['Golf GTI',/gti/i],['Polo GTI',/polo gti/i],['Up GTI',/up gti|up 1\.0/i],['Tiguan R',/tiguan/i],['Scirocco',/scirocco/i],['RS3',/rs3/i],['S3',/\bs3\b/i],['TT RS',/tt rs/i],['TT',/\btt\b/i],['R8',/\br8\b/i],['RSQ3',/rsq3/i],['A45',/a45/i],['A35',/a35/i],['CLA45',/cla45/i],['CLA35',/cla35/i],['C63',/c63/i],['G63',/g63/i],['A250',/a250/i]];
const MODEL_CH={'M240i':['G42','F22'],'M340i':['G20','G21'],'M440i':['G22','G23']};
function modelsOf(t){ return MODEL_RX.filter(([n,r])=>r.test(t)).map(([n])=>n); }
function materialOf(t,d){
  const s=(t+' '+d).toLowerCase(), m=[];
  if(/forged carbon/.test(s)) m.push('Forged carbon');
  if(/pre-?preg/.test(s)) m.push('Pre-preg carbon');
  if(/carbon/.test(s) && !m.length) m.push('Carbon fibre');
  if(/titanium/.test(s)) m.push('Titanium');
  if(/inconel/.test(s)) m.push('Inconel');
  if(/stainless/.test(s)) m.push('Stainless steel');
  if(/alumin/.test(s)) m.push('Aluminium');
  if(/silicone/.test(s)) m.push('Silicone');
  if(/abs plastic|\babs\b/.test(s)) m.push('ABS');
  return m;
}
function pn(p, i){
  // Use the store SKU when present; otherwise a VagHaus reference built from the Shopify product id (clearly labelled REF).
  const sku=(p.var[0]&&p.var[0].s)||'';
  if(sku) return {pn:sku, ref:false};
  return {pn:'VH-'+String(p.id).slice(-6), ref:true};
}
const items = raw.map((p,i)=>{
  const title=p.t.replace(/&nbsp;/g,' ').replace(/\s+/g,' ').replace(/ 🔧 SKU: [A-Z0-9-]+/,'').trim();
  const codes=codesOf(title); if(!codes.ch.length){ modelsOf(title).forEach(m=>(MODEL_CH[m]||[]).forEach(c=>codes.ch.push(c))); if(/GXX M240i/i.test(title)) codes.ch.push('G42','G20','G22'); codes.ch=[...new Set(codes.ch)]; }
  const cats=catsOf(title,p.d);
  const prices=p.var.map(v=>v.p);
  const cmp=p.var.map(v=>v.c).filter(Boolean);
  const {pn:partNo,ref}=pn(p,i);
  return {
    id:p.id, h:p.h, t:title, b:brandOf(title), mk:makesOf(title,codes), ch:codes.ch, en:codes.en, c:cats,
    mdl:modelsOf(title), mat:materialOf(title,p.d), p:Math.min(...prices), pmax:Math.max(...prices), cp:cmp.length?Math.max(...cmp):null,
    img:p.img, d:p.d, v:p.var.map(v=>({id:v.id,t:v.t,p:v.p,c:v.c,a:v.a})), pn:partNo, pnRef:ref, date:p.pub,
    uni: /ethanol|methanol|magic mount|quickshifter|brake kit/i.test(title) && !codes.ch.length
  };
});
const out = `/* Generated by build/catalog.mjs from the live VagHaus Performance Shopify catalogue (${items.length} products). Do not edit by hand. */\nwindow.VH_CATS=${JSON.stringify(CATS)};\nwindow.VH_PRODUCTS=${JSON.stringify(items)};\n`;
fs.writeFileSync(new URL('../site/assets/js/catalog.js', import.meta.url), out);
const byCat={}; items.forEach(x=>x.c.forEach(c=>byCat[c]=(byCat[c]||0)+1));
const byMake={}; items.forEach(x=>(x.mk.length?x.mk:['—']).forEach(c=>byMake[c]=(byMake[c]||0)+1));
const byBrand={}; items.forEach(x=>byBrand[x.b]=(byBrand[x.b]||0)+1);
console.log('items',items.length,'\ncats',byCat,'\nmakes',byMake,'\nbrands',byBrand);
console.log('no-chassis', items.filter(x=>!x.ch.length&&!x.en.length).map(x=>x.t).join(' | '));
