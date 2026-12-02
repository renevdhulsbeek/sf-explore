/* ---------- sheets ---------- */
let sheet=null;
let shDet='m';
const satProbe=(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;top:0;height:env(safe-area-inset-top,0px);width:0;visibility:hidden;pointer-events:none';document.body.appendChild(d);return d})();
const shLarge=()=>window.innerHeight-satProbe.offsetHeight-10;
function shMed(){return Math.round(window.innerHeight*.58)}
function shFits(){const el=$('#sheet');const prev=el.style.getPropertyValue('--shH');el.style.setProperty('--shH','auto');const h=el.scrollHeight;el.style.setProperty('--shH',prev);return h}
function shApply(det,anim){const el=$('#sheet');if(!sheet)return;const nat=shFits(),L=shLarge(),M=shMed();
  if(sheet.type==='onb'||sheet.type==='ideas'||sheet.type==='visit'||sheet.type==='filters'||sheet.type==='alts')det='l'; /* FREE TIME PAGE (owner 1 Dec, audit point 8): full height too, like Plan this day */ /* FILTERS FULL SCREEN: every option affects the others, so the filters are always one full page */ /* a guided flow keeps one full height, so steps don't jump */
  if(nat<=M+10&&sheet.type!=='onb'&&sheet.type!=='filters'&&sheet.type!=='alts'){shDet='fit';el.classList.remove('med','lg');el.style.setProperty('--shH',Math.min(nat,L)+'px');document.body.classList.remove('sheetlg');return}
  shDet=det;el.classList.toggle('lg',det==='l');el.classList.toggle('med',det==='m');el.style.setProperty('--shH',(det==='l'?L:M)+'px');if(det==='m')el.scrollTop=0;
  document.body.classList.toggle('sheetlg',det==='l')}
let flSnap=null;
function openSheet(type,arg){if(type==='filters')flSnap=JSON.stringify(S.fl);const same=sheet&&sheet.type===type;sheet={type,arg};renderSheet();$('#scrim').classList.add('on');const el=$('#sheet');el.scrollTop=0;shApply('m');requestAnimationFrame(()=>el.classList.add('on'));setTimeout(()=>{if(matchMedia('(pointer:coarse)').matches)return;const f=el.querySelector('.gb');f&&f.focus({preventScroll:true,focusVisible:false})},80)}
function closeSheet(){
  /* filters changed in the sheet: the list underneath resolves from a blur as the sheet goes */
  if(sheet&&sheet.type==='filters'&&flSnap!==null&&flSnap!==JSON.stringify(S.fl)&&!reduceMotion())swapEls().forEach(e=>e.animate([{filter:'blur(10px)',opacity:0},{filter:'blur(0)',opacity:1}],{duration:320,delay:60,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'}));
  flSnap=null;sheet=null;$('#scrim').classList.remove('on');const el=$('#sheet');el.classList.remove('on');document.body.classList.remove('sheetlg');setTimeout(()=>{if(!sheet){el.classList.remove('med','lg');shDet='m'}},380)}
/* gestures: drag the sheet between detents; at medium, scrolling up expands it; at large, pulling down from the top shrinks it */
{const el=$('#sheet');let g=null;
 const start=(y,t)=>{if(!sheet||shDet==='fit'&&!t.closest('.shbar'))return null;return {y0:y,h0:el.getBoundingClientRect().height,st:el.scrollTop,drag:false,lastY:y,lastT:performance.now(),v:0,onBar:!!t.closest('.shbar')}};
 const move=(y,e)=>{if(!g)return;const dy=y-g.y0,now=performance.now();g.v=(y-g.lastY)/Math.max(1,now-g.lastT);g.lastY=y;g.lastT=now;
   if(!g.drag){if(Math.abs(dy)<6)return;if(shDet==='m'||shDet==='fit'||g.onBar||(shDet==='l'&&el.scrollTop<=0&&dy>0))g.drag=true;else{g=null;return}el.classList.add('drag')}
   if(e&&e.cancelable)e.preventDefault();const L=shLarge();let h=g.h0-dy;if(h>L)h=L+(h-L)*.2;el.style.setProperty('--shH',Math.max(80,h)+'px');swFired=true};
 const end=()=>{if(!g)return;const was=g;g=null;if(!was.drag)return;el.classList.remove('drag');setTimeout(()=>swFired=false,60);
   const h=el.getBoundingClientRect().height,M=shMed(),L=shLarge(),fit=shDet==='fit';
   if(was.v>.9||h<(fit?was.h0*.6:M*.65)){closeSheet();return}
   if(fit){shApply('m');return}
   if(was.v<-.6||h>(M+L)/2)shApply('l');else shApply('m')};
 el.addEventListener('touchstart',e=>{g=start(e.touches[0].clientY,e.target)},{passive:true});
 el.addEventListener('touchmove',e=>move(e.touches[0].clientY,e),{passive:false});
 el.addEventListener('touchend',end);el.addEventListener('touchcancel',end);
 el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;if(!e.target.closest('.shbar')&&shDet!=='m')return;g=start(e.clientY,e.target)});
 window.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&g)move(e.clientY,null)});
 window.addEventListener('pointerup',e=>{if(e.pointerType==='mouse')end()});
 el.addEventListener('wheel',e=>{if(!sheet)return;if(shDet==='m'&&e.deltaY>0){e.preventDefault();shApply('l')}else if(shDet==='l'&&el.scrollTop<=0&&e.deltaY<-40){e.preventDefault();shApply('m')}},{passive:false});
 window.addEventListener('resize',()=>{if(sheet)shApply(shDet==='fit'?'m':shDet)});}
function renderSheet(){
  if(!sheet)return;const el=$('#sheet');
  const f={ideas:shIdeas,badge:shBadge,survey:shSurvey,choose:shChoose,seat:shSeat,onb:shOnb,venue:shVenue,detail:shDetail,block:shBlock,resolve:shResolve,alts:shAlts,newblock:shNew,demo:shDemo,visit:shVisit,sum:shSum,hub:shHub,filters:shFilters,info:shInfo,freed:shFreed}[sheet.type];
  const r=f(sheet.arg);if(r===null){closeSheet();return}
  const [title,body,trail]=Array.isArray(r)?r:['',r,''];
  const st=el.scrollTop,segS=segSnap(el),btS=btnSnap(el);
  el.innerHTML=`<div class="shbar"><button class="gb glass press" data-act="close" aria-label="Close">${ic('x',18,false,2.4)}</button><b>${title}</b>${trail||'<span></span>'}</div>`+body;
  el.scrollTop=st;segRestore(el,segS);btnPlay(el,btS);
  if(el.classList.contains('on')&&!el.classList.contains('drag')){shApply(shDet==='fit'?'m':shDet);el.scrollTop=st} /* a re-render (picking a filter, toggling) keeps your scroll position */
}
function grpRows(rows){return `<div class="grp">${rows.join('')}</div>`}
function shDetail(id){
  const s=sess(id),st=S.plan[id],sv=S.saved.includes(id);
  let h=`<div class="chips">${fmtChip(s)}${st&&!s.cancelled?(st==='reserved'?'':(s.cap?`<span class="chip">Reserved seating</span>`:'')):stChips(s,undefined,false,true)}</div><h2>${s.t}</h2><p class="when">${dname(s.d)} · ${tspan(s.s,s.e)} ${TZA}</p><button class="locl press" data-act="locjump" aria-label="Location: ${V[s.v].n}, ${s.rm}. Show on the map">${ic('pin',16,false,2.4)}<span>${V[s.v].n} · ${s.rm}</span>${ic('chevd',14,false,2.6)}</button>`;
  const notes=[];
  if(s.moved)notes.push(`<div class="al">${tile('b','bell')}<div class="grow"><div class="t">Moved</div><p>Was ${s.moved}.</p></div></div>`);
  if(s.cancelled)notes.push(`<div class="al">${tile('r','x')}<div class="grow"><div class="t">Cancelled</div><p>It stays in your plan so you can see the gap and pick a replacement.</p></div></div>`);
  if(st==='reserved')notes.push(`<div class="moment free mini dphelp"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">Arrive by <b>${t(s.s-15)}</b> to keep your seat. <button class="lnk inl" data-act="seatinfo">How reserved seats work</button></p></div></div></div>`);
  if(st==='planned'&&!s.cap)notes.push(`<div class="moment free mini dphelp"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">Walk-in, no reservation needed. Seats are first come, first served, so get there a few minutes early.</p></div></div></div>`);
  if(st==='pending')notes.push(`<div class="moment free mini dphelp"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">${S.online?'Confirming your seat. This usually takes a few seconds.':'You’re offline. I’ll request your seat when you reconnect; it isn’t held until then.'} <button class="lnk inl" data-act="seatinfo">How reserved seats work</button></p></div></div></div>`);
  if(st==='offered'){const cl=offClash(id);notes.push(`<div class="moment free mini dphelp"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">A seat opened for you. It’s held until <b>${offBy(id,true)}</b>, then it goes to the next person. ${cl.length?`It overlaps <b>${cl.map(x=>esc(x.title)).join('</b> and <b>')}</b>: taking the seat moves ${cl.length>1?'those':'it'} to Favorites.`:'It fits your plan.'}</p></div></div></div>`)}
  if(st==='waitlist')notes.push(`<div class="moment free mini dphelp"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">You’re <b>#${S.wait[id]||1}</b> on the waitlist, so you’re not going yet. Plan something else for this slot: if a seat opens I’ll hold it and send you a notification. <button class="lnk inl" data-act="seatinfo">How it works</button></p></div></div></div>`);
  if(st==='planned'&&s.cap)notes.push(`<div class="moment free mini dphelp"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">No seat yet: your request didn’t go through. Try again, or join the walk-in line at the door.</p></div></div></div>`);
  /* actions: fit-to-content, left aligned. Favourite stays independent, but going also favourites it,
     and while both are on, a short link joins the star to the Going button. */
  let bk=0;const B=(cls,act,inner,extra='')=>{const k=inner.lastIndexOf('</svg>')+6,icn=k>5?inner.slice(0,k):'',lab=k>5?inner.slice(k):inner;
    return `<button class="btn ${cls} press" data-act="${act}" data-id="${id}" data-ak="acts${bk++}"${extra}>${icn?`<span class="bi">${icn}</span>`:''}<span class="bl">${lab}</span></button>`};
  const chk=calOk(22);let lead=[],tail=[];
  if(s.cancelled){if(st){lead.push(altBtn(s,'Find Replacement','')),tail.push(B('s','remove','Remove'))}}
  else if(!st)lead.push(B('','going',s.cap&&s.left<=0?ic('hourglass',22,false,2.1)+'Join Waitlist':ic('calplus',22,false,2.2)+'Attend '+(s.tr==='Keynote'?'Keynote':'Session')));
  else if(st==='planned'&&s.cap){tail.push(B('','going','Try for a Seat'));lead.push(B('s gon','remove',chk+'You’re Attending',' aria-pressed="true" aria-label="You’re attending, walk-in. Tap to stop attending"'))}
  else if(st==='pending')lead.push(B('s gon','cancelreq',ic('clock',18,false,2.4)+'Requested',' aria-label="Seat requested. Tap to cancel"'));
  else if(st==='offered'){lead.push(B('','offtake',calOk(22)+'Take the Seat'));tail.push(B('s','offpass','Pass'))}
  else if(st==='waitlist')lead.push(B('s wlb','remove',wlIc(22)+'On Waitlist',` aria-pressed="true" aria-label="On the waitlist, number ${S.wait[id]||1}. We’ll notify you if a seat opens. Tap to leave"`));
  else lead.push(B('s gon','remove',chk+'You’re Attending',` aria-pressed="true" aria-label="${st==='reserved'?'You’re attending, seat held. Tap to stop attending and release the seat':'You’re attending. Tap to stop attending'}"`));
  /* in your agenda = saved: the separate bookmark button is swallowed into the agenda button's calendar icon (see btnPlay) */
  const inAg=!!st&&!s.cancelled,linked=false;
  const star=inAg?'':`<button class="press btn s icb favb" data-ak="fav" data-act="save" data-id="${id}" aria-pressed="${sv}" aria-label="${sv?'Remove from Favorites':'Add to Favorites'}">${ic('star',22,sv)}</button>`;
  const acts=`<div class="acts">${lead.join('')}${linked?'<i class="alink" aria-hidden="true"></i>':''}${star}${tail.length?'<span class="asep"></span>'+tail.join(''):''}</div>`;
  /* actions first, always in the same place; the context about your attendance sits underneath so the buttons never jump */
  if(!st&&S.__freed===id){const F=freedFavs(id);if(F.length)notes.push(`<div class="moment free mini dphelp"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">You have ${F.length===1?'a favorite':F.length+' favorites'} at this time. <button class="lnk inl" data-act="freedopen" data-id="${id}">See ${F.length===1?'it':'them'}</button></p></div></div></div>`)}
  h+=`<div class="stack" style="margin-top:16px">${acts}${notes.join('')}</div>`;
  if(!s.cancelled){
    let cs;
    if(!st){S.plan[id]='planned';cs=conflicts(s.d).filter(c=>c.a.id===id||c.b.id===id);delete S.plan[id]}
    else cs=open(s.d).filter(c=>c.a.id===id||c.b.id===id);
    if(cs.length)h+=`<p class="gh">${st?'Clashes in Your Plan':'If You Add This'}</p><div class="stack">${cs.map(c=>cfCard(c,!!st)).join('')}</div>`;
    else if(!st)h+=`<div class="moment free mini"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">Fits your plan for ${dname(s.d)}. No overlaps, and you can walk there in time.</p></div></div></div>`;
  }
  if(s.cap)h+=`<p class="gh">Capacity</p><div class="plain"><div style="display:flex;justify-content:space-between"><span>${s.left>0?'Available':'Full'}</span><span class="val">${s.left>0?`${s.left} of ${s.cap}`:(s.wl||0)+' waiting'}</span></div><div class="bar"><i style="width:${Math.round((s.cap-s.left)/s.cap*100)}%"></i></div></div>${S.online?'':`<p class="foot">As of ${S.phase==='onsite'?t(S.sync):'your last sync'}. Seat counts may have changed.</p>`}`;
  const pv=prevOf(s.d,s.s,id);
  /* Location: a tappable card with a map preview; opens the venue with everything else on there */
  {const from=pv&&pv.venue!==s.v?pv:null;
   h+=`<p class="gh" id="dploc">Location</p><button class="loccard press" data-act="venue" data-id="${s.v}"><div class="locmap">${bigMap(from?from.venue:null,s.v,s.v,from?'before':'')}</div><div class="locrow"><span class="grow"><span class="t" style="display:block;font-size:16px">${V[s.v].n}</span><span class="m" style="display:block;margin:0">${s.rm}${from?` · ${walk(from.venue,s.v)} min walk from ${esc(from.title)}`:''}</span></span>${chev()}</div></button>${from?`<p class="foot">${s.s-from.end} min between sessions.</p>`:''}`}
  if(s.rep){const r=sess(s.rep);h+=`<p class="gh">Also Running</p><div class="grp"><button class="rw" data-act="open" data-id="${r.id}"><span class="grow"><span class="t" style="display:block;font-size:16px">${dname(r.d)} · ${t(r.s)}</span><span class="m" style="display:block">${V[r.v].s} · ${r.rm}${S.plan[r.id]?' · in your plan':''}</span></span>${chev()}</button></div>`}
  h+=`<p class="plain ptext pdesc">${s.x}</p>`;
  if(s.sp.length)h+=`<p class="gh">Speakers</p><div class="grp">${s.sp.map(p=>`<button class="rw" data-act="spk" data-id="${esc(p[0])}" style="--ins:84px">${ph(p[0],'mid')}<span class="grow"><span class="t" style="display:block;font-size:16px">${p[0]}</span><span class="m" style="display:block">${p[1]}</span></span>${chev()}</button>`).join('')}</div>`;
  h+=`<div class="agdp"><div class="agdph"><span class="orb" aria-hidden="true"></span><span class="t" style="font-size:16px">Ask Agentforce</span></div>${[['about','What is this session about?'],['similar','Show me similar sessions'],['sametime','Recommend other sessions at this time'],['none','Ask something else…']].map(([k,l])=>`<button class="press" data-act="agsess" data-id="${id}" data-k="${k}">${ic(k==='none'?'search':'spark',16,false,2.2)}<span class="grow">${l}</span></button>`).join('')}</div>`;
  /* topic tags live at the end, large enough to feel tappable: each opens Explore with more sessions on that topic */
  {const tags=[s.tr].concat(s.cap?['Reserved seating']:[]);const n=x=>BASE.filter(b=>b.tr===x&&b.id!==id).length;
   h+=`<p class="gh">More Like This</p><div class="tagrow">${tags.map(x=>`<button class="tagbtn press" data-act="tagopen" data-id="${esc(x)}">${esc(x)}${x===s.tr?`<span class="m">${n(x)} more</span>`:''}${chev()}</button>`).join('')}</div>`}
  return ['',h];
}
function shBlock(id){
  const b=S.blocks.find(x=>x.id===id);if(!b)return null;
  return ['',`<div class="chips"><span class="chip">Blocked Time</span></div><h2>${esc(b.title)}</h2><p class="when">${dname(b.day)} · ${tspan(b.start,b.end)} ${TZA}</p>${locLink(b.venue,V[b.venue].n)}${b.note?`<p class="m">${esc(b.note)}</p>`:''}<p class="foot" style="margin:14px 4px">Only you can see this. It counts when we check for clashes and walking time.</p><button class="btn d w press" data-act="remove" data-id="${id}">Remove Block</button>`];
}
function findCf(key){for(const d of [1,2,3]){const c=conflicts(d).find(x=>x.key===key);if(c)return c}return null}
function shResolve(key){
  const c=findCf(key);if(!c)return null;
  const lab=x=>x.k==='b'?(x.b&&x.b.demo?'Removes your demo visit':'Removes your blocked time'):(x.st==='reserved'?'Releases your seat and moves to Favorites':'Moves to Favorites');
  const opt=(attrs,title,desc,tl)=>`<button class="rw ti" ${attrs}>${tile(tl[0],tl[1])}<span class="grow"><span class="t" style="display:block;font-size:16px">${title}</span><span class="m" style="display:block">${desc}</span></span>${chev()}</button>`;
  let o=[];
  if(c.type==='o'){
    [[c.a,c.b],[c.b,c.a]].forEach(([k,dr])=>o.push(opt(`data-act="drop" data-id="${dr.id}"`,`Keep ${esc(k.title)}`,`Remove ${esc(dr.title)}. ${lab(dr)}.`,['b','check'])));
    [c.a,c.b].forEach(x=>{if(x.k==='s'&&x.s.rep){const r=sess(x.s.rep);if(!S.plan[r.id]&&!r.cancelled)o.push(opt(`data-act="swap" data-id="${x.id}" data-to="${r.id}"`,`Catch ${esc(x.title)} ${dshort(r.d)}`,`Same session at ${t(r.s)} in ${V[r.v].s}. Frees this slot.`,['p','cal']))}});
    o.push(opt(`data-act="ack" data-id="${key}"`,'Keep Both for Now','We’ll stop flagging it. You can change your mind later.',['k','alert']));
  }else{
    o.push(opt(`data-act="ack" data-id="${key}"`,`Leave ${esc(c.a.title)} Early`,`Leave by ${t(c.b.start-c.need)}, ${c.need-c.gap} min before it ends. Shown on Home.`,['o','walk']));
    if(c.b.k==='s')o.push(opt(`data-act="alts" data-d="${c.day}" data-from="${c.b.start-10}" data-to="${c.b.end+15}" data-v="${c.a.venue}" data-rep="${c.b.id}"`,'Swap for Something Closer',`Sessions near ${V[c.a.venue].s} around ${t(c.b.start)}`,['g','walk']));
    o.push(opt(`data-act="drop" data-id="${c.b.id}"`,`Remove ${esc(c.b.title)}`,lab(c.b)+'.',['r','x']));
  }
  return [c.type==='o'?'Resolve Overlap':'Tight Walk',`${cfCard(c,false)}<p class="gh">Options</p><div class="grp ti">${o.join('')}</div>`];
}

/* KEEP TIME FOR YOURSELF, IN SLOTS (owner 1 Dec): pick when it starts (on the half hours inside the free time) and how long (in half
   hours), so you never block a whole stretch in one go */
function pbBlock(title,d,lo,hi,v,act){const half=Math.min(lo+30,hi);
  return `<div class="pblk" style="margin-top:16px"><p class="pbt">${ic('person',16)} ${title}</p>
    <div class="pbrow"><span class="pbk">From</span><div class="step pbfrom"><button type="button" class="press" data-act="pbfrom" data-dir="-1" aria-label="Earlier" disabled>−</button><i></i><button type="button" class="press" data-act="pbfrom" data-dir="1" aria-label="Later"${hi-lo<=30?' disabled':''}>+</button></div><span class="pbval"><b class="pbs">${t(lo)}</b></span></div>
    <div class="pbrow"><span class="pbk">Until</span><div class="step pbstep"><button type="button" class="press" data-act="pbstep" data-dir="-1" aria-label="Earlier end" disabled>−</button><i></i><button type="button" class="press" data-act="pbstep" data-dir="1" aria-label="Later end"${hi-lo<=30?' disabled':''}>+</button></div><span class="pbval"><b class="pbe">${t(half)}</b><span class="pbd">${dur(half-lo)}</span><span class="pbr" hidden></span></span></div>
    <button class="btn w s press pbgo" data-act="${act}" data-d="${d}" data-lo="${lo}" data-from="${lo}" data-to="${half}" data-max="${hi}" data-v="${v}">Block as personal time</button><p class="m">Within ${tspan(lo,hi)}, in half-hour steps. The rest stays free to plan.</p></div>`}
function shAlts(a){
  /* FREE TIME PAGE (owner 1 Dec, audit point 8): what you could do comes first; keeping the time for yourself is the second action, at the end */
  const L=candidates(+a.d,+a.from,+a.to,a.v,a.rep);const rep=a.rep?(sess(a.rep)||S.blocks.find(b=>b.id===a.rep)):null;
  let h=`<p class="sub" style="text-align:center;margin-bottom:6px">${dname(+a.d)} · ${rep?'instead of '+esc(rep.t||rep.title):tspan(+a.from,+a.to)}<br>Nearest to ${V[a.v].s} first. Only sessions you can reach in time.</p>`;
  h+=L.length?`<div class="stack" style="gap:4px">${L.map(s=>altItem(s,a.v,a.rep||'')).join('')}</div>`:`<p class="empty">Nothing you can reach in this window.</p>`;
  if(!rep)h+=pbBlock('Or keep it for yourself',a.d,+a.from,+a.to,a.v,'blockslot');
  return [rep?'Replacements':'Free Time',h];
}
function shNew(){
  return ['Block Time',`<form id="bf"><div class="grp" style="margin-top:8px"><div class="rw"><input id="bt" class="fi l" required maxlength="60" placeholder="Title, e.g. Coffee with a customer" aria-label="Title"></div></div>
  <div class="grp"><label class="rw"><span class="grow">Day</span><select id="bd" class="fi">${[1,2,3].map(d=>`<option value="${d}"${S.day===d?' selected':''}>${dname(d)}</option>`).join('')}</select></label>
  <label class="rw"><span class="grow">Location</span><select id="bv" class="fi">${Object.keys(V).map(k=>`<option value="${k}">${V[k].n}</option>`).join('')}</select></label>
  <label class="rw"><span class="grow">Starts</span><input id="bs" class="fi" type="time" value="15:15" step="300"></label>
  <label class="rw"><span class="grow">Ends</span><input id="be" class="fi" type="time" value="16:00" step="300"></label></div>
  <p class="foot" id="berr">Counts when we check for clashes and walking time.</p></form>`,`<button class="gb pri press" type="submit" form="bf" aria-label="Add">${ic('check',20,false,2.8)}</button>`];
}
function shDemo(){
  const on=S.phase==='onsite',ch=k=>!!S.changes.find(c=>c.kind===k);
  const row=(act,title,desc,done)=>`<button class="rw" data-act="${act}"${done?' disabled':''}><span class="grow"><span class="t" style="display:block;font-size:16px;${done?'color:var(--mu)':''}">${title}</span><span class="m" style="display:block">${desc}</span></span>${done?'<span class="val">Sent</span>':chev()}</button>`;
  const nu=unread().length;
  return ['Settings',`<div class="grp"><button class="rw" data-act="nreset"><span class="grow">Reset Notifications<span class="m" style="display:block">Bring every notification back as unread, so you can see the stack on Home again</span></span>${ic('sync',18)}</button>
  <button class="rw" data-act="sync" ${S.online?'':'disabled'}><span class="grow">Refresh<span class="m" style="display:block">${S.online?'Updated '+(S.phase==='onsite'?t(S.sync):'just now'):'Offline. Showing what’s on this iPhone.'}</span></span>${ic(S.online?'sync':'off',18)}</button></div>
  <p class="foot" style="margin:6px 16px 0">Tip: drag this button anywhere on the screen.</p>
  <p class="gh" style="margin-top:22px">Demo Controls</p><p class="foot" style="margin:0 16px 8px">These stand in for time passing and the event’s live systems. They aren’t part of the product.</p>
  <p class="gh">Moment</p><div class="segc" style="margin-top:0"><button data-act="phase" data-id="before" aria-pressed="${S.phase==='before'}">Before</button><button data-act="phase" data-id="onsite" aria-pressed="${on}">During</button><button data-act="phase" data-id="after" aria-pressed="${S.phase==='after'}">After</button></div><p class="foot">${S.phase==='before'?'Tue, Dec 1, a week ahead':S.phase==='after'?'Mon, Dec 14, after the event':'Wed, Dec 9, day 2 on site'}</p>
  <div class="grp" style="margin-top:14px">${on?`<div class="rw"><span class="grow">Clock<span class="m" style="display:block">${t(S.clock)} ${TZA}</span></span><div class="step"><button data-act="clk" data-id="-15" aria-label="15 minutes earlier">−</button><i></i><button data-act="clk" data-id="15" aria-label="15 minutes later">+</button></div></div>`:''}
  <label class="rw"><span class="grow">Offline</span><input type="checkbox" role="switch" class="sw" data-act="net" ${S.online?'':'checked'} aria-label="Offline"></label></div>
  <p class="gh">Live Changes from the Event</p><div class="grp">
  ${row('mv','Move “Securing AI Agents”','To Pier 9, starting 10 min earlier',ch('moved'))}
  ${row('cx','Cancel “Flow Orchestration”','Wed '+t(660)+' at Pier 9',ch('cancelled'))}
  ${row('offerdemo','Seat Opens from the Waitlist','You get offered a seat, with a deadline to decide',Object.values(S.plan).includes('offered'))}
  ${row('fill','Last Seat Taken','“Your first agent in 45 minutes” (Wed) fills up',sess('s206').left<=0)}</div>
  <p class="gh">Things to Try</p><div class="plain"><ol class="try"><li>Planner → Wed: fix the walk to Pier 9 and the ${t(810)} overlap.</li><li>Program → Wed → open “Customer story: Northwind Logistics” to see what it does to your day before adding it.</li><li>Touch and hold any session for quick actions. Search is the round button next to the tabs.</li><li>Move “Securing AI agents”, then follow the notification. Swipe left to remove, right to mark as read, or open Show All.</li><li>Go offline, reserve “Your first agent in 45 minutes” (Wed ${t(690)}), tap Last Seat Taken, then go back online.</li><li>Reload the page. Your plan comes back.</li></ol></div>
  <div class="grp" style="margin-top:20px"><button class="rw" data-act="reset" style="justify-content:center;color:var(--redt)">Reset Prototype Data</button></div>`];
}
