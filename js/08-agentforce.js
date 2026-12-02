/* ---------- Agentforce (simulated; answers are built from the prototype's own data) ---------- */
let agOpen=false,agBusy=false,agAbout=null;
const AGCTX=()=>S.agctx==='general'?'<b>General Salesforce help</b> · not using your event data':`<b>Harbor Summit ’26</b> · your plan, live schedule${S.phase==='onsite'?', '+t(S.clock)+' on site':''}${agAbout?' · '+esc(sess(agAbout).t):''}`;
function agSuggest(){
  if(S.agctx==='general')return [['flowapex','When should I use Flow or Apex?'],['dcwhat','What is Data Cloud, in short?'],['back','Back to event help']];
  const L=[];
  if(agAbout)L.push(['about','What is this session about?'],['similar','Similar sessions'],['sametime','Other sessions at this time']);
  if(S.phase==='before')L.push(['reserve','Which sessions need a seat?'],['buildwed','Fill my Wednesday with AI sessions'],['pack','What should I know before I go?']);
  if(S.phase==='onsite')L.push(['route','Can I make my next session?'],['near','What can I do in my free time?'],['clash','Help me with the '+t(810)+' overlap'],['missed','Recap the keynote I attended']);
  if(S.phase==='after')L.push(['recap','Summarize my summit'],['followup','Who should I follow up with?'],['learn','What should I watch next?']);
  return L;
}
/* the hint follows the tab you're on, so it always offers help with what you're looking at */
function accHint(){
  const ph=S.phase,tab=S.tab;
  if(tab==='program'&&S.pf==='fav')return ph==='after'?'Which favorites have recordings?':'Which favorites can I still fit in?';
  if(tab==='program'&&S.pf==='rec')return 'Why are these picked for me?';
  if(tab==='program'){const tr=fl().tracks.length===1?fl().tracks[0]:null;return ph==='after'?'Which recordings should I watch?':tr?`What’s the best ${tr} session on ${dshort(S.day)}?`:`What fits my plan on ${dshort(S.day)}?`}
  if(tab==='plan'){const n=open(S.day).length+cancelledIn(S.day).length;return ph==='after'?'Summarize what I attended':n?`Help me fix ${n} thing${n>1?'s':''} on ${dshort(S.day)}`:`Plan something for my free time on ${dshort(S.day)}`}
  if(tab==='map'){const nx=ph==='onsite'&&items(2).filter(x=>!x.cancelled&&x.start>S.clock)[0];return nx?`How do I get to ${V[nx.venue].s} in time?`:ph==='before'?'What should I know before I go?':ph==='onsite'?'What’s on near me?':'Summarize my summit'}
  if(tab==='saved')return ph==='after'?'Which favorites have recordings?':'Which favorites can I still fit in?';
  if(ph==='onsite'){const it=items(2).filter(x=>!x.cancelled),nx=it.find(x=>x.start>S.clock);return nx?'Can I make '+nx.title+'?':'What’s on near me?'}
  if(ph==='before')return 'Which sessions need a seat?';
  return 'Summarize my summit';
}
const used=w=>`<p class="used">${ic('info',13)}Used: ${w}</p>`;
function agAnswer(k,q){
  const nextOf=()=>{const it=items(2).filter(x=>!x.cancelled);const nx=it.find(x=>x.start>S.clock);if(!nx)return null;const pv=prevOf(2,nx.start,nx.id);return {nx,pv,w:walk(pv&&pv.venue,nx.venue)}};
  switch(k){
  case 'route':{const r=nextOf();if(!r)return `<p>You have nothing else planned today. Want me to find something nearby?</p>`+used('your plan');
    const leave=r.nx.start-r.w,inn=leave-S.clock;
    return `<p>${inn>0?`Yes, if you leave <b>by ${t(leave)}</b>, in ${inn} min.`:`It’ll be tight. Leave now and you’ll arrive ${Math.max(0,S.clock+r.w-r.nx.start)} min late.`} ${r.nx.title} is in ${V[r.nx.venue].n}, a ${r.w} min walk from ${r.pv?V[r.pv.venue].s:'here'}${rainy()&&(r.nx.venue==='P')?', including a few extra minutes for the rain':''}.</p>${r.pv&&r.w?routeSvg(r.pv.venue,r.nx.venue):''}<div class="row"><button class="btn sm press" data-act="agremind" data-id="${leave}">Remind Me at ${t(leave)}</button></div>`+used('your plan, venue walking times, weather');}
  case 'near':{const g=gaps(2,S.clock).map(x=>({...x,c:candidates(2,x.from,x.to,x.v)})).find(x=>x.c.length);if(!g)return `<p>Your day is pretty full. Nothing else fits between your sessions.</p>`+used('your plan, live schedule');
    return `<p>You’re free <b>${tspan(g.from,g.to)}</b>. These start after you can walk there:</p><div class="stack">${g.c.slice(0,3).map(x=>altItem(x,g.v||'N','')).join('')}</div>`+used('your plan, live schedule, walking times');}
  case 'clash':{const c=open(2).find(c=>c.type==='o');if(!c)return `<p>No overlaps left on Wednesday. Nice work.</p>`+used('your plan');
    const rep_=[c.a,c.b].find(x=>x.k==='s'&&x.s.rep&&!S.plan[x.s.rep]);
    return `<p><b>${esc(c.a.title)}</b> and <b>${esc(c.b.title)}</b> overlap. ${rep_?`${esc(rep_.title)} runs again on ${dname(sess(rep_.s.rep).d)} at ${t(sess(rep_.s.rep).s)}, so you could catch both:`:'You’ll need to pick one.'}</p>${rep_?`<div class="stack">${sessCard(sess(rep_.s.rep),{day:true})}</div><div class="row"><button class="btn sm press" data-act="swap" data-id="${rep_.id}" data-to="${rep_.s.rep}">Move It to ${dshort(sess(rep_.s.rep).d)}</button><button class="btn sm s press" data-act="resolve" data-id="${c.key}">Other Options</button></div>`:`<div class="row"><button class="btn sm press" data-act="resolve" data-id="${c.key}">See Options</button></div>`}`+used('your plan, program');}
  case 'missed':return `<p>From <b>Keynote: Product roadmap live</b> this morning:</p><ul>${SUMS.s201.map(x=>`<li>${x}</li>`).join('')}</ul>`+used('session transcript (simulated)');
  case 'reserve':{const L=Object.keys(S.plan).filter(id=>S.plan[id]==='planned'&&sess(id).cap).map(sess);
    return L.length?`<p>${L.length} session${L.length>1?'s':''} in your plan need${L.length>1?'':'s'} a reservation:</p><div class="stack">${L.map(x=>sessCard(x,{day:true})).join('')}</div><p style="margin-top:8px">Tap one to reserve. Without a seat you join the walk-in line.</p>`+used('your plan, seat availability'):`<p>You have a seat wherever one is needed.</p>`+used('your plan');}
  case 'buildwed':{const L=BASE.map(b=>sess(b.id)).filter(x=>x.d===2&&x.tr==='AI & Agents'&&!S.plan[x.id]);
    return `<p>Here are AI sessions on Wednesday you haven’t added. I’ve noted which ones clash with your plan on each card’s page.</p><div class="stack">${L.map(x=>sessCard(x)).join('')}</div>`+used('your plan, program, your topics');}
  case 'pack':return `<p>Three things for Harbor Summit:</p><ul><li>Pick up your badge in the Harbor Center North lobby, Mon, Dec 7 from ${t(840)}.</li><li>Venues are up to 15 min apart. Pier 9 is the longest walk.</li><li>Rain is likely Wednesday, so bring a jacket for the walks.</li></ul>`+used('event info, forecast');
  case 'recap':{const A=attended();return `<p>You attended <b>${A.length} sessions</b> across ${[...new Set(A.map(x=>x.d))].length} days, mostly on ${[...new Set(A.map(x=>x.tr).filter(x=>x!=='Keynote'))].slice(0,2).join(' and ')}. The common thread: agents work best grounded on well-governed data, with people reviewing the steps that matter.</p><div class="row"><button class="btn sm press" data-act="sum" data-id="s202">Read a Summary</button></div>`+used('sessions you attended, summaries (simulated)');}
  case 'followup':return `<p>Two partners and one product team stand out:</p><ul><li><b>Northwind Data</b>: you talked about zero-copy connectors.</li><li><b>Brightline Consulting</b>: they offered an agent readiness checklist.</li><li><b>Data Cloud specialists</b>: you attended two data sessions.</li></ul><div class="row"><button class="btn sm press" data-act="tab" data-id="today">Open Follow Ups on Home</button></div>`+used('people you met, sessions you attended');
  case 'learn':{const A=attended(),tp=new Set(A.map(x=>x.tr));const L=BASE.map(b=>sess(b.id)).filter(x=>!S.plan[x.id]&&tp.has(x.tr)).slice(0,3);return `<p>Recordings on your topics that you missed:</p><div class="stack">${L.map(x=>sessCard(x,{day:true})).join('')}</div>`+used('your topics, recordings');}
  case 'about':{const x=sess(agAbout);return `<p><b>${x.t}</b>: ${x.x}</p><p>${x.sp.length?'With '+x.sp.map(p=>p[0]+' ('+p[1]+')').join(' and ')+'. ':''}${x.cap?(x.left>0?x.left+' seats left.':'It’s full; the waitlist is open.'):'No reservation needed.'}</p>`+used('program, live seat counts');}
case 'audit':{const days=S.phase==='onsite'?[2]:[1,2,3],L=[];days.forEach(d=>{const p=S.phase==='onsite'?'':dshort(d)+': ';
    open(d).forEach(c=>L.push(p+(c.type==='o'?`<b>${esc(c.a.title)}</b> overlaps <b>${esc(c.b.title)}</b>`:`only ${c.gap} min for a ${c.need} min walk to <b>${esc(c.b.title)}</b>`)));
    cancelledIn(d).forEach(x=>L.push(p+`<b>${esc(x.title)}</b> was cancelled`));
    items(d).filter(x=>x.k==='s'&&x.st==='planned'&&x.s.cap&&!x.cancelled).forEach(x=>L.push(p+`no seat yet for <b>${esc(x.title)}</b>`));
    gaps(d,S.phase==='onsite'?S.clock:480).filter(g=>g.to-g.from>=45).slice(0,2).forEach(g=>L.push(p+`free ${tspan(g.from,g.to)}`))});
    return L.length?`<p>Here’s what I found${S.phase==='onsite'?' for today':''}:</p><ul>${L.map(x=>`<li>${x}</li>`).join('')}</ul><div class="row"><button class="btn sm press" data-act="tab" data-id="plan">Open Planner</button></div>`+used('your plan, live schedule, walking times, seats')
      :`<p>Your ${S.phase==='onsite'?'day':'plan'} looks good: no clashes, seats sorted, and time to walk between sessions.</p>`+used('your plan, live schedule')}
  case 'sametime':{const x=sess(agAbout);const R=recSet();const L=BASE.map(b=>sess(b.id)).filter(y=>y.d===x.d&&y.id!==x.id&&!y.cancelled&&y.s<x.e&&x.s<y.e&&!(y.cap&&y.left<=0)).sort((a,b)=>(R.has(b.id)-R.has(a.id))||Math.abs(a.s-x.s)-Math.abs(b.s-x.s)).slice(0,3);
    return L.length?`<p>Also running around ${t(x.s)} on ${dname(x.d)}, best matches for you first:</p><div class="stack">${L.map(y=>sessCard(y,{day:true})).join('')}</div><p class="m">Attending one swaps it with what you have then; the other goes to Favorites.</p>`+used('program'):`<p>Nothing else with open seats runs at ${t(x.s)} on ${dname(x.d)}.</p>`+used('program');}
  case 'similar':{const x=sess(agAbout);const L=BASE.map(b=>sess(b.id)).filter(y=>y.tr===x.tr&&y.id!==x.id&&!y.cancelled).slice(0,3);return `<p>More in ${x.tr}:</p><div class="stack">${L.map(y=>sessCard(y,{day:true})).join('')}</div>`+used('program');}
  case 'flowapex':return `<p>Use <b>Flow</b> for most automation admins should own: record changes, approvals, screen guidance. Reach for <b>Apex</b> when you need complex logic, heavy data volumes, or integrations Flow can’t express cleanly.</p>`+used('general Salesforce knowledge');
  case 'dcwhat':return `<p><b>Data Cloud</b> brings customer data from many systems into one profile in real time, so apps and agents can act on it.</p>`+used('general Salesforce knowledge');
  default:return `<p>In this prototype I can answer the suggested questions below. In the real app I’d use the event schedule, your plan and Salesforce help to answer “${esc(q||'')}”.</p>`+used('nothing yet');
  }
}
function agRender(){if(!agOpen)return;$('#agctx').innerHTML=`${ic('info',14)}<span>Using ${AGCTX()}</span><button data-act="agmode">${S.agctx==='general'?'Use Event':'General Help'}</button>`;
  $('#agsug').innerHTML=agSuggest().map(([k,l])=>`<button class="press" data-act="agask" data-id="${k}">${l}</button>`).join('');
  const C=S.chat||[];$('#agin').innerHTML=(C.length?'':`<div class="agwel"><span class="orb lg"></span><p class="t">Ask Agentforce</p><p class="m">Your guide to Harbor Summit. I know your plan, the live schedule and the venues${S.phase==='after'?', and what you attended':''}.</p></div>`)+C.map(m=>`<div class="bub ${m.who}">${m.who==='me'?esc(m.text):m.html}</div>`).join('')+(agBusy?'<div class="bub ai typing" aria-label="Agentforce is typing"><i></i><i></i><i></i></div>':'');
  const sc=$('#agmsgs');sc.scrollTop=sc.scrollHeight}
/* Rule: every Agentforce entry (the bar, the Ask Agentforce block on a page) morphs into the full screen:
   the panel grows out of the tapped shape (clip-path, corners included) and shrinks back into the bar on close. */
const agBarRect=()=>{const b=$('#agacc .agbox');if(!b)return null;const r=b.getBoundingClientRect();return r.width&&getComputedStyle($('#agacc')).opacity!=='0'?r:null};
const agClip=r=>`inset(${r.top}px ${innerWidth-r.right}px ${innerHeight-r.bottom}px ${r.left}px round ${Math.min(25,r.height/2)}px)`;
let agFrom=null;
/* Opening Agentforce: the page underneath blurs and settles into a solid colour, while the Agentforce orb you tapped
   flies up and becomes the orb in the new page's header; the rest of the page resolves in around it. Closing plays it back. */
const agOrbSrc=()=>{const o=document.querySelector('.tabag .orb');if(!o)return null;const r=o.getBoundingClientRect();return r.width?r:null};
function agFly(from,to,dur,delay,back){const f=document.createElement('span');f.className='orb agfly';f.setAttribute('aria-hidden','true');
  Object.assign(f.style,{position:'fixed',left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',zIndex:80,pointerEvents:'none',margin:0});document.body.appendChild(f);
  const k=from.width/to.width,dx=from.left+from.width/2-(to.left+to.width/2),dy=from.top+from.height/2-(to.top+to.height/2);
  const A=`translate(${dx}px,${dy}px) scale(${k})`,B='translate(0,0) scale(1)';
  const fr=back?[{transform:B},{transform:`translate(${dx*.55}px,${dy*.45}px) scale(${(1+k)/2*1.08})`,offset:.55},{transform:A}]:[{transform:A},{transform:`translate(${dx*.45}px,${dy*.55}px) scale(${(1+k)/2*1.12})`,offset:.45},{transform:B}];
  const an=f.animate(fr,{duration:dur,delay:delay||0,easing:'cubic-bezier(.3,.1,.2,1)',fill:'both'});an.onfinish=()=>f.remove();return an}
function agOpenFn(about,k,src){agFrom=agOrbSrc();
  agAbout=about||null;if(about)S.agctx='event';agOpen=true;document.body.classList.add('agopen');closeSheet();const el=$('#ag');agRender();
  el.getAnimations().forEach(a=>a.cancel());[...el.children].forEach(c=>c.getAnimations().forEach(a=>a.cancel()));
  if(reduceMotion()){el.classList.add('on','in');}
  else{el.classList.add('on','in','morph');
    /* 1) the page behind blurs, then the colour fills in solid */
    el.animate([{backgroundColor:'color-mix(in srgb,var(--gbg) 0%,transparent)',backdropFilter:'blur(0px)',webkitBackdropFilter:'blur(0px)'},{backgroundColor:'color-mix(in srgb,var(--gbg) 35%,transparent)',backdropFilter:'blur(24px)',webkitBackdropFilter:'blur(24px)',offset:.45},{backgroundColor:'var(--gbg)',backdropFilter:'blur(24px)',webkitBackdropFilter:'blur(24px)'}],{duration:520,easing:'ease-out'});
    /* 2) the orb flies up into the header */
    const tgt=el.querySelector('.aghd .orb'),tr=tgt&&tgt.getBoundingClientRect();
    if(agFrom&&tr&&tr.width){tgt.animate([{opacity:0},{opacity:0}],{duration:470});agFly(agFrom,tr,470,0,false)}
    /* 3) the rest of the page resolves around it */
    [...el.children].forEach((c,i)=>c.animate(BLUR_IN,{duration:280,delay:220+i*30,easing:SW_EASE,fill:'backwards'}));
    tgt&&tgt.parentElement&&[...tgt.parentElement.children].filter(x=>x!==tgt).forEach(x=>x.animate(BLUR_IN,{duration:280,delay:240,easing:SW_EASE,fill:'backwards'}))}
  if(about&&k!=='none')setTimeout(()=>agAsk(k||'about'),300)}
function agCloseFn(){if(!agOpen)return;agOpen=false;const el=$('#ag');try{$('#agq').blur()}catch(e){}
  document.body.classList.remove('agopen');
  if(reduceMotion()){el.classList.remove('on','in','morph');return}
  const tgt=el.querySelector('.aghd .orb'),tr=tgt&&tgt.getBoundingClientRect(),to=agOrbSrc()||agFrom;
  [...el.children].forEach(c=>c.animate(BLUR_OUT,{duration:180,easing:'ease-in',fill:'forwards'}));
  if(to&&tr&&tr.width){tgt.style.visibility='hidden';agFly(to,tr,420,40,true).onfinish=function(){this.effect.target.remove()}}
  el.animate([{backgroundColor:'var(--gbg)',backdropFilter:'blur(24px)',webkitBackdropFilter:'blur(24px)'},{backgroundColor:'color-mix(in srgb,var(--gbg) 35%,transparent)',backdropFilter:'blur(24px)',webkitBackdropFilter:'blur(24px)',offset:.5},{backgroundColor:'color-mix(in srgb,var(--gbg) 0%,transparent)',backdropFilter:'blur(0px)',webkitBackdropFilter:'blur(0px)'}],{duration:440,delay:60,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>{el.classList.remove('on','in','morph');el.getAnimations().forEach(a=>a.cancel());[...el.children].forEach(c=>c.getAnimations().forEach(a=>a.cancel()));if(tgt)tgt.style.visibility=''}}
function agAsk(k,text){
  if(agBusy)return;
  if(k==='back'){S.agctx='event';save();agRender();return}
  const label=text||(agSuggest().find(x=>x[0]===k)||[,''])[1];
  S.chat=(S.chat||[]).concat([{who:'me',text:label}]);agBusy=true;save();agRender();
  setTimeout(()=>{agBusy=false;S.chat.push({who:'ai',html:agAnswer(k,label)});save();agRender()},reduceMotion()?200:900);
}
function agIntent(q){q=q.toLowerCase();
  if(S.agctx==='general')return /flow|apex/.test(q)?'flowapex':/data cloud/.test(q)?'dcwhat':'x';
  if(/walk|make it|can i make|late|pier|get to|next/.test(q))return S.phase==='onsite'?'route':'pack';
  if(/fix \d|things? on|overlap/.test(q))return 'clash';
  if(/fits? my plan|fit in|free time|find something|near me/.test(q))return S.phase==='before'?'buildwed':'near';
  if(/need a seat/.test(q))return 'reserve';
  if(/free|near|gap|bored|now/.test(q))return 'near';
  if(/overlap|clash|conflict/.test(q))return 'clash';
  if(/keynote|missed|recap of/.test(q))return 'missed';
  if(/seat|reserv/.test(q))return 'reserve';
  if(/summar|recap/.test(q))return S.phase==='after'?'recap':'missed';
  if(/follow|sponsor|partner/.test(q))return 'followup';
  if(/watch|record|learn/.test(q))return 'learn';
  if(/flow|apex/.test(q))return 'flowapex';
  return 'x'}
document.addEventListener('submit',e=>{if(e.target.id!=='agf')return;e.preventDefault();const q=$('#agq').value.trim();if(!q)return;$('#agq').value='';agAsk(agIntent(q),q)});
function openSearch(){spOpen=true;document.body.classList.add('spopen');const el=$('#sp');$('#spr').innerHTML=spResults();$('#q').value=S.q;el.classList.add('on');requestAnimationFrame(()=>el.classList.add('in'));setTimeout(()=>{try{$('#q').focus({preventScroll:true})}catch(e){}},60)}
function closeSearch(){if(!spOpen)return;spOpen=false;document.body.classList.remove('spopen');const el=$('#sp');el.classList.remove('in');try{$('#q').blur()}catch(e){}setTimeout(()=>el.classList.remove('on'),reduceMotion()?0:300)}
function renderSearch(){if(spOpen)$('#spr').innerHTML=spResults()}
/* Keep the search field and the Agentforce composer above the on-screen keyboard.
   Where the keyboard is reported, follow it exactly:
   - iOS Safari / WKWebView: the layout viewport stays put and the visual viewport shrinks (and may pan), so pin to visualViewport.offsetTop + height.
     iOS only fires the resize at the end of the keyboard animation, so we also poll for a moment after focus.
   - Android Chrome with interactive-widget=resizes-content: the page itself shrinks, so fixed bottom bars are already above the keyboard.
   - VirtualKeyboard API (Chromium) reports the keyboard rect directly.
   Inside an embedded frame (the artifact viewer) none of these report anything: the frame keeps its size and the keyboard just covers it.
   Then we estimate the keyboard from the screen height and lift the field to where the keyboard will start. A real signal always wins. */
const KB={base:innerHeight,focus:false,est:false,t:null,poll:0};
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const coarse=()=>matchMedia('(pointer:coarse)').matches;
try{if(navigator.virtualKeyboard)navigator.virtualKeyboard.addEventListener('geometrychange',kb)}catch(e){}
function kbTop(){ /* y (in layout-viewport px) where the keyboard starts, or null when no keyboard is known */
  const vv=window.visualViewport,lh=document.documentElement.clientHeight;
  try{const r=navigator.virtualKeyboard&&navigator.virtualKeyboard.boundingRect;if(r&&r.height>60)return {y:r.top,real:true}}catch(e){}
  if(vv&&vv.height<lh-80)return {y:vv.offsetTop+vv.height,real:true,vv:true};
  if(innerHeight<KB.base-80)return {y:innerHeight,real:true};
  if(KB.focus&&KB.est){const est=Math.min(innerHeight*.6,Math.round(screen.height*(isIOS?.45:.40)));return {y:innerHeight-est,real:false}}
  return null}
function kb(){const f=$('#spf'),ag=$('#ag'),k=kbTop(),bd=document.body;
  /* the keyboard went away but the field still has focus (iOS swipe-down, Android back): blur it so the field drops and loses its active state */
  if(k&&k.real)KB.real=true;
  else if(!k&&KB.real){KB.real=false;const a=document.activeElement;if(KB.focus&&a&&a.matches&&a.matches('#q,#agq')){a.blur();return}}
  if(k&&k.real&&KB.est){KB.est=false;bd.classList.remove('kbest')}
  bd.classList.toggle('kbopen',!!k);
  if(f){f.style.top='';f.style.bottom=''} /* the search field lives at the top now: it no longer rides on the keyboard */
  /* the results page keeps scrolling until its last item sits above the floating field, which sits above the keyboard */
  {const sp=$('#sp');if(sp){if(k){const lh=document.documentElement.clientHeight,cover=Math.max(0,lh-k.y);sp.style.paddingBottom=Math.round(cover+((f&&f.offsetHeight)||56)+34)+'px'}else sp.style.paddingBottom=''}}
  if(ag&&ag.classList.contains('on')){if(k){const top=k.vv?window.visualViewport.offsetTop:0;ag.style.top=top+'px';ag.style.height=Math.round(k.y-top)+'px';ag.style.bottom='auto'}else{ag.style.top='';ag.style.height='';ag.style.bottom=''}}}
if(window.visualViewport){visualViewport.addEventListener('resize',kb);visualViewport.addEventListener('scroll',kb)}
/* like iOS lists: dragging the results dismisses the keyboard, so the field drops back down and the whole list is reachable */
$('#sp').addEventListener('touchmove',()=>{const a=document.activeElement;if(a&&a.id==='q')a.blur()},{passive:true});
window.addEventListener('resize',()=>{if(!KB.focus)KB.base=innerHeight;kb()});
document.addEventListener('focusin',e=>{if(!e.target.matches('input[type=search],input[type=text],textarea,#q,#agq'))return;KB.focus=true;
  clearTimeout(KB.t);cancelAnimationFrame(KB.poll);const t0=performance.now();
  const loop=()=>{kb();if(performance.now()-t0<1200&&KB.focus)KB.poll=requestAnimationFrame(loop)};loop();
  /* no keyboard reported shortly after focus on a touch screen: we're in a frame that can't see it, so estimate */
  KB.t=setTimeout(()=>{if(KB.focus&&coarse()){const k=kbTop();if(!k||!k.real){KB.est=true;document.body.classList.add('kbest');kb()}}},450)});
document.addEventListener('focusout',e=>{if(!e.target.matches('input,textarea'))return;setTimeout(()=>{const a=document.activeElement;if(a&&a.matches&&a.matches('input,textarea'))return;KB.focus=false;KB.est=false;clearTimeout(KB.t);document.body.classList.remove('kbest');kb();setTimeout(kb,350)},60)});
document.addEventListener('focusin',e=>{if(e.target.matches('#q,#agq'))setTimeout(kb,300)});
document.addEventListener('focusout',e=>{if(e.target.matches('#q,#agq'))setTimeout(kb,120)});
