/* VagHaus concept builds — rendered in the VagHaus Studio on a generic BMW M4 G82 model.
   These are CONCEPTS (clearly labelled), not customer cars. Every part is a real catalogue listing, resolved by exact title.
   Customer builds from @vaghaus_sa are added by the client (see VH_CUSTOMER_BUILDS). */
window.VH_BUILDS=[
 {id:'carbon-street',name:'Carbon Street',style:'Street',stage:'Stage: Styling',platform:'BMW',chassis:'G82',car:'BMW M4 Competition G82',paint:'#2a2d31',finish:'gloss',bg:'#C81E16',caliper:'#E1251B',wheel:'#1b1c1f',
  note:'Graphite paint, carbon everything that touches air. A sharp OEM+ street car that still daily-drives.',
  parts:['BMW G80/G82 ST Grille Carbon Fibre','Set of Splitters BMW M4 Coupe G82 / G82 Facelift','G80/G82 EU Style Diffuser','G8X Carbon Exhaust Tip Set','G22/G82 V Style Boot Spoiler']},
 {id:'track-ready',name:'Track Ready',style:'Track',stage:'Stage: Power + protection',platform:'BMW',chassis:'G82',car:'BMW M4 Competition G82',paint:'#d9dbde',finish:'gloss',bg:'#2B4BFF',caliper:'#E0A63A',wheel:'#2a2b2f',
  note:'Software, breathing and protection for hard laps — the S58 kept cool and fed.',
  parts:['VAGHAUS S100 BMW S58 Performance Package','MST Performance Turbo Inlet Kit for BMW G87 M2 G80 M3 G82 M4 S58','G8X Pre-Preg Carbon Engine Strut Brace','S58 G8X ENGINE OIL COOLER GUARD','BMW LED Magnetic RPM Paddle Shifters']},
 {id:'stealth',name:'Stealth Black',style:'Stealth Black',stage:'Stage: Styling + sound',platform:'BMW',chassis:'G82',car:'BMW M4 Competition G82',paint:'#0f1012',finish:'satin',bg:'#7d828a',caliper:'#1b1c1f',wheel:'#111214',
  note:'Satin black, smoked lights, gloss-black details and a valved Kline cat-back. Seen before it is heard.',
  parts:['BMW G80/G82 Grille Set','G80/G82 MHC Bumper Vents','G80/G82 Carbon MP Rear Spats','G80 MP Side Skirts','VLAND G20/G80 Tail Lights','Kline BMW M4 Valvetronic Cat-Back System Stainless Steel']},
 {id:'show-spec',name:'Show Spec',style:'Show',stage:'Stage: Full aero',platform:'BMW',chassis:'G82',car:'BMW M4 Competition G82',paint:'#E0A63A',finish:'gloss',bg:'#121316',caliper:'#0b0b0c',wheel:'#1b1c1f',
  note:'Loud colour, swan-neck-style carbon wing and CSL details. Built to stop people at the meet.',
  parts:['Carbon Spoiler With External Brackets Uprights + LED BMW M4 G82 / G82 Facelift / M440i / 4 M-Pack G22 / G22 Facelift','G80/G82 CSL Front Lip','G80/G82 Red CSL Grille','G8X Carbon Seat Covers','Functional M1/M2 Buttons']}
];
/* Client-supplied customer builds go here (photos/videos with owner permission). Left empty — no invented builds. */
window.VH_CUSTOMER_BUILDS=[];
window.VH_resolveBuild=function(b){const P=window.VH_PRODUCTS||[];const parts=b.parts.map(t=>P.find(p=>p.t===t)).filter(Boolean);return Object.assign({},b,{items:parts,total:parts.reduce((a,p)=>a+p.p,0)})};
