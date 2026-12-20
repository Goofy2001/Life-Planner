import {findGoal,goalIds,validDate,PRIORITIES} from './goals.js';
export const FREQUENCIES={daily:'Dagelijks',weekdays:'Vaste weekdagen',weekly:'X keer per week',monthly:'X keer per maand',quarterly:'X keer per kwartaal',interval:'Elke X dagen',optional:'Vrijblijvend'};
export const HABIT_STATES={active:'Actief',paused:'Gepauzeerd',archived:'Gearchiveerd'};
export const ACTION_STATES={inbox:'Inbox',planned:'Gepland',waiting:'Wachtend',completed:'Afgerond',archived:'Gearchiveerd'};
export const CHECK_STATES={done:'Gedaan',skipped:'Overgeslagen',missed:'Gemist'};
export const emptyExecution=()=>({habits:[],actions:[]});
export const localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const epoch=d=>Date.parse(d+'T00:00:00Z')/86400000;
export const addDays=(d,n)=>new Date((epoch(d)+n)*86400000).toISOString().slice(0,10);
const weekday=d=>(new Date(d+'T00:00:00Z').getUTCDay()+6)%7+1;
const startWeek=d=>addDays(d,1-weekday(d));
const startMonth=d=>d.slice(0,7)+'-01';
const endMonth=d=>{const x=new Date(d+'T00:00:00Z');x.setUTCMonth(x.getUTCMonth()+1,0);return x.toISOString().slice(0,10);};
const date=d=>{if(!validDate(d))throw Error('Datum is verplicht.');return d;};
const str=(v,max)=>{if(typeof v!=='string'||v.length>max)throw Error(`Ongeldige tekst (max. ${max} tekens).`);return v;};
const title=v=>{const x=str(v,120).trim();if(!x)throw Error('Geef een naam op.');return x;};
const enumVal=(v,options)=>{if(!Object.hasOwn(options,v))throw Error('Ongeldige keuze.');return v;};
const stamp=v=>{if(typeof v!=='string'||v.length>40||!Number.isFinite(Date.parse(v)))throw Error('Ongeldige tijdstempel.');return v;};
const number=(v,min,max,integer=false)=>{if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max||(integer&&!Number.isInteger(v)))throw Error('Ongeldige hoeveelheid of frequentie.');return v;};
const idCheck=(id,prefix)=>{if(typeof id!=='string'||!new RegExp(`^${prefix}-[a-f0-9-]{36}$`).test(id))throw Error('Ongeldige ID.');return id;};
const idNew=prefix=>prefix+'-'+crypto.randomUUID();
function links(ids,mandala){if(!Array.isArray(ids)||ids.length>64||new Set(ids).size!==ids.length||ids.some(id=>!goalIds.includes(id)||!findGoal(mandala,id).goal.title.trim()))throw Error('Kies bestaande ingevulde doelen.');return ids;}
export function scheduleFields(s){if(!s)throw Error('Ongeldig schema.');const frequency=enumVal(s.frequency,FREQUENCIES);const days=frequency==='weekdays'?s.days:[];if(!Array.isArray(days)||days.some(d=>!Number.isInteger(d)||d<1||d>7)||new Set(days).size!==days.length||frequency==='weekdays'&&!days.length)throw Error('Kies minstens één geldige weekdag.');if(typeof s.quantitative!=='boolean')throw Error('Ongeldige meetwijze.');const metric=s.metric??'days',rest=s.rest??[];
 if(!['days','total','sessions'].includes(metric)||metric!=='days'&&(!s.quantitative||!Object.hasOwn(PERIODS,frequency)))throw Error('Kies voor sessies of een totaal een week, maand of kwartaal.');
 if(!Array.isArray(rest)||rest.length>6||rest.some(x=>!Number.isInteger(x)||x<1||x>7)||new Set(rest).size!==rest.length)throw Error('Kies maximaal zes rustdagen.');
 return {...(metric==='days'?{}:{metric}),...(rest.length&&Object.hasOwn(PERIODS,frequency)?{rest}:{}),frequency,days:[...days].sort(),count:metric==='sessions'?number(s.count,1,365,true):frequency==='weekly'?number(s.count,1,7,true):frequency==='monthly'?number(s.count,1,31,true):frequency==='quarterly'?number(s.count,1,92,true):frequency==='interval'?number(s.count,1,365,true):1,quantitative:s.quantitative,target:s.quantitative?number(s.target,0.001,1000000):1,unit:s.quantitative?str(s.unit,30).trim():'',state:enumVal(s.state,HABIT_STATES)};}
export const defaultSchedule=()=>({frequency:'daily',days:[],count:1,quantitative:false,target:1,unit:'',state:'active'});
export const PARTS={morning:'Ochtend',day:'Overdag',evening:'Avond',free:'Vrij moment'};
export const LEVELS={essential:'Essentieel',standard:'Standaard',bonus:'Bonus'};
export const nowPart=(hour=new Date().getHours())=>hour<12?'morning':hour<18?'day':'evening';
export function habitOptions(o={}){
 if(typeof o.favorite!=='boolean'&&o.favorite!==undefined)throw Error('Ongeldige favoriet.');
 return {routine:str(o.routine??'',60).trim(),part:enumVal(o.part??'free',PARTS),level:enumVal(o.level??'standard',LEVELS),minutes:number(o.minutes??0,0,1440,true),favorite:o.favorite??false};
}
const habitFields=(h,m)=>({...(h.options?{options:habitOptions(h.options)}:{}),title:title(h.title),notes:str(h.notes,1000),goalIds:links(h.goalIds,m)});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function scheduleAt(h,d){return h.schedules.findLast(s=>s.from<=d)??null;}
export function plannedAt(h,d){const s=scheduleAt(h,d);if(!s||s.state!=='active')return false;if(s.rest?.includes(weekday(d)))return false;if(s.frequency==='weekdays')return s.days.includes(weekday(d));if(s.frequency==='interval')return (epoch(d)-epoch(s.from))%s.count===0;return s.frequency!=='optional';}
function checkFields(c){const state=enumVal(c.state,CHECK_STATES);return {state,amount:number(c.amount,0,1000000),note:str(c.note,300)};}
export const sessions=c=>c?.sessions??(c?[c]:[]);
function aggregate(items){
 if(!Array.isArray(items)||!items.length||items.length>100)throw Error('Kies 1 tot 100 registraties per dag.');
 const entries=items.map(x=>({...checkFields(x),at:stamp(x.at)}));
 if(entries.some(x=>x.state==='done'?x.amount<=0:x.amount!==0))throw Error('Ongeldige sessie.');
 if(entries.length===1)return entries[0];
 const last=entries.at(-1),amount=entries.reduce((n,x)=>n+x.amount,0);
 return {...last,state:amount?'done':last.state,amount,sessions:entries};
}
function normalizedCheck(c){return aggregate(sessions(c));}
function validateHabit(h,m){const fields=habitFields(h,m);if(!Array.isArray(h.schedules)||!h.schedules.length||!h.logs||typeof h.logs!=='object'||Array.isArray(h.logs))throw Error('Ongeldige gewoontegeschiedenis.');const schedules=h.schedules.map(s=>({from:date(s.from),...scheduleFields(s)}));if(schedules.some((s,i)=>i&&s.from<=schedules[i-1].from))throw Error('Schema’s moeten chronologisch zijn.');const logs={};for(const [d,c] of Object.entries(h.logs)){date(d);const s=scheduleAt({schedules},d);if(!s||s.state!=='active')throw Error('Check-in buiten actieve periode.');const v=normalizedCheck(c);if(v.state!=='done'&&v.amount!==0||v.state==='done'&&(v.amount<=0||!s.quantitative&&v.amount!==1))throw Error('Ongeldige check-in hoeveelheid.');if(!s.quantitative&&v.sessions)throw Error('Gebruik hoeveelheden voor meerdere sessies.');logs[d]=v;}return {id:idCheck(h.id,'h'),...fields,createdAt:stamp(h.createdAt),schedules,logs};}
export function slotFields(slot){
 const start=slot.start===null?null:number(slot.start,0,1439,true);
 const minutes=number(slot.minutes,1,1440,true);
 if(start!==null&&start+minutes>1440)throw Error('Het tijdsblok loopt voorbij middernacht.');
 if(typeof slot.star!=='boolean')throw Error('Ongeldige dagprioriteit.');
 const actual=slot.actual==null?null:number(slot.actual,0,1440,true);
 return {start,minutes,star:slot.star,actual};
}
function taskFields(a,m){if(!Array.isArray(a.subtasks)||a.subtasks.length>50)throw Error('Maximaal 50 subtaken.');const seen=new Set();const subtasks=a.subtasks.map(t=>{const id=idCheck(t.id,'s');if(seen.has(id)||typeof t.done!=='boolean')throw Error('Ongeldige subtaak.');seen.add(id);return {id,title:title(t.title),done:t.done};});return {...(a.slot&&a.plannedDate?{slot:slotFields(a.slot)}:{}),title:title(a.title),notes:str(a.notes,2000),goalIds:links(a.goalIds,m),status:enumVal(a.status,ACTION_STATES),priority:enumVal(a.priority,PRIORITIES),plannedDate:validDate(a.plannedDate),deadline:validDate(a.deadline),subtasks};}
function validateAction(a,m){const fields=taskFields(a,m);if(a.completedAt!==null)stamp(a.completedAt);const archivedFrom=a.archivedFrom;if(fields.status==='archived'){if(!Object.hasOwn(ACTION_STATES,archivedFrom)||archivedFrom==='archived')throw Error('Ongeldige archiefstatus.');}else if(archivedFrom!==null)throw Error('Ongeldige archiefstatus.');if((fields.status==='completed'||fields.status==='archived'&&archivedFrom==='completed')!==!!a.completedAt)throw Error('Ongeldige afrondingsdatum.');return {id:idCheck(a.id,'a'),...fields,createdAt:stamp(a.createdAt),updatedAt:stamp(a.updatedAt),completedAt:a.completedAt,archivedFrom};}
export function validateExecution(e,m){if(!e||!Array.isArray(e.habits)||!Array.isArray(e.actions))throw Error('Ongeldige gewoontes of acties.');const habits=e.habits.map(h=>validateHabit(h,m)),actions=e.actions.map(a=>validateAction(a,m));for(const arr of [habits,actions])if(new Set(arr.map(x=>x.id)).size!==arr.length)throw Error('Dubbele ID.');return {habits,actions,...(e.available!=null?{available:number(e.available,0,1440,true)}:{})};}
function replace(p,key,item,at){const arr=p.execution[key];return {...p,execution:{...p.execution,[key]:arr.some(x=>x.id===item.id)?arr.map(x=>x.id===item.id?item:x):[...arr,item]},updatedAt:at};}
export function editHabit(p,id,values,at=new Date().toISOString(),today=localDate()){
 const fields=habitFields(values,p.mandala),old=id?p.execution.habits.find(h=>h.id===id):null;if(id&&!old)throw Error('Onbekende gewoonte.');const next=scheduleFields(values.schedule),from=date(values.from);date(today);if(!old)return replace(p,'habits',{id:idNew('h'),...fields,createdAt:stamp(at),schedules:[{from,...next}],logs:{}},at);
 const last=old.schedules.at(-1),changed=!same(scheduleFields(last),next)||from!==last.from;let schedules=old.schedules;if(changed){if(from<today||from<last.from||Object.keys(old.logs).some(d=>d>=from))throw Error('Kies een ingangsdatum vanaf vandaag, na bestaande check-ins en niet vóór het laatste schema.');schedules=from===last.from?[...schedules.slice(0,-1),{from,...next}]:[...schedules,{from,...next}];}
 return replace(p,'habits',{...old,...fields,schedules},stamp(at));
}
export function logHabit(p,id,d,values,at=new Date().toISOString(),today=localDate(),index=null){
 date(d);if(d>today)throw Error('Een toekomstige datum kan niet worden afgevinkt.');const h=p.execution.habits.find(x=>x.id===id);if(!h)throw Error('Onbekende gewoonte.');const s=scheduleAt(h,d);if(!s||s.state!=='active')throw Error('Deze gewoonte is niet actief op die datum.');const logs={...h.logs};const items=[...sessions(logs[d])];
 if(index===null&&items.length>1)throw Error('Kies een sessie.');
 const i=index??0;
 if(!Number.isInteger(i)||i<0||i>items.length||(!s.quantitative&&i>0))throw Error('Ongeldige sessie.');
 if(values===null)items.splice(i,1);
 else{
  const v=checkFields(values);
  if(v.state==='done'&&v.amount<=0)throw Error('Voer een positieve hoeveelheid in.');
  items[i]={...v,amount:v.state==='done'?(s.quantitative?v.amount:1):0,at:stamp(at)};
 }
 if(items.length)logs[d]=aggregate(items);else delete logs[d];
 return replace(p,'habits',{...h,logs},stamp(at));
}
export function habitDay(h,d,today=localDate()){
 const s=scheduleAt(h,d),entry=h.logs[d];if(entry){const status=entry.state==='done'&&s.quantitative&&s.metric!=='total'&&(s.metric==='sessions'?!sessions(entry).some(x=>x.amount>=s.target):entry.amount<s.target)?'partial':entry.state;return {status,entry,schedule:s};}if(!s||s.state!=='active')return {status:'not-planned',schedule:s};if(s.frequency==='optional')return {status:'optional',schedule:s};if(s.rest?.includes(weekday(d)))return {status:'not-planned',schedule:s};if(Object.hasOwn(PERIODS,s.frequency))return {status:'quota',schedule:s};if(!plannedAt(h,d))return {status:'not-planned',schedule:s};return {status:d<today?'missed':d>today?'future':'pending',schedule:s};
}
export const PERIODS={weekly:'week',monthly:'maand',quarterly:'kwartaal'};
export const habitModeFor=frequency=>({weekly:'week',monthly:'month',quarterly:'quarter'})[frequency]??'day';
export function periodBounds(frequency,d){
 if(frequency==='weekly'){
  const start=startWeek(d);
  return {start,end:addDays(start,6)};
 }
 if(frequency==='monthly')return {start:startMonth(d),end:endMonth(d)};
 if(frequency!=='quarterly')throw Error('Onbekende periode.');
 const month=Number(d.slice(5,7)),first=month-(month-1)%3;
 const boundary=m=>d.slice(0,5)+String(m).padStart(2,'0')+'-01';
 return {start:boundary(first),end:endMonth(boundary(first+2))};
}

// Plan the whole selection before saving. Never overwrite a future schedule or a check-in.
export function planHabitState(p,ids,state,today=localDate(),at=new Date().toISOString()){
 enumVal(state,HABIT_STATES);
 const selected=new Set(ids);
 if(!selected.size)throw Error('Selecteer minstens één gewoonte.');
 let changed=0,tomorrow=0;
 const habits=p.execution.habits.map(h=>{
  if(!selected.delete(h.id))return h;
  const last=h.schedules.at(-1);
  if(last.from>today)throw Error('Pas het toekomstige schema van ‘'+h.title+'’ afzonderlijk aan.');
  if(last.state===state)return h;
  const from=h.logs[today]?addDays(today,1):today;
  if(from!==today)tomorrow++;
  changed++;
  const schedules=last.from===from?h.schedules.slice(0,-1):h.schedules;
  return {...h,schedules:[...schedules,{...last,from,state}]};
 });
 if(selected.size)throw Error('Onbekende gewoonte.');
 if(!changed)throw Error('Alle geselecteerde gewoontes hebben deze status al.');
 return {changed,tomorrow,profile:{...p,execution:{...p.execution,habits},updatedAt:stamp(at)}};
}
export function periodProgress(h,d,today=localDate()){
 const s=scheduleAt(h,d);if(!s||s.state!=='active'||!Object.hasOwn(PERIODS,s.frequency))return null;const {start,end}=periodBounds(s.frequency,d);const next=h.schedules.find(x=>x.from>s.from);const from=start<s.from?s.from:start,to=next&&next.from<=end?addDays(next.from,-1):end;const target=s.metric==='total'?s.target:s.metric==='sessions'?s.count:Math.min(s.count,epoch(to)-epoch(from)+1);
 let done=0;
 for(let day=from;day<=to&&day<=today;day=addDays(day,1)){
  const c=h.logs[day];
  if(c?.state!=='done')continue;
  done+=s.metric==='total'?c.amount:s.metric==='sessions'?sessions(c).filter(x=>x.amount>=s.target).length:Number(c.amount>=s.target);
 }
 done=Number(done.toFixed(6));
 return {from,to,done,target,status:done>=target?'done':to<today?'missed':'pending'};
}
export function editAction(p,id,values,at=new Date().toISOString()){
 const old=id?p.execution.actions.find(x=>x.id===id):null;
 let slot=Object.hasOwn(values,'slot')?values.slot:old?.slot;
 if(slot&&old&&old.plannedDate!==values.plannedDate&&slot===old.slot)slot={...slot,star:false};
 if(slot&&old?.status==='completed'&&!['completed','archived'].includes(values.status))slot={...slot,actual:null};
 const fields=taskFields({...values,slot},p.mandala);if(id&&!old)throw Error('Onbekende actie.');if(old&&same(taskFields(old,p.mandala),fields))return p;return replace(p,'actions',{id:old?.id??idNew('a'),...fields,createdAt:old?.createdAt??stamp(at),updatedAt:stamp(at),completedAt:fields.status==='completed'||fields.status==='archived'&&(old?.status==='completed'||old?.archivedFrom==='completed')?(old?.completedAt??at):null,archivedFrom:fields.status==='archived'?(old?.status==='archived'?old.archivedFrom:old?.status??'inbox'):null},at);
}
export function actionGroup(a,today=localDate()){
 if(['completed','waiting','archived'].includes(a.status))return a.status;if(a.plannedDate&&a.plannedDate<=today||a.deadline&&a.deadline<=today)return 'today';const end=addDays(startWeek(today),6);if(a.plannedDate&&a.plannedDate<=end||a.deadline&&a.deadline<=end)return 'week';return a.plannedDate||a.deadline?'later':'inbox';
}
export const overdue=(a,today=localDate())=>!['completed','archived'].includes(a.status)&&!!a.deadline&&a.deadline<today;
export function filterActions(p,f={},today=localDate()){
 const q=(f.q||'').trim().toLowerCase();return p.execution.actions.filter(a=>(f.group==='all'||(f.group?actionGroup(a,today)===f.group:!['archived','completed'].includes(a.status)))&&(!f.goalId||a.goalIds.includes(f.goalId))&&(!f.priority||a.priority===f.priority)&&(!q||[a.title,a.notes,...a.subtasks.map(t=>t.title)].some(s=>s.toLowerCase().includes(q)))).sort((a,b)=>Number(overdue(b,today))-Number(overdue(a,today))||({high:0,medium:1,low:2,none:3}[a.priority]-{high:0,medium:1,low:2,none:3}[b.priority])||(a.deadline||'9999').localeCompare(b.deadline||'9999'));
}
export function habitRelevant(h,d){const s=scheduleAt(h,d);return !!s&&s.state==='active'&&(plannedAt(h,d)||s.frequency==='optional'||!!h.logs[d]);}
export function subtasksFromText(raw,old=[]){const lines=String(raw).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(lines.length>50)throw Error('Maximaal 50 subtaken.');const pool=[...old];return lines.map(t=>{const i=pool.findIndex(x=>x.title===t);return i>=0?pool.splice(i,1)[0]:{id:idNew('s'),title:title(t),done:false};});}
