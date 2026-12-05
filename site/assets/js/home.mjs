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



function boot(){ fitbar(); platforms(); picks(); torch(); pbs(); dyno2(); why(); turntable(); xray(); counters(); hero();
}
if(window.VH) boot(); else addEventListener('DOMContentLoaded',boot);
