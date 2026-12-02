/* ---------- pieces ---------- */
/* the format of every session, always shown as the first badge. Sample data per session; anything unlisted is a regular Session. */
const STYPE={s101:'Main keynote',s303:'Main keynote',s201:'Keynote',s103:'Workshop',s206:'Workshop',s301:'Workshop',s104:'Clinic',s203:'Roundtable',s302:'Roundtable',
  s208:'Theater',s305:'Theater',s210:'Customer story',s212:'Panel',s214:'1:1 meeting',s108:'Social',s213:'Social'};
const sType=s=>STYPE[s.id]||'Session';
/* SESSION TYPE FILTER (owner request 30 Nov): the session types from the Figma badge board, in this order; the filter page lists
   the ones that occur in the programme. Meetings, staff shifts, demos and personal time are not in the session list, so not here */
const STYPES_ORDER=['Main keynote','Keynote','Session','Workshop','Theater','Clinic','Roundtable','Panel','Customer story','Social'];
/* which Figma colour group a type belongs to; anything not listed is a Session type (navy) */
const TYGRP={'1:1 meeting':'meeting','Meeting':'meeting','Braindate':'meeting','Ask the experts':'meeting','Consultation':'meeting','Partner 1:1':'meeting','Sponsor meeting':'meeting','Exec meeting':'meeting',
  'Staff shift':'staff','Staffing':'staff','Demo':'exhibitor','Sponsor':'exhibitor','Experience':'exhibitor','Personal':'personal','Executive Summit':'exec'};
const bdg=l=>`<span class="chip tchip-ty bdg-${TYGRP[l]||'session'} ty-${l.toLowerCase().replace(/[^a-z0-9]+/g,'')}">${l}</span>`;
const fmtChip=s=>bdg(sType(s));
const trackChip=s=>s.tr&&s.tr!=='Keynote'?`<span class="chip">${s.tr}</span>`:'';
function stChips(s,st,fit,noFull){
  st=st===undefined?S.plan[s.id]:st;const c=[];
  if(s.cancelled)c.push(`<span class="chip c-r">Cancelled</span>`);
  if(s.moved)c.push(`<span class="chip c-b">Moved</span>`);
  if(S.phase==='after'&&st&&st!=='waitlist'&&!s.cancelled){c.push(`<span class="chip c-g">${ic('check',13,false,3)}Attended</span>`);return c.join('')}
  /* seat held is shown on My Event only (the Now / Next card), not on list cards */
  if(st==='reserved'){}
  else if(st==='pending')c.push(`<span class="chip c-p">${ic('clock',13,false,2.6)}Waiting to confirm</span>`);
  else if(st==='waitlist'){} /* no Waitlist label here (owner 1 Dec): the On Waitlist button already says it */
  else if(st==='offered')c.push(`<span class="chip c-o">${ic('clock',13,false,2.6)}Seat offered · decide ${offBy(s.id)}</span>`);
  /* attending a walk-in needs no confirmation label: being in your agenda says it (cards show the agenda mark) */
  else if(st==='planned'&&s.cap)c.push(`<span class="chip c-o">No seat yet</span>`);
  else if(s.cap&&!s.cancelled)c.push(s.left>0?`<span class="chip">${ic('seat',13,false,2.4)}${s.left<=5?'Only '+s.left:s.left} seats left</span>`:noFull?'':`<span class="chip c-r">Full · waitlist</span>`);
  /* walk-in sessions get no label: only reserved seating shows its seats left */
  /* only items that don't fit your agenda get a label; fitting is the quiet default */
  /* clash / too-far labels only on the session page, never on list cards */
  if(fit&&!st&&!s.cancelled&&S.phase!=='after'){const f=fitInfo(s);if(f)c.push(`<span class="chip c-o">${ic(f==='walk'?'walk':'alert',13,false,2.4)}${f==='walk'?'Too far to reach':'Clashes with your agenda'}</span>`)}
  return c.join('');
}
/* does a session you haven't added fit around your agenda? null = fits, 'overlap' or 'walk' = doesn't. Cached per render. */
let fitMemo={},fitKey='';
function fitInfo(s){const k=JSON.stringify(S.plan)+S.blocks.length+S.clock;if(k!==fitKey){fitMemo={};fitKey=k}
  if(s.id in fitMemo)return fitMemo[s.id];if(S.phase==='onsite'&&s.d===2&&s.e<=S.clock)return fitMemo[s.id]=null;
  S.plan[s.id]='planned';const cs=conflicts(s.d).filter(c=>c.a.id===s.id||c.b.id===s.id);delete S.plan[s.id];
  return fitMemo[s.id]=cs.some(c=>c.type==='o')?'overlap':cs.length?'walk':null}
/* The one session card. Same strings everywhere; only the variant changes the frame. */
/* swipe actions on a session: right = going (or not going), left = favorite */
function ssActs(s){const st=S.plan[s.id],sv=S.saved.includes(s.id);
  const go=st?(st==='waitlist'?'Leave Waitlist':'Not Attending'):(s.cap?(s.left>0?'Hold Seat':'Waitlist'):'Attend');
  return `<span class="ssa l${st?' off':''}" aria-hidden="true">${ic(st?'x':'calplus',22,false,2.4)}<span>${go}</span></span><span class="ssa r" aria-hidden="true">${ic('star',22,!sv)}<span>${sv?'Unfavorite':'Favorite'}</span></span>`}
/* the detail page's actions, on one line at the foot of a Program card: attend (or its state) and the bookmark */
function cardActs(s){const id=s.id,st=S.plan[id],sv=S.saved.includes(id);if(s.cancelled)return '';
  let a;
  if(!st)a=`<button class="btn sm press" data-ak="cm:${id}" data-act="going" data-id="${id}">${s.cap&&s.left<=0?ic('hourglass',16,false,2.2)+'<span class="bl">Join Waitlist</span>':ic('calplus',16,false,2.2)+'<span class="bl">Attend</span>'}</button>`;
  else if(st==='pending')a=`<button class="btn sm s gon press" data-ak="cm:${id}" data-act="cancelreq" data-id="${id}">${ic('clock',15,false,2.4)}<span class="bl">Requested</span></button>`;
  else if(st==='offered')a=`<button class="btn sm press" data-ak="cm:${id}" data-act="offtake" data-id="${id}">${calOk(16)}<span class="bl">Take the Seat</span></button>`;
  else if(st==='waitlist')a=`<button class="btn sm s wlb press" data-ak="cm:${id}" data-act="remove" data-id="${id}" aria-pressed="true">${wlIc(16)}<span class="bl">On Waitlist</span></button>`;
  else a=`<button class="btn sm s gon press" data-ak="cm:${id}" data-act="remove" data-id="${id}" aria-pressed="true">${calOk(16)}<span class="bl">Attending</span></button>`;
  const inAg=!!st&&st!=='waitlist';
  const b=inAg?'':`<button class="btn sm s icb favb press" data-ak="cb:${id}" data-act="save" data-id="${id}" aria-pressed="${sv}" aria-label="${sv?'Remove from Favorites':'Add to Favorites'}">${ic('star',18,sv)}</button>`;
  /* doesn't fit your agenda: a small warning icon right after the main button; tapping it explains why */
  const f=!st&&S.phase!=='after'?fitInfo(s):null;
  const w=f?`<button class="fitw press${f==='walk'?' walk':''}" data-act="fittip" data-id="${id}" aria-label="${f==='walk'?'Too far to reach':'Clashes with your agenda'}, more info">${ic(f==='walk'?'walk':'alert',17,false,2.4)}</button>`:'';
  return `<div class="scacts" data-act="open" data-id="${id}">${a}${w}${b}</div>`}
function sessCard(s,o={}){
  const v=o.v||'card',sv=S.saved.includes(s.id);
  return `<div class="sc sc-${v}${s.cancelled?' cx':''}" data-lp="${s.id}"${s.cancelled?'':` data-ss="${s.id}"`}>${s.cancelled?'':ssActs(s)}<div class="scf"><button class="scm" data-act="open" data-id="${s.id}">${o.acts?`<span class="chips">${fmtChip(s)+trackChip(s)+stChips(s,undefined,false,true)}</span>`:''}${o.acts?'':`<span class="sct">${o.day?dshort(s.d)+' · ':''}${tspan(s.s,s.e)}</span>`}<span class="scn">${s.t}</span><span class="scp">${o.acts?`<b class="sctin">${o.day?dshort(s.d)+' · ':''}${tspan(s.s,s.e)}</b> · `:''}${V[s.v].s} · ${s.rm}</span>${o.acts?'':`<span class="chips">${fmtChip(s)}${trackChip(s)}${stChips(s)}</span>`}</button>${o.acts?cardActs(s):o.plan?'':S.plan[s.id]&&S.plan[s.id]!=='waitlist'&&!s.cancelled?`<span class="bm bmag" role="img" aria-label="In your agenda">${calOk(22)}</span>`:`<button class="bm press" data-ak="bm:${s.id}" data-act="save" data-id="${s.id}" aria-pressed="${sv}" aria-label="${sv?'Remove from Favorites':'Add to Favorites'}">${ic('star',22,sv)}</button>`}</div></div>`;
}
function blockCard(b,o={}){
  const v=o.v||'card';
  return `<div class="sc sc-${v} blk"><button class="scm" data-act="openb" data-id="${b.id}"><span class="sct">${o.day?dshort(b.day)+' · ':''}${tspan(b.start,b.end)}</span><span class="scn">${esc(b.title)}</span><span class="scp">${V[b.venue].s} · ${esc(b.note||'Personal time')}</span><span class="chips"><span class="chip">Blocked time</span></span></button></div>`;
}
const itemC=(x,o)=>x.k==='s'?sessCard(x.s,Object.assign({plan:true},o||{})):blockCard(x.b,o);
function cfCard(c,withBtn=true){
  if(c.type==='o')return `<div class="al${withBtn?'':' note'}">${tile('r','alert')}<div class="grow"><div class="t">Overlap ${tspan(c.b.start,Math.min(c.a.end,c.b.end))}</div><p>${esc(c.a.title)} and ${esc(c.b.title)} run at the same time.</p>${withBtn?`<div class="row"><button class="btn sm press" data-act="resolve" data-id="${c.key}">Choose</button></div>`:''}</div></div>`;
  return `<div class="al${withBtn?'':' note'}">${tile('o','walk')}<div class="grow"><div class="t">${c.need} min walk, ${c.gap} min between</div><p>${esc(c.a.title)} ends ${t(c.a.end)} in ${V[c.a.venue].s}. ${esc(c.b.title)} starts ${t(c.b.start)} in ${V[c.b.venue].s}.${rainy()&&(c.a.venue==='P'||c.b.venue==='P')?' Includes 3 min for rain.':''}</p>${withBtn?`<div class="row"><button class="btn sm press" data-act="resolve" data-id="${c.key}">Fix</button></div>`:''}</div></div>`;
}
function altBtn(s,label,cls){return `<button class="btn ${cls||'sm'} press" data-act="alts" data-d="${s.d}" data-from="${s.s-15}" data-to="${s.e+15}" data-v="${(prevOf(s.d,s.s,s.id)||{}).venue||s.v}" data-rep="${s.id}">${label}</button>`}
/* notifications: one feed for schedule updates, seat results and plan clashes */
function notifs(){
  const out=[];
  S.changes.slice().sort((x,y)=>y.at-x.at).forEach(c=>{
    const s=sess(c.sid);let text='',acts='',ic_='bell',tn='b',src='Schedule update';
    if(c.kind==='moved'){ic_='pin';tn='g';text=`<b>${s.t}</b> has moved to ${V[s.v].n}, ${s.rm}, and now starts at ${t(s.s)}.`;acts=`<button class="btn sm press" data-act="open" data-id="${c.sid}">View Session</button>`}
    if(c.kind==='cancelled'){ic_='x';tn='k';text=`<b>${s.t}</b> won’t go ahead today. Your ${t(s.s)} slot is free if you’d like something nearby.`;acts=S.plan[c.sid]?altBtn(s,'Find Something')+`<button class="btn sm s press" data-act="dropch" data-id="${c.cid}">Remove from Plan</button>`:''}
    if(c.kind==='fail'){ic_='seat';tn='p';src='Seats';text=`The last seat for <b>${s.t}</b> went while you were offline. You’re still planned in, without a seat.`;acts=S.plan[c.sid]==='planned'?`<button class="btn sm press" data-act="chwl" data-id="${c.cid}">Join Waitlist</button>`:''}
    out.push({id:c.cid,at:c.at,src,ic:ic_,tn,text,acts:c.done?'':acts});
  });
  if(S.phase==='after')attended().filter(s=>SUMS[s.id]).slice(0,2).forEach(s=>out.push({id:'rec:'+s.id,at:null,src:'Recordings',ic:'play',tn:'b',text:`The recording and summary for <b>${s.t}</b> are ready.`,acts:`<button class="btn sm press" data-act="sum" data-id="${s.id}">Read Summary</button>`}));
  /* only what matters right now reaches Home: clashes become notifications when they're within the next 2 hours on site.
     Anything later (other days, later today, before the event) stays in context: Planner and the session page. */
  const NOW_WINDOW=120;
  const days=S.phase==='onsite'?[2]:[];
  days.forEach(d=>open(d).filter(c=>c.b.end>S.clock&&Math.min(c.a.start,c.b.start)-S.clock<=NOW_WINDOW).forEach(c=>{
    const day=S.phase==='onsite'?'':` on ${dshort(d)}`;
    if(c.type==='t')out.push({id:'cf:'+c.key,at:null,src:'Your plan'+day,ic:'walk',tn:'o',text:`It’s a ${c.need}-min walk from <b>${esc(c.a.title)}</b> to <b>${esc(c.b.title)}</b> at ${V[c.b.venue].s}${rainy()&&(c.a.venue==='P'||c.b.venue==='P')?' (a little longer in the rain)':''}, and you’ll have ${c.gap} min.`,acts:`<button class="btn sm press" data-act="resolve" data-id="${c.key}">See Options</button>`});
    else out.push({id:'cf:'+c.key,at:null,src:'Your plan'+day,ic:'cal',tn:'b',text:`<b>${esc(c.a.title)}</b> and <b>${esc(c.b.title)}</b> both happen around ${t(c.b.start)}. Want to pick one?`,acts:`<button class="btn sm press" data-act="resolve" data-id="${c.key}">Choose</button>`});
  }));
  /* the alerts opt-in lives in the stack like any other notification, not as a card in the feed */
  if(S.perm==='unasked')out.push({id:'perm',at:null,src:'Harbor Summit',ic:'bell',tn:'r',text:`<b>Get alerts when your plan changes.</b> We’ll tell you if a session moves, is cancelled, or a seat opens up. Nothing else.`,acts:`<button class="btn sm press" data-act="permask">Turn On</button><button class="btn sm s press" data-act="permlater">Not Now</button>`});
  return out.filter(n=>S.nst[n.id]!=='gone');
}
const unread=()=>notifs().filter(n=>!S.nst[n.id]);
function nCard(n,inList){
  const rd=!!S.nst[n.id];
  /* on Home every swipe just reads it; removing only happens on the full notifications page */
  if(!inList)return `<div class="nwrap" data-sw="${n.id}" data-rd="0" data-stack="1">
  <button class="nact l" tabindex="-1">${ic('mark',22,false,2.2)}<span>Read</span></button>
  <button class="nact r rd" tabindex="-1">${ic('mark',22,false,2.2)}<span>Read</span></button>
  <div class="ncard" data-act="nall">
  <div class="nhead"><span class="nic ${n.tn}">${ic(n.ic,16,false,2.3)}</span><span class="grow">${n.src}</span><span>${n.at==null?'':(S.phase==='onsite'?t(n.at):'')}</span></div>
  <p class="ntext">${n.text}</p>
  ${n.acts?`<div class="row" style="margin-top:10px">${n.acts}</div>`:''}
  <span class="vh"><button data-act="nread" data-id="${n.id}">Mark as read</button></span></div></div>`;
  return `<div class="nwrap" data-sw="${n.id}" data-rd="${rd?1:0}">
  <button class="nact l" data-act="${rd?'nunread':'nread'}" data-id="${n.id}" tabindex="-1">${ic(rd?'bell':'mark',22,false,2.2)}<span>${rd?'Unread':'Read'}</span></button>
  <button class="nact r rd" data-act="${rd?'nunread':'nread'}" data-id="${n.id}" tabindex="-1">${ic(rd?'bell':'mark',22,false,2.2)}<span>${rd?'Unread':'Read'}</span></button>
  <div class="ncard${rd?' read':''}"${inList?'':' data-act="nall"'}>
  <div class="nhead"><span class="nic ${n.tn}">${ic(n.ic,16,false,2.3)}</span><span class="grow">${n.src}</span><span>${n.at==null?'':(S.phase==='onsite'?t(n.at):'')}</span>${inList&&!rd?'<span class="udot2" aria-label="Unread"></span>':''}</div>
  <p class="ntext">${n.text}</p>
  ${n.acts?`<div class="row" style="margin-top:10px">${n.acts}</div>`:''}
  <span class="vh"><button data-act="${rd?'nunread':'nread'}" data-id="${n.id}">${rd?'Mark as unread':'Mark as read'}</button></span></div></div>`;
}
function nStack(){
  const u=unread(),all=notifs();
  if(!u.length)return '';
  return `<div class="nstack${u.length>2?' n3':u.length>1?' n2':''}" aria-label="Notifications">${nCard(u[0])}${u.length>1?'<span class="ghost g1"></span>':''}${u.length>2?'<span class="ghost g2"></span>':''}</div>
  <div class="nmore"><span>${u.length>1?`${u.length-1} more`:'Swipe to mark as read'}</span><button class="lnk" data-act="nall">Show All</button></div>`;
}
/* Notification center: full page over a blurred Home; cards fan out from the stack */
let ncOpen=false;
function ncBody(){
  const all=notifs(),u=all.filter(n=>!S.nst[n.id]),r=all.filter(n=>S.nst[n.id]==='read');
  let h='';
  if(all.length)h+=`<div class="ncacts nci">${u.length?'<button class="btn sm s press" data-act="nreadall">'+ic('mark',16,false,2.2)+'Mark All as Read</button>':''}${r.length?'<button class="btn sm s press" data-act="nclear" style="color:var(--redt)">'+ic('x',16,false,2.4)+'Remove All Read</button>':''}</div>`;
  if(u.length)h+=`<p class="gh">New</p><div class="nccol">${u.map(n=>nCard(n,true)).join('')}</div>`;
  if(r.length)h+=`<p class="gh">Earlier</p><div class="nccol">${r.map(n=>nCard(n,true)).join('')}</div>`;
  if(S.perm!=='granted'&&!all.some(n=>n.id==='perm'))h+=`<p class="foot nci" style="margin:16px 4px 0">Alerts are off. Changes still show up here and on Home. <button class="lnk" data-act="permask">Turn On</button></p>`;
  h+=`<div class="endnote nci"><span class="ic2">${ic('check',20,false,2.4)}</span><p class="t" style="font-size:16px">You’re all caught up</p><p class="m">${all.length?'Swipe either way to mark as read or unread.':'Nothing new. We’ll let you know if anything changes.'}</p></div>`;
  return h;
}
function renderNC(){if(!ncOpen)return;const b=$('#ncb');const st=$('#nc').scrollTop;b.innerHTML=ncBody();$('#nc').scrollTop=st}
const reduceMotion=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
function openNC(){
  const nc=$('#nc'),from=$('#main .nstack')||$('#main .caught');
  ncOpen=true;nc.scrollTop=0;$('#ncb').innerHTML=ncBody();nc.classList.add('on');document.body.classList.add('ncopen');
  const cards=[...nc.querySelectorAll('.nwrap,.nci')];
  if(reduceMotion()||!from){nc.classList.add('in');return}
  const fr=from.getBoundingClientRect();
  cards.forEach((c,i)=>{const r=c.getBoundingClientRect();const k=Math.min(i,3);c.style.transition='none';c.style.transformOrigin='50% 0';c.style.transform=`translateY(${fr.top-r.top+k*9}px) scale(${1-k*.04})`;c.style.opacity=i<3?'1':'0';c.style.zIndex=String(20-i)});
  if(from.classList.contains('nstack'))from.style.visibility='hidden';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{nc.classList.add('in');cards.forEach((c,i)=>{c.style.transition=`transform .5s cubic-bezier(.2,.9,.25,1) ${i*28}ms,opacity .35s ease ${i*28}ms`;c.style.transform='';c.style.opacity=''});
    setTimeout(()=>{cards.forEach(c=>{c.style.transition='';c.style.zIndex=''});if(from)from.style.visibility=''},520+cards.length*28)}));
}
function closeNC(){
  if(!ncOpen)return;const nc=$('#nc');ncOpen=false;document.body.classList.remove('ncopen');
  const to=$('#main .nstack')||$('#main .caught');const cards=[...nc.querySelectorAll('.nwrap,.nci')];
  if(!reduceMotion()&&to){const tr=to.getBoundingClientRect();cards.forEach((c,i)=>{const r=c.getBoundingClientRect();const k=Math.min(i,3);c.style.transition=`transform .38s cubic-bezier(.4,0,.2,1),opacity .3s`;c.style.transform=`translateY(${tr.top-r.top+k*9}px) scale(${1-k*.04})`;if(i>2)c.style.opacity='0'})}
  nc.classList.remove('in');
  setTimeout(()=>{nc.classList.remove('on');$('#ncb').innerHTML=''},reduceMotion()?0:380);
}
function routeSvg(a,b){
  const pos={N:[56,38],S:[70,104],M:[168,30],P:[262,88]};
  const lines=[['N','S'],['N','M'],['N','P'],['S','P'],['S','M'],['M','P']].map(([x,y])=>`<line x1="${pos[x][0]}" y1="${pos[x][1]}" x2="${pos[y][0]}" y2="${pos[y][1]}" stroke="var(--sep)" stroke-width="2"/>`).join('');
  const hl=a&&b&&a!==b?`<line x1="${pos[a][0]}" y1="${pos[a][1]}" x2="${pos[b][0]}" y2="${pos[b][1]}" stroke="var(--ac)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>`:'';
  const nodes=Object.keys(pos).map(k=>{const on=k===a||k===b,[x,y]=pos[k];return `<circle cx="${x}" cy="${y}" r="${on?9:6}" fill="${k===b?'var(--ac)':on?'var(--ink)':'var(--gry)'}" stroke="var(--cell2)" stroke-width="3"/><text x="${x+(k==='P'?-14:14)}" y="${y+(k==='S'?-12:k==='P'?28:5)}" text-anchor="${k==='P'?'middle':'start'}">${V[k].s}</text>`}).join('');
  return `<svg class="route" viewBox="0 0 320 136" role="img" aria-label="Route from ${a?V[a].n:''} to ${V[b].n}"><path d="M232 136 C238 100 250 70 236 40 C228 22 250 6 270 0 L320 0 L320 136 Z" fill="var(--water)"/><text x="300" y="20" text-anchor="end" style="fill:var(--mu)">Bay</text>${lines}${hl}${nodes}</svg>`;
}
const dayState=d=>S.phase==='after'?'past':S.phase==='onsite'?(d<2?'past':d===2?'now':'next'):'next';
const segDays=(withDots)=>`<div class="segc days2" role="group" aria-label="Day">${[1,2,3].map(d=>{const n=withDots?open(d).length+cancelledIn(d).length:0,st=dayState(d);
  return `<button class="d-${st}" data-act="day" data-id="${d}" aria-pressed="${S.day===d}" aria-label="${dname(d)}, ${st==='now'?'today':st==='past'?'finished':'upcoming'}${n?', '+n+' to fix':''}"><span class="dl">${st==='now'?'<span class="nd"></span>':''}${dshort(d)}${n?`<span class="dot">${n}</span>`:''}</span></button>`}).join('')}</div>`;
const fact=(i,title,desc)=>`<div class="fact"><span class="fic">${ic(i,20)}</span><div class="grow"><div class="t">${title}</div><div class="m">${desc}</div></div></div>`;
const offRow=()=>S.online?'':`<div class="facts" style="margin-top:14px">${fact('off','You’re Offline',`Showing your plan as of ${S.phase==='onsite'?t(S.sync):'your last sync'}. Changes stay on this iPhone and send when you reconnect.`)}</div>`;
