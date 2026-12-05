/* VH-19 · Contact — location map.
   The address lives in one place: data-address on [data-map] in src/pages/contact.html.
   While it is empty the page shows a "coming soon" panel; once filled, this embeds the
   Google map and turns the card button into a "Get directions" link. */
const VH=window.VH; const {$}=VH;
const box=$('[data-map]');
const addr=(box?.dataset.address||'').trim();
if(box&&addr){
  const q=encodeURIComponent(addr);
  const frame=$('.ct-map-frame',box);
  frame.innerHTML=`<iframe src="https://www.google.com/maps?q=${q}&output=embed" title="Map showing VagHaus Performance at ${VH.esc(addr)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
  box.classList.add('has-map');
  const t=$('[data-addr-text]',box); if(t) t.textContent=addr;
  const a=$('[data-dir-link]',box);
  if(a){
    a.href=`https://www.google.com/maps/dir/?api=1&destination=${q}`;
    a.textContent='Get directions';
    a.removeAttribute('data-wa');
    a.addEventListener('click',()=>VH.track('directions_click',{ctx:'contact'}));
  }
}
