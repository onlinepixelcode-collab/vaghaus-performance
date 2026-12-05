/* VH-01 HOME — drift intro, Ignition→Build hero, fitment, platforms, bento, torch, turntable, X-ray */
const VH=window.VH; const {$,$$,RM,FINE,P}=VH;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), seg=(p,a,b)=>clamp((p-a)/(b-a)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lerp=(a,b,t)=>a+(b-a)*t;
const isDark=()=>VH.theme()==='dark';
let THREEmod=null; async function three(){ if(!THREEmod) THREEmod=await import('./car3d.mjs'+new URL(import.meta.url).search); return THREEmod; }

/* ================= 5.7 DRIFT INTRO ================= */
function drift(){
  const d=$('#drift'); if(d) d.remove(); return Promise.resolve(); // drifting-car intro switched off
  VH.LS.set('drift',true); d.hidden=false; document.documentElement.style.overflow='hidden';
  const cv=$('canvas',d), x=cv.getContext('2d'); const dpr=Math.min(2,devicePixelRatio); let W,H;
  const size=()=>{W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}; size();
  const car=new Image(); car.src='assets/img/m4-top-sm.webp';
  return new Promise(res=>{
    let done=false; const end=()=>{if(done)return;done=true;d.classList.add('out');document.documentElement.style.overflow='';setTimeout(()=>{d.remove();res()},500)};
    $('.drift-skip',d).onclick=end; addEventListener('keydown',function k(e){if(e.key==='Escape'){end();removeEventListener('keydown',k)}});
    const T=2300, t0=performance.now(); const marks=[]; const mark=isDark()?'rgba(245,245,244,.16)':'rgba(14,15,17,.22)';
    // path: enters bottom-left, sweeps a drifting arc through centre, exits right
    const path=t=>{const a=lerp(-0.2,1.15,t);return {x:W*a,y:H*(.72-.38*Math.sin(Math.PI*clamp(t*1.1))+.08*Math.sin(t*9))}};
    function frame(now){
      const t=clamp((now-t0)/T); x.clearRect(0,0,W,H);
      const p=path(t), q=path(clamp(t+.01)); const dir=Math.atan2(q.y-p.y,q.x-p.x); const slip=.55*Math.sin(Math.PI*clamp(t*1.25));
      const ang=dir+slip; const L=Math.min(W,H)*.32, Wd=L*.42;
      // rear wheels positions → tyre marks
      const rx=-L*.33; [-1,1].forEach(s=>{const wx=p.x+Math.cos(ang)*rx-Math.sin(ang)*s*Wd*.42, wy=p.y+Math.sin(ang)*rx+Math.cos(ang)*s*Wd*.42; marks.push([wx,wy,s])});
      x.lineCap='round'; x.strokeStyle=mark; x.lineWidth=Wd*.16;
      [-1,1].forEach(s=>{x.beginPath();let f=true;for(const m of marks){if(m[2]!==s)continue;f?x.moveTo(m[0],m[1]):x.lineTo(m[0],m[1]);f=false}x.stroke()});
      // wordmark fades in, burnt into the marks
      const wm=seg(t,.45,.9); if(wm>0){x.save();x.globalAlpha=wm;x.fillStyle=isDark()?'#F5F5F4':'#0E0F11';x.font=`italic 900 ${Math.min(W*.13,170)}px Archivo, Arial Black, sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('VAG',W/2-Math.min(W*.13,170)*1.05,H/2);x.fillStyle='#E1251B';x.fillText('HAUS',W/2+Math.min(W*.13,170)*.95,H/2);x.restore()}
      if(car.complete&&t<1){x.save();x.translate(p.x,p.y);x.rotate(ang-Math.PI/2);x.drawImage(car,-Wd/2,-L/2,Wd,L);x.restore()}
      if(t<1&&!done) requestAnimationFrame(frame); else setTimeout(end,250);
    }
    requestAnimationFrame(frame);
  });
}

/* ================= 5.1 HERO ================= */
function hero(){
  const sec=$('#hero'); if(!sec) return;
  if(RM){ sec.classList.add('rm'); return; }
  const stage=$('.hero-stage',sec), hcs=$$('.hc',sec), hud=$('.hud-stage',sec), dims=$('.hero-dims',sec), dy=$('#hdyp'), dyt=$('#hdyt'), labels=$('.hero-labels',sec);
  const fb={lines:$('.hf-lines',sec),photo:$('.hf-photo',sec),rear:$('.hf-rear',sec)};
  [dy,dyt].forEach(pth=>{const L=pth.getTotalLength();pth.style.strokeDasharray=pth===dyt?'5 7':L;pth.dataset.len=L});
  const names=['DARK','BLUEPRINT','EXPLODE','ASSEMBLE','RUN'];
  let p=0, gl=null;
  const fbLabels=[['01','Aero & body kits','category.html?c=aero',.25,.66],['02','Carbon parts','category.html?c=carbon',.73,.355],['03','Intakes','category.html?c=intakes',.29,.45],['04','Turbo & intercoolers','category.html?c=turbo',.23,.6],['05','Exhausts','category.html?c=exhausts',.76,.52],['06','Wheels & tyres','category.html?c=wheels',.48,.64],['07','ECU upgrades','ecu.html',.62,.44]];
  labels.innerHTML=fbLabels.map(l=>`<a class="hl" href="${l[2]}" style="--x:${l[3]*100}%;--y:${l[4]*100}%"><i></i><span><b>${l[0]}</b>${l[1]}</span></a>`).join('');
  const lab=$$('.hl',labels);
  // label layout: fan labels out to the left/right columns with leader lines
  const side=[0,1,1,0,1,0,0];
  function layoutLabels(points){ // points: [{x,y}] in px within stage (or null)
    const r=stage.getBoundingClientRect(); let li=0, ri=0;
    lab.forEach((a,i)=>{const pt=points[i]; if(!pt){a.style.opacity=0;return}
      const right=side[i], mob=r.width<620, lw=mob?118:180; const col=mob?(right?r.width-lw-8:8):(right?r.width*.80:r.width*.06); const row=r.height*(mob?(.15+(right?ri++:li++)*.07):(.16+(right?ri++:li++)*.12));
      a.style.setProperty('--lx',col+'px'); a.style.setProperty('--ly',row+'px'); a.style.setProperty('--px',pt.x+'px'); a.style.setProperty('--py',pt.y+'px');
      const ox=right?0:lw, dx=pt.x-(col+ox), dyy=pt.y-(row+14); a.style.setProperty('--len',Math.hypot(dx,dyy)+'px'); a.style.setProperty('--ang',Math.atan2(dyy,dx)+'rad'); a.style.setProperty('--ox',ox+'px');
    });
  }
  function update(){
    const r=sec.getBoundingClientRect(); const total=sec.offsetHeight-innerHeight; p=clamp(-r.top/total);
    const st=p<.16?0:p<.34?1:p<.56?2:p<.76?3:4;
    hud.textContent=`STAGE 0${st+1} / 05 · ${names[st]}`;
    hcs.forEach((h,i)=>{const on=i===st;h.classList.toggle('on',on)});
    sec.style.setProperty('--hex',seg(p,0,.14)); sec.style.setProperty('--p',p);
    dims.style.opacity=seg(p,.18,.26)*(1-seg(p,.34,.4));
    const dk=seg(p,.8,.97); dy.style.strokeDashoffset=dy.dataset.len*(1-dk); dyt.style.opacity=dk; $('.hero-dyno',sec).style.opacity=seg(p,.78,.82);
    const ex=ease(seg(p,.36,.47))*(1-ease(seg(p,.54,.64)));
    labels.style.opacity=seg(p,.42,.47)*(1-seg(p,.53,.57)); labels.style.pointerEvents=labels.style.opacity>.5?'auto':'none';
    $('.hero-scroll',sec).style.opacity=1-seg(p,0,.04);
    if(gl) gl(p,ex); else {
      // image fallback
      fb.lines.style.clipPath=`inset(0 ${100-seg(p,.16,.32)*100}% 0 0)`; fb.lines.style.opacity=1-seg(p,.66,.76);
      fb.photo.style.opacity=Math.max(1-seg(p,.1,.2),seg(p,.58,.72)*(1-seg(p,.8,.88))); fb.photo.style.transform=`scale(${1+ex*.04})`;
      fb.rear.style.opacity=seg(p,.82,.9);
      const rr=fb.lines.getBoundingClientRect(), sr=stage.getBoundingClientRect();
      layoutLabels(fbLabels.map(l=>({x:rr.left-sr.left+l[3]*rr.width,y:rr.top-sr.top+l[4]*rr.height})));
    }
  }
  addEventListener('scroll',update,{passive:true}); addEventListener('resize',update); update();
  // WebGL upgrade on capable devices
  three().then(async M=>{
    if(!M.supportsWebGL()||document.documentElement.classList.contains('lowpower')) return;
    const {THREE}=M; const canvas=$('.hero-canvas',sec); const R=M.makeRenderer(canvas,{alpha:true});
    const scene=new THREE.Scene(); const cam=new THREE.PerspectiveCamera(34,1,.1,100);
    scene.environment=M.hexEnvironment(R); scene.environmentIntensity=0;
    const ceil=M.hexCeiling(); scene.add(ceil.mesh); const fl=M.floor({light:!isDark()}); scene.add(fl);
    const flTheme=()=>{const l=!isDark();fl.userData.f.material.color.set(l?0xe9e9e6:0x0c0c0e);fl.userData.f.material.roughness=l?.35:.16;fl.userData.f.material.metalness=l?0:.2;fl.userData.sh.material.opacity=l?.55:.9;ceil.mesh.visible=!l;fl.userData.f.visible=!l}; flTheme(); document.addEventListener("vh:theme",flTheme);
    const key=new THREE.DirectionalLight(0xffffff,0); key.position.set(2,6,3); scene.add(key);
    const glow=new THREE.PointLight(0xff7a2a,0,4,2); glow.position.set(0,.35,-2.6); scene.add(glow);
    let car; try{ car=await M.loadCar(M.HERO_CAR); }catch(e){ console.warn('3D unavailable, using renders'); return; }
    car.setPaint('#E1251B','gloss','solid');
    { const h=$('[data-hud-car]',sec); if(h) h.textContent=car.spec.label.toUpperCase(); }
    car.root.position.y=0; scene.add(car.root);
    const edges=M.addEdges(car,{color:isDark()?0xdfe3ff:0x1a1c22}); const ex=M.explodeController(car);
    document.addEventListener('vh:theme',()=>{edges.mat.color.set(isDark()?0xdfe3ff:0x1a1c22)});
    const solids=[]; car.root.traverse(o=>{if(o.isMesh&&!o.userData.edge){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(!solids.includes(m))solids.push(m)})}});
    const clip=new THREE.Plane(new THREE.Vector3(0,0,-1),-3); solids.forEach(m=>{m.clippingPlanes=[clip];m.needsUpdate=true});
    const anchors=car.labels.map(l=>l[3]); const v=new THREE.Vector3();
    sec.classList.add('webgl');
    const keys=[[0,40,8,10.5],[.3,30,13,9.2],[.5,48,24,11.8],[.72,34,9,8.6],[.9,214,7,8.4],[1,226,6,7.8]];
    function camAt(p){let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;const a=keys[i],b=keys[i+1];const t=ease(seg(p,a[0],b[0]));
      const az=lerp(a[1],b[1],t)*Math.PI/180, el=lerp(a[2],b[2],t)*Math.PI/180, r=lerp(a[3],b[3],t);
      const k=portrait?fitK:wideK; cam.position.set(Math.sin(az)*Math.cos(el)*r*k,Math.sin(el)*r*k+.5,Math.cos(az)*Math.cos(el)*r*k); cam.lookAt(0,portrait?.1:.62,0)}
    let W=0,H=0,portrait=false,fitK=1,wideK=1; const carLen=(()=>{const sz=new THREE.Box3().setFromObject(car.root).getSize(new THREE.Vector3());return Math.max(sz.x,sz.z)||4.5})();
    const resize=()=>{const r=stage.getBoundingClientRect();W=r.width;H=r.height;portrait=W<H;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=portrait?62:34;
      if(portrait){const th=Math.tan(cam.fov*Math.PI/360)*cam.aspect; fitK=Math.min(1.1,Math.max(.6,(carLen*.95)/(1.84*th)/10.5));} if(portrait) cam.setViewOffset(W,H,0,H*.13,W,H); else { /* landscape: bigger car in the empty right half, clear of the headline */ const wide=clamp((W/H-1.05)/.6); wideK=1-.24*wide; cam.setViewOffset(W,H,-W*.25*wide,H*.12*wide,W,H); } cam.updateProjectionMatrix()}; resize(); addEventListener('resize',resize);
    let cur=0, curEx=0, visible=true; new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(sec);
    gl=(pp,exk)=>{ cur=pp; curEx=exk; };
    function loop(t){ requestAnimationFrame(loop); if(!visible) return;
      const pp=cur; const ig=ease(clamp((t-tIgn)/2200)); ceil.set(Math.max(ig*.55,seg(pp,0,.14))*1.05); scene.environmentIntensity=lerp(isDark()?.05:.75,1,Math.max(ig*.3,seg(pp,.02,.16)));
      const intro=1-seg(pp,.1,.2); key.intensity=Math.max(intro,seg(pp,.56,.72))*1.2;
      edges.mat.opacity=seg(pp,.16,.2)*(1-seg(pp,.7,.8)); edges.setDraw(seg(pp,.16,.32));
      ex.set(curEx);
      clip.constant=pp<.4?lerp(3.2,-3,ease(seg(pp,.1,.22))):lerp(-3,3.2,ease(seg(pp,.58,.74))); fl.userData.sh.material.opacity=isDark()?.9:.5*Math.max(intro,seg(pp,.6,.76)); // solids materialise front→back
      const g=seg(pp,.82,.95); car.setTipsGlow(g*(0.85+Math.sin(t*.012)*.15)); glow.intensity=g*6;
      camAt(pp+Math.sin(t*.0004)*.002);
      R.render(scene,cam);
      // labels
      const pts=anchors.map(n=>{const a=M.anchor(car,n,v);if(!a)return null;a.project(cam);return {x:(a.x*.5+.5)*W,y:(-a.y*.5+.5)*H}}); if(labels.style.opacity>0) layoutLabels(pts);
    }
    let tIgn=performance.now(); requestAnimationFrame(loop); update();
  }).catch(()=>{});
}

/* ================= 6.1 FITMENT BAR ================= */
function fitbar(){
  const slot=$('[data-fitform]'); if(!slot) return; slot.innerHTML=VH.fitmentForm('hf',true); VH.bindFitmentForm($('#hf'),()=>{location.href='shop.html?fit=1'});
  const Q=[['Volkswagen','Golf R','MK8'],['Volkswagen','Golf GTI','MK7/MK7.5'],['Audi','RS3','8Y'],['Audi','S3','8V'],['BMW','M3','G80'],['BMW','M4','G82'],['BMW','M2','G87'],['Mercedes-Benz','A45 AMG','W177'],['Mercedes-Benz','CLA45 AMG','C118']];
  const qs=$('[data-fb-quick]'); if(qs){ const car=([mk,md,ch])=>{const g=((VH.VEHICLES[mk]||{})[md]||[]).find(x=>x[0]===ch);return g?{make:mk,model:md,ch,en:g[1],year:''}:null};
    qs.innerHTML=Q.map((q,i)=>{const c=car(q);if(!c)return'';const n=P.filter(p=>VH.fit(p,c)==='ok').length;return `<button type="button" class="fb-chip" data-q="${i}"><b>${VH.esc(q[1])}</b><span class="mono">${VH.esc(q[2])}</span><i class="mono">${n}</i></button>`}).join('');
    qs.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const c=car(Q[+b.dataset.q]);if(c){VH.garage.add(c);VH.toast&&VH.toast(c.model+' '+c.ch+' set as your car')}}); }
  const a=$('[data-fb-active]'); const upd=()=>{const c=VH.garage.active();a.innerHTML=c?`Shopping for: <b style="color:var(--h)">${VH.esc(VH.garage.label(c))}</b> · <a class="red link-u" href="shop.html?fit=1">${P.filter(p=>VH.fit(p,c)==='ok').length} parts fit →</a>`:''}; upd(); document.addEventListener('vh:garage',upd);
}

/* ================= PLATFORMS + BENTO ================= */
function platforms(){
  const el=$('#plats'); if(!el) return; $$('[data-count-all]').forEach(e=>e.textContent=P.length);
  const D=[['Volkswagen','volkswagen.html','MK8','Golf R · GTI · Polo GTI · Tiguan R','vw','2022 Golf R'],['Audi','audi.html','8Y','RS3 · S3 · TT RS · R8','audi','RS3 sedan'],['BMW','bmw.html','G82','M2 · M3 · M4 · M340i · X5M','bmw','M4 CSL'],['Mercedes-Benz','mercedes.html','W177','A35 · A45 · CLA45 · C63','mercedes','AMG coupé']];
  el.innerHTML=D.map(([mk,h,code,models,ph,cap],i)=>{const list=P.filter(p=>p.mk.includes(mk));
    return `<a class="plat rv" href="${h}" data-cursor="view" style="transition-delay:${i*80}ms"><img class="plat-ph" src="assets/img/photo-${ph}.jpg" alt="${cap}" loading="lazy" width="1100" height="733"><span class="plat-code mono">${code}</span><div class="plat-in"><span class="mono">VH-03.${i+1}</span><h3 class="h2">${mk==='Mercedes-Benz'?'Mercedes&#8209;Benz':mk}</h3><p class="mono">${models}</p><span class="plat-n mono">${list.length} parts <i aria-hidden="true">→</i></span></div></a>`}).join('');
  el.insertAdjacentHTML('afterend','<div class="plat-dots" aria-hidden="true">'+D.map((_,i)=>`<i${i?'':' class="on"'}></i>`).join('')+'</div>');
  const dots=[...el.nextElementSibling.children]; el.addEventListener('scroll',()=>{const w=el.firstElementChild.offsetWidth+12;const k=Math.round(el.scrollLeft/w);dots.forEach((d,j)=>d.classList.toggle('on',j===k))},{passive:true});
  el.querySelectorAll('.rv').forEach(VH.observe);
  const b=$('#bento'); if(!b) return;
  const SYSD={aero:'Splitters, diffusers, wings and full kits.',intakes:'Cold-air intakes and induction upgrades.',exhausts:'Cat-back, downpipes and valved systems.',ecu:'Flash tunes, piggybacks and tuning tools.',carbon:'Carbon trim, covers and body panels.',turbo:'Turbos, intercoolers and charge pipes.',ethanol:'Flex-fuel kits, pumps and injectors.',suspension:'Coilovers, springs, arms and braces.'};
  const C=['aero','intakes','exhausts','ecu','carbon','turbo','ethanol','suspension'];
  const PH={aero:'sys-aero.jpg',intakes:'sys-intakes.jpg',exhausts:'sys-exhausts.jpg',ecu:'photo-ecu.jpg',carbon:'sys-carbon.jpg',turbo:'sys-turbo.jpg',ethanol:'sys-ethanol.jpg',suspension:'sys-suspension.jpg'};
  const SD=C.map(c=>{const list=P.filter(p=>p.c.includes(c));const withImg=list.filter(p=>p.img[0]);const pick=withImg[0]||{img:[]};
    const pr=list.map(p=>Number(p.p)).filter(v=>v>0);const from=pr.length?Math.min(...pr):0;
    const bc=new Map();list.forEach(p=>p.b&&bc.set(p.b,(bc.get(p.b)||0)+1));const brands=[...bc].sort((x,y)=>y[1]-x[1]).slice(0,3).map(x=>x[0]);
    return {c,list,pick,thumbs:withImg.slice(1,4),from,brands,href:c==='ecu'?'ecu.html':c==='ethanol'?'ethanol.html':`category.html?c=${c}`};});
  const n2=i=>String(i+1).padStart(2,'0');
  b.className='sx';
  b.innerHTML=`<div class="sx-stage">${SD.map((d,i)=>`<a class="sx-panel${i?'':' on'}" href="${d.href}" tabindex="-1" aria-hidden="true" data-i="${i}">
      <span class="sx-big">${n2(i)}</span>
      <span class="sx-img"><img src="assets/img/${PH[d.c]}" alt="" loading="lazy" width="1400" height="933"></span>
      ${d.thumbs.length?`<span class="sx-th">${d.thumbs.map(t=>`<img src="${VH.img(t.img[0],160)}" alt="" loading="lazy" width="80" height="80">`).join('')}</span>`:''}
      <span class="sx-meta"><span class="mono sx-k">System ${n2(i)} / 08</span><b class="sx-t">${VH.catName(d.c)}</b><span class="sx-d">${SYSD[d.c]||''}</span>
      <span class="sx-facts"><span><small class="mono">Parts</small>${d.list.length}</span>${d.from?`<span><small class="mono">From</small>${VH.money(d.from)}</span>`:''}${d.brands.length?`<span class="sx-br"><small class="mono">Top brands</small>${d.brands.map(VH.esc).join(' · ')}</span>`:''}</span>
      <span class="sx-cta">Shop ${VH.esc(VH.catName(d.c).toLowerCase())} <i>→</i></span></span>
    </a>`).join('')}</div>
    <ol class="sx-list">${SD.map((d,i)=>`<li><a class="sx-row rv${i?'':' on'}" href="${d.href}" data-i="${i}" style="transition-delay:${i*50}ms">
      <span class="sx-n mono">${n2(i)}</span><span class="sx-ti"><img src="assets/img/${PH[d.c]}" alt="" loading="lazy" width="112" height="112"></span>
      <span class="sx-name"><b>${VH.catName(d.c)}</b><small>${SYSD[d.c]||''}</small></span><span class="sx-c mono">${d.list.length} parts</span><span class="sx-ar" aria-hidden="true">→</span></a></li>`).join('')}</ol>`;
  const panels=$$('.sx-panel',b), rows=$$('.sx-row',b); let cur=0, timer=null;
  const show=i=>{if(i===cur)return;cur=i;panels.forEach((p,j)=>p.classList.toggle('on',j===i));rows.forEach((r,j)=>r.classList.toggle('on',j===i))};
  const stop=()=>{clearInterval(timer);timer=null};
  rows.forEach((r,i)=>{r.addEventListener('mouseenter',()=>{stop();show(i)});r.addEventListener('focus',()=>{stop();show(i)})});
  if(!RM&&matchMedia('(min-width:901px)').matches){ let seen=false; new IntersectionObserver(en=>{const v=en[0].isIntersecting; if(v&&!seen){seen=true;timer=setInterval(()=>show((cur+1)%SD.length),3600)} if(!v)stop()},{threshold:.4}).observe(b); }
  b.querySelectorAll('.rv').forEach(VH.observe);
}

/* ================= 5.3 TORCH ================= */
function torch(){
  const sec=$('#torch'); if(!sec) return; const st=$('.torch-stage',sec), spotsEl=$('.torch-spots',sec), list=$('[data-torch-list]',sec), det=$('[data-torch-detail]',sec);
  // positions are fractions of the cropped Turbo S render (ts-rear-crop.webp, 1600x860)
  const S=[['Rear wing','Swan-neck wings, spoilers and lips','aero',.15,.32],['Engine lid','ECU tunes and performance packages','ecu',.315,.30],['Tail lights','LED and smoked lighting upgrades','lighting',.35,.455],
    ['Exhaust tips','Valved cat-backs, tips and downpipes','exhausts',.082,.65],['Diffuser','Carbon and gloss-black rear diffusers','aero',.2,.69],['Wheels & brakes','Calipers, discs and forged wheels','brakes',.545,.63],
    ['Side intakes','Intakes, induction kits and filters','intakes',.6,.4],['Side skirts','Skirts, splitters and carbon add-ons','carbon',.72,.62],['Suspension','Coilovers, springs and lowering kits','suspension',.885,.52]];
  const spots=S.map(([lbl,sub,c,x,y])=>({lbl,sub,c,x,y,found:false,list:P.filter(p=>p.c.includes(c)&&p.img&&p.img[0]).sort((a,b)=>b.p-a.p).slice(0,3)}));
  $('[data-total]',sec).textContent=spots.length;
  spotsEl.innerHTML=spots.map((s,i)=>`<button class="tspot" style="left:${s.x*100}%;top:${s.y*100}%" data-i="${i}" aria-label="${VH.esc(s.lbl)}: ${VH.esc(s.sub)}"><i></i><span>${String(i+1).padStart(2,'0')}</span></button>`).join('');
  list.innerHTML=spots.map((s,i)=>`<li><button data-li="${i}"><span class="mono n">${String(i+1).padStart(2,'0')}</span><span class="t"><b>${VH.esc(s.lbl)}</b><small>${VH.esc(VH.catName(s.c))}</small></span><span class="ck" aria-hidden="true"></span></button></li>`).join('');
  const btns=$$('.tspot',spotsEl), rows=$$('[data-li]',list), fEl=$('[data-found]',sec), fBar=$('[data-found-bar]',sec), lx=$('[data-lx]',sec), ly=$('[data-ly]',sec), lights=$('[data-lights]',sec);
  let tx=.5,ty=.5,ax=.5,ay=.5, auto=!FINE, last=0, cur=-1, on=false;
  const setT=(x,y)=>{tx=x;ty=y};
  const box=()=>spotsEl.getBoundingClientRect();
  const pt=e=>{const r=box();setT((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);auto=false;last=performance.now()};
  st.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!e.isPrimary)return;pt(e)});
  st.addEventListener('pointerdown',pt);
  function find(i){const s=spots[i]; if(s.found) return; s.found=true; btns[i].classList.add('found'); rows[i].classList.add('found');
    const n=spots.filter(x=>x.found).length; fEl.textContent=n; fBar.style.transform=`scaleX(${n/spots.length})`;
    if(n===spots.length){sec.classList.add('all-found'); VH.track('torch_all_found',{})}}
  function open(i){const s=spots[i]; cur=i; find(i); setT(s.x,s.y); auto=false; last=performance.now();
    rows.forEach((r,j)=>r.setAttribute('aria-current',String(j===i))); btns.forEach((b,j)=>b.classList.toggle('on',j===i));
    const href=s.c==='ecu'?'ecu.html':`category.html?c=${s.c}`;
    det.hidden=false;
    det.innerHTML=`<div class="td-head"><span class="mono">${String(i+1).padStart(2,'0')} · ${VH.esc(VH.catName(s.c))}</span><button class="x" aria-label="Back to the list" data-td-x>✕</button></div><h3>${VH.esc(s.lbl)}</h3><p>${VH.esc(s.sub)}</p><ul class="tc-list">${s.list.map(p=>`<li><a href="product.html?h=${p.h}"><img src="${VH.img(p.img[0],120)}" alt="" width="52" height="52" loading="lazy"><span>${VH.esc(p.t)}</span><b>${VH.money(p.p)}</b></a></li>`).join('')}</ul><a class="btn btn-sm btn-red" href="${href}">Shop ${VH.esc(VH.catName(s.c).toLowerCase())} →</a>`;
    sec.classList.add('has-detail');
    $('[data-td-x]',det).onclick=()=>{det.hidden=true;sec.classList.remove('has-detail');btns.forEach(b=>b.classList.remove('on'));rows.forEach(r=>r.setAttribute('aria-current','false'));rows[i].focus()};
    VH.track('torch_hotspot',{c:s.c})}
  btns.forEach(b=>{b.addEventListener('focus',()=>{const s=spots[b.dataset.i];setT(s.x,s.y);auto=false;last=performance.now()});b.addEventListener('click',()=>open(+b.dataset.i))});
  rows.forEach(r=>{r.addEventListener('click',()=>open(+r.dataset.li));r.addEventListener('mouseenter',()=>{const s=spots[r.dataset.li];setT(s.x,s.y);auto=false;last=performance.now()})});
  lights.addEventListener('click',()=>{on=!on;sec.classList.toggle('lights-on',on);lights.setAttribute('aria-pressed',String(on));lights.textContent=on?'Turn the lights off':'Turn the lights on'});
  let vis=false; new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sec);
  (function loop(t){requestAnimationFrame(loop);if(!vis)return;
    if(!RM){ if(auto||performance.now()-last>6000){const k=t*.00035;tx=.45+.36*Math.sin(k);ty=.52+.14*Math.sin(k*1.7)}
      ax+=(tx-ax)*.14;ay+=(ty-ay)*.14;}
    const X=RM?tx:ax, Y=RM?ty:ay, sr=st.getBoundingClientRect(), br=box();
    st.style.setProperty('--tx',((br.left-sr.left+X*br.width)/sr.width*100)+'%');st.style.setProperty('--ty',((br.top-sr.top+Y*br.height)/sr.height*100)+'%'); lx.textContent=String(Math.round(clamp(X)*999)).padStart(3,'0'); ly.textContent=String(Math.round(clamp(Y)*999)).padStart(3,'0');
    const r=br; btns.forEach((b,i)=>{const s=spots[i];const d=Math.hypot((s.x-X)*r.width,(s.y-Y)*r.height);const lit=clamp(1-d/200);b.style.setProperty('--lit',lit.toFixed(2));if(lit>.82&&!auto&&performance.now()-last<6000)find(i)});
  })(0);
}

/* ================= 5.6 TURNTABLE ================= */
function turntable(){
  const sec=$('#tt'); if(!sec||!window.VH_BUILDS) return; const B=window.VH_BUILDS.map(window.VH_resolveBuild);
  const list=$('.tt-list',sec), specs=$('.tt-specs',sec), rng=$('#tt-range'), deg=$('.tt-deg',sec); let cur=0, ctl=null, rot=30*Math.PI/180, target=rot, interacting=false;
  list.innerHTML=B.map((b,i)=>`<li><button data-b="${i}" aria-pressed="${i===0}"><span class="tt-sw" style="background:${b.paint}"></span><span><b>${b.name}</b><small class="mono">${b.items.length} parts · ${VH.money(b.total)}</small></span></button></li>`).join('');
  function show(i){cur=i;const b=B[i];sec.style.setProperty('--ttbg',b.bg);$('[data-tt-name]',sec).textContent=b.name;$('[data-tt-sub]',sec).textContent=`${b.car} · ${b.style} · concept`;
    $$('button',list).forEach((x,j)=>x.setAttribute('aria-pressed',j===i));
    const mats=[...new Set(b.items.flatMap(p=>p.mat))].slice(0,3).join(' · ')||'—', brands=[...new Set(b.items.map(p=>p.b))].join(' · ');
    specs.innerHTML=`<div><span>Build total</span><b>${VH.money(b.total)}</b></div><div><span>Fitment</span><b>BMW ${b.chassis} · VIN check</b></div><div><span>Material</span><b>${VH.esc(mats)}</b></div><div><span>Lead time</span><b>Confirmed on order</b></div><div><span>Brands</span><b>${VH.esc(brands)}</b></div><div class="tt-acts"><button class="btn btn-sm btn-red" data-ttadd>Shop the build</button><a class="btn btn-sm" style="color:#fff;border-color:rgba(255,255,255,.4)" href="studio.html#${VH.buildCode({car:'g82',paint:b.paint,finish:b.finish,caliper:b.caliper,wheel:b.wheel,parts:b.items.map(p=>p.h)})}">Open in Studio</a></div>`;
    if(ctl){ctl.setPaint(b.paint,b.finish);ctl.setCaliper(b.caliper);ctl.setWheel(b.wheel)}}
  list.addEventListener('click',e=>{const x=e.target.closest('[data-b]');if(x)show(+x.dataset.b)});
  sec.addEventListener('click',e=>{if(e.target.closest('[data-ttadd]'))VH.cart.addMany(B[cur].items.map(p=>({h:p.h})))});
  rng.addEventListener('input',()=>{target=rng.value*Math.PI/180;interacting=true;deg.textContent=String(rng.value).padStart(3,'0')+'°'});
  rng.addEventListener('change',()=>setTimeout(()=>interacting=false,2500));
  show(0);
  const io=new IntersectionObserver(async es=>{if(!es[0].isIntersecting)return;io.disconnect();
    const M=await three(); if(!M.supportsWebGL()) return; const {THREE}=M;
    const canvas=$('.tt-canvas',sec); const R=M.makeRenderer(canvas,{alpha:true}); const scene=new THREE.Scene(); scene.environment=M.hexEnvironment(R);
    const cam=new THREE.PerspectiveCamera(30,1,.1,100); const disc=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.25,.06,96),new THREE.MeshStandardMaterial({color:0x111214,metalness:.6,roughness:.3})); disc.position.y=-.03; scene.add(disc);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(3.24,.012,8,160),new THREE.MeshBasicMaterial({color:0xE1251B,toneMapped:false})); ring.rotation.x=Math.PI/2; scene.add(ring);
    try{ctl=await M.loadCar('g82')}catch(e){return} const pivot=new THREE.Group(); pivot.add(ctl.root); scene.add(pivot); show(cur);
    sec.classList.add('webgl');
    const resize=()=>{const r=canvas.getBoundingClientRect();R.setSize(r.width,r.height,false);cam.aspect=r.width/r.height;cam.position.set(0,2.1,r.width<700?13:10.5);cam.lookAt(0,.55,0);cam.updateProjectionMatrix()}; resize(); addEventListener('resize',resize);
    let drag=null; canvas.addEventListener('pointerdown',e=>{drag=e.clientX;interacting=true;canvas.setPointerCapture(e.pointerId)}); canvas.addEventListener('pointermove',e=>{if(drag==null)return;target+=(e.clientX-drag)*.008;drag=e.clientX}); canvas.addEventListener('pointerup',()=>{drag=null;setTimeout(()=>interacting=false,2500)});
    let vis=true; new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sec);
    (function loop(){requestAnimationFrame(loop);if(!vis)return;if(!interacting&&!RM)target+=.0025;rot+=(target-rot)*.08;pivot.rotation.y=rot;disc.rotation.y=rot;
      const d=((rot*180/Math.PI)%360+360)%360; if(!interacting){rng.value=d;deg.textContent=String(Math.round(d)).padStart(3,'0')+'°'} R.render(scene,cam)})();
  },{rootMargin:'300px'}); io.observe(sec);
}

/* ================= 5.4 X-RAY ================= */
function xray(){
  const sec=$('#xray'); if(!sec) return; const ph=$('.xr-photo',sec), li=$('.xr-lines',sec), sy=$('.xr-sys',sec), co=$('.xr-callouts',sec), lg=$('.xr-legend',sec), scan=$('.xr-scan',sec), stage=$('.xray-stage',sec);
  const C=[['ECU','S58 engine · twin-turbo I6','ecu.html','ECU upgrades',.236,.528],['Intake','Induction & turbo inlets','category.html?c=intakes','Intakes',.205,.43],['Cooling','Intercooler & radiator','category.html?c=turbo','Turbo & intercoolers',.122,.615],['Brakes','Calipers & discs','category.html?c=brakes','Brakes',.262,.64],['Suspension','Springs & dampers','category.html?c=suspension','Suspension',.759,.594],['Exhaust','Valved systems & tips','category.html?c=exhausts','Exhausts',.907,.614]];
  co.innerHTML=C.map((c,i)=>`<span class="xc" style="--x:${c[4]*100}%;--y:${c[5]*100}%"><i></i><b>${String(i+1).padStart(2,'0')}</b></span>`).join('');
  lg.innerHTML=C.map((c,i)=>`<li><a href="${c[2]}" data-x="${i}"><span class="mono n">${String(i+1).padStart(2,'0')}</span><b>${c[0]}</b><small>${c[1]}</small><em class="mono">${c[3]} →</em></a></li>`).join('');
  const xs=$$('.xc',co), ls=$$('a',lg); let hot=-1;
  ls.forEach((a,i)=>{const on=v=>{xs[i].classList.toggle('hot',v);hot=v?i:(hot===i?-1:hot)};a.addEventListener('mouseenter',()=>on(true));a.addEventListener('mouseleave',()=>on(false));a.addEventListener('focus',()=>on(true));a.addEventListener('blur',()=>on(false))});
  if(RM){sec.classList.add('rm');xs.forEach(x=>x.classList.add('on'));ls.forEach(x=>x.classList.add('on'));return}
  let gl=null;
  function upd(){const r=sec.getBoundingClientRect();const p=clamp(-r.top/(sec.offsetHeight-innerHeight));
    const k=seg(p,.05,.3); scan.style.left=k*100+'%'; scan.style.opacity=k>0&&k<1?1:0;
    if(gl) gl(p); else { ph.style.opacity=1-seg(p,.08,.3); li.style.clipPath=`inset(0 ${100-k*100}% 0 0)`;
      sy.style.opacity=seg(p,.28,.45); sy.style.filter=`drop-shadow(0 0 ${seg(p,.3,.5)*18}px rgba(138,63,252,.6))`; }
    xs.forEach((x,i)=>{const v=p>.42+i*.07;x.classList.toggle('on',v);ls[i].classList.toggle('on',v)})}
  addEventListener('scroll',upd,{passive:true}); upd();
  // 3D upgrade: the M4 turns as you scroll, the body fades to an X-ray shell and each system lights up
  const io=new IntersectionObserver(async es=>{ if(!es[0].isIntersecting) return; io.disconnect();
    const M=await three(); if(!M.supportsWebGL()||document.documentElement.classList.contains('lowpower')) return;
    const {THREE}=M; const canvas=document.createElement('canvas'); canvas.className='xr-canvas'; canvas.setAttribute('aria-hidden','true'); stage.prepend(canvas);
    const R=M.makeRenderer(canvas,{alpha:true}); const scene=new THREE.Scene(); scene.environment=M.hexEnvironment(R);
    const key=new THREE.DirectionalLight(0xffffff,1.1); key.position.set(3,6,4); scene.add(key);
    const cam=new THREE.PerspectiveCamera(26,2.4,.1,100);
    let car; try{ car=await M.loadCar('g82'); }catch(e){ canvas.remove(); return; }
    car.setPaint('#E1251B','gloss'); scene.add(car.root);
    const named=n=>{ if(car.parts[n]) return car.parts[n]; let f=null; car.root.traverse(o=>{ if(!f&&o.name&&o.name.toLowerCase().includes(n)) f=o }); return f; };
    const SYS=[['v8_block','engine','enginecover'],['intake','v8_intake'],['intercooler','radiator'],['brakedisc','caliper'],['strut_f','spring_r','spring'],['exh_muffler_r','exhaust_r','exhaust_double_straight']];
    const COL=[0xE1251B,0x2B6BFF,0x18C8D8,0xFF8A1F,0x8A3FFC,0xE0A63A];
    const sysObjs=SYS.map(ns=>[...new Set(ns.map(named).filter(Boolean))]);
    const owner=new Map(); sysObjs.forEach((objs,i)=>objs.forEach(o=>o.traverse(m=>{ if(m.isMesh&&!owner.has(m)) owner.set(m,i) })));
    const shell=[], sysMats=SYS.map(()=>[]);
    car.root.traverse(o=>{ if(!o.isMesh||o.userData.edge) return; const arr=Array.isArray(o.material); const ms=(arr?o.material:[o.material]).map(m=>m.clone());
      if(owner.has(o)){ const i=owner.get(o); ms.forEach(m=>{ if(m.emissive){ m.emissive.set(COL[i]); m.emissiveIntensity=0; sysMats[i].push(m); } }); }
      else ms.forEach(m=>{ m.transparent=true; m.userData.op=m.opacity; shell.push(m); });
      o.material=arr?ms:ms[0]; });
    const edges=M.addEdges(car,{color:isDark()?0xcfd6ff:0x23262e,angle:30}); edges.setDraw(1);
    document.addEventListener('vh:theme',()=>edges.mat.color.set(isDark()?0xcfd6ff:0x23262e));
    const centres=sysObjs.map(objs=>{ if(!objs.length) return null; const b=new THREE.Box3(); objs.forEach(o=>b.expandByObject(o)); return b.getCenter(new THREE.Vector3()); });
    const box=new THREE.Box3().setFromObject(car.root), size=box.getSize(new THREE.Vector3()), mid=box.getCenter(new THREE.Vector3()); const L=Math.max(size.x,size.z);
    let W=1,H=1,rad=6; const resize=()=>{ const r=stage.getBoundingClientRect(); W=r.width; H=r.height; R.setSize(W,H,false); cam.aspect=W/H;
      const th=Math.tan(cam.fov*Math.PI/360); rad=Math.max((L/.84)/(2*th*cam.aspect),(size.y/.5)/(2*th)); cam.updateProjectionMatrix(); };
    resize(); addEventListener('resize',resize);
    sec.classList.add('webgl'); let P=0, vis=true, glowK=SYS.map(()=>0); new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sec);
    gl=pp=>{P=pp}; const v=new THREE.Vector3();
    (function loop(){ requestAnimationFrame(loop); if(!vis) return; const p=P, k=ease(seg(p,.05,.3));
      const az=(90+ease(p)*300)*Math.PI/180, el=(8+Math.sin(p*Math.PI)*12)*Math.PI/180;
      const rr=rad*(1+.32*Math.abs(Math.cos(az))); cam.position.set(mid.x+Math.sin(az)*Math.cos(el)*rr, mid.y+Math.sin(el)*rr, mid.z+Math.cos(az)*Math.cos(el)*rr); cam.lookAt(mid.x,mid.y*.85,mid.z);
      shell.forEach(m=>{ m.opacity=lerp(m.userData.op,.07,k); m.depthWrite=k<.5; });
      edges.mat.opacity=k*(isDark()?.42:.3);
      sysMats.forEach((ms,i)=>{ const want=(i===hot?2.2:p>.42+i*.07?1.25:0)*k; glowK[i]+=(want-glowK[i])*.12; ms.forEach(m=>m.emissiveIntensity=glowK[i]); });
      R.render(scene,cam);
      centres.forEach((c,i)=>{ if(!c){ xs[i].style.opacity=0; return; } v.copy(c).project(cam); xs[i].style.setProperty('--x',((v.x*.5+.5)*100).toFixed(2)+'%'); xs[i].style.setProperty('--y',((-v.y*.5+.5)*100).toFixed(2)+'%'); });
    })();
    upd();
  },{rootMargin:'400px'}); io.observe(sec);
}

function counters(){ const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,to=+el.dataset.count;const t0=performance.now();
  (function f(t){const k=clamp((t-t0)/1400);el.textContent='+'+Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}),{threshold:.6}); $$('[data-count]').forEach(e=>io.observe(e)); }


/* ================= BEST SELLERS / FEATURED / NEW IN + BRAND WALL ================= */
// Best sellers: order taken from the live store's "Best selling" sort (vaghausperformance.co.za, Dec 2026).
const BEST=['mst-performance-induction-kit-for-3-0-b58-bmw','mst-performance-induction-kit-silicone-hose-for-mercedes-a45-amg-m133','mst-performance-turbo-intake-pipe-for-3-0t-n55-bmw-hybrid','f97-f98-x3m-x4m-engine-oil-cooler-guard','s55-engine-oil-cooler-guard','s58-g8x-engine-oil-cooler-guard','vaghaus-performance-bluetooth-obd2-diagnostic-coding-scanner-bmw-mini','ramair-performance-pleated-induction-kit-bmw-1-2-series-1-5l-b38','armaspeed-carbon-fibre-cold-air-intake-bmw-e90-e92-e93-m3-4-0l-s65-v8','bmw-idrive-6-performance-software-upgrade','mst-performance-induction-kit-and-inlet-pipe-for-mercedes-3-0-twin-turbo-v6','bmw-f8x-g8x-titanium-front-mount-intakes'];
function picks(){
  const rail=$('[data-pk-rail]'); if(!rail) return;
  const ok=p=>p&&p.img&&p.img[0]&&p.p>0;
  const best=BEST.map(h=>P.find(p=>p.h===h)).filter(ok);
  const newest=P.filter(ok).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))).slice(0,12);
  const feat=[]; ['aero','carbon','exhausts','intakes','ecu','turbo','suspension','ethanol','wheels','brakes'].forEach(c=>{P.filter(p=>ok(p)&&p.c.includes(c)&&!feat.includes(p)).sort((a,b)=>b.p-a.p).slice(0,1).forEach(p=>feat.push(p))});
  const L={best:{list:best,all:'shop.html'},feat:{list:feat,all:'shop.html'},new:{list:newest,all:'shop.html?sort=new'}};
  const tabs=$$('[data-pk]'), ind=$('.pk-ind'), all=$('[data-pk-all]'), prog=$('.pk-prog i');
  const moveInd=b=>{if(!ind||!b)return;ind.style.width=b.offsetWidth+'px';ind.style.transform=`translateX(${b.offsetLeft}px)`};
  function show(k){ tabs.forEach(t=>t.setAttribute('aria-selected',String(t.dataset.pk===k))); moveInd(tabs.find(t=>t.dataset.pk===k));
    rail.classList.remove('in'); rail.innerHTML=L[k].list.map((p,i)=>`<div class="pk-item${(k==='best'&&i<3)||k==='new'?' ranked':''}" style="--d:${i*45}ms">${k==='best'&&i<3?`<span class="pk-rank mono">#${i+1} best seller</span>`:k==='new'?'<span class="pk-rank mono">New in</span>':''}${VH.card(p)}</div>`).join('');
    rail.scrollLeft=0; requestAnimationFrame(()=>rail.classList.add('in')); all.href=L[k].all; upd(); }
  const upd=()=>{const m=rail.scrollWidth-rail.clientWidth; if(prog) prog.style.transform=`scaleX(${m>0?Math.max(.08,rail.scrollLeft/m):1})`};
  rail.addEventListener('scroll',upd,{passive:true});
  tabs.forEach(t=>t.addEventListener('click',()=>show(t.dataset.pk)));
  const step=d=>rail.scrollBy({left:d*rail.clientWidth*.8,behavior:RM?'auto':'smooth'});
  $('[data-pk-prev]').onclick=()=>step(-1); $('[data-pk-next]').onclick=()=>step(1);
  addEventListener('resize',()=>moveInd(tabs.find(t=>t.getAttribute('aria-selected')==='true')));
  show('best'); if(VH.refreshFit) VH.refreshFit();
  // brand wall — real logo files listed in LOGOS (assets/img/brands/), otherwise a wordmark
  const LOGOS={};
  const wall=$('[data-brand-wall]'); if(!wall) return;
  const BR=new Map(); P.forEach(p=>{if(!p.b)return;const b=BR.get(p.b)||{n:0,cats:new Set()};b.n++;p.c.forEach(c=>b.cats.add(c));BR.set(p.b,b)});
  const brs=[...BR].sort((a,b)=>b[1].n-a[1].n); const slug=b=>b.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const tile=([b,d])=>`<a class="bw-t" href="shop.html?q=${encodeURIComponent(b)}"><span class="bw-logo">${LOGOS[slug(b)]?`<img src="assets/img/brands/${LOGOS[slug(b)]}" alt="${VH.esc(b)} logo" loading="lazy">`:''}<b>${VH.esc(b)}</b></span><small class="mono">${d.n} part${d.n>1?'s':''} · ${[...d.cats].slice(0,2).map(VH.catName).join(' · ')}</small></a>`;
  const half=Math.ceil(brs.length/2), rows=[brs.slice(0,half),brs.slice(half)];
  wall.innerHTML=rows.map((r,i)=>`<div class="bw-row${i?' rev':''}"><div class="bw-track">${r.map(tile).join('')}${r.map(tile).join('').replace(/<a /g,'<a aria-hidden="true" tabindex="-1" ')}</div></div>`).join('');
}


/* ================= PLAN IT · SEE IT · BUILD IT ================= */
function pbs(){
  const sec=$('.pbx'); if(!sec) return; const ps=$$('.pbx-p',sec), dots=$$('.pbx-steps i',sec), rail=$('.pbx-rail',sec);
  // example list: a real mid-range product (R4k–R30k) from three systems
  const pick=c=>{const l=P.filter(p=>p.c.includes(c)&&p.p>0&&p.img&&p.img[0]);return l.filter(p=>p.p>=4000&&p.p<=30000).sort((a,b)=>b.p-a.p)[0]||l[0]};
  const items=['exhausts','intakes','ecu'].map(pick).filter(Boolean);
  const ul=$('[data-pbs-list]',sec); if(ul){ul.innerHTML=items.map(p=>`<li><a href="product.html?h=${encodeURIComponent(p.h)}"><img src="${VH.img(p.img[0],120)}" alt="" width="48" height="48" loading="lazy"><span><small class="mono">${VH.esc(VH.catName(p.c[0]))}</small>${VH.esc(p.t)}</span><b>${VH.money(p.p)}</b></a></li>`).join('');
    $('[data-pbs-total]',sec).textContent=VH.money(items.reduce((t,p)=>t+p.p,0))}
  const wide=()=>matchMedia('(min-width:981px)').matches;
  let cur=0, user=false;
  const set=(i,scroll)=>{cur=i;ps.forEach((p,k)=>{p.classList.toggle('is-on',k===i)});dots.forEach((d,k)=>d.classList.toggle('on',k<=i));
    if(scroll&&!wide()) rail.scrollTo({left:ps[i].offsetLeft-rail.offsetLeft,behavior:RM?'auto':'smooth'})};
  ps.forEach((p,i)=>{p.addEventListener('mouseenter',()=>{if(wide()){user=true;set(i)}});p.addEventListener('focusin',()=>{user=true;set(i)});
    p.addEventListener('click',e=>{if(!e.target.closest('a,button')){user=true;set(i,true)}})});
  // mobile: the panel in view becomes active
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!wide())set(+e.target.dataset.i)}),{root:rail,threshold:.6}); ps.forEach(p=>io.observe(p));
  // desktop: gentle auto-advance while the section is on screen, until the visitor takes over
  let vis=false; new IntersectionObserver(e=>vis=e[0].isIntersecting,{threshold:.35}).observe(sec);
  if(!RM) setInterval(()=>{if(vis&&!user&&wide()&&!document.hidden)set((cur+1)%3)},4200);
  // paint swatches on the Studio panel
  const car=$('.pbx-car',sec); $$('.pbx-sw button',sec).forEach(b=>b.addEventListener('click',()=>{user=true;$$('.pbx-sw button',sec).forEach(x=>x.classList.toggle('on',x===b));car.style.filter=b.dataset.f}));
  // goal chips cycle, build code follows
  const goals=$$('.pbx-goals span',sec), code=$('[data-pbx-code]',sec), gb=$('.pbx-code b',sec); let g=1;
  if(!RM) setInterval(()=>{if(cur!==0||!vis)return;goals[g].classList.remove('on');g=(g+1)%goals.length;goals[g].classList.add('on');
    gb.firstChild.textContent='VH·'+goals[g].textContent.replace('+','PLUS').toUpperCase()+'·'; code.textContent=Math.random().toString(36).slice(2,6).toUpperCase()},1700);
}

function dyno2(){
  const el=$('[data-dyno2]'); if(!el) return;
  const W=640,H=380,L=56,R=56,T=24,B=44, r0=1000,r1=7200, nm1=900, kw1=500;
  const x=r=>L+(r-r0)/(r1-r0)*(W-L-R), yN=n=>H-B-n/nm1*(H-T-B), yK=k=>H-B-k/kw1*(H-T-B);
  const lerp=(a,b,t)=>a+(b-a)*t, sm=t=>t*t*(3-2*t);
  // torque curves (Nm) by rpm; power = Nm*rpm/9549
  const stockT=r=>r<2750?lerp(330,650,sm((r-1000)/1750)):r<=5500?650:r<=6250?375*9549/r:375*9549/6250*(1-(r-6250)/5200);
  const tunedT=r=>r<3000?lerp(360,790,sm((r-1000)/2000)):r<=5200?790:r<=6000?lerp(790,740,(r-5200)/800):lerp(740,590,(r-6000)/1200);
  const rp=[];for(let r=r0;r<=r1;r+=50)rp.push(r);
  const path=(f,y)=>rp.map((r,i)=>(i?'L':'M')+x(r).toFixed(1)+' '+y(f(r)).toFixed(1)).join(' ');
  const pw=f=>r=>f(r)*r/9549;
  const pk=(f)=>rp.reduce((m,r)=>f(r)>m.v?{r,v:f(r)}:m,{r:0,v:0});
  const sP=pk(pw(stockT)), tP=pk(pw(tunedT));
  let g='';
  for(let n=0;n<=nm1;n+=100){const yy=yN(n);g+=`<line x1="${L}" x2="${W-R}" y1="${yy}" y2="${yy}" class="d2-g"/><text x="${L-10}" y="${yy+4}" class="d2-ax" text-anchor="end">${n}</text>`}
  for(let k=0;k<=kw1;k+=100){g+=`<text x="${W-R+10}" y="${yK(k)+4}" class="d2-ax">${k}</text>`}
  for(let r=1000;r<=7000;r+=1000){const xx=x(r);g+=`<line x1="${xx}" x2="${xx}" y1="${T}" y2="${H-B}" class="d2-g"/><text x="${xx}" y="${H-B+20}" class="d2-ax" text-anchor="middle">${r/1000}k</text>`}
  const tag=(xx,yy,txt,cls)=>`<g class="d2-tag ${cls}" transform="translate(${xx.toFixed(1)} ${yy.toFixed(1)})"><circle r="4"/><text x="8" y="-8">${txt}</text></g>`;
  el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
    <defs><linearGradient id="d2f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E1251B" stop-opacity=".28"/><stop offset="1" stop-color="#E1251B" stop-opacity="0"/></linearGradient></defs>
    ${g}
    <text x="${L-10}" y="${T-8}" class="d2-ax d2-u" text-anchor="end">Nm</text><text x="${W-R+10}" y="${T-8}" class="d2-ax d2-u">kW</text><text x="${(W)/2}" y="${H-6}" class="d2-ax d2-u" text-anchor="middle">Engine speed (rpm)</text>
    <path d="${path(tunedT,yN)} L${x(r1)} ${H-B} L${x(r0)} ${H-B}Z" fill="url(#d2f)" class="d2-area"/>
    <path d="${path(stockT,yN)}" class="d2-l d2-st"/>
    <path d="${path(pw(stockT),yK)}" class="d2-l d2-sp"/>
    <path d="${path(tunedT,yN)}" class="d2-l d2-tt"/>
    <path d="${path(pw(tunedT),yK)}" class="d2-l d2-tp"/>
    ${tag(x(4000),yN(790),'790 Nm','t')}${tag(x(tP.r),yK(tP.v),'465 kW','t')}${tag(x(4000),yN(650),'650 Nm','s')}${tag(x(sP.r),yK(sP.v),'375 kW','s')}
  </svg>`;
  const ls=$$('.d2-l',el); ls.forEach(p=>{const n=p.getTotalLength();p.style.strokeDasharray=p.classList.contains('d2-st')||p.classList.contains('d2-sp')?'':n;p.dataset.len=n;if(!p.style.strokeDasharray)return;p.style.strokeDashoffset=n});
  const run=()=>{el.classList.add('in');ls.forEach(p=>{if(p.dataset.len&&p.style.strokeDasharray)p.style.strokeDashoffset=0})};
  if(RM){run();return}
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){run();o.disconnect()}},{threshold:.35}).observe(el);
}


/* ================= WHY: cards slide in as they enter ================= */
function why(){ const cs=$$('.wy-c'); if(!cs.length) return; if(RM){cs.forEach(c=>c.classList.add('in'));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'}); cs.forEach(c=>io.observe(c)); }


/* ================= STOCK vs STAGE: rev the dash ================= */
function revdash(){
  const sec=$('#rev'); if(!sec) return;
  // Published manufacturer figures: [version, engine, kW, Nm, redline, naturally aspirated]
  const F={
   'BMW':{
    'M2':{'F87':[['M2','N55',272,465,7000],['M2 Competition','S55',302,550,7600]],'G87':[['M2','S58',338,550,7200]]},
    'M3':{'E90/E92/E93':[['M3','S65',309,400,8400,1]],'F80':[['M3','S55',317,550,7600],['M3 Competition','S55',331,550,7600]],'G80':[['M3','S58',353,550,7200],['M3 Competition','S58',375,650,7200]],'G81 Touring':[['M3 Competition Touring','S58',375,650,7200]]},
    'M4':{'F82':[['M4','S55',317,550,7600],['M4 Competition','S55',331,550,7600]],'G82':[['M4','S58',353,550,7200],['M4 Competition','S58',375,650,7200]]},
    'M5':{'F90':[['M5','S63',441,750,7200],['M5 Competition','S63',460,750,7200]]},
    'X3M / X4M':{'F97/F98':[['X3 M / X4 M','S58',353,600,7200],['X3 M / X4 M Competition','S58',375,600,7200]]},
    'X5M / X6M':{'F95/F96':[['X5 M / X6 M','S63',441,750,7200],['X5 M / X6 M Competition','S63',460,750,7200]]},
    'M340i':{'G20':[['M340i','B58',275,500,7000]]},
    'M240i':{'F22':[['M240i','B58',250,500,7000]],'G42':[['M240i','B58',275,500,7000]]},
    'M440i':{'G22':[['M440i','B58',275,500,7000]]},
    '330i / 320i':{'G20':[['320i','B48',135,300,6500],['330i','B48',190,400,6500]]},
    'M135i':{'F40':[['M135i','B48',225,450,6500]]},
    'M140i':{'F20':[['M140i','B58',250,500,7000]]},
    '135i / 235i':{'F20/F22':[['M135i','N55',235,450,7000],['M235i','N55',240,450,7000]]},
    'X6':{'G06':[['X6 xDrive40i','B58',250,450,7000]]}},
   'Volkswagen':{
    'Golf R':{'MK7/MK7.5':[['Golf R (MK7)','EA888',206,380,6800],['Golf R (MK7.5)','EA888',213,380,6800]],'MK8':[['Golf R','EA888',235,420,6800]]},
    'Golf GTI':{'MK5':[['Golf GTI','EA113',147,280,6800]],'MK6':[['Golf GTI','EA888',155,280,6800]],'MK7/MK7.5':[['Golf GTI (MK7)','EA888',162,350,6800],['Golf GTI (MK7.5)','EA888',169,350,6800]],'MK8':[['Golf GTI','EA888',180,370,6800]]},
    'Golf R32':{'MK5':[['Golf R32','VR6',184,320,6800,1]]},
    'Tiguan R':{'AD1':[['Tiguan R','EA888',235,400,6800]]}},
   'Audi':{
    'RS3':{'8V':[['RS3 (2015–2016)','2.5 TFSI',270,465,7000],['RS3 (2017+)','2.5 TFSI',294,480,7000]],'8Y':[['RS3','2.5 TFSI',294,500,7000]]},
    'S3':{'8V':[['S3','EA888',206,380,6800]],'8Y':[['S3','EA888',228,400,6800]]},
    'TT RS':{'8J':[['TT RS','2.5 TFSI',250,450,7000]]},
    'RSQ3':{'F3':[['RS Q3','2.5 TFSI',294,480,7000]]}},
   'Mercedes-Benz':{
    'A45 AMG':{'W176':[['A45 AMG (2013–2015)','M133',265,450,6700],['A45 AMG (2016+)','M133',280,475,6700]],'W177':[['A45 S AMG','M139',310,500,7200]]},
    'A35 AMG':{'W177':[['A35 AMG','M260',225,400,6500]]},
    'A250 / A220':{'W177':[['A220','M260',140,300,6500],['A250','M260',165,350,6500]]},
    'CLA45 AMG':{'C118':[['CLA45 S AMG','M139',310,500,7200]]},
    'CLA35 / CLA250':{'C118':[['CLA250','M260',165,350,6500],['CLA35 AMG','M260',225,400,6500]]},
    'C63 AMG':{'W204':[['C63 AMG','M156',336,600,7200,1]],'W205':[['C63 AMG','M177',350,650,7000],['C63 S AMG','M177',375,700,7000]]},
    'G63 AMG':{'W464':[['G63 AMG','M177',430,850,6500]]}}
  };
  // Only parts whose listing states a gain. Where a range is listed, the top figure is used.
  const bhp=n=>+(n*0.7457).toFixed(1), S58C=['G80','G82','G87','G81 Touring'];
  const GAINS=[
   {h:'vaghaus-s100-bmw-s58-performance-package',vt:'+90kW +140Nm + APP',g:'tune',kw:90,nm:140,txt:'+90 kW · +140 Nm',en:['S58']},
   {h:'vaghaus-s100-s55-performance-package',vt:'+74kW +136Nm +APP',g:'tune',kw:74,nm:136,txt:'+74 kW · +136 Nm',en:['S55']},
   {h:'vaghaus-s100-s55-performance-package',vt:'+64kW +125Nm + APP',g:'tune',kw:64,nm:125,txt:'+64 kW · +125 Nm',en:['S55']},
   {h:'bmw-b58-s100-performance-package',vt:'+68kW +128.9Nm + APP',g:'tune',kw:68,nm:128.9,txt:'+68 kW · +128.9 Nm',en:['B58']},
   {h:'bmw-b58-s100-performance-package',vt:'+50kW +111.9Nm +APP',g:'tune',kw:50,nm:111.9,txt:'+50 kW · +111.9 Nm',en:['B58']},
   {h:'mst-performance-intake-kit-g80-g82-g87-m2-m3-m4-competition-bmw-s58-21',g:'intake',kw:bhp(14),nm:0,txt:'up to 14 bhp',ch:S58C},
   {h:'mst-performance-turbo-inlet-kit-for-bmw-g87-m2-g80-m3-g82-m4-s58',g:'inlet',kw:bhp(20),nm:20,txt:'up to 20 hp · 20 Nm',ch:S58C},
   {h:'mst-performance-induction-kit-for-3-0-s55-bmw-m2-m3-m4',g:'intake',kw:bhp(14),nm:0,txt:'up to 14 bhp',en:['S55']},
   {h:'mst-performance-intake-air-kit-induction-for-bmw-m340i-m240i-b58-2019-g20-g42',g:'intake',kw:bhp(14),nm:0,txt:'up to 14 bhp',en:['B58'],ch:['G20','G42']},
   {h:'mst-performance-induction-kit-for-bmw-240i-340i-440i-3-0t-b58-2019',g:'intake',kw:bhp(20),nm:0,txt:'15–20 hp',en:['B58'],ch:['G20','G42','G22','F22']},
   {h:'mst-performance-induction-kit-for-g20-g21-320i-330i-b48',g:'intake',kw:bhp(14),nm:0,txt:'12–14 bhp',en:['B48'],ch:['G20']},
   {h:'mst-performance-induction-kit-for-bmw-1-2-3-4-series-n55-3-0t-engine-inc-m2',g:'intake',kw:bhp(15.9),nm:19.8,txt:'15.9 bhp · 19.8 Nm',en:['N55']},
   {h:'mst-performance-intake-hose-for-mk8-golf-r-evo-ea888',g:'hose',kw:bhp(7),nm:0,txt:'up to 7 bhp',md:['Golf R'],ch:['MK8']},
   {h:'mst-performance-induction-air-intake-system-kit-golf-mk8-gti-a3',g:'intake',kw:bhp(14),nm:0,txt:'12–14 bhp',md:['Golf GTI'],ch:['MK8']},
   {h:'mst-performance-induction-kit-2-0-tsi-golf-mk7-gti',g:'intake',kw:bhp(14),nm:0,txt:'12–14 bhp',md:['Golf GTI'],ch:['MK7/MK7.5']},
   {h:'mst-performance-induction-kit-for-a35-a250-cla250-mercedes',g:'intake',kw:bhp(14),nm:0,txt:'up to 14 bhp',en:['M260']},
   {h:'forge-motorsport-intake-filter-and-adaptor-for-mercedes-a-cl-gla45-amg',g:'intake',kw:bhp(20),nm:0,txt:'up to 20 bhp',en:['M133']}];
  const GN={tune:'ECU package',intake:'Intake',inlet:'Turbo inlet',hose:'Intake hose'}, EX={tune:['intake'],intake:['tune']};
  const B=(h,vt)=>{const p=P.find(x=>x.h===h); if(!p||!p.img||!p.img[0]) return null; const v=vt?p.v.find(x=>x.t===vt):p.v[0]; return v?{p,v}:null};
  const fmt=n=>Math.round(n).toLocaleString('en-ZA'), k1=n=>+n.toFixed(1);

  // ---- torque / power curve shaped from the published peaks ----
  const SPOOL={S58:2750,S55:1850,S63:1800,B58:1600,B48:1550,N55:1300,EA888:1800,EA113:1900,'2.5 TFSI':2250,M139:3500,M133:2250,M260:1800,M177:2000};
  function curve(kw,nm,rl,en,na){
    const sp=na?rl*.55:(SPOOL[en]||2000), end=Math.max(sp+200,Math.min(kw*9549/nm,rl*.9)), top=rl*.95, pts=[]; let pk=[0,0],pn=[0,0];
    for(let r=1000;r<=rl;r+=25){ let T;
      if(r<sp){ const t=(r-1000)/(sp-1000); T=nm*(na?.72+.28*ease(t):.42+.58*ease(t)); }
      else if(r<=end) T=nm;
      else { const pe=nm*end/9549, P=r<=top?pe+(kw-pe)*clamp((r-end)/Math.max(1,top-end)):kw*(1-.06*(r-top)/(rl-top)); T=P*9549/r; }
      const P=T*r/9549; pts.push([r,P,T]); if(P>pk[0]) pk=[P,r]; if(T>pn[0]) pn=[T,r]; }
    const at=r=>{ r=clamp(r,1000,rl); const i=Math.min(pts.length-2,Math.floor((r-1000)/25)), a=pts[i], b=pts[i+1], t=(r-a[0])/25; return [lerp(a[1],b[1],t),lerp(a[2],b[2],t)]; };
    return {pts,at,rl,pk,pn};
  }

  // ---- DOM ----
  const pick=$('[data-rev-pick]',sec), S=k=>$(`[data-k="${k}"]`,pick), mkS=S('make'), mdS=S('model'), chS=S('ch'), vS=S('var'), varL=vS.closest('label'), garB=$('[data-rev-gar]',sec);
  const elParts=$('[data-rev-parts]',sec), elAlso=$('[data-rev-also]',sec), tipE=$('[data-rev-tip]',sec), readE=$('[data-rev-read]',sec);
  const startB=$('[data-rev-start]',sec), pedal=$('[data-rev-pedal]',sec), pullB=$('[data-rev-pull]',sec), sndB=$('[data-rev-snd]',sec), addB=$('[data-rev-add]',sec);
  const cv=$('[data-rev-cv]',sec), ctx=cv.getContext('2d');
  const G={}; $$('.rev-g',sec).forEach(f=>G[f.dataset.g]={f,svg:$('svg',f),v:$('[data-v]',f),s:$('[data-s]',f)});
  const A0=135,SW=270, pt=(a,r)=>[100+r*Math.cos(a*Math.PI/180),100+r*Math.sin(a*Math.PI/180)];
  const arc=(a1,a2,r)=>{const [x1,y1]=pt(a1,r),[x2,y2]=pt(a2,r);return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${a2-a1>180?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`};
  function face(g,max,step,red,label,lab){
    let t=`<circle cx="100" cy="100" r="92" class="rg-bez"/><circle cx="100" cy="100" r="84" class="rg-face"/>`;
    if(red!=null) t+=`<path d="${arc(A0+SW*red,A0+SW,76)}" class="rg-red"/>`;
    const n=Math.round(max/step);
    t+=`<path d="${arc(A0,A0+SW,69)}" class="rg-ring"/>`;
    for(let i=0;i<=n*4;i++){const f=i/(n*4), a=A0+SW*f, big=i%4===0, mid=!big&&i%2===0, hot=red!=null&&f>=red-1e-6, [x1,y1]=pt(a,big?77:mid?79:81), [x2,y2]=pt(a,70);t+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${big?'rg-tk':mid?'rg-tk2':'rg-tk3'}${hot?' hot':''}"/>`;
      if(big){const [lx,ly]=pt(a,58);t+=`<text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}" class="rg-n${hot?' hot':''}" text-anchor="middle">${lab(i/4*step)}</text>`}}
    if(label)t+=`<text x="100" y="66" class="rg-u" text-anchor="middle">${label}</text>`;
    t+=`<g class="rg-mark" opacity="0"><path d="" class="rg-stk"/></g><g class="rg-ndl rg-ghost"><path d="M100 104 L97.5 100 L100 26 L102.5 100 Z"/></g><g class="rg-ndl rg-main"><path d="M100 106 L97 100 L100 22 L103 100 Z"/></g><circle cx="100" cy="100" r="9" class="rg-hub"/><circle cx="100" cy="100" r="3.2" class="rg-hub2"/>`;
    g.svg.innerHTML=t; g.max=max; g.mark=$('.rg-mark',g.svg);
    g.nm={el:$('.rg-main',g.svg),x:g.nm?g.nm.x:0,v:0}; g.ng={el:$('.rg-ghost',g.svg),x:g.ng?g.ng.x:0,v:0};
  }
  const markAt=(g,val)=>{const a=A0+SW*clamp(val/g.max), [x1,y1]=pt(a,86), [x2,y2]=pt(a,66); g.mark.firstElementChild.setAttribute('d',`M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}`); g.mark.setAttribute('opacity','1')};
  // spring-damped needle: fast, slightly underdamped, like a real gauge
  function spring(n,t,dt){ if(RM){n.x=t;n.v=0} else { const k=900,c=2*Math.sqrt(k)*.7, h=dt/3; for(let s=0;s<3;s++){ n.v+=(k*(t-n.x)-c*n.v)*h; n.x+=n.v*h; } }
    n.el.style.transform=`rotate(${A0+SW*Math.min(1.02,Math.max(-.01,n.x))-270}deg)`; return Math.abs(t-n.x)>.0015||Math.abs(n.v)>.01; }

  // ---- state ----
  let make,model,chas,vi,V,parts=[],st={},cS,cB,cA,MAXR=8000,kG=500,nG=800,RATE=2600;
  let on=false,held=false,load=0,rpm=0,pull=0,sweep=0,trace=0,raf=0,last=0,cut=0;
  const fill=(s,arr,v)=>{s.innerHTML=arr.map(a=>`<option${a===v?' selected':''}>${VH.esc(a)}</option>`).join('')};
  function choose(mk,md,ch,v){
    make=F[mk]?mk:'BMW'; const ms=Object.keys(F[make]); model=ms.includes(md)?md:ms[0];
    const cs=Object.keys(F[make][model]); chas=cs.includes(ch)?ch:cs[cs.length-1];
    const vs=F[make][model][chas]; vi=v!=null&&v<vs.length?v:vs.length-1;
    fill(mkS,Object.keys(F),make); fill(mdS,ms,model); fill(chS,cs,chas);
    vS.innerHTML=vs.map((x,i)=>`<option value="${i}"${i===vi?' selected':''}>${VH.esc(x[0])} · ${x[2]} kW</option>`).join(''); varL.hidden=vs.length<2;
    const a=vs[vi]; V={n:a[0],en:a[1],kw:a[2],nm:a[3],rl:a[4],na:!!a[5]}; setCar();
  }
  mkS.addEventListener('change',()=>choose(mkS.value)); mdS.addEventListener('change',()=>choose(make,mdS.value));
  chS.addEventListener('change',()=>choose(make,model,chS.value)); vS.addEventListener('change',()=>choose(make,model,chas,+vS.value));
  const fits=x=>(!x.en||x.en.includes(V.en))&&(!x.ch||x.ch.includes(chas))&&(!x.md||x.md.includes(model));
  function setCar(){
    parts=GAINS.filter(fits).map(x=>{const b=B(x.h,x.vt);return b?{...x,...b}:null}).filter(Boolean); st={};
    $('[data-rev-name]',sec).textContent=`${make==='Mercedes-Benz'?'Mercedes-Benz':make} ${V.n} · ${chas}`;
    $('[data-rev-fac]',sec).textContent=`${V.en} · factory ${V.kw} kW · ${V.nm} Nm`;
    // gauge scales fixed per car (factory + best listed gain), so they don't jump while you pick parts
    const best={}; parts.forEach(x=>{if(!best[x.g]||best[x.g].kw<x.kw)best[x.g]=x});
    let bk=0,bn=0; Object.values(best).forEach(x=>{bk+=x.kw;bn+=x.nm}); if(best.tune&&best.intake){bk-=best.intake.kw;bn-=best.intake.nm}
    kG=Math.ceil((V.kw+bk)*1.12/50)*50; nG=Math.ceil((V.nm+bn)*1.12/50)*50; MAXR=Math.ceil((V.rl+500)/1000)*1000; RATE=(V.rl-1000)/2.1;
    face(G.rpm,MAXR,1000,V.rl/MAXR,'×1000',v=>v/1000);
    face(G.kw,kG,kG>500?100:50,null,'kW',v=>v); face(G.nm,nG,nG>700?100:50,null,'Nm',v=>v);
    markAt(G.kw,V.kw); markAt(G.nm,V.nm);
    elParts.innerHTML=parts.length?parts.map((x,i)=>`<div class="rev-part" data-i="${i}"><img src="${VH.img(x.p.img[0],160)}" alt="" width="64" height="64" loading="lazy"><span class="rev-pt"><span class="mono">${GN[x.g]} · ${VH.esc(x.p.b)}</span><a href="product.html?h=${encodeURIComponent(x.p.h)}"><b>${VH.esc(x.p.t)}</b></a><span class="mono rev-gain">Listed: ${x.txt}${x.vt?' · option “'+VH.esc(x.vt)+'”':''}</span></span><span class="price">${VH.money(x.v.p)}</span><span class="rev-seg" role="group" aria-label="Status of this part"><button type="button" data-s="0" aria-pressed="true">No</button><button type="button" data-s="1" aria-pressed="false">Fitted</button><button type="button" data-s="2" aria-pressed="false">Want</button></span></div>`).join('')
      :`<p class="rev-none">No part in the store lists a gain figure for the ${VH.esc(V.n)} yet, so this curve is the factory one. <a href="contact.html">Ask us what a tune would do →</a></p>`;
    const car={make,model,ch:chas,en:V.en,year:''}, used=new Set(GAINS.map(x=>x.h));
    const also=P.filter(p=>!used.has(p.h)&&['exhausts','turbo','intakes','ecu','ethanol'].some(c=>p.c.includes(c))&&VH.fit(p,car)==='ok').slice(0,4);
    elAlso.innerHTML=also.length?`<span class="mono">Also fits your ${VH.esc(V.n)} · no gain figure listed</span>`+also.map(p=>`<a href="product.html?h=${encodeURIComponent(p.h)}"><span>${VH.esc(p.t)}</span><b class="price">${VH.money(p.p)}</b></a>`).join(''):'';
    on&&(trace=0); upd();
  }
  function upd(){
    const add=w=>parts.reduce((m,x,i)=>{if(st[i]&&st[i]<=w){m.kw+=x.kw;m.nm+=x.nm}return m},{kw:0,nm:0}), b=add(1), a=add(2);
    cS=curve(V.kw,V.nm,V.rl,V.en,V.na); cB=curve(V.kw+b.kw,V.nm+b.nm,V.rl,V.en,V.na); cA=curve(V.kw+a.kw,V.nm+a.nm,V.rl,V.en,V.na);
    $$('.rev-part',elParts).forEach(el=>{const s=st[el.dataset.i]||0; el.className='rev-part s'+s; $$('button',el).forEach(bt=>bt.setAttribute('aria-pressed',+bt.dataset.s===s))});
    const pk=c=>`${fmt(c.pk[0])} kW · ${fmt(c.pn[0])} Nm`;
    $('[data-l="s"]',sec).textContent=pk(cS); $('[data-l="b"]',sec).textContent=pk(cB); $('[data-l="a"]',sec).textContent=pk(cA);
    $('[data-s="s"]',sec).textContent=pk(cS); $('[data-s="b"]',sec).textContent=pk(cB); $('[data-s="a"]',sec).textContent=pk(cA);
    sec.classList.toggle('has-b',b.kw>0||b.nm>0);
    const dk=a.kw-b.kw, dn=a.nm-b.nm; $('[data-rev-dkw]',sec).textContent='+'+k1(dk)+' kW'; $('[data-rev-dnm]',sec).textContent='+'+k1(dn)+' Nm';
    let tot=0,n=0; parts.forEach((x,i)=>{if(st[i]===2){tot+=x.v.p;n++}});
    $('[data-rev-total]',sec).textContent=VH.money(tot); addB.disabled=!n; addB.textContent=n?`Add ${n} wanted part${n>1?'s':''} to cart`:'Add wanted to cart';
    sec.classList.toggle('tuned',dk>0||dn>0);
    // suggestion: the biggest listed gain that is still open
    const taken=new Set(); parts.forEach((x,i)=>{if(st[i]){taken.add(x.g);(EX[x.g]||[]).forEach(g=>taken.add(g))}});
    const open=parts.map((x,i)=>({x,i})).filter(o=>!st[o.i]&&!taken.has(o.x.g)).sort((p,q)=>q.x.kw-p.x.kw)[0];
    tipE.innerHTML=!parts.length?`<span class="mono">Suggestion</span>Send us your VIN and we will tell you what this car responds to.`
      :open?`<span class="mono">Suggested next</span><b>${VH.esc(open.x.p.t)}</b> · listed ${open.x.txt}. <button type="button" class="rev-tipb mono" data-tip="${open.i}">Add to my wants</button>`
      :`<span class="mono">Suggestion</span>Every part with a listed gain for this car is in your build. For more, talk to us about turbo and fuel upgrades.`;
    draw(); if(!raf) needles(0);
  }
  elParts.addEventListener('click',e=>{const bt=e.target.closest('.rev-seg button'); if(!bt) return; const i=+bt.closest('.rev-part').dataset.i, s=+bt.dataset.s, x=parts[i];
    if(s){ parts.forEach((y,j)=>{ if(j!==i&&st[j]&&(y.g===x.g||(EX[x.g]||[]).includes(y.g))){ st[j]=0; VH.toast&&VH.toast(y.g===x.g?`Swapped: only one ${GN[x.g].toLowerCase()} at a time`:x.g==='tune'?'The package already includes an intake':'Intake swapped in for the package') } }); }
    st[i]=s; upd(); });
  tipE.addEventListener('click',e=>{const bt=e.target.closest('[data-tip]'); if(!bt) return; const i=+bt.dataset.tip; st[i]=2; upd(); VH.track&&VH.track('rev_suggest',{h:parts[i].p.h})});
  addB.addEventListener('click',()=>{const items=parts.filter((x,i)=>st[i]===2).map(x=>({h:x.p.h,vid:x.v.id})); if(!items.length) return; VH.cart.addMany(items); VH.track&&VH.track('rev_add',{car:V.n,n:items.length})});
  function garage(){ const a=VH.garage&&VH.garage.active&&VH.garage.active(); const ok=a&&F[a.make]&&F[a.make][a.model]&&F[a.make][a.model][a.ch];
    garB.hidden=!ok; if(ok) garB.textContent=`Use my ${a.model} ${a.ch}`; return ok?a:null }
  garB.addEventListener('click',()=>{const a=garage(); if(a) choose(a.make,a.model,a.ch)});
  document.addEventListener('vh:garage',garage);

  // ---- dyno graph (canvas) ----
  let CW=0,CH=0;
  let hov=null;
  function draw(){
    const w=cv.clientWidth,h=cv.clientHeight; if(!w||!h||!cA) return; const d=Math.min(2,devicePixelRatio||1);
    if(CW!==w||CH!==h){CW=w;CH=h;cv.width=Math.round(w*d);cv.height=Math.round(h*d)} ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,w,h);
    const L=48,R=50,T=28,Bm=30, pw=w-L-R, ph=h-T-Bm, rl=V.rl, km=Math.ceil(kG/50)*50, nm=Math.ceil(nG/50)*50;
    const X=r=>L+(r-1000)/(rl-1000)*pw, Yk=v=>T+ph-v/km*ph, Yn=v=>T+ph-v/nm*ph, MONO='ui-monospace,SFMono-Regular,Menlo,monospace';
    const vline=(x,a)=>{ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.beginPath();ctx.moveTo(x,T);ctx.lineTo(x,T+ph);ctx.stroke()}, hline=(y,a)=>{ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(L+pw,y);ctx.stroke()};
    ctx.lineWidth=1; ctx.font=`600 10px ${MONO}`;
    // measuring grid: 250 rpm minor, 500 mid, 1000 major; 10 power/torque divisions
    for(let r=1000;r<=rl;r+=250){ const x=X(r), maj=r%1000===0, mid=r%500===0; vline(x,maj?.085:mid?.045:.025);
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(x,T+ph); ctx.lineTo(x,T+ph+(maj?7:mid?5:3)); ctx.stroke();
      if(maj||(mid&&pw>520)){ ctx.fillStyle=maj?'#9a9ea5':'#5c6066'; ctx.textAlign='center'; ctx.fillText(maj?r/1000:(r/1000).toFixed(1),x,T+ph+19); } }
    ctx.fillStyle='#6d7178'; ctx.textAlign='right'; ctx.fillText('rpm ×1000',L+pw,T+ph+29>h-1?T+ph+19:T+ph+29);
    for(let i=0;i<=10;i++){ const y=T+ph-ph*i/10, maj=i%2===0; hline(y,maj?.085:.03);
      ctx.strokeStyle='rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(L-(maj?6:3),y); ctx.lineTo(L,y); ctx.moveTo(L+pw,y); ctx.lineTo(L+pw+(maj?6:3),y); ctx.stroke();
      if(maj){ ctx.fillStyle='#ff6a5f'; ctx.textAlign='right'; ctx.fillText(Math.round(km*i/10),L-9,y+3.5); ctx.fillStyle='#8a8f96'; ctx.textAlign='left'; ctx.fillText(Math.round(nm*i/10),L+pw+9,y+3.5); } }
    ctx.strokeStyle='rgba(255,255,255,.22)'; ctx.strokeRect(L+.5,T+.5,pw-1,ph-1);
    // redline band
    ctx.fillStyle='rgba(225,37,27,.07)'; ctx.fillRect(X(rl-250),T,X(rl)-X(rl-250),ph);
    ctx.font=`700 10px ${MONO}`; ctx.fillStyle='#ff6a5f'; ctx.textAlign='left'; ctx.fillText('kW',L-34,15); ctx.fillStyle='#8a8f96'; ctx.textAlign='right'; ctx.fillText('Nm',L+pw+36,15);
    const path=(c,j,Y,upto,move=true)=>{ let f=move; for(const p of c.pts){ if(p[0]>upto) break; const x=X(p[0]),y=Y(p[j]); if(f){ctx.moveTo(x,y);f=false} else ctx.lineTo(x,y); } if(upto<rl){const v=c.at(upto); ctx.lineTo(X(upto),Y(v[j-1]))} };
    const stroke=(c,j,Y,upto)=>{ ctx.beginPath(); path(c,j,Y,upto); ctx.stroke(); };
    const line=(c,col,wk,wn,dash,upto=rl,coln)=>{ ctx.strokeStyle=col; ctx.setLineDash(dash); ctx.lineWidth=wk; stroke(c,1,Yk,upto); if(coln) ctx.strokeStyle=coln; ctx.lineWidth=wn; stroke(c,2,Yn,upto); ctx.setLineDash([]); };
    const tr=on?trace:rl;
    // shaded gain between stock and with-wants power
    if(tr>1000&&cA.pk[0]>cS.pk[0]+.5){ ctx.beginPath(); path(cA,1,Yk,tr); for(let i=cS.pts.length-1;i>=0;i--){ const p=cS.pts[i]; if(p[0]<=tr) ctx.lineTo(X(p[0]),Yk(p[1])); } ctx.closePath();
      const g=ctx.createLinearGradient(0,T,0,T+ph); g.addColorStop(0,'rgba(255,59,47,.2)'); g.addColorStop(1,'rgba(255,59,47,.02)'); ctx.fillStyle=g; ctx.fill(); }
    line(cS,'#6d7178',1.6,1.1,[5,5]);
    if(sec.classList.contains('has-b')) line(cB,'rgba(230,231,233,.75)',1.8,1.2,[]);
    line(cA,'rgba(255,59,47,.22)',2,1.4,[]);
    if(tr>1000){ ctx.shadowColor='rgba(255,59,47,.85)'; ctx.shadowBlur=10; line(cA,'#ff3b2f',2.8,1.8,[],tr,'#ff8a80'); ctx.shadowBlur=0; }
    { const e=cA.pts[cA.pts.length-1]; ctx.font=`700 10px ${MONO}`; ctx.textAlign='right'; ctx.fillStyle='#ff3b2f'; ctx.fillText('POWER kW',L+pw-8,Yk(e[1])-8); ctx.fillStyle='#ff8a80'; ctx.fillText('TORQUE Nm',L+pw-8,Yn(e[2])+16); }
    // peak markers with drop lines to both axes
    const peak=(x,y,txt,col,toLeft)=>{ ctx.setLineDash([2,3]); ctx.strokeStyle=col; ctx.globalAlpha=.55; ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x,T+ph); if(toLeft){ctx.moveTo(x,y);ctx.lineTo(L,y)} else {ctx.moveTo(x,y);ctx.lineTo(L+pw,y)} ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha=1;
      ctx.fillStyle=col; ctx.beginPath(); ctx.arc(x,y,4,0,7); ctx.fill(); ctx.font=`700 11px ${MONO}`; ctx.fillStyle='#fff'; ctx.textAlign=x>L+pw-120?'right':'left'; ctx.fillText(txt,x+(ctx.textAlign==='right'?-8:8),y-9); };
    if(tr>=cA.pk[1]) peak(X(cA.pk[1]),Yk(cA.pk[0]),`${fmt(cA.pk[0])} kW @ ${fmt(cA.pk[1])}`,'#ff3b2f',true);
    if(tr>=cA.pn[1]) peak(X(cA.pn[1]),Yn(cA.pn[0]),`${fmt(cA.pn[0])} Nm`,'#ff8a80',false);
    const dots=(x,r)=>{ const va=cA.at(r), vb=cB.at(r), vs=cS.at(r); [[Yk(vs[0]),'#8a8f96'],[Yk(vb[0]),'#e6e7e9'],[Yk(va[0]),'#ff3b2f'],[Yn(va[1]),'#ff8a80']].forEach(([y,c])=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,3.6,0,7);ctx.fill()}); return [va,vb,vs]; };
    if(on&&rpm>=1000){ const x=X(Math.min(rl,rpm)); ctx.lineWidth=1; vline(x,.4); dots(x,Math.min(rl,rpm)); }
    // hover: measuring crosshair with axis tags and a readout box
    if(hov&&hov.x>=L&&hov.x<=L+pw&&hov.y>=T&&hov.y<=T+ph){
      const r=1000+(hov.x-L)/pw*(rl-1000); ctx.setLineDash([3,4]); ctx.lineWidth=1; vline(hov.x,.5); hline(hov.y,.5); ctx.setLineDash([]);
      const [va,vb,vs]=dots(hov.x,r);
      const tag=(x,y,txt,al,bg)=>{ ctx.font=`700 10px ${MONO}`; const tw=ctx.measureText(txt).width+10, bx=al==='r'?x-tw:al==='c'?x-tw/2:x; ctx.fillStyle=bg; ctx.fillRect(bx,y-8,tw,16); ctx.fillStyle='#fff'; ctx.textAlign='left'; ctx.fillText(txt,bx+5,y+3.5); };
      tag(L-2,hov.y,fmt(km*(T+ph-hov.y)/ph),'r','#b51d15'); tag(L+pw+2,hov.y,fmt(nm*(T+ph-hov.y)/ph),'l','#3a3d42'); tag(hov.x,T+ph+12,fmt(r)+' rpm','c','#3a3d42');
      const rows=[[`${fmt(r)} rpm`,'#fff'],[`Stock  ${fmt(vs[0])} kW · ${fmt(vs[1])} Nm`,'#9a9ea5'],[`Now    ${fmt(vb[0])} kW · ${fmt(vb[1])} Nm`,'#e6e7e9'],[`Wants  ${fmt(va[0])} kW · ${fmt(va[1])} Nm`,'#ff6a5f']];
      ctx.font=`600 10.5px ${MONO}`; const bw=Math.max(...rows.map(x=>ctx.measureText(x[0]).width))+20, bh=rows.length*16+12;
      let bx=hov.x+14, by=hov.y-bh-10; if(bx+bw>L+pw) bx=hov.x-bw-14; if(by<T) by=hov.y+14; if(by+bh>T+ph) by=T+ph-bh;
      ctx.fillStyle='rgba(12,12,14,.92)'; ctx.strokeStyle='rgba(255,255,255,.14)'; ctx.beginPath(); ctx.roundRect?ctx.roundRect(bx,by,bw,bh,8):ctx.rect(bx,by,bw,bh); ctx.fill(); ctx.stroke();
      rows.forEach(([t,c],i)=>{ ctx.fillStyle=c; ctx.textAlign='left'; ctx.fillText(t,bx+10,by+18+i*16); });
    }
  }
  cv.addEventListener('pointermove',e=>{ if(e.pointerType==='touch') return; const r=cv.getBoundingClientRect(); hov={x:e.clientX-r.left,y:e.clientY-r.top}; if(!raf) draw(); });
  cv.addEventListener('pointerleave',()=>{ hov=null; if(!raf) draw(); });
  if('ResizeObserver' in window) new ResizeObserver(()=>{CW=0;draw()}).observe(cv); else addEventListener('resize',()=>{CW=0;draw()});

  // ---- engine ----
  function needles(dt){
    const sw=sweep>0?Math.sin(Math.PI*(1-sweep)):0, r=Math.max(1000,rpm), va=cA.at(r), vb=cB.at(r), L=on?load:0;
    let m=false;
    m=spring(G.rpm.nm,Math.max(sw,rpm/MAXR),dt||1)|m; G.rpm.ng.el.style.opacity=0;
    m=spring(G.kw.nm,Math.max(sw,va[0]*L/kG),dt||1)|m; m=spring(G.kw.ng,Math.max(sw,vb[0]*L/kG),dt||1)|m;
    m=spring(G.nm.nm,Math.max(sw,va[1]*L/nG),dt||1)|m; m=spring(G.nm.ng,Math.max(sw,vb[1]*L/nG),dt||1)|m;
    G.rpm.v.textContent=fmt(Math.round(rpm/10)*10); G.kw.v.textContent=fmt(va[0]*L); G.nm.v.textContent=fmt(va[1]*L);
    G.kw.s.textContent='Now '+fmt(vb[0]*L); G.nm.s.textContent='Now '+fmt(vb[1]*L);
    G.rpm.f.classList.toggle('shift',on&&rpm>V.rl-350);
    readE.innerHTML=on&&rpm>=1000?`<b>${fmt(rpm)} rpm</b> · now ${fmt(vb[0])} kW / ${fmt(vb[1])} Nm · <em>with wants ${fmt(va[0])} kW / ${fmt(va[1])} Nm</em>`
      :`Peak with wants <em>${fmt(cA.pk[0])} kW at ${fmt(cA.pk[1])} rpm</em> · ${fmt(cA.pn[0])} Nm · Start the engine, then hold the pedal or run a dyno pull`;
    return m;
  }
  function loop(){ if(!raf){ last=performance.now(); raf=requestAnimationFrame(tick) } }
  function tick(now){ raf=0; const dt=Math.min(.04,Math.max(.001,(now-last)/1000)); last=now; let busy=false; const idle=on?850:0;
    if(sweep>0){ sweep=Math.max(0,sweep-dt/1.1); busy=true }
    if(pull){ load=Math.min(1,load+dt*12); if(rpm<1000) rpm=1000; rpm+=(V.rl-1000)/3.4*dt; if(rpm>=V.rl){ rpm=V.rl; pull=0; pullB.classList.remove('run') } busy=true }
    else { const tgt=held&&on?1:0; load+=(tgt-load)*Math.min(1,dt*(tgt?16:9)); if(Math.abs(tgt-load)<.004) load=tgt;
      if(on){ const T=cA.at(Math.max(1000,rpm))[1], acc=load*T/V.nm*RATE-(1-load)*3200-300*rpm/V.rl;
        if(load>.01||rpm>idle) rpm+=acc*dt; if(rpm<idle) rpm+=(idle-rpm)*Math.min(1,dt*5);
        if(rpm>=V.rl){ rpm=V.rl-220-Math.random()*90; cut=.07 } }
      else rpm+=(0-rpm)*Math.min(1,dt*3.5);
      if(load>0||Math.abs(rpm-idle)>4) busy=true; }
    if(cut>0) cut-=dt;
    if(load>.5&&rpm>trace) trace=Math.min(V.rl,rpm);
    if(needles(dt)) busy=true; draw(); sound();
    if(busy) raf=requestAnimationFrame(tick);
  }
  function start(v){ on=v; startB.setAttribute('aria-pressed',on); sec.classList.toggle('on',on);
    if(on){ sweep=RM?0:1; trace=0; } else { held=false; pull=0; pedal.classList.remove('down'); pullB.classList.remove('run') } loop(); }
  startB.addEventListener('click',()=>start(!on));
  const press=v=>{ if(v&&!on) start(true); if(v&&rpm<V.rl*.5) trace=Math.max(1000,rpm); held=v; pull=0; pullB.classList.remove('run'); pedal.classList.toggle('down',v); loop(); };
  pedal.addEventListener('pointerdown',e=>{e.preventDefault();pedal.setPointerCapture&&pedal.setPointerCapture(e.pointerId);press(true)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>pedal.addEventListener(t,()=>{if(held)press(false)}));
  pedal.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();press(true)}});
  pedal.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')press(false)});
  pedal.addEventListener('contextmenu',e=>e.preventDefault());
  pullB.addEventListener('click',()=>{ if(!on) start(true); held=false; pedal.classList.remove('down'); rpm=Math.max(rpm,1000); trace=1000; pull=1; pullB.classList.add('run'); loop(); VH.track&&VH.track('rev_pull',{car:V.n}) });
  // sound (only after a tap, off by default)
  let ac=null,osc=null,osc2=null,gn=null,snd=false;
  function sound(){ if(!snd||!ac) return; const f=28+rpm/60; osc.frequency.setTargetAtTime(f,ac.currentTime,.02); osc2.frequency.setTargetAtTime(f*1.5,ac.currentTime,.02); gn.gain.setTargetAtTime(on?(cut>0?.01:.035+.08*load):0,ac.currentTime,.03) }
  sndB.addEventListener('click',()=>{snd=!snd;sndB.setAttribute('aria-pressed',snd);sndB.textContent=snd?'Sound on':'Sound off';
    if(snd&&!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)();gn=ac.createGain();gn.gain.value=0;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;osc=ac.createOscillator();osc.type='sawtooth';osc2=ac.createOscillator();osc2.type='square';const g2=ac.createGain();g2.gain.value=.35;osc.connect(lp);osc2.connect(g2).connect(lp);lp.connect(gn).connect(ac.destination);osc.start();osc2.start()}catch(e){snd=false}}
    if(gn&&!snd)gn.gain.setTargetAtTime(0,ac.currentTime,.05); sound()});

  // keep the floating chat button off the dash while it fills the screen
  const dashEl=$('[data-rev-dash]',sec); new IntersectionObserver(es=>document.body.classList.toggle('rev-in',es[0].intersectionRatio>.6),{threshold:[0,.6,1]}).observe(dashEl);
  const a=garage(); if(a) choose(a.make,a.model,a.ch); else choose('BMW','M4','G82');
  sec._rev={get rpm(){return rpm},get load(){return load},get trace(){return trace},get V(){return V},cA:()=>cA,cB:()=>cB,get st(){return st},choose};
}

function boot(){ fitbar(); platforms(); picks(); torch(); pbs(); dyno2(); why(); revdash(); turntable(); xray(); counters(); hero();
}
if(window.VH) boot(); else addEventListener('DOMContentLoaded',boot);
