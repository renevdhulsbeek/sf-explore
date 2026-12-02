/* Timeline view: a day grid like a calendar app, with walking time drawn between venues */
const HF=new Intl.DateTimeFormat(loc,{hour:'numeric',timeZone:'UTC'});
const hh=m=>HF.format(new Date(Date.UTC(2026,11,9,Math.floor(m/60),0)));
/* ---------- Agenda test variant: a schedule list instead of the hour grid (build flag) ----------
   One row per item: start and end stacked on the left, a track-coloured bar, then title, speakers and room.
   Things at the same time hang under the first one with an arrow (favourites you could swap to, overlaps).
   Free time and walks sit between rows as grey bands; a NOW line marks where you are today. */
const TRC={'AI & Agents':'#3a5cf5','Data':'#14a3a3','Admin':'#f08a24','Developer':'#8b4fe0','Leadership':'#e0457b','Community':'#2fb35c','Keynote':'#1c1c1e'};
/* recommended schedule: per day, on request, the free blocks are filled with sessions you can reach in time.
   Greedy from the start of each block: the earliest session that fits (nearest first on a tie), then on from where it ends.
   Each suggestion is accepted or skipped on its own; a skipped one makes room for the next best. */
const REC={},REC_G={},REC_SKIP=new Set(); /* REC: whole day on/off; REC_G: one free block on/off, overriding the day */
function recFill(d,from,to,v){const out=[];let cur=from,loc=v||'N',guard=0;
  while(guard++<12){const c=candidates(d,cur,to,loc).filter(s=>!(s.cap&&s.left<=0)&&!REC_SKIP.has(s.id)&&!out.some(x=>x.id===s.id)).sort((a,b)=>a.s-b.s||walk(loc,a.v)-walk(loc,b.v))[0];
    if(!c)break;out.push({id:c.id,s:c,wk:walk(loc,c.v),from:loc});cur=c.e;loc=c.v}
  return out}
/* walk banner art: a little waterfront scene with the route drawn from where you are to where you're going */
function walkArt(a,b,bad){const P={N:[22,20],S:[30,46],M:[66,14],P:[104,40]},A=P[a]||[20,30],B=P[b]||[100,30],c=bad?'var(--orat)':'var(--ac)';
  const mx=(A[0]+B[0])/2,my=Math.min(A[1],B[1])-10;
  return `<svg class="wka" viewBox="0 0 124 60" aria-hidden="true"><path d="M90 0h34v60H80c6-10 4-20 8-30s-2-22 2-30z" fill="var(--water)"/><path d="M93 22c4 2 8 2 12 0M97 50c4 2 8 2 12 0" stroke="color-mix(in srgb,var(--ac) 35%,transparent)" stroke-width="1.5" fill="none" stroke-linecap="round"/><circle cx="12" cy="52" r="4" fill="color-mix(in srgb,var(--grn) 45%,transparent)"/><circle cx="56" cy="50" r="3" fill="color-mix(in srgb,var(--grn) 45%,transparent)"/><path d="M${A[0]} ${A[1]}Q${mx} ${my} ${B[0]} ${B[1]}" fill="none" stroke="${c}" stroke-width="2.6" stroke-dasharray="1 5" stroke-linecap="round"/><circle cx="${A[0]}" cy="${A[1]}" r="4" fill="var(--ink)"/><circle cx="${B[0]}" cy="${B[1]}" r="6" fill="${c}"/><circle cx="${B[0]}" cy="${B[1]}" r="2.4" fill="#fff"/></svg>`}
function schedView(d,all,cf,o){o=o||{};
  const ovIds=new Set(cf.filter(c=>c.type==='o'&&!c.acked).flatMap(c=>[c.a.id,c.b.id]));
  const ev=all.slice().sort((a,b)=>a.start-b.start||(a.fav?1:0)-(b.fav?1:0));
  /* only your plan shapes the day: favorites are not in it yet, so they never take free time. They show up where they fall:
     under what you're attending when they overlap it, or inside the free time otherwise (the slots stay open). */
  const pl=ev.filter(e=>!e.fav),FV=ev.filter(e=>e.fav),usedF=new Set();
  const cl=[];let cur=[],ce=-1;pl.forEach(e=>{if(cur.length&&e.start>=ce){cl.push(cur);cur=[];ce=-1}cur.push(e);ce=Math.max(ce,e.end)});if(cur.length)cl.push(cur);
  const live=dayState(d)==='now';let nowDone=!live||all.some(e=>!e.fav&&!e.cancelled&&e.start<=S.clock&&S.clock<e.end); /* while something runs, that row says Now instead of a line */
  /* a favorite that isn't in your plan looks like an idea: a dashed card inset in the list, with one action to add it */
  const favCard=(e,sub)=>{const pv=ev.filter(x=>!x.fav&&!x.cancelled&&x.end<=e.start).pop(),w=pv&&pv.venue!==e.venue?walk(pv.venue,e.venue):0,tm=dayState(d)==='past'||(dayState(d)==='now'&&e.start<=S.clock);
    return `<div class="schrec sfav${sub?' sub':''}${ovIds.has(e.id)?' ov':''}" style="--dur:${Math.max(15,e.end-e.start)}"><span class="scht"><span class="sch1">${t(e.start)}</span></span><div class="schrc"><button class="schrm press" data-act="open" data-id="${e.id}"><span class="schrk">${ic('star',13,true)} Favorite${sub?' · same time':''}${e.s?` · ${sType(e.s)}`:''}</span><span class="t">${esc(e.title)}</span><span class="schl">${ic('pin',13,false,2.4)}${V[e.venue].s} · ${esc(e.room||'')}${w?` · ${w} min walk`:pv?' · same building':''}</span></button>${tm?'':`<span class="schra"><button class="btn sm press" data-act="going" data-id="${e.id}">${e.s&&e.s.cap&&e.s.left<=0?'Waitlist':sub?'Swap in':'Add'}</button><button class="btn sm s press" data-act="save" data-id="${e.id}">Remove</button></span>`}</div></div>`};
  const row=(e,sub)=>{if(e.fav&&e.k==='s'&&e.st!=='waitlist'&&!e.cancelled)return favCard(e,sub);const s=e.s,ds=dayState(d),tm=ds==='past'||(ds==='now'&&e.end<=S.clock)?'past':ds==='now'&&e.start<=S.clock?'now':'next';
    /* the bar has exactly three colours, by time: past (grey), now (green), coming up (blue). A favourite has no bar; its blue tint and label set it apart. */
    const col=tm==='past'?'var(--gry)':tm==='now'?'var(--grn)':'var(--ac)';
    const ty=s?fmtChip(s):e.k==='b'?bdg(e.b&&e.b.demo?'Demo':'Personal'):'';const tag=e.cancelled?'<span class="chip c-r">Cancelled</span>':e.fav?`<span class="chip schfavc">${ic('star',12,true)} Favorite · not in your agenda</span>`:e.st==='reserved'?'':e.st==='waitlist'?'<span class="chip">Waitlist</span>':e.st==='offered'?'<span class="chip c-o">Seat offered</span>':'';
    const spk=s&&s.sp&&s.sp.length?`<span class="schs">${s.sp.map(p=>esc(p[0])).join(', ')}</span>`:(e.k==='b'?`<span class="schs">${e.b&&e.b.demo?'Demo visit':'Blocked time'}</span>`:'');
    const isNow=live&&!e.fav&&e.start<=S.clock&&S.clock<e.end;
    return `<button class="schr press${sub?' sub':''}${e.fav?' fav':''}${e.cancelled?' cx':''}${ovIds.has(e.id)?' ov':''}${isNow?' now':''}" data-act="${e.k==='s'?'open':'openb'}" data-id="${e.id}" style="--dur:${Math.max(15,e.end-e.start)}">
      <span class="scht">${sub?`<span class="scha"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4v7a3 3 0 0 0 3 3h10"/><path d="M15 10l4 4-4 4"/></svg></span>`:''}<span class="sch1">${t(e.start)}</span></span><span class="schb" style="--c:${col}"></span>
      <span class="schc">${tag||isNow||ty?`<span class="schtag">${ty}${isNow?'<span class="chip c-g"><span class="nd" style="background:currentColor"></span>Now</span>':''}${tag}</span>`:''}<span class="t">${esc(e.title)}</span><span class="schl">${tspan(e.start,e.end)} · ${e.k==='b'?(e.b&&e.b.demo?'Demo visit':'Blocked time')+' · ':''}${V[e.venue].s} · ${esc(e.room||'')}</span></span></button>`}; /* CARDS LIKE PROGRAM (owner 1 Dec, audit point 5): label on top, then the title, then one meta line (place · room); no speaker line, no pin */
  /* free time before your first and after your last item, measured against the programme hours of that day
     (from the first session that day until the last one ends; from now on, today) */
  const prog=BASE.filter(b=>b.d===d),open=Math.min(...prog.map(b=>b.s)),close=Math.max(...prog.map(b=>b.e));
  const att=ev.filter(e=>!e.fav&&!e.cancelled),first=att[0],last=att[att.length-1];
  /* free time as 30-minute slots, on the clock's half hours, like the old hour grid: a longer gap is visibly taller.
     The walk to the next place is taken off the end first; what's left that doesn't fill a whole slot isn't counted. */
  let nSlots=0,nFree=0,nRec=0;
  /* FREE TIME AS SLOTS AGAIN (owner 1 Dec): the half-hour slots are back, so you see at a glance how much room is left to plan; each slot
     is a light-blue bar (the colour of a bookmarked button) with its start time. No free time on a day that is over. */
  const band=(from,to,v,lab,wk)=>{if(dayState(d)==='past')return to-from>=15?`<div class="schpast" style="--dur:${to-from}" aria-hidden="true"></div>`:''; /* a day that is over: no free time to plan, but the gap still takes its time on the scale */if(to-from<30||to-(wk||0)-from<15)return '';const use=to-(wk||0),S0=Math.ceil(from/30)*30,L=[];for(let x=S0;x+30<=use;x+=30)L.push(x);
    nSlots+=L.length;nFree+=Math.max(use-from,0);const vis=L,more=0,MAX=0;
    const gk=d+':'+use,canG=!o.fromNow&&S.phase!=='after'&&L.length>0,onG=false; /* ideas open in their own focused sheet, never inline */
    const R=onG?recFill(d,from,use,v):[];nRec+=R.length;
    const freeSlot=x=>!R.some(r=>r.s.s<x+30&&r.s.e>x);
    const FI=FV.filter(f=>!usedF.has(f.id)&&f.start>=from-1&&f.start<to);FI.forEach(f=>usedF.add(f.id));
    const rows=L.filter(freeSlot).map(x=>({at:x,slot:true})).concat(R.map(r=>({at:r.s.s,r})),FI.map(f=>({at:f.start+.5,f}))).sort((a,b)=>a.at-b.at);
    return `<div class="schfree">${canG?'':`<div class="schfh" style="--dur:${use-from}"><span class="grow"><span class="schfl">${dur(use-from)} free${lab?' '+lab:''}</span></span><b class="none">short break</b></div>`}`
      +rows.map((o2,ri)=>o2.f?(ri>0&&rows[ri-1].slot?'<div class="schor"><span>or</span></div>':'')+favCard(o2.f,false):o2.slot?(x=>`<button class="schslot press" style="--dur:30" data-act="alts" data-d="${d}" data-from="${x}" data-to="${use}" data-v="${v||''}" aria-label="Open slot ${t(x)} to ${t(x+30)}"><span class="schst">${t(x)}</span><span class="schsl" aria-hidden="true"></span><span class="schsx" aria-hidden="true"></span></button>`)(o2.at)
        :(r=>`<div class="schrec"><span class="scht">${tStack(r.s.s,r.s.e)}</span><div class="schrc"><button class="schrm press" data-act="open" data-id="${r.id}"><span class="schrk">${ic('spark',13)} Idea · ${sType(r.s)}</span><span class="t">${esc(r.s.t)}</span><span class="schl">${ic('pin',13,false,2.4)}${V[r.s.v].s} · ${esc(r.s.rm||'')}${r.wk?` · ${r.wk} min walk`:' · same building'}</span></button><span class="schra"><button class="btn sm press" data-act="recok" data-id="${r.id}">Accept</button><button class="btn sm s press" data-act="recskip" data-id="${r.id}">Skip</button></span></div></div>`)(o2.r)).join('')
      +(more?`<button class="schslot more press" data-act="alts" data-d="${d}" data-from="${L[MAX]}" data-to="${use}" data-v="${v||''}"><span class="schst">${t(L[MAX])}</span><span class="schsl" aria-hidden="true"></span><span class="schsx">+${more} more open slot${more>1?'s':''} until ${t(L[L.length-1]+30)}</span></button>`:'')+'</div>'};
  let h='<div class="sch">';
  if(first){const from=live?Math.max(open,S.clock):open;if(!(live&&S.clock>=first.start))h+=band(from,first.start,first.venue,`before ${t(first.start)}`)}
  else{const from=live?Math.max(open,S.clock):open;h+=band(from,close,'N',`· nothing planned, ${tspan(from,close)}`)}
  cl.forEach((c,i)=>{const st=Math.min(...c.map(x=>x.start));
    if(!nowDone&&S.clock<st){h+=`<div class="schnow"><span>NOW · ${t(S.clock)}</span></div>`;nowDone=true}
    const main=c[0],cEnd=Math.max(...c.map(x=>x.end));h+=row(main,false);c.slice(1).forEach(x=>h+=row(x,true));
    FV.filter(f=>!usedF.has(f.id)&&f.start<cEnd&&f.end>st).forEach(f=>{usedF.add(f.id);h+=row(f,true)});
    const nx=cl[i+1];if(!nx)return;const b=nx[0],a=c.slice().sort((x,y)=>x.end-y.end).pop(),end=cEnd;
    const gap=b.start-end,w=a.venue!==b.venue?walk(a.venue,b.venue):0,tight=w&&gap<w;
    h+=band(end,b.start,a.venue,'',w);
    /* the walk is its own row: a dotted line in the bar column, like a route you follow, right before the place you walk to */
    /* no walks into the past: once the session you walked to has started (or the day is over), its walk is gone */
    /* PLANNER RULE: walking directions live on My Event (Home). The planner only shows a walk when it's a warning: the walk takes longer than the gap */
    if(tight&&!(dayState(d)==='past'||(live&&b.start<=S.clock)))h+=`<div class="schwalk1"><span class="scht" aria-hidden="true"></span><button class="wkb1 press" data-act="venue" data-id="${b.venue}" aria-label="${w} minute walk to ${V[b.venue].n}, only ${gap} minutes between. Directions">${ic('walk',16,false,2.4)}<span class="wk1t"><b>${w} min walk</b> · ${gap} min gap</span>${ic('chev',14,false,2.6)}</button></div>` /* WALK WARNING, COMPACT (owner 1 Dec, audit point 7): one orange row between the two cards, no icon or route in the time column */});
  if(!nowDone)h+=`<div class="schnow"><span>NOW · ${t(S.clock)}</span></div>`;
  if(last){const from=live?Math.max(last.end,S.clock):last.end;h+=band(from,close,last.venue,`after ${t(last.end)}, until ${t(close)}`)}
  FV.filter(f=>!usedF.has(f.id)).forEach(f=>h+=favCard(f,false)); /* anything left (e.g. outside programme hours) */
  /* one card: the open-slot count and the way to fill them. Tapping it toggles the recommended schedule. */
  const can=!o.fromNow&&S.phase!=='after'&&nSlots>0,on=false;
  /* a slim banner: the free time on the left, one button on the right that builds a plan for it */
  const FBs=nFree?freeBlocks(d):[],LB=FBs.slice().sort((x,y)=>(y.to-y.from)-(x.to-x.from))[0];
  const sub=nFree?(FBs.length>1?`${FBs.length} blocks · longest ${tspan(LB.from,LB.to)}`:LB?`${tspan(LB.from,LB.to)}`:''):(live||o.fromNow?'Your day is full':'');
  /* the free time is in the list itself now: at the top only the one action that fills it */
  const sum=can&&dayState(d)!=='past'?`<button class="schplan press" data-act="recfill" data-d="${d}">${ic('spark',16)}Plan this day<span class="spx">${dur(nFree)} free</span></button>`:'';
  return sum+h+'</div>'}
function planGrid(d,all,live,cf,nOpen){
  if(all.some(x=>x.fav))return favStack(d,all,live,cf,nOpen);
  const ppm=1.6,H0=Math.min(480,Math.floor(Math.min(...all.map(x=>x.start))/60)*60),H1=Math.max(1080,Math.ceil(Math.max(...all.map(x=>x.end))/60)*60);
  const y=m=>(m-H0)*ppm;
  const ovIds=new Set(cf.filter(c=>c.type==='o'&&!c.acked).flatMap(c=>[c.a.id,c.b.id]));
  const ev=all.map(x=>Object.assign({},x));let cl=[],cur=[],ce=-1;
  ev.forEach(e=>{if(cur.length&&e.start>=ce){cl.push(cur);cur=[];ce=-1}cur.push(e);ce=Math.max(ce,e.end)});if(cur.length)cl.push(cur);
  cl.forEach(c=>{const cols=[];c.forEach(e=>{let i=cols.findIndex(end=>end<=e.start);if(i<0){i=cols.length;cols.push(0)}cols[i]=e.end;e.col=i});c.forEach(e=>e.n=cols.length)});
  let g='';
  for(let m=H0;m<=H1;m+=60)g+=`<div class="hr" style="top:${y(m)}px"><span>${hh(m)}</span></div>`;
  for(let i=0;i<live.length-1;i++){const a=live[i],b=live[i+1];if(b.start<a.end||a.venue===b.venue)continue;const need=walk(a.venue,b.venue),tc=cf.find(c=>c.type==='t'&&c.a.id===a.id&&c.b.id===b.id),bad=tc&&!tc.acked;
    g+=`<div class="wk${bad?' bad':''}" style="top:${y(a.end)}px;height:${Math.max(need*ppm,22)}px"${bad?` data-act="resolve" data-id="${tc.key}" role="button"`:''}><span>${ic('walk',13)} ${need} min to ${V[b.venue].s}${bad?` · ${tc.gap} min between`:''}</span></div>`}
  ev.forEach(e=>{const hgt=Math.max((e.end-e.start)*ppm-3,30),cls=(hgt<64?' short':'')+(e.k==='b'?' blk':'')+(e.cancelled?' cx':'')+(ovIds.has(e.id)?' ov':'')+(e.fav&&e.st!=='waitlist'?' evfav':'')+(e.st==='waitlist'?' evwl':'')+(e.st==='offered'?' evoff':'');const s=e.s;
    g+=`<button class="ev${cls}" style="top:${y(e.start)+1}px;height:${hgt}px;left:calc(var(--rail) + (100% - var(--rail)) * ${e.col} / ${e.n});width:calc((100% - var(--rail)) / ${e.n} - 4px)" data-act="${e.k==='s'?'open':'openb'}" data-id="${e.id}"${e.k==='s'?` data-lp="${e.id}"`:''}>
    <span class="sct">${e.st==='offered'?`<span class="offtag">${ic('clock',13,false,2.6)} Seat offered · decide ${offBy(e.id)}</span> · `:''}${e.st==='waitlist'?`<span class="wltag">${wlIc(13)} Waitlist</span> · `:''}${tspan(e.start,e.end)}</span><span class="scn">${esc(e.title)}</span>${hgt>64?`<span class="scp">${V[e.venue].s} · ${esc(e.room)}</span>`:''}${hgt>100&&s?`<span class="chips">${fmtChip(s)}${trackChip(s)}${stChips(s)}</span>`:''}</button>`});
  for(let i=0;i<live.length-1;i++){const a=live[i],b=live[i+1],gap=b.start-Math.max(a.end,...live.slice(0,i+1).map(x=>x.end));if(gap<45)continue;const from=Math.max(...live.slice(0,i+1).map(x=>x.end)),w=a.venue!==b.venue?walk(a.venue,b.venue):0;
    g+=`<button class="gapb" style="top:${y(from+w)+4}px;height:${Math.max((b.start-from-w)*ppm-8,26)}px" data-act="alts" data-d="${d}" data-from="${from}" data-to="${b.start}" data-v="${a.venue}">${ic('plus',14,false,2.6)} ${dur(b.start-from)} free</button>`}
  if(dayState(d)==='now'&&S.clock>=H0&&S.clock<=H1)g+=`<div class="nowl" style="top:${y(S.clock)}px" aria-label="Now, ${t(S.clock)}"><span>NOW</span></div>`;
  const fc=cf.find(c=>!c.acked),cx=all.find(x=>x.cancelled);
  return `${nOpen?`<button class="rw tlnote" ${fc?`data-act="resolve" data-id="${fc.key}"`:`data-act="open" data-id="${cx.id}"`}>${ic('alert',16)}<span class="grow">${nOpen} to sort on this day. Overlaps are outlined, tight walks shown in orange.</span><span class="lnk" style="min-height:0">${fc?'Fix':'See'}</span></button>`:''}<div class="tl tlgrid" style="height:${y(H1)+12}px">${g}</div>`;
}

/* Planner with favorites on: a stretched timeline. Items that overlap form one time block; what you attend comes first,
   favorites in the same block stack underneath, tied to it with a dashed vertical line. Times are no longer to scale. */
function favStack(d,all,live,cf,nOpen){
  const ovIds=new Set(cf.filter(c=>c.type==='o'&&!c.acked).flatMap(c=>[c.a.id,c.b.id]));
  const ev=all.slice().sort((a,b)=>a.start-b.start||(a.fav?1:0)-(b.fav?1:0));
  const cl=[];let cur=[],ce=-1;ev.forEach(e=>{if(cur.length&&e.start>=ce){cl.push(cur);cur=[];ce=-1}cur.push(e);ce=Math.max(ce,e.end)});if(cur.length)cl.push(cur);
  const card=e=>{const cls=(e.k==='b'?' blk':'')+(e.cancelled?' cx':'')+(ovIds.has(e.id)?' ov':'')+(e.fav&&e.st!=='waitlist'?' evfav':'')+(e.st==='waitlist'?' evwl':'')+(e.st==='offered'?' evoff':''),s=e.s;
    return `<button class="ev fsev${cls}" data-act="${e.k==='s'?'open':'openb'}" data-id="${e.id}"${e.k==='s'?` data-lp="${e.id}"`:''}><span class="sct">${e.st==='offered'?`<span class="offtag">${ic('clock',13,false,2.6)} Seat offered · decide ${offBy(e.id)}</span> · `:''}${e.st==='waitlist'?`<span class="wltag">${wlIc(13)} Waitlist</span> · `:''}${tspan(e.start,e.end)}</span><span class="scn">${esc(e.title)}</span><span class="scp">${V[e.venue].s} · ${esc(e.room)}</span>${s?`<span class="chips">${fmtChip(s)}${trackChip(s)}${e.fav?'':stChips(s)}</span>`:''}</button>`};
  const nowRow=()=>`<div class="nowl" aria-label="Now, ${t(S.clock)}"><span>NOW</span></div>`;
  let h='',nowDone=dayState(d)!=='now';
  cl.forEach((c,i)=>{const st=Math.min(...c.map(x=>x.start));if(!nowDone&&S.clock<st){h+=nowRow();nowDone=true}
    const pl=c.filter(x=>!x.fav),fv=c.filter(x=>x.fav);
    h+=`<div class="fsc"><div class="fst">${t(st)}</div><div class="fsb">${pl.map(card).join('')}${fv.length?`<div class="fsalt${pl.length?'':' solo'}"><p class="fsl">${pl.length?'Also at this time':'Favorites'}</p>${fv.map(card).join('')}</div>`:''}</div></div>`;
    const nx=cl[i+1];if(nx){const a=pl[pl.length-1],b=nx.find(x=>!x.fav);if(a&&b&&a.venue!==b.venue){const need=walk(a.venue,b.venue),gap=b.start-a.end;h+=`<div class="fswk${gap<need?' bad':''}">${ic('walk',13)} ${need} min to ${V[b.venue].s}${gap<need?` · ${gap} min between`:''}</div>`}}});
  if(!nowDone)h+=nowRow();
  const fc=cf.find(c=>!c.acked),cx=all.find(x=>x.cancelled);
  return `${nOpen?`<button class="rw tlnote" ${fc?`data-act="resolve" data-id="${fc.key}"`:`data-act="open" data-id="${cx.id}"`}>${ic('alert',16)}<span class="grow">${nOpen} to sort on this day. Overlaps are outlined, tight walks shown in orange.</span><span class="lnk" style="min-height:0">${fc?'Fix':'See'}</span></button>`:''}<p class="fsnote">Stretched to fit your favorites, so times aren’t to scale.</p><div class="tl tlgrid fstack">${h}</div>`}
/* Planner day chips: the same chip component as Explore. The selected day carries an attached "Favorites" part;
   when on, your favourites for that day appear in the timeline next to what you're attending, as outlined cards. */
const dayFavs=d=>S.saved.map(sess).filter(s=>s&&s.d===d&&(!S.plan[s.id]||S.plan[s.id]==='waitlist')&&!s.cancelled).length;
function dayChip(d){const sel=S.day===d,st=dayState(d),n=open(d).length+cancelledIn(d).length,fc=0,fo=false;
  return `<span class="tchipw dayw${sel?' sel':''}${fo?' favon':''}${fc?'':' nofav'}" data-id="${d}"><button class="cap press tchip dchip d-${st}" role="tab" data-act="day" data-id="${d}" aria-pressed="${sel}" aria-selected="${sel}" aria-label="${dname(d)}${st==='now'?', today':''}${n?', '+n+' to fix':''}"><span class="capl">${st==='now'?'<span class="nd"></span>':''}${dshort(d)}</span></button></span>`}
const ONEDAY=/[?&#]days=1\b/.test(location.search+location.hash);
const dayChips=()=>ONEDAY?`<div class="typerow dayrow pld1"><div class="pldate">${dname(S.day)}</div></div>`:`<div class="typerow dayrow"><div class="scr hs typescr" role="tablist" aria-label="Day">${[1,2,3].map(dayChip).join('')}</div></div>`;
function syncDayChips(row,d){syncFavB();row.querySelectorAll('.tchipw').forEach(w=>{const sel=+w.dataset.id===d,fc=0;w.classList.toggle('nofav',!fc);const c=w.querySelector('.fcn');if(c)c.textContent=fc||'';w.classList.toggle('sel',sel);w.classList.toggle('favon',!!S.afav&&fc>0);const b=w.querySelector('.tchip');b.setAttribute('aria-pressed',sel);b.setAttribute('aria-selected',sel);})}

/* PLANNER DAY TITLE (owner 1 Dec, audit point 1): the Planner uses the same header system as Program instead of its own chip row.
   One pinned day title ("Wed, Dec 9") with the round chevron opens the day menu; Favorites is a fixed pill on the right, in the
   Filters button's style (filled blue with a count when on), so nothing moves around when you change day */
function planDayHead(){const d=S.day,fc=dayFavs(d),on=!!S.afav;
  return `<div class="pdh"><h2 class="pdt"><button class="pdtb press" data-act="pdaymenu" aria-haspopup="menu" aria-label="${dname(d)}. Change day"><span class="pdtx">${dname(d)}</span><span class="pdchev" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9.5l4-4 4 4M8 14.5l4 4 4-4"/></svg></span></button></h2>`
   +`<button class="pdfav press${on?' on':''}" data-act="afav" aria-pressed="${on}" aria-label="Show favorites${fc?`, ${fc} on this day`:''}">${ic('star',16,on,2.2)}<span>Favorites</span>${fc?`<span class="pdfn">${fc}</span>`:''}</button></div>`}

/* PLANNER TIME GRID (owner 1 Dec, after the earlier Figma "My Agenda · Condensed"): the day is a real timeline. Every half hour has a
   hairline with its label on the left, in the same format as the time-range filter (whole hours drop :00: "10 AM", "10:30 AM").
   Cards start on their start time and are as tall as they last (3.4px a minute: 102px a half hour, so the smallest card still fits its
   label row, title and time · place). Overlapping items sit side by side. Every free half hour you can still plan is a light-blue cell
   (the bookmarked button's colour) you can tap to find something; a day that is over has no free cells. A walk that doesn't fit is a
   small orange pill on top of the card you walk to. */
function schedGrid(d,all,cf){
  /* PLANNER TIME GRID v2 (owner 1 Dec): your plan is one column on the time scale (height = duration, gaps visible as light-blue free
     blocks, half-hour lines with labels). Favorites never take a column of their own (side-by-side lanes read badly, as in any calendar):
     a favorite that overlaps something in your plan is a compact row stacked right under that card, joined to it by a line in the time
     column; a favorite that falls in free time is a compact row inside that free block. The scale is piecewise: a stack of favorites adds
     its own height after the card, without a time of its own. */
  const PPM=3.4,ROW=58,ds=dayState(d),live=ds==='now',prog=BASE.filter(b=>b.d===d),open=Math.min(...prog.map(b=>b.s)),close=Math.max(...prog.map(b=>b.e));
  const ev=all.slice().sort((a,b)=>a.start-b.start);
  const H0=Math.floor(Math.min(open,...ev.map(e=>e.start))/30)*30,H1=Math.ceil(Math.max(close,...ev.map(e=>e.end))/30)*30;
  const plan=ev.filter(e=>!e.fav),favs=ev.filter(e=>e.fav),vEnd=e=>Math.max(e.end,e.start+30);
  /* clusters of overlapping plan items (rare: a clash) */
  const CL=[];plan.forEach(e=>{const c=CL.find(c=>c.some(x=>x.start<vEnd(e)&&vEnd(x)>e.start));if(c)c.push(e);else CL.push([e])});
  const used=new Set();const SEG=[];let tc=H0,top=0;
  CL.forEach(c=>{const cs=Math.min(...c.map(x=>x.start)),ce=Math.max(...c.map(vEnd));
    if(cs>tc){SEG.push({k:'gap',t0:tc,t1:cs,top,h:(cs-tc)*PPM});top+=(cs-tc)*PPM;tc=cs}
    const s0=Math.max(tc,cs);SEG.push({k:'plan',t0:s0,t1:ce,top,h:(ce-s0)*PPM,c});top+=(ce-s0)*PPM;tc=ce;
    const st=favs.filter(f=>!used.has(f.id)&&f.start<Math.max(...c.map(x=>x.end))&&f.end>cs);st.forEach(f=>used.add(f.id));
    if(st.length){SEG.push({k:'stack',t0:tc,t1:tc,top,h:st.length*ROW+10,st,c});top+=st.length*ROW+10}});
  if(H1>tc){SEG.push({k:'gap',t0:tc,t1:H1,top,h:(H1-tc)*PPM});top+=(H1-tc)*PPM;tc=H1}
  const y=m=>{for(const s of SEG){if(s.t1>s.t0&&m>=s.t0&&m<=s.t1)return s.top+(m-s.t0)/(s.t1-s.t0)*s.h}return m<=H0?0:top};
  const lab=m=>t2(m),t2=m=>t(m).replace(':00','');
  let h=`<div class="tg" style="height:${top+24}px">`;
  for(let m=H0;m<=H1;m+=30)h+=`<div class="tgl" style="top:${y(m)}px"><span>${lab(m)}</span></div>`;
  /* free time: gaps in your plan within programme hours, from now on today */
  let nFree=0;const GAPS=[];
  if(ds!=='past'&&S.phase!=='after'){let cur=live?Math.max(open,S.clock):open;
    plan.filter(e=>!e.cancelled&&e.st!=='waitlist').forEach(e=>{if(e.start>cur)GAPS.push([cur,e.start]);cur=Math.max(cur,e.end)});if(close>cur)GAPS.push([cur,close]);
    GAPS.forEach(([a,b])=>{if(b-a<10)return;nFree+=b-a;const pv=plan.filter(e=>e.end<=a).pop(),nx=plan.find(e=>e.start>=b),big=b-a>=30;
      const ya=y(a)+SEG.filter(q=>q.k==='stack'&&q.t0===a).reduce((n,q)=>n+q.h,0); /* a stack of favorites right at the start of the gap comes first */
      h+=`<button class="tgf press${big?'':' sm'}" style="top:${ya+3}px;height:${Math.max(14,y(b)-ya-6)}px" data-act="alts" data-d="${d}" data-from="${a}" data-to="${b}" data-v="${pv?pv.venue:nx?nx.venue:'N'}" aria-label="${dur(b-a)} free, ${tspan(a,b)}. Plan something"><span class="tgfi"><span>${dur(b-a)} free</span>${big?`<b>Plan something ${ic('chev',12,false,2.6)}</b>`:''}</span></button>`})}
  const ovIds=new Set(cf.filter(c=>c.type==='o'&&!c.acked).flatMap(c=>[c.a.id,c.b.id])),wk=[];
  const tagOf=e=>{const s=e.s;const ty=s?fmtChip(s):e.k==='b'?bdg(e.b&&e.b.demo?'Demo':'Personal'):'';
    const tg=e.cancelled?'<span class="chip c-r">Cancelled</span>':e.st==='waitlist'?'<span class="chip">Waitlist</span>':e.st==='offered'?'<span class="chip c-o">Seat offered</span>':'';return ty+tg};
  const meta=e=>`${tspan(e.start,e.end)}<span class="slx"> · ${e.k==='b'?(e.b&&e.b.demo?'Demo visit':'Blocked time')+' · ':''}${V[e.venue].s}${e.room?' · '+esc(e.room):''}</span>`;
  /* plan cards (a real clash sits side by side) */
  SEG.filter(s=>s.k==='plan').forEach(s=>{const cols=[],loc=[];s.c.forEach(e=>{let k=0;while(cols[k]&&cols[k].some(x=>x.start<vEnd(e)&&vEnd(x)>e.start))k++;(cols[k]=cols[k]||[]).push(e);loc.push({e,k})});
    loc.forEach(({e,k})=>{const n=cols.length,tm=ds==='past'||(live&&e.end<=S.clock)?'past':live&&e.start<=S.clock?'now':'next',isNow=tm==='now';
      const pv=plan.filter(x=>x!==e&&x.end<=e.start&&!x.cancelled).pop(),w=pv&&pv.venue!==e.venue?walk(pv.venue,e.venue):0,gap=pv?e.start-pv.end:0,tight=w&&gap<w&&tm==='next';
      const tp=y(e.start)+3,ht=Math.max(y(vEnd(e))-y(e.start),30*PPM)-6,L=`calc(${k} * (100% - 78px) / ${n} + 78px)`,W=`calc((100% - 78px) / ${n} - ${n>1?4:0}px)`;
      if(tight)wk.push(`<span class="tgw" role="note" style="top:${tp-13}px;left:calc(${L} + 10px)">${ic('walk',13,false,2.4)}${w} min walk · ${gap} min gap</span>`);
      h+=`<button class="tgc press${e.cancelled?' cx':''}${isNow?' now':''}${ovIds.has(e.id)?' ov':''}${n>1?' nar':''}" style="top:${tp}px;height:${ht}px;left:${L};width:${W}" data-act="${e.k==='s'?'open':'openb'}" data-id="${e.id}"><span class="schtag">${tagOf(e)}</span><span class="t">${esc(e.title)}</span><span class="schl">${meta(e)}</span></button>`})});
  /* favorite rows: compact, dashed, the bookmark icon, title and time; they never change the time scale of your plan */
  const frow=(f,tp,inGap)=>`<button class="tgr press${inGap?' ingap':''}" style="top:${tp}px" data-act="open" data-id="${f.id}" aria-label="Favorite: ${esc(f.title)}, ${tspan(f.start,f.end)}"><span class="tgri">${ic('star',14,true)}</span><span class="tgrt"><span class="t">${esc(f.title)}</span><span class="schl">${tspan(f.start,f.end)} · ${V[f.venue].s}</span></span></button>`;
  SEG.filter(s=>s.k==='stack').forEach(s=>{const a=y(Math.min(...s.c.map(x=>x.start)))+3;
    h+=`<div class="tgbr" style="top:${a+10}px;height:${s.top+s.h-a-18}px" aria-hidden="true"></div><span class="tgsl" style="top:${s.top+4}px">Same time</span>`;
    s.st.forEach((f,i)=>{h+=frow(f,s.top+4+i*ROW,false)})});
  /* favorites in free time: at their own time inside the free block; ones at the same time stack */
  const fg=favs.filter(f=>!used.has(f.id)),busy=[];fg.forEach(f=>{let tp=y(f.start)+2;while(busy.some(b=>Math.abs(b-tp)<48))tp+=48;busy.push(tp);h+=frow(f,tp,true)}); /* each row starts on its own start time (15 minutes = 51px, a row is 46px, so rows a quarter apart sit at their real times); only rows at the very same time are pushed down */
  h+=wk.join('');
  {const pe=ds==='past'?H1:live?Math.min(H1,Math.max(H0,S.clock)):H0;if(pe>H0)h+=`<div class="tgpast${live?'':' done'}" style="height:${y(pe)+40.8+(live?0:204)}px" aria-hidden="true"></div>`+(live?`<div class="tgnow" style="top:${y(pe)}px" aria-label="Now"></div>`:'')}
  h+='</div>';
  const can=ds!=='past'&&S.phase!=='after'&&nFree>=30;
  return (can?`<button class="schplan press" data-act="recfill" data-d="${d}" aria-label="${dur(nFree)} free. Plan this day"><span class="spl">${ic('clock',18,false,2.2)}<span style="white-space:nowrap">${dur(nFree)} free</span></span><span class="btn sm press spb">${ic('spark',15)}Plan this day</span></button>`:'')+h}

function schedList(d,all,cf){
  /* PLANNER SCHEDULE LIST (owner 1 Dec): no time scale. Height = duration couldn't hold favorites without fake stretches of time, so the
     day is a simple schedule: every item and every free stretch is a row in time order, its start time on a hairline on the left, its
     length written in it. Items that overlap form one group: a blue line in the time column joins them, labelled "Same time", so you see
     at a glance what clashes with what. Favorites are dashed cards in the same list. The past has the dotted pattern behind it, now is a
     blue line with a marker, the current session has a blue outline. */
  const ds=dayState(d),live=ds==='now',prog=BASE.filter(b=>b.d===d),open=Math.min(...prog.map(b=>b.s)),close=Math.max(...prog.map(b=>b.e));
  const ev=all.slice().sort((a,b)=>a.start-b.start||(a.fav?1:0)-(b.fav?1:0)||a.end-b.end);
  const plan=ev.filter(e=>!e.fav),busyPlan=plan.filter(e=>!e.cancelled&&e.st!=='waitlist');
  const ovIds=new Set(cf.filter(c=>c.type==='o'&&!c.acked).flatMap(c=>[c.a.id,c.b.id]));
  /* rows: items + free stretches (within programme hours, from now on today) */
  const R=ev.map(e=>({k:'e',e,t:e.start,end:e.end}));let nFree=0;
  if(ds!=='past'&&S.phase!=='after'){let cur=live?Math.max(open,S.clock):open;
    busyPlan.forEach(e=>{if(e.start-cur>=10)R.push({k:'f',t:cur,end:e.start});cur=Math.max(cur,e.end)});if(close-cur>=10)R.push({k:'f',t:cur,end:close})}
  R.forEach(r=>{if(r.k==='f')nFree+=r.end-r.t});
  R.sort((a,b)=>a.t-b.t||(a.k==='f'?1:0)-(b.k==='f'?1:0));
  /* overlap groups among items (a free row never joins a group) */
  let gid=0,gEnd=-1,cur=null;R.forEach(r=>{if(r.k!=='e'){cur=null;gEnd=-1;return}if(cur&&r.t<gEnd){r.g=cur.g;cur.n++;gEnd=Math.max(gEnd,r.end)}else{cur={g:++gid,n:1};r.g=gid;gEnd=r.end;r.first=true}r.grp=cur});
  const tm=e=>ds==='past'||(live&&e.end<=S.clock)?'past':live&&e.start<=S.clock?'now':'next';
  const tagOf=e=>{const s=e.s;const ty=s?fmtChip(s):e.k==='b'?bdg(e.b&&e.b.demo?'Demo':'Personal'):'';
    const tg=e.cancelled?'<span class="chip c-r">Cancelled</span>':e.st==='waitlist'?'<span class="chip">Waitlist</span>':e.st==='offered'?'<span class="chip c-o">Seat offered</span>':'';
    return ty+tg};
  /* FROM–TO HEADERS (owner 1 Dec, like My Event): no half-hour grid. Every item gets a header with its own range ("10:00 – 10:50 AM"),
     in time order; items with exactly the same range share one header. Free stretches of 30 minutes or more get their own range header
     with a free item; shorter gaps get nothing (the next header already shows when things go on). The header of what's on now is blue with
     NOW on the right; the left bar is grey for what's over, blue for what's on, light blue for what's to come. */
  const SEC=[];
  /* CALMER HEADERS (owner 1 Dec): your plan sets the headers. A favorite that overlaps something in your plan goes under that item's header
     (it says "Same time as …"), it doesn't get a header of its own; only a favorite on its own in free time gets one */
  ev.filter(e=>!e.fav).forEach(e=>{const k=e.start+'-'+e.end;let sc=SEC.find(x=>x.k===k&&!x.free);if(!sc){sc={k,a:e.start,b:e.end,items:[]};SEC.push(sc)}sc.items.push(e)});
  ev.filter(e=>e.fav).forEach(e=>{const host=SEC.find(x=>!x.free&&x.items.some(y=>!y.fav&&y.start<e.end&&y.end>e.start));if(host){host.items.push(e);return}
    const fh=SEC.find(x=>!x.free&&x.items.every(y=>y.fav)&&x.items.some(y=>y.start<e.end&&y.end>e.start));if(fh){fh.items.push(e);return} /* favorites overlapping each other in free time share the first one's header */
    const k=e.start+'-'+e.end;let sc=SEC.find(x=>x.k===k&&!x.free);if(!sc){sc={k,a:e.start,b:e.end,items:[]};SEC.push(sc)}sc.items.push(e)});
  if(ds!=='past'&&S.phase!=='after'){let cur=live?Math.max(open,S.clock):open;
    busyPlan.forEach(e=>{if(e.start-cur>=30)SEC.push({free:true,a:cur,b:e.start});else if(e.start-cur>=5&&busyPlan.some(x=>x.end===cur||x.end<=cur&&x.end>cur-1))SEC.push({brk:true,a:cur,b:e.start});cur=Math.max(cur,e.end)});if(close-cur>=30)SEC.push({free:true,a:cur,b:close})}
  SEC.sort((x,y)=>x.a-y.a||(x.free?1:0)-(y.free?1:0)||x.b-y.b);
  let h='<div class="sl2">';
  /* the walk to what comes next, when it doesn't fit, belongs in the short free time before it */
  const walkTo=e=>{const pv=busyPlan.filter(x=>x!==e&&x.end<=e.start).pop();const w=!e.fav&&pv&&pv.venue!==e.venue?walk(pv.venue,e.venue):0;return w&&w>e.start-pv.end?{w,gap:e.start-pv.end,to:V[e.venue].s}:null};
  SEC.forEach(sc=>{if(sc.brk){const nx=busyPlan.find(x=>x.start===sc.b),wt=nx&&!(ds==='past'||(live&&nx.start<=S.clock))?walkTo(nx):null;const st2=ds==='past'||(live&&sc.b<=S.clock)?'past':live&&sc.a<=S.clock?'cur':'next';h+=`<section class="slg s-${st2}"><div class="sl2r slbrk2">${wt?`<div class="slf slfw" role="note"><span class="slwf">${dur(sc.b-sc.a)} free</span><b class="slwk">${ic('walk',16,false,2.4)}${wt.w} min walk to ${wt.to}</b></div>`:`<div class="slf st-${st2==='cur'?'now':st2}"><span><b>${dur(sc.b-sc.a)} free</b></span></div>`}</div></section>`;return}
    const state=ds==='past'||(live&&sc.b<=S.clock)?'past':live&&sc.a<=S.clock&&S.clock<sc.b?'cur':'next',isCur=state==='cur';
    h+=`<section class="slg s-${state}"${state==='cur'?` style="--p:${Math.max(0,Math.min(1,(S.clock-sc.a)/Math.max(1,sc.b-sc.a))).toFixed(3)}"`:''}><div class="slh${state==='past'?' past':''}${isCur?' cur':''}"${isCur?' aria-current="time"':''}><span>${tspan(sc.a,sc.b)}</span>${isCur?'<span class="slhn">Now</span>':''}</div>`;
    if(sc.free){const a2=sc.a,b2=sc.b,pv=busyPlan.filter(e=>e.end<=a2).pop(),nx=busyPlan.find(e=>e.start>=b2);
      h+=`<div class="sl2r"><button class="slf press st-${isCur?'now':'next'}" data-act="alts" data-d="${d}" data-from="${a2}" data-to="${b2}" data-v="${pv?pv.venue:nx?nx.venue:'N'}" aria-label="${dur(b2-a2)} free, ${tspan(a2,b2)}. Plan something"><span><b>${dur(b2-a2)} free</b></span><span class="slfa">Plan something ${ic('chev',12,false,2.6)}</span></button></div></section>`;return}
    sc.items.forEach(e=>{const st=tm(e);
      const ov=ev.filter(x=>x!==e&&x.start<e.end&&x.end>e.start&&(x.start<e.start||(x.start===e.start&&ev.indexOf(x)<ev.indexOf(e))));
      const pv=busyPlan.filter(x=>x!==e&&x.end<=e.start).pop(),w=!e.fav&&pv&&pv.venue!==e.venue?walk(pv.venue,e.venue):0,gap=pv?e.start-pv.end:0,tight=w&&gap<w&&st==='next'&&gap<5; /* with 5+ minutes between, the warning sits in that free time instead */
      h+=`<div class="sl2r${st==='past'?' past':''}">`+(tight?`<span class="slw2" role="note">${ic('walk',13,false,2.4)}${w} min walk · ${gap} min gap</span>`:'')
        +`<button class="slc press st-${st}${e.fav?' fav':''}${e.cancelled?' cx':''}${st==='now'&&!e.fav?' now':''}${ovIds.has(e.id)?' ov':''}" data-act="${e.k==='s'?'open':'openb'}" data-id="${e.id}">${e.fav?`<span class="slfb" aria-hidden="true">${ic('star',20,true)}</span><span class="slcb">`:''}<span class="schtag">${tagOf(e)}</span><span class="t">${esc(e.title)}</span><span class="schl">${e.fav?tspan(e.start,e.end)+' · ':''}${e.k==='b'?(e.b&&e.b.demo?'Demo visit':'Blocked time')+' · ':''}${V[e.venue].s}${e.room?' · '+esc(e.room):''}</span>${ov.length?`<span class="slov">Same time as ${esc(ov[0].title)}${ov.length>1?` +${ov.length-1}`:''}</span>`:''}${e.fav?'</span>':''}</button></div>`});
    h+='</section>'});
  h+='</div>';
  const can=ds!=='past'&&S.phase!=='after'&&nFree>=30;
  return (can?`<button class="schplan press" data-act="recfill" data-d="${d}" aria-label="${dur(nFree)} free. Plan this day"><span class="spl">${ic('clock',18,false,2.2)}<span style="white-space:nowrap">${dur(nFree)} free</span></span><span class="btn sm press spb">${ic('spark',15)}Plan this day</span></button>`:'')+h}

function syncFavB(){const b=document.getElementById('tfavb');if(!b)return;const on=!!S.afav,n=dayFavs(S.day);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.querySelector('svg').setAttribute('fill',on?'currentColor':'none');b.querySelector('.fbn').textContent=n||'';b.setAttribute('aria-label',`${on?'Hide':'Show'} favorites in the planner${n?`, ${n} on this day`:''}`)}
function agendaItems(d){const all=items(d).filter(x=>S.afav||x.st!=='waitlist').map(x=>x.st==='waitlist'?Object.assign({},x,{fav:true}):x);if(!S.afav)return all;const fav=S.saved.map(sess).filter(s=>s&&s.d===d&&!S.plan[s.id]&&!s.cancelled).map(s=>({k:'s',id:s.id,start:s.s,end:s.e,venue:s.v,title:s.t,room:s.rm,fav:true,s}));
  return all.concat(fav).sort((a,b)=>a.start-b.start||a.end-b.end)}
/* Favorite demos: a smart suggestion for when to drop by on this day. Each free stretch in your agenda while the demo is open is scored on
   the walk from where you'll be (same building first), then on time (enough of it, then earliest); the best one becomes the suggestion. */
/* PRODUCT RULE (owner decision, do not reintroduce): the planner never shows a "Favorite Demos · when to drop by" section.
   Favourite demos live in Explore and on their own pages. demoSuggest is kept only so old call sites stay harmless: it always returns ''. */
function demoSuggest(){return ''}
function demoSuggestUnused(d){if(S.phase==='after')return '';const F=DEMOS.filter(x=>S.saved.includes(x.id)&&x.days.includes(d));if(!F.length)return '';
  const it=items(d).filter(x=>!x.cancelled);
  const rows=F.map(x=>{const W=demoFits(x).filter(w=>w.day===d).map(w=>{const wk=w.v?walk(w.v,x.v):0,start=w.a+wk,end=Math.min(w.b,start+30),prev=it.filter(i=>i.end<=w.a).pop(),next=it.find(i=>i.start>=w.b);
      return {wk,start,end,prev,next,len:end-start,score:wk*3-Math.min(end-start,30)+(start-480)/60}}).filter(w=>w.len>=15).sort((a,b)=>a.score-b.score);
    const best=W[0];let why='';
    if(best){why=best.wk===0?(best.prev?`Same building as ${esc(best.prev.title)}`:'First thing, before your day starts'):`${best.wk} min walk from ${V[best.prev?best.prev.venue:'N'].s}`;
      if(best.next)why+=` · back in time for ${esc(best.next.title)}`}
    return `<button class="rw dsug press" data-act="info" data-id="${x.id}"><span class="grow"><span class="sct" style="display:block">${best?`${ic('spark',13)} Drop by ${tspan(best.start,best.end)}`:`Open ${tspan(x.s,x.e)}`}</span><span class="t" style="display:block;font-size:16px">${x.t}</span><span class="m" style="display:block;margin:0">${V[x.v].s} · ${x.rm}${best?'':' · no free time while it’s open today'}</span>${best?`<span class="m dsw" style="display:block;margin:2px 0 0">${why}</span>`:''}</span>${chev()}</button>`});
  return sh('Favorite Demos','when to drop by')+`<div class="grp">${rows.join('')}</div>`}
/* PLAN THIS DAY IN THE STICKY BAR (owner 1 Dec): the button rides along in the pinned day-chip bar instead of scrolling away */
function plan(){if(ONEDAY)S.day=2;queueMicrotask(syncFavB);const h=plan0().replace(dayState(S.day)==='past'?/<button class="schplan[\s\S]*?<\/button>/:/$^/,''),m=h.match(/<button class="schplan[\s\S]*?<\/button>/);if(!m)return h;const r=h.replace(m[0],''),i=r.indexOf('<div class="typerow dayrow');if(i<0)return h;const j=r.indexOf('</div></div>',i);if(j<0)return h;return r.slice(0,j+12)+'<div class="schplanw">'+m[0]+'</div>'+r.slice(j+12)} /* its own sticky row right under the chips: a day switch re-renders it with the list */
function plan0(){
  /* one day at a time, picked with the horizontal day selector */
  let h=`<h1 class="lt">Planner</h1>${offRow()}${dayChips()}`; /* back to day chips with Favorites attached to the selected day, exactly like Program's Sessions + Favorites (owner 1 Dec: a separate Favorites button read as a filter). planDayHead() is kept but unused */
  {const d=S.day,all=agendaItems(d),live=all.filter(x=>!x.cancelled&&!x.fav&&x.st!=='waitlist'&&x.st!=='offered'),cf=conflicts(d),nOpen=cf.filter(c=>!c.acked).length+cancelledIn(d).length;
   /* EMPTY DAY (owner 1 Dec, audit point 4): one clear empty state instead of a column of empty bars */
   if(!all.length&&AG_SCHED)return h+(dayState(d)==='past'?`<div class="pempty"><b>Nothing on ${dname(d)}</b><span>This day is over.</span></div>`:schedList(d,all,cf))+`<div class="daynav next" role="separator" aria-label="End of ${dname(d)}"><span class="dnl"></span></div>`;
   if(!all.length)return h+`<p class="empty">Nothing planned for ${dname(d)} yet.</p><div class="row" style="justify-content:center"><button class="btn press" data-act="tab" data-id="program">Browse the Program</button></div>`;
   return h+(AG_SCHED?schedList(d,all,cf):planGrid(d,all,live,cf,nOpen))+`<div class="daynav next" role="separator" aria-label="End of ${dname(d)}"><span class="dnl"></span></div>`}
  h+='<div class="alld">';
  [1,2,3].forEach(d=>{const all=items(d),live=all.filter(x=>!x.cancelled),cf=conflicts(d),nOpen=cf.filter(c=>!c.acked).length+cancelledIn(d).length,st=dayState(d);
    h+=`<section class="dsec" id="ag-d${d}" data-d="${d}"><h2 class="sech dayh"><span>Day ${d}</span><span class="shr" style="color:var(--mu)">${nOpen?`<b style="color:var(--redt);font-weight:600">${nOpen} to fix</b> · `:st==='now'?'<b style="color:var(--ac);font-weight:600">Today</b> · ':''}${dname(d)}</span></h2>`
      +(all.length?planGrid(d,all,live,cf,nOpen):`<p class="empty">Nothing planned for ${dname(d)} yet.</p><div class="row" style="justify-content:center"><button class="btn sm s press" data-act="tab" data-id="program">Browse the Program</button></div>`)
      +`<div class="daynav next" role="separator" aria-label="End of ${dname(d)}"><span class="dnl"></span></div></section>`});
  return h+'</div>'+blockBtn();
  h+='<div class="agenda">';
  all.forEach(x=>{
    h+=itemC(x);
    if(x.cancelled){h+=`<div class="ind"><div class="al">${tile('r','x')}<div class="grow"><div class="t">Cancelled by the Organizers</div><div class="row">${altBtn(x.s,'Find Replacement')}<button class="btn sm s press" data-act="remove" data-id="${x.id}">Remove</button></div></div></div></div>`;return}
    cf.filter(c=>c.type==='o'&&c.a.id===x.id).forEach(c=>{h+=c.acked?`<div class="con">${ic('alert',15)} Overlaps ${esc(c.b.title)} · keeping both <button class="lnk" data-act="resolve" data-id="${c.key}">Change</button></div>`:`<div class="ind">${cfCard(c)}</div>`});
    const nx=live[live.indexOf(x)+1];if(!nx||nx.start<x.end)return;
    const tc=cf.find(c=>c.type==='t'&&c.a.id===x.id&&c.b.id===nx.id);
    if(tc)h+=tc.acked?`<div class="con">${ic('walk',15)} Leave by ${t(nx.start-tc.need)} · ${tc.need} min to ${V[nx.venue].s} <button class="lnk" data-act="resolve" data-id="${tc.key}">Change</button></div>`:`<div class="ind">${cfCard(tc)}</div>`;
    else if(x.venue!==nx.venue)h+=`<div class="con">${ic('walk',15)} ${walk(x.venue,nx.venue)} min walk to ${V[nx.venue].s}</div>`;
    const gap=nx.start-x.end;
    if(gap>=30)h+=`<div class="con">${dur(gap)} free <button class="lnk" data-act="alts" data-d="${d}" data-from="${x.end}" data-to="${nx.start}" data-v="${x.venue}">Find Something</button></div>`;
  });
  return h+'</div>'+blockBtn();
}
const blockBtn=()=>'';
const fabHTML=()=>`<div class="fabg glass"><button class="press" data-act="newblock">${ic('plus',18,false,2.4)}Block Time</button><i></i><button class="press" data-act="tab" data-id="program">${ic('list',18)}Add Sessions</button></div>`;
function saved(){
  const L=S.saved.map(sess).filter(Boolean).sort((a,b)=>a.d-b.d||a.s-b.s);
  return `<h1 class="lt">Favorites</h1><p class="sub">Your shortlist across events. A favorite isn’t a plan: tap Attend on a session to add it to your day.</p>
  <p class="gh">Harbor Summit ’26 · Dec 8–10</p>
  ${L.length?`<div class="grp">${L.map(s=>sessCard(s,{v:'list',day:true})).join('')}</div>`:`<p class="empty">No favorites yet. Tap the star on any session.</p>`}
  <p class="gh">Connect Online ’26 · Past event, 14 Oct</p>
  <div class="grp ti">${[['Agents in the Contact Center','Recording · 38 min','b'],['Admin Keynote','Recording pending · usually ready within 48 hours','k']].map(p=>`<button class="rw ti" data-act="past">${tile(p[2],'play')}<span class="grow"><span class="t" style="display:block;font-size:16px">${p[0]}</span><span class="m" style="display:block">${p[1]}</span></span>${chev()}</button>`).join('')}</div>`;
}
