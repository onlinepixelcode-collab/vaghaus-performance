/* VH-01 HOME — drift intro, Ignition→Build hero, fitment, platforms, bento, torch, turntable, X-ray */
const VH=window.VH; const {$,$$,RM,FINE,P}=VH;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), seg=(p,a,b)=>clamp((p-a)/(b-a)), ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lerp=(a,b,t)=>a+(b-a)*t;
const isDark=()=>VH.theme()==='dark';
let THREEmod=null; async function three(){ if(!THREEmod) THREEmod=await import('./car3d.mjs'); return THREEmod; }

/* ================= 5.7 DRIFT INTRO ================= */
function drift(){
  const d=$('#drift'); if(!d||RM||VH.LS.get('drift',false)) return Promise.resolve();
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
  const fbLabels=[['01','Aero & body kits','category.html?c=aero',.303,.565],['02','Carbon parts','category.html?c=carbon',.358,.441],['03','Intakes','category.html?c=intakes',.357,.481],['04','Turbo & intercoolers','category.html?c=turbo',.299,.602],['05','Exhausts','category.html?c=exhausts',.656,.481],['06','Wheels & tyres','category.html?c=wheels',.454,.604],['07','ECU upgrades','ecu.html',.372,.528]];
  labels.innerHTML=fbLabels.map(l=>`<a class="hl" href="${l[2]}" style="--x:${l[3]*100}%;--y:${l[4]*100}%"><i></i><span><b>${l[0]}</b>${l[1]}</span></a>`).join('');
  const lab=$$('.hl',labels);
  // label layout: fan labels out to the left/right columns with leader lines
  const side=[0,1,1,0,1,0,0];
  function layoutLabels(points){ // points: [{x,y}] in px within stage (or null)
    const r=stage.getBoundingClientRect(); let li=0, ri=0;
    lab.forEach((a,i)=>{const pt=points[i]; if(!pt){a.style.opacity=0;return}
      const right=side[i]; const col=right?r.width*.80:r.width*.06; const row=r.height*(.16+(right?ri++:li++)*.12);
      a.style.setProperty('--lx',col+'px'); a.style.setProperty('--ly',row+'px'); a.style.setProperty('--px',pt.x+'px'); a.style.setProperty('--py',pt.y+'px');
      const dx=pt.x-(col+(right?0:180)), dyy=pt.y-(row+14); a.style.setProperty('--len',Math.hypot(dx,dyy)+'px'); a.style.setProperty('--ang',Math.atan2(dyy,dx)+'rad'); a.style.setProperty('--ox',(right?0:180)+'px');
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
      fb.photo.style.opacity=Math.max(.22*(1-seg(p,.12,.2)),seg(p,.58,.72)*(1-seg(p,.8,.88))); fb.photo.style.transform=`scale(${1+ex*.04})`;
      fb.rear.style.opacity=seg(p,.82,.9);
      const rr=fb.lines.getBoundingClientRect(), sr=stage.getBoundingClientRect();
      layoutLabels(fbLabels.map(l=>({x:rr.left-sr.left+l[3]*rr.width,y:rr.top-sr.top+l[4]*rr.height})));
    }
  }
  addEventListener('scroll',update,{passive:true}); addEventListener('resize',update); update();
  // WebGL upgrade on capable devices
  three().then(async M=>{
    if(!M.supportsWebGL()||M.isLowPower()) return;
    const {THREE}=M; const canvas=$('.hero-canvas',sec); const R=M.makeRenderer(canvas,{alpha:true});
    const scene=new THREE.Scene(); const cam=new THREE.PerspectiveCamera(34,1,.1,100);
    scene.environment=M.hexEnvironment(R); scene.environmentIntensity=0;
    const ceil=M.hexCeiling(); scene.add(ceil.mesh); const fl=M.floor({light:!isDark()}); scene.add(fl);
    const flTheme=()=>{const l=!isDark();fl.userData.f.material.color.set(l?0xe9e9e6:0x0c0c0e);fl.userData.f.material.roughness=l?.35:.16;fl.userData.f.material.metalness=l?0:.2;fl.userData.sh.material.opacity=l?.55:.9;ceil.mesh.visible=!l;fl.userData.f.visible=!l}; flTheme(); document.addEventListener("vh:theme",flTheme);
    const key=new THREE.DirectionalLight(0xffffff,0); key.position.set(2,6,3); scene.add(key);
    const glow=new THREE.PointLight(0xff7a2a,0,4,2); glow.position.set(0,.35,-2.6); scene.add(glow);
    let car; try{ car=await M.loadCar('g82'); }catch(e){ console.warn('3D unavailable, using renders'); return; }
    car.root.position.y=0; scene.add(car.root);
    const edges=M.addEdges(car,{color:isDark()?0xdfe3ff:0x1a1c22}); const ex=M.explodeController(car);
    document.addEventListener('vh:theme',()=>{edges.mat.color.set(isDark()?0xdfe3ff:0x1a1c22)});
    const solids=[]; car.root.traverse(o=>{if(o.isMesh&&!o.userData.edge){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(!solids.includes(m))solids.push(m)})}});
    const clip=new THREE.Plane(new THREE.Vector3(0,0,-1),-3); solids.forEach(m=>{m.clippingPlanes=[clip];m.needsUpdate=true});
    const anchors=M.LABELS.map(l=>l[3]); const v=new THREE.Vector3();
    sec.classList.add('webgl');
    const keys=[[0,40,8,10.5],[.3,30,13,9.2],[.5,48,24,11.8],[.72,34,9,8.6],[.9,214,7,8.4],[1,226,6,7.8]];
    function camAt(p){let i=0;while(i<keys.length-2&&p>keys[i+1][0])i++;const a=keys[i],b=keys[i+1];const t=ease(seg(p,a[0],b[0]));
      const az=lerp(a[1],b[1],t)*Math.PI/180, el=lerp(a[2],b[2],t)*Math.PI/180, r=lerp(a[3],b[3],t);
      cam.position.set(Math.sin(az)*Math.cos(el)*r,Math.sin(el)*r+.5,Math.cos(az)*Math.cos(el)*r); cam.lookAt(0,.62,0)}
    let W=0,H=0; const resize=()=>{const r=stage.getBoundingClientRect();W=r.width;H=r.height;R.setSize(W,H,false);cam.aspect=W/H;cam.fov=W<H?48:34;cam.updateProjectionMatrix()}; resize(); addEventListener('resize',resize);
    let cur=0, curEx=0, visible=true; new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(sec);
    gl=(pp,exk)=>{ cur=pp; curEx=exk; };
    function loop(t){ requestAnimationFrame(loop); if(!visible) return;
      const pp=cur; const ig=ease(clamp((t-tIgn)/2200)); ceil.set(Math.max(ig*.55,seg(pp,0,.14))*1.05); scene.environmentIntensity=lerp(isDark()?.05:.75,1,Math.max(ig*.3,seg(pp,.02,.16)));
      key.intensity=seg(pp,.56,.72)*1.2;
      edges.mat.opacity=seg(pp,.16,.2)*(1-seg(pp,.7,.8)); edges.setDraw(seg(pp,.16,.32));
      ex.set(curEx);
      clip.constant=lerp(-3,3.2,ease(seg(pp,.58,.74))); fl.userData.sh.material.opacity=isDark()?.9:.5*seg(pp,.6,.76); // solids materialise front→back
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
  const a=$('[data-fb-active]'); const upd=()=>{const c=VH.garage.active();a.innerHTML=c?`Shopping for: <b style="color:var(--h)">${VH.esc(VH.garage.label(c))}</b> · <a class="red link-u" href="shop.html?fit=1">${P.filter(p=>VH.fit(p,c)==='ok').length} parts fit →</a>`:''}; upd(); document.addEventListener('vh:garage',upd);
}

/* ================= PLATFORMS + BENTO ================= */
function platforms(){
  const el=$('#plats'); if(!el) return; $$('[data-count-all]').forEach(e=>e.textContent=P.length);
  const D=[['Volkswagen','volkswagen.html','MK8','Golf R · GTI · Polo GTI · Tiguan R'],['Audi','audi.html','8Y','RS3 · S3 · TT RS · R8'],['BMW','bmw.html','G80','M2 · M3 · M4 · M340i · X5M'],['Mercedes-Benz','mercedes.html','W177','A35 · A45 · CLA45 · C63']];
  el.innerHTML=D.map(([mk,h,code,models],i)=>{const list=P.filter(p=>p.mk.includes(mk));const hero=list.find(p=>p.c.includes('aero'))||list[0];
    return `<a class="plat tilt rv" href="${h}" data-cursor="view" style="transition-delay:${i*80}ms"><span class="ghost plat-code">${code}</span>${mk==='BMW'?`<img class="plat-bp" src="assets/img/m4-side-lines-sm.webp" alt="" loading="lazy" width="1200" height="500">`:`<img class="plat-img" src="${VH.img(hero.img[0],700)}" alt="" loading="lazy" width="700" height="700">`}<div class="plat-in"><span class="mono">VH-03.${i+1}</span><h3 class="h2">${mk==='Mercedes-Benz'?'Mercedes&#8209;Benz':mk}</h3><p class="mono">${models}</p><span class="plat-n mono">${list.length} parts →</span></div></a>`}).join('');
  el.querySelectorAll('.rv').forEach(VH.observe);
  const b=$('#bento'); const C=[['aero','span-2'],['intakes',''],['exhausts',''],['ecu',''],['carbon','span-2v'],['turbo',''],['ethanol',''],['suspension','']];
  b.innerHTML=C.map(([c,cls],i)=>{const list=P.filter(p=>p.c.includes(c));const pick=list.find(p=>p.img[0])||{img:[]};const href=c==='ecu'?'ecu.html':c==='ethanol'?'ethanol.html':`category.html?c=${c}`;
    return `<a class="bc ${cls} rv" href="${href}" data-cursor="view"><img src="${VH.img(pick.img[0],800)}" alt="" loading="lazy" width="800" height="800"><div class="bc-in"><span class="mono">${String(i+1).padStart(2,'0')} · ${list.length} parts</span><h3 class="h3">${VH.catName(c)}</h3></div><span class="marks"></span></a>`}).join('');
  b.querySelectorAll('.rv').forEach(VH.observe);
}

/* ================= 5.3 TORCH ================= */
function torch(){
  const sec=$('#torch'); if(!sec) return; const st=$('.torch-stage',sec), spotsEl=$('.torch-spots',sec), card=$('.torch-card',sec);
  const S=[['Rear diffuser','G80/G82 EU Style Diffuser',.303,.583],['Carbon exhaust tips','G8X Carbon Exhaust Tip Set',.318,.603],['Valvetronic cat-back','Kline BMW M4 Valvetronic Cat-Back System Stainless Steel',.232,.596],['Boot spoiler','G22/G82 V Style Boot Spoiler',.31,.425],['Tail lights','VLAND G20/G80 Tail Lights',.392,.452],['Side skirts','G80 MP Side Skirts',.53,.565],['Rear spats','G80/G82 Carbon MP Rear Spats',.375,.585]];
  const spots=S.map(([lbl,title,x,y])=>({lbl,p:P.find(p=>p.t===title),x,y})).filter(s=>s.p);
  spotsEl.innerHTML=spots.map((s,i)=>`<button class="tspot" style="left:${s.x*100}%;top:${s.y*100}%" data-i="${i}" aria-label="${VH.esc(s.lbl)} — ${VH.esc(s.p.t)}"><i></i><span>${String(i+1).padStart(2,'0')}</span></button>`).join('');
  const btns=$$('.tspot',spotsEl); let tx=.5,ty=.5,ax=.5,ay=.5, auto=!FINE, last=0;
  const setT=(x,y)=>{tx=x;ty=y};
  st.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&!e.isPrimary)return;const r=st.getBoundingClientRect();setT((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);auto=false;last=performance.now()});
  st.addEventListener('pointerdown',e=>{const r=st.getBoundingClientRect();setT((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);auto=false;last=performance.now()});
  btns.forEach(b=>{b.addEventListener('focus',()=>{const s=spots[b.dataset.i];setT(s.x,s.y);auto=false;last=performance.now()});b.addEventListener('click',()=>open(+b.dataset.i))});
  function open(i){const s=spots[i];card.hidden=false;card.style.left=Math.min(70,Math.max(2,s.x*100+3))+'%';card.style.top=Math.min(60,Math.max(4,s.y*100-30))+'%';
    card.innerHTML=`<button class="x" aria-label="Close" data-tc>✕</button><img src="${VH.img(s.p.img[0],300)}" alt="" width="300" height="300"><div><span class="mono" style="color:var(--meta)">${VH.esc(s.lbl)} · ${s.p.pnRef?'REF':'P/N'} ${VH.esc(s.p.pn)}</span><h3>${VH.esc(s.p.t)}</h3><div>${s.p.ch.slice(0,5).map(c=>`<span class="code">${c}</span>`).join('')}</div><div style="margin:6px 0">${VH.fitHTML(s.p)||''}</div><p class="price">${VH.money(s.p.p)}</p><div class="row"><button class="btn btn-sm btn-red" data-add="${s.p.h}">Add to cart</button><a class="btn btn-sm" href="product.html?h=${s.p.h}">Spec sheet</a></div></div>`;
    $('[data-tc]',card).onclick=()=>{card.hidden=true;btns[i].focus()}; VH.track('torch_hotspot',{h:s.p.h})}
  let vis=false; new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sec);
  (function loop(t){requestAnimationFrame(loop);if(!vis)return;
    if(RM){st.style.setProperty('--tx','50%');st.style.setProperty('--ty','50%');st.style.setProperty('--tr','160%');return}
    if(auto||performance.now()-last>6000){const k=t*.00035;tx=.42+.28*Math.sin(k);ty=.5+.12*Math.sin(k*1.7)}
    ax+=(tx-ax)*.14;ay+=(ty-ay)*.14; st.style.setProperty('--tx',ax*100+'%');st.style.setProperty('--ty',ay*100+'%');
    const r=st.getBoundingClientRect(); btns.forEach((b,i)=>{const s=spots[i];const d=Math.hypot((s.x-ax)*r.width,(s.y-ay)*r.height);b.style.setProperty('--lit',clamp(1-d/220).toFixed(2))});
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
  const sec=$('#xray'); if(!sec) return; const ph=$('.xr-photo',sec), li=$('.xr-lines',sec), sy=$('.xr-sys',sec), co=$('.xr-callouts',sec);
  const C=[['ECU','S58 engine · twin-turbo I6','ecu.html','ECU upgrades',.236,.528],['Intake','Induction & turbo inlets','category.html?c=intakes','Intakes',.219,.448],['Cooling','Intercooler & radiator','category.html?c=turbo','Turbo & intercoolers',.122,.615],['Brakes','Calipers & discs','category.html?c=brakes','Brakes',.253,.622],['Suspension','Springs & dampers','category.html?c=suspension','Suspension',.759,.594],['Exhaust','Valved systems & tips','category.html?c=exhausts','Exhausts',.907,.614]];
  co.innerHTML=C.map((c,i)=>`<a class="xc ${c[4]>.6?'l':''}" href="${c[2]}" style="--x:${c[4]*100}%;--y:${c[5]*100}%;--d:${i}"><i></i><span><b>${c[0]}</b>${c[1]}<em>${c[3]} →</em></span></a>`).join('');
  const xs=$$('.xc',co);
  if(RM){sec.classList.add('rm');return}
  function upd(){const r=sec.getBoundingClientRect();const p=clamp(-r.top/(sec.offsetHeight-innerHeight));
    ph.style.opacity=1-seg(p,.08,.3); li.style.clipPath=`inset(0 ${100-seg(p,.05,.3)*100}% 0 0)`; sy.style.opacity=seg(p,.28,.45); sy.style.filter=`drop-shadow(0 0 ${seg(p,.3,.5)*18}px rgba(138,63,252,.6))`;
    xs.forEach((x,i)=>x.classList.toggle('on',p>.42+i*.07))}
  addEventListener('scroll',upd,{passive:true}); upd();
}

/* ================= counters ================= */
function counters(){ const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const el=e.target,to=+el.dataset.count;const t0=performance.now();
  (function f(t){const k=clamp((t-t0)/1400);el.textContent='+'+Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}),{threshold:.6}); $$('[data-count]').forEach(e=>io.observe(e)); }

function boot(){ fitbar(); platforms(); torch(); turntable(); xray(); counters(); drift().then(hero);
}
if(window.VH) boot(); else addEventListener('DOMContentLoaded',boot);
