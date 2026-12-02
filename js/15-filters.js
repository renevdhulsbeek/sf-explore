/* ---------- FILTERS v2 (filter best practices: Baymard applied-filters overview, NN/g interactive filtering) ----------
   - The list shows what's filtered: a row of chips under the type chips, one per active filter, each removable with its ×,
     and "Clear all" at the end. No need to reopen the sheet to drop one filter.
   - The sheet filters live (the count updates as you pick), so its only bottom button is the result: "Show 28 Sessions".
     When nothing matches it says so and is disabled. Reset lives in the sheet's header and only works when something is set.
   - Every topic and venue shows how many sessions it would give with your other filters; options that would give none are disabled. */
/* FILTER ROW IN DAY HEADER: on Sessions the row lives inside each day title (it pins with it, on the same blurred background,
   and the time labels pin under it); Demos has no day titles, so there it stays under the type chips */
/* FILTER ROW PLACEMENT FIX (30 Nov): a page without day headers (Demos, a Sessions list where nothing matches) has nowhere to
   anchor the floating Filters button, so there the button is the first item of this row instead. "Clear all" only shows
   next to actual filter chips. */
/* NO FILTER ROW (owner decision 30 Nov): the list no longer repeats the active filters as chips. The filter page shows them,
   with the live result count, and the Filters button says that (and how many) filters are on, in a filled blue "on" state.
   Only in Favorites, when filters hide some of your favorites, one quiet info banner at the top of the list says so (it
   scrolls with the list, never pins) with "Show all", which clears the filters. */
/* QUICK AVAILABILITY (owner 30 Nov, to test): the two most used filters on site, "Fits my plan" and "Seats left", also sit as
   chips at the top of the Sessions list, so they work without opening the filter page. Same state as the filter page (they
   count in the Filters badge). They scroll away with the list; they never pin */
function flQuick(){return ''; /* removed (owner 30 Nov): no quick filter chips on the list; they live on the filter page */
  if((S.ptype||'sessions')!=='sessions')return '';const F=fl();
  return `<div class="flquick" role="group" aria-label="Quick filters">${[['fits','Fits my plan'],['avail','Seats left']].map(([k,l])=>`<button class="flq press" data-act="flqbool" data-k="${k}" aria-pressed="${!!F[k]}">${F[k]?ic('check',14,false,3):''}${l}</button>`).join('')}</div>`}
function flFavNote(){if((S.ptype||'sessions')!=='sessions'||!S.fo.sessions||!flN())return '';const F=fl();
  const nf=BASE.filter(b=>S.saved.includes(b.id)).length,hid=Math.max(0,nf-flResults(F).length);if(!hid)return '';
  return `<div class="flapr flfav"><div class="flnote" role="status"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.6A9.7 9.7 0 0112 5.5c6.4 0 10 6.5 10 6.5a17 17 0 01-3.2 3.9M6.6 6.6A17 17 0 002 12s3.6 6.5 10 6.5a9.5 9.5 0 005.4-1.6M9.9 9.9a3 3 0 004.2 4.2"/></svg><span>${hid} favorite${hid===1?'':'s'} hidden</span><button class="flnotea press" data-act="flclearq">Clear filters</button></div></div>`}
function flApplied(where){const ty=S.ptype||'sessions';if(ty!=='sessions'&&ty!=='demos')return '';if(ty==='demos'&&!where)return ''; /* DEMOS FILTERS BUTTON: no row */
  const inline=where!=='dayh';if(ty==='sessions'&&!(where==='dayh'||where==='nomatch'))return '';if(ty==='demos'&&where)return '';const F=fl();
  const dm=ty==='demos',P=[];
  const add=(k,id,l)=>P.push(`<button class="flap press" data-act="flrm" data-k="${k}" data-id="${esc(String(id))}" aria-label="Remove filter: ${esc(l)}"><span>${esc(l)}</span>${ic('x',13,false,2.8)}</button>`);
  if(!dm){if(F.show&&F.show!=='all')add('show','',{rec:'For You',going:'Attending',notgoing:'Not attending yet'}[F.show]||F.show);if(F.rec)add('rec','','Recommended');if(F.fits)add('fits','','Fits my plan');if(F.avail)add('avail','','Seats left')}
  if(!dm)(F.types||[]).forEach(x=>add('types',x,x));
  F.tracks.forEach(x=>add('tracks',x,x));
  if(!dm){if(trOn(F))add('tr','',trLab(F));F.tod.forEach(k=>{const o=TOD.find(x=>x[0]===k);add('tod',k,o?o[1]:k)});if(F.len!=='any')add('len','',{short:'Short · up to 30 min',mid:'Medium · 30–50 min',long:'Long · over 50 min'}[F.len]);if(F.seating&&F.seating!=='any')add('seating','',F.seating==='reserved'?'Reserved seating':'Walk-in')}
  F.venues.forEach(v=>add('venues',v,V[v].s));
  /* FAVORITES + FILTERS: in Favorites the row starts with how many of your favorites the filters show */
  let lead='';if(!dm&&S.fo.sessions){const nf=BASE.filter(b=>S.saved.includes(b.id)).length,nm=flResults(F).length;const hid=Math.max(0,nf-nm); /* what the filters hide from your favorites: the total is already on the chip, so this says what you're not seeing; tap to show them (clears the filters) */
    /* in Favorites, when filters hide some, the row starts with "Show 4 hidden" (eye): it says what you are missing and clears the filters; it replaces Clear all */
    lead='';var trail=hid?`<button class="flhid press" data-act="flclear" aria-label="Show ${hid} hidden favorite${hid===1?'':'s'}: clears your filters"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Show ${hid} hidden</button>`:''}
  /* NO FILTER ROW: chips only in the empty state; elsewhere (Demos) the row is just the Filters button */
  if(where!=='nomatch'){P.length=0;trail=''}
  if(!inline&&!P.length&&!lead)return '';
  const n=flN(),btn=inline?`<button class="flinl press" data-act="filters" aria-label="Filters${n?', '+n+' active':''}">${ic('filter',16,false,2.4)}<span>Filters</span>${n?`<span class="flinn">${n}</span>`:''}</button>`:'';
  return `<div class="flapr${inline?' flinrow':''}" role="group" aria-label="Filters"><div class="flaps">${btn}${typeof trail!=='undefined'&&trail?trail:''}${P.join('')}${(typeof trail==='undefined'||!trail)&&P.length?'<button class="flclr press" data-act="flclear">Clear all</button>':''}</div></div>`}
H.flrm=(id,b)=>{const F=fl(),k=b.dataset.k;
  inPageSwap(()=>{if(Array.isArray(F[k])){const i=F[k].indexOf(id);if(i>=0)F[k].splice(i,1)}
    else if(k==='show')F.show='all';else if(k==='len')F.len='any';else if(k==='seating')F.seating='any';else if(k==='tr')F.tr=null;else F[k]=false;save()})};

/* ---------- FILTERS FULL SCREEN (owner decision 30 Nov) ----------
   Every filter changes the counts of the others, so the filters never open as a half sheet: always one full page.
   It opens like Search and Agentforce: the page behind blurs away and the filters resolve from a blur (no slide-up).
   Once it's open the page underneath leaves the hierarchy (hidden), and comes back the moment you close.
   On Demos only Topic and Venue apply, so the other sections are left out rather than marked "sessions only". */
{const el=$('#sheet');let pinT=0;
 /* FILTER PAGE TRANSITION FIX: switch the sheet into (or out of) its full-page form without a transition, before it shows,
    so it fades in from a blur instead of first flashing in or sliding; and on close only switch back after the fade-out */
 const flip=on=>{if(el.classList.contains('flpage')===on)return;el.style.setProperty('transition','none','important');el.classList.toggle('flpage',on);void el.offsetWidth;el.style.removeProperty('transition')};
 openSheet=(f=>function(type){const fp=type==='filters';if(fp)flip(true);const r=f.apply(this,arguments);if(!fp)flip(false);
   document.body.classList.toggle('flpopen',fp);clearTimeout(pinT);document.body.classList.remove('flpin');
   if(fp){pinT=setTimeout(()=>{if(sheet&&sheet.type==='filters')document.body.classList.add('flpin')},reduceMotion()?0:420);setTimeout(()=>{if(sheet&&sheet.type==='filters')pinFoot()},60)}return r})(openSheet);
 closeSheet=(f=>function(){setTimeout(()=>dispatchEvent(new Event('scroll')),reduceMotion()?0:420);{/* NO FLICKER ON CLOSE: the page behind zooms back from 93% when the filters close. The chevron and the Filters button are fixed layers
    that can't zoom with it, so they wait until the page has settled, are placed for the final layout, and only then fade in */
    const B=document.body,m=$('#main'),t0=performance.now();B.classList.add('fxwait');
    const w=()=>{const tr=m?getComputedStyle(m).transform:'none';if((tr==='none'||/^matrix\(1, 0, 0, 1, 0, 0\)$/.test(tr))&&performance.now()-t0>60||performance.now()-t0>900){try{dayCur()}catch(_){}requestAnimationFrame(()=>B.classList.remove('fxwait'));return}requestAnimationFrame(w)};requestAnimationFrame(w)}clearTimeout(pinT);document.body.classList.remove('flpin');const r=f.apply(this,arguments);
   /* the full-screen filter page leaves once it has faded out (it takes no taps while fading, see CSS), and switches back to a
      plain sheet without a transition, so it never plays the sheet's slide-down */
   setTimeout(()=>{if(!sheet||sheet.type!=='filters'){document.body.classList.remove('flpopen');flip(false)}},reduceMotion()?0:380);return r})(closeSheet);
 renderSheet=(f=>function(){const v=f.apply(this,arguments);
   if(sheet&&sheet.type==='filters'&&S.ptype==='demos')el.querySelectorAll('.gh').forEach(h=>{if(/sessions only/i.test(h.textContent)){const n=h.nextElementSibling;if(n&&!n.classList.contains('flfoot'))n.remove();h.remove()}});
   if(sheet&&sheet.type==='filters')requestAnimationFrame(pinFoot);
   return v})(renderSheet);
 /* a short page (Demos) still has its result button at the very bottom, like a full page */
 window.flPinFoot=()=>pinFoot();
 function pinFoot(){const ft=el.querySelector('.flfoot.flf');if(!ft)return;ft.style.removeProperty('margin-top');if(el.scrollHeight>el.clientHeight+1)return;const gap=el.getBoundingClientRect().bottom-ft.getBoundingClientRect().bottom;if(gap>1)ft.style.setProperty('margin-top',(parseFloat(getComputedStyle(ft).marginTop)+gap)+'px','important')} /* the stylesheet sets this margin with !important */
 addEventListener('resize',()=>{if(sheet&&sheet.type==='filters')pinFoot()});}

/* NO OPTION COUNTS: the result button gives a small tick when its number changes, so every pick shows its effect */
{const el=$('#sheet');let last='';
 renderSheet=(f=>function(){const v=f.apply(this,arguments);if(sheet&&sheet.type==='filters'){const b=el.querySelector('.flgo');if(b){const t=b.textContent;
   /* COUNT ROLL: the number sits in its own badge at the end of the button (any language keeps it there), and each digit that
      changes rolls: up when the count goes up, down when it goes down */
   const g=b.querySelector('.flgn'),n=g?+g.dataset.n:null;if(g&&lastN!=null&&n!==lastN&&!reduceMotion())roll(g,lastN,n);lastN=n;last=t}}else{last='';lastN=null}return v})(renderSheet);
 let lastN=null;
 /* FILTER SECTIONS: see CSS. Which sections are closed is kept while the app is open, so a re-render after each pick keeps them */
 const OPEN=new Set(),FIXED=['Time of Day'] /* For You folds like the others (owner 30 Nov) */,CHEV='<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
 const secN=(k,F)=>({'For You':(F.rec?1:0)+(F.fits?1:0)+(F.avail?1:0)+(F.len==='short'?1:0),'Session Type':(F.types||[]).length,'Topic':F.tracks.length,'Session Duration':F.len&&F.len!=='any'?1:0,'Venue':F.venues.length})[k];
 window.flSecSum=F=>{el.querySelectorAll('.flsh').forEach(h=>{const k=h.dataset.sec,ss=h.querySelector('.flss');if(k==='Time of Day'){const tv=ss.querySelector('.trval');if(tv)tv.classList.toggle('set',!!F.tr);return}
   if(FIXED.includes(k))return;const n=secN(k,F)||0;ss.innerHTML=n?`<span class="fldot" role="img" aria-label="${n} selected"></span>`:''})};
 function sectionize(){if(!(sheet&&sheet.type==='filters'))return;
   [...el.querySelectorAll(':scope > p.gh')].forEach(p=>{const body=p.nextElementSibling;if(!body||body.classList.contains('flfoot'))return;
     const tv=p.querySelector('.trval');const k=(p.querySelector('span')||p).firstChild.textContent.trim();
     /* SECTIONS v2 (owner decision 30 Nov): Time of Day (first) and Your Day are small and used most, so they are always open,
        with a plain title. Every other section starts closed; a blue dot on a closed title says something is chosen there */
     if(FIXED.includes(k)){const h=document.createElement('div');h.className='flsh fix';h.dataset.sec=k;h.innerHTML=`<span class="flst">${esc(k)}</span><span class="flss"></span>`;if(tv)h.querySelector('.flss').appendChild(tv);p.replaceWith(h);return}
     const open=!OPEN.has(k); /* owner 30 Nov: every section starts open; OPEN now holds the ones you closed */
     const h=document.createElement('button');h.type='button';h.className='flsh';h.dataset.sec=k;h.setAttribute('aria-expanded',open);
     h.innerHTML=`<span class="flst">${esc(k)}</span><span class="flcv">${CHEV}</span><span class="flss"></span>`;if(tv)h.querySelector('.flss').appendChild(tv);
     const sb=document.createElement('div');sb.className='flsb'+(open?'':' closed');const si=document.createElement('div');si.className='flsbi';
     p.replaceWith(h);body.replaceWith(sb);sb.appendChild(si);si.appendChild(body);
     /* a section can hold more than one element before the next title (e.g. a note): move them in too */
     let n=sb.nextElementSibling;while(n&&!n.matches('p.gh,.flfoot,.flsh')){const x=n.nextElementSibling;si.appendChild(n);n=x}});
   flSecSum(fl());window.flPinFoot&&requestAnimationFrame(flPinFoot)}
/* AUTO-SCROLL ON OPEN (owner request 30 Nov): a section that unfolds below the result bar scrolls into view, just enough to show all
    of it above the bar, never so far that its own title leaves the top. Measured on the final layout (after the 340ms unfold) */
 const flFitSec=k=>{const sh=$('#sheet'),H=sh&&sh.querySelector(`.flsh[data-sec="${k}"]`),b=H&&H.nextElementSibling;if(!b||!b.classList.contains('flsb')||b.classList.contains('closed'))return;
   const sr=sh.getBoundingClientRect(),ft=sh.querySelector('.flfoot'),bar=sh.querySelector('.shbar');const bottom=(ft?ft.getBoundingClientRect().top+(parseFloat(getComputedStyle(ft).paddingTop)||0)*.5:sr.bottom)-8;
   const top=(bar?bar.getBoundingClientRect().bottom:sr.top)+8;const over=b.getBoundingClientRect().bottom-bottom;if(over<=0)return;
   const room=H.getBoundingClientRect().top-top;const d=Math.max(0,Math.min(over,room));if(d>1)sh.scrollBy({top:d,behavior:reduceMotion()?'auto':'smooth'})};
 document.addEventListener('click',e=>{const h=e.target.closest('#sheet button.flsh');if(!h)return;e.stopPropagation();e.preventDefault();
   const k=h.dataset.sec,sb=h.nextElementSibling,open=h.getAttribute('aria-expanded')!=='true';h.setAttribute('aria-expanded',open);
   if(open)OPEN.delete(k);else OPEN.add(k);sb.classList.add('anim');sb.classList.toggle('closed',!open);clearTimeout(sb._t);sb._t=setTimeout(()=>{sb.classList.remove('anim');window.flPinFoot&&flPinFoot();if(open)flFitSec(k)},340);
   /* FOOTER STAYS PUT: re-pin the result button on every frame while the section animates, so it never moves up and down */
   {const t0=performance.now(),loop=()=>{window.flPinFoot&&flPinFoot();if(performance.now()-t0<380)requestAnimationFrame(loop)};requestAnimationFrame(loop)}},true);
 renderSheet=(f=>function(){const v=f.apply(this,arguments);sectionize();return v})(renderSheet);
 /* LIVE COUNT WHILE DRAGGING (owner request 30 Nov): the time-of-day range updates the result button on every step of the drag,
    before you let go. Only the button changes (counting ~30 sessions is instant); the rest of the page catches up on release */
 window.flLive=F=>{const b=el.querySelector('.flgo');if(!b||S.ptype==='demos')return;const cnt=flResults(F).length,lab=`Show ${flCount(F)?'':'All '}Session${cnt===1?'':'s'}`;
   let g=b.querySelector('.flgn');
   if(!cnt){if(!b.disabled){b.disabled=true;b.removeAttribute('aria-label');b.textContent='No Sessions Match'}lastN=null;return}
   if(!g){b.disabled=false;b.innerHTML=`<span class="flgl"></span><span class="flgn" aria-hidden="true">${cnt}</span>`;g=b.querySelector('.flgn');g.dataset.n=cnt;lastN=cnt}
   const l=b.querySelector('.flgl');if(l.textContent!==lab)l.textContent=lab;b.setAttribute('aria-label',`Show ${cnt} Session${cnt===1?'':'s'}`);
   if(cnt!==lastN){if(lastN!=null&&!reduceMotion())roll(g,lastN,cnt);else g.textContent=cnt;g.dataset.n=cnt;lastN=cnt}
   last=b.textContent};
 function roll(box,from,to){const up=to>from,A=String(from),B=String(to),L=Math.max(A.length,B.length),a=A.padStart(L,' '),b=B.padStart(L,' ');box.textContent='';
   for(let i=0;i<L;i++){const d=document.createElement('span');d.className='fld';const nw=document.createElement('i');nw.textContent=b[i].trim();d.appendChild(nw);box.appendChild(d);
     if(a[i]===b[i])continue;const od=document.createElement('i');od.className='old';od.textContent=a[i].trim();d.appendChild(od);
     const k=Math.max(0,i-(L-1))*-1,dl=(L-1-i)*35,E='cubic-bezier(.2,.9,.25,1)';
     nw.animate([{transform:`translateY(${up?100:-100}%)`,opacity:0},{transform:'none',opacity:1}],{duration:340,delay:dl,easing:E,fill:'backwards'});
     od.animate([{transform:'none',opacity:1},{transform:`translateY(${up?-100:100}%)`,opacity:0}],{duration:300,delay:dl,easing:E,fill:'forwards'}).onfinish=()=>od.remove()}}}

/* FILTER BAR ONCE (owner request 30 Nov): see CSS */
{const bar=document.createElement('div');bar.id='flbar';document.body.appendChild(bar);let html='',raf=0;
 const upd=()=>{raf=0;const src=document.querySelector('#main .alld .sech.dayh .flapr');
   if(!src||!src.offsetParent&&!src.classList.contains('flghost')){bar.classList.remove('on');const al=$('#main .alld');if(al)al.style.setProperty('--flrowx','0px');return}
   const h=src.closest('.sech.dayh'),hr=h.getBoundingClientRect(),r=src.getBoundingClientRect(),cs=getComputedStyle(h);
   const fixed=(parseFloat(cs.top)||0)+(r.top-hr.top);
   /* the title is still pinned or in flow: the row is part of it. Pushed away: the copy holds its place */
   /* BAR ON TOP (owner request 30 Nov): as soon as the first title is pinned, the fixed copy takes over (not only once it's
      pushed), because the copy can sit above everything that scrolls: time labels rising out of view and the next day title
      sliding in both pass UNDER the row, never over it */
   const on=r.top<fixed+.5&&scrollY>1;
   if(src.outerHTML.replace(' flghost','')!==html){html=src.outerHTML.replace(' flghost','');bar.innerHTML=html}
   if(on){bar.style.top=fixed+'px';bar.style.left=r.left+'px';bar.style.width=r.width+'px';
     
     }
   {const al=h.closest('.alld'),o=al&&[...al.querySelectorAll('.sech.dayh')].find(x=>x!==h);if(al)al.style.setProperty('--flrowx',(o?Math.max(0,h.offsetHeight-o.offsetHeight):0)+'px')}
   /* the row has its own frosted background whenever the pinned title's scrim doesn't already cover it (e.g. while one title
      pushes the other away), so nothing sliding under it shows between the chips */
   if(on){const st=parseFloat(cs.top)||0,D=[...document.querySelectorAll('#main .alld .sech.dayh')],cur=D.filter(x=>x.getBoundingClientRect().top<=st+2).pop()||h,cr=cur.getBoundingClientRect(),bb=fixed+bar.offsetHeight,ext=-(parseFloat(getComputedStyle(cur,'::before').bottom)||0);
     /* a title sliding into the band (e.g. the last day, which can't push the pinned one away) is cut off there, so it passes
        under the banner instead of showing around it */
     D.forEach(x=>{const q=x.getBoundingClientRect();let v='';if(x!==cur&&q.bottom+40>fixed&&q.top<bb){const a=(fixed-q.top).toFixed(1),b=(bb-q.top).toFixed(1),W=q.width+60,Hh=q.height+400;
         /* everything but the banner's band: two rectangles joined along the left edge */
         v=`polygon(-60px -400px,${W}px -400px,${W}px ${a}px,-60px ${a}px,-60px ${b}px,${W}px ${b}px,${W}px ${Hh}px,-60px ${Hh}px)`}
       if(x.style.clipPath!==v)x.style.clipPath=v});
     bar.classList.toggle('solid',!(cr.top<=fixed+.5&&cr.bottom+ext>=bb-.5))
     /* TITLE SWAPS IN PLACE (owner 30 Nov): the next day title never shows sliding up under the pinned banner. It blurs out as its
        text reaches the banner's bottom edge; from then on its name blurs in at the pinned title's own spot (a stand-in, #dayghost)
        while the old title blurs out there, in step with the scroll. When the new title arrives in that spot it takes over seamlessly */
     {const G=dayGhost();const setO=(x,o)=>{if(o>=1){x.style.removeProperty('--inO');x.style.removeProperty('--inB')}else{x.style.setProperty('--inO',o.toFixed(3));x.style.setProperty('--inB',(reduceMotion()?0:(1-o)*8).toFixed(1)+'px')}};
      const cs0=cur.querySelector('.daybtn>span'),hd0=parseFloat(cur.style.getPropertyValue('--hold'))||0,off=cs0?cs0.getBoundingClientRect().top-hd0-cr.top:0,offL=cs0?cs0.getBoundingClientRect().left:16,slot=st+off;
      const nx=D[D.indexOf(cur)+1];let p=0;
      D.forEach(x=>{if(x===cur||x===nx)setO(x,1)});
      if(nx){const sp=nx.querySelector('.daybtn>span'),xt=sp?sp.getBoundingClientRect().top:nx.getBoundingClientRect().top+off;
        if(xt>=bb)setO(nx,Math.max(0,Math.min(1,(xt-bb)/10)));
        else if(xt<=slot+.5)setO(nx,1);
        else{setO(nx,0);p=Math.max(0,Math.min(1,(bb-xt)/Math.max(1,bb-slot)))}
        if(p>0&&sp){const f=getComputedStyle(sp);G.textContent=sp.textContent;G.style.cssText=`top:${slot}px;left:${offL}px;font:${f.font};letter-spacing:${f.letterSpacing};color:${f.color};opacity:${p.toFixed(3)};filter:${reduceMotion()?'none':`blur(${((1-p)*8).toFixed(1)}px)`}`;G.classList.add('on')}}
      if(!(p>0))G.classList.remove('on');
      setO(cur,1-p);D.forEach(x=>{const h=x===cur?Math.max(0,st-cr.top):0;if(h>0)x.style.setProperty('--hold',h.toFixed(1)+'px');else x.style.removeProperty('--hold')})}} /* the old title holds its spot while its header is pushed away */
   else{document.querySelectorAll('#main .alld .sech.dayh').forEach(x=>{if(x.style.clipPath)x.style.clipPath='';x.style.removeProperty('--inO');x.style.removeProperty('--inB');x.style.removeProperty('--hold')});dayGhost().classList.remove('on')}
   bar.classList.toggle('on',on);src.classList.toggle('flghost',on);document.body.classList.toggle('flbaron',on)};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(upd)};
 addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
 new MutationObserver(kick).observe($('#main'),{childList:true,subtree:true});kick()}




/* SPEAKER DAY JUMP: keep the highlighted day in step with the row's horizontal scroll */
/* SLIDING DAY PILL (owner 30 Nov): one pill behind the speaker day tabs that slides and resizes to the selected day, instead of
   the highlight jumping between buttons. A tap locks it on the tapped day while the row scrolls there, so it doesn't stop at days in between */
let spkLock=0;
function spkSel(d,tap){if(!tap&&Date.now()<spkLock)return;if(tap)spkLock=Date.now()+700;
  const W=$('#main .spkdays');document.querySelectorAll('#main .spkday').forEach(b=>b.setAttribute('aria-selected',String(+b.dataset.id===+d)));if(!W)return;
  let ind=W.querySelector('.spkind');const fresh=!ind;if(fresh){ind=document.createElement('i');ind.className='spkind';ind.setAttribute('aria-hidden','true');W.prepend(ind)}
  const b=W.querySelector(`.spkday[data-id="${d}"]`);if(!b){ind.style.opacity=0;return}
  if(fresh||reduceMotion())ind.style.transition='none';ind.style.opacity=1;ind.style.width=b.offsetWidth+'px';ind.style.transform=`translateX(${b.offsetLeft}px)`;
  if(fresh||reduceMotion()){ind.offsetWidth;ind.style.transition=''}}
function spkSync(){const row=$('#main .spkrow');if(!row||!$('#main .spkday'))return;const L=row.getBoundingClientRect().left+48;let cur=null;
  row.querySelectorAll('.spkgrp').forEach(g=>{if(g.getBoundingClientRect().left<=L)cur=g});if(!cur)cur=row.querySelector('.spkgrp');
  if(row.scrollLeft+row.clientWidth>=row.scrollWidth-2){const gs=row.querySelectorAll('.spkgrp');cur=gs[gs.length-1]}if(cur)spkSel(cur.dataset.d)}
document.addEventListener('scroll',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('spkrow'))spkSync()},true);
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;spkSync()})}).observe($('#main'),{childList:true,subtree:true})}


/* SECTION JUMP: tapping a section title on Demos, Speakers or Sponsors opens the same jump menu */
document.addEventListener('click',e=>{if(!SECJ())return;const h=e.target.closest('#main h2.sech');if(!h||e.target.closest('button,a'))return;if(secHeads().length<2)return;e.preventDefault();H.secmenu()});






/* MENU OVER TITLE (owner 30 Nov): the day menu (Sessions) and the section menu (Demos, Speakers, Sponsors) open right on top of the
   title and its chevron: the first item's text lands exactly on the title's text, so the menu grows out of the title */
{let anchor=null;
 const pinnedTitle=()=>{const D=[...document.querySelectorAll('#main .dayh')];
   if(D.length){const c=(typeof udCur!=='undefined'&&udCur&&udCur.isConnected)?udCur:D[0];return c.querySelector('.dayt>span')}
   const H=secHeads();if(!H.length)return null;const T=parseFloat(getComputedStyle(H[0]).top)||0;let cur=null;H.forEach(h=>{if(h.getBoundingClientRect().top<=T+.5)cur=h});return (cur||H[0]).querySelector('span')};
 ['xdaymenu','secmenu'].forEach(k=>{const o=H[k];if(!o)return;H[k]=function(){anchor=pinnedTitle();const r=o.apply(this,arguments);if(k==='xdaymenu'&&anchor){const d=anchor.closest('.dsec')?.dataset.d;$('#dmlist').querySelectorAll('[data-act=xdpick]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.id===d)))}place();return r}});
 function place(){const m=$('#dm .cmenu');if(!m)return;m.style.left=m.style.right=m.style.top=m.style.transformOrigin='';const sp=anchor;anchor=null;if(!sp||!$('#dm').classList.contains('on'))return;
   const rg=document.createRange();rg.selectNodeContents(sp);const tr=rg.getBoundingClientRect(),mid=capMid(sp);
   /* where the first item's text sits inside the menu */
   const it=m.querySelector('button[aria-checked=true]')||m.querySelector('button'), /* the current item lands on the title, like an iOS pop-up button */lab=it&&(it.querySelector('span>span')||it.querySelector('span')||it);m.style.left='0px';m.style.right='auto';m.style.top='0px';
   const mr=m.getBoundingClientRect(),lr=lab.getBoundingClientRect(),ir=it.getBoundingClientRect();
   const dx=lr.left-mr.left,dy=(ir.top+ir.height/2)-mr.top;
   const L=Math.max(8,Math.min(innerWidth-mr.width-8,tr.left-dx)),Tp=Math.max(8,mid-dy);
   m.style.left=L+'px';m.style.top=Tp+'px';m.style.transformOrigin=`${tr.left-L+12}px ${dy}px`}
 ['tmenu','dmenu'].forEach(k=>{const o=H[k];if(!o)return;H[k]=function(){const m=$('#dm .cmenu');if(m)m.style.left=m.style.right=m.style.top=m.style.transformOrigin='';return o.apply(this,arguments)}});}


/* ONE HEADER SYSTEM (owner 30 Nov): the section titles on Demos, Speakers and Sponsors are built exactly like the day titles on
   Sessions (.dayh with a .daybtn and its placeholder chevron), so they run the very same fine-tuned behaviour: the title being
   pushed off blurs and fades, the title slides right as it pins to make room, and the one shared chevron glides between titles.
   Only the menu differs: it lists the page's sections */
{const UD='<svg class="ud" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9.5l4-4 4 4M8 14.5l4 4 4-4"/></svg>';
 const conv=()=>{if(!SECJ())return;const H=[...document.querySelectorAll('#main h2.sech:not(.dayh)')].filter(h=>h.firstElementChild&&h.firstElementChild.tagName==='SPAN');
   if(document.querySelectorAll('#main h2.sech').length<2)return;
   H.forEach(h=>{const sp=h.firstElementChild,t=sp.textContent.trim();const b=document.createElement('button');b.className='dayt daybtn';b.dataset.act='secmenu';b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-label',t+'. Jump to another section');
     sp.replaceWith(b);b.appendChild(sp);b.insertAdjacentHTML('beforeend',UD);h.classList.add('dayh','secdh')})};
 new MutationObserver(conv).observe($('#main'),{childList:true,subtree:true});conv()}
