/* build flag for the separate schedule/IA test: schedule-style agenda, My Plan on Home, For You back in Explore */
const AG_SCHED=true;
const KEY='harbor-summit-sched-v1';
const V={N:{n:'Harbor Center North',s:'North'},S:{n:'Harbor Center South',s:'South'},P:{n:'Pier 9 Pavilion',s:'Pier 9'},M:{n:'Marlowe Hotel',s:'Marlowe'}};
const WK={MN:8,MP:15,MS:9,NP:14,NS:5,PS:12};
const TRACKS=['All','AI & Agents','Data','Admin','Developer','Leadership','Keynote','Community'];
const BASE=[
{id:'s101',d:1,s:540,e:600,t:'Opening keynote: Building the agentic enterprise',tr:'Keynote',v:'N',rm:'Keynote Hall',sp:[['Lena Marsh','President, Products'],['Theo Grant','CTO']],x:'The year ahead for agents, data and trust, with live demos and three customer stories.'},
{id:'s102',d:1,s:630,e:675,t:'Data Cloud foundations',tr:'Data',v:'S',rm:'Room 210',cap:120,left:34,sp:[['Priya Raman','Principal Architect, Brightwater Health']],x:'How to model, unify and activate customer data without starting from scratch.'},
{id:'s103',d:1,s:630,e:675,t:'Your first agent in 45 minutes',tr:'AI & Agents',v:'N',rm:'Room 2003',cap:80,left:0,wl:18,rep:'s206',sp:[['Jonas Weber','Developer Advocate']],x:'A guided build: define a topic, add actions, test in the builder and ship to a sandbox.'},
{id:'s104',d:1,s:690,e:735,t:'Admin automation clinic',tr:'Admin',v:'S',rm:'Room 214',sp:[['Rosa Delgado','Community MVP']],x:'Bring your messiest process. Experts triage real automation questions live.'},
{id:'s105',d:1,s:810,e:855,t:'Designing trustworthy AI',tr:'AI & Agents',v:'P',rm:'Stage A',cap:200,left:61,sp:[['Hana Sato','Director, Responsible AI'],['Marcus Hill','CIO, Kestrel Bank']],x:'Guardrails, audit trails and the human review steps that make AI safe to roll out.'},
{id:'s106',d:1,s:870,e:915,t:'Apex performance deep dive',tr:'Developer',v:'N',rm:'Room 2010',sp:[['Ivan Petrov','Lead Engineer']],x:'Profiling, governor limits and the patterns that keep transactions fast at scale.'},
{id:'s107',d:1,s:930,e:975,t:'Leading through change',tr:'Leadership',v:'M',rm:'Ballroom B',sp:[['Grace Okonkwo','COO, Northwind Logistics']],x:'What a three-year transformation taught one operations team about pace and trust.'},
{id:'s108',d:1,s:990,e:1050,t:'Trailblazer welcome reception',tr:'Community',v:'P',rm:'Main Deck',sp:[],x:'Drinks, music and a chance to meet the community. Badge required.'},
{id:'s201',d:2,s:510,e:570,t:'Keynote: Product roadmap live',tr:'Keynote',v:'N',rm:'Keynote Hall',sp:[['Theo Grant','CTO'],['Mei Lin','SVP Product']],x:'What ships next across sales, service, data and Slack, demoed live.'},
{id:'s202',d:2,s:600,e:650,t:'Grounding agents in your data',tr:'AI & Agents',v:'N',rm:'Room 2003',cap:80,left:3,sp:[['Priya Raman','Principal Architect, Brightwater Health']],x:'Retrieval, data graphs and permissions: giving agents the right context and nothing more.'},
{id:'s203',d:2,s:600,e:645,t:'Flow or Apex? Choosing the right tool',tr:'Admin',v:'S',rm:'Room 214',sp:[['Rosa Delgado','Community MVP'],['Ivan Petrov','Lead Engineer']],x:'A friendly debate with decision criteria you can take back to your team.'},
{id:'s204',d:2,s:660,e:705,t:'Flow Orchestration in practice',tr:'Admin',v:'P',rm:'Stage B',sp:[['Sam Becker','Admin, Kestrel Bank']],x:'Multi-step, multi-user processes in production: approvals, handoffs and what broke.'},
{id:'s205',d:2,s:660,e:705,t:'Search patterns for service teams',tr:'Data',v:'N',rm:'Room 2010',sp:[['Aiko Tanaka','Product Manager']],x:'Tuning relevance so agents and people find the right article the first time.'},
{id:'s206',d:2,s:690,e:735,t:'Your first agent in 45 minutes',tr:'AI & Agents',v:'S',rm:'Room 210',cap:80,left:12,wl:0,rep:'s103',sp:[['Jonas Weber','Developer Advocate']],x:'Repeat of Tuesday’s guided build: define a topic, add actions, test and ship to a sandbox.'},
{id:'s207',d:2,s:810,e:855,t:'Data Cloud roadmap',tr:'Data',v:'S',rm:'Room 210',cap:150,left:22,sp:[['Mei Lin','SVP Product']],x:'Where unification, zero-copy and real-time segments are heading over the next two releases.'},
{id:'s208',d:2,s:810,e:840,t:'Prompt Builder theater',tr:'AI & Agents',v:'S',rm:'Theater 1',rep:'s305',sp:[['Nora Ali','Solution Engineer']],x:'A 30-minute demo: templates, grounding and testing prompts before they reach customers.'},
{id:'s209',d:2,s:870,e:915,t:'Securing AI agents',tr:'AI & Agents',v:'N',rm:'Room 2006',cap:100,left:40,sp:[['Hana Sato','Director, Responsible AI']],x:'Threat models for agents: prompt injection, data leakage and permission design.'},
{id:'s210',d:2,s:870,e:900,t:'Customer story: Northwind Logistics',tr:'Leadership',v:'M',rm:'Ballroom B',sp:[['Grace Okonkwo','COO, Northwind Logistics']],x:'How a 4,000-person logistics firm put agents in front of its dispatch team.'},
{id:'s211',d:2,s:930,e:975,t:'Slack workflows that stick',tr:'Developer',v:'P',rm:'Stage A',sp:[['Diego Morales','Staff Engineer']],x:'Building Slack automations people keep using after launch week.'},
{id:'s214',d:2,s:945,e:990,t:'Ask an architect: drop-in',tr:'Community',v:'N',rm:'Expo Hall, Lounge 2',sp:[['Priya Raman','Principal Architect, Brightwater Health']],x:'No booking needed. Bring a whiteboard problem and talk it through with an architect.'},
{id:'s212',d:2,s:960,e:1005,t:'Admin career paths panel',tr:'Leadership',v:'S',rm:'Room 214',sp:[['Rosa Delgado','Community MVP'],['Sam Becker','Admin, Kestrel Bank']],x:'Three admins on certifications, specialising and moving into architecture.'},
{id:'s213',d:2,s:1140,e:1320,t:'Harbor Summit concert',tr:'Community',v:'P',rm:'Main Deck',sp:[],x:'The evening celebration on the waterfront. Badge and wristband required.'},
{id:'s301',d:3,s:540,e:585,t:'Agent developer workshop',tr:'Developer',v:'N',rm:'Room 2003',cap:40,left:0,wl:9,sp:[['Jonas Weber','Developer Advocate']],x:'Hands-on: custom actions, test harnesses and deployment pipelines. Bring a laptop.'},
{id:'s302',d:3,s:600,e:645,t:'Analytics people actually use',tr:'Data',v:'S',rm:'Room 210',sp:[['Aiko Tanaka','Product Manager']],x:'Designing dashboards around decisions, not data.'},
{id:'s303',d:3,s:660,e:720,t:'Closing keynote',tr:'Keynote',v:'N',rm:'Keynote Hall',sp:[['Lena Marsh','President, Products']],x:'Highlights, customer awards and what comes next.'},
{id:'s304',d:3,s:780,e:825,t:'Data governance for AI',tr:'Data',v:'M',rm:'Ballroom B',cap:90,left:15,sp:[['Marcus Hill','CIO, Kestrel Bank']],x:'Classification, retention and consent when your data feeds agents.'},
{id:'s305',d:3,s:780,e:810,t:'Prompt Builder theater',tr:'AI & Agents',v:'S',rm:'Theater 1',rep:'s208',sp:[['Nora Ali','Solution Engineer']],x:'Repeat of Wednesday’s demo: templates, grounding and testing prompts.'},
{id:'s306',d:3,s:840,e:885,t:'Migration stories',tr:'Admin',v:'P',rm:'Stage B',sp:[['Sam Becker','Admin, Kestrel Bank']],x:'Three teams on moving off legacy automation without breaking the business.'}
];
const SUMS={
s101:['Agents move from answering questions to taking actions, with people approving the steps that matter.','Three customers showed agents handling service triage end to end.','Trust layer: every agent action is logged and can be audited.'],
s105:['Start with low-risk, high-volume tasks and widen scope as review data builds trust.','Human review should be designed into the flow, not added after.','Audit trails need to show which data the AI used, not just what it said.'],
s201:['Agent builder gets testing and versioning in the next release.','Data Cloud adds real-time segments and more zero-copy sources.','Slack becomes the main place to work with agents day to day.'],
s202:['Ground agents on the smallest set of data that answers the task.','Permissions travel with the data: agents only see what the user could.','Use retrieval with citations so people can check answers.'],
s207:['Zero-copy federation expands to two more warehouses next release.','Real-time segments move from pilot to general availability.','Identity resolution rules become editable without code.'],
s208:['Templates keep prompts consistent across teams.','Ground prompts on record data, not free text.','Test prompts against saved examples before they reach customers.'],
s209:['Prompt injection is the top risk for customer-facing agents.','Give agents narrow permissions and separate read from write.','Red-team agents with real conversation logs before launch.']};
const DEMOS=[
{id:'dm1',t:'Build an agent in 10 minutes',tr:'AI & Agents',v:'N',rm:'Expo Hall, Demo Station 3',days:[1,2,3],s:540,e:1020,x:'A guided build at the demo bar. Bring a use case and walk away with a working agent in a sandbox.'},
{id:'dm2',t:'Real-time segments in Data Cloud',tr:'Data',v:'S',rm:'Campground, Pod 7',days:[1,2],s:600,e:1020,x:'See profiles unify and segments update live as data streams in.'},
{id:'dm3',t:'Flow + agents: approvals that run themselves',tr:'Admin',v:'S',rm:'Campground, Pod 2',days:[2,3],s:600,e:1020,x:'Automation experts show multi-step approvals with an agent in the loop.'},
{id:'dm4',t:'Slack as your agent workspace',tr:'Developer',v:'P',rm:'Main Deck, Slack Lounge',days:[1,2,3],s:600,e:1080,x:'Try agents inside Slack channels and huddles.'},
{id:'dm5',t:'Trust layer: see what your agent saw',tr:'AI & Agents',v:'N',rm:'Expo Hall, Demo Station 8',days:[2],s:660,e:960,x:'Audit trails, grounding citations and permission checks, explained at the screen.'}];
const SPON=[
{id:'sp1',n:'Northwind Data',tier:'Gold',tr:'Data',v:'N',booth:'Booth 214',x:'Data integration partner. Zero-copy connectors for major warehouses.'},
{id:'sp2',n:'Brightline Consulting',tier:'Gold',tr:'AI & Agents',v:'N',booth:'Booth 120',x:'Implementation partner. Ask for the agent readiness checklist.'},
{id:'sp3',n:'Kestrel Cloud',tier:'Silver',tr:'Developer',v:'S',booth:'Booth 31',x:'Integration platform for APIs and events.'},
{id:'sp4',n:'Tidewater Analytics',tier:'Silver',tr:'Data',v:'S',booth:'Booth 44',x:'Dashboards and forecasting built on your CRM data.'},
{id:'sp5',n:'Bayline Security',tier:'Silver',tr:'AI & Agents',v:'P',booth:'Pier 9, Stand 6',x:'Agent security testing and red-teaming.'},
{id:'sp6',n:'Pier Labs',tier:'Startup',tr:'Admin',v:'P',booth:'Pier 9, Startup Row 2',x:'Small team, big automation ideas for admins.'}];
const SPONSORS=[{id:'sp1',n:'Northwind Data',w:'Data integration partner',met:'Booth 214 · Wed, Dec 9',note:'You talked about zero-copy connectors.'},{id:'sp2',n:'Brightline Consulting',w:'Implementation partner',met:'Expo Hall · Tue, Dec 8',note:'They offered an agent readiness checklist.'}];
const EXPERTS=[{id:'ex1',n:'Data Cloud',w:'Product specialists',why:'You attended 2 data sessions'},{id:'ex2',n:'Agent builder',w:'Agent specialists',why:'From Grounding agents in your data'},{id:'ex3',n:'Flow',w:'Automation support',why:'You saved Flow Orchestration in practice'}];
const BY={};BASE.forEach(s=>BY[s.id]=s);

function fresh(){return{v:1,phase:'onsite',clock:640,tab:'today',day:2,track:'All',q:'',
plan:{s101:'planned',s105:'reserved',s201:'planned',s202:'reserved',s204:'planned',s207:'reserved',s208:'planned',s209:'reserved'},
saved:['s211','s302','s103'],blocks:[{id:'b1',title:'Lunch with Dana Okafor',note:'Customer meeting',day:2,start:735,end:795,venue:'M'}],
acks:{},ov:{},changes:[],online:true,queue:[],perm:'unasked',sync:638,wait:{},nst:{},fu:{}}}
let S,restored=false;
try{const r=localStorage.getItem(KEY);if(r){const p=JSON.parse(r);if(p&&p.v===1){S=p;restored=true}}}catch(e){}
if(!S)S=fresh();
S.nst=S.nst||{};S.fu=S.fu||{};S.fo=S.fo||{};S.afav=!!S.afav;
S.__fixov=!S.noov;S.ob=S.ob||{step:0,topics:[],role:'',level:'',goals:[],days:[1,2,3],done:false,picked:[]};
if(!S.gf){Object.keys(S.plan).forEach(k=>{if(!S.saved.includes(k))S.saved.push(k)});S.gf=1}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

const $=q=>document.querySelector(q);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
