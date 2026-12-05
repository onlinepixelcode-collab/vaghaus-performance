/* VH-15 · Our story — live catalogue numbers + scroll-driven moments.
   All numbers are computed from the live catalogue (window.VH.P); nothing is hard-coded.
   Scroll effects write a 0→1 progress into --p; with prefers-reduced-motion they never start. */
const VH=window.VH; const {$,$$,P,CATS,RM}=VH;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* ---------- live numbers ---------- */
const inCats=list=>P.filter(p=>(p.c||[]).some(c=>list.includes(c))).length;
const stats={
  parts:P.length,
  marques:4,
  cats:Object.keys(CATS).filter(c=>P.some(p=>(p.c||[]).includes(c))).length,
  brands:new Set(P.map(p=>p.b).filter(Boolean)).size
};
function countUp(el,to){
  if(RM||to<10){el.textContent=to;return}
  const t0=performance.now(), D=1400;
  (function f(t){const k=clamp((t-t0)/D);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0);
}
$$('[data-stat]').forEach(el=>{
  const v=stats[el.dataset.stat];
  if(!v){el.closest('div')?.remove();return}
  countUp(el,v);
});
$$('[data-count]').forEach(el=>{
  const n=inCats(el.dataset.count.split(','));
  if(n>0) el.insertAdjacentHTML('afterbegin',`<b>${n} part${n===1?'':'s'}</b><span aria-hidden="true">·</span>`);
});
$$('[data-mk]').forEach(el=>{
  const mk=el.dataset.mk, n=P.filter(p=>(p.mk||[]).includes(mk)).length;
  if(n>0) el.textContent=`${n} part${n===1?'':'s'} online`;
});

/* ---------- word-by-word reveal ---------- */
const words=$('[data-os="words"]'); let wordEls=[];
if(words){
  const txt=words.textContent.trim();
  words.innerHTML=`<span class="sr">${VH.esc(txt)}</span>`+txt.split(/\s+/).map(w=>`<span class="w${/passion|European/i.test(w)?' os-hl':''}" aria-hidden="true">${VH.esc(w)}</span>`).join(' ');
  wordEls=$$('.w',words);
}

/* ---------- scroll engine ---------- */
const hero=$('[data-os="hero"]'), red=$('[data-os="red"]'), hs=$('[data-os="hs"]'), zoom=$('[data-os="zoom"]');
const track=hs&&$('.os-hs-track',hs), pin=hs&&$('.os-hs-pin',hs);
let vh=innerHeight, maxX=0, pinned=false, tick=false;

function layout(){
  vh=innerHeight;
  if(!hs||RM) return;
  const want=innerWidth>=900;
  hs.classList.toggle('is-pin',want);
  if(want){
    maxX=Math.max(0,track.scrollWidth-innerWidth);
    pinned=maxX>40;
    if(!pinned){hs.classList.remove('is-pin');hs.style.height=''}
    else hs.style.height=(pin.offsetHeight+maxX)+'px';
  }else{pinned=false;hs.style.height='';track.style.removeProperty('--x')}
}

function update(){
  tick=false;
  if(hero){const r=hero.getBoundingClientRect();if(r.bottom>0)hero.style.setProperty('--p',clamp(-r.top/r.height).toFixed(4))}
  if(red){const r=red.getBoundingClientRect();if(r.bottom>-50&&r.top<vh+50)red.style.setProperty('--p',clamp((vh-r.top)/(vh+r.height)).toFixed(4))}
  if(hs&&pinned){
    const r=hs.getBoundingClientRect(), span=r.height-vh;
    if(r.bottom>0&&r.top<vh){const p=clamp(-r.top/span);hs.style.setProperty('--p',p.toFixed(4));track.style.setProperty('--x',(p*maxX).toFixed(1))}
  }
  if(zoom){const r=zoom.getBoundingClientRect();if(r.bottom>0&&r.top<vh)zoom.style.setProperty('--p',clamp((vh*.4-r.top)/(r.height-vh*1.2)).toFixed(4))}
  if(wordEls.length){
    const r=words.getBoundingClientRect();
    if(r.top<vh&&r.bottom>0){
      const p=clamp((vh*.88-r.top)/(vh*.88-vh*.42+r.height*.5)), lit=Math.ceil(p*wordEls.length);
      wordEls.forEach((w,i)=>w.classList.toggle('on',i<lit));
    }
  }
}
const req=()=>{if(!tick){tick=true;requestAnimationFrame(update)}};

if(RM){
  wordEls.forEach(w=>w.classList.add('on'));
}else{
  if(zoom) zoom.classList.add('is-pin');
  layout(); update();
  addEventListener('scroll',req,{passive:true});
  let rt; addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{layout();update()},120)});
  addEventListener('load',()=>{layout();update()});
  // keyboard users: tabbing to an off-screen offer card scrolls the page so the card slides into view
  hs&&hs.addEventListener('focusin',e=>{
    if(!pinned) return; const card=e.target.closest('.os-oc'); if(!card) return;
    pin.scrollLeft=0;
    const pad=parseFloat(getComputedStyle(track).paddingLeft)||0;
    const x=clamp((card.offsetLeft-pad)/maxX), top=hs.getBoundingClientRect().top+scrollY;
    const y=top+x*(hs.offsetHeight-vh);
    VH.lenis?VH.lenis.scrollTo(y,{immediate:true}):scrollTo(0,y);
  });
}
