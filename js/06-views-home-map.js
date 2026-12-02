/* ---------- views ---------- */
/* ---------- map: where your day happens, and how far apart it is ---------- */
const MPOS={N:[78,70],S:[96,166],M:[196,52],P:[270,150]};
function mapDay(){return S.phase==='onsite'?2:S.day}
function whereNow(){ /* onsite: the venue of what's running or just ended; otherwise nothing */
  if(S.phase!=='onsite')return null;const it=items(2).filter(x=>!x.cancelled&&x.start<=S.clock);return it.length?it[it.length-1].venue:'N'}
function nextUp(){if(S.phase!=='onsite')return null;return items(2).filter(x=>!x.cancelled&&x.start>S.clock)[0]||null}
function bigMap(here,to,sel,meLbl='you'){
  const p=MPOS,ln=(a,b,attr)=>`<line x1="${p[a][0]}" y1="${p[a][1]}" x2="${p[b][0]}" y2="${p[b][1]}" ${attr}/>`;
  const paths=[['N','S'],['N','M'],['N','P'],['S','P'],['S','M'],['M','P']].map(([a,b])=>ln(a,b,'stroke="var(--sep)" stroke-width="3" stroke-linecap="round"')+`<text class="wt" x="${(p[a][0]+p[b][0])/2}" y="${(p[a][1]+p[b][1])/2-4}" text-anchor="middle">${walk(a,b)}′</text>`).join('');
  const route=here&&to&&here!==to?ln(here,to,'stroke="var(--ac)" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 11"'):'';
  const D=mapDay(),cnt=v=>items(D).filter(x=>x.venue===v&&!x.cancelled).length;
  const pins=Object.keys(p).map(k=>{const [x,y]=p[k],on=k===to,me=k===here,sl=k===sel,n=cnt(k);
    return `<g class="mpin${sl?' sel':''}" data-act="venue" data-id="${k}" role="button" tabindex="0" aria-label="${V[k].n}${n?', '+n+' in your plan':''}">
      <circle cx="${x}" cy="${y}" r="22" fill="transparent"/><rect x="${k==='P'||k==='N'?x-44:x-14}" y="${k==='P'?y-14:k==='N'?y-34:k==='S'?y-14:y-28}" width="${k==='P'||k==='N'?88:96}" height="${k==='P'||k==='N'?52:42}" fill="transparent"/>
      ${me?`<circle class="mepulse" cx="${x}" cy="${y}" r="15" fill="var(--ac)" opacity=".18"/>`:''}
      <circle cx="${x}" cy="${y}" r="${on||me?11:9}" fill="${on?'var(--ac)':me?'var(--ink)':'var(--cell)'}" stroke="${on||me?'var(--cell)':'var(--gry)'}" stroke-width="3"/>
      ${n&&!on&&!me?`<text class="mn" x="${x}" y="${y+4}" text-anchor="middle">${n}</text>`:''}
      <text class="ml" x="${x+(k==='P'||k==='N'?0:16)}" y="${y+(k==='P'?32:k==='S'?5:k==='N'?-19:-12)}" text-anchor="${k==='P'||k==='N'?'middle':'start'}">${V[k].s}${me&&meLbl?' · '+meLbl:''}</text></g>`}).join('');
  return `<svg class="bigmap" viewBox="0 0 320 210" role="img" aria-label="Venue map">
    <path d="M238 210 C246 170 262 120 248 80 C238 50 262 18 290 0 L320 0 L320 210 Z" fill="var(--water)"/>
    <text x="304" y="22" text-anchor="end" class="mb">Bay</text>
    <path d="M0 112 H230 M140 0 V210" stroke="var(--fill)" stroke-width="10" fill="none"/>
    ${paths}${route}${pins}</svg>`;
}
/* which maps this event has: large events have both (interactive opens by default), small events only flat plans */
const EVENT_MAPS={interactive:true,plans:true};
const FLOORS={N:[['Level 1',['Keynote Hall','Lobby','Expo Hall','Lounge 2','Badge Pickup']],['Level 2',['Room 2003','Room 2006','Room 2010','Room 2014']]],
  S:[['Level 1',['Campground','Theater 1','Café']],['Level 2',['Room 210','Room 214','Room 218']]],
  P:[['Main Deck',['Stage A','Stage B','Main Deck','Slack Lounge','Startup Row']]],
  M:[['Ballroom Level',['Ballroom A','Ballroom B','Foyer']]]};
function floorSvg(v,fi,D){const [name,rooms]=FLOORS[v][fi],top=Math.ceil(rooms.length/2);
  const mine=r=>items(D).some(x=>x.venue===v&&!x.cancelled&&String(x.room).includes(r));
  const row=(arr,y,h)=>{const w=(300-(arr.length-1)*6)/arr.length;return arr.map((r,i)=>{const x=10+i*(w+6),m=mine(r);return `<rect class="rm${m?' mine':''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text x="${x+w/2}" y="${y+h/2+3}" text-anchor="middle">${esc(r)}</text>${m?`<circle cx="${x+w-9}" cy="${y+9}" r="4" fill="var(--ac)"/>`:''}`}).join('')};
  return `<svg class="fplan" viewBox="0 0 320 210" role="img" aria-label="${V[v].n}, ${name} floor plan"><rect x="4" y="4" width="312" height="202" rx="12" fill="none" stroke="var(--sep)" stroke-width="2"/>${row(rooms.slice(0,top),12,80)}<rect class="cor" x="10" y="98" width="300" height="20" rx="4"/><text class="cl" x="160" y="111" text-anchor="middle">Corridor</text>${rooms.length>top?row(rooms.slice(top),124,76):''}<path d="M4 100l9 8-9 8z" fill="var(--ac)"/></svg>`}
const pzCtl=()=>`<div class="pzc glass"><button data-act="pz" data-id="in" aria-label="Zoom in">+</button><i></i><button data-act="pz" data-id="out" aria-label="Zoom out">−</button><i></i><button data-act="pz" data-id="reset" aria-label="Reset view">${ic('sync',16)}</button></div>`;
function plansView(D){const v=FLOORS[S.fpV]?S.fpV:'N',fl=FLOORS[v],fi=Math.min(S.fpF||0,fl.length-1);
  let h=`<div class="scr hs" role="group" aria-label="Venue">${Object.keys(FLOORS).map(k=>`<button class="cap press" data-act="fpv" data-id="${k}" aria-pressed="${k===v}">${V[k].s}</button>`).join('')}</div>`;
  if(fl.length>1)h+=`<div class="segc" style="margin-top:6px" role="group" aria-label="Floor">${fl.map((f,i)=>`<button data-act="fpf" data-id="${i}" aria-pressed="${i===fi}">${f[0]}</button>`).join('')}</div>`;
  h+=`<div class="pz plan" data-pz="fp-${v}-${fi}" style="margin-top:12px">${floorSvg(v,fi,D)}${pzCtl()}</div>`;
  h+=`<p class="foot" style="margin-top:10px">${V[v].n} · ${fl[fi][0]}. Rooms marked blue have something in your plan ${S.phase==='onsite'?'today':'on '+dshort(D)}.</p>`;
  h+=`<div class="grp" style="margin-top:12px"><button class="rw" data-act="venue" data-id="${v}"><span class="grow">What’s on at ${V[v].s}</span>${chev()}</button></div>`;
  return h}
/* pan and zoom: drag to pan, pinch or ctrl/⌘-scroll to zoom, double-tap to zoom in; taps on pins still go through */
const PZ={};
function pzApply(el){const s=PZ[el.dataset.pz],svg=el.querySelector('svg');if(!svg)return;const W=el.clientWidth,Hh=el.clientHeight;
  s.k=Math.min(4,Math.max(1,s.k));s.x=Math.min(0,Math.max(W-W*s.k,s.x));s.y=Math.min(0,Math.max(Hh-Hh*s.k,s.y));svg.style.transform=`translate(${s.x}px,${s.y}px) scale(${s.k})`}
function pzZoom(el,f,cx,cy){const s=PZ[el.dataset.pz];if(cx==null){cx=el.clientWidth/2;cy=el.clientHeight/2}const k=Math.min(4,Math.max(1,s.k*f)),q=k/s.k;s.x=cx-(cx-s.x)*q;s.y=cy-(cy-s.y)*q;s.k=k;pzApply(el)}
function pzInit(){document.querySelectorAll('#main .pz').forEach(el=>{const key=el.dataset.pz;PZ[key]=PZ[key]||{x:0,y:0,k:1};pzApply(el);if(el.dataset.b)return;el.dataset.b=1;
  const pts=new Map();let d0=null,moved=false;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.pzc'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1){d0={x:e.clientX,y:e.clientY};moved=false}});
  el.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const s=PZ[key],n={x:e.clientX,y:e.clientY};
    if(pts.size===1){if(!moved&&Math.hypot(n.x-d0.x,n.y-d0.y)<6)return;if(!moved){moved=true;el.classList.add('drag');try{el.setPointerCapture(e.pointerId)}catch(_){}}s.x+=n.x-p.x;s.y+=n.y-p.y;pts.set(e.pointerId,n);pzApply(el);return}
    const ids=[...pts.keys()],o=pts.get(ids[0]===e.pointerId?ids[1]:ids[0]);if(!o)return;moved=true;try{el.setPointerCapture(e.pointerId)}catch(_){}
    const r=el.getBoundingClientRect(),d1=Math.hypot(p.x-o.x,p.y-o.y),d2=Math.hypot(n.x-o.x,n.y-o.y);pts.set(e.pointerId,n);
    const m1={x:(p.x+o.x)/2-r.left,y:(p.y+o.y)/2-r.top},m2={x:(n.x+o.x)/2-r.left,y:(n.y+o.y)/2-r.top};s.x+=m2.x-m1.x;s.y+=m2.y-m1.y;pzZoom(el,d2/Math.max(1,d1),m2.x,m2.y)});
  const end=e=>{pts.delete(e.pointerId);if(!pts.size){el.classList.remove('drag');if(moved){swFired=true;setTimeout(()=>swFired=false,80)}}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const r=el.getBoundingClientRect();pzZoom(el,Math.exp(-e.deltaY*.01),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  el.addEventListener('dblclick',e=>{if(e.target.closest('.pzc'))return;const r=el.getBoundingClientRect();pzZoom(el,2,e.clientX-r.left,e.clientY-r.top)})})}
function mapView(){
  const here=whereNow(),nx=nextUp(),D=mapDay();
  const mode=!EVENT_MAPS.interactive?'plans':(S.mapMode==='plans'&&EVENT_MAPS.plans?'plans':'live');
  let h=`<h1 class="lt">Map</h1><p class="sub">Harbor Summit ’26 · 4 venues, up to ${Math.max(...Object.values(WK))+(rainy()?3:0)} min apart</p>${offRow()}`;
  if(EVENT_MAPS.interactive&&EVENT_MAPS.plans)h+=`<div class="segc mapseg" role="group" aria-label="Map type"><button data-act="mapmode" data-id="live" aria-pressed="${mode==='live'}">Interactive</button><button data-act="mapmode" data-id="plans" aria-pressed="${mode==='plans'}">Floor Plans</button></div>`;
  if(mode==='plans')return h+plansView(D);
  h+=`<div class="mapcard"><div class="pz" data-pz="live">${bigMap(here,nx&&nx.venue,null)}${pzCtl()}</div>`;
  if(nx){const w=walk(here,nx.venue),leave=nx.start-w;
    h+=`<button class="mapnext press" data-act="${nx.k==='s'?'open':'openb'}" data-id="${nx.id}"><span class="grow"><span class="m" style="display:block;margin:0">${w?`${w} min walk${rainy()&&(here==='P'||nx.venue==='P')?' (rain)':''} · leave by ${t(leave)}`:'Same building'}</span><span class="t" style="display:block">${esc(nx.title)}</span><span class="m" style="display:block;margin:0">${V[nx.venue].s} · ${esc(nx.room)} · ${t(nx.start)}</span></span>${chev()}</button>`}
  else h+=`<p class="mapnote">${S.phase==='onsite'?'Nothing else planned today. Tap a venue to see what’s on there.':'Tap a venue to see what’s on there.'}</p>`;
  h+=`</div>`;
  h+=sh('Venues',S.phase==='onsite'?'Today':dshort(D));
  h+=`<div class="grp ti">${Object.keys(MPOS).map(k=>{const mine=items(D).filter(x=>x.venue===k&&!x.cancelled),w=here?walk(here,k):0;
    const nxt=mine.find(x=>S.phase!=='onsite'||x.end>S.clock);
    return `<button class="rw ti" data-act="venue" data-id="${k}">${tile(k===(nx&&nx.venue)?'b':'k','pin')}<span class="grow"><span class="t" style="display:block;font-size:16px">${V[k].n}</span><span class="m" style="display:block;margin:0">${nxt?`${esc(nxt.title)} · ${t(nxt.start)}`:mine.length?'Done here for today':'Nothing in your plan here'}</span></span>${here?`<span class="val">${k===here?'You’re here':w+' min'}</span>`:''}${chev()}</button>`}).join('')}</div>`;
  h+=`<p class="foot" style="margin-top:12px">Walking times are door to door${rainy()?', with 3 min added for rain on the way to Pier 9':''}.</p>`;
  return h;
}
function shVenue(v){
  const D=mapDay(),here=whereNow(),L=BASE.map(b=>sess(b.id)).filter(s=>s.v===v&&s.d===D).sort((a,b)=>a.s-b.s),dm=DEMOS.filter(d=>d.v===v&&d.days.includes(D));
  const live=S.phase==='onsite'?L.filter(s=>s.e>S.clock):L;
  return [V[v].n,`${bigMap(here,v,v)}
  <p class="m" style="margin-top:10px">${here?(here===v?'You’re here.':`${walk(here,v)} min walk from ${V[here].s}.`):''} ${L.length} session${L.length===1?'':'s'} ${S.phase==='onsite'?'today':'on '+dshort(D)}${dm.length?`, ${dm.length} demo${dm.length>1?'s':''}`:''}.</p>
  <p class="gh">${S.phase==='onsite'?'Still to come':'Sessions'}</p>${live.length?`<div class="grp">${live.map(s=>sessCard(s,{v:'list'})).join('')}</div>`:`<p class="empty">Nothing else here today.</p>`}
  ${dm.length?`<p class="gh">Demos</p><div class="grp ti">${dm.map(d=>`<button class="rw ti" data-act="info" data-id="${d.id}">${tile('p','play')}<span class="grow"><span class="t" style="display:block;font-size:16px">${d.t}</span><span class="m" style="display:block;margin:0">${d.rm} · ${tspan(d.s,d.e)}</span></span>${chev()}</button>`).join('')}</div>`:''}`];
}

const TITLES={today:'Harbor Summit ’26',program:'Program',plan:'Planner',map:'Map',saved:'Favorites'};
const sh=(a,w,r,late)=>`<h2 class="sech"><span>${a}${w?` <span class="shw">${w}</span>`:''}</span>${r?`<span class="shr${late?' late':''}">${r}</span>`:''}</h2>`;
/* Event identity: an original harbor illustration; the whole banner opens the event hub (info, badge, events, settings, profile) */
const ME={n:'Maya Jensen',i:'MJ',role:'Solutions Lead, Kestrel Bank',pass:'Full conference pass'};
function bannerArt(){
  return `<svg class="bart" viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2fd6"/><stop offset="1" stop-color="#5b3fd9"/></linearGradient><linearGradient id="bsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f9fb0"/><stop offset="1" stop-color="#0b4f9e"/></linearGradient><radialGradient id="bsun"><stop offset="0" stop-color="#ffe6a6"/><stop offset="1" stop-color="#ffb35c"/></radialGradient></defs>
  <rect width="400" height="190" fill="url(#bsky)"/><circle cx="330" cy="74" r="40" fill="url(#bsun)" opacity=".95"/><circle cx="330" cy="74" r="64" fill="#ffd38a" opacity=".12"/>
  <path d="M0 120 C60 108 110 126 170 116 S290 104 400 118 V190 H0Z" fill="url(#bsea)"/>
  <path d="M0 140 C70 130 130 148 200 138 S320 128 400 140 V190 H0Z" fill="#0a3f86" opacity=".7"/>
  <path d="M0 162 C80 154 150 170 220 162 S330 152 400 162 V190 H0Z" fill="#082f66" opacity=".85"/>
  <g stroke="#0a2350" stroke-width="4" stroke-linecap="round"><path d="M300 106v30M322 106v32M344 106v34M366 106v36M388 106v36"/></g><rect x="292" y="101" width="112" height="7" rx="3" fill="#0a2350"/><linearGradient id="bscr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#06123d" stop-opacity=".55"/><stop offset=".7" stop-color="#06123d" stop-opacity="0"/></linearGradient><rect width="400" height="190" fill="url(#bscr)"/>
  <g fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"><path d="M30 132c10-4 20-4 30 0M90 150c10-4 20-4 30 0M150 128c8-3 16-3 24 0"/></g></svg>`;
}
const banner=(status,meta)=>`<div class="ehero">${bannerArt()}<div class="eb-tx"><span class="eb-st">${status}</span><h1 class="eb-nm">Harbor Summit ’26</h1><span class="eb-mt">San Francisco · Dec 8–10${meta?' · '+meta:''}</span></div></div>`;
const QRPAT=(()=>{let r='',sd=7;for(let y=0;y<21;y++)for(let x=0;x<21;x++){sd=sd*16807%2147483647;const fx=x<7?x:x>13?x-14:-1,fy=y<7?y:y>13?y-14:-1;const fin=fx>=0&&fy>=0&&!(x>13&&y>13);const on=fin?(fx===0||fx===6||fy===0||fy===6||(fx>=2&&fx<=4&&fy>=2&&fy<=4)):((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12))?0:(sd>>4)%2;if(on)r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}return r})();
/* the one banner slot at the top of My Event: badge pickup before the event, the survey after it */
let SURVEY={done:false,r:0,back:'',note:''};
function phaseBanner(){
  if(S.phase==='before')return `<button class="hbn press" data-act="osheet" data-id="badge"><span class="hbni">${ic('person',22)}</span><span class="grow"><span class="t">Pick up your badge</span><span class="m">From Mon, Dec 7, ${t(840)} · 3 desks · show your code</span></span>${chev()}</button>`;
  if(S.phase==='after')return SURVEY.done?`<div class="hbn done"><span class="hbni">${ic('check',22,false,2.6)}</span><span class="grow"><span class="t">Thanks for your feedback</span><span class="m">It goes straight to the Harbor Summit team.</span></span></div>`
    :`<button class="hbn press" data-act="osheet" data-id="survey"><span class="hbni">${ic('spark',22)}</span><span class="grow"><span class="t">How was Harbor Summit?</span><span class="m">Event survey · about 2 minutes · open until Fri, Dec 18</span></span>${chev()}</button>`;
  return ''}
/* free blocks of a day you can use (at least one whole 30-min slot), walks taken off the end */
function freeBlocks(d){const live=dayState(d)==='now',prog=BASE.filter(b=>b.d===d),open=Math.min(...prog.map(b=>b.s)),close=Math.max(...prog.map(b=>b.e));
  const it=items(d).filter(x=>!x.cancelled&&x.st!=='waitlist').sort((a,b)=>a.start-b.start);
  const out=[];let cur=live?Math.max(open,S.clock):open,prev=null;
  for(const x of it){const w=prev&&prev.venue!==x.venue?walk(prev.venue,x.venue):0,use=x.start-w;
    if(use-cur>=30)out.push({from:cur,to:use,v:prev?prev.venue:x.venue,prev,next:x});
    if(x.end>cur){cur=x.end;prev=x}}
  if(close-cur>=30)out.push({from:cur,to:close,v:prev?prev.venue:'N',prev,next:null});
  return out.filter(b=>b.to-Math.ceil(b.from/30)*30>=30)}
function openIdeas(d,from){const B=freeBlocks(d);if(!B.length)return;let k=0;if(from!=null){const i=B.findIndex(b=>b.from<=from+1&&b.to>from);if(i>=0)k=i}
  openSheet('ideas',{d,blocks:B.map(b=>({from:b.from,to:b.to,v:b.v,pt:b.prev?b.prev.title:'',pv:b.prev?b.prev.venue:'',nt:b.next?b.next.title:''})),k,added:[]})}
/* Suggest ideas: one free block at a time, nothing else on screen */
function shIdeas(a){const B=a.blocks[a.k],n=a.blocks.length,last=a.k===n-1;
  const F=freeBlocks(a.d).filter(f=>f.from<B.to&&f.to>B.from);
  const R=F.flatMap(f=>recFill(a.d,Math.max(f.from,B.from),Math.min(f.to,B.to),f.v));
  const added=a.added.map(sess).filter(s=>s&&s.d===a.d&&s.s<B.to&&s.e>B.from);
  const kept=(a.kept||[]).includes(a.k);
  const dots=a.blocks.map((_,i)=>`<i class="${i<a.k?'done':i===a.k?'on':''}"></i>`).join('');
  const card=r=>`<div class="idc"><div class="idt"><b>${t(r.s.s)}</b><span>${t(r.s.e)}</span></div><div class="schrc"><button class="schrm press" data-act="open" data-id="${r.id}"><span class="schrk">${ic('spark',13)} Idea · ${sType(r.s)}</span><span class="t">${esc(r.s.t)}</span><span class="schl">${ic('pin',13,false,2.4)}${V[r.s.v].s} · ${esc(r.s.rm||'')}${r.wk?` · ${r.wk} min walk`:' · same building'}</span></button><span class="schra"><button class="btn sm press" data-act="idok" data-id="${r.id}">Add</button><button class="btn sm s press" data-act="idskip" data-id="${r.id}">Skip</button></span></div></div>`;
  const done=s=>`<div class="idc"><div class="idt"><b>${t(s.s)}</b><span>${t(s.e)}</span></div><div class="iddone"><span class="hfi ok">${ic('check',16,false,2.8)}</span><span class="grow"><span class="t">${esc(s.t)}</span><span class="m">${S.plan[s.id]==='waitlist'?'On the waitlist':S.plan[s.id]==='reserved'?'Seat held · in your Planner':'Added to your Planner'}</span></span></div></div>`;
  return [`${dshort(a.d)} · Free time`,`<div class="obdots" style="margin:4px 0 12px">${dots}</div>
  <div class="idhd"><p class="lbl">Free block ${a.k+1} of ${n}</p><p class="big">${F.length?tspan(Math.max(B.from,Math.min(...F.map(f=>f.from))),Math.min(B.to,Math.max(...F.map(f=>f.to)))):tspan(B.from,B.to)}</p><p class="m">${F.length?dur(F.reduce((n,f)=>n+Math.min(f.to,B.to)-Math.max(f.from,B.from),0))+' free':'No free time left'}${B.pt?` · after ${esc(B.pt)}`:''}${B.nt?` · before ${esc(B.nt)}`:''}</p></div>
  <div class="idl">${added.map(done).join('')}${kept?`<div class="iddone solo"><span class="hfi ok">${ic('person',16)}</span><span class="grow"><span class="t">Kept as personal time</span><span class="m">Nothing will be suggested here.</span></span></div>`:R.length?R.map(card).join(''):`<p class="empty" style="padding:18px 8px">${added.length?'That fills this block.':'Nothing you can reach fits here. A good moment for a break.'}</p>`}</div>
  ${kept||!F.length?'':(()=>{const f=F[0];return pbBlock('Keep time for yourself',a.d,Math.max(f.from,B.from),Math.min(f.to,B.to),f.v||'N','idkeepslot')})()}
  <div class="flfoot">${a.k>0?`<button class="btn s press" style="flex:1" data-act="idnav" data-dir="-1">Back</button>`:''}<button class="btn press" style="flex:2" data-act="idnav" data-dir="1">${last?'Done':'Next free block'}</button></div>`]}
function shBadge(){
  const L=[['N','Harbor Center North · Lobby, Level 1','Mon, Dec 7 2:00–8:00 PM · Tue–Thu from 7:30 AM','Main desk, all badges'],['S','Harbor Center South · Level 1 entrance','Tue 8 and Wed, Dec 9, 7:30–10:00 AM','Express desk for the first sessions'],['P','Pier 9 Pavilion · Main Deck door','Wed, Dec 9 from 6:00 PM','Concert only: badge and wristband']];
  return ['Badge Pickup',`<div class="bdqr"><svg class="qr" viewBox="0 0 21 21" role="img" aria-label="Your pickup code, sample">${QRPAT}</svg><p class="t">${esc(ME.n||'Your code')}</p><p class="m">Scan this at any pickup desk. Bring a photo ID. Works offline.</p></div>
  <p class="gh">Where to Pick It Up</p><div class="grp ti">${L.map(([v,n,w,x])=>`<button class="rw ti press" data-act="venue" data-id="${v}">${tile('b','pin')}<span class="grow"><span class="t" style="display:block;font-size:16px">${n}</span><span class="m" style="display:block">${w}</span><span class="m" style="display:block">${x}</span></span>${chev()}</button>`).join('')}</div>
  <p class="foot">After pickup your badge gets you into every venue, session and the concert.</p>`]}
function shSurvey(){
  const r=SURVEY.r,stars=[1,2,3,4,5].map(n=>`<button class="svst press${n<=r?' on':''}" data-act="svrate" data-id="${n}" aria-label="${n} of 5" aria-pressed="${n<=r}"><svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="${n<=r?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>`).join('');
  const seg=['Yes','Maybe','No'].map(x=>`<button class="press" data-act="svback" data-id="${x}" aria-pressed="${SURVEY.back===x}">${x}</button>`).join('');
  return ['Event Survey',`<p class="sub" style="text-align:center;margin-bottom:14px">Three quick questions. Your answers go to the Harbor Summit team.</p>
  <p class="gh">Overall, how was it?</p><div class="svstars">${stars}</div>
  <p class="gh">Would you come back next year?</p><div class="segc" style="margin-top:0">${seg}</div>
  <p class="gh">Anything we should know?</p><div class="grp"><div class="rw"><textarea id="svnote" class="fi l svta" rows="3" maxlength="400" placeholder="Optional">${esc(SURVEY.note)}</textarea></div></div>
  <button class="btn w press" style="margin-top:18px" data-act="svsend"${r?'':' disabled'}>Send</button>`]}
function shHub(){
  const pat=(()=>{let r='',sd=7;for(let y=0;y<21;y++)for(let x=0;x<21;x++){sd=sd*16807%2147483647;const fx=x<7?x:x>13?x-14:-1,fy=y<7?y:y>13?y-14:-1;const fin=fx>=0&&fy>=0&&!(x>13&&y>13);const on=fin?(fx===0||fx===6||fy===0||fy===6||(fx>=2&&fx<=4&&fy>=2&&fy<=4)):((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12))?0:(sd>>4)%2;if(on)r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`}return r})();
  const row=(i,t1,t2,act,id)=>`<button class="rw ti" data-act="${act||'later'}"${id?` data-id="${id}"`:''}>${tile('b',i)}<span class="grow"><span class="t" style="display:block;font-size:16px">${t1}</span>${t2?`<span class="m" style="display:block">${t2}</span>`:''}</span>${chev()}</button>`;
  const nu=unread().length;
  return ['Harbor Summit ’26',`<div class="grp" style="margin-bottom:14px"><button class="rw" data-act="nall"><span class="grow">Notifications</span>${nu?`<span class="dot">${nu}</span>`:'<span class="val">All caught up</span>'}${chev()}</button></div><div class="hubhd"><span class="eb-av lg">${ME.i}</span><div><p class="t">${ME.n}</p><p class="m" style="margin:0">${ME.role}</p><p class="m" style="margin:2px 0 0;color:var(--grnt);font-weight:600">${ic('check',13,false,3)} Registered · ${ME.pass}</p></div></div>
  <p class="gh">Your Badge</p><div class="grp"><div class="rw" style="flex-direction:column;align-items:center;padding:18px"><svg class="qr" viewBox="0 0 21 21" role="img" aria-label="Badge code, sample">${pat}</svg><p class="m" style="margin-top:10px">Show at entrances and session doors. Works offline.</p></div></div>
  <p class="gh">Event</p><div class="grp ti">${row('info','About Harbor Summit','Agenda overview, organisers')}${row('walk','Venues and Map','4 venues, up to 15 min apart')}${row('list','FAQ and Help Desk','Badge, food, accessibility')}${row('person','Code of Conduct','')}</div>
  <div class="facts" style="margin-top:14px"><div class="fact"><span class="fic">${ic('sync',20)}</span><div class="grow"><div class="t">Wi-Fi: HarborSummit</div><div class="m">Password: harbor2026 (sample)</div></div></div></div>
  <p class="gh">Your Events</p><div class="grp ti">${row('cal','Harbor Summit ’26','San Francisco · Dec 8–10 · now','close')}${row('play','Connect Online ’26','Past · 14 Oct · 2 recordings saved')}${row('spark','Harbor Summit Europe ’27','Amsterdam · 14–15 Apr · not registered')}</div>
  <p class="gh">Settings</p><div class="grp ti"><button class="rw ti" data-act="${S.perm==='granted'?'later':'permask'}">${tile('r','bell')}<span class="grow">Notifications</span><span class="val">${S.perm==='granted'?'On':'Off'}</span>${chev()}</button>${row('pin','Location for Wayfinding','Asked only when you use directions')}<button class="rw ti" data-act="later">${tile('k','info')}<span class="grow">Language</span><span class="val">English</span>${chev()}</button><button class="rw ti" data-act="later">${tile('k','clock')}<span class="grow">Show Times In</span><span class="val">Event (${TZA})</span>${chev()}</button></div>
  <p class="gh">Account</p><div class="grp ti">${row('person','Trailblazer Account','maya.jensen@example.com')}<button class="rw" data-act="later" style="justify-content:center;color:var(--redt)">Sign Out</button></div>
  <p class="foot" style="text-align:center;margin-top:14px">Sample data. Rows here open in later slices.</p>`];
}
function today(){return '<div class="snap0"></div>'+(S.phase==='before'?todayBefore():S.phase==='after'?homeAfter():todayOn())+'</div>'}
const nLayer=()=>`<div class="nlayer" id="nlayer">${nStack()}</div><div class="homebody" id="homebody"><div class="snap1" aria-hidden="true"></div>`;
const attended=()=>[1,2,3].map(items).flat().filter(x=>x.k==='s'&&!x.cancelled&&x.st!=='waitlist').map(x=>x.s);
function recs(){
  const tr=new Set(Object.keys(S.plan).map(id=>sess(id).tr).filter(x=>x!=='Keynote'));
  return BASE.map(b=>sess(b.id)).filter(s=>!S.plan[s.id]&&!s.cancelled&&tr.has(s.tr)).slice(0,6);
}

/* ---------- personal onboarding (before the event): a few friendly questions instead of combing through the program ---------- */
/* Build your agenda (before the event): interests, then three optional highlight picks, then we build a proposal.
   Hearted keynotes and demos go to Favorites; experiences are kept as interests. Nothing lands in the agenda until you confirm. */
const OB_STEPS=['topics','keynotes','demos','exp','build','picks'];
const OB_PICK={keynotes:'Any keynotes you’d like to attend?',demos:'Any demos you’d like to see?',exp:'Any experiences you’re interested in?'};
const EXPS=[
{id:'xp1',t:'Sunrise harbor run',v:'P',rm:'Start at the Pier 9 gate',days:[2],s:420,e:480,x:'An easy 5K along the waterfront before the keynote.'},
{id:'xp2',t:'Builder lounge',v:'N',rm:'Level 2, Builder Lounge',days:[1,2,3],s:540,e:1080,x:'Quiet tables, power and coffee, with experts walking the floor.'},
{id:'xp3',t:'Certification lab',v:'S',rm:'Room 210',days:[2,3],s:600,e:960,x:'Take one exam on site, free for attendees.'},
{id:'xp4',t:'Summit celebration',v:'M',rm:'Grand Ballroom',days:[2],s:1140,e:1320,x:'The evening party: music, food and everyone from the week.'}];
const obList=k=>k==='keynotes'?BASE.filter(b=>b.tr==='Keynote').map(b=>sess(b.id)):k==='demos'?DEMOS:EXPS;
const obFav=(k,id)=>k==='exp'?(S.xp||[]).includes(id):S.saved.includes(id);
const OB_Q={
 topics:{q:'What do you want to learn about?',sub:'Pick as many as you like.',multi:true,opts:()=>TRACKS.slice(1).filter(x=>x!=='Keynote').map(x=>[x,x,{'AI & Agents':'Agents, prompts, trust','Data':'Data Cloud, governance','Admin':'Flows, automation, setup','Developer':'Apex, APIs, tooling','Leadership':'Strategy, teams, careers','Community':'Meetups, drop-ins'}[x]||''])},
 role:{q:'What best describes your work?',sub:'So we can pitch sessions at the right angle.',opts:()=>[['admin','Admin'],['dev','Developer'],['arch','Architect'],['lead','Business leader'],['other','Something else']]},
 level:{q:'How familiar are you with Salesforce?',sub:'',opts:()=>[['new','New to it','First event, or just getting started'],['mid','A few years in','Comfortable with the basics'],['pro','Expert','Show me the deep dives']]},
 goals:{q:'What would make this week worth it?',sub:'Pick one or more.',multi:true,opts:()=>[['hands','Hands-on','Workshops, labs and building things'],['roadmap','What’s next','Keynotes and product roadmaps'],['stories','Customer stories','How others did it'],['experts','Meet experts','Ask an architect, partners, panels']]},
 days:{q:'Which days are you there?',sub:'',multi:true,opts:()=>[1,2,3].map(d=>[d,dname(d)])}};
function obScore(s){const o=S.ob,txt=(s.t+' '+s.x).toLowerCase();let sc=0;
  if(o.topics.includes(s.tr))sc+=5;if(s.tr==='Keynote'&&o.goals.includes('roadmap'))sc+=4;
  const G={hands:/workshop|hands-on|build|clinic|lab|drop-in|in 45|in 10/,roadmap:/roadmap|keynote|ahead|what.s new|next/,stories:/customer|story|stories/,experts:/ask|expert|architect|panel|meet/};
  o.goals.forEach(g=>{if(G[g]&&G[g].test(txt))sc+=3});
  if(o.role==='dev'&&s.tr==='Developer')sc+=2;if(o.role==='admin'&&s.tr==='Admin')sc+=2;if(o.role==='lead'&&s.tr==='Leadership')sc+=2;if(o.role==='arch'&&/data|architect|governance|trust/.test(txt))sc+=2;
  if(o.level==='new'&&/foundation|first|intro|basic|getting started|in 10|in 45/.test(txt))sc+=2;if(o.level==='pro'&&/deep dive|advanced|governance|performance|practice/.test(txt))sc+=2;
  if(s.cap&&s.left<=0)sc-=3;if(S.saved.includes(s.id))sc+=20;return sc}
/* best few per chosen day that don't clash with what you already have or with each other */
function obPicks(){const o=S.ob,out=[];o.days.forEach(d=>{const taken=items(d).filter(x=>!x.cancelled).map(x=>[x.start,x.end]);
  BASE.map(b=>sess(b.id)).filter(s=>s.d===d&&!s.cancelled&&!S.plan[s.id]&&!(s.cap&&s.left<=0)).map(s=>[obScore(s),s]).filter(x=>x[0]>=5).sort((a,b)=>b[0]-a[0]||a[1].s-b[1].s)
   .forEach(([sc,s])=>{if(out.filter(x=>x.d===d).length>=3)return;if(taken.some(([a,b])=>s.s<b&&a<s.e))return;taken.push([s.s,s.e]);out.push(s)})});
  return out.sort((a,b)=>a.d-b.d||a.s-b.s)}
function obValid(k){const o=S.ob;return k==='topics'?o.topics.length>0:true}


/* Keep a clean schedule: the clashing options sit in one stack. The new session is on top; what's already in
   your agenda peeks out behind it. Tap the card behind to bring it forward, then keep the one in front.
   The option you don't keep goes to Favorites (blocked time is removed). */
function chCard(x,st){const s=x.k==='s'?x.s:null;const tag=x.k==='b'?(x.b&&x.b.demo?'Demo visit':'Blocked time'):st==='reserved'?'Seat held':''; /* no 'Attending' label: where it sits already says it */
  return `<div class="chrow"><span class="sct">${tspan(x.start,x.end)}</span><span class="t">${esc(x.title)}</span><span class="m">${V[x.venue].s} · ${esc(x.room||'')}</span>${tag?`<span class="chips"><span class="chip${x.k==='b'?'':' c-g'}">${tag}</span></span>`:''}</div>`}
function shChoose(a){const s=sess(a.id);if(!s)return null;const ov=a.ov.map(id=>items(s.d).find(x=>x.id===id)).filter(Boolean);
  const nw={k:'s',s,start:s.s,end:s.e,venue:s.v,title:s.t,room:s.rm};
  const oldName=ov.length>1?`${ov.length} items`:esc(ov[0].title);
  return ['Which of these do you plan to attend?',`
  <div class="chstack chswap" data-front="new">
   <div class="chzone zag"><p class="chzl">${calOk(16)}Attending</p><div class="chslot" data-zone="ag">
    <div class="chc" data-k="new" data-sid="${s.id}" role="button" tabindex="0" data-act="chopen" data-id="new" aria-label="${esc(s.t)}. Drag to the other place to swap, tap for details"><span class="chlab new">New</span>${chCard(nw,'')}</div></div></div>
   <div class="chdiv" aria-hidden="true"><i></i><button class="chswapb press" data-act="chswap" tabindex="-1">${ic('sync',18,false,2.4)}</button><i></i></div>
   <div class="chzone zfav"><p class="chzl">${ic('star',16,true)}Saved as favorite</p><div class="chslot" data-zone="fav">
    <div class="chc" data-k="old" data-sid="${(ov.find(x=>x.k==='s')||{}).id||''}" role="button" tabindex="0" data-act="chopen" data-id="old" aria-label="${oldName}. Drag to the other place to swap, tap for details">${ov.map(x=>chCard(x,x.st)).join('<i class="chsep"></i>')}</div></div></div>
  </div>
  <button class="btn w press" data-ak="chkeep" data-act="chkeep">Update</button>
  <p class="foot chnote">${ov.filter(x=>x.k==='s').length?`${ov.filter(x=>x.k==='s').map(x=>esc(x.title)).join(', ')} moves to Favorites.`:''}${ov.some(x=>x.k==='b')?' Your blocked time is removed.':''}</p>`]}
function shSeat(){return ['Reserved Seats',`<div class="plain" style="margin-top:6px"><p class="ptext" style="margin:0 0 14px">Some sessions have limited seats. Here’s how holding one works.</p></div>
  <div class="facts">${fact('check','Attend holds a seat right away','No extra step. If the session is full you join the waitlist instead.')}${fact('clock','Arrive 15 minutes early','Your seat is kept until 15 minutes before the start. After that it goes to the next person on the waitlist.')}${fact('x','Can’t make it?','Tap Seat Held to release it, so someone else gets your seat.')}${fact('bell','Waitlist','If a seat opens we hold it for you and let you know.')}</div>`]}
function shOnb(){const o=S.ob,k=OB_STEPS[o.step],qi=['keynotes','demos','exp'].indexOf(k);
  const step=qi>=0?`<p class="obstep">${qi+1}/3</p>`:'';
  let body='';
  if(k==='topics'){const Q=OB_Q.topics,had=o.done||o.topics.length;
    body=`<h2 class="obq">${had?'Are these still your interests?':'What do you want to learn about?'}</h2><p class="m obsub">${had?'Tap to change. We use these to suggest what to see.':'Pick as many as you like.'}</p><div class="obopts chips">${Q.opts().map(([v,l])=>{const on=o.topics.includes(v);
      return `<button class="obo press${on?' on':''}" data-act="obpick" data-k="topics" data-id="${v}" role="checkbox" aria-checked="${on}"><span class="grow"><span class="t">${l}</span></span><span class="obck">${on?ic('check',16,false,3):''}</span></button>`}).join('')}</div>`}
  else if(qi>=0){const L=obList(k);
    body=`${step}<h2 class="obq">${OB_PICK[k]}</h2><p class="m obsub">Bookmark anything you don’t want to miss. Optional.</p><div class="oblist">${L.map((x,n)=>{const on=obFav(k,x.id);
      const lab=k==='keynotes'?(n===0?'Main Keynote':'Keynote'):k==='demos'?'Demo':'Experience';
      const when=k==='keynotes'?`${dshort(x.d)} · ${tspan(x.s,x.e)}`:`${x.days.map(dshort).join(', ')} · ${tspan(x.s,x.e)}`;
      return `<div class="obli"><div class="grow"><span class="oblab ${k}">${lab}</span><p class="t">${x.t}</p><p class="m">${when} · ${V[x.v].s}, ${x.rm}</p></div><button class="bm press" data-ak="ob:${x.id}" data-act="obfav" data-k="${k}" data-id="${x.id}" aria-pressed="${on}" aria-label="${on?'Remove from Favorites':'Add to Favorites'}">${ic('star',22,on)}</button></div>`}).join('')}</div>`}
  else if(k==='build'){body=`<div class="obbuild"><span class="obspark">${ic('spark',44,true)}</span><h2 class="obq" style="text-align:center">We’re building your schedule</h2><p class="m" style="text-align:center">Fitting your picks around walking time and what you already have.</p></div>`;
    clearTimeout(obT);obT=setTimeout(()=>{if(sheet&&sheet.type==='onb'&&OB_STEPS[S.ob.step]==='build')obGo(S.ob.step+1)},1700)}
  else{const P=obPicks();o.picked=P.map(x=>x.id);const nd=S.saved.filter(id=>DEMOS.some(d=>d.id===id)).length,nx=(S.xp||[]).length;
    body=`<h2 class="obq">${P.length?`Your proposed schedule: ${P.length} session${P.length>1?'s':''}`:'Your plan already covers it'}</h2><p class="m obsub">${P.length?'Picked for '+o.topics.slice(0,3).join(', ')+'. They fit around what you already have.':'Nothing new fits around your plan. Browse Program → Recommended any time.'}${nd||nx?` Your ${[nd?nd+' demo'+(nd>1?'s':''):'',nx?nx+' experience'+(nx>1?'s':''):''].filter(Boolean).join(' and ')} stay in Favorites, to drop in when you have a gap.`:''}</p>
    ${[1,2,3].filter(d=>P.some(x=>x.d===d)).map(d=>`<p class="gh">${dname(d)}</p><div class="stack">${P.filter(x=>x.d===d).map(x=>`<div class="obpick">${sessCard(x,{v:'card'})}</div>`).join('')}</div>`).join('')}`}
  const foot=k==='build'?'':k==='picks'?`<div class="flfoot obfoot"><button class="btn s press" data-act="obback">Back</button>${o.picked.length?`<button class="btn press" style="flex:1" data-act="obaddall">Add All ${o.picked.length} to Agenda</button>`:`<button class="btn press" style="flex:1" data-act="obdone">Done</button>`}</div>`
    :`<div class="flfoot obfoot">${o.step?'<button class="btn s press" data-act="obback">Back</button>':''}<button class="btn press" style="flex:1" data-act="obnext" ${obValid(k)?'':'disabled'}>${k==='exp'?'Build My Schedule':'Next'}</button></div>`;
  return ['Build Your Agenda',`<div class="obbody">${body}</div>${foot}`]}
let obT=0;
function obGo(step){const b=$('#sheet .obbody');const run=()=>{S.ob.step=step;save();renderSheet();$('#sheet').scrollTop=0;const nb=$('#sheet .obbody');if(nb&&!reduceMotion())nb.animate(BLUR_IN,{duration:SW_IN,easing:SW_EASE,fill:'backwards'})};
  if(b&&!reduceMotion())b.animate(BLUR_OUT,{duration:SW_OUT,easing:'ease-in',fill:'forwards'}).onfinish=run;else run()}
function obCard(){const o=S.ob;
  if(o.done)return `<button class="rw ti obsum press" data-act="obopen">${tile('b','spark')}<span class="grow"><span class="t" style="display:block;font-size:16px">Your interests</span><span class="m" style="display:block;margin:0">${o.topics.join(', ')||'Not set'}</span></span><span class="val">Edit</span>${chev()}</button>`;
  const started=o.step>0;
  return `<div class="obcard"><div class="obhd"><span class="orb" aria-hidden="true"></span><span class="obk">Before you go</span></div><p class="obt">Let’s shape your summit</p><p class="m" style="margin:2px 0 12px">${started?`You’re partway through. Pick up where you left off.`:'Confirm your interests, heart a few highlights, and we’ll build a schedule that fits.'}</p><div class="row"><button class="btn sm press" data-act="obopen">${started?'Continue':'Get Started'}</button><button class="lnk" data-act="obskip">Not now</button></div></div>`}
function todayBefore(){
  const n=[1,2,3].map(items).flat().filter(x=>x.k==='s').length;
  const cf=[1,2,3].reduce((a,d)=>a+open(d).length,0);
  const noSeat=Object.keys(S.plan).filter(id=>S.plan[id]==='planned'&&sess(id).cap);
  const R=recs();
  return `${banner('Starts in 7 days','Tue, Dec 1')}${offRow()}${nLayer()}
  ${phaseBanner()}${S.ob.skip||S.ob.done?'':obCard()}${auditRow()}
  <div class="intro"><p class="lbl">Tue, Dec 1 · one week to go</p><p class="big">Dec 8–10, 4 venues</p><p class="m">${n} sessions and ${S.blocks.length} blocked time${S.blocks.length===1?'':'s'} planned across 3 days. Your plan is stored on this iPhone, so it works without signal.</p></div>
  ${sh('This Week','Get ready')}
  <div class="grp ti">
   <button class="rw ti" data-act="tab" data-id="plan">${tile(cf?'o':'g',cf?'cal':'check')}<div class="grow"><div class="t" style="font-size:16px">${cf?cf+' Thing'+(cf>1?'s':'')+' to Sort in Your Plan':'Your Plan Fits'}</div><div class="m">${cf?'A couple of overlaps and tight walks.':'Every session fits, with time to walk.'}</div></div>${chev()}</button>
   ${noSeat.length?`<button class="rw ti" data-act="open" data-id="${noSeat[0]}">${tile('p','seat')}<div class="grow"><div class="t" style="font-size:16px">${noSeat.length+' Session'+(noSeat.length>1?'s Need':' Needs')+' a Seat'}</div><div class="m">${noSeat.map(id=>sess(id).t).join(', ')}. Without a reservation you join the walk-in line.</div></div>${chev()}</button>`:''}
  </div>
  ${(!noSeat.length||S.perm==='granted')?`<div class="facts" style="margin-top:16px">${noSeat.length?'':fact('check','Seats Sorted','You have a seat wherever one is needed.')}${S.perm==='granted'?fact('bell','Alerts On','You’ll hear about moves and cancellations.'):''}</div>`:''}
  ${favMoment()}
  ${R.length?`${sh('While You Plan')}<div class="moment"><div class="mhead"><p class="t">Based on what you’ve planned</p><p class="m">More in ${[...new Set(R.map(s=>s.tr))].slice(0,2).join(' and ')}</p></div><div class="car hs">${R.map(x=>`<div class="carit"><div class="cxl"><span>${ic('spark',14)} ${x.tr}</span><button class="btn sm press" data-act="add" data-id="${x.id}">Add</button></div>${sessCard(x,{v:'compact',day:true})}</div>`).join('')}</div></div>`:''}
  ${sh('Before You Go')}
  <div class="facts">
   ${fact('person','Badge Pickup',`Harbor Center North lobby, Mon, Dec 7 from ${t(840)}. Bring photo ID.`)}
   ${fact('walk','Four Venues, Up to 15 Min Apart','North and South are 5 min apart. Pier 9 is the furthest walk, along the waterfront.')}
   ${fact('rain','Rain Likely on Wednesday','Walks to Pier 9 take a few minutes longer. We’ll factor it into your plan.')}
  </div>
  ${sh('Day 1',dname(1))}${miniDay(1,0)}${homeRec()}`;
}
function homeAfter(){
  const A=attended(),hrs=Math.round(A.reduce((a,s)=>a+(s.e-s.s),0)/60*10)/10;
  const topics=[...new Set(A.map(s=>s.tr).filter(x=>x!=='Keynote'))];
  const missed=BASE.map(b=>sess(b.id)).filter(s=>!S.plan[s.id]&&!s.cancelled&&topics.includes(s.tr)).slice(0,6);
  const fuBtn=(id,label)=>S.fu[id]?`<span class="chip c-g">${ic('check',13,false,3)}Requested</span>`:`<button class="btn sm press" data-act="fu" data-id="${id}">${label}</button>`;
  return `${banner('That’s a wrap','Mon, Dec 14')}${nLayer()}${phaseBanner()}
  <div class="intro"><p class="lbl">Your summit recap</p><p class="big">${A.length} sessions, ${hrs} hours of learning</p><p class="m">${topics.join(' · ')}</p></div>
  ${sh('Looking Back','Dec 8–10')}
  <div class="stack" style="gap:4px">${A.map(s=>`<div class="carit"><div class="cxl"><span>${SUMS[s.id]?ic('spark',14)+' Summary and recording ready':ic('clock',14)+' Recording pending'}</span>${SUMS[s.id]?`<button class="btn sm press" data-act="sum" data-id="${s.id}">Read</button>`:''}</div>${sessCard(s,{day:true})}</div>`).join('')}</div>
  ${sh('This Week','Keep learning')}<div class="moment"><div class="mhead"><p class="t">Sessions you missed on your topics</p><p class="m">Recordings from ${topics.slice(0,2).join(' and ')}</p></div><div class="car hs">${missed.map(x=>`<div class="carit"><div class="cxl"><span>${ic('play',14)} ${x.e-x.s} min recording</span><button class="btn sm press" data-act="watch">Watch</button></div>${sessCard(x,{v:'compact',day:true})}</div>`).join('')}</div></div>
  ${sh('This Week','Follow up')}<p class="foot" style="margin:-4px 4px 10px">Partners you met at the event</p>
  <div class="grp ti">${SPONSORS.map(p=>`<div class="rw ti">${tile('b','person')}<div class="grow"><div class="t" style="font-size:16px">${p.n}</div><div class="m">${p.w} · ${p.met}. ${p.note}</div><div class="row" style="margin-top:8px">${fuBtn(p.id,'Request Follow-Up')}</div></div></div>`).join('')}</div>
  <p class="foot" style="margin:18px 4px 10px">Salesforce product teams linked to what you attended</p>
  <div class="grp ti">${EXPERTS.map(p=>`<div class="rw ti">${tile('g','info')}<div class="grow"><div class="t" style="font-size:16px">${p.n} <span class="m" style="font-weight:400">· ${p.w}</span></div><div class="m">${p.why}</div><div class="row" style="margin-top:8px">${fuBtn(p.id,'Ask a Question')}</div></div></div>`).join('')}</div>
  ${sh('Coming Up','April 2027')}<div class="grp ti"><div class="rw ti">${tile('p','cal')}<div class="grow"><div class="t" style="font-size:16px">Harbor Summit Europe ’27</div><div class="m">Amsterdam · 14–15 Apr · registration opens in January</div><div class="row" style="margin-top:8px">${fuBtn('ev27','Notify Me')}</div></div></div></div>${homeRec()}`;
}
function shSum(id){
  const s=sess(id),L=SUMS[id]||[s.x];
  return ['Summary',`${sessCard(s,{day:true})}<p class="gh">Key Takeaways</p><div class="plain ptext"><ul style="margin:0;padding-left:20px;line-height:1.45">${L.map(x=>`<li style="margin:4px 0">${x}</li>`).join('')}</ul></div><p class="foot">Generated from the session transcript. Simulated in this prototype.</p><p class="gh">Your Notes</p><p class="m plain">No notes for this session. Notes you take during sessions will appear here.</p><div class="row" style="margin-top:16px"><button class="btn press" style="flex:1" data-act="watch">${ic('play',18)}Watch Recording</button><button class="btn s press" style="flex:1" data-act="copysum" data-id="${id}">Copy Summary</button></div>`];
}
function miniDay(d,after){
  const it=items(d).filter(x=>x.start>=after);
  if(!it.length)return `<p class="empty">Nothing else planned today.</p>`;
  return `<div class="grp">${it.map(x=>itemC(x,{v:'list'})).join('')}</div>`;
}
function altItem(s,near,rep){
  const w=walk(near,s.v);
  return `<div class="carit"><div class="cxl"><span>${ic('walk',14)} ${w?w+' min walk':'Same building'}</span><button class="btn sm press" data-act="pick" data-id="${s.id}" data-rep="${rep}">${rep?'Swap':'Attend'}</button></div>${sessCard(s,{v:'compact'})}</div>`;
}
/* Home: favorites you're not attending yet, each with how it fits your plan right now */
function favFit(s){
  if(s.cancelled)return {t:'Cancelled',ok:false,ic:'x'};
  S.plan[s.id]='planned';const cs=conflicts(s.d).filter(c=>c.a.id===s.id||c.b.id===s.id);delete S.plan[s.id];
  const o=cs.find(c=>c.type==='o');if(o){const other=o.a.id===s.id?o.b:o.a;return {t:`Overlaps ${esc(other.title)}`,ok:false,ic:'alert'}}
  const w=cs.find(c=>c.type==='t');if(w)return {t:`Tight: ${w.need} min walk, ${w.gap} min between`,ok:false,ic:'walk'};
  if(s.cap&&s.left<=0)return {t:'Fits, but full · waitlist',ok:false,ic:'seat'};
  return {t:'Fits your plan',ok:true,ic:'check'}}
function favMoment(){
  if(S.phase==='after')return '';
  const L=S.saved.map(sess).filter(s=>s&&!S.plan[s.id]&&!s.cancelled&&(S.phase!=='onsite'||s.d>2||(s.d===2&&s.s>S.clock))).sort((a,b)=>a.d-b.d||a.s-b.s);
  if(!L.length)return sh('Favorites','that fit')+`<p class="plain" style="color:var(--mu);margin:4px 4px 0">Bookmark sessions you might go to. They show up here when they fit around your agenda.</p>`;
  /* Home always shows the favourites that still fit your agenda: your fallbacks, ready to attend */
  const F=L.map(s=>({s,f:favFit(s)})),ok=F.filter(x=>x.f.ok);
  if(!ok.length)return sh('Favorites','that fit')+`<p class="plain" style="color:var(--mu);margin:4px 4px 0">None of your ${L.length} favorite${L.length>1?'s':''} fit around your agenda right now.</p>`;
  return sh('Favorites','that fit',`${ok.length}${L.length>ok.length?' of '+L.length:''}`)+`<div class="moment"><div class="car hs">${ok.map(({s})=>`<div class="carit"><div class="cxl"><span style="display:inline-flex;align-items:center;gap:5px;color:var(--grnt)">${ic('check',14,false,2.4)} ${S.phase==='onsite'&&s.d===2?'Fits · '+t(s.s):dshort(s.d)+' · '+t(s.s)}</span><button class="btn sm press" data-act="going" data-id="${s.id}">${s.cap&&s.left<=0?'Waitlist':'Attend'}</button></div>${sessCard(s,{v:'compact'})}</div>`).join('')}</div></div>`}
/* Home during the event: one timeline for the rest of today, not literal Now / Next / Later blocks.
   The line runs down the left; each stop has a dot, its time in accent, and a card you can tap.
   The current stop says NOW, the next one counts down; free gaps sit in the line where they happen.
   Only the first few stops show; "See N more" opens the rest in place. */
function tlStop(x,o){const c=S.clock,s=x.s;
  const act=x.k==='s'?`data-act="open" data-id="${x.id}" data-lp="${x.id}"`:`data-act="openb" data-id="${x.id}"`;
  const badge=o.now?'<span class="htlbadge now">Now</span>':o.next?`<span class="htlbadge">${ic('clock',13,false,2.4)}${x.start-c<60?'in '+(x.start-c)+' min':'in '+Math.floor((x.start-c)/60)+'h'+((x.start-c)%60?' '+(x.start-c)%60+'m':'')}</span>`:'';
  const loc=x.k==='s'?`${V[x.venue].s} · ${esc(x.room)}`:`${V[x.venue].s} · ${esc(x.room||'Personal time')}`;
  const seat=x.k==='s'&&S.plan[x.id]==='reserved'?`<p class="htlnote">${ic('seat',15)}Seat held · arrive 10 min before</p>`:'';
  const prog=o.now?`<div class="bar" style="margin-top:10px"><i style="width:${Math.round((c-x.start)/(x.end-x.start)*100)}%"></i></div><p class="m" style="margin:6px 0 0;font-size:13px">${x.end-c} min left · ends ${t(x.end)}</p>`:'';
  return `<div class="htli${o.now?' now':''}${o.next?' next':''}"><span class="htldot" aria-hidden="true"></span><p class="htlh">${badge}<span class="htlt">${tspan(x.start,x.end)}</span></p>
   <button class="htlc press" ${act}>${seat}<span class="t">${esc(x.title)}</span><span class="m">${loc}</span>${o.lead?`<span class="htllead"><span class="orb xs" aria-hidden="true"></span>${o.lead}</span>`:''}${prog}${o.route||''}</button></div>`}
/* Home: ask Agentforce to audit your day (before: your whole plan) */
const auditRow=()=>S.phase==='after'?'':`<button class="moment mini auditrow press" data-act="agaudit"><span class="orb xs" aria-hidden="true"></span><span class="grow"><span class="t" style="display:block;font-size:16px">Check my ${S.phase==='onsite'?'day':'plan'}</span><span class="m" style="display:block;margin:0">Agentforce looks for clashes, tight walks, seats and free time.</span></span>${chev()}</button>`;
/* schedule/IA test: Home shows only your plan for today, as the same schedule as Planner; everything to discover lives in Explore → For You */
function homePlan(){let h=`${banner(`Day 2 of 3`,`${ic('rain',14)} 13°`)}${offRow()}`;h+=nLayer();
  /* My Event is your concierge for right now: only what's on now and what's next, the free time around them,
     and what you could do in it (favorites first). The whole day, and planning ahead, live in Planner. */
  const c=S.clock,it=items(2).filter(x=>x.st!=='waitlist'&&!x.cancelled).sort((a,b)=>a.start-b.start);
  const now=it.find(x=>x.start<=c&&c<x.end),rest=it.filter(x=>x.start>c),next=rest[0],after=rest[1];
  const prog=BASE.filter(b=>b.d===2),close=Math.max(...prog.map(b=>b.e));
  /* the heading follows the clock: your Wednesday morning, afternoon or evening */
  const part=c<720?'morning':c<1020?'afternoon':'evening',left=it.filter(x=>x.end>c).length;
  /* on the right: when your day is done, so you know how much evening you have */
  const lastEnd=left?Math.max(...it.filter(x=>x.end>c).map(x=>x.end)):0;
  h+=sh(part==='evening'?'Tonight':`This ${part}`,'',left?`Done at ${t(lastEnd)}`:'All done today');
  if(!now&&!next){h+=`<p class="empty">Nothing else planned today.</p>`+homeGap(c,close,it.length?it[it.length-1].venue:'N',null);
    return h+`<button class="btn s w press" style="margin-top:12px" data-act="tab" data-id="plan">${ic('cal',18)}Open Planner</button>`+homeRec()}
  let body='';
  if(now)body+=tlStop(now,{now:true});
  /* the gap before next: from now (or the end of what's on) until you have to leave */
  if(next){const pv=now||prevOf(2,next.start,next.id),from=pv?pv.venue:null,w=from?walk(from,next.venue):0,gs=now?now.end:c,leave=next.start-w,inn=leave-c,late=c+w-next.start;
    body+=homeGap(Math.max(gs,c),leave,from||next.venue,next);
    const rain=(from==='P'||next.venue==='P')?' (incl. 3 min for rain)':'';
    const lead=!from||w===0?(from?'Same building, no walk needed':'Your first stop today'):inn>0?`Leave by ${t(leave)} · ${w} min walk from ${V[from].s}${rain}`:late<=0?`Leave now · ${w} min walk${rain}`:`Leave now, you’ll be about ${late} min late`;
    body+=tlStop(next,{next:true,lead,route:from&&w?`<span class="htlmap">${routeSvg(from,next.venue)}</span>`:''});
    /* favorites at the same time as next: swap candidates */
    const same=S.saved.map(sess).filter(s=>s&&s.d===2&&!S.plan[s.id]&&!s.cancelled&&s.s<next.end&&s.e>next.start&&s.s>c);
    if(same.length)body+=`<div class="htli alt"><div class="hsame"><p class="t">${ic('star',15,true)} Also at this time</p><p class="m">${same.length===1?'A favorite':'Favorites'} you could go to instead.</p><div class="car hs">${same.map(s=>altItem(s,from||next.venue,next.id)).join('')}</div></div></div>`;
    /* and the gap after next, until the stop after it (or the end of the day) */
    const to=after?after.start-walk(next.venue,after.venue):close;body+=homeGap(next.end,to,next.venue,after)}
  else body+=homeGap(now.end,close,now.venue,null);
  {const here=now?now.venue:(prevOf(2,c+1)||{}).venue||(next?next.venue:'N');body+=foodStrip(c,here,next?next.venue:null)}
  h+=`<div class="htl hcon">${body}</div>`;
  h+=`<button class="btn s w press" style="margin-top:4px" data-act="tab" data-id="plan">${ic('cal',18)}Rest of the day in Planner</button>`;
  return h+auditRow()+homeRec()}
/* a free stretch on My Event: shown only when it's long enough to do something (20 min+), with what fits in it, favorites first */
/* food: coffee in every building, lunch served in three places (sample data) */
const COFFEE={N:['Lobby espresso bar','Level 1',480,1020],S:['Coffee cart','Level 1 entrance',480,960],P:['Deck café','Main Deck',600,1260],M:['Hotel lobby café','Ground floor',420,1320]};
const LUNCH=[['N','Expo Hall dining','Level 1'],['S','Atrium buffet','Level 1'],['P','Food trucks','Waterfront']],L0=690,L1=840;
/* one strip on My Event: coffee where you are (or are heading), and lunch while it matters */
function foodStrip(c,here,nextV){
  const cv=COFFEE[here]&&c<COFFEE[here][3]?here:Object.keys(COFFEE).filter(k=>c<COFFEE[k][3]).sort((a,b)=>walk(here,a)-walk(here,b))[0];
  let rows='';
  if(cv){const [n,w,,e]=COFFEE[cv],wk=cv===here?0:walk(here,cv);rows+=`<button class="hfr press" data-act="venue" data-id="${cv}"><span class="hfi">${ic('cup',18)}</span><span class="grow"><span class="t">Coffee · ${n}</span><span class="m">${V[cv].s} · ${w} · ${wk?wk+' min walk':'right here'}${e-c<=60?` · closes ${t(e)}`:''}</span></span>${chev()}</button>`}
  const lb=S.blocks.find(b=>b.day===2&&/lunch/i.test(b.title)&&b.end>c);
  if(lb)rows+=`<button class="hfr press" data-act="openb" data-id="${lb.id}"><span class="hfi">${ic('fork',18)}</span><span class="grow"><span class="t">${esc(lb.title)}</span><span class="m">${t(lb.start)} · ${V[lb.venue].s}${lb.note?' · '+esc(lb.note):''}</span></span>${chev()}</button>`;
  else if(c<L1){const lv=nextV||here,L=LUNCH.slice().sort((a,b)=>walk(lv,a[0])-walk(lv,b[0]))[0],wk=walk(here,L[0]);
    rows+=`<button class="hfr press" data-act="venue" data-id="${L[0]}"><span class="hfi">${ic('fork',18)}</span><span class="grow"><span class="t">Lunch ${c<L0?`from ${t(L0)}`:`until ${t(L1)}`} · ${L[1]}</span><span class="m">${V[L[0]].s} · ${L[2]} · ${wk?wk+' min walk':'in this building'}${c>=L1-30?' · last call soon':''}</span></span>${chev()}</button>`}
  return rows?`<div class="hfood">${rows}</div>`:''}
function homeGap(a,b,v,nx){if(b-a<20)return '';
  const fav=new Set(S.saved),L=candidates(2,a,b,v||'N').sort((x,y)=>(fav.has(y.id)?1:0)-(fav.has(x.id)?1:0)||x.s-y.s).slice(0,8);
  return `<div class="htli free"><p class="htlh"><span class="htlt">${tspan(a,b)}</span></p><div class="htlfree"><p class="t">${dur(b-a)} free${nx?` before ${esc(nx.title)}`:''}</p><p class="m">${L.length?`${L.length} thing${L.length>1?'s':''} you can reach in time${L.some(s=>fav.has(s.id))?', favorites first':''}.`:'Nothing fits. A good moment for a break.'}</p>${L.length?`<div class="car hs">${L.map(s=>altItem(s,v||'N','')).join('')}</div>`:''}</div></div>`}
function todayOn(){if(AG_SCHED)return homePlan();
  const it=items(2).filter(x=>!x.cancelled&&x.st!=='waitlist'),c=S.clock;
  const now=it.filter(x=>x.start<=c&&c<x.end);
  const next=it.find(x=>x.start>c);
  let h=`${banner(`Day 2 of 3`,`${ic('rain',14)} 13°`)}${offRow()}`;
  h+=nLayer();
  const rest=it.filter(x=>x.end>c);
  if(!rest.length){h+=`<p class="empty">You’re done for today. See you at the concert?</p>`;return h+favMoment()+homeRec()}
  /* next stop: when to leave, with the walk */
  let nx={};
  if(next){const pv=prevOf(2,next.start,next.id),from=pv?pv.venue:null,w=walk(from,next.venue),leave=next.start-w,inn=leave-c,late=c+w-next.start;
    const rain=(from==='P'||next.venue==='P')?' (incl. 3 min for rain)':'';
    nx.lead=!from||w===0?(from?'Same building, no walk needed':'Your first stop today'):inn>0?`Leave by ${t(leave)} · ${w} min walk from ${V[from].s}${rain}`:late<=0?`Leave now · ${w} min walk${rain}`:`Leave now, you’ll be about ${late} min late`;
    if(from&&w)nx.route=`<span class="htlmap">${routeSvg(from,next.venue)}</span>`}
  /* free gaps go into the line where they fall */
  const G=gaps(2,c).map(x=>({...x,c:candidates(2,x.from,x.to,x.v)})).filter(x=>x.c.length);
  const rows=[];rest.forEach(x=>{G.filter(g=>g.from<=x.start&&g.to<=x.start&&!g.used).forEach(g=>{g.used=1;rows.push({g})});rows.push({x})});G.filter(g=>!g.used).forEach(g=>rows.push({g}));
  const SHOW=4,open=S.tlAll;let shown=0,hidden=0,body='';
  rows.forEach(r=>{const isNow=r.x&&now.includes(r.x),isNext=r.x&&next&&r.x.id===next.id;const keep=open||shown<SHOW||isNow||isNext;
    if(!keep){hidden++;return}shown++;
    if(r.g){const g=r.g;body+=`<div class="htli free"><span class="htldot" aria-hidden="true"></span><p class="htlh"><span class="htlt">${tspan(g.from,g.to)}</span></p><div class="htlfree"><p class="t">Free for ${g.to-g.from} minutes</p><p class="m">${g.c.length} session${g.c.length>1?'s':''} within reach, nearest first.</p><div class="car hs">${g.c.map(x=>altItem(x,g.v||'N','')).join('')}</div></div></div>`}
    else body+=tlStop(r.x,{now:isNow,next:isNext,lead:isNext?nx.lead:'',route:isNext?nx.route:''})});
  h+=sh('Your Wednesday','',`${rest.length} to go`)+`<div class="htl${hidden?' more':''}">${body}</div>`;
  if(hidden)h+=`<button class="btn s w press htlmore" data-act="tlall">See ${hidden} more</button>`;
  else if(open&&rows.length>SHOW)h+=`<button class="btn s w press htlmore" data-act="tlall">Show less</button>`;
  h+=favMoment()+auditRow()+homeRec();
  return h;
}
/* Explore day selector: one chip on the left that shows the day and opens the day menu (with All days) */
const daySel=()=>{const st=dayState(S.day),all=S.tab==='program'&&S.xall,n=S.tab==='plan'?open(S.day).length+cancelledIn(S.day).length:0;return `<button class="cap dcap dsel press" data-act="dmenu" aria-haspopup="menu" aria-label="Day: ${all?'all days':dname(S.day)}${n?', '+n+' to fix':''}. Change day">${all?'All days':(st==='now'?'<span class="nd"></span>':'')+dshort(S.day)}${n?`<span class="dot">${n}</span>`:''}${ic('chevd',14,false,2.6)}</button>`};
/* All days: one long list, each day under a large sticky day title so you always know where you are */
/* nothing matches on any day: one message, with the two ways out */
function noMatchAll(){const fo=!!S.fo.sessions,fc=flCount(),nf=BASE.filter(b=>S.saved.includes(b.id)).length;const msg=fo&&fc?`None of your ${nf} favorite${nf===1?'':'s'} match these filters`:fo?'No favorite sessions yet':fc?'No sessions match your filters':'Nothing here yet';
  return `${fc?`<div class="nomflr">${flApplied('nomatch')}</div>`:''}<div class="nomatch"><p class="t">${msg}</p><p class="m">${fo&&fc?'Your filters still apply in Favorites.':fo?'Bookmark sessions to see them here.':fc?'Try fewer filters.':''}</p><div class="row" style="justify-content:center;margin-top:12px">${fc?`<button class="btn sm press" data-act="flclear">${fo?'Show All Favorites':'Clear Filters'}</button>`:''}${fo?'<button class="btn sm s press" data-act="tfav" data-id="sessions">Show All Sessions</button>':''}</div></div>`}
function xDays(fn){if(!S.xall)return fn();const keep=S.day;let h='<div class="alld">',shown=0;[1,2,3].forEach(d=>{S.day=d;
  /* days with nothing to show are left out entirely: no per-day "no match" lines */
  {const probe=fn();if(/class="empty"/.test(probe)&&!/data-lp=/.test(probe))return;shown++}const st=dayState(d);h+=`${shown===1?flQuick():''}<section class="dsec" data-d="${d}"><h2 class="sech dayh"><button class="dayt daybtn" data-act="xdaymenu" aria-haspopup="menu" aria-label="${dname(d)}${st==='now'?', today':''}. Jump to another day"><span>${dname(d)}</span><svg class="ud" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9.5l4-4 4 4M8 14.5l4 4 4-4"/></svg></button>${S.phase==='onsite'?'<button class="nowj press" data-act="tjump" aria-label="Jump to now"></button>':''}${shown===1?flFavNote():''}</h2>`+fn()+'</section>'}); /* the favorites banner sits under the first day title, above its first time label, and scrolls away under the pinned title */S.day=keep;if(!shown)return noMatchAll();return h+'</div>'}
/* Recommended moved to Home (under the timeline, with its own large title); Explore starts at Sessions */
const homeRec=()=>`<h1 class="lt homerec">${AG_SCHED?'For You':'Recommended'}</h1>${recView()}`;
const PTYPES=([]).concat([['sessions','Sessions'],['demos','Demos'],['speakers','Speakers'],['sponsors','Sponsors']]);
const favSw=()=>{const on=S.pf==='fav';return `<label class="favsw${on?' on':''}" title="Show only favorites"><input type="checkbox" role="switch" class="sw" data-act="pf" data-id="fav" ${on?'checked':''} aria-label="Show only favorites"></label>`};
/* Type chip component. Every chip carries the same parts; the filter part simply folds open on the selected,
   filterable chip. The row is kept as the same DOM across renders, so the chip's own transitions do the motion:
   the old chip folds its filter part closed, the new one opens it, and the chips in between slide along. */
const chipF=k=>false; /* filters moved to a floating button (#flfab) */
const chipFl=k=>k==='sessions'||k==='demos';
const chipFav=k=>k==='sessions'||k==='demos'; /* only sessions and demos can be favourited */
const favCount=k=>k==='sessions'?S.saved.filter(id=>BY[id]).length:k==='demos'?S.saved.filter(id=>DEMOS.some(d=>d.id===id)).length:0;
const favOn=()=>chipFav(S.ptype||'sessions')&&!!S.fo[S.ptype||'sessions'];
function typeChip(k,l,ty,n){const sel=ty===k,f=sel&&chipF(k),fo=chipFav(k)&&!!S.fo[k];
  return `<span class="tchipw${sel?' sel':''}${fo?' favon':''}${chipFav(k)&&(favCount(k)||fo)?'':' nofav'}" data-id="${k}"><button class="cap press tchip${f?' hasf':''}" role="tab" data-act="${f?'filters':'ptype'}" data-id="${k}" aria-pressed="${sel}" aria-selected="${sel}" aria-label="${l}${f?'. Filters'+(n?', '+n+' active':''):''}"><span class="capl">${l}</span><span class="capf" aria-hidden="true">${ic('filter',16,false,2.4)}<span class="capn"${n?'':' hidden'}>${n||''}</span></span></button><button class="tfav press" data-act="tfav" data-id="${k}" aria-pressed="${fo}" aria-label="Only ${l.toLowerCase()} in your favorites" tabindex="${sel?0:-1}">${ic('star',15,fo,2.2)}<span>Favorites</span><span class="fcn">${favCount(k)||''}</span></button></span>`}
function syncTypeChips(row){const ty=S.ptype||'sessions',n=chipF(ty)?flN():0;
  row.querySelectorAll('.tchipw').forEach(w=>{const k=w.dataset.id,fo=chipFav(k)&&!!S.fo[k],sel=k===ty;if(!w.classList.contains('dayw')){w.classList.toggle('nofav',!(chipFav(k)&&(favCount(k)||fo)));const fc=w.querySelector('.fcn');if(fc)fc.textContent=favCount(k)||''}w.classList.toggle('sel',sel);w.classList.toggle('favon',fo);const fb=w.querySelector('.tfav');if(fb){fb.setAttribute('aria-pressed',fo);fb.tabIndex=sel?0:-1;const sv=fb.querySelector('svg');if(sv&&(sv.getAttribute('fill')!=='none')!==fo)sv.outerHTML=ic('star',15,fo,2.2)}});
  row.querySelectorAll('.tchip').forEach(c=>{const k=c.dataset.id,sel=k===ty,f=sel&&chipF(k),l=(PTYPES.find(x=>x[0]===k)||[,k])[1];
    c.classList.toggle('hasf',f);c.dataset.act=f?'filters':'ptype';c.setAttribute('aria-pressed',sel);c.setAttribute('aria-selected',sel);
    c.setAttribute('aria-label',l+(f?'. Filters'+(n?', '+n+' active':''):''));const cn=c.querySelector('.capn');if(cn){cn.hidden=!(f&&n);if(f&&n)cn.textContent=n}})}
