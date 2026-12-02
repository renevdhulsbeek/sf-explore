/* ---------- boot ---------- */
if(S.__fixov){[1,2,3].forEach(d=>{let guard=0;for(;;){const o=conflicts(d).find(c=>c.type==='o');if(!o||guard++>20)break;const loser=o.b.k==='s'?o.b:o.a.k==='s'?o.a:null;if(!loser)break;drop(loser.id)}});S.noov=true;delete S.__fixov;save()}
/* DEMO FAVORITES ON THE LIVE DAY (owner 1 Dec): a set of Wed favorites that overlap your plan and each other in different ways (same start,
   starting later, ending earlier), so the Planner's side-by-side layout can be seen working. Added once, also to an existing saved state */
if(!S.favSeed1){S.favSeed1=true;['s203','s205','s206','s210','s211','s214','s212'].forEach(id=>{if(!S.saved.includes(id)&&!S.plan[id])S.saved.push(id)});save()}
const h0=location.hash.slice(1);if(TITLES[h0])S.tab=h0;if(S.tab==='saved'){S.tab='program';S.pf='fav'}
dbPlace();
render();
if(restored)toast('Plan restored');
/* NOW IN PROGRAM'S TIME LABELS (owner 1 Dec): on today's list the time label of the slot that is running now turns blue, with NOW on the
   right (16pt from the screen edge), the same as in the Planner */
{const mark=()=>{if(S.tab!=='program')return;document.querySelectorAll('#main .gh.cur').forEach(g=>{g.classList.remove('cur');g.querySelector('.ghn')?.remove()});document.querySelectorAll('#main .sc.run').forEach(c=>c.classList.remove('run'));
   if(S.phase!=='onsite')return;let best=null;
   document.querySelectorAll('#main .gh[data-d][data-t]').forEach(g=>{const d=+g.dataset.d,t0=+g.dataset.t;if(dayState(d)!=='now'||t0>S.clock)return;
     const grp=g.nextElementSibling;const run=grp&&[...grp.querySelectorAll('[data-lp]')].some(c=>{const x=sess(c.dataset.lp);return x&&x.s<=S.clock&&S.clock<x.e});if(run&&(!best||t0>+best.dataset.t))best=g});
   if(best){best.classList.add('cur');const n=document.createElement('span');n.className='ghn';n.textContent='Now';best.appendChild(n)}
   document.querySelectorAll('#main .sc.run').forEach(c=>c.classList.remove('run'));
   document.querySelectorAll('#main .gh.cur + .grp [data-lp]').forEach(c=>{const x=sess(c.dataset.lp);if(x&&x.s<=S.clock&&S.clock<x.e)(c.closest('.sc')||c).classList.add('run')})};
 let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;mark()})}).observe($('#main'),{childList:true,subtree:true});mark()}
setTimeout(()=>{try{window.__astro&&__astro.rest()}catch(_){}},0);{const tb=document.querySelector('.tabs');if(tb)new MutationObserver(()=>{const a=document.querySelector('.tabag .astro');if(a&&!a.querySelector('canvas.a3d'))try{window.__astro&&__astro.rest()}catch(_){}}).observe(tb,{childList:true,subtree:true})}
if(S.online)Object.keys(S.plan).filter(id=>S.plan[id]==='pending'&&!S.queue.some(q=>q.id===id)).forEach(id=>setTimeout(()=>confirmRes(id,false),900));
