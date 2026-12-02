/* ---------- Explore → Recommended: a curated mix (sessions, speakers, demos, topics) from what we know about you and what's timely ---------- */
function recTopics(){const t=S.ob.topics&&S.ob.topics.length?S.ob.topics:[...new Set(Object.keys(S.plan).map(id=>sess(id).tr).concat(S.saved.map(id=>(sess(id)||{}).tr)).filter(x=>x&&x!=='Keynote'))];return t.length?t:['AI & Agents','Data']}
function recScore(s){const T=recTopics();let v=T.includes(s.tr)?5:0;if(S.ob.done)v+=obScore(s)*.5;if(s.cap&&s.left<=0)v-=3;return v}
const recUpcoming=s=>!s.cancelled&&!S.plan[s.id]&&(S.phase==='before'||(S.phase==='onsite'&&(s.d>2||(s.d===2&&s.s>=S.clock))));
const recItem=(s,lbl)=>`<div class="carit"><div class="cxl"><span>${lbl||(dshort(s.d)+' · '+t(s.s))}</span><button class="btn sm press" data-act="pick" data-id="${s.id}">${s.cap&&s.left<=0?'Waitlist':'Attend'}</button></div>${sessCard(s,{v:'compact'})}</div>`;
function recView(){const T=recTopics(),all=BASE.map(b=>sess(b.id));let h='';
  if(S.phase==='onsite'){const g=gaps(2,S.clock).map(x=>({...x,c:candidates(2,x.from,x.to,x.v).sort((a,b)=>recScore(b)-recScore(a))})).find(x=>x.c.length);
    if(g)h+=sh('Starting Soon Near You')+`<div class="car hs">${g.c.slice(0,5).map(s=>recItem(s,`${walk(g.v,s.v)?walk(g.v,s.v)+' min walk':'Same building'} · ${t(s.s)}`)).join('')}</div>`}
  if(S.phase==='after'){const A=new Set(attended().map(x=>x.tr));const L=all.filter(s=>!S.plan[s.id]&&(T.includes(s.tr)||A.has(s.tr))).slice(0,6);
    h+=sh('Recordings','missed')+`<div class="grp">${L.map(s=>sessCard(s,{v:'list',day:true})).join('')}</div>`}
  else T.slice(0,2).forEach(tp=>{const L=all.filter(s=>s.tr===tp&&recUpcoming(s)).sort((a,b)=>recScore(b)-recScore(a)||a.d-b.d||a.s-b.s).slice(0,6);
    if(L.length)h+=sh('Because You Like',tp)+`<div class="car hs">${L.map(s=>recItem(s)).join('')}</div>`});
  {const seen=new Set(),P=[];all.filter(s=>S.phase==='after'?true:recUpcoming(s)).sort((a,b)=>recScore(b)-recScore(a)||a.d-b.d||a.s-b.s).forEach(s=>s.sp.forEach(([n,r])=>{if(!seen.has(n)&&P.length<6){seen.add(n);P.push({n,r,s})}}));
    if(P.length)h+=sh('Speakers to Hear')+`<div class="car hs spkcar">${P.map(p=>`<button class="spkc press" data-act="spk" data-id="${esc(p.n)}">${ph(p.n,'big')}<span class="t">${esc(p.n)}</span><span class="m">${esc(p.r)}</span><span class="spks"><span class="sct">${dshort(p.s.d)} · ${t(p.s.s)}</span>${esc(p.s.t)}</span></button>`).join('')}</div>`}
  if(S.phase!=='after'){const D=S.phase==='onsite'?2:S.day||1;const avail=DEMOS.filter(d=>d.days.includes(D)&&(S.phase!=='onsite'||d.e>S.clock));const top=avail.filter(d=>T.includes(d.tr));const L=(top.length?top.concat(avail.filter(d=>!T.includes(d.tr))):avail).slice(0,4);
    if(L.length)h+=sh('Demos to Drop By',S.phase==='onsite'?'today':dshort(D))+`<div class="grp">${L.map(d=>{const sv=S.saved.includes(d.id);return `<div class="rw recdemo"><button class="grow recdm" data-act="info" data-id="${d.id}"><span class="sct" style="display:block">Open ${tspan(d.s,d.e)}</span><span class="t" style="display:block;font-size:16px">${d.t}</span><span class="m" style="display:block;margin:0">${V[d.v].s} · ${d.rm}</span></button><button class="bm press" data-ak="bm:${d.id}" data-act="save" data-id="${d.id}" aria-pressed="${sv}" aria-label="${sv?'Remove from Favorites':'Add to Favorites'}">${ic('star',22,sv)}</button></div>`}).join('')}</div>`}
  /* sponsors that match your topics first, then the biggest booths */
  {const R=['Gold','Silver','Startup'],L=SPON.slice().sort((a,b)=>(T.includes(b.tr)-T.includes(a.tr))||R.indexOf(a.tier)-R.indexOf(b.tier)).slice(0,4);
    if(L.length)h+=sh(S.phase==='after'?'Sponsors to Follow Up':'Sponsors to Visit')+`<div class="grp pfull">${L.map(x=>`<button class="rw" data-act="info" data-id="${x.id}" style="--ins:100px">${lgo(x.n,'row')}<span class="grow"><span class="t" style="display:block;font-size:16px">${x.n}</span><span class="m" style="display:block;margin:0">${T.includes(x.tr)?x.tr+' · ':''}${x.booth} · ${V[x.v].s}</span></span>${chev()}</button>`).join('')}</div>`}
  {const O=TRACKS.slice(1).filter(x=>x!=='Keynote');h+=sh('Explore by Topic')+`<div class="rtopics">${O.map(tp=>{const n=all.filter(s=>s.tr===tp&&(S.phase==='after'||recUpcoming(s))).length;return `<button class="rtopic press${T.includes(tp)?' on':''}" data-act="rectopic" data-id="${tp}"><span class="t">${tp}</span><span class="m">${n} session${n===1?'':'s'}${S.phase==='after'?'':' to come'}</span></button>`}).join('')}</div>`}
  return h}

/* Keep your place when the list changes under you (favourites on/off, filters): note the day+time nearest the top of the
   view, and after the swap scroll so the closest time on that day sits at the same height. */
function listAnchor(){const nb=$('#nav').getBoundingClientRect().bottom+8;let best=null;
  document.querySelectorAll('#plist [data-t]').forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom>nb&&(!best||r.top<best.top))best={d:+e.dataset.d,t:+e.dataset.t,top:r.top}});return best}
function listRestore(a){if(!a)return;const L=[...document.querySelectorAll('#plist [data-t]')];if(!L.length){window.scrollTo(0,0);return}
  const same=L.filter(e=>+e.dataset.d===a.d),pool=same.length?same:L.filter(e=>+e.dataset.d>a.d).slice(0,1).concat(L.filter(e=>+e.dataset.d<a.d).slice(-1));
  let tgt=pool.find(e=>+e.dataset.d===a.d&&+e.dataset.t>=a.t)||pool.reduce((b,e)=>!b||Math.abs(+e.dataset.t-a.t)<Math.abs(+b.dataset.t-a.t)?e:b,null)||L[0];
  if(!same.length)tgt=pool[0]||L[0];
  window.scrollTo({top:Math.max(0,tgt.getBoundingClientRect().top+scrollY-a.top),behavior:'auto'})}
function program(){
  /* favorites-only toggle removed: favorites now live on Home with how they fit your plan */
  /* no day picker on Explore: it always shows all days in one list */
  S.xall=true;
  if(!S.ptype||S.ptype==='rec')S.ptype='sessions';
  if(S.pf==='fav')S.pf='all';const fv=favOn(),ty=S.ptype||'sessions',n=flN(),dayed=ty==='sessions'||ty==='demos';
  return `<h1 class="lt">Program</h1>${offRow()}
  <div class="typerow">
  <div class="scr hs typescr" role="tablist" aria-label="Show">${PTYPES.map(([k,l])=>typeChip(k,l,ty,n)).join('')}</div></div>${flApplied()}
  <div id="plist">${ty==='rec'?(AG_SCHED?favMoment():'')+recView():ty==='sessions'?xDays(plist):ty==='demos'?demoAll():ty==='speakers'?speakersView():sponsorList()}</div>`;
}
const trOk=tr=>{const F=fl();return !F.tracks.length||F.tracks.includes(tr)};
const vOk=v=>{const F=fl();return !F.venues.length||F.venues.includes(v)};
const demoMatch=()=>DEMOS.filter(d=>d.days.includes(S.day)&&trOk(d.tr)&&vOk(d.v)&&(!S.fo.demos||S.saved.includes(d.id)));
/* active filter count for the chip that is showing: demos only use topic and venue */
const flN=()=>{const F=fl();return (S.ptype||'sessions')==='demos'?F.tracks.length+F.venues.length:flCount(F)}; /* FILTER ROW PLACEMENT FIX: on Demos only Topic and Venue apply, so only they count */
/* demos use the same list item as sessions: badges on top (Demo + topic), title, one grey time · place line, actions row with the round bookmark on the right */
function demoCard(d,when){const sv=S.saved.includes(d.id);
  return `<div class="sc sc-list" data-d="${d.days[0]}" data-t="${d.s}"><div class="scf"><button class="scm" data-act="info" data-id="${d.id}"><span class="chips">${bdg('Demo')}<span class="chip">${d.tr}</span></span><span class="scn">${d.t}</span><span class="scp"><span class="sctin">${when}</span> · ${V[d.v].s} · ${d.rm}</span></button><div class="scacts" data-act="info" data-id="${d.id}">${(()=>{const P=dvOf(d.id);return P?`<button class="btn sm s gon press" data-act="findtime" data-id="${d.id}">${calOk(16)}<span class="bl">Visit · ${dshort(P.day)} ${t(P.start)}</span></button>`:`<button class="btn sm press" data-act="findtime" data-id="${d.id}">${ic('clock',16,false,2.4)}Find a Time</button>`})()}<button class="btn sm s icb favb press" data-ak="cb:${d.id}" data-act="save" data-id="${d.id}" aria-pressed="${sv}" aria-label="${sv?'Remove from Favorites':'Add to Favorites'}">${ic('star',18,sv)}</button></div></div></div>`}
function demoList(){const L=demoMatch();
  if(!L.length)return `<p class="empty">${S.fo.demos?`No favorite demos on ${dname(S.day)}. Bookmark a demo to keep it here.`:`No demos match on ${dname(S.day)}.`}</p>`;
  return `<div class="grp pfull" style="margin-top:10px">${L.map(d=>demoCard(d,'Open '+tspan(d.s,d.e))).join('')}</div>`}
/* Demos run across several days, so no day sections: one list of every demo you can still drop by */
const demoDays=d=>{const D=d.days;return D.length>1&&D[D.length-1]-D[0]===D.length-1?dshort(D[0])+'–'+dshort(D[D.length-1]):D.map(dshort).join(', ')};
function demoAll(){const L=DEMOS.filter(d=>trOk(d.tr)&&vOk(d.v)&&(!S.fo.demos||S.saved.includes(d.id))&&(S.phase!=='onsite'||d.days.some(x=>x>=2))&&S.phase!=='after');
  if(!L.length)return `<p class="empty">${S.fo.demos?'No favorite demos yet. Bookmark a demo to keep it here.':'No demos match.'}</p>`;
  /* grouped by theme, in the program's topic order */
  return TRACKS.slice(1).filter(tr=>L.some(d=>d.tr===tr)).map(tr=>{const G=L.filter(d=>d.tr===tr);return sh(tr) /* no count on topic headers (owner 30 Nov) */+demoRows(G)}).join('')}
function demoRows(L){
  return `<div class="grp pfull">${L.map(d=>demoCard(d,demoDays(d)+' · '+tspan(d.s,d.e))).join('')}</div>`}
/* when a demo fits: free stretches in your agenda while it's open, per day, with the walk from where you'll be */
function demoFits(d){const out=[];d.days.forEach(day=>{if(S.phase==='after'||(S.phase==='onsite'&&day<2))return;const from=S.phase==='onsite'&&day===2?Math.max(d.s,S.clock):d.s;
  gaps(day,from).forEach(g=>{const a=Math.max(g.from,d.s),b=Math.min(g.to,d.e);if(b-a>=20)out.push({day,a,b,v:g.v})})});return out}
/* speaker portrait: stands in for a real photo (assume we have one); a soft tint per person with initials */
/* every location is tappable: opens that venue on the map */
const locLink=(v,txt)=>`<button class="locl press" data-act="venue" data-id="${v}" aria-label="Location: ${esc(txt)}. Show on the map">${ic('pin',16,false,2.4)}<span>${esc(txt)}</span>${chev()}</button>`;
const ph=(n,cls='')=>{let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))%360;return `<span class="pho ${cls}" style="--h:${h}" role="img" aria-label="Photo of ${esc(n)}"><span>${n.split(' ').map(w=>w[0]).join('')}</span></span>`};
/* Featured speakers per day: keynote speakers first, then who's on stage most that day */
/* when a speaker's slot is: done, on now, or still to come */
const slotState=x=>{const st=dayState(x.d);if(st==='past')return 'done';if(st==='next')return 'next';return x.e<=S.clock?'done':x.s<=S.clock?'now':'next'};
const slotChip=x=>{const k=slotState(x);return k==='done'?'<span class="chip spk-done">Spoke</span>':k==='now'?'<span class="chip c-g spk-now"><span class="nd"></span>On stage now</span>':''};
/* Speakers: one heading, Featured Speakers; days are small labels under it */
/* Featured speakers: all days in one horizontal row; each day's label scrolls along and sticks at the left margin
   until the next day's group pushes it off (a horizontally sticky header) */
/* SPEAKER DAY JUMP (owner 30 Nov): the days sit side by side under the title as quick-jump headers. The one you're looking at in
   the row is highlighted (it follows the horizontal scroll); tapping a day slides the row to that day's first speaker */
function speakersView(){const DD=[1,2,3].filter(d=>{const keep=S.day;S.day=d;const c=speakerDay();S.day=keep;return !!c});
  let h='<h2 class="sech"><span>Featured Speakers</span></h2>'+(DD.length>1?`<div class="spkdays" role="tablist" aria-label="Day">${DD.map(d=>{const st=dayState(d);return `<button class="spkday press${st==='past'?' past':''}" role="tab" data-act="spkjump" data-id="${d}" aria-selected="false">${st==='now'?'<span class="nd"></span>':''}${dshort(d)}</button>`}).join('')}</div>`:'')+'<div class="hs spkrow">';
  [1,2,3].forEach(d=>{const keep=S.day;S.day=d;const c=speakerDay();S.day=keep;if(!c)return;const st=dayState(d);
    h+=`<div class="spkgrp" data-d="${d}"><p class="spklab${st==='past'?' past':''}">${st==='now'?'<span class="nd"></span>':''}${dshort(d)}</p><div class="spkcards">${c}</div></div>`});
  return h+'</div>'+speakerList()}
function speakerDay(){const d=S.day,m={};BASE.map(b=>sess(b.id)).filter(x=>x.d===d&&!x.cancelled).forEach(x=>x.sp.forEach(([n,r])=>{const o=m[n]=m[n]||{n,r,k:0,c:0,first:x};o.c++;if(x.tr==='Keynote')o.k=1;if(x.s<o.first.s)o.first=x}));
  const L=Object.values(m).sort((a,b)=>b.k-a.k||b.c-a.c||a.first.s-b.first.s).slice(0,6);if(!L.length)return '';
  return `${L.map(p=>`<button class="spkc press${slotState(p.first)==='done'?' done':''}" data-act="info" data-id="spk:${esc(p.n)}">${ph(p.n,'big')}<span class="t">${esc(p.n)}</span><span class="m">${esc(p.r)}</span><span class="spks"><span class="sct">${t(p.first.s)}</span>${esc(p.first.t)}</span><span class="spkchips">${slotChip(p.first)}${p.k?'<span class="chip">Keynote</span>':''}</span></button>`).join('')}`}
const spkNext=n=>{const L=BASE.map(b=>sess(b.id)).filter(x=>!x.cancelled&&x.sp.some(p=>p[0]===n)).sort((a,b)=>a.d-b.d||a.s-b.s);const nx=L.find(x=>slotState(x)!=='done');return nx?(slotState(nx)==='now'?'<b style="color:var(--grnt)">On stage now</b>':`Next: ${dshort(nx.d)} · ${t(nx.s)}`):'All sessions done'};
function speakerList(){const L=spk();
  return `<h2 class="sech"><span>All Speakers</span></h2><div class="grp pfull">${L.map(p=>`<button class="rw" data-act="info" data-id="spk:${p.n}" style="--ins:96px">${ph(p.n,'row')}<span class="grow"><span class="t" style="display:block;font-size:16px">${p.n}</span><span class="m" style="display:block;margin:0">${p.r}</span><span class="m" style="display:block;margin:0;font-size:13px">${spkNext(p.n)}</span></span>${chev()}</button>`).join('')}</div>`}
/* sponsor logo: stands in for the real logo image; logos sit on a white tile with soft corners, never a circle */
const lgo=(n,cls='')=>{let h=0;for(const ch of n)h=(h*31+ch.charCodeAt(0))%360;const w=n.split(' ');return `<span class="lgo ${cls}" style="--h:${h}" role="img" aria-label="${esc(n)} logo"><b>${esc(w[0])}</b>${w[1]?`<i>${esc(w.slice(1).join(' '))}</i>`:''}</span>`};
function sponsorList(){const L=SPON;
  if(!L.length)return `<p class="empty">No favorite sponsors yet.</p>`;
  return ['Gold','Silver','Startup'].map(tier=>{const T=L.filter(x=>x.tier===tier);return T.length?`${sh(tier)}<div class="grp pfull">${T.map(x=>`<button class="rw" data-act="info" data-id="${x.id}" style="--ins:100px">${lgo(x.n,'row')}<span class="grow"><span class="t" style="display:block;font-size:16px">${x.n}</span><span class="m" style="display:block;margin:0">${x.booth} · ${V[x.v].s}</span></span>${chev()}</button>`).join('')}</div>`:''}).join('')}
function shInfo(id){
  if(id.startsWith('spk:')){const n=id.slice(4),p=spk().find(x=>x.n===n);const L=BASE.filter(s=>s.sp.some(x=>x[0]===n)).map(b=>sess(b.id));
    return ['Speaker',`<div class="hubhd">${ph(n,'hero')}<div><p class="t">${n}</p><p class="m" style="margin:0">${p?p.r:''}</p></div></div><p class="gh">Sessions</p><div class="stack" style="gap:8px">${L.map(s=>sessCard(s,{day:true})).join('')}</div>`]}
  const d=DEMOS.find(x=>x.id===id);if(d)return ['Demo',`<div class="chips">${bdg('Demo')}<span class="chip">${d.tr}</span></div><h2>${d.t}</h2><p class="when">Open ${tspan(d.s,d.e)} · ${d.days.map(dshort).join(', ')}</p>${locLink(d.v,V[d.v].n+' · '+d.rm)}<div class="acts" style="margin-top:14px"><button class="press btn s icb favb" data-ak="fav" data-act="save" data-id="${d.id}" aria-pressed="${S.saved.includes(d.id)}" aria-label="${S.saved.includes(d.id)?'Remove from Favorites':'Add to Favorites'}">${ic('star',22,S.saved.includes(d.id))}</button></div><p class="plain ptext pdesc">${d.x}</p><p class="foot">No booking. Drop in whenever you have a gap.</p>`];
  const x=SPON.find(y=>y.id===id);if(x)return ['Sponsor',`${lgo(x.n,'hero')}<div class="chips"><span class="chip">${x.tier} sponsor</span><span class="chip">${x.tr}</span></div><h2>${x.n}</h2>${locLink(x.v,V[x.v].n+' · '+x.booth)}<p class="plain ptext pdesc">${x.x}</p><div class="row" style="margin-top:14px"><button class="btn press" style="flex:1" data-act="fu" data-id="${x.id}">${S.fu[x.id]?'Follow-Up Requested':'Request Follow-Up'}</button></div>`];
  return null}
const PF=[['all','All',''],['rec','For You','spark'],['going','Attending','check']];
const recSet=()=>{const tr=new Set(Object.keys(S.plan).map(id=>sess(id).tr).concat(S.saved.map(id=>(sess(id)||{}).tr)).filter(x=>x&&x!=='Keynote'));return new Set(BASE.map(b=>sess(b.id)).filter(s=>!S.plan[s.id]&&!s.cancelled&&tr.has(s.tr)).map(s=>s.id))};
const pfOk=(k,s,R)=>k==='fav'?S.saved.includes(s.id):k==='going'?!!S.plan[s.id]:k==='rec'?R.has(s.id):true;
function pfCount(k){const R=recSet();return BASE.filter(b=>b.d===S.day&&pfOk(k,sess(b.id),R)).length}
/* ---------- Program filters: one entry point (top bar), a full filter sheet, a summary line of what's active ---------- */
const FL0=()=>({show:'all',types:[],tracks:[],venues:[],seating:'any',avail:false,tod:[],len:'any',fits:false});
function fl(){if(S.fl&&S.fl.seating&&S.fl.seating!=='any')S.fl.seating='any';
  /* 'Show' (All / For You / Attending / Not Yet) is no longer a filter: Attending lives in the Planner, saved ones in Favorites, For You on My Event */
  if(S.fl&&S.fl.show&&S.fl.show!=='all')S.fl.show='all'; /* Seating is no longer a filter: whether a seat is reserved or walk-in shows on the session, and 'Seats available' covers what matters */
  if(S.fl&&!Array.isArray(S.fl.types))S.fl.types=[];if(S.fl&&S.fl.len&&S.fl.len!=='any'&&S.fl.len!=='short')S.fl.len='any'; /* SESSION TYPE FILTER: older saved filter sets have no types */
  if(!S.fl){S.fl=FL0();if(S.track&&S.track!=='All')S.fl.tracks=[S.track];if(S.pf==='rec'||S.pf==='going')S.fl.show=S.pf}return S.fl}
const TOD=[['m','Morning','before 12'],['a','Afternoon','12–17'],['e','Evening','after 17']];
/* Time of Day is a range on a scrubber (F.tr = [from,to] in minutes, null = any time), snapping to half hours across the program's hours */
/* the range runs over the hours of the event's longest day only (first start to last end that day), so no invented times */
const TRB=()=>{let best=null;[...new Set(BASE.map(b=>b.d))].forEach(d=>{const L=BASE.filter(b=>b.d===d),a=Math.min(...L.map(b=>b.s)),e=Math.max(...L.map(b=>b.e));if(!best||e-a>best[1]-best[0])best=[a,e]});
  return [Math.floor(best[0]/30)*30,Math.ceil(best[1]/30)*30]};
const TRMIN=60; /* the shortest range is an hour, so the two grabbers never meet */
const trOn=F=>!!(F.tr&&(F.tr[0]>TRB()[0]||F.tr[1]<TRB()[1]));
const trLab=F=>trOn(F)?tspan(F.tr[0],F.tr[1]):'Any time';
const todOf=s=>s.s<720?'m':s.s<1020?'a':'e';
function flPass(s,F,R,ignore){F=F||fl();
  if(ignore!=='show'){if(F.show==='rec'&&!R.has(s.id))return false;if(F.show==='going'&&!S.plan[s.id])return false;if(F.show==='notgoing'&&S.plan[s.id])return false}
  if(F.rec&&ignore!=='rec'&&!(R||recSet()).has(s.id))return false; /* FOR YOU: Recommended */
  if(F.types&&F.types.length&&!F.types.includes(sType(s)))return false; /* SESSION TYPE FILTER */
  if(F.tracks.length&&!F.tracks.includes(s.tr))return false;
  if(F.venues.length&&!F.venues.includes(s.v))return false;
  if(F.seating==='reserved'&&!s.cap)return false;if(F.seating==='walkin'&&s.cap)return false;
  if(F.avail&&(s.cancelled||(s.cap&&s.left<=0)))return false;
  if(F.tod.length&&!F.tod.includes(todOf(s)))return false;
  if(trOn(F)&&(s.s<F.tr[0]||s.s>=F.tr[1]))return false; /* starts within the chosen range */
  const L=s.e-s.s;if(F.len==='short'&&L>30)return false;if(F.len==='mid'&&(L<=30||L>50))return false;if(F.len==='long'&&L<=50)return false;
  if(F.fits&&!S.plan[s.id]){S.plan[s.id]='planned';const c=conflicts(s.d).some(c=>c.a.id===s.id||c.b.id===s.id);delete S.plan[s.id];if(c)return false}
  return true}
function flCount(F){F=F||fl();F=F||fl();let n=0;if(F.show&&F.show!=='all')n++;return n+(F.types?F.types.length:0)+F.tracks.length+F.venues.length+(F.seating!=='any')+(F.avail?1:0)+F.tod.length+(trOn(F)?1:0)+(F.len!=='any')+(F.fits?1:0)+(F.rec?1:0)}
function flResults(F){const R=recSet();return BASE.map(b=>sess(b.id)).filter(s=>(S.xall||s.d===S.day)&&(!S.fo.sessions||S.saved.includes(s.id))&&flPass(s,F,R))}
function flSummary(){const F=fl(),n=flN();if(!n)return '';
  if(S.ptype==='demos'){const p=F.tracks.concat(F.venues.map(v=>V[v].s));return `<div class="flsum"><button class="flsum-b press" data-act="filters">${ic('filter',16,false,2.4)}<span>${p.join(' · ')}</span></button><button class="lnk" data-act="flclear">Clear</button></div>`}
  const parts=[];if(F.show!=='all')parts.push({rec:'For You',going:'Attending',notgoing:'Not attending yet'}[F.show]);F.tracks.forEach(x=>parts.push(x));F.venues.forEach(v=>parts.push(V[v].s));
  if(F.seating!=='any')parts.push(F.seating==='reserved'?'Reserved seating':'Walk-in');if(F.avail)parts.push('Seats left');F.tod.forEach(k=>parts.push(TOD.find(x=>x[0]===k)[1]));if(trOn(F))parts.push(trLab(F));
  if(F.len!=='any')parts.push({short:'Short · up to 30 min',mid:'Medium · 30–50 min',long:'Long · over 50 min'}[F.len]);if(F.fits)parts.push('Fits my plan');
  return `<div class="flsum"><button class="flsum-b press" data-act="filters">${ic('filter',16,false,2.4)}<span>${parts.join(' · ')}</span></button><button class="lnk" data-act="flclear">Clear</button></div>`}
function shFilters(){const F=fl(),R=recSet(),dm=S.ptype==='demos',cnt=dm?demoMatch().length:flResults(F).length;
  const seg=(key,opts)=>`<div class="segc" style="margin-top:0">${opts.map(([v,l])=>`<button data-act="flset" data-k="${key}" data-id="${v}" aria-pressed="${F[key]===v}">${l}</button>`).join('')}</div>`;
  /* wide pill-shaped options (Venue): the same selectable feel as the topic tags, with room for a second line and a count */
  const pills=(key,opts)=>`<div class="flpills">${(a=>`<button class="flpill press flall" data-act="flall" data-k="${key}" role="checkbox" aria-checked="${a}"><span class="ckc">${a?ic('check',15,false,3):''}</span><span class="grow"><span class="t">All venues</span></span></button>`)(!F[key].length)}${opts.map(([v,l,sub])=>{const on=F[key].includes(v),n=dm?null:flResults(Object.assign({},F,{[key]:[v]})).length;return `<button class="flpill press" data-act="fltog" data-k="${key}" data-id="${v}" role="checkbox" aria-checked="${on}"${n===0&&!on?' disabled':''}><span class="ckc">${on?ic('check',15,false,3):''}</span><span class="grow"><span class="t">${l}</span>${sub?`<span class="m">${sub}</span>`:''}</span>${n!=null?`<span class="flc">${n}</span>`:''}</button>`}).join('')}</div>`;
  const multi=(key,opts)=>`<div class="grp">${opts.map(([v,l,sub])=>{const on=F[key].includes(v),n=dm?null:flResults(Object.assign({},F,{[key]:[v]})).length;return `<button class="rw" data-act="fltog" data-k="${key}" data-id="${v}" role="checkbox" aria-checked="${on}"${n===0&&!on?' disabled':''}><span class="grow">${l}${sub?`<span class="m" style="display:block;margin:0">${sub}</span>`:''}</span>${n!=null?`<span class="flc">${n}</span>`:''}<span class="ck">${on?ic('check',18,false,2.8):''}</span></button>`}).join('')}</div>`;
  /* a cluster of tags for short, many-option lists (Topic): wraps, so it takes a few lines instead of one row per option */
  const fc=(key,v)=>dm?null:flResults(Object.assign({},F,{[key]:[v]})).length; /* FILTERS v2: how many sessions this option alone would show, with the rest of your filters */
  /* ALL OPTION (owner 30 Nov): every section with separate choices starts with "All" (Any for duration). It is on while nothing
     specific is chosen, so the default is visible, like the full time range; picking something turns it off, tapping it clears the section */
  const allChip=key=>''; /* removed (owner 30 Nov): an "All" chip made the multi-select sections harder to read; nothing chosen = all */
  const allChipOld=key=>(a=>`<button class="fltag press flall" data-act="flall" data-k="${key}" role="checkbox" aria-checked="${a}">${a?ic('check',14,false,3):''}All</button>`)(!F[key].length);
  const tags=(key,opts)=>`<div class="fltags">${allChip(key)}${opts.map(([v,l])=>{const on=F[key].includes(v),n=fc(key,v);return `<button class="fltag press" data-act="fltog" data-k="${key}" data-id="${v}" role="checkbox" aria-checked="${on}"${n===0&&!on?' disabled':''}>${on?ic('check',14,false,3):''}${l}${n!=null?`<span class="flc">${n}</span>`:''}</button>`}).join('')}</div>`;
  const sw=(key,l,sub)=>`<label class="rw"><span class="grow">${l}${sub?`<span class="m" style="display:block;margin:0">${sub}</span>`:''}</span>${dm?'':`<span class="flc">${flResults(Object.assign({},F,{[key]:true})).length}</span>`}<input type="checkbox" role="switch" class="sw" data-act="flbool" data-k="${key}" ${F[key]?'checked':''}></label>`;
  const venues=Object.keys(V).map(k=>[k,V[k].n,{N:'',S:'5 min from North',P:'Waterfront, up to 15 min walk',M:'Hotel ballrooms'}[k]]);
  /* one shared filter set for Sessions and Demos: changing or clearing it on either chip applies to both */
  const so=dm?' <span class="m" style="display:inline;margin:0;font-weight:500">· sessions only</span>':'';
  return [dm?'Demo Filters':'Session Filters',`${dm?'<p class="foot" style="margin:4px 4px 0">These filters are shared with Sessions. Demos use Topic and Venue.</p>':''}
  <p class="gh trgh"><span>Time of Day${so}</span>${true?`<b class="trval">${(()=>{const [A,B]=TRB(),r=trOn(F)?F.tr:[A,B];return `<span class="trvr" data-i="0" data-v="${r[0]}"><i>${t(r[0]).replace(':00','')}</i></span> – <span class="trvr" data-i="1" data-v="${r[1]}"><i>${t(r[1]).replace(':00','')}</i></span>`})()}</b>`:''}</p>
  <div class="trwrap open">${true?(()=>{ /* NO ALL DAY / CUSTOM (owner 30 Nov): the time scrubber always shows; the full range is "any time" */const [A,B]=TRB(),r=trOn(F)?F.tr:[A,B],pc=v=>((v-A)/(B-A)*100).toFixed(3)+'%';
    const cells=[];for(let x=A;x<=B;x+=30)cells.push(`<i class="trc${x>=r[0]&&x<=r[1]?' on':''}${[540,720,900,1080,1260].includes(x)?' trm':''}" data-x="${x}" style="left:${pc(x)}"></i>`);
    const labs=[540,720,900,1080,1260].filter(x=>x>=A&&x<=B).map(x=>{const f=(x-A)/(B-A);return `<span class="${f<.04?'trla':f>.96?'trra':''}" style="left:${pc(x)}">${t(x).replace(':00','')}</span>`});
    return `<div class="trw" data-a="${A}" data-b="${B}">
    <div class="trs" style="--l:${pc(r[0])};--r:${pc(r[1])}"><div class="trcs">${cells.join('')}</div><button class="trk${(r[0]-A)/(B-A)<.12?' edl':''}${(r[0]-A)/(B-A)>.88?' edr':''}" data-i="0" role="slider" aria-label="From" aria-valuemin="${A}" aria-valuemax="${B}" aria-valuenow="${r[0]}" aria-valuetext="${t(r[0])}" data-t="${t(r[0])}"></button><button class="trk${(r[1]-A)/(B-A)<.12?' edl':''}${(r[1]-A)/(B-A)>.88?' edr':''}" data-i="1" role="slider" aria-label="To" aria-valuemin="${A}" aria-valuemax="${B}" aria-valuenow="${r[1]}" aria-valuetext="${t(r[1])}" data-t="${t(r[1])}"></button></div>
    <div class="trx">${labs.join('')}</div></div>`})():''}</div>
  <p class="gh">For You${so}</p><div class="fltags flav">${[['rec','Recommended'],['fits','Fits my plan'],['avail','Seats left']].map(([k,l])=>`<button class="fltag press" data-act="flbool" data-k="${k}" role="checkbox" aria-checked="${!!F[k]}">${F[k]?ic('check',14,false,3):''}${l}</button>`).join('')}${dm?'':(on=>`<button class="fltag press" data-act="flshort" role="checkbox" aria-checked="${on}">${on?ic('check',14,false,3):''}Short (up to 30 min)</button>`)(F.len==='short')}</div>

  ${dm?'':`<p class="gh">Session Type</p>${tags('types',STYPES_ORDER.filter(x=>BASE.some(b=>sType(b)===x)).map(x=>[x,x]))}`}
  <p class="gh">Topic</p>${tags('tracks',TRACKS.slice(1).map(x=>[x,x]))}
  <p class="gh">Venue</p>${tags('venues',venues.map(([k,l])=>[k,l]))}
  <div class="flfoot flf"><button class="btn press flgo" data-act="close"${cnt?` aria-label="Show ${cnt} ${dm?'Demo':'Session'}${cnt===1?'':'s'}"`:' disabled'}>${cnt?`<span class="flgl">Show ${flCount(F)?'':'All '}${dm?'Demo':'Session'}${cnt===1?'':'s'}</span><span class="flgn" data-n="${cnt}" aria-hidden="true">${cnt}</span>`:`No ${dm?'Demos':'Sessions'} Match`}</button></div>`,`<button class="flreset press" data-act="flclear"${flCount(F)?'':' disabled'}>Reset</button>`]}
function plist(){
  const pf=S.fo.sessions?'fav':(S.pf||'all'),R=recSet();
  const L=BASE.map(b=>sess(b.id)).filter(s=>s.d===S.day&&(pf!=='fav'||S.saved.includes(s.id))&&flPass(s,null,R)) /* FAVORITES + FILTERS: favorites are one more filter on the same list; your other filters keep applying (owner decision 30 Nov) */.sort((a,b)=>a.s-b.s);
  if(!L.length)return dayNav('prev')+`<p class="empty">${flCount()?`No sessions match your filters on ${dname(S.day)}.<br><button class="lnk" data-act="flclear">Clear filters</button>`:pf==='fav'?`No favorites on ${dname(S.day)}. Swipe a session left to favorite it.`:pf==='going'?`You’re not attending anything on ${dname(S.day)} yet.`:pf==='rec'?`No more picks for ${dname(S.day)}.`:`Nothing in this track on ${dname(S.day)}.`}</p>`+dayNav('next');
  const G=[];L.forEach(s=>{const k=t(s.s);const g=G[G.length-1];g&&g.k===k?g.a.push(s):G.push({k,a:[s]})});
  return dayNav('prev')+G.map(g=>`<p class="gh" data-d="${S.day}" data-t="${g.a[0].s}">${g.k}</p><div class="grp pfull">${g.a.map(s=>sessCard(s,{v:'list',acts:true})).join('')}</div>`).join('')+dayNav('next');
}
/* quiet day hand-off at the top and bottom of the program, in the style of the "all caught up" end note */
function dayNav(dir){const d=S.day+(dir==='next'?1:-1),has=d>=1&&d<=3,st=has?dayState(d):'';
  const label=dir==='next'?(has?`End of ${dname(S.day)}`:'End of the program'):(has?`Start of ${dname(S.day)}`:'Start of the program');
  /* no day-jump buttons inside lists: the day picker (and its pill in the nav) is the one way to change day */
  if(dir==='prev')return '';
  /* in the All days list every day closes with the same end marker before the next day's title */
  return `<div class="daynav ${dir}" role="separator" aria-label="${label}"><span class="dnl"></span></div>`}
/* Search: a glass button beside the tab bar, available on every screen; opens a full page with the field at the bottom */
let spOpen=false;
function spResults(){
  const q=S.q.trim().toLowerCase();
  if(!q){
    return `<p class="gh">Browse by Topic</p><div class="row" style="padding:0 4px">${TRACKS.slice(1).map(x=>`<button class="cap press" data-act="sq" data-id="${x}">${x}</button>`).join('')}</div>
    <p class="gh">Speakers</p><div class="grp">${spk().slice(0,6).map(spRow).join('')}</div>
    <p class="gh">Venues</p><div class="grp">${Object.keys(V).map(k=>`<button class="rw" data-act="sq" data-id="${V[k].n}"><span class="grow">${V[k].n}</span>${chev()}</button>`).join('')}</div>`;
  }
  const L=BASE.map(b=>sess(b.id)).filter(s=>(s.t+' '+s.tr+' '+s.rm+' '+V[s.v].n+' '+s.sp.map(p=>p[0]+' '+p[1]).join(' ')).toLowerCase().includes(q)).sort((a,b)=>a.d-b.d||a.s-b.s);
  const P=spk().filter(p=>(p.n+' '+p.r).toLowerCase().includes(q));
  if(!L.length&&!P.length)return `<p class="empty">No results for “${esc(S.q)}”.<br>Try a topic, speaker or venue.</p>`;
  let h='';
  if(P.length)h+=`<p class="gh">Speakers</p><div class="grp">${P.slice(0,4).map(spRow).join('')}</div>`;
  [1,2,3].forEach(d=>{const a=L.filter(s=>s.d===d);if(a.length)h+=`<p class="gh">${dname(d)}</p><div class="grp">${a.map(s=>sessCard(s,{v:'list',day:true})).join('')}</div>`});
  return h;
}
function spk(){const m={};BASE.forEach(s=>s.sp.forEach(([n,r])=>{(m[n]=m[n]||{n,r,c:0}).c++}));return Object.values(m).sort((a,b)=>b.c-a.c)}
const spRow=p=>`<button class="rw" data-act="sq" data-id="${p.n}" style="--ins:84px">${ph(p.n,'mid')}<span class="grow"><span class="t" style="display:block;font-size:16px">${p.n}</span><span class="m" style="display:block">${p.r} · ${p.c} session${p.c>1?'s':''}</span></span>${chev()}</button>`;
