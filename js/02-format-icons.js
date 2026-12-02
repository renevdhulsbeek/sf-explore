/* ---------- TIME FORMAT: the one place every time label comes from ----------
   Times in the data are minutes after midnight, in the event's own timezone.
   TIME_LOC decides the clock style (12h + AM/PM, or 24h). For now this is fixed to US (en-US):
   "9:30 AM", ranges "9:30 – 10:15 AM", hours "1 PM". To follow the device later, set
   TIME_LOC=navigator.language (or read the "Show Times In" setting). Never hand-write a time in copy:
   use t(), tspan() and hh(). TZA is the event timezone abbreviation (PST in December), shown where the
   time stands on its own: detail pages, the clock, and the settings row. Not on every list row. */
const TIME_LOC='en-US',EVENT_TZ='America/Los_Angeles';
let loc=TIME_LOC;
const TF=new Intl.DateTimeFormat(loc,{hour:'numeric',minute:'2-digit',timeZone:'UTC'});
const tD=m=>new Date(Date.UTC(2026,11,9,Math.floor(m/60),m%60));
const tspan=(a,b)=>{try{return TF.formatRange(tD(a),tD(b))}catch(e){return TF.format(tD(a))+' – '+TF.format(tD(b))}};
const TZA=(()=>{try{return new Intl.DateTimeFormat(loc,{timeZone:EVENT_TZ,timeZoneName:'short'}).formatToParts(new Date(Date.UTC(2026,11,9,20))).find(p=>p.type==='timeZoneName').value}catch(e){return 'PT'}})();
const DF=new Intl.DateTimeFormat(loc,{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const DS=new Intl.DateTimeFormat(loc,{weekday:'short',day:'numeric',timeZone:'UTC'});
const t=m=>TF.format(new Date(Date.UTC(2026,11,9,Math.floor(m/60),m%60)));
/* a time range stacked in the time column: start, a dash, end. In 12-hour locales the AM/PM is written once, on the end,
   when both times share it (9:00 – 10:00 AM), and on both when they don't (11:30 AM – 12:15 PM). */
const tParts=m=>TF.formatToParts(new Date(Date.UTC(2026,11,9,Math.floor(m/60),m%60)));
function tStack(a,b){const A=tParts(a),B=tParts(b),pa=(A.find(x=>x.type==='dayPeriod')||{}).value,pb=(B.find(x=>x.type==='dayPeriod')||{}).value;
  const sa=t(a); /* start always carries its own AM/PM */
  return `<b>${sa}</b><em class="tdash" aria-label="to">—</em><i>${t(b)}</i>`}
const dname=d=>DF.format(new Date(Date.UTC(2026,11,7+d)));
const dshort=d=>{const p=DS.formatToParts(new Date(Date.UTC(2026,11,7+d)));const g=k=>(p.find(x=>x.type===k)||{}).value||'';return g('weekday')+' '+g('day')};
const dur=m=>m>=60?Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''):m+' min';
const rainy=()=>S.phase==='onsite';
function walk(a,b){if(!a||!b||a===b)return 0;let w=WK[[a,b].sort().join('')];if(rainy()&&(a==='P'||b==='P'))w+=3;return w}
const sess=id=>{const b=BY[id];return b?Object.assign({},b,S.ov[id]||{}):null};

const P={map:'<path d="M9 4 3 6.2v13.8l6-2.2 6 2.2 6-2.2V4l-6 2.2z"/><path d="M9 4v13.8M15 6.2V20"/>',calplus:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M12 12.5v6M9 15.5h6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',list:'<path d="M4 6h16M4 12h16M4 18h10"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
book:'<path d="M6.5 3.5h11v17l-5.5-3.8-5.5 3.8z"/>',alert:'<path d="M12 3.5l9.5 17h-19z"/><path d="M12 10v4.5M12 17.6v.2"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',sync:'<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5M20 20v-4h-4"/>',
off:'<path d="M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 12.6a10 10 0 0 1 4-2.3M19 12.6a10 10 0 0 0-2.6-1.8M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 11 5.1"/><circle cx="12" cy="20" r=".6"/>',
rain:'<path d="M7 15a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 15z"/><path d="M9 18l-1 2M13 18l-1 2M17 18l-1 2"/>',plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',walk:'<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2.2-6.5L15 17v4M8.5 12l2-4.5 3.5 1 2.5 3.5M12.2 14.5l.8-6"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/>',seat:'<path d="M6 4v9h11l1 7M6 13l-1 7M9 9h7"/>',chev:'<path d="M9 5.5l6.5 6.5L9 18.5"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',play:'<path d="M8 5.5v13l10-6.5z"/>',home:'<path d="M4 10.5l8-7 8 7V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',person:'<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.2"/>',filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',star:'<path d="M6.5 4.5a1.5 1.5 0 0 1 1.5-1.5h8a1.5 1.5 0 0 1 1.5 1.5v16l-5.5-3.9-5.5 3.9z"/>',chevd:'<path d="M6.5 9.5l5.5 5.5 5.5-5.5"/>',pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',mark:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/>',
hourglass:'<path d="M6.5 3.5h11M6.5 20.5h11"/><path d="M7.5 3.5v2.2c0 2 1.6 3.4 3.3 4.6L12 11l1.2-.7c1.7-1.2 3.3-2.6 3.3-4.6V3.5"/><path d="M7.5 20.5v-2.2c0-2 1.6-3.4 3.3-4.6L12 13l1.2.7c1.7 1.2 3.3 2.6 3.3 4.6v2.2"/><path d="M10 18.2h4"/>',
cup:'<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8 3.5c-.6.8-.6 1.7 0 2.5M12 3.5c-.6.8-.6 1.7 0 2.5"/>',
fork:'<path d="M7 3v7a2 2 0 0 0 4 0V3M9 10v11"/><path d="M17 21V3c-2 1.5-3 4-3 7v3h3"/>'};
const ic=(n,z=20,fill,sw=2)=>`<svg class="ic" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;
/* attending: a filled calendar with the check knocked out of it */
/* "In your agenda": a filled calendar with a bookmark cut out of it (attending = saved in your agenda). Unique mask ids, so each icon's bookmark can animate on its own. */
let calN=0;
/* Waitlist: a clock with a small bookmark, "waiting, and kept for you". Not the agenda mark: you're not going yet. */
const wlIc=z=>{const id='wlbm'+(++calN);return `<svg class="ic wlic" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse"><rect width="24" height="24" fill="#fff"/><circle cx="17.6" cy="17.2" r="6.8" fill="#000"/></mask></defs><g mask="url(#${id})" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="8"/><path d="M10.5 6v4.8l3 1.8"/></g><path class="cbm" d="M14.8 12.4h5.6v9.2l-2.8-2.1-2.8 2.1z" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"/></svg>`};
const calOk=z=>{const id='calbm'+(++calN);return `<svg class="ic calbm" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse"><rect width="24" height="24" fill="#fff"/><path class="cbm" d="M9.4 9.6h5.2v8.2l-2.6-1.9-2.6 1.9z" fill="#000" stroke="#000" stroke-width=".8" stroke-linejoin="round"/></mask></defs><rect x="3" y="5" width="18" height="16" rx="3.5" fill="currentColor" mask="url(#${id})"/><path d="M8 2.8v4M16 2.8v4" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`};
const chev=()=>`<span class="chev">${ic('chev',16,false,2.4)}</span>`;
const tile=(c,n)=>`<span class="tile ${c}">${ic(n,18,false,2.3)}</span>`;
