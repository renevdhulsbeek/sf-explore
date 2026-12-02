/* AGENT ASTRO 3D: Astro is a real 3D model, ray-marched in a tiny WebGL canvas (signed distance fields): a glossy blue head with two
   ears, the lighter face with its hair swoop, and the dark visor with a nose notch. He turns his head in 3D towards your finger.
   Shapes and colours follow the forward and three-quarter renders from Figma (Agentforce page). */
window.Astro3D=(function(){
 const FS=`precision highp float;
 uniform vec2 res;uniform float yaw,pitch;
 vec3 rY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
 vec3 rX(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y+s*p.z,-s*p.y+c*p.z);}
 float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
 /* face (1) and visor (2) masks from the direction on the head */
 vec2 zones(vec3 p){vec3 n=normalize(p);float u=atan(n.x,n.z),v=asin(clamp(n.y,-1.,1.));
   /* the face: a big rounded patch over the lower front, its top edge is the hair swoop (high on the left, two tufts dipping right) */
   float fr=.22-.12*u+.16*sin(u*6.2+2.3)*smoothstep(.95,.1,abs(u-.15))+.04*sin(u*13.)-.34*smoothstep(.55,1.05,abs(u));
   float el=length(vec2(u/1.0,(v+.18)/.66))-1.;
   float face=smoothstep(.05,0.,max(el,v-fr));
   /* the visor: a rounded band with a nose notch, sitting low on the face */
   vec2 q=vec2(u,v+.22);vec2 bq=abs(q)-vec2(.62,.13);float box=length(max(bq,0.))+min(max(bq.x,bq.y),0.)-.075;
   float notch=(-.36+.13*exp(-pow(u/.19,2.)))-v;
   float gl=smoothstep(.02,-.015,max(box,notch));
   return vec2(face,gl);}
 float head(vec3 p){vec3 q=p;q.y/=.97;vec2 z=zones(p);return length(q)-1.+.018*z.x*(1.-z.y)-.028*z.y;}
 float ears(vec3 p){vec3 a=vec3(abs(p.x),p.y,p.z);return length(a-vec3(.74,.74,-.06))-.30;}
 float map(vec3 p){return smin(head(p),ears(p),.09);}
 vec3 nrm(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
 void main(){vec2 uv=(gl_FragCoord.xy*2.-res)/res.y;
   vec3 ro=vec3(0.,.02,4.4),rd=normalize(vec3(uv*.285,-1.));
   ro=rX(rY(ro,-yaw),-pitch);rd=rX(rY(rd,-yaw),-pitch);
   float t=0.,dm=9.;bool hit=false;
   for(int i=0;i<90;i++){vec3 p=ro+rd*t;float d=map(p);dm=min(dm,d);if(d<.0008){hit=true;break;}t+=d*.8;if(t>8.)break;}
   float px=2.6/res.y;
   if(!hit){float a=1.-smoothstep(0.,px*1.2,dm);gl_FragColor=vec4(vec3(.15,.32,.95)*a,a*.9);return;}
   vec3 p=ro+rd*t,n=nrm(p);vec2 z=zones(p);float ear=step(ears(p),head(p)+.01);z*=1.-ear;
   /* light in object space follows the camera, so turning the head moves the highlights across him */
   vec3 L=normalize(rX(rY(vec3(-.55,.85,.75),-yaw),-pitch)),V=-rd;
   vec3 up=normalize(rX(rY(vec3(0.,1.,0.),-yaw),-pitch));float ny=dot(n,up);
   vec3 skin=mix(vec3(.07,.20,.82),vec3(.22,.48,1.),.5+.5*ny);
   vec3 face=mix(vec3(.30,.56,1.),vec3(.47,.73,1.),.5+.5*ny);
   vec3 visor=mix(vec3(.015,.03,.10),vec3(.10,.17,.40),smoothstep(-.33,-.08,asin(clamp(normalize(p).y,-1.,1.))));
   vec3 col=mix(skin,face,z.x);col=mix(col,visor,z.y);
   float dif=clamp(dot(n,L),0.,1.),amb=.42+.22*ny;
   float sp=pow(max(dot(reflect(-L,n),V),0.),mix(24.,90.,z.y))*mix(.55,1.4,z.y);
   float fr=pow(1.-max(dot(n,V),0.),3.);
   col=col*(amb+.72*dif)+sp+fr*mix(vec3(.35,.55,1.),vec3(.25,.35,.7),z.y)*.55;
   /* soft occlusion where face meets hair and under the ears */
   col*=1.-.18*smoothstep(.0,.08,map(p+n*.08)-.08)*0.;
   float a=1.;gl_FragColor=vec4(col*a,a);}`;
 const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
 function make(cv){const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false});if(!gl)return null;
   const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(o));return null}return o};
   const v=sh(gl.VERTEX_SHADER,VS),f=sh(gl.FRAGMENT_SHADER,FS);if(!v||!f)return null;const pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
   gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
   const U={res:gl.getUniformLocation(pr,'res'),yaw:gl.getUniformLocation(pr,'yaw'),pitch:gl.getUniformLocation(pr,'pitch')};
   return {draw(yaw,pitch){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.res,cv.width,cv.height);gl.uniform1f(U.yaw,yaw);gl.uniform1f(U.pitch,pitch);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}}
 return {make};})();

/* AGENT ASTRO LOOK (owner request): Astro looks at your finger.
   Finger left of the screen's centre: he looks up-left; right of centre: up-right; no finger: forward.
   In-between states make it read as 3D: the target eases in per frame (spring-like lerp), the forward and
   three-quarter renders cross-fade by how far he's turned, each layer is rotated in 3D to the same head angle
   (rotateY), the head tilts back to look up (rotateX) and lifts a little. */
{const B=document.body,RM=matchMedia('(prefers-reduced-motion: reduce)');
 let tx=0,ty=0,x=0,y=0,raf=0;const MAXY=32,MAXX=22,NAT=18; /* NAT: how far the side render is already turned */
 const cl=v=>Math.max(-1,Math.min(1,v)),ss=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
 const aim=cx=>{const m=document.querySelector('#main');const r=m?m.getBoundingClientRect():{left:0,width:innerWidth};
   const d=cl((cx-(r.left+r.width/2))/(r.width/2));tx=Math.sign(d)*Math.pow(Math.min(1,Math.abs(d)/.55),.7);ty=1;kick()};
 const rest=()=>{tx=0;ty=0;kick()};
 const paint=()=>{const a=document.querySelector('.tabag .astro');if(!a)return;
   /* AGENT ASTRO 3D: draw the real 3D head when WebGL is there; the flat renders stay as the fallback */
   /* ASTRO STATIC (owner 30 Nov): until there is a proper 3D model, Astro is the plain forward render and doesn't turn. The 3D and
      look code stays here, switched off */
   if(window.ASTRO_STATIC!==false){a.classList.remove('is3d');const cv=a.querySelector('canvas.a3d');if(cv)cv.remove();
     const f=a.querySelector('.af'),l=a.querySelector('.al'),r=a.querySelector('.ar');if(f){f.style.transform='none';f.style.opacity='1'}[l,r].forEach(e=>{if(e){e.style.transform='none';e.style.opacity='0'}});return}
   if(window.Astro3D&&!a.__no3d){let cv=a.querySelector('canvas.a3d');
     if(!cv){cv=document.createElement('canvas');cv.className='a3d';const dpr=Math.min(3,devicePixelRatio||1);cv.width=cv.height=Math.round(44*dpr);a.appendChild(cv);a.__r3d=Astro3D.make(cv);if(!a.__r3d){cv.remove();a.__no3d=1}else a.classList.add('is3d')}
     if(a.__r3d){a.__r3d.draw(RM.matches?0:x*.62,RM.matches?0:y*.36);return}}const f=a.querySelector('.af'),l=a.querySelector('.al'),r=a.querySelector('.ar');if(!f||!l||!r)return;
   const ax=Math.abs(x),side=ss((ax-.48)/.12),front=1-ss((ax-.56)/.1);
   const on=x<0?l:r,off=x<0?r:l;off.style.opacity='0';
   if(RM.matches){f.style.transform=on.style.transform='none';f.style.opacity=String(front);on.style.opacity=String(side);return}
   const up=`rotateX(${(y*MAXX).toFixed(2)}deg) translateY(${(-y*2.2).toFixed(2)}px) scale(${(1+y*.05).toFixed(3)})`;
   f.style.transform=`${up} rotateY(${(x*MAXY).toFixed(2)}deg)`;f.style.opacity=String(front);
   on.style.transform=`${up} rotateY(${(x*MAXY-Math.sign(x||1)*NAT).toFixed(2)}deg)`;on.style.opacity=String(side)};
 const step=()=>{x+=(tx-x)*.16;y+=(ty-y)*.14;paint();if(Math.abs(tx-x)>.002||Math.abs(ty-y)>.002)raf=requestAnimationFrame(step);else{x=tx;y=ty;paint();raf=0}};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(step)};
 const P={passive:true,capture:true};
 addEventListener('touchstart',e=>{const t=e.touches[0];if(t)aim(t.clientX)},P);
 addEventListener('touchmove',e=>{const t=e.touches[0];if(t)aim(t.clientX)},P);
 addEventListener('touchend',e=>{if(!e.touches.length)rest()},P);addEventListener('touchcancel',rest,P);
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')aim(e.clientX)},P);
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&e.buttons)aim(e.clientX)},P);
 addEventListener('pointerup',e=>{if(e.pointerType==='mouse')rest()},P);
 addEventListener('blur',rest);
 window.__astro={aim,rest,state:()=>({x,y})};
 /* the tab bar is rebuilt on every render: put the current pose back on the new nodes */
 new MutationObserver(()=>paint()).observe(document.getElementById('tabs'),{childList:true});}
