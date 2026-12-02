/* ---------- alert, context menu, toast, push ---------- */
/* Rule: the agenda never holds overlaps. Adding something that overlaps asks you to choose; the one you don't keep goes to Favorites. */
const overlapsFor=(s,except)=>items(s.d).filter(x=>!x.cancelled&&x.id!==s.id&&x.id!==except&&x.start<s.e&&s.s<x.end);
function goingFlow(id,rep,force){const s=sess(id);
  /* Rule: joining a waitlist never asks about clashes. A waitlist spot isn't a plan: the session stays a favorite and nothing in your agenda moves.
     Only if a seat opens do we notify you and ask whether you'll make it (the seat-offered step), and that's where any clash is settled. */
  if(s.cap&&s.left<=0&&!S.plan[id]){reserve(id);return}
  if(!force){const ov=overlapsFor(s,rep);if(ov.length){openSheet('choose',{id,rep:rep||'',ov:ov.map(x=>x.id)});return}}
  if(!s.cap){commit(()=>{if(rep)drop(rep);S.plan[id]='planned'},'Added to Agenda',true);return}
  /* reserved sessions: no question asked. Attend claims the seat (or a waitlist spot) straight away; the rule is explained on the status itself */
  if(rep)commit(()=>{drop(rep)});reserve(id)}
function showAlert(){const el=$('#alert');el.innerHTML=`<div class="alb glass"><div class="t">“Harbor Summit” Would Like to Send You Notifications</div><p>Notifications may include alerts, sounds and icon badges.</p><div class="row"><button class="btn s press" data-act="permdeny">Don’t Allow</button><button class="btn press" data-act="permallow">Allow</button></div></div>`;el.classList.add('on')}
const hideAlert=()=>$('#alert').classList.remove('on');
function showCtx(id){
  const s=sess(id);if(!s)return;const st=S.plan[id],sv=S.saved.includes(id);
  const it=[];
  if(!s.cancelled){
    if(!st||(st==='planned'&&s.cap))it.push(['going','Attend','calplus']);
  }
  it.push(['save',sv?'Remove from Favorites':'Add to Favorites','star']);
  it.push(['open','Details','list']);
  if(st)it.push(['remove',st==='waitlist'?'Leave Waitlist':'Not Attending','x','dz']);
  const el=$('#ctx');
  el.innerHTML=`<div class="cprev">${sessCard(s,{day:true})}</div><div class="cmenu glass" role="menu">${it.map(([a,l,i,c])=>`<button role="menuitem" class="${c||''}" data-act="ctx" data-do="${a}" data-id="${id}">${l}${ic(i,18)}</button>`).join('')}</div>`;
  el.classList.add('on');try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}
}
const hideCtx=()=>$('#ctx').classList.remove('on');
let tT,pT;
/* Rule: a toast follows an action and names it, short and concrete: 'Saved to Favorites', 'Removed from Favorites',
   'Added to Agenda', 'Removed from Agenda'. No explanations; the screen itself shows the new state. */
const TST_MAX=3;
function tstLayout(){const L=[...$('#toast').querySelectorAll('.tst:not(.out)')].reverse(); /* newest first */
  L.forEach((el,i)=>{el.classList.toggle('front',i===0);if(el._drag)return;
    el.style.transform=i?`translateY(${-i*10}px) scale(${1-i*.05})`:'none';el.style.opacity=i<TST_MAX?String(1-i*.3):'0';el.style.filter=i?`brightness(${1-i*.08})`:'none';el.style.zIndex=String(10-i)});
  L.slice(TST_MAX).forEach(el=>tstOut(el,0,0))}
function tstOut(el,dx,dy){if(!el||el.classList.contains('out'))return;el.classList.add('out');clearTimeout(el._t);
  const from=getComputedStyle(el).transform,op=getComputedStyle(el).opacity;
  const a=el.animate([{transform:from==='none'?'none':from,opacity:op},{transform:`translate(${dx||0}px,${dy==null?14:dy}px) scale(.94)`,opacity:0,filter:'blur(3px)'}],{duration:reduceMotion()?1:240,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
  a.onfinish=()=>el.remove();tstLayout()}
/* toasts come in a beat after the action, so the button's own state animation is seen first; a newer toast within that beat replaces the pending one */
const TST_DELAY=450;let tstPend=null;
/* No toasts on a detail page: its buttons animate their own new state. Toasts are for adds from lists, cards and menus. */
/* quiet actions get no toast: favouriting from a list, and adding to your plan (the Planner tab pulses instead).
   Removing from your plan still gets one. */
const QUIET_TOASTS=new Set(['Visit added to Planner','Visit moved','Saved to Favorites','Removed from Favorites','Added to Agenda','Joined Waitlist']);
const PLAN_PULSE=new Set(['Visit added to Planner','Visit moved','Added to Agenda','Joined Waitlist']);
function planPulse(){document.body.classList.remove('tbmin');
  /* the Planner tab icon briefly becomes the in-your-agenda icon (calendar with bookmark), then turns back.
     It lives on its own layer above the tab, so re-renders of the tab bar can't cut it short. */
  document.querySelectorAll('.ppulse').forEach(e=>e.remove());clearTimeout(planPulse._t);
  const d=document.createElement('span');d.className='ppulse';d.setAttribute('aria-hidden','true');d.innerHTML=calOk(25);document.body.appendChild(d);
  const place=()=>{const t=document.querySelector('.tab[data-id="plan"]'),sv=t&&t.querySelector('svg:not(.calbm)');if(!sv)return;const r=sv.getBoundingClientRect();d.style.left=r.left+'px';d.style.top=r.top+'px';d.style.width=r.width+'px';d.style.height=r.height+'px'};
  place();const iv=setInterval(place,100);const B=document.body;
  /* the regular icon fades and shrinks away as the green one pops in, then stays hidden (even through re-renders) until the way back */
  {const sv=document.querySelector('.tab[data-id="plan"]>svg');if(sv&&!reduceMotion())sv.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.7)'}],{duration:180,easing:'ease-in',fill:'forwards'}).onfinish=a=>{B.classList.add('plpulse');a.target.cancel()};else B.classList.add('plpulse')}
  const IN=320,HOLD=1300,OUT=420,end=()=>{clearInterval(iv);d.remove();B.classList.remove('plpulse')};
  if(reduceMotion()){planPulse._t=setTimeout(end,IN+HOLD+OUT);return}
  const E='cubic-bezier(.2,.9,.25,1)';
  /* in: the bookmarked calendar pops in with a small overshoot; the bookmark drops into it */
  d.animate([{transform:'scale(.5)',opacity:0,filter:'blur(4px)'},{transform:'scale(1.12)',opacity:1,filter:'blur(0)',offset:.6},{transform:'scale(1)',opacity:1,filter:'blur(0)'}],{duration:IN,easing:'ease-out',fill:'both'});
  const bm=d.querySelector('.cbm');if(bm)bmDrop(bm,-9,460,140);
  /* out: one crossfade in place. The green icon softens and fades while the regular icon resolves underneath, same size, no jump */
  planPulse._t=setTimeout(()=>{B.classList.remove('plpulse');
    d.animate([{opacity:1,filter:'blur(0)',transform:'scale(1)'},{opacity:0,filter:'blur(3px)',transform:'scale(.96)'}],{duration:OUT,easing:'ease-in-out',fill:'forwards'}).onfinish=end;
    const sv=document.querySelector('.tab[data-id="plan"]>svg');if(sv)sv.animate([{opacity:0,filter:'blur(3px)',transform:'scale(.96)'},{opacity:1,filter:'blur(0)',transform:'scale(1)'}],{duration:OUT,easing:'ease-in-out',fill:'backwards'})},IN+HOLD)}
function toast(m,undo){if(PLAN_PULSE.has(m))planPulse();if(QUIET_TOASTS.has(m))return;if(document.body.classList.contains('dpopen'))return;clearTimeout(tstPend);if(reduceMotion())return toastNow(m);tstPend=setTimeout(()=>toastNow(m),TST_DELAY)}
function toastNow(m){const box=$('#toast');
  /* always sit just above the Agentforce bar (or the tab bar when it's away), never on top of it */
  {const ag=$('#agacc .agbox'),tb=$('.tabs .tbar');const r=[ag,tb].map(e=>e&&e.getBoundingClientRect()).filter(x=>x&&x.height&&x.top>innerHeight*.5);const top=r.length?Math.min(...r.map(x=>x.top)):innerHeight-90;box.style.bottom=(innerHeight-top+10)+'px'}
  /* the same message again: don't stack a duplicate, just nudge the one in front */
  const f=box.querySelector('.tst.front:not(.out)');if(f&&f._m===m){clearTimeout(f._t);f._t=setTimeout(()=>tstOut(f),3200);if(!reduceMotion())f.animate([{transform:'scale(1.04)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1.2)'});return}
  const el=document.createElement('div');el.className='tst';el._m=m;el.setAttribute('role','status');
  /* the toast is the same status pill a detail page shows in its top bar: state colour, state icon, a few words */
  const K={'Added to Agenda':['go',()=>calOk(16)],'Saved to Favorites':['sv',()=>ic('star',16,true)],'Joined Waitlist':['wl',()=>wlIc(16)],'Seat offered':['off',()=>ic('clock',16,false,2.6)],
    'Removed from Favorites':['nt',()=>ic('star',16,false,2.2)],'Removed from Agenda':['nt',()=>ic('cal',16,false,2.2)]}[m];
  if(K)el.classList.add(K[0]);el.innerHTML=`${K?K[1]():''}<span>${m}</span>`; /* no Undo in toasts: the action itself is reversible where it happened */box.appendChild(el);
  if(!reduceMotion())el.animate([{transform:'translateY(28px) scale(.9)',opacity:0,filter:'blur(4px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1.15)'});
  tstLayout();el._t=setTimeout(()=>tstOut(el),3200);tstGest(el)}
function toastClear(){$('#toast').querySelectorAll('.tst').forEach(el=>tstOut(el))}

/* ---------- TOAST STACK v2 ----------
   Logic after bencho.dev "Toast stack" (MIT), in our own status-pill look.
   - At most 3 show. The newest is in front; the two before it tuck in behind, each peeking 14px above it and 5% smaller,
     in a quiet near-white with a faint edge (their content hidden).
   - ONE SPRING FOR EVERYTHING (stiffness 380, damping 34, mass 1, a touch under critical): arriving, leaving, fanning out and
     gathering back are all the same move, every toast springing to its new place.
   - Touch (or hover with a mouse) the stack and it fans out into a list, 10px apart, the newest at the bottom. While open, the hit area
     is the whole list, so it never closes under your finger. Tap outside, move the mouse away, or wait 4s and it gathers back up.
     Timers pause while it's open.
   - A new toast rises in from 24px below the front one and fades in. Leaving: it slides 60px sideways and fades (220ms, ease-in),
     and the rest spring forward. Auto-dismiss after 3.2s does the same.
   - Swipe on one axis: sideways (either way) or down. Past the threshold it leaves that way; otherwise it springs back.
     A tap on the front toast opens the stack when there's more than one; with one (or in the open list) a tap dismisses it. */
(()=>{const PEEK=14,GAP=10,SHOWN=3,K=380,C=34,LIFE=3200,OPEN_IDLE=4000;
 const box=document.getElementById('toast');if(!box)return;
 let open=false,raf=0,last=0,idle=0;
 const RM=()=>{try{return reduceMotion()}catch(e){return false}};
 const live=()=>[...box.querySelectorAll('.tst:not(.out)')].reverse(); /* newest first */
 function place(){const L=live();let acc=0;
   L.forEach((el,k)=>{const p=el._sp||(el._sp={x:0,y:24,s:1,o:0,vx:0,vy:0,vs:0});
     if(open){el._ty=-acc;el._ts=1;acc+=(el.offsetHeight||44)+GAP}
     else{const d=Math.min(k,SHOWN-1);el._ty=-d*PEEK;el._ts=1-d*.05}
     el._tx=0;el._to=k<SHOWN?1:0;
     el.classList.toggle('front',k===0);el.classList.toggle('back',k>0);el.style.zIndex=String(30-k)});
   box.classList.toggle('open',open&&L.length>0);box.style.height=open&&L.length?(acc-GAP)+'px':'';
   if(!L.length&&open)setOpen(false);kick()}
 function frame(t){const dt=Math.min(.032,last?(t-last)/1000:.016);last=t;let busy=false;
   box.querySelectorAll('.tst').forEach(el=>{const p=el._sp;if(!p||el._leaving)return;
     if(el._drag){busy=true;return}
     if(RM()){p.x=el._tx;p.y=el._ty;p.s=el._ts;p.o=el._to}
     else{p.vx+=(-K*(p.x-el._tx)-C*p.vx)*dt;p.x+=p.vx*dt;
       p.vy+=(-K*(p.y-el._ty)-C*p.vy)*dt;p.y+=p.vy*dt;
       p.vs+=(-K*(p.s-el._ts)-C*p.vs)*dt;p.s+=p.vs*dt;
       p.o+=(el._to-p.o)*Math.min(1,dt*16);
       if(Math.abs(p.y-el._ty)>.15||Math.abs(p.vy)>1||Math.abs(p.x-el._tx)>.15||Math.abs(p.vx)>1||Math.abs(p.s-el._ts)>.001||Math.abs(p.o-el._to)>.01)busy=true;
       else{p.x=el._tx;p.y=el._ty;p.s=el._ts;p.o=el._to;p.vx=p.vy=p.vs=0}}
     el.style.transform=`translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) scale(${p.s.toFixed(4)})`;el.style.opacity=String(+p.o.toFixed(3));
     if(el._to===0&&p.o<.03){el.remove()}});
   if(busy)raf=requestAnimationFrame(frame);else{raf=0;last=0}}
 function kick(){if(!raf)raf=requestAnimationFrame(frame)}
 function arm(el,ms){clearTimeout(el._t);if(open)return;el._t=setTimeout(()=>leave(el),ms)}
 function setOpen(v){if(open===v)return;open=v;clearTimeout(idle);
   const L=live();if(v){L.forEach(el=>clearTimeout(el._t));idle=setTimeout(()=>setOpen(false),OPEN_IDLE)}
   else L.forEach((el,k)=>arm(el,1600+k*400));
   place()}
 function leave(el,dx,dy){if(!el||el._leaving||!el.isConnected)return;el._leaving=true;el.classList.add('out');clearTimeout(el._t);
   const p=el._sp||{x:0,y:0,s:1,o:1};const tx=p.x+(dx==null?60:dx),ty=p.y+(dy||0);
   const a=el.animate([{transform:el.style.transform||'none',opacity:el.style.opacity||1},{transform:`translate(${tx}px,${ty}px) scale(${p.s})`,opacity:0}],
     {duration:RM()?1:220,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
   a.onfinish=()=>el.remove();place()}
 function make(m){
   /* the toast is the same status pill a detail page shows in its top bar: state colour, state icon, a few words */
   const KD={'Added to Agenda':['go',()=>calOk(16)],'Saved to Favorites':['sv',()=>ic('star',16,true)],'Joined Waitlist':['wl',()=>wlIc(16)],'Seat offered':['off',()=>ic('clock',16,false,2.6)],
     'Removed from Favorites':['nt',()=>ic('star',16,false,2.2)],'Removed from Agenda':['nt',()=>ic('cal',16,false,2.2)]}[m];
   const el=document.createElement('div');el.className='tst';el._m=m;el.setAttribute('role','status');
   if(KD)el.classList.add(KD[0]);el.innerHTML=`${KD?KD[1]():''}<span>${m}</span>`;return el}
 function pos(){ /* sit just above the lowest floating bar (Agentforce bar or tab bar), never on top of it */
   const els=['#agacc .agbox','.tabs .tbar'].map(q=>document.querySelector(q)).filter(Boolean);
   const r=els.map(e=>e.getBoundingClientRect()).filter(x=>x.height&&x.top>innerHeight*.5);
   const top=r.length?Math.min(...r.map(x=>x.top)):innerHeight-90;box.style.bottom=(innerHeight-top+10)+'px'}
 toastNow=function(m){pos();
   const L=live(),f=L[0];
   /* the same message again: no duplicate, the front one gives a small pulse and starts its time again */
   if(f&&f._m===m&&!open){arm(f,LIFE);if(!RM()){f._sp.vs-=1.6;kick()}return}
   const el=make(m);box.appendChild(el);el._sp={x:0,y:RM()?0:24,s:1,o:0,vx:0,vy:0,vs:0};
   el.style.transform=`translate(0px,${el._sp.y}px)`;el.style.opacity='0';
   place();arm(el,LIFE);
   /* more than three: the oldest fades away behind the others */
   live().slice(SHOWN).forEach(o=>{clearTimeout(o._t);o._to=0})};
 tstLayout=function(){place()};
 tstOut=function(el,dx,dy){leave(el,dx==null?60:dx,dy==null?0:dy)};
 toastClear=function(){setOpen(false);live().forEach(el=>leave(el))};
 tstGest=function(){}; /* gestures are handled once, on the stack (below) */
 /* gestures: one handler for the whole stack */
 let g=null;
 box.addEventListener('pointerdown',e=>{const el=e.target.closest('.tst');if(!el||el._leaving)return;
   if(!open&&!el.classList.contains('front'))return;
   g={el,x:e.clientX,y:e.clientY,ax:'',d:0,t:performance.now(),moved:false};clearTimeout(el._t);clearTimeout(idle);
   try{box.setPointerCapture(e.pointerId)}catch(_){}});
 box.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;
   if(!g.ax){if(Math.hypot(dx,dy)<6)return;g.ax=Math.abs(dx)>Math.abs(dy)?'x':'y';g.moved=true}
   const el=g.el,p=el._sp;el._drag=true;
   if(g.ax==='x'){g.d=dx;p.x=dx;p.y=el._ty}else{g.d=dy>0?dy:-Math.sqrt(-dy)*2;p.y=el._ty+g.d;p.x=0}
   el.style.transform=`translate(${p.x}px,${p.y}px) scale(${p.s})`;
   el.style.opacity=String(Math.max(0,1-(g.ax==='x'?Math.abs(dx)/240:Math.max(0,g.d)/120)))});
 const end=e=>{if(!g)return;const {el,ax,d,t,moved}=g;g=null;el._drag=false;
   const v=Math.abs(d)/Math.max(1,performance.now()-t);
   if(!moved){ /* a tap */
     if(!open&&live().length>1&&el.classList.contains('front')){setOpen(true);return}
     leave(el);if(open){clearTimeout(idle);idle=setTimeout(()=>setOpen(false),OPEN_IDLE)}return}
   if(ax==='x'&&(Math.abs(d)>70||v>.6))leave(el,Math.sign(d)*60,0);
   else if(ax==='y'&&(d>36||(d>12&&v>.5)))leave(el,0,24);
   else{el._sp.o=1;el.style.opacity='1';kick();if(!open)arm(el,1800)}
   if(open){clearTimeout(idle);idle=setTimeout(()=>setOpen(false),OPEN_IDLE)}};
 box.addEventListener('pointerup',end);box.addEventListener('pointercancel',end);
 /* mouse: hovering the stack opens it, leaving closes it */
 box.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&live().length>1&&!g)setOpen(true)});
 box.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!g)setOpen(false)});
 /* a touch anywhere else gathers it back up */
 document.addEventListener('pointerdown',e=>{if(open&&!box.contains(e.target))setOpen(false)},true);
 window.__tst={open:()=>setOpen(true),close:()=>setOpen(false),state:()=>({open,n:live().length})};
})();
/* toasts dismiss with a tap, or a swipe along ONE axis: sideways (either way) or down. The axis locks after the first few px;
   the toast only moves along that path (no free dragging), and a little rubber-band resistance against it (up). */
function tstGest(el){let td=null;
 el.addEventListener('pointerdown',e=>{if(!el.classList.contains('front'))return;td={x:e.clientX,y:e.clientY,ax:'',d:0};el._drag=true;clearTimeout(el._t);try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener('pointermove',e=>{if(!td)return;const dx=e.clientX-td.x,dy=e.clientY-td.y;
   if(!td.ax){if(Math.hypot(dx,dy)<6)return;td.ax=Math.abs(dx)>Math.abs(dy)?'x':'y'}
   el.style.transition='none';
   if(td.ax==='x'){td.d=dx;el.style.transform=`translateX(${dx}px)`;el.style.opacity=String(1-Math.min(1,Math.abs(dx)/240))}
   else{td.d=dy>0?dy:-Math.sqrt(-dy)*2;el.style.transform=`translateY(${td.d}px)`;el.style.opacity=String(1-Math.min(1,Math.max(0,td.d)/120))}});
 el.addEventListener('pointerup',()=>{if(!td)return;const {ax,d}=td;td=null;el._drag=false;el.style.transition='';
   if(!ax)tstOut(el,0,14);
   else if(ax==='x'&&Math.abs(d)>70)tstOut(el,Math.sign(d)*320,0);
   else if(ax==='y'&&d>36)tstOut(el,0,80);
   else{tstLayout();el._t=setTimeout(()=>tstOut(el),2500)}});
 el.addEventListener('pointercancel',()=>{td=null;el._drag=false;el.style.transition='';tstLayout()})}
function push(title,body){if(S.perm!=='granted')return;const el=$('#push');el.innerHTML=`<span class="appic">H</span><span class="grow"><span style="display:flex;justify-content:space-between;gap:8px"><b style="font-size:15px">${title}</b><span class="m" style="font-size:13px;margin:0">now</span></span><span style="display:block;font-size:15px;line-height:1.3">${body}</span></span>`;el.classList.add('show');clearTimeout(pT);pT=setTimeout(()=>el.classList.remove('show'),5000)}
