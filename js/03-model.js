/* ---------- model ---------- */
function items(day){
  const a=[];
  for(const id in S.plan){const s=sess(id);if(s&&s.d===day)a.push({k:'s',id,start:s.s,end:s.e,venue:s.v,title:s.t,room:s.rm,st:S.plan[id],cancelled:!!s.cancelled,s})}
  S.blocks.filter(b=>b.day===day).forEach(b=>a.push({k:'b',id:b.id,start:b.start,end:b.end,venue:b.venue,title:b.title,room:b.note||'Personal time',b}));
  return a.sort((x,y)=>x.start-y.start||x.end-y.end);
}
function conflicts(day){
  /* waitlist entries aren't plans: they never clash and need no walking time */
  const it=items(day).filter(x=>!x.cancelled&&x.st!=='waitlist'&&x.st!=='offered'),out=[];
  for(let i=0;i<it.length;i++){
    for(let j=i+1;j<it.length;j++){const a=it[i],b=it[j];if(b.start<a.end){const key='o:'+a.id+'|'+b.id;out.push({key,type:'o',a,b,day,acked:!!S.acks[key]})}}
    const a=it[i],b=it[i+1];
    if(b&&b.start>=a.end&&a.venue!==b.venue){const need=walk(a.venue,b.venue),gap=b.start-a.end;if(gap<need){const key='t:'+a.id+'|'+b.id;out.push({key,type:'t',a,b,need,gap,day,acked:!!S.acks[key]})}}
  }
  return out;
}
const open=day=>conflicts(day).filter(c=>!c.acked);
const cancelledIn=day=>items(day).filter(x=>x.cancelled);
const attnCount=()=>[1,2,3].reduce((n,d)=>n+open(d).length+cancelledIn(d).length,0);
function prevOf(day,start,exclude){const it=items(day).filter(x=>!x.cancelled&&x.st!=='waitlist'&&x.id!==exclude&&x.end<=start);return it.sort((a,b)=>a.end-b.end).pop()}
function candidates(day,from,to,near,exclude){
  return BASE.map(b=>sess(b.id)).filter(s=>s.d===day&&!s.cancelled&&!S.plan[s.id]&&s.id!==exclude&&s.s>=from+walk(near,s.v)&&s.e<=to&&s.s<=to-20)
    .sort((a,b)=>walk(near,a.v)-walk(near,b.v)||a.s-b.s);
}
function gaps(day,fromT){
  const it=items(day).filter(x=>!x.cancelled&&x.st!=='waitlist'&&x.st!=='offered');let cur=fromT,curV=null;const out=[];
  for(const x of it){if(x.end<=fromT){curV=x.venue;continue}if(x.start-cur>=30)out.push({from:cur,to:x.start,v:curV});if(x.end>cur){cur=x.end;curV=x.venue}}
  if(1080-cur>=30)out.push({from:cur,to:1080,v:curV});
  return out;
}
