/* ---------- events ---------- */
const H={
  tab:id=>{if(document.body.classList.contains('tbmin')){document.body.classList.remove('tbmin');return}if(id===S.tab){window.scrollTo({top:0,behavior:'smooth'});return}go(id)},
  day:id=>daySwitch(+id),
  track:id=>{S.track=(S.track===id?'All':id);save();render()},
  open:(id,el)=>openDP(id,el),
  dpback:()=>closeDP(),
  spk:(id,el)=>openDP('spk:'+id,el),
  venue:id=>openSheet('venue',id),
  openb:(id,el)=>{const b=S.blocks.find(x=>x.id===id);if(b&&b.demo&&DEMOS.some(x=>x.id===b.demo))return openDP(b.demo,el);openSheet('block',id)},
  dvplan:(id,el)=>openSheet('visit',{id,day:+el.dataset.day,a:+el.dataset.a}),
  dvchange:id=>{const P=dvOf(id);openSheet('visit',P?{id,day:P.day,a:P.start,st:P.start,len:P.end-P.start}:{id})},
  dvset:(_,el)=>{const a=sheet&&sheet.arg;if(!a)return;const k=el.dataset.k,v=+el.dataset.v;
    if(k==='f'){const d=DEMOS.find(x=>x.id===a.id),P=dvOf(a.id),f=dvFits(d,P&&P.id)[v];if(f){a.day=f.day;a.a=f.a;a.st=null}}else a[k]=v;renderSheet()},
  dvsave:id=>{const a=sheet&&sheet.arg,d=DEMOS.find(x=>x.id===id);if(!a||!d)return;const P=dvOf(id);closeSheet();
    commit(()=>{S.blocks=S.blocks.filter(b=>b.demo!==id);S.blocks.push({id:'b'+Date.now(),title:d.t,day:a.day,start:a.st,end:a.st+a.len,venue:d.v,note:d.rm,demo:id})},P?'Visit moved':'Visit added to Planner',true)},
  dvremove:id=>commit(()=>{S.blocks=S.blocks.filter(b=>b.demo!==id)},'Visit removed',true),
  close:()=>closeSheet(),
  save:id=>commit(()=>{const i=S.saved.indexOf(id);i<0?S.saved.push(id):S.saved.splice(i,1)},S.saved.includes(id)?'Removed from Favorites':'Saved to Favorites',true),
  add:id=>goingFlow(id),
  remove:id=>{const s=sess(id);if(sheet&&sheet.type==='block')closeSheet();S.__freed=id;commit(()=>drop(id),s?'Removed from Agenda':'Block removed',true)},
  reserve:id=>goingFlow(id),
  going:id=>goingFlow(id),
  goingok:(id,b)=>{hideAlert();const rep=b.dataset.rep;if(rep)commit(()=>{drop(rep)});reserve(id)},
  alertclose:()=>hideAlert(),
  release:id=>{if(!S.online){toast('No connection');return}commit(()=>{S.plan[id]='planned';setOv(id,{left:sess(id).left+1})},'Seat released',true)},
  cancelreq:id=>commit(()=>{S.plan[id]='planned';S.queue=S.queue.filter(q=>q.id!==id)},'Request cancelled'),
  resolve:id=>openSheet('resolve',id),
  drop:id=>{closeSheet();const s=sess(id);commit(()=>drop(id),s?'Removed from Agenda':'Block removed',true)},
  ack:id=>{closeSheet();commit(()=>{S.acks[id]=true},'Kept as is',true)},
  swap:(id,b)=>{closeSheet();const to=b.dataset.to;commit(()=>{drop(id);S.plan[to]='planned'},'Swapped',true)},
  alts:(id,b)=>openSheet('alts',{d:b.dataset.d,from:b.dataset.from,to:b.dataset.to,v:b.dataset.v,rep:b.dataset.rep||''}),
  /* personal time length: steps of one 30-min slot, up to the end of this free block (the last step takes any leftover minutes too) */
  pbfrom:(id,b)=>{const box=b.closest('.pblk'),go=box.querySelector('.pbgo'),lo=+go.dataset.lo,mx=+go.dataset.max,f=+go.dataset.from,len=+go.dataset.to-f;
    const st=[lo];for(let x=Math.floor(lo/30)*30+30;x+15<=mx&&x<mx;x+=30)st.push(x);
    const i=Math.max(0,Math.min(st.length-1,st.indexOf(f)+(+b.dataset.dir))),nf=st[i],en=Math.min(mx,nf+Math.max(30,len));
    go.dataset.from=nf;go.dataset.to=en;box.querySelector('.pbs').textContent=t(nf);box.querySelector('.pbe')&&(box.querySelector('.pbe').textContent=t(en));box.querySelector('.pbd').textContent=dur(en-nf);box.querySelector('.pbr').textContent=tspan(nf,en);
    const [a1,a2]=box.querySelectorAll('.pbfrom button');a1.disabled=i===0;a2.disabled=i===st.length-1;
    const [m1,m2]=box.querySelectorAll('.pbstep button');m1.disabled=en-nf<=30;m2.disabled=en>=mx},
  pbstep:(id,b)=>{const box=b.closest('.pblk'),go=box.querySelector('.pbgo'),f=+go.dataset.from,mx=+go.dataset.max,cur=+go.dataset.to;
    const st=[];for(let x=f+30;x<=mx;x+=30)st.push(x);if(st[st.length-1]!==mx)st.push(mx);
    let ix=st.indexOf(cur);if(ix<0)ix=st.findIndex(x=>x>=cur);const i=Math.max(0,Math.min(st.length-1,ix+(+b.dataset.dir))),en=st[i];go.dataset.to=en;
    box.querySelector('.pbd').textContent=dur(en-f);box.querySelector('.pbr').textContent=`${tspan(f,en)}`;const pe=box.querySelector('.pbe');if(pe)pe.textContent=t(en);
    const [mi,pl]=box.querySelectorAll('.pbstep button');mi.disabled=i===0;pl.disabled=i===st.length-1;const fb=box.querySelectorAll('.pbfrom button');if(fb.length)fb[1].disabled=+go.dataset.from+30>=mx},
  osheet:(id)=>openSheet(id),
  svrate:(id)=>{SURVEY.note=($('#svnote')||{}).value||SURVEY.note;SURVEY.r=+id;renderSheet()},
  svback:(id)=>{SURVEY.note=($('#svnote')||{}).value||SURVEY.note;SURVEY.back=id;renderSheet()},
  svsend:()=>{SURVEY.note=($('#svnote')||{}).value||'';SURVEY.done=true;closeSheet();toast('Thanks for your feedback');render()},
  blockslot:(id,b)=>{const d=+b.dataset.d,st=+b.dataset.from,en=+b.dataset.to,v=b.dataset.v||'N';closeSheet();commit(()=>{S.blocks.push({id:'b'+Date.now(),title:'Personal time',day:d,start:st,end:en,venue:v,note:'',personal:true})},'Personal time blocked',true)},
  fittip:(id,b)=>{const old=$('#fittip');if(old){const same=old.dataset.id===id;old.remove();if(same)return}
    const s=sess(id),f=fitInfo(s);S.plan[id]='planned';const cs=conflicts(s.d).filter(c=>c.a.id===id||c.b.id===id);delete S.plan[id];
    const o=cs.find(c=>c.type==='o');let tt='',tm='';
    if(o){const x=o.a.id===id?o.b:o.a;tt='Clashes with your agenda';tm=`It overlaps ${esc(x.title)}, ${tspan(x.start,x.end)}.`}
    else{const w=cs.find(c=>c.type==='t');if(w){const other=w.a.id===id?w.b:w.a;tt='Too far to reach';tm=`It’s a ${w.need} min walk ${w.a.id===id?'to':'from'} ${esc(other.title)}, with only ${w.gap} min between.`}}
    if(!tt)return;
    /* iOS popover tip (TipKit style): glass material, tinted symbol on the left, bold title, secondary message, an action, a close button */
    const el=document.createElement('div');el.id='fittip';el.dataset.id=id;el.className='glass'+(f==='walk'?' walk':'');el.setAttribute('role','dialog');el.setAttribute('aria-label',tt);
    el.innerHTML=`<span class="tpi">${ic(f==='walk'?'walk':'alert',22,false,2.2)}</span><div class="tpb"><p class="tpt">${tt}</p><p class="tpm">${tm}</p><button class="tpa" data-act="open" data-id="${id}">See Details</button></div>`;document.body.appendChild(el);
    const r=b.getBoundingClientRect(),W=Math.min(340,innerWidth-32),L=Math.max(16,Math.min(innerWidth-W-16,r.left+r.width/2-W/2));el.style.width=W+'px';el.style.left=L+'px';el.style.setProperty('--ax',(r.left+r.width/2-L)+'px');
    const hgt=el.offsetHeight;if(r.top-hgt-10>60){el.style.top=(r.top-hgt-8)+'px';el.classList.add('up')}else{el.style.top=(r.bottom+8)+'px';el.style.setProperty('--ay','0%')}
    const off=e=>{if(e.target.closest&&(e.target.closest('#fittip')||e.target.closest('[data-act=fittip]')))return;el.remove();document.removeEventListener('pointerdown',off,true);removeEventListener('scroll',sc,true)};
    const sc=()=>{el.remove();document.removeEventListener('pointerdown',off,true);removeEventListener('scroll',sc,true)};
    setTimeout(()=>{document.addEventListener('pointerdown',off,true);addEventListener('scroll',sc,{capture:true,passive:true})},0)},
  recfill:(id,b)=>openIdeas(+b.dataset.d,null),
  recgap:(id,b)=>openIdeas(+b.dataset.d,+b.dataset.from),
  idnav:(id,b)=>{const a=sheet.arg,k=a.k+(+b.dataset.dir);if(k<0)return;if(k>=a.blocks.length){closeSheet();return}a.k=k;renderSheet();$('#sheet').scrollTop=0},
  idok:id=>{const a=sheet.arg;a.added.push(id);goingFlow(id);setTimeout(()=>{if(sheet&&sheet.type==='ideas')renderSheet()},60)},
  idskip:id=>{REC_SKIP.add(id);renderSheet()},
  idkeep:(id,b)=>{const a=sheet.arg,B=a.blocks[a.k];const F=freeBlocks(a.d).filter(f=>f.from<B.to&&f.to>B.from);if(!F.length)return;
    commit(()=>F.forEach((f,i)=>S.blocks.push({id:'b'+Date.now()+i,title:'Personal time',day:a.d,start:Math.max(f.from,B.from),end:Math.min(f.to,B.to),venue:f.v||'N',note:'',personal:true})),'Kept as personal time',true);
    a.kept=(a.kept||[]).concat(a.k);setTimeout(()=>{if(sheet&&sheet.type==='ideas')renderSheet()},60)},
  idkeepslot:(id,b)=>{const d=+b.dataset.d,st=+b.dataset.from,en=+b.dataset.to,v=b.dataset.v||'N';commit(()=>{S.blocks.push({id:'b'+Date.now(),title:'Personal time',day:d,start:st,end:en,venue:v,note:'',personal:true})},'Personal time blocked',true);setTimeout(()=>{if(sheet&&sheet.type==='ideas')renderSheet()},60)},
  recok:(id)=>goingFlow(id,null),
  recskip:(id)=>{REC_SKIP.add(id);render()},
  pick:(id,b)=>{const rep=b.dataset.rep;closeSheet();S.changes.forEach(c=>{if(c.sid===rep){c.done=true;S.nst[c.cid]='read'}});goingFlow(id,rep||null)},
  newblock:()=>openSheet('newblock'),
  dropch:id=>{const c=S.changes.find(x=>x.cid===id);commit(()=>{c.done=true;S.nst[id]='read';drop(c.sid)},'Removed from your plan',true)},
  chwl:id=>{const c=S.changes.find(x=>x.cid===id);c.done=true;S.nst[id]='read';reserve(c.sid)},
  nall:()=>{if(sheet)closeSheet();openNC()},
  ncclose:()=>closeNC(),
  daygo:id=>{daySwitch(+id);setTimeout(()=>{const sg=$('#main .segc.days2');if(sg){const y=sg.getBoundingClientRect().top+scrollY-$('#nav').getBoundingClientRect().bottom-8;window.scrollTo({top:Math.max(0,y),behavior:reduceMotion()?'auto':'smooth'})}},160)},
  filters:()=>openSheet('filters'),
  ptype:id=>{if((S.ptype||'sessions')===id)return;const prev=S.ptype;S.ptype=id;const row=$('#main .typerow');if(row)syncTypeChips(row);S.ptype=prev;blurSwap(()=>{S.ptype=id;save()})},
  info:(id,el)=>openDP(id,el),
  /* demos have no booking: their main action opens the demo on its "When It Fits" list (the free stretches in your agenda while it's open) */
  findtime:(id,el)=>{openDP(id,el.closest('.sc')||el);let n=0;const go=()=>{const p=$('#dp'),l=$('#dpfits');if(p&&l&&p.classList.contains('on')){setTimeout(()=>p.scrollTo({top:l.offsetTop-70,behavior:reduceMotion()?'auto':'smooth'}),380);return}if(n++<30)setTimeout(go,50)};go()},
  flset:(id,b)=>{fl()[b.dataset.k]=id;save();render()},
  fltog:(id,b)=>{const a=fl()[b.dataset.k];const i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);save();render()},
  /* Session Duration: pick one, tap it again to go back to any length (nothing selected = any) */
  lentog:id=>{const F=fl();F.len=id;save();render()}, /* SELECT KINDS: a segmented control, so a tap always picks (Any is its own segment) */
  /* Time of Day: All Day / Custom. Custom expands the time scrubber in place and pushes the rest of the page down; All Day folds it away and clears the range */
  trmode:id=>{const F=fl(),on=id==='custom';if(!!(F.trc||trOn(F))===on)return;
    const el=$('#sheet .trwrap');const go=()=>{F.trc=on;if(!on)F.tr=null;save();render();
      if(on&&!reduceMotion()){const w=$('#sheet .trwrap');if(w){const h=w.scrollHeight;w.animate([{height:'0px',opacity:0},{height:h+'px',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.9,.25,1)'})}}};
    if(!on&&el&&!reduceMotion()){const h=el.scrollHeight;el.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:240,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).onfinish=go}else go()},
  trreset:()=>{fl().tr=null;save();render()},
  flqbool:(id,b)=>{const y=scrollY,F=fl();F[b.dataset.k]=!F[b.dataset.k];save();render();requestAnimationFrame(()=>scrollTo(0,Math.min(y,document.documentElement.scrollHeight)))},
  flall:(id,b)=>{const F=fl();F[b.dataset.k]=[];save();render()},
  spkjump:id=>{const row=$('#main .spkrow'),g=row&&row.querySelector(`.spkgrp[data-d="${id}"]`);if(!g)return;const pad=parseFloat(getComputedStyle(row).paddingLeft)||0;
    row.scrollTo({left:Math.max(0,g.offsetLeft-row.offsetLeft-pad+ (g.offsetParent===row?0:0)),behavior:reduceMotion()?'auto':'smooth'});spkSel(id,1)},
  /* SHORT IN FOR YOU (owner 30 Nov): no Session Duration section; nobody filters for long, and long formats are a Session Type.
     The useful question on site is "what fits in the gap", so "Short (up to 30 min)" sits with Fits my plan and Seats left */
  flshort:()=>{const F=fl();F.len=F.len==='short'?'any':'short';save();render()},
  secmenu:()=>{const H=secHeads(),T=H.length?parseFloat(getComputedStyle(H[0]).top)||0:0;let ci=0;H.forEach((h,i)=>{if(h.getBoundingClientRect().top<=T+.5)ci=i});
    document.body.classList.remove('dmr');$('#dmlist').innerHTML=H.map((h,i)=>`<button role="menuitemradio" aria-checked="${i===ci}" data-act="secpick" data-id="${i}"><span style="font-weight:${i===ci?700:500}">${esc(h.querySelector('span').firstChild.textContent.trim())}</span></button>`).join('');$('#dm').classList.add('on')},
  secpick:id=>{closeDM();const h=secHeads()[+id];if(!h)return;const T=parseFloat(getComputedStyle(h).top)||0;
    /* land with the title pinned: its natural spot in the page, minus where it pins */
    const prev=h.style.position;h.style.position='static';const top=h.getBoundingClientRect().top+scrollY;h.style.position=prev;
    jumpRoom(top-T);window.scrollTo({top:Math.max(0,top-T),behavior:reduceMotion()?'auto':'smooth'})},
  flbool:(id,b)=>{fl()[b.dataset.k]=!fl()[b.dataset.k];save();render()},
  /* the favorites banner's "Clear filters": only the list updates, in place, with no page transition */
  flclearq:()=>{const y=scrollY;S.fl=FL0();save();render();requestAnimationFrame(()=>scrollTo(0,Math.min(y,document.documentElement.scrollHeight)))},
  flclear:()=>{if(sheet){S.fl=FL0();save();render();return}inPageSwap(()=>{S.fl=FL0();save()})},
  pf:id=>{inPageSwap(()=>{S.pf=(S.pf===id?'all':id);save()})},
  fall:()=>{S.pf='all';S.track='All';save();render()},
  hometop:()=>{snapping=true;window.scrollTo({top:0,behavior:reduceMotion()?'auto':'smooth'});setTimeout(()=>snapping=false,600)},
  hub:()=>openSheet('hub'),
  later:()=>toast('Not in this prototype'),
  agaudit:(id,el)=>{agOpenFn(null,null,el);setTimeout(()=>agAsk('audit','Check my '+(S.phase==='onsite'?'day':'plan')),250)},
  agopen:(id,el)=>agOpenFn(null,null,el&&(el.closest('.agbox')||el)),
  agclose:()=>agCloseFn(),
  agask:id=>agAsk(id),
  agmode:()=>{S.agctx=S.agctx==='general'?'event':'general';agAbout=null;save();agRender()},
  agabout:(id,el)=>{const r=el&&el.getBoundingClientRect();closeDP(true);agOpenFn(id,undefined,r)},
  agpr:(id,el)=>{const q=el.dataset.q;document.body.classList.remove('agbig');agOpenFn();setTimeout(()=>agAsk(id,q),260)},
  agremind:id=>toast('Reminder set'),
  dmenu:()=>openDM(),
  /* land where the day's first time label just reaches its pinned spot, so the first session sits right under it (never tucked beneath the headers) */
  dayjump:id=>{const sec=$(`#main .alld .dsec[data-d="${id}"]`);if(!sec)return;
    const first=!sec.previousElementSibling||!sec.previousElementSibling.matches('.dsec'); /* the first day: back to the very top of the list */
    const tgt=()=>{let y=sec.getBoundingClientRect().top+scrollY;const g=sec.querySelector('.gh');
      const nx=g&&g.nextElementSibling; /* the first session under the label isn't sticky, so it gives the true position: it lands right under the pinned label */
      if(g&&nx){y=nx.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(g).top)||0)-g.offsetHeight}
      const v=Math.max(0,Math.round(first?Math.min(y,0):y));jumpRoom(v);return v};
    const bh=reduceMotion()?'auto':'smooth';window.scrollTo({top:tgt(),behavior:bh});
    /* header heights change once the large title collapses, so the pinned spot is measured again on arrival and the last few px are corrected */
    let done=false;const fix=()=>{if(done)return;done=true;const y=tgt();if(Math.abs(y-scrollY)>1)window.scrollTo({top:y,behavior:bh})};
    window.addEventListener('scrollend',fix,{once:true});setTimeout(fix,900)},
  chfront:id=>{const st=$('#sheet .chstack');if(!st)return;if(st.dataset.front===id)id=id==='new'?'old':'new'; /* tapping the stack anywhere flips it */const a=sheet&&sheet.arg;if(!a)return;const s=sess(a.id),ov=a.ov.map(x=>items(s.d).find(y=>y.id===x)).filter(Boolean);
    const sh=$('#sheet'),bm=btnSnap(sh);st.dataset.front=id;st.querySelectorAll('.chc').forEach(c=>{const f=c.dataset.k===id;c.classList.toggle('front',f);c.classList.toggle('back',!f)});
    const b=$('#sheet [data-act=chkeep]');b.innerHTML=id==='new'?'Update':'Done';
    $('#sheet .chnote').innerHTML=id==='new'?(ov.filter(x=>x.k==='s').map(x=>esc(x.title)).join(', ')+(ov.some(x=>x.k==='s')?' moves to Favorites.':'')+(ov.some(x=>x.k==='b')?' Your blocked time is removed.':'')):esc(s.t)+' goes to Favorites.';
    btnPlay(sh,bm)},
  chkeep:()=>{const st=$('#sheet .chstack');(st&&st.dataset.front==="old"?H.chold:H.chnew)()},
  chnew:()=>{const a=sheet&&sheet.arg;if(!a)return;closeSheet();commit(()=>{a.ov.forEach(id=>drop(id))});goingFlow(a.id,a.rep||null,true)},
  chold:()=>{const a=sheet&&sheet.arg;if(!a)return;closeSheet();const s=sess(a.id);commit(()=>{ensureSaved(a.id)},'Saved to Favorites',true)},
  locjump:()=>{const p=$('#dp'),l=$('#dploc');if(p&&l)p.scrollTo({top:l.offsetTop-70,behavior:reduceMotion()?'auto':'smooth'})},
  tagopen:id=>{closeDP(true);S.ptype='sessions';S.fl=FL0();if(id==='Reserved seating')S.fl.seating='reserved';else if(id==='Walk-in')S.fl.seating='walkin';else S.fl.tracks=[id];save();go('program');window.scrollTo(0,0)},
  seatinfo:()=>openSheet('seat'),
  afav:()=>{const row=$('#main .dayrow'),on=!S.afav;S.afav=on;syncFavB();if(row)syncDayChips(row,S.day);S.afav=!on;agFavSwap(on)},
  rectopic:id=>{if(S.tab!=='program'){S.ptype='sessions';S.fl=FL0();S.fl.tracks=[id];save();go('program');window.scrollTo(0,0);return} /* from Home: open Explore on that topic */const row=$('#main .typerow');S.ptype='sessions';if(row)syncTypeChips(row);S.ptype='rec';blurSwap(()=>{S.ptype='sessions';S.fl=FL0();S.fl.tracks=[id];save()},()=>window.scrollTo({top:0,behavior:'auto'}))},
  tfav:id=>{const row=$('#main .typerow');const next=!S.fo[id];S.fo[id]=next;if(row)syncTypeChips(row);S.fo[id]=!next;inPageSwap(()=>{S.fo[id]=next;save()})},
  obopen:()=>{if(S.ob.done)S.ob.step=0;openSheet('onb');setTimeout(()=>shApply('l'),30)},
  obskip:()=>commit(()=>{S.ob.skip=true},'Skipped'),
  obpick:(id,el)=>{const k=el.dataset.k,o=S.ob,v=k==='days'?+id:id;if(OB_Q[k].multi){const i=o[k].indexOf(v);i<0?o[k].push(v):o[k].splice(i,1)}else o[k]=v;save();renderSheet();
    if(!OB_Q[k].multi)setTimeout(()=>obGo(S.ob.step+1),260)},
  obnext:()=>obGo(S.ob.step+1),
  tlall:()=>{S.tlAll=!S.tlAll;save();render()},
  obback:()=>{let n=S.ob.step-1;if(OB_STEPS[n]==='build')n--;obGo(Math.max(0,n))},
  obfav:(id,el)=>{const k=el.dataset.k;if(k==='exp'){S.xp=S.xp||[];const i=S.xp.indexOf(id);i<0?S.xp.push(id):S.xp.splice(i,1)}else{const i=S.saved.indexOf(id);i<0?S.saved.push(id):S.saved.splice(i,1)}save();const sh=$('#sheet'),bm=btnSnap(sh);renderSheet();btnPlay(sh,bm)},
  obaddall:()=>{const ids=S.ob.picked.slice();closeSheet();const caps=ids.filter(id=>sess(id).cap);commit(()=>{ids.filter(id=>!sess(id).cap).forEach(id=>S.plan[id]='planned');S.ob.done=true;S.ob.step=0},'Added to Agenda',true);caps.forEach(id=>reserve(id))},
  obdone:()=>{closeSheet();commit(()=>{S.ob.done=true;S.ob.step=0})},
  nreset:()=>{closeSheet();S.nst={};if(S.perm!=='granted')S.perm='unasked';save();if(S.tab!=='today')go('today');else render();window.scrollTo({top:0,behavior:reduceMotion()?'auto':'smooth'});toast('Notifications reset')},
  tmpick:id=>{closeDM();if((S.ptype||'sessions')===id)return;blurSwap(()=>{S.ptype=id;save()},()=>{const pl=$('#plist');if(pl){const y=pl.getBoundingClientRect().top+scrollY-$('#nav').getBoundingClientRect().bottom-8;window.scrollTo({top:Math.max(0,y),behavior:'auto'})}})},
  tmfilters:()=>{closeDM();openSheet('filters')},
  tmfav:()=>{closeDM();H.tfav(S.ptype||'sessions')},
  dmclose:()=>closeDM(),
  dmpick:id=>{closeDM();if(S.tab==='program'){const all=+id===0;if(all||S.xall||S.day===+id){S.xall=all;if(!all)S.day=+id;save();render();return}}daySwitch(+id);const sg=$('#main .segc.days2');if(sg){const y=sg.getBoundingClientRect().bottom+window.scrollY-$('#nav').getBoundingClientRect().bottom+12;window.scrollTo({top:Math.max(0,y),behavior:reduceMotion()?'auto':'smooth'})}},
  pview:id=>{S.pview=id;save();render()},
  search:()=>openSearch(),
  spclose:()=>closeSearch(),
  sq:id=>{S.q=id;$('#q').value=id;renderSearch();$('#sp').scrollTop=0},
  sum:id=>openSheet('sum',id),
  watch:()=>toast('Not in this prototype'),
  copysum:id=>{const s=sess(id);const txt=s.t+'\n- '+(SUMS[id]||[s.x]).join('\n- ');try{navigator.clipboard.writeText(txt).then(()=>toast('Summary copied'),()=>toast('Couldn’t copy here'))}catch(e){toast('Couldn’t copy here')}},
  fu:id=>commit(()=>{S.fu[id]=true},id==='ev27'?'Reminder set':'Follow-up requested',true),
  nread:id=>commit(()=>{S.nst[id]='read'},'Marked as read',true),
  nunread:id=>commit(()=>{delete S.nst[id]}),
  nrm:id=>commit(()=>{S.nst[id]='gone'},'Notification removed',true),
  nreadall:()=>commit(()=>{notifs().forEach(n=>{if(!S.nst[n.id])S.nst[n.id]='read'})},'All caught up',true),
  nclear:()=>commit(()=>{notifs().forEach(n=>{if(S.nst[n.id]==='read')S.nst[n.id]='gone'})},'Read notifications removed',true),
  permask:()=>showAlert(),
  permlater:()=>commit(()=>{S.perm='later'}),
  permallow:()=>{hideAlert();commit(()=>{S.perm='granted'},'Alerts on')},
  permdeny:()=>{hideAlert();commit(()=>{S.perm='denied'},'Alerts off')},
  pushtap:()=>{$('#push').classList.remove('show');closeSheet();if(S.tab!=='today')go('today');setTimeout(openNC,60)},
  past:()=>toast('Not in this prototype'),
  undo:()=>{if(!snap)return;S=JSON.parse(snap);snap=null;save();render();toastClear();toast('Undone')},
  sync:()=>{if(!S.online){toast('Offline');return}const b=$('#syncb');b&&b.classList.add('spin');setTimeout(()=>{S.sync=S.clock;save();render();toast('Up to date')},800)},
  demo:()=>openSheet('demo'),
  phase:id=>{S.phase=id;if(id!=='onsite')S.online=true;S.tab='today';save();render()},
  clk:id=>{S.clock=Math.min(1080,Math.max(480,S.clock+ +id));if(S.online)S.sync=S.clock;save();render()},
  net:()=>{if(S.online){S.online=false;save();render();toast('Offline')}else goOnline()},
  mv:()=>{closeSheet();commit(()=>{setOv('s209',{s:860,e:905,v:'P',rm:'Stage B',moved:'Harbor Center North, Room 2006 at '+t(870)});clearAcks('s209');if(S.plan.s209)addChange({sid:'s209',kind:'moved',title:'Securing AI Agents Moved',body:'Now at Pier 9 Pavilion, Stage B, starting '+t(860)+' (10 min earlier).'})});push('Securing AI Agents moved','Now Pier 9 Pavilion, Stage B, at '+t(860)+'.')},
  cx:()=>{closeSheet();commit(()=>{setOv('s204',{cancelled:true});clearAcks('s204');if(S.plan.s204)addChange({sid:'s204',kind:'cancelled',title:'Flow Orchestration Cancelled',body:'The speaker can’t make it. Your '+t(660)+' slot is now free.'})});push('Session cancelled','Flow Orchestration in practice ('+t(660)+') won’t go ahead.')},
  fill:()=>commit(()=>{setOv('s206',{left:0,wl:4})},'Last seat taken'),
  reset:()=>{try{localStorage.removeItem(KEY)}catch(e){}S=fresh();snap=null;closeSheet();save();render();toast('Prototype reset')},
  ctx:(id,b)=>{hideCtx();H[b.dataset.do](id,b)},
  ctxclose:()=>hideCtx()
};
/* iOS-style swipe actions: drag to reveal, release past the reveal to leave it open, swipe far to commit */
/* session swipe: drag right to go, left to favorite; full swipe commits, short swipe springs back */
let ss=null;
function ssSet(c,x,anim){const f=c.querySelector('.scf');f.style.transition=anim?'transform .3s cubic-bezier(.2,.9,.3,1.1)':'none';f.style.transform=x?`translateX(${x}px)`:'';c.querySelector('.ssa.l').style.visibility=x>0?'visible':'hidden';c.querySelector('.ssa.r').style.visibility=x<0?'visible':'hidden'}
const SWIPE_ACTIONS=false; /* swipe actions on session/demo items are off: Attend and the bookmark stay as buttons */
document.addEventListener('pointerdown',e=>{const c=e.target.closest('.sc[data-ss]');if(!SWIPE_ACTIONS||!c||e.button>0||e.target.closest('.car,#ctx,.bm'))return;ss={c,x:e.clientX,y:e.clientY,dx:0,on:false,pid:e.pointerId,arm:false}});
document.addEventListener('pointermove',e=>{if(!ss)return;const dx=e.clientX-ss.x,dy=e.clientY-ss.y;
  if(!ss.on){if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.3){ss.on=true;ss.c.classList.add('swiping');clearTimeout(lpT);try{ss.c.setPointerCapture(ss.pid)}catch(_){}}else if(Math.abs(dy)>10){ss=null;return}else return}
  const W=ss.c.clientWidth,lim=W*.38;let x=dx;if(Math.abs(x)>lim)x=Math.sign(x)*(lim+(Math.abs(x)-lim)*.35);ss.dx=dx;ssSet(ss.c,x,false);
  const arm=Math.abs(dx)>W*.32;if(arm!==ss.arm){ss.arm=arm;ss.c.classList.toggle('arm',arm);if(arm)try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}});
document.addEventListener('pointerup',()=>{if(!ss)return;const {c,dx,on,arm}=ss;ss=null;if(!on)return;c.classList.remove('swiping');swFired=true;setTimeout(()=>swFired=false,80);c.classList.remove('arm');ssSet(c,0,true);
  if(!arm)return;const id=c.dataset.ss;setTimeout(()=>{if(dx>0){S.plan[id]?H.remove(id):goingFlow(id)}else H.save(id)},160)});
document.addEventListener('pointercancel',()=>{if(ss&&ss.on){ss.c.classList.remove('arm');ssSet(ss.c,0,true)}ss=null});
/* horizontal rows: swipe on touch, drag with a mouse, edge fades show there's more */
function hsFade(e){const m=e.scrollWidth-e.clientWidth;e.classList.toggle('fl',e.scrollLeft>4);e.classList.toggle('fr',m>4&&e.scrollLeft<m-4)}
function hsDots(e){const d=e.nextElementSibling;if(!d||!d.classList.contains('cdots'))return;const n=e.children.length,i=Math.round(e.scrollLeft/Math.max(1,e.clientWidth));[...d.children].forEach((x,k)=>x.classList.toggle('on',k===Math.min(i,n-1)))}
function hsInit(){document.querySelectorAll('.hs').forEach(e=>{if(e.dataset.hs)return hsFade(e);e.dataset.hs=1;hsFade(e);
  if(e.closest('.moment')&&e.children.length>1&&!(e.nextElementSibling&&e.nextElementSibling.classList.contains('cdots'))){const d=document.createElement('div');d.className='cdots';d.setAttribute('aria-hidden','true');d.innerHTML='<i></i>'.repeat(e.children.length);e.after(d);hsDots(e)}
  e.addEventListener('scroll',()=>{hsFade(e);hsDots(e)},{passive:true});
  const sel=S.tab==='program'&&e.classList.contains('scr')?e.querySelector('[aria-pressed=true]'):null;if(sel){const er=e.getBoundingClientRect(),sr=sel.getBoundingClientRect();if(sr.right>er.right-8)e.scrollLeft+=sr.right-er.right+24}})}
/* Demo/settings button: tap to open, drag to move anywhere; position remembered */
const DB={x:null,y:null};
/* the phone column: full width on a phone, a 430px column on wide screens */
const PW=()=>innerWidth>=560?430:innerWidth,SX=()=>(innerWidth-PW())/2;
function dbPlace(){const b=$('#demob'),W=innerWidth,Hh=innerHeight,z=34;let p=S.dpos||{fx:1,fy:.58};
  const x=SX()+Math.min(PW()-z-6,Math.max(6,p.fx*(PW()-z))),y=Math.min(Hh-z-6,Math.max(6,p.fy*(Hh-z)));b.style.transform=`translate(${x}px,${y}px)`;DB.x=x;DB.y=y}
let dbd=null;
$('#demob').addEventListener('pointerdown',e=>{dbd={sx:e.clientX,sy:e.clientY,x:DB.x,y:DB.y,moved:false};try{$('#demob').setPointerCapture(e.pointerId)}catch(_){}});
$('#demob').addEventListener('pointermove',e=>{if(!dbd)return;const dx=e.clientX-dbd.sx,dy=e.clientY-dbd.sy;if(!dbd.moved&&Math.hypot(dx,dy)<6)return;dbd.moved=true;$('#demob').classList.add('dragging');
  const W=innerWidth,Hh=innerHeight,z=34,x=Math.min(SX()+PW()-z-6,Math.max(SX()+6,dbd.x+dx)),y=Math.min(Hh-z-6,Math.max(6,dbd.y+dy));$('#demob').style.transform=`translate(${x}px,${y}px)`;DB.x=x;DB.y=y});
$('#demob').addEventListener('pointerup',()=>{if(!dbd)return;const m=dbd.moved;dbd=null;$('#demob').classList.remove('dragging');
  if(m){S.dpos={fx:(DB.x-SX())/(PW()-34),fy:DB.y/(innerHeight-34)};save();swFired=true;setTimeout(()=>swFired=false,60)}});
$('#demob').addEventListener('pointercancel',()=>{dbd=null;$('#demob').classList.remove('dragging')});
window.addEventListener('resize',dbPlace);
let hd=null,hdMoved=false;
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button>0)return;const h=e.target.closest('.hs');if(!h||h.scrollWidth<=h.clientWidth)return;hd={h,x:e.clientX,l:h.scrollLeft};hdMoved=false});
document.addEventListener('pointermove',e=>{if(!hd)return;const dx=e.clientX-hd.x;if(!hdMoved&&Math.abs(dx)<6)return;hdMoved=true;hd.h.classList.add('drag');hd.h.scrollLeft=hd.l-dx});
document.addEventListener('pointerup',()=>{if(!hd)return;hd.h.classList.remove('drag');if(hdMoved){swFired=true;setTimeout(()=>swFired=false,60)}hd=null});
let sw=null,swFired=false,swOpen=null;
const REV=88;
function swSet(w,x,anim){const c=w.querySelector('.ncard');c.style.transition=anim?'transform .32s cubic-bezier(.2,.9,.3,1.1)':'none';c.style.transform=x?`translateX(${x}px)`:'';w.dataset.x=x||0;w.querySelector('.nact.l').style.visibility=x>0?'visible':'hidden';w.querySelector('.nact.r').style.visibility=x<0?'visible':'hidden'}
function swClose(){if(swOpen&&document.body.contains(swOpen))swSet(swOpen,0,true);swOpen=null}
function swCommit(w,dir){const c=w.querySelector('.ncard'),id=w.dataset.sw;swOpen=null;c.style.transition='transform .22s ease-in';c.style.transform=`translateX(${dir*110}%)`;
  setTimeout(()=>{if(w.dataset.stack)H.nread(id);else if(false)H.nrm(id);else H[w.dataset.rd==='1'?'nunread':'nread'](id)},200)}
document.addEventListener('pointerdown',e=>{const w=e.target.closest('[data-sw]');
  if(swOpen&&w!==swOpen&&!e.target.closest('.nact')){swClose();swFired=true;setTimeout(()=>swFired=false,400)}
  if(!w||e.button>0||e.target.closest('button'))return;
  sw={w,x:e.clientX,y:e.clientY,base:+(w.dataset.x||0),dx:0,on:false,pid:e.pointerId}});
document.addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(!sw.on){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){sw.on=true;try{sw.w.setPointerCapture(sw.pid)}catch(_){}}else if(Math.abs(dy)>10){sw=null;return}else return}
  let x=sw.base+dx;const W=sw.w.clientWidth;if(Math.abs(x)>W*.6)x=Math.sign(x)*(W*.6+(Math.abs(x)-W*.6)*.3);
  sw.dx=x;swSet(sw.w,x,false)});
document.addEventListener('pointerup',()=>{if(!sw)return;const {w,dx,on}=sw;sw=null;if(!on)return;swFired=true;setTimeout(()=>swFired=false,60);
  const W=w.clientWidth;
  if(Math.abs(dx)>W*.45)swCommit(w,Math.sign(dx));
  else if(Math.abs(dx)>50){swSet(w,Math.sign(dx)*REV,true);swOpen=w}
  else{swSet(w,0,true);if(swOpen===w)swOpen=null}});
document.addEventListener('pointercancel',()=>{if(sw&&sw.on)swSet(sw.w,0,true);sw=null});
let lpT=null,lpFired=false,lpXY=null;
document.addEventListener('pointerdown',e=>{const c=e.target.closest('[data-lp]');if(!c||e.button>0)return;lpXY=[e.clientX,e.clientY];lpFired=false;clearTimeout(lpT);lpT=setTimeout(()=>{lpFired=true;showCtx(c.dataset.lp)},480)});
document.addEventListener('pointermove',e=>{if(lpT&&lpXY&&Math.hypot(e.clientX-lpXY[0],e.clientY-lpXY[1])>8)clearTimeout(lpT)});
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(lpT)));
document.addEventListener('scroll',()=>clearTimeout(lpT),{passive:true});
document.addEventListener('contextmenu',e=>{const c=e.target.closest('[data-lp]');if(c){e.preventDefault();if(!$('#ctx').classList.contains('on')){clearTimeout(lpT);lpFired=true;showCtx(c.dataset.lp)}}});
/* Agenda favorites toggle: no whole-page blur. Only the favorite items that appear (or leave) animate;
   items already there glide to their new place if the layout shifts. */
function agFavSwap(on){
  const evs=()=>[...document.querySelectorAll('#main .ev[data-id]')],key=e=>e.dataset.id+(e.classList.contains('evfav')?':f':'');
  const go=()=>{const before=new Map(evs().map(e=>[key(e),e.getBoundingClientRect()]));S.afav=on;save();render();if(reduceMotion())return;
    evs().forEach(e=>{const r0=before.get(key(e)),r=e.getBoundingClientRect();
      if(!r0){e.animate(BLUR_IN,{duration:SW_IN,easing:SW_EASE,fill:'backwards'});return}
      const dx=r0.left-r.left,dy=r0.top-r.top;if(Math.abs(dx)>.5||Math.abs(dy)>.5||Math.abs(r0.width-r.width)>.5)
        e.animate([{transform:`translate(${dx}px,${dy}px)`,width:r0.width+'px'},{transform:'none',width:r.width+'px'}],{duration:320,easing:EASE})})};
  const gone=on?[]:evs().filter(e=>e.classList.contains('evfav'));
  if(!gone.length||reduceMotion())return go();
  let n=gone.length;gone.forEach(e=>{e.animate(BLUR_OUT,{duration:SW_OUT+40,easing:'ease-in',fill:'forwards'}).onfinish=()=>{if(--n===0)go()}})}
/* Rule for chip bars: a tapped chip scrolls to the front of its row when the row can scroll that far,
   so you always see the chips that are still available after it (and at the end of the row, the ones before it).
   It tracks the chip every frame while neighbouring chips fold open or closed. */
function chipFront(chip){const row=chip.closest('.scr.hs');if(!row||row.scrollWidth<=row.clientWidth+1)return;chipTrack(row)}
/* One rule for chip bars (also used when Favorites folds open): the first chip goes all the way left, the last all the way right,
   anything in between is centred as far as the row allows. The target is re-measured every frame while chips fold open or closed. */
function chipTarget(row){const W=[...row.querySelectorAll(':scope>.tchipw,:scope>button')],w=row.querySelector(':scope>.tchipw.sel')||W.find(x=>x.getAttribute('aria-pressed')==='true');if(!w)return row.scrollLeft;
  const i=W.indexOf(w),max=Math.max(0,row.scrollWidth-row.clientWidth),rr=row.getBoundingClientRect(),r=w.getBoundingClientRect();
  if(i<=0)return 0;if(i===W.length-1)return max;return Math.max(0,Math.min(max,row.scrollLeft+(r.left+r.width/2)-(rr.left+rr.width/2)))}
function chipTrack(row){if(row.__trk)cancelAnimationFrame(row.__trk);const start=row.scrollLeft,t0=performance.now(),D=reduceMotion()?1:420;
  const step=now=>{if(!row.isConnected)return;const p=Math.min(1,(now-t0)/D),e=1-Math.pow(1-p,3);row.scrollLeft=start+(chipTarget(row)-start)*e;if(p<1)row.__trk=requestAnimationFrame(step);else row.__trk=0};row.__trk=requestAnimationFrame(step)}
document.addEventListener('click',e=>{const c=e.target.closest('.typescr .tchipw, .typescr > button');if(c&&!e.target.closest('.tfav'))chipFront(c)},true);
/* Native-style view hierarchy: once a full-screen layer (detail page, notifications, search, Agentforce) has finished covering
   the screen, the screen underneath leaves the visible hierarchy (hidden + inert), like a view controller under a pushed one.
   It comes back the moment that layer starts to leave: a close, a back tap, or an edge swipe. */
{const B=document.body;let ct=0;
 const full=()=>['dpopen','ncopen','spopen','agopen'].some(c=>B.classList.contains(c));
 const uncover=()=>{clearTimeout(ct);if(B.classList.contains('covered'))B.classList.remove('covered');const m=$('#main');if(m&&m.inert)m.inert=false};
 const cover=()=>{clearTimeout(ct);ct=setTimeout(()=>{const dp=$('#dp');if(full()&&!(dp&&dp.classList.contains('edge'))){B.classList.add('covered');const m=$('#main');if(m)m.inert=true}},460)};
 new MutationObserver(()=>{if(!full())uncover();else if(!B.classList.contains('covered'))cover()}).observe(B,{attributes:true,attributeFilter:['class']});
 {const dp=$('#dp');if(dp)new MutationObserver(()=>{if(dp.classList.contains('edge'))uncover()}).observe(dp,{attributes:true,attributeFilter:['class']})}
 window.__uncover=uncover}
closeDP=(f=>function(...a){window.__uncover&&window.__uncover();return f.apply(this,a)})(closeDP);
closeNC=(f=>function(...a){window.__uncover&&window.__uncover();return f.apply(this,a)})(closeNC);
closeSearch=(f=>function(...a){window.__uncover&&window.__uncover();return f.apply(this,a)})(closeSearch);
/* Time-of-day scrubber: drag either thumb (or tap the track to move the nearest one); it snaps to half hours and the two thumbs
   keep at least 30 min apart. While dragging only the scrubber updates; on release the filter applies and the result count refreshes. */
{let g=null;
 const geo=w=>{const tr=w.querySelector('.trs').getBoundingClientRect();return {tr,A:+w.dataset.a,B:+w.dataset.b}};
 /* a handle stands on a step: left handle = start of that half hour, right handle = its end */
 const valH=(w,x,i)=>{const {tr,A,B}=geo(w);const f=Math.max(0,Math.min(1,(x-tr.left)/tr.width))*(B-A);return A+(i?Math.ceil(f/30):Math.floor(f/30))*30};
 const val=(w,x)=>{const {tr,A,B}=geo(w);const v=A+Math.max(0,Math.min(1,(x-tr.left)/tr.width))*(B-A);return Math.round(v/30)*30};
 const paint=(w,r)=>{const {A,B}=geo(w),pc=v=>((v-A)/(B-A)*100).toFixed(3)+'%';const s=w.querySelector('.trs');s.style.setProperty('--l',pc(r[0]));s.style.setProperty('--r',pc(r[1]));
   const full=r[0]<=A&&r[1]>=B;w.querySelectorAll('.trk').forEach((k,i)=>{k.setAttribute('aria-valuenow',r[i]);k.setAttribute('aria-valuetext',t(r[i]));k.dataset.t=t(r[i])});
   w.querySelectorAll('.trk').forEach((k,i)=>{const f=(r[i]-A)/(B-A);k.classList.toggle('edl',f<.12);k.classList.toggle('edr',f>.88)});w.querySelectorAll('.trc').forEach(c=>{const x=+c.dataset.x;c.classList.toggle('on',x>=r[0]&&x<=r[1])});trRoll(r)};
 /* while dragging, the time that changes rolls like the result count: up when it gets later, down when earlier */
 const trRoll=r=>{document.querySelectorAll('#sheet .trvr').forEach((sp,i)=>{const was=+sp.dataset.v;if(was===r[i])return;sp.dataset.v=r[i];
   const nw=document.createElement('i');nw.textContent=t(r[i]).replace(':00','') /* same as the ruler labels: whole hours drop :00 (10 PM), half hours keep it (9:30 PM) */;const w0=sp.getBoundingClientRect().width;sp.querySelectorAll('i.old').forEach(x=>x.remove());const od=sp.querySelector('i');if(od)od.className='old';sp.appendChild(nw);
   if(reduceMotion()||!od){if(od)od.remove();return}const up=r[i]>was,E='cubic-bezier(.2,.9,.25,1)';
   /* BLUR ROLL (owner 30 Nov): with whole hours shortened (10 PM vs 9:30 PM) the label changes width, so the numbers blur as they
      roll in and out, and the pill eases to the new width instead of jumping */
   const cs=getComputedStyle(sp),w1=nw.getBoundingClientRect().width+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight);
   sp.getAnimations().forEach(x=>x.cancel());if(Math.abs(w1-w0)>.5)sp.animate([{width:w0+'px'},{width:w1+'px'}],{duration:240,easing:E});
   nw.animate([{transform:`translateY(${up?70:-70}%)`,opacity:0,filter:'blur(4px)'},{transform:'none',opacity:1,filter:'blur(0)'}],{duration:260,easing:E});
   od.animate([{transform:'none',opacity:1,filter:'blur(0)'},{transform:`translateY(${up?-70:70}%)`,opacity:0,filter:'blur(4px)'}],{duration:220,easing:E,fill:'forwards'}).onfinish=()=>od.remove()})};
 document.addEventListener('pointerdown',e=>{const s=e.target.closest('#sheet .trs');if(!s)return;const w=s.closest('.trw'),F=fl(),{A,B}=geo(w);const r=trOn(F)?F.tr.slice():[A,B];
   const v=val(w,e.clientX);let i=e.target.closest('.trk')?+e.target.closest('.trk').dataset.i:(Math.abs(v-r[0])<=Math.abs(v-r[1])?0:1);
   g={w,r,i,id:e.pointerId};w.querySelectorAll('.trk').forEach(k=>k.classList.toggle('act',+k.dataset.i===i));s.setPointerCapture&&s.setPointerCapture(e.pointerId);w.classList.add('drag');{const tv=$(`#sheet .trvr[data-i="${i}"]`);if(tv)tv.classList.add('hot')} /* only the time being dragged (from or to) lights up */e.preventDefault();e.stopPropagation();move(e.clientX)},true);
 const move=x=>{if(!g)return;const {A,B}=geo(g.w);let v=val(g.w,x);if(g.i===0)v=Math.min(v,g.r[1]-TRMIN);else v=Math.max(v,g.r[0]+TRMIN);v=Math.max(A,Math.min(B,v));if(v!==g.r[g.i]){g.r[g.i]=v;paint(g.w,g.r);if(window.flLive){const LF={...fl(),tr:(g.r[0]<=A&&g.r[1]>=B)?null:g.r.slice()};flLive(LF);window.flSecSum&&flSecSum(LF)}try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}}};
 document.addEventListener('pointermove',e=>{if(!g||e.pointerId!==g.id)return;e.preventDefault();move(e.clientX)},true);
 const up=e=>{if(!g)return;const w=g;g=null;w.w.classList.remove('drag');document.querySelectorAll('#sheet .trvr.hot').forEach(x=>x.classList.remove('hot'));w.w.querySelectorAll('.trk').forEach(k=>k.classList.remove('act'));const {A,B}=geo(w.w);fl().tr=(w.r[0]<=A&&w.r[1]>=B)?null:w.r.slice();save();render()};
 document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 document.addEventListener('keydown',e=>{const k=e.target.closest&&e.target.closest('#sheet .trk');if(!k||!/Arrow(Left|Right)/.test(e.key))return;const w=k.closest('.trw'),{A,B}=geo(w),F=fl(),r=trOn(F)?F.tr.slice():[A,B],i=+k.dataset.i,d=e.key==='ArrowLeft'?-30:30;
   r[i]=Math.max(i?r[0]+TRMIN:A,Math.min(i?B:r[1]-TRMIN,r[i]+d));F.tr=(r[0]<=A&&r[1]>=B)?null:r;save();render();e.preventDefault();setTimeout(()=>{const n=$(`#sheet .trk[data-i="${i}"]`);n&&n.focus()},0)})}
/* card pressed state: the whole item (content + the row its buttons live in) tints while you press it; a button keeps its own state */
{let cur=null;const off=()=>{if(cur){cur.classList.remove('prs');cur=null}};
 document.addEventListener('pointerdown',e=>{const f=e.target.closest('.sc-list .scf');if(!f||e.target.closest('.scacts button'))return;if(!e.target.closest('.scm,.scacts'))return;off();cur=f;f.classList.add('prs')},true);
 ['pointerup','pointercancel','scroll'].forEach(t=>addEventListener(t,off,true));document.addEventListener('pointermove',e=>{if(cur&&!cur.contains(document.elementFromPoint(e.clientX,e.clientY)))off()},true)}
/* toggling an option pulses its section's indicator (the dot on the right), so you see the section updated */
document.addEventListener('click',e=>{const b=e.target.closest('#sheet [data-act=fltog],#sheet [data-act=flbool],#sheet [data-act=lentog],#sheet [data-act=flset]');if(!b||reduceMotion())return;
  const sb=b.closest('.flsb');const h=sb&&sb.previousElementSibling&&sb.previousElementSibling.classList.contains('flsh')?sb.previousElementSibling:null;const k=h&&h.dataset.sec;if(!k)return;
  setTimeout(()=>{const H=document.querySelector(`#sheet .flsh[data-sec="${k}"]`);if(!H)return;const t=H.querySelector('.flst'),d=H.querySelector('.flss');
    /* only the indicator on the right pulses (the selection dot or the time range); the title text stays still */
    if(d)d.animate([{transform:'scale(1)'},{transform:'scale(1.35)',offset:.35},{transform:'scale(1)'}],{duration:380,easing:'cubic-bezier(.2,.9,.3,1.2)'})},30)},true);
/* filter page: the top bar's fade blur shows only while the page is scrolled */
{const sh=document.getElementById('sheet');if(sh){const u=()=>sh.classList.toggle('scd',sh.scrollTop>2);sh.addEventListener('scroll',u,{passive:true});new MutationObserver(u).observe(sh,{attributes:true,attributeFilter:['class']})}}
{const L=document.createElement('div');L.id='hdrblur';L.setAttribute('aria-hidden','true');document.body.appendChild(L);let raf=0,late=0;
 const sync=()=>{raf=0;let t=1e9,bt=-1e9;if(S.tab==='program'||S.tab==='plan')document.querySelectorAll(S.tab==='plan'?'#main .sech,#main .gh,#main .typerow,#main .schplanw':'#main .sech,#main .gh').forEach(x=>{const r=x.getBoundingClientRect();if(r.bottom<-100||r.top>innerHeight*.6)return;
     const cs=getComputedStyle(x);if(cs.position!=='sticky')return;const T=parseFloat(cs.top)||0;if(r.top>T+1.5)return; /* only headers pinned (or being pushed) at the top */
     if((parseFloat(cs.opacity)||0)<.05)return;const b=getComputedStyle(x,'::before');if(b.display==='none'||b.content==='none'||!b.backdropFilter||b.backdropFilter==='none'||(parseFloat(b.opacity)||0)<.05)return;
     const top=r.top+(parseFloat(b.top)||0),bot=r.bottom-(parseFloat(b.bottom)||0);if(bot<=top)return;t=Math.min(t,top);bt=Math.max(bt,bot)});
   if(bt>t&&bt>0){L.style.top=Math.max(0,t)+'px';L.style.height=(bt-Math.max(0,t))+'px';L.classList.add('on')}else L.classList.remove('on')};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(sync);clearTimeout(late);late=setTimeout(()=>requestAnimationFrame(sync),220)};
 addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);new MutationObserver(kick).observe($('#main'),{childList:true,subtree:true});kick()}
let _dg=null;function dayGhost(){if(!_dg){_dg=document.createElement('span');_dg.id='dayghost';_dg.setAttribute('aria-hidden','true');document.body.appendChild(_dg)}return _dg}
/* Search morph: the round Search button grows into the search field (it widens to the left from the button's own spot and rises into
   the top bar), the close button and the text fade in after it. Closing runs it backwards: the field shrinks back into the button. */
function spMorph(open){const lb=$('#spf label'),ts=$('#tsearch'),cb=$('#spf .gb'),q=$('#q');
  if(reduceMotion()||!lb||!ts||!ts.offsetParent&&getComputedStyle(ts).display==='none')return null;
  lb.getAnimations().forEach(a=>a.cancel());lb.style.flex='';lb.style.marginLeft='';
  const r=ts.getBoundingClientRect(),L=lb.getBoundingClientRect();if(!r.width||!L.width)return null;
  lb.style.flex='none';lb.style.marginLeft='auto';
  const small={width:r.width+'px',transform:`translate(${(r.right-L.right).toFixed(1)}px,${(r.top-L.top).toFixed(1)}px)`,paddingLeft:((r.width-18)/2)+'px',paddingRight:'0px'},
        big={width:L.width+'px',transform:'none',paddingLeft:'14px',paddingRight:'14px'};
  const D=open?420:320,E='cubic-bezier(.2,.9,.25,1)';
  const a=lb.animate(open?[small,big]:[big,small],{duration:D,easing:open?E:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
  if(q)q.animate(open?[{opacity:0},{opacity:0,offset:.45},{opacity:1}]:[{opacity:1},{opacity:0,offset:.4},{opacity:0}],{duration:D,fill:'forwards'});
  if(cb)cb.animate(open?[{opacity:0,transform:'scale(.6)',filter:'blur(4px)'},{opacity:0,transform:'scale(.6)',filter:'blur(4px)',offset:.35},{opacity:1,transform:'none',filter:'blur(0)'}]:[{opacity:1,transform:'none',filter:'blur(0)'},{opacity:0,transform:'scale(.6)',filter:'blur(4px)',offset:.5},{opacity:0,transform:'scale(.6)',filter:'blur(4px)'}],{duration:D,easing:E,fill:'forwards'});
  ts.style.opacity='0';
  const end=()=>{[lb,q,cb].forEach(e=>e&&e.getAnimations().forEach(x=>x.cancel()));lb.style.flex='';lb.style.marginLeft='';if(!open)ts.style.opacity=''};
  a.onfinish=()=>{if(open)end()};return {a,end}}
openSearch=(f=>function(...a){const r=f.apply(this,a);spMorph(true);return r})(openSearch);
closeSearch=(f=>function(...a){if(!spOpen)return f.apply(this,a);document.body.classList.add('spclosing');const m=spMorph(false);const r=f.apply(this,a);
  const done=()=>{document.body.classList.remove('spclosing');if(m)m.end();$('#tsearch').style.opacity=''};
  if(m){m.a.onfinish=done;setTimeout(done,500)}else done();return r})(closeSearch);
agCloseFn=(f=>function(...a){window.__uncover&&window.__uncover();return f.apply(this,a)})(agCloseFn);
document.addEventListener('click',e=>{
  if(lpFired){lpFired=false;e.preventDefault();return}
  if(swFired){swFired=false;e.preventDefault();return}
  const na=e.target.closest('.nact');if(na){e.preventDefault();const w=na.closest('.nwrap');swCommit(w,na.classList.contains('r')?-1:1);return}
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  if(b.id==='ctx'&&e.target!==b)return;
  const f=H[b.dataset.act];if(f){e.preventDefault();f(b.dataset.id,b)}
});
document.addEventListener('input',e=>{if(e.target.id==='q'){S.q=e.target.value;$('#spr').innerHTML=spResults();$('#sp').scrollTop=0}});
document.addEventListener('submit',e=>{if(e.target.id!=='bf')return;e.preventDefault();
  const tm=v=>{const[h,m]=v.split(':').map(Number);return h*60+m};
  const title=$('#bt').value.trim(),st=tm($('#bs').value||'0:0'),en=tm($('#be').value||'0:0'),er=$('#berr');
  if(!title){er.textContent='Give it a title.';er.style.color='var(--redt)';return}
  if(en<=st){er.textContent='End time must be after the start.';er.style.color='var(--redt)';return}
  const d=+$('#bd').value;closeSheet();
  commit(()=>{S.blocks.push({id:'b'+Date.now(),title,day:d,start:st,end:en,venue:$('#bv').value,note:''});S.day=d},'Time blocked',true);if(S.tab!=='plan')go('plan')});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#dm').classList.contains('on'))closeDM();else if($('#ctx').classList.contains('on'))hideCtx();else if($('#alert').classList.contains('on'))hideAlert();else if(sheet)closeSheet();else if(dpId)closeDP();else if(agOpen)agCloseFn();else if(spOpen)closeSearch();else if(ncOpen)closeNC()}});
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TITLES[h]&&h!==S.tab)go(h)});

/* Agentforce title: now and then the contextual question slides in, then the title comes back */
function agHint(){const a=$('#agacc'),bd=document.body;if(!a||reduceMotion()||bd.classList.contains('agbig')||bd.classList.contains('agopen')||bd.classList.contains('tbmin')||bd.classList.contains('hasfab'))return;a.classList.add('hint');setTimeout(()=>a.classList.remove('hint'),2600)}
setTimeout(agHint,2500);setInterval(agHint,14000);
/* Changing day: blur replace */
/* In-page content replace: everything below the page's own controls (day picker or type chips) blurs out,
   the state changes, and the new content resolves from a blur. Used for days, types, filters and favourites. */
/* the blur only touches what's on screen: a tall list is split into its visible blocks (cheap on a phone, and nothing off-screen pops) */
const visBlocks=els=>{const out=[],H=innerHeight,go=e=>{const r=e.getBoundingClientRect();if(r.bottom<0||r.top>H||!r.height)return;
  if(r.height>H*1.2&&e.children.length){[...e.children].forEach(go);return}out.push(e)};els.forEach(go);return out};
const swapEls=()=>{const ctl=$('#main .segc.days2')||$('#main .typerow');if(!ctl)return[];const L=[];let n=ctl.nextElementSibling;while(n){if(!n.classList.contains('scr')&&!n.classList.contains('typerow'))L.push(n);n=n.nextElementSibling}return visBlocks(L)};
let swapBusy=false;
const SW_OUT=90,SW_IN=240,SW_EASE='cubic-bezier(.3,.7,.4,1)'; /* blur-in eases evenly so the reveal stays visible */
/* Favorites filter on a type chip: headers stay put. Turning it on, everything that isn't a favorite folds away
   (a whole time group at once when none of it is a favorite); turning it off, the rest unfolds back in.
   The first item you can see stays at the same height on screen the whole time. */
const ffKey=e=>e.dataset.lp||((e.querySelector('[data-act=info]')||{}).dataset||{}).id;
const ffItems=()=>[...document.querySelectorAll('#plist .sc[data-lp],#plist .recdemo')];
const ffBox=e=>e.closest('.ghsec')||e.closest('.shsec:not(:has(>.dayh))')||null;
function ffPin(){const nb=$('#nav').getBoundingClientRect().bottom+120;const A=ffItems().find(e=>e.getBoundingClientRect().bottom>nb);if(!A)return ()=>{};const k=ffKey(A),t0=A.getBoundingClientRect().top;
  return ()=>{const B=ffItems().find(e=>ffKey(e)===k)||A;if(!B.isConnected)return;const d=B.getBoundingClientRect().top-t0;if(Math.abs(d)>.5)window.scrollBy(0,d)}}
function ffRun(ms,pin){const t=performance.now();const f=()=>{pin();if(performance.now()-t<ms)requestAnimationFrame(f)};requestAnimationFrame(f)}
let ffBusy=false;
function favFilter(apply,on){if(ffBusy)return;const E='cubic-bezier(.3,0,.2,1)',D=300;
  if(reduceMotion()){apply();render();return}
  ffBusy=true;const nb=$('#nav').getBoundingClientRect().bottom+120,anc=()=>ffItems().find(e=>e.getBoundingClientRect().bottom>nb);
  /* only what's below the first visible item moves on screen; anything above it changes in one go while the view holds still */
  if(on){const fav=new Set(S.saved),all=ffItems(),out=all.filter(e=>!fav.has(ffKey(e)));const tgt=new Set();
    out.forEach(e=>{const b=ffBox(e);if(b&&[...b.querySelectorAll('.sc[data-lp],.recdemo')].every(x=>!fav.has(ffKey(x))))tgt.add(b);else tgt.add(e)});
    const pin=ffPin(),A=anc(),aTop=A?A.getBoundingClientRect().top:0;
    [...tgt].forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom<=aTop+1||r.top>innerHeight+200){e.style.display='none';return}const h=r.height;e.style.overflow='hidden';
      e.animate([{height:h+'px',opacity:1,filter:'blur(0)'},{height:'0px',opacity:0,filter:'blur(6px)',marginTop:'0px',marginBottom:'0px',paddingTop:'0px',paddingBottom:'0px'}],{duration:D,easing:E,fill:'forwards'})});
    pin();
    setTimeout(()=>{const pin2=ffPin();apply();render();pin2();ffBusy=false},D)}
  else{const before=new Set(ffItems().map(ffKey)),pin=ffPin();apply();render();pin();
    const now=ffItems(),add=now.filter(e=>!before.has(ffKey(e)));const tgt=new Set();
    add.forEach(e=>{const b=ffBox(e);if(b&&[...b.querySelectorAll('.sc[data-lp],.recdemo')].every(x=>!before.has(ffKey(x))))tgt.add(b);else tgt.add(e)});
    const A=anc(),aTop=A?A.getBoundingClientRect().top:0;
    [...tgt].forEach(e=>{const r=e.getBoundingClientRect();if(r.top<aTop-1||r.top>innerHeight+200)return;const h=r.height;e.style.overflow='hidden';
      e.animate([{height:'0px',opacity:0,filter:'blur(6px)'},{height:h+'px',opacity:1,filter:'blur(0)'}],{duration:D,easing:E}).onfinish=()=>{e.style.overflow=''}});
    setTimeout(()=>ffBusy=false,D)}}
/* Favorites filter: the whole list blurs out as one, and the filtered list blurs back in (headers included, no per-item motion) */
let fbBusy=false;
/* one blur layer over everything under the chip row (lists, pinned headers, floating day controls), so the whole area blurs as one */
/* System rule (transitions): blur the full page only when you switch to another page (another tab, or another chip's page such as
   Sessions → Demos: blurSwap). A change INSIDE the page you're on (Favorites on/off in a chip, applying or clearing filters) keeps the
   page in place so you see you're in the same context: only the content that changes fades and settles (inPageSwap), and any control
   that appears or disappears because of it (like the Filters chip) animates in or out on its own. Single items that come or go may
   blur in or out one by one; the page itself never does. */
function inPageSwap(apply){const tr=$('#main .typerow');if(reduceMotion()||!tr||fbBusy){apply();render();return}fbBusy=true;const an=scrollY>40?listAnchor():null;
  const fb=$('#flfab'),was=!!(fb&&fb.classList.contains('on'));
  /* HEADERS STAY PUT (owner 1 Dec): only the list content fades and drops, item by item; the pinned day title, its band, the chevron and the
     Filters button don't move or blink, because they stay the same. The list itself is never one fading layer, so the band and its blur stay
     exactly as they are. If the pinned day is a different one after the swap, only its title fades in. */
  const LST=()=>$('#plist')||$('#main');
  const pinEl=()=>{const D=[...document.querySelectorAll('#main .alld .sech.dayh')];let c=null;D.forEach(h=>{const T=parseFloat(getComputedStyle(h).top)||0;if(h.getBoundingClientRect().top<=T+12)c=h});return c};
  const items=()=>{const bot=innerHeight+40,P=pinEl();return [...LST().querySelectorAll('.grp,.gh,.ev,.empty,.flnote,.sech.dayh>*')].filter(e=>!(P&&P.contains(e))&&(r=>r.bottom>-40&&r.top<bot&&r.height>0)(e.getBoundingClientRect()))}; /* every visible item, also the titles of days further down; only the pinned day title stays */
  const pinT=()=>{const c=pinEl();return c?c.textContent.trim():''};
  const t0=pinT();window.__swapFix=true;
  items().forEach(e=>e.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 4px'}],{duration:140,easing:'ease-in',fill:'forwards'}));
  setTimeout(()=>{apply();render();listRestore(an);
    /* no snap-glide right after a swap: the list lands where it lands, it doesn't drift on its own afterwards (owner 1 Dec) */
    window.__noSnapUntil=performance.now()+1200;
    const f=$('#flfab'),now=!!(f&&f.classList.contains('on'));
    window.__swapFix=false;dayCur();window.__swapFix=true;setTimeout(()=>{window.__swapFix=false;dayCur()},270);
    items().forEach(e=>e.animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:260,easing:SW_EASE,fill:'backwards'}));
    {const t1=pinT();if(t1&&t1!==t0){const D=[...document.querySelectorAll('#main .alld .sech.dayh')].find(h=>h.textContent.trim()===t1);const sp=D&&D.querySelector('.daybtn>span');if(sp)sp.animate([{opacity:0},{opacity:1}],{duration:260,easing:SW_EASE})}}
    if(f&&was&&!now){f.classList.add('on');f.style.pointerEvents='none';
      f.animate([{opacity:1,transform:'scale(1)',filter:'blur(0)'},{opacity:0,transform:'scale(.7)',filter:'blur(6px)'}],{duration:240,easing:'ease-in',fill:'forwards'}).onfinish=a=>{f.classList.remove('on');f.style.pointerEvents='';f.getAnimations().forEach(x=>x.cancel())}}
    else if(f&&!was&&now)f.animate([{opacity:0,transform:'scale(.7)',filter:'blur(6px)'},{opacity:1,transform:'scale(1.04)',filter:'blur(0)',offset:.7},{opacity:1,transform:'scale(1)',filter:'blur(0)'}],{duration:380,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'});
    setTimeout(()=>fbBusy=false,260)},reduceMotion()?0:140)}
/* PINNED LABELS STAY ON TOP (owner 1 Dec): in the Sessions list the pinned time label must never sit inside a fading container (that drops it
   under the header blur for a moment, so it looks lighter, then snaps back). There the items fade one by one instead of their sections */
const alldItems=()=>{const A=$('#main .alld');if(!A)return null;const bot=innerHeight+40;return [...A.querySelectorAll('.grp,.gh,.ev,.empty,.flnote,.sech.dayh>*')].filter(e=>!(e.classList.contains('gh')&&e.style.opacity!=='')&&(r=>r.bottom>-40&&r.top<bot&&r.height>0)(e.getBoundingClientRect()))}; /* a time label being pushed away keeps its own fade (it would otherwise show up under the day title) */
const swapTargets=()=>{const A=$('#main .alld');if(!A)return swapEls();const it=alldItems();return swapEls().filter(e=>!e.contains(A)&&!A.contains(e)&&e!==A).concat(it)};
function blurSwap(fn,after){
  const els=swapTargets();if(reduceMotion()||!els.length||swapBusy){fn();render();after&&after();return}
  swapBusy=true;els.forEach(e=>e.animate(BLUR_OUT,{duration:SW_OUT,easing:'ease-in',fill:'forwards'}));
  setTimeout(()=>{fn();render();after&&after();swapTargets().forEach(e=>e.animate(BLUR_IN,{duration:SW_IN,easing:SW_EASE,fill:'backwards'}));setTimeout(()=>swapBusy=false,SW_IN)},SW_OUT)}
let dayBusy=false;
const dayEls=()=>{const sg=$('#main .segc.days2')||$('#main .dayrow');if(!sg)return[];const L=[];let n=sg.nextElementSibling;while(n){if(!n.classList.contains('scr')&&!n.classList.contains('typerow'))L.push(n);n=n.nextElementSibling}return L};

/* segmented thumb: placed under the pressed segment; when the same control stays on screen it slides there */
function segPlace(seg,anim){let th=seg.querySelector(':scope>.segthumb');if(!th){th=document.createElement('i');th.className='segthumb';seg.prepend(th);anim=false}
  const b=seg.querySelector(':scope>button[aria-pressed=true]');seg.classList.add('hasthumb');if(!b){th.style.opacity='0';return}th.style.opacity='';
  const x=b.offsetLeft,w=b.offsetWidth;if(!anim){th.style.transition='none';th.style.transform=`translateX(${x}px)`;th.style.width=w+'px';th.offsetWidth;th.style.transition=''}else{th.style.transform=`translateX(${x}px)`;th.style.width=w+'px'}}

/* Buttons animate their own changes (a reusable rule): when a re-render changes a keyed button, it eases from its old
   size and colours to the new ones, a changed label blur-replaces, and a changed icon pops in. */
/* list cards: when a session goes into your plan the bookmark button blurs out where it stood (the buttons don't merge);
   when it leaves your plan the bookmark blurs back in */
function cardBmPlay(root,m){if(!m||!Object.keys(m).length)return;
  Object.keys(m).filter(k=>k.startsWith('cb:')).forEach(k=>{if(root.querySelector(`[data-ak="${k}"]`))return;const o=m[k];if(!o.html)return;
    const host=root.querySelector(`[data-ak="cm:${k.slice(3)}"]`);if(!host)return;
    const g=document.createElement('div');g.innerHTML=o.html;const el=g.firstElementChild;['data-act','data-ak','data-id'].forEach(a=>el.removeAttribute(a));el.classList.remove('press');el.setAttribute('aria-hidden','true');
    /* the ghost sits inside the card's own action row, at the bookmark's place (right edge), so it fades exactly where it was */
    const row=host.parentElement;if(getComputedStyle(row).position==='static')row.style.position='relative';
    const rr=row.getBoundingClientRect(),hr=host.getBoundingClientRect(),pr=parseFloat(getComputedStyle(row).paddingRight)||0;
    Object.assign(el.style,{position:'absolute',right:pr+'px',left:'auto',top:(hr.top-rr.top+(hr.height-o.h)/2)+'px',width:o.w+'px',height:o.h+'px',margin:0,zIndex:2,pointerEvents:'none'});row.appendChild(el);
    el.animate([{filter:'blur(0)',opacity:1,transform:'scale(1)'},{filter:'blur(10px)',opacity:0,transform:'scale(.7)'}],{duration:300,easing:'ease-in',fill:'forwards'}).onfinish=()=>el.remove()});
  root.querySelectorAll('[data-ak^="cb:"]').forEach(b=>{if(m[b.dataset.ak]||!m[`cm:${b.dataset.ak.slice(3)}`])return;b.animate([{filter:'blur(10px)',opacity:0,transform:'scale(.7)'},{filter:'blur(0)',opacity:1,transform:'scale(1)'}],{duration:320,delay:120,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'})})}
/* the bookmark cut out of the calendar icon sits inside an SVG <mask>, where CSS animations don't render;
   so it drops in by stepping its own transform/opacity attributes each frame */
function bmDrop(el,from,dur,delay){if(!el||reduceMotion())return;const t0=performance.now()+(delay||0),ease=x=>1-Math.pow(1-x,3);
  el.setAttribute('transform',`translate(0 ${from})`);el.setAttribute('opacity','0');
  const f=now=>{const k=Math.min(1,Math.max(0,(now-t0)/dur));let y,o;if(k<.7){const q=ease(k/.7);y=from+(1.2-from)*q;o=q}else{const q=(k-.7)/.3;y=1.2*(1-q);o=1}
    el.setAttribute('transform',`translate(0 ${y.toFixed(2)})`);el.setAttribute('opacity',o.toFixed(2));if(k<1)requestAnimationFrame(f);else{el.removeAttribute('transform');el.removeAttribute('opacity')}};requestAnimationFrame(f)}
function btnSnap(root){const m={};if(!root)return m;{const hp=root.querySelector('.agline,.moment.free.mini');m.__help=hp?hp.textContent:null}m.__lk=!!root.querySelector('.acts .alink');root.querySelectorAll('[data-ak]').forEach(b=>{const cs=getComputedStyle(b),r=b.getBoundingClientRect();m[b.dataset.ak]={w:r.width,x:r.left,y:r.top,h:r.height,html:(b.dataset.ak==='fav'||b.dataset.ak==='acts0'||b.dataset.ak.startsWith('cb:'))?b.outerHTML:'',ir:b.dataset.ak==='fav'&&b.querySelector('svg')?b.querySelector('svg').getBoundingClientRect().toJSON():null,bg:cs.backgroundColor,c:cs.color,lab:(b.querySelector('.bl')||{}).textContent,ico:((b.querySelector('svg')||{}).outerHTML||'').replace(/calbm\d+/g,'calbm')}});return m}
/* Adding to your agenda: the bookmark button flies into the agenda button and becomes the bookmark inside its calendar icon.
   Removing: the bookmark button pops back out next to it. */
/* Adding to your agenda, as one morph:
   1) the bookmark button slides left until it touches the agenda button (both still in their old look);
   2) on contact they become one shape, a gradient from the old agenda colour into the bookmark's, which then animates on:
      it shrinks to the new button's width while the new state (green, calendar with bookmark, "Planner") resolves in it.
   Removing: the bookmark button slides back out from behind the agenda button. */
function btnSwallow(root,m){const o=m.fav,o0=m.acts0,now=root.querySelector('[data-ak="fav"]');
  if(o&&o.html&&o0&&o0.html&&!now){const lb=root.querySelector('.acts .btn[data-ak="acts0"]');if(!lb||!lb.querySelector('svg.calbm,svg.wlic'))return;
    const A=lb.parentElement,Ar=A.getBoundingClientRect(),L=lb.getBoundingClientRect(),fin=getComputedStyle(lb).backgroundColor,D1=170,D2=300,E1='cubic-bezier(.5,0,.75,.4)',E2='cubic-bezier(.2,.8,.2,1)';
    if(getComputedStyle(A).position==='static')A.style.position='relative';
    const mk=(html,x,y,w,h,z)=>{const g=document.createElement('div');g.innerHTML=html;const el=g.firstElementChild;['data-act','data-ak','data-id'].forEach(k=>el.removeAttribute(k));el.classList.remove('press');el.setAttribute('aria-hidden','true');
      Object.assign(el.style,{position:'absolute',left:(x-Ar.left)+'px',top:(y-Ar.top)+'px',width:w+'px',height:h+'px',margin:0,zIndex:z,pointerEvents:'none'});A.appendChild(el);return el};
    /* phase 1: old agenda button stays put, the bookmark button slides into it */
    const gl=mk(o0.html,o0.x,L.top+(L.height-o0.h)/2,o0.w,o0.h,3),gf=mk(o.html,o.x,L.top+(L.height-o.h)/2,o.w,o.h,3);
    const touch=o0.x+o0.w-o.x,fbg=getComputedStyle(gf).backgroundColor,lbg=getComputedStyle(gl).backgroundColor;
    gf.animate([{transform:'none'},{transform:`translateX(${touch}px)`}],{duration:D1,easing:E1,fill:'forwards'}).onfinish=()=>gf.remove();
    gl.animate([{opacity:1},{opacity:1}],{duration:D1,fill:'forwards'}).onfinish=()=>gl.remove();
    /* phase 2: one gradient shape (old agenda colour into the bookmark's) that shrinks to the new width and fades into the new button */
    const C=o0.w+o.w,gs=document.createElement('div');Object.assign(gs.style,{position:'absolute',left:(o0.x-Ar.left)+'px',top:(L.top-Ar.top)+'px',height:L.height+'px',width:C+'px',borderRadius:L.height/2+'px',zIndex:0,pointerEvents:'none',
      background:`linear-gradient(90deg,${lbg} 0%,${lbg} ${Math.round(o0.w/C*70)}%,${fbg} 100%)`,opacity:0});A.appendChild(gs);
    gs.animate([{width:C+'px',opacity:1},{width:L.width+'px',opacity:0}],{duration:D2,delay:D1,easing:E2,fill:'forwards'}).onfinish=()=>gs.remove();
    lb.style.position=lb.style.position||'relative';lb.style.zIndex='1';lb.classList.add('swm');setTimeout(()=>lb.classList.remove('swm'),D1+D2);
    lb.animate([{width:C+'px',backgroundColor:'transparent',opacity:0},{width:C+'px',backgroundColor:'transparent',opacity:1,offset:.01},{width:L.width+'px',backgroundColor:fin,opacity:1}],{duration:D2,delay:D1,easing:E2,fill:'backwards'});
    lb.animate([{opacity:0},{opacity:0}],{duration:D1});
    /* the bookmark lands in the calendar; then one soft bounce on the new state */
    const bm=lb.querySelector('svg.calbm .cbm,svg.wlic .cbm');if(bm)bmDrop(bm,-10,460,D1+120); /* same drop as everywhere else (owner 1 Dec): it was 280ms under the morph and went unseen */
    lb.animate([{transform:'scale(1)'},{transform:'scale(1.05)',offset:.4},{transform:'scale(.985)',offset:.75},{transform:'scale(1)'}],{duration:340,delay:D1+D2-40,easing:'ease-out'});
    m.__swallowed=true;m.__D1=D1}
  else if(!o&&now&&Object.keys(m).some(k=>k.startsWith('acts')))now.animate([{transform:'translateX(-40px) scale(.4)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay:60,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'})}
function btnPlay(root,m){if(!root||reduceMotion())return;btnSwallow(root,m);cardBmPlay(root,m);
  /* the help line under the actions changes with the status: its text blur-replaces in the same container (same background) */
  {const hp=root.querySelector('.agline,.moment.free.mini');if(hp&&m.__help!=null&&hp.textContent!==m.__help){const tx=hp.querySelector('.m')||hp;tx.animate(BLUR_IN,{duration:280,delay:m.__swallowed?(m.__D1||0)+60:0,easing:SW_EASE,fill:'backwards'})}}{const lk=root.querySelector('.acts .alink');if(lk&&m.__lk===false)lk.animate([{transform:'scaleX(0)',opacity:0},{transform:'none',opacity:1}],{duration:280,delay:120,easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'})}root.querySelectorAll('[data-ak]').forEach(b=>{const o=m[b.dataset.ak];if(!o)return;const cs=getComputedStyle(b),w=b.getBoundingClientRect().width,
    lab=(b.querySelector('.bl')||{}).textContent,ico=((b.querySelector('svg')||{}).outerHTML||'').replace(/calbm\d+/g,'calbm');if(o.bg===cs.backgroundColor&&o.c===cs.color&&o.lab===lab&&o.ico===ico&&Math.abs(o.w-w)<1)return;
  const E='cubic-bezier(.2,.9,.25,1)';
  const SW=!!m.__swallowed&&b.dataset.ak==='acts0';
  if(!SW){if(Math.abs(o.w-w)>=1&&b.closest('.acts,.scacts'))b.animate([{width:o.w+'px'},{width:w+'px'}],{duration:280,easing:E});
  b.animate([{backgroundColor:o.bg,color:o.c},{backgroundColor:cs.backgroundColor,color:cs.color}],{duration:280,easing:'ease'})}
  const l=b.querySelector('.bl');if(l&&o.lab!==lab)l.animate(BLUR_IN,{duration:SW?260:240,delay:SW?(m.__D1||0)+90:0,easing:SW_EASE,fill:'backwards'});
  const sv=b.querySelector('svg');{const bm=!m.__swallowed&&sv&&o.ico!==ico&&(o.ico||'').indexOf('calbm')<0?sv.querySelector('.cbm'):null;if(bm)bmDrop(bm,-10,460,160)}if(sv&&o.ico!==ico)sv.animate(SW?[{transform:'scale(.5)',opacity:0},{transform:'scale(1.28)',opacity:1,offset:.45},{transform:'scale(.92)',offset:.75},{transform:'scale(1)',opacity:1}]:[{transform:'scale(.4) rotate(-12deg)',opacity:0},{transform:'scale(1.18)',opacity:1,offset:.6},{transform:'scale(1)'}],SW?{duration:380,delay:(m.__D1||0)+20,easing:'ease-out',fill:'backwards'}:{duration:360,easing:'cubic-bezier(.3,1.4,.5,1)'})})}
function segAll(root){(root||document).querySelectorAll('.segc').forEach(sg=>{if(!sg.querySelector(':scope>.segthumb'))segPlace(sg,false)})}
/* Reusable: every segmented control keeps its motion when the page re-renders. Before a render we note where each
   thumb is; after it, the matching control's thumb starts there and slides to its new segment. */
const segKey=(sg,i)=>sg.getAttribute('aria-label')||(sg.querySelector('button[data-k]')||{}).dataset?.k||((sg.querySelector('button[data-act]')||{}).dataset?.act||'seg')+':'+i;
function segSnap(root){const m={};if(!root)return m;[...root.querySelectorAll('.segc')].forEach((sg,i)=>{const th=sg.querySelector(':scope>.segthumb');if(!th)return;const r=sg.getBoundingClientRect(),t=th.getBoundingClientRect();m[segKey(sg,i)]={x:t.left-r.left,w:t.width}});return m}
function segRestore(root,m){if(!root)return;[...root.querySelectorAll('.segc')].forEach((sg,i)=>{const had=!!sg.querySelector(':scope>.segthumb');segPlace(sg,false);const o=m[segKey(sg,i)];if(!o||had)return;
  const th=sg.querySelector(':scope>.segthumb'),tx=th.style.transform,tw=th.style.width;th.style.transition='none';th.style.transform=`translateX(${o.x}px)`;th.style.width=o.w+'px';th.offsetWidth;th.style.transition='';th.style.transform=tx;th.style.width=tw})}
/* tapping a segment moves the thumb right away, before whatever the tap triggers re-renders */
document.addEventListener('click',e=>{const b=e.target.closest('.segc>button');if(!b||b.disabled||b.closest('#ds'))return;const sg=b.parentElement;
  sg.querySelectorAll(':scope>button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));segPlace(sg,true)},true);
function daySeg(seg,d){seg.querySelectorAll(':scope>button[data-act=day]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.id===d)));segPlace(seg,true)}
function daySwitch(d){if(d===S.day||dayBusy)return;{const sg=$('#main .segc.days2');if(sg)daySeg(sg,d);const dr=$('#main .dayrow');if(dr)syncDayChips(dr,d)}
  if(reduceMotion()||!dayEls().length){S.day=d;save();render();return}
  /* blur replace: the old day blurs and fades out in place, the new day resolves from a blur */
  dayBusy=true;visBlocks(dayEls()).forEach(e=>e.animate([{filter:'blur(0)',opacity:1},{filter:'blur(10px)',opacity:0}],{duration:SW_OUT,easing:'ease-in',fill:'forwards'}));
  setTimeout(()=>{S.day=d;save();render();visBlocks(dayEls()).forEach(e=>e.animate([{filter:'blur(10px)',opacity:0},{filter:'blur(0)',opacity:1}],{duration:SW_IN,easing:SW_EASE,fill:'backwards'}));setTimeout(()=>dayBusy=false,SW_IN)},SW_OUT)}

/* Quick scroll (like Photos or Contacts): a grip on the right edge shows while you scroll the all-days list.
   Grab it to scrub through days and times; a bubble shows where you'll land. */
document.body.insertAdjacentHTML('beforeend','<div id="qs" aria-hidden="true"><i class="qsth"></i><span class="qsb"></span></div>');
let qsT=null,qsDrag=false,qsLast='';
let qsG=null; /* geometry is frozen while you drag, so the track can't shift under your finger */
function qsGeo(){if(qsDrag&&qsG)return qsG;const L=$('#main .alld');if(!L||S.tab!=='program')return null;/* the track runs inside the list's visible area: below the sticky day header, above the floating bars */
  const dh=$('#main .alld .sech.dayh'),stk=$('#main .alld .dayh.stuck'),ds=stk&&stk.querySelector('.dstep'),ab=[$('#agacc .agbox'),$('.tabs .tbar')].map(e=>e&&e.getBoundingClientRect()).filter(x=>x&&x.height&&x.top>innerHeight*.5).map(x=>x.top);
  /* never over the chips or anything above the list: the track starts where the list starts */
  /* the track always starts below the day header: below the first header where it rests in the list, and once headers pin, below the pinned header's
     bottom (sticky top 0 + its own height). Moving from one to the other is continuous, so the track never sits on a header or jumps. */
  const fr=dh?dh.getBoundingClientRect():null,top=Math.max($('#nav').getBoundingClientRect().bottom,fr?(fr.top<=.5?dh.offsetHeight:fr.bottom):L.getBoundingClientRect().top)+14,bot=(ab.length?Math.min(...ab):innerHeight-170)-14,r=L.getBoundingClientRect(),a=Math.max(0,r.top+scrollY-60),b=Math.max(a+1,r.bottom+scrollY-innerHeight+220);return {top,h:Math.max(120,bot-top),a,b}}
/* the bubble says exactly what the pinned headers at the top say: the day in the section-header notation and the time label pinned under it */
function qsLabel(){const al=$('#main .alld');const ref=(al&&parseFloat(getComputedStyle(al).getPropertyValue('--dhH')))||($('#nav').getBoundingClientRect().bottom+60);
  dayCur();let lab=dname(1);document.querySelectorAll('#main .alld .dsec').forEach(s=>{const h=s.querySelector('.dayh');if(h&&h.classList.contains('cur')){let tm='';const G=[...s.querySelectorAll('.gh')];G.forEach(g=>{if(g.getBoundingClientRect().top<=ref+1)tm=g.textContent.trim()});if(!tm&&G[0])tm=G[0].textContent.trim(); /* never a day without a time */lab=`${dname(+s.dataset.d)}${tm?' · '+tm:''}`}});return lab}
function qsUpdate(show){const q=$('#qs');if(!q)return;const g=qsGeo();if(!g||document.documentElement.scrollHeight-innerHeight<innerHeight*1.5){q.classList.remove('on');return}
  const f=Math.min(1,Math.max(0,(scrollY-g.a)/(g.b-g.a))),y=f*(g.h-44);q.style.top=g.top+'px';q.style.height=g.h+'px';q.querySelector('.qsth').style.transform=`translateY(${y}px)`;
  const bb=q.querySelector('.qsb'),lab=qsLabel();bb.textContent=lab;bb.style.transform=`translateY(${y+6}px)`;
  if(qsDrag&&lab!==qsLast){qsLast=lab;try{navigator.vibrate&&navigator.vibrate(5)}catch(_){}}
  if(show){q.classList.add('on');clearTimeout(qsT);if(!qsDrag)qsT=setTimeout(()=>q.classList.remove('on'),1500)}}
window.addEventListener('scroll',()=>qsUpdate(true),{passive:true});
{const q=$('#qs');const go=e=>{const g=qsGeo();if(!g)return;const f=Math.min(1,Math.max(0,(e.clientY-g.top-22)/(g.h-44)));window.scrollTo(0,g.a+f*(g.b-g.a))};
  q.addEventListener('pointerdown',e=>{const th=e.target.closest('.qsth');if(!q.classList.contains('on')||!th)return;e.preventDefault();qsG=qsGeo();qsDrag=true;qsLast='';q.classList.add('drag');clearTimeout(qsT);try{th.setPointerCapture(e.pointerId)}catch(_){}go(e)});
  q.addEventListener('pointermove',e=>{if(qsDrag)go(e)});
  const end=()=>{if(!qsDrag)return;qsDrag=false;qsG=null;lastY=scrollY;lastT=performance.now();acc=0;if(scrollY<24)document.body.classList.remove('tbmin');q.classList.remove('drag');swFired=true;setTimeout(()=>swFired=false,80);qsUpdate(true)};q.addEventListener('pointerup',end);q.addEventListener('pointercancel',end)}
/* Component rule for sticky section headers (.sech and .gh): each header owns the content up to the next header, wrapped in its own section.
   A sticky header only sticks inside its own section, so the next header pushes it away instead of sliding over it. */
function secWrap(root){
  const group=sel=>root.querySelectorAll(sel).forEach(h=>{const p=h.parentElement;if(!p||p.classList.contains('shsec'))return;
    const sec=document.createElement('section');sec.className='shsec';p.insertBefore(sec,h);let n=h;
    while(n){const nx=n.nextSibling;if(n!==h&&n.nodeType===1&&(n.matches(sel)||n.matches('.sech')||n.matches('.homerec')))break;sec.appendChild(n);n=nx}});
  group('.sech');group('.gh')}
/* live only: when today's part of an all-days list is scrolled out of view, a floating Today pill jumps back to it (top if today is above, bottom if below) */
document.body.insertAdjacentHTML('beforeend','<button id="tjump" class="glass press" data-act="tjump" tabindex="-1" aria-label="Jump to now"></button>');
const todaySec=()=>S.phase!=='onsite'?null:($('#main .dsec[data-d="2"]')||(S.tab==='plan'&&S.day===2?($('#main .sl2')||$('#main .sl')||$('#main .tg')||$('#main .tl')):null));
/* "now" at item level: the red now-line in Planner, or the first session in Explore that hasn't ended yet */
function nowEl(){const sec=todaySec();if(!sec)return null;const nl=sec.querySelector('.slh.cur')||sec.querySelector('.nowl,.tgnow');if(nl)return nl;
  for(const c of sec.querySelectorAll('[data-lp]')){const s=sess(c.dataset.lp);if(s&&s.e>S.clock)return c}return sec}
function tjUpdate(){
  /* Planner: the day selector follows the day you're scrolled into */
  if(false&&S.tab==='plan'){const nb=$('#nav').getBoundingClientRect().bottom;let cur=1;document.querySelectorAll('#main .dsec').forEach(s=>{if(s.getBoundingClientRect().top<=nb+90)cur=+s.dataset.d});
    if(cur!==S.day){S.day=cur;document.querySelectorAll('#main .segc.days2 button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.id===cur)));renderPill()}}
  const b=$('#tjump');if(!b)return;const el=nowEl();let pos='';
  if(el){const r=el.getBoundingClientRect(),top=$('#nav').getBoundingClientRect().bottom;if(r.bottom<top+70)pos='up';else if(r.top>innerHeight-150)pos='down'}
  if(pos&&!b.classList.contains(pos))b.innerHTML=S.tab==='plan'?`<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="${pos==='up'?'M12 19V5M6 11l6-6 6 6':'M12 5v14M6 13l6 6 6-6'}"/></svg>NOW`:`<span class="nd"></span>NOW`;
  if(S.tab==='plan'&&pos&&b.dataset.p!==pos){b.dataset.p=pos;b.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="${pos==='up'?'M12 19V5M6 11l6-6 6 6':'M12 5v14M6 13l6 6 6-6'}"/></svg>NOW`}
  b.classList.toggle('on',!!pos);b.classList.toggle('up',pos==='up');b.classList.toggle('down',pos==='down');b.tabIndex=pos?0:-1}
window.addEventListener('scroll',tjUpdate,{passive:true});window.addEventListener('resize',tjUpdate);
/* Explore all-days list: the NOW jump sits on the right of the pinned day header. A blue dot when you're looking at now (live),
   an arrow pointing to where now is when it's above or below. The floating version is hidden here. */
/* One source of truth for the current day header (the one that carries the day menu, arrows and NOW):
   the last day header that has reached its pinned spot (a few px of tolerance), otherwise the first one.
   Measured on the header itself, so the controls are never drawn on a header further down. */
/* DEMOS FILTERS BUTTON (owner 30 Nov): on Demos the Filters button sits where it does on Sessions: on the right of the topic title
   that is pinned at the top (or, before anything is pinned, the first one), centred on its capitals. No separate row for it */
function demoFab(){if(window.__swapFix)return;const fb=$('#flfab'),on=S.tab==='program'&&(S.ptype||'sessions')==='demos';document.body.classList.toggle('demofab',on);if(!fb||!on)return;
  const H=[...document.querySelectorAll('#main h2.sech')];if(!H.length){fb.classList.remove('hdr');return}
  const T=parseFloat(getComputedStyle(H[0]).top)||0;let cur=null;H.forEach(h=>{if(h.getBoundingClientRect().top<=T+.5)cur=h});
  const ref=cur||H[0],sp=ref.querySelector('span');if(!sp)return;const hr=ref.getBoundingClientRect(),mid=capMid(sp);
  const y=cur?T+(mid-hr.top):mid;fb.classList.add('hdr');fb.style.setProperty('--fltop',(y-18)+'px')}
/* SECTION JUMP (owner 30 Nov): Demos, Speakers and Sponsors get the same chevron as the day titles on Sessions: it sits after the
   section title that is pinned at the top (or the first one), and opens a menu with every section on the page to jump to.
   It stays put instead of blinking in and out */
const SECJ=()=>S.tab==='program'&&['demos','speakers','sponsors'].includes(S.ptype||'sessions');
const secHeads=()=>[...document.querySelectorAll('#main h2.sech')].filter(h=>h.querySelector('span'));
/* JUMP ROOM (comment on the artifact, 30 Nov): a jump must always be able to bring its section to the top, even the last one on a
   short page. When the page is too short for that, empty room is drawn at the bottom of the page (only then, only as much as needed);
   it goes again with the next render */
function jumpRoom(y){return; /* removed (owner 30 Nov): extra room at the bottom hid that there is more above; a jump to the last section just goes as far as the page allows */const m=$('#main');if(!m)return;let p=m.querySelector(':scope>.jroom');const cur=p?p.offsetHeight:0;
  const max=document.documentElement.scrollHeight-cur-innerHeight,need=Math.ceil(y-max);
  if(need<=0){if(p)p.style.height='0px';return}if(!p){p=document.createElement('div');p.className='jroom';p.setAttribute('aria-hidden','true');m.appendChild(p)}p.style.height=need+'px'}
function secFix(){if(window.__swapFix)return;const f=$('#udfix');if(!f)return;if(!SECJ()){if(f.dataset.act==='secmenu')f.dataset.act='xdaymenu';return}
  const H=secHeads();if(H.length<2){f.classList.remove('on');return}
  const T=parseFloat(getComputedStyle(H[0]).top)||0;let cur=null;H.forEach(h=>{if(h.getBoundingClientRect().top<=T+.5)cur=h});
  const ref=cur||H[0],sp=ref.querySelector('span'),hr=ref.getBoundingClientRect(),sr=sp.getBoundingClientRect();if(hr.bottom<0||hr.top>innerHeight){f.classList.remove('on');return}
  const mid=capMid(sp),y=(cur?T+(mid-hr.top):mid)-13,x=sr.left+(sp.querySelector('i.blp')?0:0)+[...sp.childNodes].reduce((w,n)=>w,0);
  const r=document.createRange();r.selectNodeContents(sp);const tr=r.getBoundingClientRect();
  f.dataset.act='secmenu';f.style.left=(tr.right+8)+'px';f.style.top=y+'px';f.style.transform='';f.style.filter='';f.classList.remove('kof');f.classList.add('on')}
function dayCur(){const D=[...document.querySelectorAll('#main .dayh')];if(!D.length){if(SECJ()){demoFab();secFix();return}udFix(null);demoFab();return}let cur=D[0];
  D.forEach(h=>{const T=parseFloat(getComputedStyle(h).top)||0;if(h.getBoundingClientRect().top<=T+12)cur=h});
  /* exactly one header shows the chevrons: set inline too, so no other style rule can bring them back on a second header */
  /* the chevrons in the headers only hold the place; one shared chevron (#udfix) is drawn on top and glides to the current day's label */
  /* time labels stick right under the pinned day title: they need its height, and the day title drops its fade while one is stuck under it */
  {const al=$('#main .alld');if(al){ghWrap(al);al.style.setProperty('--dhH',(Math.ceil(((parseFloat(getComputedStyle(D[0]).top)||0)+D[0].getBoundingClientRect().height)*2)/2)+'px') /* rounded UP (owner 1 Dec): the first time label is held at its pinned spot from the very first pixel, no 0.3px hop when it locks on */;const G=[...al.querySelectorAll('.gh')];
    /* during a list swap the whole list is shifted a few px (fade-and-drop): read the time labels as if it weren't, otherwise the pinned one
       counts as not pinned for a frame or two and drops out (flicker, owner 1 Dec) */
    const SDY=(()=>{try{const t=getComputedStyle($('#plist')||$('#main')).transform;return t&&t!=='none'?new DOMMatrixReadOnly(t).m42:0}catch(e){return 0}})(),gtop=g=>g.getBoundingClientRect().top-SDY;
    D.forEach(h=>h.classList.remove('ghst'));G.forEach(g=>{const T=parseFloat(getComputedStyle(g).top)||0,st=gtop(g)<=T+.5;g.classList.toggle('ghs',st);{/* a time label being pushed away by the next one now sits above the day title, so it blurs and fades out as it rises */const dd=gtop(g)-T;if(dd<-.5){const k=Math.min(1,-dd/18);g.style.opacity=String(1-k);g.style.filter=reduceMotion()?'':`blur(${(k*6).toFixed(1)}px)`}else if(g.style.opacity){g.style.opacity='';g.style.filter=''}}if(st){const dh=g.closest('.dsec')?.querySelector('.dayh');if(dh)dh.classList.add('ghst')}})}}
  /* the day title being pushed out blurs and fades as it goes, so the hand-over reads as one soft motion */
  D.forEach(h=>{const b=h.querySelector('.daybtn');if(!b)return;const T=parseFloat(getComputedStyle(h).top)||0,d=h.getBoundingClientRect().top-T;
    if(d<-.5&&!reduceMotion()){const k=Math.min(1,-d/34);b.style.filter=`blur(${(k*8).toFixed(1)}px)`;b.style.opacity=String(1-k*.85)}else if(b.style.filter){b.style.filter='';b.style.opacity=''}});
  /* day titles sit on the left margin; as a title nears its pinned spot (or is pinned), it slides right to make room for the chevron */
  D.forEach(h=>{const u=h.querySelector('.daybtn .ud');if(!u)return;const T=parseFloat(getComputedStyle(h).top)||0,d=h.getBoundingClientRect().top-T,k=d<=0?1:Math.max(0,Math.min(1,1-(d-8)/40));
    h.__k=k;const gp=parseFloat(getComputedStyle(u.parentElement).columnGap)||6;u.style.width=(26*k)+'px';u.style.marginLeft=(-gp*(1-k))+'px';u.style.padding=k<1?'0':'';u.style.flex='none'});
  D.forEach(h=>{const on=h===cur;h.classList.toggle('cur',on);const u=h.querySelector('.daybtn .ud');if(u){u.style.visibility='hidden';u.style.opacity='0'}const b=h.querySelector('.daybtn');if(b){b.style.pointerEvents=on?'':'none';b.tabIndex=on?0:-1}});
  udFix(cur)}
/* each time label owns its sessions, in its own section, so the next time label pushes it away (sticky only sticks inside its own box) */
function ghWrap(al){al.querySelectorAll('.gh').forEach(g=>{const p=g.parentElement;if(!p||p.classList.contains('ghsec'))return;const sec=document.createElement('section');sec.className='ghsec';p.insertBefore(sec,g);let n=g;
  while(n){const nx=n.nextSibling;if(n!==g&&n.nodeType===1&&(n.matches('.gh')||n.matches('.daynav')||n.matches('.sech')))break;sec.appendChild(n);n=nx}})}
/* (chevron sits left of the day title, so it no longer has to slide between labels of different lengths) */
/* One chevron for all day titles: it follows the current day title while you scroll, and when the next day takes over
   it slides along to the end of the new label instead of blinking out on one title and in on the other. */
let udCur=null;
/* CAP CENTRE (owner 30 Nov): the chevron and the Filters button centre on the middle of the title's capitals, measured from its
   baseline and the font's cap height, so it is right on every font and engine (iOS's system font sits differently in its line box) */
const CAPH={};
function capMid(sp){let p=sp.querySelector(':scope>i.blp');if(!p){p=document.createElement('i');p.className='blp';p.setAttribute('aria-hidden','true');
    p.style.cssText='display:inline-block;width:0;height:0;overflow:hidden;vertical-align:baseline';sp.appendChild(p)}
  const cs=getComputedStyle(sp),key=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;let cap=CAPH[key];
  if(cap==null){try{const c=document.createElement('canvas').getContext('2d');c.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;cap=c.measureText('H').actualBoundingBoxAscent||0}catch(_){cap=0}if(!cap)cap=parseFloat(cs.fontSize)*.7;CAPH[key]=cap}
  return p.getBoundingClientRect().top-cap/2}
function udFix(cur){if(window.__swapFix)return;let f=$('#udfix');
  if(!f){f=document.createElement('button');f.id='udfix';f.className='press';f.dataset.act='xdaymenu';f.setAttribute('aria-hidden','true');f.tabIndex=-1;
    f.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9.5l4-4 4 4M8 14.5l4 4 4-4"/></svg>';document.body.appendChild(f)}
  const u=cur&&cur.isConnected&&S.tab==='program'?cur.querySelector('.daybtn .ud'):null;
  if(!u&&cur&&!cur.isConnected)return;
  if(!u){f.classList.remove('on');udCur=null;{const fb=$('#flfab');if(fb)fb.classList.remove('hdr')}return}
  const r=u.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight){f.classList.remove('on');return}
  if(udCur&&udCur!==cur&&udCur.isConnected&&!reduceMotion()){f.classList.add('move');
    /* GLIDE SPEED (owner 30 Nov): a long hop (Demos: "AI & Agents" to "Data") gets a shorter glide, so the chevron is in place as fast as
       on Sessions, where neighbouring day titles are about the same width */
    {const dist=Math.abs(r.left-(parseFloat(f.style.left)||r.left));f.style.transition=dist>16?'opacity .2s,left .18s cubic-bezier(.2,.9,.25,1)':''}
    clearTimeout(f._t);f._t=setTimeout(()=>{f.classList.remove('move');f.style.transition=''},320)}
  /* vertically the chevron stays on the pinned header line: once the current title has reached its pinned spot (or is being pushed),
     it is drawn at that spot, so it never travels up or down between headers. Only left changes, to sit after the label. */
  const hT=cur.getBoundingClientRect().top,T=parseFloat(getComputedStyle(cur).top)||0,hold=parseFloat(cur.style.getPropertyValue('--hold'))||0;let y=hT<T-.5?r.top-hold+(T-hT):r.top-hold; /* --hold: the title is already held in its spot (in-place swap) */{const sp=cur.querySelector('.dayt>span');if(sp)y+=capMid(sp)-(r.top+r.height/2)} /* only corrected while the title is being pushed away, so the Filters button never sits a few px off and then jumps on the first scroll */
  f.dataset.act=SECJ()?'secmenu':'xdaymenu';udCur=cur;f.style.left=r.left+'px';f.style.top=y+'px';f.classList.add('on');{const fb=$('#flfab');if(fb){fb.classList.add('hdr');fb.style.setProperty('--fltop',(y+13-18)+'px')}}const k=cur.__k==null?1:cur.__k;f.style.setProperty('--k',k);f.style.transform=`scale(${.6+.4*k})`;f.style.filter=k<1?`blur(${(1-k)*4}px)`:'';f.classList.toggle('kof',k<=.6)}
window.addEventListener('resize',()=>dayCur());
/* also after every re-render of the list, not only on scroll, so freshly drawn headers never start with chevrons showing */
{let q=0;new MutationObserver(()=>{[260,520].forEach(t=>setTimeout(()=>dayCur(),t));if(q)return;q=requestAnimationFrame(()=>{q=0;dayCur()})}).observe($('#main'),{childList:true,subtree:true})} /* the later passes catch the end of the page-swap animation, so the chevron and Filters button never stay a few px off */
function nowjUpdate(){
  /* the current day (the one at or just under the top) carries the controls; never depends on being pinned to the pixel */
  dayCur();
  let nf=$('#nowfix');if(!nf){nf=document.createElement('button');nf.id='nowfix';nf.className='nowj press';nf.dataset.act='tjump';document.body.appendChild(nf)}
  /* NOW shares one centre line with the day label and its chevron: centred on the chevron (#udfix), whatever NOW's own height is */
  {const u=$('#udfix');if(u&&u.style.top){const uh=u.offsetHeight||26;nf.style.top=(parseFloat(u.style.top)+uh/2-(nf.offsetHeight||30)/2)+'px'}}
  const J=[...document.querySelectorAll('#main .nowj')];document.body.classList.toggle('xnow',!!J.length);if(!J.length)return;J.push(nf);
  const el=nowEl();let pos='';if(el){const r=el.getBoundingClientRect(),top=$('#nav').getBoundingClientRect().bottom;if(r.bottom<top+70)pos='up';else if(r.top>innerHeight-150)pos='down'}
  const arrow=p=>`<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="${p==='up'?'M12 19V5M6 11l6-6 6 6':'M12 5v14M6 13l6 6 6-6'}"/></svg>`;
  /* NOW only while today's program is actually running; before the first or after the last session it's TODAY */
  const T2=BASE.filter(b=>b.d===2),live=T2.length&&S.clock>=Math.min(...T2.map(b=>b.s))&&S.clock<Math.max(...T2.map(b=>b.e)),lab=live?'NOW':'TODAY',k=pos+lab;
  J.forEach(j=>{/* the floating NOW keeps its last arrow look while it fades out: no flash of the dot state */if(j.id==='nowfix'&&!pos&&j.innerHTML){j.classList.add('live');return}if(j.dataset.p===k&&j.innerHTML)return;j.dataset.p=k;j.classList.toggle('live',!pos);j.innerHTML=(pos?arrow(pos):live?'<span class="nd"></span>':'')+lab;j.setAttribute('aria-label',pos?`Jump to ${lab.toLowerCase()} (${pos==='up'?'above':'below'})`:lab==='NOW'?'Now':'Today')})}
window.addEventListener('scroll',nowjUpdate,{passive:true});
Object.assign(H,{
  /* Explore: tapping a day title opens a day menu; picking a day jumps to it in the list */
  xdaymenu:()=>{document.body.classList.remove('dmr');$('#dmlist').innerHTML=[1,2,3].map(d=>{const st=dayState(d);const tm=S.phase==='onsite'&&d===3;
    /* a day with nothing left after your filters (or Favorites) isn't in the list, so it's greyed out and can't be picked */
    const none=!!$('#main .alld')&&!$(`#main .alld .dsec[data-d="${d}"]`);
    return `<button role="menuitem" data-act="xdpick" data-id="${d}"${none?' disabled aria-disabled="true" class="dmoff"':''}><span style="font-weight:600">${dname(d)}${none?`<span class="sub2">${S.fo.sessions||S.fo[S.ptype]?'No favorites':'No matches'}</span>`:''}</span>${st==='now'?'<span class="dml now">Today</span>':tm?'<span class="dml">Tomorrow</span>':''}</button>`}).join('');$('#dm').classList.add('on')},
  xdpick:id=>{closeDM();H.dayjump(id)},
  agjump:id=>{const sec=$('#ag-d'+id);if(!sec)return;S.day=+id;document.querySelectorAll('#main .segc.days2 button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.id===String(id))));renderPill();window.scrollTo({top:Math.max(0,sec.getBoundingClientRect().top+scrollY-10),behavior:reduceMotion()?'auto':'smooth'})},
  tjump:()=>{const el=nowEl();if(!el)return;const r=el.getBoundingClientRect(),off=el.classList.contains('nowl')||el.classList.contains('tgnow')||el.classList.contains('cur')?innerHeight*.42:$('#nav').getBoundingClientRect().bottom+90;window.scrollTo({top:Math.max(0,r.top+scrollY-off),behavior:reduceMotion()?'auto':'smooth'})},
  mapmode:id=>{S.mapMode=id;save();render()},
  agsess:(id,b)=>{const r=(b.closest('.agdp')||b).getBoundingClientRect();closeDP(true);agOpenFn(id,b.dataset.k,r)},
  fpv:id=>{S.fpV=id;S.fpF=0;save();render()},
  fpf:id=>{S.fpF=+id;save();render()},
  pz:(id,b)=>{const el=b.closest('.pz');if(!el)return;if(id==='reset'){PZ[el.dataset.pz]={x:0,y:0,k:1};pzApply(el)}else pzZoom(el,id==='in'?1.5:1/1.5)}
});
Object.assign(H,{
  pdaymenu:()=>{document.body.classList.remove('dmr');const cur=S.day;
    $('#dmlist').innerHTML=[1,2,3].map(d=>{const st=dayState(d);return `<button role="menuitemradio" aria-checked="${d===cur}" data-act="pdpick" data-id="${d}"><span style="font-weight:600">${dname(d)}${st==='past'?'<span class="sub2">Done</span>':''}</span>${st==='now'?'<span class="dml now">Today</span>':''}</button>`}).join('');
    $('#dm').classList.add('on');
    /* like Program: the menu opens right over the title, the current day's text on the title's text */
    requestAnimationFrame(()=>{const m=$('#dm .cmenu'),tx=$('#main .pdtx');if(!m||!tx)return;const r=tx.getBoundingClientRect(),it=m.querySelector('[aria-checked=true]')||m.querySelector('button');
      m.style.right='auto';m.style.left='0px';m.style.top='0px';const ir=it.getBoundingClientRect(),is=it.querySelector('span').getBoundingClientRect(),mr=m.getBoundingClientRect();
      m.style.left=Math.max(8,r.left-(is.left-mr.left))+'px';m.style.top=Math.max(8,r.top-(is.top-mr.top)-(is.height-r.height)/2)+'px';m.style.transformOrigin=(r.left-m.getBoundingClientRect().left+20)+'px '+(ir.top-mr.top+ir.height/2)+'px'})},
  pdpick:id=>{closeDM();if(+id!==S.day)H.day(id)}
});
/* Turning favorites on in Planner: if none of them is in view, scroll to the nearest one */
function favReveal(){const F=[...document.querySelectorAll('#main .ev.evfav')];if(!F.length)return;
  const top=$('#nav').getBoundingClientRect().bottom+8,bot=innerHeight-150;
  if(F.some(e=>{const r=e.getBoundingClientRect();return r.bottom>top+20&&r.top<bot-20}))return;
  const mid=(top+bot)/2,n=F.reduce((b,e)=>{const r=e.getBoundingClientRect(),dd=Math.abs((r.top+r.bottom)/2-mid);return !b||dd<b.dd?{e,dd,r}:b},null);
  window.scrollTo({top:Math.max(0,n.r.top+scrollY-top-60),behavior:reduceMotion()?'auto':'smooth'})}
{const _af=H.afav;if(_af)H.afav=(...a)=>{const was=!!S.afav;const r=_af(...a);if(!was&&S.afav)setTimeout(favReveal,160);return r}}
/* System rule for pull-down menus (#dm): like iOS, a menu opens from the control you tapped, anchored to it
   (below it, or above when there's no room), and grows out of that point with a short spring. */
let dmTrig=null;
document.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-act]');if(t&&!t.closest('#dm'))dmTrig=t},true);
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&document.activeElement&&document.activeElement.closest&&document.activeElement.closest('[data-act]'))dmTrig=document.activeElement},true);
new MutationObserver(()=>{const dm=$('#dm');if(!dm.classList.contains('on')||!dmTrig||!dmTrig.isConnected)return;const m=dm.querySelector('.cmenu');if(!m)return;
  /* iOS: the menu lands ON the control, covering it (top-left over the control's top-left), and grows out of it */
  /* the floating day chevron stands in for the pinned day title: the menu lands on the title itself */
  const at=(dmTrig.id==='udfix'||dmTrig.closest('#nowfix'))&&document.querySelector('#main .dayh.cur .daybtn')||dmTrig;
  const r=at.getBoundingClientRect(),W=m.offsetWidth||240,Hh=m.offsetHeight,down=r.top-6+Hh<innerHeight-16;
  const left=Math.min(Math.max(12,r.left-10),innerWidth-W-12),top=down?Math.max(12,r.top-6):Math.max(12,r.bottom+6-Hh);
  Object.assign(m.style,{left:left+'px',right:'auto',top:top+'px'});
  const ox=Math.min(Math.max(r.left+Math.min(r.width,60)/2-left,14),W-14),oy=Math.min(Math.max(r.top+r.height/2-top,0),Hh);m.style.transformOrigin=`${ox}px ${oy}px`;
  if(!reduceMotion())m.animate([{transform:'scale(.3)',opacity:0,filter:'blur(6px)'},{transform:'scale(1.03)',opacity:1,filter:'blur(0)',offset:.65},{transform:'scale(1)',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.9,.3,1)'})
}).observe($('#dm'),{attributes:true,attributeFilter:['class']});
/* Rule: what's in your agenda always stays in Favorites. Its favorite button is disabled (everywhere: detail page, lists, cards)
   until you stop attending; the handler refuses too, so no path can un-favorite it. */
/* Favorites on a type chip: if the selected chip isn't on the left edge, the row animates it there (so its Favorites part is fully in view) */
/* Chip rows: the selected chip is brought into view by one rule. The first chip goes all the way left, the last all the way right,
   anything in between is centred. Runs after the chip has finished growing or shrinking (its Favorites part folds open). */
function chipFocus(){document.querySelectorAll('#main .typescr').forEach(sc=>{const W=[...sc.querySelectorAll(':scope>.tchipw')],w=sc.querySelector(':scope>.tchipw.sel');if(!w)return;const i=W.indexOf(w),max=sc.scrollWidth-sc.clientWidth;
  const L=i===0?0:i===W.length-1?max:Math.max(0,Math.min(max,w.offsetLeft-sc.offsetLeft+w.offsetWidth/2-sc.clientWidth/2+ (sc.scrollLeft-sc.scrollLeft)));
  if(Math.abs(L-sc.scrollLeft)>1)sc.scrollTo({left:L,behavior:reduceMotion()?'auto':'smooth'})})}
document.addEventListener('click',e=>{if(!e.target.closest('#main .typescr .tfav'))return;setTimeout(()=>document.querySelectorAll('#main .typescr').forEach(chipTrack),20)},true);
{const _save=H.save;if(_save)H.save=function(...a){const id=a[0];if(id&&S.plan[id]&&S.plan[id]!=='waitlist'&&S.saved.includes(id))return;return _save.apply(this,a)}}
function lockFavs(){document.querySelectorAll('[data-act="save"][data-id]').forEach(b=>{const id=b.dataset.id,lk=!!S.plan[id]&&S.plan[id]!=='waitlist'&&S.saved.includes(id);if(b.disabled===lk&&b.classList.contains('favlock')===lk)return;b.disabled=lk;b.classList.toggle('favlock',lk);if(lk){b.dataset.al0=b.dataset.al0||b.getAttribute('aria-label')||'';b.setAttribute('aria-label','In your agenda, so it stays in Favorites')}else if(b.dataset.al0){b.setAttribute('aria-label',b.dataset.al0);delete b.dataset.al0}})}
{let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;lockFavs()})}).observe(document.body,{childList:true,subtree:true})}
/* Seat offered from the waitlist: held for you for a limited time; you decide whether you go */
const offDeadline=id=>(S.offer||{})[id];
function offBy(id,long){const d=offDeadline(id);if(S.phase==='onsite'&&d!=null)return (long?'':'by ')+t(d);return long?'2 hours from now':'within 2 h'}
function offClash(id){const s=sess(id);return items(s.d).filter(x=>!x.cancelled&&x.id!==id&&x.st!=='waitlist'&&x.st!=='offered'&&x.start<s.e&&s.s<x.end)}
Object.assign(H,{
  offerdemo:()=>{const id=Object.keys(S.plan).find(k=>S.plan[k]==='waitlist')||'s206';const s=sess(id);
    S.offer=S.offer||{};S.offer[id]=S.phase==='onsite'?Math.min(s.s-15,S.clock+30):null;commit(()=>{S.plan[id]='offered';ensureSaved(id)},'Seat offered');closeSheet()},
  offtake:id=>{const s=sess(id),cl=offClash(id);commit(()=>{cl.forEach(x=>drop(x.id));S.plan[id]='reserved';if(S.offer)delete S.offer[id]},'Added to Agenda',true)},
  offpass:id=>{const s=sess(id);commit(()=>{delete S.plan[id];if(S.offer)delete S.offer[id];ensureSaved(id)},'Seat passed',true)}
});
/* Rule: when a count goes up or down, the old number is pushed out and the next one rolls in (up when it rises, down when it falls),
   with a little blur, clipped inside its own badge. Works for counts that change in place and for ones redrawn by a render. */
{const SEL='.fcn,.capn,.dot,.flb,.flb2,.dfix,.pfn,.flfn';const last=new Map();let busy=false,q=0;
 const key=e=>{const c=[...e.classList].join('.'),h=e.closest('[data-id]'),a=e.closest('[data-ak]');return c+'|'+(h?h.dataset.id+':'+(h.dataset.act||''):'')+'|'+(a?a.dataset.ak:'')+'|'+(e.closest('#nav,#hbar,.tabs,#main,#sheet,#dp')||{}).id};
 const num=v=>/^\d+$/.test(v)?+v:null;
 function roll(e,a,b){if(reduceMotion())return;busy=true;const up=b>a,E='cubic-bezier(.2,.9,.25,1)';
   e.classList.add('rolling');e.innerHTML=`<span class="rold">${a}</span><span class="rnew">${b}</span>`;
   const o=e.firstChild,n=e.lastChild;
   o.animate([{transform:'none',filter:'blur(0)',opacity:1},{transform:`translateY(${up?-100:100}%)`,filter:'blur(3px)',opacity:0}],{duration:300,easing:E,fill:'forwards'});
   n.animate([{transform:`translateY(${up?100:-100}%)`,filter:'blur(3px)',opacity:0},{transform:'none',filter:'blur(0)',opacity:1}],{duration:300,easing:E}).onfinish=()=>{busy=true;e.textContent=String(b);e.classList.remove('rolling');last.set(key(e),String(b));requestAnimationFrame(()=>busy=false)};
   requestAnimationFrame(()=>busy=false)}
 function scan(){const seen=new Set();document.querySelectorAll(SEL).forEach(e=>{if(e.classList.contains('rolling'))return;const k=key(e);if(seen.has(k))return;seen.add(k);const v=e.textContent.trim(),p=last.get(k);
   if(p!==undefined&&p!==v){const a=num(p),b=num(v);if(a!==null&&b!==null&&e.offsetParent)roll(e,a,b)}last.set(k,v)})}
 new MutationObserver(()=>{if(busy||q)return;q=requestAnimationFrame(()=>{q=0;scan()})}).observe(document.body,{childList:true,subtree:true,characterData:true});
 requestAnimationFrame(scan)}
/* After a re-render (saving, filters), pinned headers get their scrims back in the same frame, with no fade: no flicker */
{const _r=render;render=function(...a){document.body.classList.add('rnofx');const v=_r.apply(this,a);try{typeof secWrap==='function'&&0;stuckUpdate();dayCur()}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.remove('rnofx')));return v}}
/* Floating filter button on Explore (Sessions, Demos): separate from the chips, with the number of active filters */
{const f=document.createElement('button');f.id='flfab';f.className='glass press';f.dataset.act='filters';f.setAttribute('aria-label','Filters');
 f.innerHTML=ic('filter',18,false,2.4)+'<span>Filters</span><span class="flfn" hidden></span>';document.body.appendChild(f);
 const _r2=render;render=function(...a){const v=_r2.apply(this,a);const on=S.tab==='program'&&chipFl(S.ptype||'sessions'); /* FAVORITES + FILTERS: the Filters button stays on a favorites view too */f.classList.toggle('on',on);const n=on?flN():0,c=f.querySelector('.flfn');c.hidden=!n;c.textContent=n||'';f.setAttribute('aria-label','Filters'+(n?', '+n+' active':''));return v}}
/* Detail page status banner: once the actions have scrolled away, a small pill in the top bar says what you've done
   (attending, on the waitlist, seat offered, saved), in that state's colour and icon. Tap it to go back to the top. */
{const dp=$('#dp');
 const st=()=>{const id=dpId;if(!id)return null;const s=sess(id),p=S.plan[id],sv=S.saved.includes(id);
   if(s&&!s.cancelled){if(p==='offered')return {c:'off',i:ic('clock',16,false,2.6),t:'Seat offered · decide '+offBy(id)};
     if(p==='waitlist')return {c:'wl',i:wlIc(16),t:'On the waitlist · #'+(S.wait[id]||1)};
     if(p)return {c:'go',i:calOk(16),t:p==='reserved'?'Attending · seat held':'Attending'+(s.tr==='Keynote'?' keynote':' session')}}
   if(sv)return {c:'sv',i:ic('star',16,true),t:(s?'Session':DEMOS.find(d=>d.id===id)?'Demo':'Saved')+' saved in Favorites'};return null};
 const upd=()=>{const bar=dp.querySelector('.dpbar');if(!bar)return;let pill=bar.querySelector('.dpst');if(!pill){pill=document.createElement('button');pill.className='dpst press';pill.dataset.act='dptop';bar.appendChild(pill)}
   const acts=dp.querySelector('#dpb .acts'),bb=bar.getBoundingClientRect().bottom,out=acts?acts.getBoundingClientRect().bottom<bb:dp.scrollTop>160,x=st();
   if(x){const k=x.c+'|'+x.t;if(pill.dataset.k!==k){pill.dataset.k=k;pill.className='dpst press '+x.c;pill.innerHTML=x.i+'<span>'+x.t+'</span>';pill.setAttribute('aria-label',x.t+'. Back to top')}}
   pill.classList.toggle('on',!!x&&out)};
 dp.addEventListener('scroll',upd,{passive:true});new MutationObserver(()=>requestAnimationFrame(upd)).observe(dp,{childList:true,subtree:true});
 H.dptop=()=>dp.scrollTo({top:0,behavior:reduceMotion()?'auto':'smooth'})}
/* Keep a Clean Schedule: swipe the front card to switch, tap a card to open that session (the sheet waits behind the detail page) */
Object.assign(H,{chopen:(id,el)=>{const sid=el&&el.dataset.sid;if(!sid||swFired)return;document.body.classList.add('chdp');chDepth=dpStack.length+(dpId?1:0);openDP(sid,el)}});
let chDepth=0;{const _c=closeDP;closeDP=function(...a){const r=_c.apply(this,a);if(document.body.classList.contains('chdp')&&(dpStack.length+(dpId?1:0))<chDepth+1)document.body.classList.remove('chdp');return r}}
{let g=null;
 document.addEventListener('pointerdown',e=>{const c=e.target.closest('#sheet .chstack:not(.chswap) .chc.front');if(!c)return;g={c,x:e.clientX,y:e.clientY,dx:0,on:false}},true);
 document.addEventListener('pointermove',e=>{if(!g)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.on){if(Math.abs(dx)<8||Math.abs(dy)>Math.abs(dx))return;g.on=true;g.c.classList.add('dragging');swFired=true}
   g.dx=dx;g.c.style.transform=`translateX(${dx}px) rotate(${dx/30}deg)`},true);
 const end=()=>{if(!g)return;const w=g;g=null;if(!w.on)return;w.c.classList.remove('dragging');
   if(Math.abs(w.dx)>70){const out=w.dx>0?1:-1;w.c.animate([{transform:w.c.style.transform},{transform:`translateX(${out*120}px) rotate(${out*6}deg)`,opacity:.6}],{duration:160,easing:'ease-out'}).onfinish=()=>{w.c.style.transform='';H.chfront(w.c.dataset.k==='new'?'old':'new')}}
   else{w.c.style.transform=''}
   setTimeout(()=>swFired=false,60)};
 document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true)}
/* blocking decisions (Keep a Clean Schedule): page blurs, no way to dismiss except choosing */
{const BLOCK=['choose'];const _rs=renderSheet;renderSheet=function(...a){const v=_rs.apply(this,a);const el=$('#sheet'),b=!!(sheet&&BLOCK.includes(sheet.type));el.classList.toggle('shblock',b);document.body.classList.toggle('shblock',b);
   if(b){const x=el.querySelector('.shbar .gb');if(x){x.dataset.act='chdismiss';x.setAttribute('aria-label','Dismiss. Keep your agenda as it is')}}
   if(b&&!el.querySelector('.chtitle')){const h=document.createElement('h2');h.className='chtitle';h.textContent=(el.querySelector('.shbar b')||{}).textContent||'';el.querySelector('.shbar').after(h)}return v};
 const _cs=closeSheet;closeSheet=function(...a){if(sheet&&BLOCK.includes(sheet.type)&&!closeSheet.__ok)return;document.body.classList.remove('shblock');return _cs.apply(this,a)};
 /* only the choices themselves may close it */
 H.chdismiss=()=>{closeSheet.__ok=true;try{closeSheet()}finally{closeSheet.__ok=false;$('#sheet').classList.remove('shblock');document.body.classList.remove('shblock')}};
 ['chnew','chold'].forEach(k=>{const f=H[k];if(f)H[k]=function(...a){closeSheet.__ok=true;try{return f.apply(this,a)}finally{closeSheet.__ok=false;$('#sheet').classList.remove('shblock');document.body.classList.remove('shblock')}}});
 document.addEventListener('click',e=>{if(document.body.classList.contains('shblock')&&e.target.closest('#scrim')){e.stopPropagation();e.preventDefault()}},true)}
/* conflict screen: drag a card into the other place (or tap the swap control); the two cards trade places with a FLIP animation */
function chSwapDo(){const st=$('#sheet .chswap');if(!st)return;const A=st.querySelector('[data-zone=fav]'),B=st.querySelector('[data-zone=ag]'),a=A.firstElementChild,b=B.firstElementChild;if(!a||!b)return;
  const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();A.appendChild(b);B.appendChild(a);
  const na=a.getBoundingClientRect(),nb=b.getBoundingClientRect();
  if(!reduceMotion()){const E='cubic-bezier(.2,.9,.25,1)';
    a.animate([{transform:`translate(${ra.left-na.left}px,${ra.top-na.top}px)${a.__drag?' scale(1.03)':''}`},{transform:'none'}],{duration:380,easing:E});
    b.animate([{transform:`translate(${rb.left-nb.left}px,${rb.top-nb.top}px)`},{transform:'none'}],{duration:380,easing:E})}
  a.__drag=false;const k=B.firstElementChild.dataset.k;
  /* reuse the existing decision logic: whatever sits in the agenda place is the one you keep */
  const keep=st.dataset.front;st.dataset.front=k;if(keep!==k){st.dataset.front=keep;H.chfront(k)}
  st.querySelectorAll('.chc').forEach(c=>{c.classList.remove('front','back');c.style.transform=''})}
Object.assign(H,{chswap:()=>chSwapDo()});
{let g=null;
 document.addEventListener('pointerdown',e=>{const c=e.target.closest('#sheet .chswap .chc');if(!c)return;g={c,y:e.clientY,x:e.clientX,dy:0,on:false,zone:c.parentElement.dataset.zone}},true);
 document.addEventListener('pointermove',e=>{if(!g)return;const dy=e.clientY-g.y,dx=e.clientX-g.x;if(!g.on){if(Math.hypot(dx,dy)<8)return;g.on=true;g.c.classList.add('lift');swFired=true}
   g.dy=dy;g.c.style.transform=`translate(${dx*.15}px,${dy}px) scale(1.03)`;
   const st=$('#sheet .chswap'),other=st.querySelector(`[data-zone=${g.zone==='fav'?'ag':'fav'}]`),o=other.firstElementChild,cr=g.c.getBoundingClientRect(),orr=other.getBoundingClientRect();
   const below=orr.top>g.c.parentElement.getBoundingClientRect().top,over=below?cr.bottom>orr.top+30:cr.top<orr.bottom-30;other.parentElement.classList.toggle('hot',over);
   /* preview: the card in the other place already leans toward where it will go */
   if(o)o.style.transform=over?`translateY(${below?-24:24}px) scale(.97)`:'';o&&(o.style.transition='transform .2s')},true);
 const end=()=>{if(!g)return;const w=g;g=null;if(!w.on)return;const st=$('#sheet .chswap');if(!st)return;st.querySelectorAll('.chzone').forEach(z=>z.classList.remove('hot'));
   const other=st.querySelector(`[data-zone=${w.zone==='fav'?'ag':'fav'}]`),o=other.firstElementChild;w.c.classList.remove('lift');
   const cr=w.c.getBoundingClientRect(),orr=other.getBoundingClientRect(),below=orr.top>w.c.parentElement.getBoundingClientRect().top,over=below?cr.bottom>orr.top+30:cr.top<orr.bottom-30;
   if(o){o.style.transition='';o.style.transform=''}
   if(over){w.c.__drag=true;w.c.style.transform='';chSwapDo()}
   else{const from=w.c.style.transform;w.c.style.transform='';w.c.animate([{transform:from},{transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.9,.3,1.2)'})}
   setTimeout(()=>swFired=false,60)};
 document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true)}
/* after you stop attending: favorites that overlap the freed slot, offered in a sheet */
const freedFavs=id=>{const s=sess(id);return S.saved.map(sess).filter(x=>x&&x.id!==id&&x.d===s.d&&!S.plan[x.id]&&!x.cancelled&&x.s<s.e&&s.s<x.e).sort((a,b)=>a.s-b.s)};
function shFreed(id){const s=sess(id),F=freedFavs(id);if(!F.length)return null;
  return ['Favorites at This Time',`<div class="stack" style="margin-top:6px">${F.map(x=>`<div class="carit"><div class="cxl"><span>${tspan(x.s,x.e)} · ${V[x.v].s}</span><button class="btn sm press" data-act="going" data-id="${x.id}">${x.cap&&x.left<=0?'Join Waitlist':'Attend'}</button></div>${sessCard(x,{v:'compact'})}</div>`).join('')}</div>`]}
Object.assign(H,{freedopen:id=>openSheet('freed',id)});
