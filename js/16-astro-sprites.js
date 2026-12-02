/* ASTRO SPRITES (owner 1 Dec): Agent Astro is drawn from a sprite grid rendered from the brand render (17 turns left to right,
   -24 to +24 degrees every 3, x 8 tilts, -15 (down) to +20 (up) every 5; see claude/agenda-schedule-ia-test.md). Between frames he blends smoothly.
   - Bottom nav: while you drag, swipe or scroll he looks at the zone of a 3x3 grid your finger is in, and back
     to you when you let go. A plain tap doesn't move him. Now and then he glances around on his own.
   - Hold the Agentforce tab: he grows, looks up at you, turns back to straight ahead and nods yes a few times.
   - Opening the chat: he hops out of the tab and flies up into the chat header, looking where he's going, and lands with a squash.
     Closing: he flies back down into the tab.
   - Tips on detail pages: when a tip with Astro scrolls into view he reacts once,
     when it fits or is good news he looks over at the text and nods yes; when something won't work out any more
     (clash, full, cancelled, missed) he looks down and shakes his head.
     (The chat header still gets "hello": pops in and looks up at you.) */
{const SHEET='assets/astro-sprites.webp',T=128,NY=17,NP=8,YMAX=24,PMIN=-15,PMAX=20; /* 17 turns (every 3 degrees) x 5 tilts (every 5 degrees): neighbouring frames are nearly the same, so blending between them reads as motion, not a fade */
 const img=new Image();let ready=false;const waiters=[];img.onload=()=>{ready=true;waiters.splice(0).forEach(f=>f())};img.src=SHEET;
 const RM=matchMedia('(prefers-reduced-motion: reduce)');
 const offA=document.createElement('canvas'),offB=document.createElement('canvas');offA.width=offB.width=offA.height=offB.height=T;
 const ca=offA.getContext('2d'),cb=offB.getContext('2d');
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 function row(c,j,fx){const i0=Math.floor(fx),t=fx-i0,i1=Math.min(NY-1,i0+1);c.clearRect(0,0,T,T);c.globalAlpha=1;c.drawImage(img,i0*T,j*T,T,T,0,0,T,T);if(t>.001&&i1!==i0){c.globalAlpha=t;c.drawImage(img,i1*T,j*T,T,T,0,0,T,T)}c.globalAlpha=1}
 function draw(cv,yaw,pitch){if(!ready)return;const g=cv.getContext('2d');const fx=(cl(yaw,-YMAX,YMAX)+YMAX)/(2*YMAX)*(NY-1),fy=(cl(pitch,PMIN,PMAX)-PMIN)/(PMAX-PMIN)*(NP-1);
   const j0=Math.floor(fy),u=fy-j0,j1=Math.min(NP-1,j0+1);row(ca,j0,fx);g.clearRect(0,0,cv.width,cv.height);g.globalAlpha=1;g.drawImage(offA,0,0,cv.width,cv.height);
   if(u>.001&&j1!==j0){row(cb,j1,fx);g.globalAlpha=u;g.drawImage(offB,0,0,cv.width,cv.height);g.globalAlpha=1}}
 function mk(host,css){let cv=host.querySelector(':scope>canvas.aspr');if(cv)return cv;cv=document.createElement('canvas');cv.className='aspr';cv.setAttribute('aria-hidden','true');
   const r=host.getBoundingClientRect(),px=Math.max(r.width,r.height)*1.25,d=Math.min(3,devicePixelRatio||1);cv.width=cv.height=Math.max(48,Math.round(px*d));
   cv.style.cssText=`position:absolute;left:50%;top:50%;width:${px}px;height:${px}px;margin:${-px/2}px 0 0 ${-px/2}px;pointer-events:none;transform-origin:50% 60%;`+(css||'');host.classList.add('spr');host.appendChild(cv);return cv}
 window.AstroSpr={draw,mk,ready:f=>ready?f():waiters.push(f)};

 /* ---- bottom nav: look at the finger ---- */
 let tx=0,ty=0,x=0,y=0,raf=0,hold=0,holdT=0,wig=0,idleT=0,last=performance.now(),relT=0;
 const tabCv=()=>{const a=document.querySelector('.tabag .astro');if(!a||!a.getBoundingClientRect().width)return null;return mk(a)};
 const step=now=>{raf=0;const dt=Math.min(50,now-last);last=now;const cv=tabCv();if(!cv)return;
   const k=1-Math.pow(1-.16,dt/16.7);x+=(tx-x)*k;y+=(ty-y)*k;
   let yy=x*YMAX,pp=y*PMAX,sc=1;
   let ny=0,nsy=1;
   if(hold){const ht=now-holdT,h=Math.min(1,ht/260),sm=v=>v<0?0:v>1?1:v*v*(3-2*v);sc=1+.2*h;
     /* grow, look up at you, back to straight ahead, then a few friendly nods (yes) */
     const up=sm(ht/280)*(1-sm((ht-700)/320));const toF=sm((ht-700)/320);
     yy=yy*(1-toF);pp=pp*(1-toF)+(20-pp*(1-toF))*up;
     const nt=(ht-1080)/420;if(nt>0&&nt<3){const n=Math.sin(nt*Math.PI*2),dn=Math.max(0,-n),un=Math.max(0,n);pp+=6*un;ny=.05*dn-.015*un;nsy=1-.04*dn}}
   draw(cv,RM.matches?0:yy,RM.matches?0:pp);cv.style.transform=(sc!==1||ny)?`translateY(${(ny*parseFloat(cv.style.width)).toFixed(2)}px) scale(${sc.toFixed(3)},${(sc*nsy).toFixed(3)})`:'';
   if(hold||Math.abs(tx-x)>.002||Math.abs(ty-y)>.002)raf=requestAnimationFrame(step)};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(step)};
 const aim=(cx,cy)=>{const a=document.querySelector('.tabag .astro');if(!a)return;const r=a.getBoundingClientRect(),ax=r.left+r.width/2,ay=r.top+r.height/2;
   tx=cl((cx-ax)/(innerWidth*.5),-1,1);ty=cl((ay-cy)/(innerHeight*.75),0,1);idleT=performance.now();kick()};
 /* NINE ZONES (owner 1 Dec): while you drag, swipe or scroll the screen is split into a 3x3 grid under water; he looks at the zone your
    finger is in (left / middle / right thirds; rows top 65%, middle 25%, bottom 10% of the height), so on a phone he clearly turns even though every drag is a scroll */
 const zone=(cx,cy)=>{const W=innerWidth,tb=document.getElementById('tabs'),H=tb&&tb.getBoundingClientRect().top>0?tb.getBoundingClientRect().top:innerHeight;const c=cx<W/3?0:cx<W*2/3?1:2,r=cy<H*.65?0:cy<H*.9?1:2; /* heights measured from the top of the screen down to the tab bar he lives in; a finger on the bar itself counts as the bottom row */ /* rows are not equal: top 65%, middle 25%, bottom 10%, so the line of sight from the tab bar stays believable */
   tx=[-.85,0,.85][c];ty=[1,.55,.12][r];idleT=performance.now();kick()};
 const P={passive:true,capture:true};
 /* he follows drags and scrolls only, not single taps: a press arms him, he starts looking once the finger has moved 10px */
 let pd=null,drag=0,fx=0,fy=0,sy0=-1;
 addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY};drag=0;fx=e.clientX;fy=e.clientY;if(e.target.closest&&e.target.closest('.tabag')&&!RM.matches){hold=1;holdT=performance.now();kick()}},P);
 addEventListener('pointermove',e=>{if(!pd||!(e.buttons||e.pointerType==='touch'))return;fx=e.clientX;fy=e.clientY;if(!drag&&Math.hypot(fx-pd.x,fy-pd.y)>10)drag=1;if(drag&&!hold)zone(fx,fy)},P);
 /* touch: pointer events stop as soon as the page starts scrolling, touch events keep coming, so the finger is followed through the scroll */
 let tt=0;
 addEventListener('touchstart',e=>{const t=e.touches[0];if(!t)return;tt=1;pd=pd||{x:t.clientX,y:t.clientY};fx=t.clientX;fy=t.clientY},P);
 addEventListener('touchmove',e=>{const t=e.touches[0];if(!t||hold)return;fx=t.clientX;fy=t.clientY;if(!drag&&pd&&Math.hypot(fx-pd.x,fy-pd.y)>10)drag=1;if(drag){clearTimeout(relT);zone(fx,fy)}},P);
 const tend=e=>{if(e.touches&&e.touches.length)return;tt=0;up()};addEventListener('touchend',tend,P);addEventListener('touchcancel',tend,P);
 /* scrolling (touch scrolls cancel the pointer early): look at where the finger last was, or for a wheel/trackpad, up or down the way the page goes */
 addEventListener('scroll',e=>{if(RM.matches||hold)return;const t=e.target===document?document.scrollingElement:e.target;const y=t&&t.scrollTop||0;
   if(pd||drag||tt)zone(fx,fy);else if(sy0>=0){const a=document.querySelector('.tabag .astro');if(a){const r=a.getBoundingClientRect();aim(r.left+r.width/2,y>sy0?0:r.top+r.height/2+1)}}
   sy0=y;clearTimeout(relT);relT=setTimeout(()=>{tx=0;ty=0;sy0=-1;kick()},350)},P);
 const up=()=>{if(tt)return;pd=null;hold=0;clearTimeout(relT);relT=setTimeout(()=>{if(!pd){tx=0;ty=0;drag=0;kick()}},350);kick()};
 addEventListener('pointerup',up,P);addEventListener('pointercancel',up,P);
 /* idle: a glance around now and then, only when nothing else is going on */
 setInterval(()=>{if(RM.matches||hold||document.hidden||document.body.classList.contains('agopen'))return;if(performance.now()-idleT<6000)return;
   if(Math.random()<.5)return;const s=Math.random()<.5?-1:1;tx=.55*s;ty=.25;kick();setTimeout(()=>{tx=0;ty=0;kick()},900);idleT=performance.now()},3000);
 /* the tab bar is re-drawn on every render: draw him again straight away */
 {const tb=document.getElementById('tabs');if(tb)new MutationObserver(()=>{if(document.querySelector('.tabag .astro:not(.spr)'))AstroSpr.ready(()=>{last=performance.now();const cv=tabCv();if(cv)draw(cv,x*YMAX,y*PMAX)})}).observe(tb,{childList:true,subtree:true})}
 AstroSpr.ready(()=>{const cv=tabCv();if(cv)draw(cv,0,0)});

 /* ---- opening and closing the chat: fly between the tab and the chat header ---- */
 function fly(from,to,dur,back,done){const px=Math.max(to.width,from.width)*1.25;const cv=document.createElement('canvas');const d=Math.min(3,devicePixelRatio||1);
   cv.width=cv.height=Math.round(px*1.4*d);cv.className='aspr afly';
   Object.assign(cv.style,{position:'fixed',left:'0px',top:'0px',width:px*1.4+'px',height:px*1.4+'px',zIndex:85,pointerEvents:'none',transformOrigin:'50% 50%'});document.body.appendChild(cv);
   const c0={x:from.left+from.width/2,y:from.top+from.height/2,s:from.width/(px/1.25)},c1={x:to.left+to.width/2,y:to.top+to.height/2,s:to.width/(px/1.25)};
   const t0=performance.now(),dir=Math.sign(c1.x-c0.x)||0;
   const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
   const fr=now=>{let t=Math.min(1,(now-t0)/dur);const e=ease(t);
     const X=c0.x+(c1.x-c0.x)*e,Y=c0.y+(c1.y-c0.y)*e-Math.sin(Math.PI*e)*(back?30:70); /* an arc: up and over */
     let s=(c0.s+(c1.s-c0.s)*e)*(1+Math.sin(Math.PI*e)*(back?.12:.35));
     /* squash on landing */
     let sx=1,sy=1;if(t>.82){const q=(t-.82)/.18;const w=Math.sin(q*Math.PI)*.12;sx=1+w;sy=1-w}
     const yaw=back?dir*14*(1-e):dir*18*Math.sin(Math.PI*Math.min(1,t*1.2)),pitch=back?4*(1-e):(t<.85?20*Math.sin(Math.PI*Math.min(1,t*1.15)):0);
     draw(cv,yaw,pitch);const sz=px*1.4;cv.style.transform=`translate(${X-sz/2}px,${Y-sz/2}px) scale(${(s/1.4).toFixed(3)}) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
     if(t<1)requestAnimationFrame(fr);else{cv.remove();done&&done()}};
   requestAnimationFrame(fr)}
 const tabRect=()=>{const a=document.querySelector('.tabag .astro');const r=a&&a.getBoundingClientRect();return r&&r.width?r:null};
 if(typeof agOpenFn==='function'){
   const o=agOpenFn;agOpenFn=function(){const from=tabRect();const r=o.apply(this,arguments);
     if(from&&!RM.matches&&ready){const hd=document.querySelector('#ag .aghd .orb');if(hd){hd.style.visibility='hidden';
       requestAnimationFrame(()=>{const to=hd.getBoundingClientRect();fly(from,to,560,false,()=>{hd.style.visibility='';emote(hd,'hello')})})}}
     return r};
   const c=agCloseFn;agCloseFn=function(){const hd=document.querySelector('#ag .aghd .orb'),fromR=hd&&hd.getBoundingClientRect();const r=c.apply(this,arguments);
     const to=tabRect();if(fromR&&fromR.width&&!RM.matches&&ready){const a=document.querySelector('.tabag .astro');if(a)a.style.visibility='hidden';
       const t2=tabRect()||to;if(t2)fly(fromR,t2,420,true,()=>{if(a)a.style.visibility=''});else if(a)a.style.visibility=''}
     return r}}

 /* ---- tips: react once when they come into view ---- */
 /* things that won't work out any more: he looks down and shakes his head. Everything else: he looks over at the text and nods yes. */
 const KIND=t=>/fits|no (overlaps?|clash(es)?|conflicts?)|walk-in|seat (is )?held|confirmed|you're in|all set|seats? left|available/i.test(t)?'nod':/clash|conflict|overlap|full|waitlist|no seat|sold out|cancel|missed|too late|won't make|can't make|not enough time|closed|ended/i.test(t)?'no':'nod';
 const ANIM={
   nod:{d:1700,f:t=>{const sm=v=>v<0?0:v>1?1:v*v*(3-2*v);const a=sm(t/.22)*(1-sm((t-.8)/.2));
     const nt=(t-.28)/.42;let pitch=5*a,ty=0,sy=1;if(nt>0&&nt<1){const n=Math.sin(nt*Math.PI*4),dn=Math.max(0,-n),un=Math.max(0,n);pitch+=6*un-5*dn;ty=.045*dn-.012*un;sy=1-.035*dn}
     return {yaw:20*a,pitch:Math.max(0,pitch),ty,sy}}},
   no:{d:1900,f:t=>{const sm=v=>v<0?0:v>1?1:v*v*(3-2*v);const a=sm(t/.22)*(1-sm((t-.82)/.18));
     const nt=(t-.26)/.5;const sh=nt>0&&nt<1?Math.sin(nt*Math.PI*4)*(1-nt*.35):0;
     return {yaw:9*sh*a,pitch:-14*a,ty:.03*a}}},
   look:{d:950,f:t=>{const a=Math.min(1,t/.25),n=t>.25&&t<.72?Math.sin((t-.25)/.47*Math.PI*2):0;return {yaw:20*a*(t<.8?1:1-(t-.8)/.2*.6),pitch:4+5*Math.max(0,n)}}},
   hmm:{d:1250,f:t=>{const a=t<.2?t/.2:t>.78?1-(t-.78)/.22:1;return {yaw:-17*a+(t>.3&&t<.7?Math.sin((t-.3)*30)*2:0),pitch:16*a,rot:-7*a}}},
   yay:{d:820,f:t=>{const h=t<.5?Math.sin(t/.5*Math.PI):Math.sin((t-.5)/.5*Math.PI)*.6;const land=(t>.45&&t<.55)||t>.93?.1:0;return {pitch:12*h,ty:-h*.22,sx:1+land,sy:1-land}}},
   hello:{d:760,f:t=>{const p=t<.35?t/.35:1;const s=t<.35?.6+.5*Math.sin(p*Math.PI/2)*1.0:1.1-.1*Math.min(1,(t-.35)/.3);return {pitch:14*Math.sin(Math.min(1,t/.7)*Math.PI),sc:Math.min(s,1.1)}}}};
 function emote(host,kind){if(RM.matches)return;AstroSpr.ready(()=>{const cv=mk(host);const A=ANIM[kind]||ANIM.hello,t0=performance.now(),px=parseFloat(cv.style.width);
   const fr=now=>{const t=Math.min(1,(now-t0)/A.d),v=A.f(t);draw(cv,v.yaw||0,v.pitch||0);
     cv.style.transform=`translateY(${((v.ty||0)*px).toFixed(2)}px) rotate(${(v.rot||0).toFixed(2)}deg) scale(${((v.sc||1)*(v.sx||1)).toFixed(3)},${((v.sc||1)*(v.sy||1)).toFixed(3)})`;
     if(t<1)requestAnimationFrame(fr);else{cv.style.transform='';const e=A.f(1);draw(cv,e.yaw||0,e.pitch||0)}};requestAnimationFrame(fr)})}
 window.AstroSpr.emote=emote;
 const seen=new WeakSet();
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting||e.intersectionRatio<.9)return;const o=e.target;io.unobserve(o);if(seen.has(o))return;seen.add(o);
   const box=o.closest('.agnote,.agline,.htllead,.obcard,.agdp,.moment,.mfoot')||o.parentElement;emote(o,KIND(box?box.textContent:''))}),{threshold:[.9]});
 const scan=()=>{document.querySelectorAll('.orb:not(.agfly)').forEach(o=>{if(o.closest('.tabag')||o.closest('#ag .aghd'))return;
   if(!o.querySelector(':scope>canvas.aspr'))AstroSpr.ready(()=>{if(o.isConnected&&o.getBoundingClientRect().width){const cv=mk(o);draw(cv,0,0)}});
   if(!seen.has(o))io.observe(o)})};
 {let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;scan()})}).observe(document.body,{childList:true,subtree:true})}
 AstroSpr.ready(scan)}
