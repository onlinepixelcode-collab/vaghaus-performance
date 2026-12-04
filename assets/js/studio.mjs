/* VH-07B · THE STUDIO — 3D build visualiser */
import * as M from './car3d.mjs';
const {THREE}=M; const VH=window.VH; const {$,$$,P,BYH,LS}=VH;
const S=$('#studio'); const canvas=$('#st-canvas'); const panel=$('#st-panel');

/* ---------- options (generic names — no OEM paint trademarks) ---------- */
const PAINTS=[['Graphite','#2a2d31'],['Signal Red','#b3160f'],['Frozen Grey','#6e7379'],['Arctic White','#e8e9ea'],['Midnight Black','#0f1012'],['Track Blue','#1f4fd1'],['Heat Amber','#E0A63A'],['Forest Green','#1f4a35'],['Violet','#5a2ea6'],['Silver','#b9bcc1']];
const FINISH=[['gloss','Gloss'],['satin','Satin'],['matte','Matte']];
const WHEELS=[['Gloss black','#141517',.6],['Gunmetal','#3a3d42',.8],['Bronze','#7a5a32',.85],['Silver','#b5b8bd',.95],['Satin white','#dfe0e1',.3]];
const CALIPERS=[['Signal red','#E1251B'],['Amber','#E0A63A'],['Blue','#2B4BFF'],['Black','#1b1c1f'],['Silver','#a7aaaf']];
const BGS=[['Garage','dark'],['Clean room','light']];
const CARS=[{id:'g82',n:'BMW M4 Competition',c:'G82 · S58',ok:true},{id:'g87',n:'BMW M2',c:'G87 · S58',shop:'chassis.html?c=G87'},{id:'mk8',n:'VW Golf R',c:'MK8 · EA888',shop:'chassis.html?c=MK8'},{id:'8y',n:'Audi RS3',c:'8Y · 2.5 TFSI',shop:'chassis.html?c=8Y'},{id:'w177',n:'Mercedes-AMG A45',c:'W177 · M139',shop:'chassis.html?c=W177'}];
const G8X=p=>p.ch.some(c=>['G80','G82','G83','G87'].includes(c))||p.en.includes('S58');
const pick=c=>P.filter(p=>G8X(p)&&p.c.some(x=>c.includes(x)));
const LISTS={aero:pick(['aero','carbon','lighting']),wheels:P.filter(p=>p.c.includes('wheels')||p.c.includes('tyres')),stance:P.filter(p=>G8X(p)&&p.c.some(x=>['suspension','brakes'].includes(x))),skin:pick(['intakes','ecu','packages','turbo','exhausts','ethanol','accessories','interior'])};

/* ---------- state ---------- */
const def={car:'g82',paint:'#2a2d31',finish:'gloss',roof:true,cf:'gloss',wheel:'#141517',wm:.6,caliper:'#E1251B',drop:0,bg:'dark',xray:false,parts:[]};
let st=Object.assign({},def); const code=location.hash.length>4?VH.readCode(location.hash):null;
if(code){Object.assign(st,code); if(code.parts) st.parts=code.parts.filter(h=>BYH[h]);}
let ctl=null, step=0, R, scene, cam, controls, edges, floorG, bodyParts=[], hot=[];

/* ---------- panel ---------- */
const STEPS=['Car','Paint','Aero & carbon','Wheels','Stance','Under the skin','Summary'];
function sw(list,key,cur,extra=''){return `<div class="swatches" role="radiogroup">${list.map(([n,v])=>`<button class="swatch" role="radio" aria-checked="${cur===v}" data-set="${key}" data-v="${v}" ${extra} title="${n}"><i style="background:${v}"></i><span>${n}</span></button>`).join('')}</div>`}
function seg(list,key,cur){return `<div class="segc" role="radiogroup">${list.map(([v,n])=>`<button role="radio" aria-checked="${cur===v}" data-set="${key}" data-v="${v}">${n}</button>`).join('')}</div>`}
function plist(list,empty){ if(!list.length) return `<div class="notice">${empty}</div>`;
  return `<ul class="st-plist">${list.map(p=>`<li><label class="st-pi"><input type="checkbox" data-part="${p.h}"${st.parts.includes(p.h)?' checked':''}><img src="${VH.img(p.img[0],120)}" alt="" width="56" height="56" loading="lazy"><span><b>${VH.esc(p.t)}</b><em class="mono">${VH.money(p.p)}${p.pmax>p.p?' +':''} · ${VH.esc(p.b)}</em></span></label><a class="mono st-spec" href="product.html?h=${p.h}" target="_blank" rel="noopener" aria-label="Spec sheet for ${VH.esc(p.t)}">SPEC ↗</a></li>`).join('')}</ul>`}
function body(){
  switch(step){
   case 0: return `<p class="st-lead">Pick the car. The BMW M4 G82 is modelled in full 3D; more platforms are on the way.</p><div class="st-cars">${CARS.map(c=>`<button class="st-car" data-car="${c.id}" aria-pressed="${st.car===c.id}" ${c.ok?'':'aria-disabled="true"'}><b>${c.n}</b><span class="mono">${c.c}</span><em class="mono">${c.ok?'3D · ready':'3D model pending'}</em></button>`).join('')}</div><p class="mono st-hon">Generic model of the car type — not a specific customer car.</p>`;
   case 1: return `<h3 class="st-h">Colour</h3>${sw(PAINTS,'paint',st.paint)}<label class="st-cust"><span class="mono">Custom</span><input type="color" value="${st.paint}" data-set="paint" aria-label="Custom paint colour"></label><h3 class="st-h">Finish</h3>${seg(FINISH,'finish',st.finish)}<h3 class="st-h">Backdrop</h3>${seg(BGS,'bg',st.bg)}<p class="mono st-hon">Paint is a visual guide — screens differ. Wraps and paint are arranged with your installer.</p>`;
   case 2: return `<h3 class="st-h">Carbon roof</h3>${seg([[true,'Carbon'],[false,'Body colour']],'roof',st.roof)}<h3 class="st-h">Carbon finish</h3>${seg([['gloss','Gloss'],['matte','Matte'],['forged','Forged']],'cf',st.cf)}<h3 class="st-h">Aero, carbon &amp; lights for G8X <span class="mono">${LISTS.aero.length}</span></h3>${plist(LISTS.aero,'No G8X aero listed right now.')}<p class="mono st-hon">Parts are added to your list and priced live. The 3D model shows colour and carbon finish — not the exact shape of every aftermarket part.</p>`;
   case 3: return `<h3 class="st-h">Wheel finish</h3>${sw(WHEELS.map(w=>[w[0],w[1]]),'wheel',st.wheel)}<h3 class="st-h">Calipers</h3>${sw(CALIPERS,'caliper',st.caliper)}<h3 class="st-h">Wheels &amp; tyres</h3>${plist(LISTS.wheels,'No wheels or tyres listed right now — we source them to order. <a class="red link-u" href="source.html?q=Wheels%20for%20BMW%20G82">Source wheels →</a>')}<p class="mono st-hon">Wheel and caliper colours are a visual preview on the stock wheel design.</p>`;
   case 4: return `<h3 class="st-h">Ride height <span class="mono" id="dropv">−${st.drop} mm</span></h3><input type="range" min="0" max="40" step="5" value="${st.drop}" data-set="drop" aria-label="Visual drop in millimetres" class="st-range"><h3 class="st-h">Suspension &amp; brakes for G8X</h3>${plist(LISTS.stance,'No G8X suspension or brakes listed right now — coilovers, springs and big brake kits are sourced to order. <a class="red link-u" href="source.html?q=Coilovers%20for%20BMW%20G82">Source suspension →</a>')}<p class="mono st-hon">Visual drop only. Real ride height depends on the kit, the setup and an alignment.</p>`;
   case 5: return `<h3 class="st-h">X-ray view</h3>${seg([[false,'Off'],[true,'On']],'xray',st.xray)}<h3 class="st-h">Power, sound &amp; cooling for S58 <span class="mono">${LISTS.skin.length}</span></h3>${plist(LISTS.skin,'Nothing listed.')}<div class="notice">ECU, fuel and ethanol changes affect your engine and warranty. Fit with a qualified workshop.</div>`;
   case 6: return summary();
  }
}
function summary(){
  const items=st.parts.map(h=>BYH[h]).filter(Boolean), total=items.reduce((a,p)=>a+p.p,0);
  const link=location.origin+location.pathname+'#'+VH.buildCode(stateOut());
  return `<div class="st-sum"><div class="row" style="justify-content:space-between"><span class="mono">BUILD · BMW M4 G82</span><span class="mono">${items.length} parts</span></div>
   <dl class="kv"><div><dt>Paint</dt><dd><i class="dot" style="background:${st.paint}"></i>${(PAINTS.find(x=>x[1]===st.paint)||['Custom'])[0]} · ${st.finish}</dd></div><div><dt>Roof</dt><dd>${st.roof?'Carbon · '+st.cf:'Body colour'}</dd></div><div><dt>Wheels</dt><dd>${(WHEELS.find(x=>x[1]===st.wheel)||['Custom'])[0]}</dd></div><div><dt>Calipers</dt><dd>${(CALIPERS.find(x=>x[1]===st.caliper)||['Custom'])[0]}</dd></div><div><dt>Visual drop</dt><dd>${st.drop} mm</dd></div></dl>
   ${items.length?`<ul class="st-sl">${items.map(p=>`<li><span>${VH.esc(p.t)}</span><b class="mono">${VH.money(p.p)}${p.pmax>p.p?'+':''}</b><button class="x" data-part-rm="${p.h}" aria-label="Remove ${VH.esc(p.t)}">✕</button></li>`).join('')}</ul><div class="tot"><span>Parts total</span><b>${VH.money(total)}</b></div><p class="mono st-hon">Prices from the live catalogue. Options marked + have higher-priced variants. Fitting not included.</p>`:'<div class="notice">No parts picked yet — add parts in steps 03–06.</div>'}
   <div class="st-acts">${items.length?'<button class="btn btn-red" data-st="cart">Add all to cart</button>':''}<a class="btn btn-tq" target="_blank" rel="noopener" data-wa="studio" href="${VH.waLink('Hi VagHaus, please quote my Studio build ('+items.length+' parts, '+VH.money(total)+'):\n'+items.map(p=>'• '+p.t).join('\n')+'\n'+link)}">Get a quote on WhatsApp</a>
   <button class="btn" data-st="copy">Copy build link</button><button class="btn" data-st="shot">Save screenshot</button><button class="btn" data-st="saveA">Save as build A</button><button class="btn" data-st="saveB">Save as build B</button>${LS.get('studioA',null)&&LS.get('studioB',null)?'<button class="btn" data-st="cmp">Compare A vs B</button>':''}</div>
   <p class="mono st-code">Build code<br><span>${VH.buildCode(stateOut()).slice(0,42)}…</span></p></div>`;
}
function stateOut(){return {car:st.car,paint:st.paint,finish:st.finish,roof:st.roof,cf:st.cf,wheel:st.wheel,wm:st.wm,caliper:st.caliper,drop:st.drop,bg:st.bg,parts:st.parts}}
function renderPanel(){
  $('.st-steps',S).innerHTML=STEPS.map((s,i)=>`<button role="tab" aria-selected="${i===step}" data-step="${i}"><span class="mono">${String(i+1).padStart(2,'0')}</span>${s}</button>`).join('');
  $('.st-body',S).innerHTML=`<h2 class="h3 st-title"><span class="mono">${String(step+1).padStart(2,'0')} / 07</span>${STEPS[step]}</h2>${body()}`;
  $('.st-prev',S).disabled=step===0; $('.st-next',S).textContent=step===6?'Start again':'Next: '+STEPS[step+1];
  updTotal();
}
function updTotal(){const items=st.parts.map(h=>BYH[h]).filter(Boolean);$('[data-st-total]').textContent=VH.money(items.reduce((a,p)=>a+p.p,0));$('[data-st-n]').textContent=items.length;
  history.replaceState(null,'','#'+VH.buildCode(stateOut()))}

/* ---------- interactions ---------- */
S.addEventListener('click',e=>{
  const t=e.target.closest('[data-step]'); if(t){step=+t.dataset.step;renderPanel();VH.track('studio_step',{step});return}
  if(e.target.closest('.st-prev')){step=Math.max(0,step-1);renderPanel();return}
  if(e.target.closest('.st-next')){if(step===6){if(confirm('Reset this build?')){st=Object.assign({},def,{parts:[]});apply();step=0;renderPanel()}}else{step++;renderPanel()}return}
  const c=e.target.closest('[data-car]'); if(c){const car=CARS.find(x=>x.id===c.dataset.car);if(!car.ok){VH.toast(`${car.n} 3D model pending — showing parts instead`);setTimeout(()=>location.href=car.shop,900)}return}
  const s=e.target.closest('button[data-set]'); if(s){let v=s.dataset.v;if(v==='true')v=true;else if(v==='false')v=false;st[s.dataset.set]=v;if(s.dataset.set==='wheel')st.wm=(WHEELS.find(w=>w[1]===v)||[0,0,.6])[2];apply();renderPanel();return}
  const rm=e.target.closest('[data-part-rm]'); if(rm){st.parts=st.parts.filter(h=>h!==rm.dataset.partRm);renderPanel();return}
  const a=e.target.closest('[data-st]'); if(a) act(a.dataset.st);
  const hs=e.target.closest('[data-hot]'); if(hs){step=+hs.dataset.hot;renderPanel();panel.classList.add('open')}
  if(e.target.closest('[data-st-full]')) full();
  if(e.target.closest('[data-st-ar]')) ar();
  if(e.target.closest('[data-st-panel]')) panel.classList.toggle('open');
});
S.addEventListener('input',e=>{const t=e.target;if(t.dataset.set==='paint'){st.paint=t.value;apply()}if(t.dataset.set==='drop'){st.drop=+t.value;$('#dropv').textContent='−'+st.drop+' mm';apply();updTotal()}});
S.addEventListener('change',e=>{const t=e.target;if(t.dataset.part){const h=t.dataset.part;st.parts=t.checked?[...new Set(st.parts.concat(h))]:st.parts.filter(x=>x!==h);updTotal();VH.track('studio_part',{h,on:t.checked})}if(t.dataset.set==='paint')renderPanel()});
function act(k){
  if(k==='cart'){VH.cart.addMany(st.parts.map(h=>({h})));VH.track('studio_add_all',{n:st.parts.length})}
  if(k==='copy'){const link=location.href;navigator.clipboard?.writeText(link).then(()=>VH.toast('Build link copied'),()=>prompt('Copy your build link',link))}
  if(k==='shot'&&R){R.render(scene,cam);const a=document.createElement('a');a.download='vaghaus-studio-build.png';a.href=R.domElement.toDataURL('image/png');a.click();VH.track('studio_screenshot')}
  if(k==='saveA'||k==='saveB'){const img=R?(R.render(scene,cam),R.domElement.toDataURL('image/jpeg',.7)):'';LS.set(k==='saveA'?'studioA':'studioB',{s:stateOut(),img});VH.toast('Saved as build '+k.slice(-1));renderPanel()}
  if(k==='cmp') compare();
}
function compare(){
  const A=LS.get('studioA',null),B=LS.get('studioB',null); if(!A||!B) return;
  const col=(x,l)=>{const items=x.s.parts.map(h=>BYH[h]).filter(Boolean);return `<div class="st-cc"><span class="eyebrow">Build ${l}</span>${x.img?`<img src="${x.img}" alt="Build ${l} render">`:''}<dl class="kv"><div><dt>Paint</dt><dd><i class="dot" style="background:${x.s.paint}"></i>${x.s.finish}</dd></div><div><dt>Roof</dt><dd>${x.s.roof?'Carbon '+x.s.cf:'Body colour'}</dd></div><div><dt>Drop</dt><dd>${x.s.drop} mm</dd></div><div><dt>Parts</dt><dd>${items.length}</dd></div><div><dt>Total</dt><dd>${VH.money(items.reduce((a,p)=>a+p.p,0))}</dd></div></dl><ul class="st-sl">${items.map(p=>`<li><span>${VH.esc(p.t)}</span></li>`).join('')}</ul><a class="btn btn-sm" href="studio.html#${VH.buildCode(x.s)}" data-load>Load build ${l}</a></div>`};
  const m=$('#st-cmp'); $('.st-cmp-b',m).innerHTML=`<div class="st-cg">${col(A,'A')}${col(B,'B')}</div>`; VH.open('st-cmp');
  $$('[data-load]',m).forEach(a=>a.addEventListener('click',()=>setTimeout(()=>location.reload(),50)));
}
function full(){const el=S;if(!document.fullscreenElement)el.requestFullscreen?.().catch(()=>VH.toast('Fullscreen not available'));else document.exitFullscreen()}
function ar(){
  const glb=new URL('assets/models/m4.glb',location.href).href; const android=/Android/i.test(navigator.userAgent);
  if(android&&location.protocol==='https:'){location.href=`intent://arvr.google.com/scene-viewer/1.2?file=${encodeURIComponent(glb)}&mode=ar_preferred&title=${encodeURIComponent('VagHaus Studio · BMW M4 G82')}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(location.href)};end;`;VH.track('studio_ar')}
  else VH.toast(android?'AR opens on the live https site':'AR works on Android phones today. iPhone AR needs a USDZ model — coming soon.');
}

/* ---------- 3D ---------- */
function apply(){
  document.documentElement.style.setProperty('--st-paint',st.paint);
  S.dataset.bg=st.bg; if(!ctl) return;
  ctl.setPaint(st.paint,st.finish); ctl.setCarbonRoof(st.roof); ctl.setCarbonFinish(st.cf); ctl.setWheel(st.wheel,+st.wm); ctl.setCaliper(st.caliper);
  bodyParts.forEach(o=>o.position.y=o.userData.y0-st.drop/1000*1.0);
  const xr=!!st.xray; ctl.M.paint.transparent=xr; ctl.M.paint.opacity=xr?.12:1; ctl.M.paint.depthWrite=!xr; ctl.M.glass.opacity=xr?.08:.72; ctl.M.black.transparent=xr; ctl.M.black.opacity=xr?.25:1; ctl.M.carbon.transparent=xr; ctl.M.carbon.opacity=xr?.15:1;
  if(edges){edges.mat.opacity=xr?.5:0; edges.lines.forEach(l=>l.visible=xr)}
  [ctl.M.paint,ctl.M.black,ctl.M.carbon].forEach(m=>m.needsUpdate=true);
  const light=st.bg==='light'; if(scene){scene.background=new THREE.Color(light?0xEBEBE8:0x0B0B0C); scene.environment=light?envL:envD; floorG.userData.f.material.color.set(light?0xe4e4e0:0x0c0c0e)}
}
let envD,envL;
async function boot3d(){
  const fb=$('.st-fallback',S);
  if(!M.supportsWebGL()){fb.hidden=false;$('.st-load',S).hidden=true;return}
  R=M.makeRenderer(canvas,{preserve:true}); scene=new THREE.Scene(); envD=M.hexEnvironment(R); envL=M.hexEnvironment(R,{light:true});
  cam=new THREE.PerspectiveCamera(32,1,.1,100); cam.position.set(6.6,2.2,7.4);
  const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
  controls=new OrbitControls(cam,canvas); controls.target.set(0,.6,0); controls.enableDamping=true; controls.minDistance=4.2; controls.maxDistance=13; controls.maxPolarAngle=Math.PI*.49; controls.autoRotate=!VH.RM; controls.autoRotateSpeed=.6;
  controls.addEventListener('start',()=>{controls.autoRotate=false;S.classList.add('touched')});
  floorG=M.floor(); scene.add(floorG);
  const key=new THREE.DirectionalLight(0xffffff,1.1); key.position.set(3,6,4); scene.add(key);
  try{ ctl=await M.loadCar('g82',{onProgress:k=>{$('.st-load b',S).textContent=Math.round(k*100)+'%'}}); }catch(e){fb.hidden=false;$('.st-load',S).hidden=true;return}
  scene.add(ctl.root);
  edges=M.addEdges(ctl,{color:0x8fb0ff}); edges.setDraw(1); edges.mat.opacity=0; edges.mat.transparent=true; edges.lines.forEach(l=>l.visible=false);
  ctl.root.traverse(o=>{ if(o.parent===ctl.root||o.parent?.isScene){ if(!/wheels|tire|caliper|brakedisc|brake/i.test(o.name||'')){o.userData.y0=o.position.y;bodyParts.push(o)} } });
  $('.st-load',S).hidden=true; S.classList.add('ready'); apply();
  // hotspots
  const H=[['bumper_F',2,'Front aero'],['roof_carbon',2,'Carbon roof'],['wheels_m_black',3,'Wheels & calipers'],['exhaust_double_straight',5,'Exhaust & engine'],['sideskirt',4,'Stance']];
  const hl=$('.st-hots',S); hl.innerHTML=H.map(([n,s,l],i)=>`<button class="st-hot" data-hot="${s}" aria-label="${l}"><i></i><span>${l}</span></button>`).join(''); hot=$$('.st-hot',hl);
  const v=new THREE.Vector3();
  const resize=()=>{const r=canvas.getBoundingClientRect();R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.fov=r.width<r.height?46:32;cam.updateProjectionMatrix()}; resize(); new ResizeObserver(resize).observe(canvas);
  (function loop(){requestAnimationFrame(loop);controls.update();R.render(scene,cam);
    const r=canvas.getBoundingClientRect(); H.forEach(([n],i)=>{const a=M.anchor(ctl,n,v);if(!a){hot[i].hidden=true;return}a.project(cam);hot[i].style.transform=`translate(${(a.x*.5+.5)*r.width}px,${(-a.y*.5+.5)*r.height}px)`;hot[i].hidden=a.z>1})})();
  VH.track('studio_ready');
}
renderPanel(); apply(); boot3d();
