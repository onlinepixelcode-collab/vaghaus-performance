/* VagHaus — shared 3D car module (three.js r170). Used by Home hero, Turntable and The Studio. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };

export const CARS = {
  g82:{ id:'g82', label:'BMW M4 G82', make:'BMW', model:'M4', ch:'G82', en:'S58', url:'assets/models/m4.glb', poster:'assets/img/m4-hero34.webp', has3d:true,
        dims:{L:4794,W:1887,H:1393,WB:2857}, prefix:'M4_2024_' },
  gt3:{ id:'gt3', label:'Porsche 911 GT3 (992)', make:'Porsche', model:'911 GT3', ch:'992', en:'4.0 flat-six', url:'assets/models/gt3.glb', poster:'assets/img/gt3-hero34.webp', has3d:true,
        dims:{L:4573,W:1852,H:1279,WB:2457}, prefix:'GT3_' },
  g87:{ id:'g87', label:'BMW M2 G87', make:'BMW', model:'M2', ch:'G87', en:'S58', url:'assets/models/m2.glb', poster:'assets/img/m2-hero34.webp', has3d:true,
        dims:{L:4580,W:1887,H:1403,WB:2747}, prefix:'M2_' },
  mcl:{ id:'mcl', label:'McLaren 750S', make:'McLaren', model:'750S', ch:'750S', en:'4.0 twin-turbo V8', url:'assets/models/mclaren.glb', poster:'assets/img/mcl-hero34.webp', has3d:true,
        dims:{L:4569,W:1930,H:1196,WB:2670}, prefix:'MCL_' },
  turbo:{ id:'turbo', label:'Porsche 911 Turbo S (992)', make:'Porsche', model:'911 Turbo S', ch:'992', en:'3.7 twin-turbo flat-six', url:'assets/models/turbo.glb', poster:'assets/img/ts-hero34.webp', has3d:true,
        dims:{L:4535,W:1900,H:1303,WB:2450}, prefix:'TS_' }
};
export const HERO_CAR=(()=>{try{const c=new URLSearchParams(location.search).get('car');return c==='gt3'?'gt3':'turbo'}catch(e){return 'turbo'}})();

export function supportsWebGL(){
  try{ const c=document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); }catch(e){ return false; }
}
export function isLowPower(){
  return document.documentElement.classList.contains('lowpower') || matchMedia('(max-width: 820px)').matches;
}

export function makeRenderer(canvas,{alpha=false,preserve=false}={}){
  const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha,preserveDrawingBuffer:preserve,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio, isLowPower()?1.25:1.75));
  r.toneMapping=THREE.NeutralToneMapping; r.toneMappingExposure=.92; r.outputColorSpace=THREE.SRGBColorSpace;
  r.localClippingEnabled=true;
  return r;
}

/* Hexagon-light garage environment: emissive honeycomb panels used for reflections (reference: hex LED ceiling). */
export function hexEnvironment(renderer,{light=false}={}){
  const pm=new THREE.PMREMGenerator(renderer);
  const env=new RoomEnvironment(); // base soft studio
  const hex=new THREE.Group();
  const g=new THREE.RingGeometry(.42,.5,6,1); const m=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
  m.color.setScalar(light?3:6);
  for(let i=-5;i<=5;i++) for(let j=-4;j<=4;j++){ const h=new THREE.Mesh(g,m); h.rotation.x=Math.PI/2; h.position.set(i*0.9+(j%2?0.45:0), 4.6, j*0.78); hex.add(h); }
  env.add(hex);
  const tex=pm.fromScene(env,0.03).texture; pm.dispose();
  return tex;
}

/* Photographed studio light (Poly Haven "Studio Small 09", CC0) for realistic paint reflections. */
const envCache={};
export function hdrEnvironment(renderer,url='assets/models/studio_small_09_1k.hdr'){
  if(!envCache[url]) envCache[url]=import('three/addons/loaders/RGBELoader.js').then(({RGBELoader})=>new Promise((res,rej)=>new RGBELoader().load(url,hdr=>{
    const pm=new THREE.PMREMGenerator(renderer); const t=pm.fromEquirectangular(hdr).texture; hdr.dispose(); pm.dispose(); res(t); },undefined,rej)));
  return envCache[url];
}

export function carbonTexture(){
  const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d');
  x.fillStyle='#141518'; x.fillRect(0,0,128,128);
  for(let i=0;i<8;i++) for(let j=0;j<8;j++){ const g=x.createLinearGradient(i*16,j*16,i*16+16,j*16+16); const a=(i+j)%2;
    g.addColorStop(0,a?'#2a2c31':'#17181b'); g.addColorStop(.5,a?'#3a3d43':'#1f2024'); g.addColorStop(1,a?'#1d1e22':'#2b2d32'); x.fillStyle=g; x.fillRect(i*16+1,j*16+1,14,14); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(18,18); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t;
}

const draco=new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/');
const loader=new GLTFLoader(); loader.setDRACOLoader(draco);
const cache={};

/* Loads the car and normalises materials. Returns a controller. */
export async function loadCar(id='g82',{onProgress}={}){
  const spec=CARS[id];
  if(!cache[id]) cache[id]=new Promise((res,rej)=>loader.load(spec.url,res,e=>onProgress&&e.total&&onProgress(e.loaded/e.total),rej));
  const gltf=await cache[id];
  const root=gltf.scene.clone(true);
  const M={
    paint:new THREE.MeshPhysicalMaterial({color:0x2a2d31,metalness:.82,roughness:.3,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.2}),
    black:new THREE.MeshPhysicalMaterial({color:0x0b0b0c,metalness:.1,roughness:.38,clearcoat:.6,clearcoatRoughness:.2}),
    glass:new THREE.MeshPhysicalMaterial({color:0x0a0b0d,metalness:0,roughness:.02,transmission:0,transparent:true,opacity:.72,envMapIntensity:1.6}),
    caliper:new THREE.MeshPhysicalMaterial({color:0xE1251B,metalness:.2,roughness:.35,clearcoat:.7}),
    wheel:new THREE.MeshPhysicalMaterial({color:0x1b1c1f,metalness:.7,roughness:.35,clearcoat:.4}),
    carbon:new THREE.MeshPhysicalMaterial({color:0xffffff,map:carbonTexture(),metalness:.25,roughness:.28,clearcoat:1,clearcoatRoughness:.05}),
    tips:new THREE.MeshPhysicalMaterial({color:0x2a2b2f,metalness:1,roughness:.25,emissive:0x000000})
  };
  const parts={}; const pre=spec.prefix;
  root.traverse(o=>{
    if(o.name&&o.name.startsWith(pre)) parts[o.name.slice(pre.length).replace(/(\d{3})$/,'.$1')]=o;
    if(!o.isMesh) return;
    o.castShadow=o.receiveShadow=false;
    const owner=(()=>{let p=o;while(p&&!/^M4_2024_/.test(p.name||''))p=p.parent;return p?p.name:''})();
    const mats=Array.isArray(o.material)?o.material:[o.material];
    const out=mats.map(m=>{ const n=m.name||'';
      if(n.startsWith('VH_')){ const k=n.slice(3); o.userData.mat=k;
        if(k==='paint') return M.paint; if(k==='carbon') return M.carbon; if(k==='glass') return M.glass; if(k==='caliper') return M.caliper;
        if(k==='wheel') return M.wheel; if(k==='tips') return M.tips; if(k==='black') return M.black;
        if(m.isMeshStandardMaterial){ m.envMapIntensity=1.1; if(k==='tail'){ m.emissiveIntensity=1.4; } }
        return m; }
      if(n==='M4_2024_paint') return /roof_carbon/.test(owner)?M.carbon:M.paint;
      if(n==='M4_2024_Carbon1') return M.carbon;
      if(n==='M4_2024_glass') return M.glass;
      if(n==='M4_2024_yellow') return M.caliper;
      if(/badge/.test(n)) return M.black;
      if(n==='M4_2024_Black'){ if(/wheels_m/.test(owner)) return M.wheel; if(/exhaust_double/.test(owner)) return M.tips; return M.black; }
      if(n==='invisible_all'){ o.visible=false; return m; }
      if(m.isMeshStandardMaterial){ m.envMapIntensity=1; }
      return m; });
    o.material=Array.isArray(o.material)?out:out[0];
  });
  // carbon roof default on, painted roof hidden (avoid z-fighting)
  if(parts.roof&&id!=='turbo') parts.roof.visible=false;
  const box=new THREE.Box3().setFromObject(root); const size=box.getSize(new THREE.Vector3());
  const ctl={root,parts,M,box,size,spec,labels:LABELS_BY[id]||LABELS_BY.g82,
    setPaint(hex,finish='gloss',type='metallic'){ const P=M.paint; P.color.set(hex);
      const met=type==='solid'?.04:type==='pearl'?.3:type==='shift'?.55:.72;
      P.specularIntensity=1; if(finish==='matte'){P.roughness=.86;P.clearcoat=0;P.envMapIntensity=.45;P.metalness=met*.35;P.sheen=.25;}
      else if(finish==='satin'){P.roughness=.5;P.clearcoat=.35;P.clearcoatRoughness=.55;P.envMapIntensity=.95;P.metalness=met*.8;P.sheen=.6;}
      else {P.metalness=type==='solid'?0:met*.45;P.roughness=type==='solid'?.45:.32;P.clearcoat=1;P.clearcoatRoughness=.02;P.envMapIntensity=type==='solid'?1.3:1.2;P.specularIntensity=type==='solid'?.22:.6;P.sheen=0; P.color.multiplyScalar(.74);}
      P.sheenRoughness=.7; P.sheenColor.copy(P.color).multiplyScalar(1.4);
      P.iridescence=type==='pearl'?.6:type==='shift'?1:0; P.iridescenceIOR=type==='shift'?2.1:1.6; P.iridescenceThicknessRange=type==='shift'?[250,950]:[180,480];
      P.needsUpdate=true; },
    setCarbonRoof(on){ if(parts.roof_carbon) parts.roof_carbon.visible=on; if(parts.roof) parts.roof.visible=!on; },
    setCarbonFinish(f){ M.carbon.roughness=f==='matte'?.55:.28; M.carbon.clearcoat=f==='matte'?0:1; M.carbon.map.repeat.set(f==='forged'?6:18,f==='forged'?6:18); M.carbon.map.offset.set(0,0); if(f==='forged'){M.carbon.map=forgedTexture();M.carbon.needsUpdate=true}else if(M.carbon.map._forged){M.carbon.map=carbonTexture();M.carbon.needsUpdate=true} },
    setCaliper(hex){ M.caliper.color.set(hex); },
    setWheel(hex,metal=.7){ M.wheel.color.set(hex); M.wheel.metalness=metal; },
    setTipsGlow(k){ M.tips.emissive.setRGB(1.0*k,0.42*k,0.08*k); M.tips.emissiveIntensity=2.2*k; }
  };
  return ctl;
}
function forgedTexture(){
  const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); x.fillStyle='#16171a'; x.fillRect(0,0,256,256);
  for(let i=0;i<260;i++){ x.fillStyle=`hsl(220 4% ${8+Math.random()*22}%)`; x.beginPath(); const px=Math.random()*256,py=Math.random()*256; x.moveTo(px,py); for(let k=0;k<4;k++) x.lineTo(px+(Math.random()-.5)*60,py+(Math.random()-.5)*60); x.closePath(); x.fill(); }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; t._forged=true; return t;
}

/* Blueprint linework: an EdgesGeometry line set for every mesh, parented to it so it follows explode transforms. */
export function addEdges(ctl,{color=0xF5F5F4,angle=28}={}){
  const mat=new THREE.LineBasicMaterial({color,transparent:true,opacity:0,depthWrite:false});
  const lines=[];
  ctl.root.traverse(o=>{ if(!o.isMesh||o.userData.edge) return; if(/interior|belt|tire/.test(o.userData.mat||'')) return; if(/interior|dash|undertray|body_ground|tubs|fenderint|heatshield/.test(o.parent?.name||o.name)) return;
    const eg=new THREE.EdgesGeometry(o.geometry,angle); const l=new THREE.LineSegments(eg,mat); l.userData.edge=true; l.userData.count=eg.attributes.position.count; l.renderOrder=2; o.add(l); lines.push(l); });
  return {mat,lines,setDraw(k){ for(const l of lines){ l.geometry.setDrawRange(0,Math.floor(l.userData.count*k/2)*2); } }};
}

/* Explode map — offsets (metres, car space: +Z front, +Y up, ±X sides) and category labels. */
const EXPLODE_BY={gt3:[['bumper_F',[0,-.05,1.2]],['wing',[0,.9,-.4]],['enginelid',[0,.75,-.35]],['diffuser',[0,-.3,-1.2]],['exhaust',[0,-.35,-1.6]],['tips',[0,-.35,-1.75]],
  ['door_L',[.6,0,0]],['door_R',[-.6,0,0]],['mirror_L',[.8,.25,0]],['mirror_R',[-.8,.25,0]],['headlights',[0,.1,.85]],['taillights',[0,.15,-.8]],['sideskirt',[0,-.3,0]],['roof',[0,1.05,0]],['intercooler',[0,-.2,1.6]],['intakes',[0,1.3,0]],['windscreen',[0,.6,.25]]],
  turbo:[['bumper_F',[0,-.05,1.2]],['hood',[0,.95,.3]],['headlights',[0,.15,.8]],['wing',[0,.95,-.4]],['enginelid',[0,.75,-.3]],['diffuser',[0,-.3,-1.2]],['taillights',[0,.15,-.85]],
  ['door_L',[.65,0,0]],['door_R',[-.65,0,0]],['mirror_L',[.85,.25,0]],['mirror_R',[-.85,.25,0]],['sideskirt',[0,-.32,0]],['roof',[0,1.05,0]]]};
export const EXPLODE=[
  ['bumper_F',[0,-.05,1.25]],['grille_F_competi',[0,.05,1.55]],['bumperbar_F',[0,0,.9]],['hood',[0,1.05,.35]],['roof_carbon',[0,1.15,0]],
  ['mirror_L',[.75,.25,0]],['mirror_R',[-.75,.25,0]],['trunk',[0,.75,-.55]],['bumper_R',[0,-.05,-1.05]],['diffuser',[0,-.35,-1.45]],
  ['exhaust_double_straight',[0,-.25,-1.95]],['exh_muffler_R',[0,-.55,-.9]],['exhaust_R',[0,-.7,0]],['intake',[0,1.75,.25]],['v8_intake',[0,1.45,.1]],
  ['v8_block',[0,.95,.1]],['engine',[0,.95,.1]],['enginecover',[0,1.3,.15]],['intercooler',[0,-.15,2.05]],['radiator',[0,.1,1.75]],['strutbrace_F',[0,1.6,.2]],
  ['headlight_L',[.35,.05,.75]],['headlight_R',[-.35,.05,.75]],['headlightglass_L',[.35,.05,.8]],['headlightglass_R',[-.35,.05,.8]],
  ['fender_L',[.45,0,0]],['fender_R',[-.45,0,0]],['door_FL',[.55,0,0]],['door_FR',[-.55,0,0]],['doorglass_FL',[.55,0,0]],['doorglass_FR',[-.55,0,0]],
  ['sideskirt',[0,-.3,0]],['spring_R',[0,-.4,0]],['strut_F',[0,-.3,0]]
];
const LABELS_GT3=[
  ['01','Aero & body kits','category.html?c=aero','bumper_F'],
  ['02','Carbon parts','category.html?c=carbon','wing'],
  ['03','Intakes','category.html?c=intakes','intakes'],
  ['04','Turbo & intercoolers','category.html?c=turbo','intercooler'],
  ['05','Exhausts','category.html?c=exhausts','tips'],
  ['06','Wheels & tyres','category.html?c=wheels','corner_FL'],
  ['07','ECU upgrades','ecu.html','enginelid']
];
export const LABELS=[
  ['01','Aero & body kits','category.html?c=aero','bumper_F'],
  ['02','Carbon parts','category.html?c=carbon','hood'],
  ['03','Intakes','category.html?c=intakes','intake'],
  ['04','Turbo & intercoolers','category.html?c=turbo','intercooler'],
  ['05','Exhausts','category.html?c=exhausts','exhaust_double_straight'],
  ['06','Wheels & tyres','category.html?c=wheels','wheels_m_black'],
  ['07','ECU upgrades','ecu.html','v8_block']
];
const LABELS_TS=[
  ['01','Aero & body kits','category.html?c=aero','bumper_F'],
  ['02','Carbon parts','category.html?c=carbon','wing'],
  ['03','Intakes','category.html?c=intakes','enginelid'],
  ['04','Turbo & intercoolers','category.html?c=turbo','diffuser'],
  ['05','Exhausts','category.html?c=exhausts','taillights'],
  ['06','Wheels & tyres','category.html?c=wheels','corner_FL'],
  ['07','ECU upgrades','ecu.html','hood']
];
export const LABELS_BY={g82:LABELS,gt3:LABELS_GT3,turbo:LABELS_TS};
export function explodeController(ctl){
  const items=[];
  const add=(o,off)=>{ items.push({o,base:o.position.clone(),off:new THREE.Vector3(...off)}); };
  for(const [n,off] of (EXPLODE_BY[ctl.spec.id]||EXPLODE)){ const o=ctl.parts[n]; if(o) add(o,off); }
  if(ctl.spec.id==='gt3'||ctl.spec.id==='turbo'){ for(const k of ['FL','FR','RL','RR']){ const o=ctl.parts['corner_'+k]; if(o) add(o,[k[1]==='L'?1:-1,0,0]); } return { set(k){ for(const it of items){ it.o.position.copy(it.base).addScaledVector(it.off,k); } } }; }
  // wheel corners outward
  ctl.root.traverse(o=>{ if(/^M4_2024_(wheels_m_black|tire_pzero|caliper_FL_yellow|brakedisc_F)/.test(o.name||'')&&o.parent===ctl.root||(o.parent&&o.parent.isScene&&/^M4_2024_(wheels|tire|caliper|brakedisc)/.test(o.name||''))){ const s=Math.sign(o.position.x)||1; const kind=/wheels/.test(o.name)?1.05:/tire/.test(o.name)?1.25:/caliper/.test(o.name)?.55:.35; add(o,[s*kind,0,0]); } });
  return { set(k){ for(const it of items){ it.o.position.copy(it.base).addScaledVector(it.off,k); } } };
}

/* World-space anchor of a named part (for HTML labels). */
export function anchor(ctl,name,target=new THREE.Vector3()){
  const o=ctl.parts[name]; if(!o) return null; const b=new THREE.Box3().setFromObject(o); return b.getCenter(target);
}

/* Floor: glossy epoxy with soft contact shadow. */
export function floor({light=false}={}){
  const g=new THREE.Group();
  const f=new THREE.Mesh(new THREE.CircleGeometry(14,64),new THREE.MeshStandardMaterial({color:light?0xe9e9e6:0x0c0c0e,roughness:light?.35:.16,metalness:light?0:.2}));
  f.rotation.x=-Math.PI/2; g.add(f);
  const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d'); const gr=x.createRadialGradient(128,128,10,128,128,128);
  gr.addColorStop(0,'rgba(0,0,0,.85)'); gr.addColorStop(.55,'rgba(0,0,0,.45)'); gr.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=gr; x.fillRect(0,0,256,256);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(3.1,6.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,opacity:light?.55:.9}));
  sh.rotation.x=-Math.PI/2; sh.position.y=.003; g.add(sh); g.userData={f,sh};
  return g;
}

/* Hex ceiling (visible geometry) with per-panel brightness. */
export function hexCeiling({cols=13,rows=9,y=3.6}={}){
  const geo=new THREE.RingGeometry(.4,.48,6,1); geo.rotateX(Math.PI/2);
  const mat=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,toneMapped:false});
  const n=cols*rows; const mesh=new THREE.InstancedMesh(geo,mat,n); const m=new THREE.Matrix4(); const order=[];
  let k=0; for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){ const x=(i-(cols-1)/2)*.86+(j%2?.43:0), z=(j-(rows-1)/2)*.75; m.makeTranslation(x,y,z); mesh.setMatrixAt(k,m); mesh.setColorAt(k,new THREE.Color(0)); order.push({k,d:Math.hypot(x,z)+Math.random()*.6}); k++; }
  order.sort((a,b)=>a.d-b.d); const rank=new Array(n); order.forEach((o,i)=>rank[o.k]=i/n);
  const col=new THREE.Color();
  return { mesh, set(p,tint=1){ for(let i=0;i<n;i++){ const on=Math.min(1,Math.max(0,(p-rank[i])*8)); const fl=on>0&&on<1?(Math.random()>.5?1:.3):1; col.setScalar(on*fl*1.6*tint); mesh.setColorAt(i,col); } mesh.instanceColor.needsUpdate=true; } };
}
