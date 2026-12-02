/* ---------- render ---------- */
let lastRenderTab=null;
function render(){
  $('#ntitle').textContent=TITLES[S.tab];
  const nu=unread().length;
  const gv=S.pview==='grid';
  {const pt=S.ptype||'sessions',dsx=false;$('#nacts').innerHTML=dsx?daySel():'';$('#nacts').classList.toggle('fav',dsx)}
  $('#demob').classList.toggle('hasnew',nu>0);
  /* The page's own control (Explore's type chips, Agenda's day picker) stays the same DOM node across renders:
     the rest of the page is rebuilt around it without detaching it, so its transitions keep running. */
  const segM=lastRenderTab===S.tab?segSnap($('#main')):{},btnM=lastRenderTab===S.tab?btnSnap($('#main')):{};
  {const html={today,program,plan,map:mapView,saved}[S.tab](),M=$('#main'),prev=lastRenderTab;lastRenderTab=S.tab;
   const ksel=S.tab==='program'?'.typerow':S.tab==='plan'?'.dayrow':'.__none__',keep=prev===S.tab?M.querySelector(':scope>'+ksel):null;
   const tmp=document.createElement('div');tmp.innerHTML=html;const nk=keep&&tmp.querySelector(':scope>'+ksel);
   if(keep&&nk){const kids=[...tmp.childNodes],idx=kids.indexOf(nk);
     [...M.childNodes].forEach(n=>{if(n!==keep)n.remove()});kids.slice(0,idx).forEach(n=>M.insertBefore(n,keep));kids.slice(idx+1).forEach(n=>M.appendChild(n));
     if(ksel==='.typerow')syncTypeChips(keep);else if(ksel==='.dayrow')syncDayChips(keep,S.day);
     else{[...keep.querySelectorAll(':scope>button')].forEach((bt,i)=>{const f=nk.querySelectorAll(':scope>button')[i];if(f){bt.className=f.className;bt.innerHTML=f.innerHTML;bt.setAttribute('aria-pressed',f.getAttribute('aria-pressed'));bt.setAttribute('aria-label',f.getAttribute('aria-label')||'')}});segPlace(keep,true)}}
   else M.innerHTML=html}
  segRestore($('#main'),segM);btnPlay($('#main'),btnM);
  secWrap($('#main'));
  const n=attnCount();
  /* OWNER RULE: five tabs, Ask Agentforce is the middle one (no Agentforce bar). Search sits top right. */
  $('#tabs').innerHTML=[['today',AG_SCHED?'My Event':'Home','home'],['program','Program','list'],['ag','Agentforce','orb'],['plan','Planner','cal'],['map','Map','map']].map(([k,l,i])=>k==='ag'?`<button class="tab tabag" data-act="agopen" aria-label="Ask Agentforce"><span class="astro" aria-hidden="true"><i class="al"></i><i class="af"></i><i class="ar"></i></span>${l}</button>`:`<button class="tab" data-act="tab" data-id="${k}"${S.tab===k?' aria-current="page"':''}>${ic(i,25,k==='saved'&&S.tab===k,S.tab===k?2.2:1.8)}${l}${k==='plan'&&n?`<span class="dot" aria-label="${n} to fix">${n}</span>`:''}</button>`).join('');
  /* floating Block Time / Add Sessions bar parked for now (fabHTML kept); set SHOW_FAB to bring it back */
  const SHOW_FAB=false;$('#fab').innerHTML=SHOW_FAB&&S.tab==='plan'?fabHTML():'';document.body.classList.toggle('hasfab',SHOW_FAB&&S.tab==='plan');
  $('#agh').textContent=accHint();
  document.documentElement.classList.toggle('snap',S.tab==='today');
  {const un=unread().length;$('#hbar .hbt').textContent='Harbor Summit ’26';$('#hprof').innerHTML=ME.i+(un?`<span class="pdot" aria-hidden="true"></span>`:''); /* a plain dot, only shown once the stack is out of view (see .stackaway) */document.body.classList.toggle('ontoday',S.tab==='today');document.body.classList.toggle('onplan',S.tab==='plan');$('#hprof').setAttribute('aria-label','Profile and event info'+(un?', '+un+' new notifications':''))}
  {const un=unread().length;$('#npill').innerHTML=`<span class="bdot">${ic('bell',18)}</span>${un} new`;$('#npill').setAttribute('aria-label',un+' new notifications. Open notifications')}
  renderSheet();renderDP();renderNC();renderSearch();renderPill();onScroll();hsInit();agRender();pzInit();tjUpdate();qsUpdate(false);nowjUpdate();
}
function go(tab){setTimeout(agHint,700);document.body.classList.remove('tbmin','agbig');if(agOpen)agCloseFn();if(spOpen)closeSearch();if(ncOpen){ncOpen=false;document.body.classList.remove('ncopen');$('#nc').classList.remove('on','in')}S.tab=tab;save();if(location.hash!=='#'+tab)try{history.replaceState(null,'','#'+tab)}catch(e){}render();window.scrollTo(0,0)}
let lastY=0,lastT=0,acc=0,lastInput=0;
['wheel','touchmove','keydown','pointermove'].forEach(ev=>addEventListener(ev,e=>{if(ev!=='pointermove'||e.buttons)lastInput=performance.now()},{passive:true,capture:true}));
/* Tab bar minimise with hysteresis: it only changes after a deliberate scroll (enough distance in one direction, or a fast flick) */
const TB_DOWN=64,TB_UP=48,TB_VEL=1.1;
function tbUpdate(){
  /* scrubbing with the quick-scroll grip is not a scroll gesture: the nav keeps its state, otherwise expanding it moves the track and the list jumps */
  if(qsDrag){lastY=window.scrollY;lastT=performance.now();acc=0;return}
  const y=window.scrollY,now=performance.now(),dy=y-lastY,dt=Math.max(1,now-lastT),v=dy/dt,max=document.documentElement.scrollHeight-innerHeight,b=document.body;lastY=y;lastT=now;
  if(y<24||max<160){b.classList.remove('tbmin');acc=0;return}
  if(agBigUpdate(y,max)){acc=0;return}
  if(typeof snapping!=='undefined'&&snapping)return;
  if(dy===0)return;
  /* like iOS: the bar only expands on a scroll up the user makes. Rubber-banding at the bottom edge or a snap settling isn't one. */
  if(dy<0&&(y>max||y-dy>max+.5||performance.now()-lastInput>900))return;
  if(Math.sign(dy)!==Math.sign(acc))acc=0;acc+=dy;
  const min=b.classList.contains('tbmin');
  if(false&&!min&&(acc>TB_DOWN||v>TB_VEL)){b.classList.add('tbmin');acc=0;const ag=$('#agacc');ag&&ag.classList.remove('hint')}
  else if(min&&(acc<-TB_UP||v<-TB_VEL)){b.classList.remove('tbmin');acc=0}}

/* contextual prompts for the grown bar: the tab's own question first, then the event ones */
function agPrompts(){const h=accHint(),hk=agIntent(h),L=hk==='x'?[]:[[hk,h]];agSuggest().forEach(x=>{if(x[0]!=='back'&&L.length<3&&!L.some(y=>y[0]===x[0]))L.push(x)});return L.slice(0,3)}
function renderAgPr(){const el=$('#agpr');if(!el)return;el.innerHTML=agPrompts().map(([k,l])=>`<button class="press" data-act="agpr" data-id="${k}" data-q="${esc(l)}">${ic('spark',16,false,2.2)}<span>${esc(l)}</span></button>`).join('')}
let agBigAt=0;const AG_BIG=false; /* the grown bar with prompts is parked: those prompts now live at the bottom of the session page */
function agBigUpdate(y,max){const b=document.body,can=AG_BIG&&max>160&&!b.classList.contains('spopen')&&!b.classList.contains('ncopen')&&!b.classList.contains('agopen')&&!b.classList.contains('dpopen');
  if(can&&y>=max-4&&performance.now()-lastInput<900){if(false&&!b.classList.contains('agbig')){renderAgPr();b.classList.add('agbig');b.classList.remove('tbmin');$('#agacc').classList.remove('hint');agBigAt=performance.now()}return true}
  if(b.classList.contains('agbig')&&(y<max-60||!can))b.classList.remove('agbig');
  return b.classList.contains('agbig')}
function stuckUpdate(){let any=false;const L=[...document.querySelectorAll('#main .sech,#main .gh')];let last=null;L.forEach(h=>{const r=h.getBoundingClientRect();const st=r.top<=(parseFloat(getComputedStyle(h).top)||0)+0.5&&window.scrollY>10;if(st)last=h;h.classList.remove('stuck');h.classList.toggle('stk',st)});if(last){last.classList.add('stuck');any=true}document.body.classList.toggle('hstuck',any);}
/* Home has two resting points: hero + notifications (top), and hero + your day (content tucked under the hero). A swipe between them settles on one. */
let snapT=null,snapDir=0,snapLast=0,snapping=false;
function homeSnap(){if(S.tab!=='today'||snapping)return;const hb=$('#homebody'),hero=$('.ehero');if(!hb||!hero)return;
  const stop=hb.getBoundingClientRect().top+scrollY-$('#hbar').offsetHeight;const y=scrollY;if(y<=2||y>=stop-2)return;
  snapping=true;window.scrollTo({top:snapDir>=0?stop:0,behavior:reduceMotion()?'auto':'smooth'});setTimeout(()=>snapping=false,450)}
/* snapping is native CSS scroll-snap (smooth, follows momentum); no JS settle */
/* Rule: never leave a section header half pushed out at the top. When a scroll comes to rest while one sticky
   header is being pushed off by the next section, finish the move in the direction you were dragging:
   dragging up (content moving up) brings the next section's header to the top; dragging down restores the current one.
   One smooth eased glide; any new touch or wheel takes over immediately. */
let secDir=0,secY=0,secT=null,secTouch=false,secAnim=0;
function secSnapCheck(){if(performance.now()<(window.__noSnapUntil||0))return;
  if(secTouch||qsDrag||secAnim||S.tab==='today'||sheet||document.body.classList.contains('dpopen')||document.body.classList.contains('agopen')||document.body.classList.contains('spopen')||document.body.classList.contains('ncopen'))return;
  const L=[...document.querySelectorAll('#main .sech')].filter(h=>h.offsetParent);const max=document.documentElement.scrollHeight-innerHeight;
  for(let i=0;i<L.length;i++){const h=L[i],r=h.getBoundingClientRect(),T=parseFloat(getComputedStyle(h).top)||0,d=T-r.top;
    if(d<=2||r.bottom<=T+4)continue; /* not displaced, or already gone */
    const nx=L.slice(i+1).find(x=>x.getBoundingClientRect().top>r.top);
    let delta=secDir>=0&&nx?nx.getBoundingClientRect().top-(parseFloat(getComputedStyle(nx).top)||0):-d;
    const to=Math.max(0,Math.min(max,scrollY+delta));if(Math.abs(to-scrollY)<2)return;secGlide(to);return}}
function secGlide(to){const from=scrollY,D=reduceMotion()||window.__snapNow?0:Math.min(420,220+Math.abs(to-from)*.6);if(!D){window.scrollTo(0,to);return}
  const t0=performance.now();const stop=()=>{cancelAnimationFrame(secAnim);secAnim=0};
  const step=now=>{const p=Math.min(1,(now-t0)/D),e=1-Math.pow(1-p,3);window.scrollTo(0,from+(to-from)*e);if(p<1)secAnim=requestAnimationFrame(step);else secAnim=0};
  secAnim=requestAnimationFrame(step);['touchstart','wheel'].forEach(ev=>addEventListener(ev,stop,{once:true,passive:true}))}
addEventListener('touchstart',()=>{secTouch=true;clearTimeout(secT)},{passive:true});
addEventListener('touchend',()=>{secTouch=false;clearTimeout(secT);secT=setTimeout(secSnapCheck,160)},{passive:true});
addEventListener('touchcancel',()=>{secTouch=false},{passive:true});
addEventListener('scroll',()=>{const y=scrollY,dy=y-secY;secY=y;if(secAnim)return; /* track position during a glide too, so the next drag's direction is measured from where the glide ended */if(Math.abs(dy)>.5)secDir=Math.sign(dy);clearTimeout(secT);secT=setTimeout(secSnapCheck,160)},{passive:true});
function onScroll(){tbUpdate();stuckUpdate();
  {const hb=$('#homebody'),nb=$('#nav').getBoundingClientRect().bottom;
   if(hb&&$('.ehero')){const hbH=$('#hbar').offsetHeight,heroB=$('.ehero').getBoundingClientRect().bottom;const show=heroB<hbH+30;document.body.classList.toggle('hbar',show);$('#hbar').setAttribute('aria-hidden',show?'false':'true');document.body.classList.toggle('scrolled',show);document.body.classList.toggle('herocov',heroB<hbH+90)}
   else{document.body.classList.toggle('scrolled',window.scrollY>40);document.body.classList.remove('herocov','hbar')}}
  const nl=$('#nlayer'),hb=$('#homebody');let rec=false;
  if(nl&&hb){const nb0=$('#nav').getBoundingClientRect().bottom,h=nl.offsetHeight||1,cov=Math.min(1,Math.max(0,(nl.getBoundingClientRect().bottom-hb.getBoundingClientRect().top)/h));
    if(!reduceMotion())nl.style.transform=`scale(${1-.08*cov}) translateY(${cov*10}px)`;nl.style.opacity=String(1-.75*cov);nl.style.visibility=cov>=.98?'hidden':'';nl.style.pointerEvents=cov>.3?'none':'';rec=cov>.6}
  const un=unread().length;document.body.classList.toggle('npill',rec&&un>0);
  document.body.classList.toggle('stackaway',!(nl&&hb)||rec||!$('#nlayer .nstack'));$('#npill').tabIndex=rec&&un>0?0:-1;
  const sg=$('#main .segc.days2'),nb=$('#nav').getBoundingClientRect().bottom;
  const vt=$('#main .phead .vt');document.body.classList.toggle('vtpin',!!vt&&vt.getBoundingClientRect().bottom<nb-4);
  const fs=$('#main .lthd .favsw, #main .lthd .dsel');document.body.classList.toggle('favpin',!!fs&&fs.getBoundingClientRect().bottom<nb-4);
  const pk=S.tab==='program'?$('#main .typerow'):(sg||$('#main .dayrow'));
  /* chip rows (Explore types, Agenda days) stay pinned under the nav, so the pill menu is no longer needed for them */
  /* Explore and Planner: no condensed top nav. The large title itself stays pinned where it is, with the chips under it */
  {const big=S.tab==='program'||S.tab==='plan',h=big&&$('#main>h1.lt'),bs=document.body.style;document.body.classList.toggle('bigtitle',!!h);
   if(h&&!h.dataset.y){h.style.position='static';h.dataset.y=Math.round(h.getBoundingClientRect().top+scrollY);h.style.position='';bs.setProperty('--ltTop',h.dataset.y+'px');bs.setProperty('--ltH',h.offsetHeight+'px')}
   /* the pinned spot of a section header is exactly where the first one rests, so a header never shifts when it starts to stick */
   /* measured as an offset from the chip row: the first header right under the chips sets it (Explore); a page whose first header sits far
      down (Planner's "Favorite Demos" under the timeline) reuses that offset instead of pinning its header mid-screen */
   const f=h&&$('#main .sech'),tr=h&&$('#main .typerow');if(f&&tr&&!f.dataset.y){const p=f.style.position,q=tr.style.position;f.style.position='static';tr.style.position='static';
     const gap=f.getBoundingClientRect().top-tr.getBoundingClientRect().bottom;f.style.position=p;tr.style.position=q;f.dataset.y='1';
     if(gap>-90&&gap<40)window.__sechGap=gap;const g=window.__sechGap??-34;
     bs.setProperty('--sechTop',(parseFloat(getComputedStyle(tr).top)+tr.offsetHeight+g)+'px')}}
  {const tr=$('#main .typerow');document.body.classList.toggle('haschips',!!tr);document.body.classList.toggle('chipstuck',!!tr&&tr.getBoundingClientRect().top<=(document.body.classList.contains('bigtitle')?parseFloat(getComputedStyle(tr).top)+1:nb+2)&&scrollY>10)}
  const show=!$('#main .typerow')&&!!pk&&pk.getBoundingClientRect().bottom<nb-4;
  if(show!==document.body.classList.contains('dpill')){document.body.classList.toggle('dpill',show);$('#dpill').tabIndex=show?0:-1}
}
const dSub=d=>{const st=dayState(d);return st==='now'?'Today':st==='past'?'':(S.phase==='onsite'&&d===3?'Tomorrow':'Day '+d)};
function renderPill(){
  if(S.tab==='program'){const ty=S.ptype||'sessions',l=(PTYPES.find(x=>x[0]===ty)||PTYPES[0])[1],n=(ty==='sessions'||ty==='demos')?flN():0;
    $('#dpill').innerHTML=`<span>${l}</span>${chipFav(ty)&&S.fo[ty]?`<span style="color:var(--heart);display:inline-flex">${ic('star',15,true,2.2)}</span>`:''}${n?`<span class="flb2">${n}</span>`:''}${ic('chevd',16,false,2.4)}`;$('#dpill').setAttribute('aria-label',`Showing ${l}${n?', '+n+' filters':''}. Change`);return}
  if(S.tab==='program'&&S.xall){$('#dpill').innerHTML=`<span>All days</span>${ic('chevd',16,false,2.4)}`;$('#dpill').setAttribute('aria-label','Day: all days. Change day');return}const d=S.day,st=dayState(d),n=S.tab==='plan'?open(d).length+cancelledIn(d).length:0;
  $('#dpill').innerHTML=`${st==='now'?'<span class="nd"></span>':''}<span style="${st==='now'?'color:var(--ac)':st==='past'?'color:var(--mu)':''}">${dshort(d)}</span>${n?`<span class="dot">${n}</span>`:''}${ic('chevd',16,false,2.4)}`;
  $('#dpill').setAttribute('aria-label','Day: '+dname(d)+', '+dSub(d)+'. Change day')}
function openDM(){
  if(S.tab==='program'){const ty=S.ptype||'sessions',f=ty==='sessions'||ty==='demos',n=f?flN():0;document.body.classList.add('dmr');
    $('#dmlist').innerHTML=PTYPES.map(([k,l])=>`<button role="menuitemradio" aria-checked="${ty===k}" data-act="tmpick" data-id="${k}"><span style="font-weight:${ty===k?700:500}">${l}</span>${ty===k?ic('check',18,false,2.6):''}</button>`).join('')
      +(chipFav(ty)?`<div class="msep" role="separator"></div><button role="menuitemcheckbox" aria-checked="${!!S.fo[ty]}" data-act="tmfav"><span style="font-weight:500">Only Favorites</span>${ic('star',18,!!S.fo[ty],2.2)}</button>`:'')
      +(f?`${chipFav(ty)?'':'<div class="msep" role="separator"></div>'}<button role="menuitem" data-act="tmfilters"><span><span style="font-weight:500">Filters</span><span class="sub2">${n?n+' active':'None'}</span></span>${ic('filter',18,false,2.2)}</button>`:'');
    $('#dm').classList.add('on');return}
const ax=S.tab==='program',sd=S.day;document.body.classList.toggle('dmr',ax);$('#dmlist').innerHTML=(ax?`<button role="menuitemradio" aria-checked="${!!S.xall}" data-act="dmpick" data-id="0"><span><span style="font-weight:${S.xall?700:500}">All days</span><span class="sub2">Dec 8–10</span></span>${S.xall?ic('check',18,false,2.6):''}</button>`:'')+(ax&&S.xall?(S.day=-1,''):'')+[1,2,3].map(d=>{const st=dayState(d),n=S.tab==='plan'?open(d).length+cancelledIn(d).length:0;return `<button role="menuitemradio" aria-checked="${S.day===d}" data-act="dmpick" data-id="${d}"><span><span style="font-weight:${S.day===d?700:500}">${dname(d)}</span><span class="sub2${st==='now'?' now':''}">${dSub(d)}${n?' · '+n+' to fix':''}</span></span>${S.day===d?ic('check',18,false,2.6):''}</button>`}).join('');S.day=sd;$('#dm').classList.add('on')}
const closeDM=()=>$('#dm').classList.remove('on');
window.addEventListener('scroll',onScroll,{passive:true});
