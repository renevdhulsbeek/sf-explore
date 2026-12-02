/* ---------- session detail page: morph from the tapped card, title carried across ---------- */
let dpId=null,dpStack=[],dpSrc=null,dpBusy=false;
const EASE='cubic-bezier(.2,.9,.25,1)';
/* Speaker detail page (its own page with a back button, like a session) */
function spkPage(n){const p=spk().find(x=>x.n===n)||{n,r:'',c:0};const L=BASE.map(b=>sess(b.id)).filter(x=>x.sp.some(y=>y[0]===n)).sort((a,b)=>a.d-b.d||a.s-b.s);
  const tr=[...new Set(L.map(x=>x.tr).filter(x=>x!=='Keynote'))];
  return `<div class="spkhero">${ph(n,'hero')}</div><h2 class="dpt" style="text-align:center">${esc(n)}</h2><p class="m" style="text-align:center;margin-top:0">${esc(p.r)}</p>
  <p class="plain ptext pdesc">${esc(n.split(' ')[0])} is speaking ${L.length} time${L.length===1?'':'s'} at Harbor Summit${tr.length?', on '+tr.join(' and '):''}. ${spkNext(n).replace(/<[^>]+>/g,'')}.</p>
  <p class="gh">Sessions</p><div class="grp">${L.map(x=>sessCard(x,{v:'list',day:true})).join('')}</div>`}
/* Rule: everything you can open (session, demo, speaker, sponsor) opens as a full detail page with the same anatomy:
   title, a tappable location line that jumps to the Location card, plain description, then related things. */
const locCard=(v,sub)=>`<p class="gh" id="dploc">Location</p><button class="loccard press" data-act="venue" data-id="${v}"><div class="locmap">${bigMap(null,v,v,'')}</div><div class="locrow"><span class="grow"><span class="t" style="display:block;font-size:16px">${V[v].n}</span><span class="m" style="display:block;margin:0">${esc(sub)}</span></span>${chev()}</div></button>`;
const locJump=txt=>`<button class="locl press" data-act="locjump" aria-label="Location: ${esc(txt)}. Show on the map">${ic('pin',16,false,2.4)}<span>${esc(txt)}</span>${ic('chevd',14,false,2.6)}</button>`;
/* ---------- demo visits: a demo has no booking, but you can plan a visit; it's a block in your plan (S.blocks, with .demo) ---------- */
const dvOf=id=>S.blocks.find(b=>b.demo===id);
/* the free stretches while the demo is open, ignoring your own visit (so "change time" can offer the stretch it sits in) */
const dvArr=(f,d)=>{const w=f.v&&f.v!==d.v?walk(f.v,d.v):0;return w?Math.ceil((f.a+w)/5)*5:f.a};
function dvFits(d,bid){const keep=S.blocks;if(bid)S.blocks=S.blocks.filter(x=>x.id!==bid);let F;try{F=demoFits(d)}finally{S.blocks=keep}return F.filter(f=>f.b-dvArr(f,d)>=15)}
const dvWalk=(f,d)=>f.v?(()=>{const w=walk(f.v,d.v);return w?w+' min walk from '+V[f.v].s:'same building'})():'';
function dvSection(d){const P=dvOf(d.id),F=dvFits(d);
  const fitCard=f=>`<button class="dvc press" data-act="dvplan" data-id="${d.id}" data-day="${f.day}" data-a="${f.a}">${tile('b','clock')}<span class="grow"><span class="t">${tspan(f.a,f.b)}</span><span class="m">${dshort(f.day)} · ${f.b-f.a} min free${f.v?' · '+dvWalk(f,d):''}</span></span><span class="btn sm s dvb">${P?'Move Here':'Plan Visit'}</span></button>`;
  let h='';
  if(P){const past=S.phase==='after'||(S.phase==='onsite'&&(P.day<2||(P.day===2&&P.end<=S.clock)));
    h+=`<p class="gh" id="dpfits">Your Visit</p><div class="dvc dvon"><div class="dvtop">${tile('g','check')}<span class="grow"><span class="t">${tspan(P.start,P.end)}</span><span class="m">${dname(P.day)} · ${past?'Visited':'In your Planner'}</span></span></div>${past?'':`<div class="dvacts"><button class="btn sm press" data-act="dvchange" data-id="${d.id}">${ic('clock',16,false,2.4)}Change Time</button><button class="btn sm s press" data-act="dvremove" data-id="${d.id}">Remove</button></div>`}</div>`;
    if(F.length&&!past)h+=`<p class="gh">Other Times That Fit</p><div class="dvl">${F.map(fitCard).join('')}</div>`;
    return h}
  return `<p class="gh" id="dpfits">When It Fits</p>`+(F.length?`<div class="dvl">${F.map(fitCard).join('')}</div>`:`<p class="foot">No free time in your agenda while it’s open${S.phase==='onsite'?' for the rest of the event':''}.</p>`)}
/* the plan-a-visit sheet: pick the free stretch, how long, and when to start */
function shVisit(a){const d=DEMOS.find(x=>x.id===a.id);if(!d)return null;const P=dvOf(d.id);const F=dvFits(d,P&&P.id);
  if(!F.length)return ['Plan a Visit',`<h2>${esc(d.t)}</h2><p class="foot">No free time in your agenda while it’s open.</p>`];
  let fi=F.findIndex(f=>f.day===a.day&&a.a>=f.a&&a.a<f.b);if(fi<0)fi=0;const f=F[fi];
  const ar=dvArr(f,d),lens=[15,20,30,45].filter(n=>n<=f.b-ar);let len=lens.includes(a.len)?a.len:(lens.includes(20)?20:lens[lens.length-1]);
  const starts=[];for(let x=ar;x+len<=f.b;x=x%15?Math.ceil(x/15)*15:x+15)starts.push(x);if(starts[starts.length-1]!==f.b-len)starts.push(f.b-len);
  const st=starts.includes(a.st)?a.st:starts[0];Object.assign(a,{day:f.day,a:f.a,len,st});
  const ch=(k,v,on,l)=>`<button class="dvch press" data-act="dvset" data-k="${k}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
  return [P?'Change Visit':'Plan a Visit',`<div class="chips">${bdg('Demo')}<span class="chip">${d.tr}</span></div><h2>${esc(d.t)}</h2><p class="when">${V[d.v].s} · ${esc(d.rm)}</p>
   <p class="dvlab">When</p><div class="dvchs">${F.map((x,i)=>ch('f',i,i===fi,`${dshort(x.day)} · ${tspan(x.a,x.b)}`)).join('')}</div>
   <p class="dvlab">How long</p><div class="segc">${lens.map(n=>`<button class="press" data-act="dvset" data-k="len" data-v="${n}" aria-pressed="${n===len}">${n} min</button>`).join('')}</div>
   <p class="dvlab">Start at</p><div class="dvchs">${starts.map(x=>ch('st',x,x===st,t(x))).join('')}</div>
   <div class="dvsum">${ic('cal',18,false,2.2)}<span class="grow"><b>${dname(f.day)} · ${tspan(st,st+len)}</b><span class="m">${f.v?dvWalk(f,d).replace(/^s/,'S')+'. ':''}Shows in your Planner; change or remove it any time.</span></span></div>
   <button class="btn w press" data-act="dvsave" data-id="${d.id}">${P?'Move Visit':'Add to Planner'}</button>`]}
function demoPage(d){const sv=S.saved.includes(d.id);const more=DEMOS.filter(x=>x.id!==d.id&&x.tr===d.tr);
  let h=`<div class="chips">${bdg('Demo')}<span class="chip">${d.tr}</span></div><h2 class="dpt">${d.t}</h2><p class="when">Open ${tspan(d.s,d.e)} ${TZA} · ${d.days.map(dshort).join(', ')}</p>${locJump(V[d.v].n+' · '+d.rm)}
  <div class="acts" style="margin-top:14px"><button class="press btn s icb favb" data-ak="fav" data-act="save" data-id="${d.id}" aria-pressed="${sv}" aria-label="${sv?'Remove from Favorites':'Add to Favorites'}">${ic('star',22,sv)}</button></div>
  <div class="moment free mini"><div class="mfoot agnote"><span class="orb xs" aria-hidden="true"></span><div><p class="m">No booking needed. Drop in when it suits you, or plan a visit below so it shows in your Planner.</p></div></div></div>
  ${dvSection(d)}
  <p class="plain ptext pdesc">${d.x}</p>${locCard(d.v,d.rm)}`;
  if(more.length)h+=`<p class="gh">More Demos</p><div class="grp">${more.map(x=>`<button class="rw" data-act="info" data-id="${x.id}"><span class="grow"><span class="t" style="display:block;font-size:16px">${x.t}</span><span class="m" style="display:block">${V[x.v].s} · ${x.rm}</span></span>${chev()}</button>`).join('')}</div>`;
  h+=`<p class="gh">More Like This</p><div class="tagrow"><button class="tagbtn press" data-act="tagopen" data-id="${esc(d.tr)}">${esc(d.tr)}<span class="m">sessions</span>${chev()}</button></div>`;
  return h}
function sponPage(x){const dm=DEMOS.filter(d=>d.tr===x.tr);
  let h=`<div class="spkhero">${lgo(x.n,'hero')}</div><div class="chips" style="justify-content:center"><span class="chip">${x.tier} sponsor</span><span class="chip">${x.tr}</span></div><h2 class="dpt" style="text-align:center">${x.n}</h2><div style="text-align:center">${locJump(V[x.v].n+' · '+x.booth)}</div>
  <div class="row" style="margin-top:14px"><button class="btn press" style="flex:1" data-ak="fu" data-act="fu" data-id="${x.id}">${S.fu[x.id]?'Follow-Up Requested':'Request Follow-Up'}</button></div>
  <p class="plain ptext pdesc">${x.x}</p>${locCard(x.v,x.booth)}`;
  if(dm.length)h+=`<p class="gh">Demos on ${x.tr}</p><div class="grp">${dm.map(d=>`<button class="rw" data-act="info" data-id="${d.id}"><span class="grow"><span class="t" style="display:block;font-size:16px">${d.t}</span><span class="m" style="display:block">${V[d.v].s} · ${d.rm}</span></span>${chev()}</button>`).join('')}</div>`;
  h+=`<p class="gh">More Like This</p><div class="tagrow"><button class="tagbtn press" data-act="tagopen" data-id="${esc(x.tr)}">${esc(x.tr)}<span class="m">sessions</span>${chev()}</button></div>`;
  return h}
function dpFill(id){
  {const d=DEMOS.find(y=>y.id===id);if(d){const sv=S.saved.includes(id);$('#dpb').innerHTML=demoPage(d);$('#dpbt').textContent=d.t;$('#dptr').innerHTML=`<button class="gb glass press dpfav" data-ak="dpfav" data-act="save" data-id="${id}" aria-pressed="${sv}" aria-label="${sv?'Remove from Favorites':'Add to Favorites'}" tabindex="-1">${ic('star',17,sv)}</button>`;dpScroll();return}}
  {const x=SPON.find(y=>y.id===id);if(x){$('#dpb').innerHTML=sponPage(x);$('#dpbt').textContent=x.n;$('#dptr').innerHTML='';dpScroll();return}}
  if(id.startsWith('spk:')){const n=id.slice(4);$('#dpb').innerHTML=spkPage(n);$('#dpbt').textContent=n;$('#dptr').innerHTML='';dpScroll();return}
  const s=sess(id),sv=S.saved.includes(id);
  const [,body]=shDetail(id);
  $('#dpb').innerHTML=body.replace(/<h2>/,'<h2 class="dpt">');
  $('#dpbt').textContent=s.t;
  $('#dptr').innerHTML=`<button class="gb glass press dpfav" data-ak="dpfav" data-act="save" data-id="${id}" aria-pressed="${sv}" aria-label="${sv?'Remove from Favorites':'Add to Favorites'}" tabindex="-1">${ic('star',17,sv)}</button>`;
  dpScroll();
}
function renderDP(){if(!dpId)return;const el=$('#dp'),st=el.scrollTop,bm=btnSnap(el);dpFill(dpId);el.scrollTop=st;btnPlay(el,bm)}
/* the visible card a session came from (or will return to) */
function dpCard(id,el){
  let c=el&&el.isConnected&&el.closest('.sc,.ev,.rw,.carit,.ncard,.al,.altit');
  if(!c||!c.isConnected){c=[...document.querySelectorAll(`[data-lp="${id}"],.ev[data-id="${id}"]`)].find(x=>{if(x.closest('#dp'))return false;const r=x.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight})}
  if(!c)return null;const r=c.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return null;return c}
const dpTitleEl=c=>c&&(c.querySelector('.scn')||c.querySelector('.evt,.t'));
function dpClip(r,rad){return `inset(${Math.max(0,r.top)}px ${Math.max(0,innerWidth-r.right)}px ${Math.max(0,innerHeight-r.bottom)}px ${Math.max(0,r.left)}px round ${rad}px)`}
function titleFlip(from,to,fwd){
  /* move the page title from where the card title sits; scale by font size so the text reads as the same object */
  const fr=from.getBoundingClientRect(),tr=to.getBoundingClientRect();
  const k=parseFloat(getComputedStyle(from).fontSize)/parseFloat(getComputedStyle(to).fontSize);
  const a=`translate(${fr.left-tr.left}px,${fr.top-tr.top}px) scale(${k})`;
  return to.animate(fwd?[{transform:a},{transform:'none'}]:[{transform:'none'},{transform:a}],{duration:fwd?460:380,easing:EASE,fill:'both'});
}

/* iOS navigation stack: pushing slides the new page in OVER the current one (which drifts left and dims underneath);
   popping slides the top page off to the right, revealing the one below. A frozen copy plays the page that isn't live. */
function dpGhost(z){const p=$('#dp'),g=document.createElement('div');g.className='dpage on dpghost';g.setAttribute('aria-hidden','true');g.style.zIndex=z;
  const c=p.querySelector('.dpin').cloneNode(true);c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));g.appendChild(c);
  g.classList.toggle('dpscr',p.classList.contains('dpscr'));g.classList.toggle('favout',p.classList.contains('favout'));document.body.appendChild(g);g.scrollTop=p.scrollTop;return g}
function openDP(id,el){
  if(dpBusy)return;
  if(sheet)closeSheet();
  if(dpId){ /* push onto the stack */
    dpStack.push(dpId);dpId=id;const p=$('#dp');
    if(reduceMotion()){dpFill(id);p.scrollTop=0;p.classList.remove('dpscr');dpScroll();return}
    const under=dpGhost(59);dpBusy=true;dpFill(id);p.scrollTop=0;p.classList.remove('dpscr');dpScroll();
    under.animate([{transform:'none',filter:'brightness(1)'},{transform:'translateX(-24%)',filter:'brightness(.92)'}],{duration:380,easing:EASE,fill:'forwards'});
    p.animate([{transform:'translateX(100%)'},{transform:'none'}],{duration:380,easing:EASE}).onfinish=()=>{under.remove();dpBusy=false};
    $('#dpb').animate(BLUR_IN,{duration:200,delay:120,easing:SW_EASE,fill:'backwards'});
    return}
  const p=$('#dp');dpId=id;dpStack=[];dpFill(id);p.scrollTop=0;p.classList.remove('dpscr');
  const c=dpCard(id,el);dpSrc=c;
  p.classList.add('on');document.body.classList.add('dpopen');p.scrollTop=0;dpScroll();
  if(reduceMotion()){return}
  dpBusy=true;
  /* Rule: a page with a back button always enters from the right and leaves to the right (iOS push/pop).
     The page underneath drifts a little to the left, and the new page's content resolves with the blur reveal. */
  p.animate([{transform:'translateX(100%)'},{transform:'none'}],{duration:380,easing:EASE});
  $('#main').animate([{transform:'none'},{transform:'translateX(-24%)',opacity:.6}],{duration:380,easing:EASE});
  $('#dpb').animate(BLUR_IN,{duration:200,delay:120,easing:SW_EASE,fill:'backwards'}); /* the page content resolves as one, quickly; no per-element stagger */
  setTimeout(()=>{dpBusy=false},390);
}
const BLUR_IN=[{filter:'blur(10px)',opacity:0},{filter:'blur(0)',opacity:1}];
const BLUR_OUT=[{filter:'blur(0)',opacity:1},{filter:'blur(10px)',opacity:0}];
/* a fixed-position copy of a title, typeset exactly like the original */
function dpClone(el){const r=el.getBoundingClientRect(),cs=getComputedStyle(el),d=document.createElement('div');d.className='dpclone';d.setAttribute('aria-hidden','true');d.textContent=el.textContent;
  Object.assign(d.style,{left:r.left+'px',top:r.top+'px',width:Math.ceil(r.width)+1+'px',font:cs.font,letterSpacing:cs.letterSpacing,lineHeight:cs.lineHeight,color:cs.color,textAlign:cs.textAlign,display:'block'});
  document.body.appendChild(d);return d}
function closeDP(instant){
  if(!dpId||dpBusy&&!instant)return;const p=$('#dp');
  if(dpStack.length&&!instant){ /* pop: the top page slides off to the right, revealing the one below */
    const prev=dpStack.pop();dpId=prev;
    if(reduceMotion()){dpFill(prev);p.scrollTop=0;p.classList.remove('dpscr');dpScroll();return}
    const top=dpGhost(61);dpBusy=true;dpFill(prev);p.scrollTop=0;p.classList.remove('dpscr');dpScroll();
    const from=p.style.transform;p.style.transform='';
    top.animate([{transform:from||'none'},{transform:'translateX(100%)'}],{duration:320,easing:EASE,fill:'forwards'}).onfinish=()=>{top.remove();dpBusy=false};
    p.animate([{transform:'translateX(-24%)',filter:'brightness(.92)'},{transform:'none',filter:'brightness(1)'}],{duration:320,easing:EASE});
    return}
  const id=dpId;dpId=null;dpStack=[];
  const done=()=>{p.classList.remove('on','edge');p.style.transform='';document.body.classList.remove('dpopen');if(dpSrc)dpSrc.style.visibility='';document.querySelectorAll('[style*="visibility: hidden"]').forEach(x=>{if(x.matches('.sc,.ev,.rw,.carit,.ncard,.al,.altit,.scn,.t,.evt'))x.style.visibility=''});dpSrc=null;dpBusy=false};
  if(instant||reduceMotion()){done();return}
  dpBusy=true;
  const fromX=p.style.transform;
  if(fromX){ /* finishing an edge swipe: keep sliding out */
    p.style.transform='';p.animate([{transform:fromX},{transform:'translateX(100%)'}],{duration:300,easing:EASE,fill:'forwards'}).onfinish=()=>{p.getAnimations().forEach(a=>a.cancel());done()};return}
  p.animate([{transform:'none'},{transform:'translateX(100%)'}],{duration:320,easing:EASE,fill:'forwards'}).onfinish=()=>{p.getAnimations().forEach(a=>a.cancel());done()};
  $('#main').animate([{transform:'translateX(-24%)',opacity:.6},{transform:'none',opacity:1}],{duration:320,easing:EASE});
  dpBackFx(320);
}
/* BACK FROM A DETAIL PAGE (owner 1 Dec): the day title's chevron and the Filters button are fixed layers outside the list. They used to stay
   hidden until the page was fully back and then fade in (and the header blur popped in), which read as a flicker. Now they are there from
   the start and slide in with the list, in step; the header blur fades in softly as the slide lands */
function dpBackFx(D){const B=document.body;if(reduceMotion())return;B.classList.add('dpclose');const dx=-Math.round(($('#main').getBoundingClientRect().width||innerWidth)*.24);
  ['#udfix','#flfab'].forEach(q=>{const e=$(q);if(e)e.animate([{translate:dx+'px 0',opacity:.6},{translate:'0 0',opacity:1}],{duration:D,easing:EASE})});
  const end=()=>{if(B.classList.contains('dpopen'))return requestAnimationFrame(end);B.classList.remove('dpclose');const h=$('#hdrblur');if(h)h.animate([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'})};setTimeout(end,D)} /* dpclose goes only once dpopen is gone, so there is no frame in between where they are hidden */
/* the title and the favourite button move into the bar only once their own copy has scrolled away */
function dpScroll(){const p=$('#dp'),h=p.querySelector('h2.dpt'),fb=p.querySelector('#dpb .favb'),bb=p.querySelector('.dpbar').getBoundingClientRect().bottom;
  p.classList.toggle('dpscr',!!h&&h.getBoundingClientRect().bottom<bb);
  const out=!!fb&&fb.getBoundingClientRect().bottom<bb;p.classList.toggle('favout',out);const t=p.querySelector('.dpfav');if(t)t.tabIndex=out?0:-1}
$('#dp').addEventListener('scroll',dpScroll,{passive:true});
/* iOS edge swipe: drag from the left edge to go back */
{const p=$('#dp');let g=null;
 p.addEventListener('touchstart',e=>{const x=e.touches[0].clientX;if(x>24||dpBusy)return;g={x0:x,y0:e.touches[0].clientY,on:false,t:performance.now()}},{passive:true});
 p.addEventListener('touchmove',e=>{if(!g)return;const dx=e.touches[0].clientX-g.x0,dy=e.touches[0].clientY-g.y0;
   if(!g.on){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){g=null;return}if(dx<8)return;g.on=true;p.classList.add('edge')}
   e.preventDefault();g.dx=Math.max(0,dx);p.style.transform=`translateX(${g.dx}px)`},{passive:false});
 p.addEventListener('touchend',()=>{if(!g)return;const w=g;g=null;if(!w.on)return;p.classList.remove('edge');
   const v=w.dx/Math.max(1,performance.now()-w.t);
   if(w.dx>innerWidth*.35||v>.5){closeDP()}else{p.animate([{transform:p.style.transform},{transform:'none'}],{duration:220,easing:EASE});p.style.transform=''}});}
