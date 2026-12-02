/* ---------- actions ---------- */
let snap=null;
function commit(fn,msg,undoable){const before=JSON.stringify(S);const had=new Set(Object.keys(S.plan));fn();
  /* saying you're going also favourites it (favourite on its own never touches going) */
  Object.keys(S.plan).forEach(k=>{if(!had.has(k)&&!S.saved.includes(k)&&sess(k))S.saved.push(k)});snap=undoable?before:null;save();render();if(msg)toast(msg,undoable)}
const ensureSaved=id=>{if(BY[id]&&!S.saved.includes(id))S.saved.push(id)};
function clearAcks(id){for(const k in S.acks)if(k.includes(id))delete S.acks[k]}
function setOv(id,o){S.ov[id]=Object.assign({},S.ov[id]||{},o)}
function drop(id){
  if(BY[id]){if(S.plan[id]==='reserved'){const s=sess(id);setOv(id,{left:s.left+1})}delete S.plan[id];S.queue=S.queue.filter(q=>q.id!==id);ensureSaved(id)}
  else S.blocks=S.blocks.filter(b=>b.id!==id);
  clearAcks(id);
}
function addChange(c){S.changes.unshift(Object.assign({cid:'c'+Date.now()+Math.random().toString(36).slice(2,5),at:S.clock,done:false},c))}
function reserve(id){
  const s=sess(id);
  if(s.left<=0){commit(()=>{S.plan[id]='waitlist';S.wait[id]=(s.wl||0)+1},'Joined Waitlist',true);return}
  if(!S.online){commit(()=>{S.plan[id]='pending';S.queue.push({type:'reserve',id})},'Added to Agenda');return}
  commit(()=>{S.plan[id]='pending'},'Added to Agenda');
  setTimeout(()=>confirmRes(id,false),1100);
}
function confirmRes(id,fromQueue){
  if(S.plan[id]!=='pending')return;
  const s=sess(id);
  if(s.left>0){setOv(id,{left:s.left-1});S.plan[id]='reserved';save();render()} /* the button shows Seat Held; no second toast */
  else{S.plan[id]='planned';addChange({sid:id,kind:'fail',title:'Seat not reserved',body:`${s.t} filled up${fromQueue?' while you were offline':''}. It’s still in your plan, without a seat.`});save();render();toast('Seat not available');push('Seat not reserved',s.t+' filled up. Tap to join the waitlist.')}
}
function goOnline(){
  S.online=true;S.sync=S.clock;save();render();
  const q=S.queue.slice();S.queue=[];save();
  if(q.length){toast('Back online');setTimeout(()=>{q.forEach(x=>confirmRes(x.id,true))},1300)}
  else toast('Back online');
}
