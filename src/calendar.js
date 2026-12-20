import {addDays,localDate,editAction,slotFields,plannedAt,scheduleAt,PERIODS} from './execution.js';
import {allGoals,validDate} from './goals.js';
import {dateBE} from './model.js';
import {weekDays} from './execution-view.js';

const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(a,t,c='cal-link',attrs='')=>`<button type="button" class="${c}" data-action="${a}" ${attrs}>${esc(t)}</button>`;
const z=n=>String(n).padStart(2,'0');
export const clock=m=>m==null?'':z(Math.floor(m/60))+':'+z(m%60);
const duration=n=>n>=60?Math.floor(n/60)+' u'+(n%60?' '+n%60+' min':''):n+' min';
const names=['ma','di','wo','do','vr','za','zo'];
const months=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december'];
const ranges={week:'Week',month:'Maand',quarter:'Kwartaal',year:'Jaar'};
const open=a=>!['completed','archived','waiting'].includes(a.status);
const slotOf=a=>a.slot??{start:null,minutes:30,star:false,actual:null};
const order=(a,b)=>(a.slot?.start??1500)-(b.slot?.start??1500)||Number(!!b.slot?.star)-Number(!!a.slot?.star);
const onDay=(p,d)=>p.execution.actions.filter(a=>a.plannedDate===d&&a.status!=='archived'&&a.status!=='waiting').sort(order);
const byId=(p,id)=>p.execution.actions.find(x=>x.id===id);
const checked=(p,id)=>{
 const a=byId(p,id);
 if(!a||!open(a))throw Error('Kies een open actie.');
 return a;
};
export function place(p,id,day,slot,today=localDate(),cascade=false){
 const a=checked(p,id);
 if(day&&validDate(day)<today)throw Error('Kies vandaag of later.');
 const next=day?slotFields(slot):null;
 let q=editAction(p,id,{...a,plannedDate:day,status:day?'planned':'inbox',slot:next});
 if(!day)return q;
 let cursor=next.start===null?null:next.start+next.minutes;
 for(const other of onDay(p,day)){
  if(other.id===id||!other.slot)continue;
  const s={...other.slot};
  if(next.star)s.star=false;
  if(cascade&&cursor!==null&&s.start!==null&&s.start+s.minutes>next.start&&s.start<cursor){
   if(!open(other))throw Error('Hier staat een afgeronde actie. Kies een ander tijdstip.');
   s.start=cursor;
   cursor+=s.minutes;
  }
  if(s.start!==other.slot.start||s.star!==other.slot.star)q=editAction(q,other.id,{...other,slot:s});
 }
 return q;
}
export function swap(p,first,second,today=localDate()){
 if(first===second)return p;
 const a=checked(p,first),b=checked(p,second);
 const moved=(x,y)=>({...slotOf(x),start:slotOf(y).start,star:slotOf(y).star});
 const q=place(p,a.id,b.plannedDate,moved(a,b),today);
 return place(q,b.id,a.plannedDate,moved(b,a),today);
}
export function finish(p,id,now=new Date()){
 const a=checked(p,id),s=a.slot;
 const elapsed=s?.start!=null&&a.plannedDate===localDate(now)?now.getHours()*60+now.getMinutes()-s.start:null;
 return editAction(p,id,{...a,status:'completed',...(s?{slot:{...s,actual:elapsed>=0&&elapsed!==null?elapsed:s.actual}}:{})},now.toISOString());
}
function nextQuarter(now){
 return Math.ceil((now.getHours()*60+now.getMinutes()+now.getSeconds()/60)/15)*15;
}
// Suggest a free half hour from 09:00 or the next quarter hour today.
export function suggestStart(p,day,now=new Date()){
 let cursor=day===localDate(now)?nextQuarter(now):0;
 cursor=Math.max(cursor,540);
 for(const a of onDay(p,day)){
  if(a.slot?.start==null)continue;
  if(cursor+30<=a.slot.start)break;
  cursor=Math.max(cursor,a.slot.start+a.slot.minutes);
 }
 return cursor+30<=1440?cursor:null;
}
export function loadDay(p,day){
 const tasks=onDay(p,day),timed=tasks.filter(x=>x.slot?.start!=null);
 let end=0,overlap=false;
 for(const a of timed){
  if(a.slot.start<end)overlap=true;
  end=Math.max(end,a.slot.start+a.slot.minutes);
 }
 const habits=p.execution.habits.filter(h=>plannedAt(h,day)&&!PERIODS[scheduleAt(h,day)?.frequency]);
 const total=tasks.reduce((n,a)=>n+(a.slot?.minutes??0),0)+habits.reduce((n,h)=>n+(h.options?.minutes??0),0);
 const limit=p.execution.available;
 return {tasks,timed,habits,total,overlap,over:limit!=null?Math.max(0,total-limit):0};
}
function warning({over,overlap}){
 const text=[over?duration(over)+' boven budget':'',overlap?'Tijdsblokken overlappen':''].filter(Boolean).join(' · ');
 return text?`<span class="cal-alert">${text}</span>`:'';
}
export function grip(a){
 return open(a)?`<button type="button" class="cal-grip" data-carry="${a.id}" data-action="cal-edit-${a.id}" aria-label="Plan ${esc(a.title)}" title="Versleep of kies een tijdstip">⠿</button>`:'';
}
function block(a,day,today,full=false,live=false){
 const s=slotOf(a),done=a.status==='completed';
 const end=s.start===null?'':clock(s.start+s.minutes);
 const detail=[s.start!==null?clock(s.start)+(full?' – '+end:''):'',a.slot&&s.start===null?duration(s.minutes):'',s.actual!==null?'Werkelijk '+duration(s.actual):'',a.deadline&&a.deadline<=day?'Deadline '+dateBE(a.deadline):''].filter(Boolean).join(' · ');
 return `<div class="cal-block ${done?'was-done':''} ${s.star?'is-star':''}" ${!done&&a.plannedDate>=today?'data-swap="'+a.id+'"':''}>
 ${full&&s.star&&!done?`<div class="priority-label">★ Dagprioriteit${day===today?btn('rt-priority-'+a.id,'Start focus','priority-start'):''}</div>`:''}
 ${grip(a)}
 <button type="button" class="block-copy" data-action="cal-edit-${a.id}">${detail?`<small>${live?'<b class="live-label">Nu</b> ':''}${esc(detail)}</small>`:''}<strong>${s.star&&(!full||done)?'★ ':''}${esc(a.title)}</strong></button>
 ${full&&day===today?btn('exec-complete-'+a.id,done?'✓':'','task-box'+(done?' marked':''),`aria-label="${done?'Heropen':'Voltooi'} ${esc(a.title)}"`):''}</div>`;
}
const plus=(day,label='+ Tijdblok')=>btn('cal-new-'+day,label,'cal-link',`aria-label="${label} · ${dateBE(day)}"`);
export function timeline(p,day,today,clockNow=new Date(),first=false){
 const load=loadDay(p,day);
 const dates=events(p).filter(x=>x.date===day&&!x.action.startsWith('exec-'));
 if(first&&!dates.length){
  return `<section class="time-section"><div class="first-day">
   <h2>Wat wil je vandaag doen?</h2>
   <p>Kies één actie. Geef die een tijdstip of laat de starttijd open.</p>
   ${plus(day,'Plan je eerste actie')}
  </div></section>`;
 }
 const current=day>=today;
 const earliest=day===today?nextQuarter(clockNow):0;
 const minute=clockNow.getHours()*60+clockNow.getMinutes();
 let previous=0;
 const rows=load.timed.map(a=>{
  const s=a.slot,after=Math.max(previous,earliest),gap=s.start-after;
  const live=day===today&&minute>=s.start&&minute<s.start+s.minutes&&open(a);
  const showGap=current&&previous>0&&gap>=15;
  previous=Math.max(previous,s.start+s.minutes);
  return `${showGap?btn('cal-new-'+day+'-'+after,'+ '+duration(gap)+' vrij','cal-gap',`data-drop="${day}" data-minute="${after}"`):''}
  <div class="time-row ${live?'in-progress':''}">${block(a,day,today,true,live)}</div>`;
 }).join('');
 const start=previous?Math.max(previous,earliest):suggestStart(p,day,clockNow);
 return `<section class="time-section" data-timeline="${day}">
 <div class="section-line"><h2>Tijdlijn</h2>${current?plus(day):''}</div>
 <div class="time-load">${load.total?duration(load.total)+' gepland':''} ${warning(load)} ${day===today?btn('rt-budget',p.execution.available!=null?'Budget '+duration(p.execution.available):'Dagbudget'):''}</div>
 ${eventList(dates)}
 ${rows}
 ${current&&start!=null&&start<=1425?`<div class="drop-time" data-drop="${day}" data-minute="${start}">${btn('cal-new-'+day+'-'+start,rows?'＋ Volgend blok · '+clock(start):'＋ Kies een tijdstip of sleep hier een actie')}</div>`:!rows?'<small>Geen tijdsblokken.</small>':''}
 </section>`;
}

export function period(anchor,mode,delta=0){
 const d=new Date(anchor+'T00:00:00Z'),y=d.getUTCFullYear(),m=d.getUTCMonth();
 if(mode==='week'){
  const days=weekDays(addDays(anchor,7*delta));
  return {start:days[0],end:days[6],label:dateBE(days[0]).slice(0,5)+' – '+dateBE(days[6])};
 }
 const size=mode==='year'?12:mode==='quarter'?3:1;
 d.setUTCFullYear(y,Math.floor(m/size)*size+size*delta,1);
 const start=d.toISOString().slice(0,10),month=d.getUTCMonth(),year=d.getUTCFullYear();
 d.setUTCMonth(month+size,0);
 return {start,end:d.toISOString().slice(0,10),label:size===12?String(year):size===3?'Kwartaal '+(month/3+1)+' · '+year:months[month]+' '+year};
}
function events(p){
 return [
  ...p.achievements.milestones.filter(x=>x.status!=='archived').map(x=>({date:x.targetDate||x.completedDate,title:x.title,done:x.status==='reached',action:'ach-open-milestones-'+x.id})),
  ...allGoals(p).filter(x=>x.title&&x.status!=='archived').map(x=>({date:x.targetDate,title:x.title,done:x.status==='completed',action:'goal-open-'+x.id})),
  ...p.execution.actions.filter(a=>open(a)&&a.deadline&&a.deadline!==a.plannedDate).map(a=>({date:a.deadline,title:'Deadline · '+a.title,action:'exec-goto-action-'+a.id}))
 ].filter(x=>x.date).sort((a,b)=>a.date.localeCompare(b.date));
}
const eventList=items=>items.map(e=>btn(e.action,(e.done?'✓ ':'◇ ')+e.title,'cal-event')).join('');
function week(p,start,today,dates){
 const days=weekDays(start),loads=days.map(d=>loadDay(p,d));
 const backlog=p.execution.actions.filter(a=>open(a)&&(!a.plannedDate||a.plannedDate<today&&a.plannedDate<start));
 const done=loads.flatMap(l=>l.tasks).filter(a=>!open(a)).length;
 const count=loads.reduce((n,l)=>n+l.tasks.length,0);
 const measured=loads.flatMap(l=>l.tasks).filter(a=>a.status==='completed'&&a.slot?.actual!=null);
 const actual=measured.reduce((n,a)=>n+a.slot.actual,0);
 const expected=measured.reduce((n,a)=>n+a.slot.minutes,0);
 const journal=p.reflections.entries.find(x=>x.type==='weekly'&&x.date===start&&!x.archived);
 return `<div class="week-note"><span>${done} van ${count} acties afgerond · ${duration(loads.reduce((n,l)=>n+l.total,0))} gepland</span>
 ${measured.length?`<span>${measured.length} met duur · ${duration(actual)} van ${duration(expected)} voorzien</span>`:''}
 ${start<=today?btn(journal?'reflect-open-'+journal.id:'cal-review-'+start,journal?'Weekreflectie bekijken':'Week evalueren'):''}</div>
 <div class="week-board">${days.map((day,i)=>{
 const l=loads[i];
 return `<section class="week-column ${day===today?'today':''}" ${day>=today?'data-drop="'+day+'"':''}>
 ${btn('cal-day-'+day,names[i]+' '+Number(day.slice(8)),'date-btn')}
 <small>${[l.total?duration(l.total):'',l.habits.length?l.habits.length+(l.habits.length===1?' gewoonte':' gewoontes'):''].filter(Boolean).join(' · ')}</small>
 ${warning(l)}${eventList(dates.filter(e=>e.date===day))}
 ${l.tasks.map(a=>block(a,day,today)).join('')}
 ${day>=today?plus(day,'＋'):''}</section>`;
 }).join('')}</div>
 <section class="cal-inbox" data-drop="inbox"><div class="section-line"><h2>Nog in te plannen (${backlog.length})</h2>${btn('nav-actions','Alle acties →')}</div>
 <div class="inbox-grid">${backlog.map(a=>block(a,a.plannedDate,today)).join('')||'<small>Sleep een actie hierheen om de datum te wissen.</small>'}</div></section>`;
}
function month(p,start,end,today,dates){
 const first=weekDays(start)[0],last=weekDays(end)[6],cells=[];
 const tasks=p.execution.actions.filter(a=>a.plannedDate&&a.status!=='archived'&&a.status!=='waiting');
 for(let d=first;d<=last;d=addDays(d,1)){
  const items=tasks.filter(a=>a.plannedDate===d).sort(order),marks=dates.filter(e=>e.date===d);
  const lines=[...marks.map(x=>'◇ '+x.title),...items.map(a=>(a.status==='completed'?'✓ ':a.slot?.star?'★ ':'')+a.title)];
  cells.push(`<button type="button" class="date-tile ${d===today?'today':''} ${d<start||d>end?'outside':''}" data-action="cal-day-${d}" aria-label="${dateBE(d)} · ${lines.length} items">
  <b>${Number(d.slice(8))}</b>${lines.length?`<em>${lines.length}</em>`:''}${lines.slice(0,3).map(t=>`<span>${esc(t)}</span>`).join('')}${lines.length>3?`<span>+${lines.length-3}</span>`:''}</button>`);
 }
 return `<div class="month-grid">${names.map(n=>`<small>${n}</small>`).join('')}${cells.join('')}</div>`;
}
function horizon(p,start,end,today,dates){
 const actions=p.execution.actions.filter(a=>a.plannedDate>=start&&a.plannedDate<=end&&a.status!=='archived'&&a.status!=='waiting');
 const goals=allGoals(p).filter(g=>g.title&&g.status!=='archived'&&((g.targetDate>=start&&g.targetDate<=end)||actions.some(a=>a.goalIds.includes(g.id))));
 const cards=[];
 for(let d=start;d<=end;d=period(d,'month',1).start){
  const m=d.slice(0,7),items=actions.filter(a=>a.plannedDate.startsWith(m)),done=items.filter(a=>a.status==='completed').length;
  cards.push(`<div class="month-card ${today.startsWith(m)?'today':''}">${btn('cal-month-'+d,months[Number(m.slice(5))-1],'date-btn')}<small>${items.length?done+' / '+items.length+' acties':'Geen acties'}</small>
   ${items.length?`<progress max="${items.length}" value="${done}"></progress>`:''}${eventList(dates.filter(x=>x.date.startsWith(m)))}</div>`);
 }
 return `<div class="month-cards">${cards.join('')}</div><div class="section-line"><h2>Doelen in deze periode</h2>${btn('nav-goals','Doelen beheren →')}</div>
 ${goals.map(g=>{
 const linked=actions.filter(a=>a.goalIds.includes(g.id)),done=linked.filter(a=>a.status==='completed').length;
 return `<div class="cal-goal">${btn('goal-open-'+g.id,(g.priority==='high'?'★ ':'')+g.title)}${linked.length?`<progress max="${linked.length}" value="${done}"></progress><small>${done}/${linked.length} acties</small>`:btn('plan-goal-'+g.id,'+ Actie')}</div>`;
 }).join('')||'<p class="day-empty">Koppel een actie aan een doel of geef het doel een streefdatum.</p>'}`;
}
export function calendar(p,ui,today=localDate()){
 const mode=ui.span||'week',day=ui.anchor||today;
 const {start,end,label}=period(day,mode);
 const dates=events(p).filter(e=>e.date>=start&&e.date<=end);
 return `<div class="calendar"><div class="day-heading"><h1>Planning</h1>${plus(day<today?today:day,'+ Actie')}</div>
 <div class="cal-ranges">${btn('cal-day-'+day,'Dag','range-tab')}${Object.entries(ranges).map(([v,t])=>btn('cal-range-'+v,t,'range-tab','aria-pressed="'+(mode===v)+'"')).join('')}</div>
 <div class="cal-toolbar">${btn('cal-prev','‹','secondary','aria-label="Vorige periode"')}<strong>${label}</strong>${btn('cal-next','›','secondary','aria-label="Volgende periode"')}${btn('cal-now','Vandaag')}</div>
 ${mode==='week'?week(p,start,today,dates):mode==='month'?month(p,start,end,today,dates):horizon(p,start,end,today,dates)}
 ${mode==='month'&&dates.length?`<h2>Streefdatums en deadlines</h2>${dates.map(x=>btn(x.action,dateBE(x.date)+' · '+x.title,'cal-event')).join('')}`:''}</div>`;
}

export function editBlock(p,id,day,start,onSave,onDetails,today=localDate()){
 const a=id?byId(p,id):null;
 if(id&&!a)return;
 // A gap can expire while the planner is open. Recheck before proposing a time.
 const now=new Date();
 if(!a&&(start===undefined||(day===today&&start<now.getHours()*60+now.getMinutes())))start=suggestStart(p,day,now);
 const nextStart=!a&&start!=null&&onDay(p,day).find(x=>x.slot?.start>start)?.slot.start;
 const s=a?slotOf(a):{minutes:Math.min(30,(nextStart||1440)-start)},done=a?.status==='completed';
 const date=a?.plannedDate||day;
 const dialog=document.createElement('dialog');
 dialog.className='rt-editor plan-dialog time-editor';
 dialog.setAttribute('aria-labelledby','block-title');
 const backlog=p.execution.actions.filter(x=>open(x)&&!x.plannedDate);
 dialog.innerHTML=`<form>
 <div class="section-line"><h2 id="block-title">${done?'Afgeronde actie':a?'Actie plannen':'Nieuwe actie'}</h2><button type="button" class="quiet close-cal" aria-label="Sluiten">×</button></div>
 ${!a&&backlog.length?`<label>Uit de inbox<select name="existing"><option value="">Nieuwe actie</option>${backlog.map(x=>`<option value="${x.id}">${esc(x.title)}</option>`).join('')}</select></label>`:''}
 <label>Actie<input name="title" value="${esc(a?.title)}" maxlength="120" required ${!a?'autofocus':''}></label>
 <label>Datum<input name="day" type="date" min="${today}" value="${date<today&&!done?today:date}" required ${done?'disabled':''}></label>
 ${!done?'<button type="button" class="cal-link no-time" aria-pressed="false">Zonder tijdstip</button>':''}
 <div class="time-pair"><label>Start<input name="start" type="time" value="${clock(a?s.start:start)}" ${done?'disabled':''}></label>
 <label>Duur in minuten<input name="minutes" type="number" min="1" max="1440" required value="${s.minutes}" ${done?'disabled':''}></label></div>
 ${done?`<label>Werkelijke duur in minuten<input name="actual" type="number" min="0" max="1440" value="${s.actual??''}"></label>`:`<label class="check-label"><input name="star" type="checkbox" ${s.star?'checked':''}>Belangrijkste actie van de dag</label>
 <label class="check-label"><input name="cascade" type="checkbox">Schuif overlappende blokken door</label>`}
 ${a?.deadline?`<small>Deadline blijft ${dateBE(a.deadline)}</small>`:''}
 <div role="alert" class="cal-alert"></div>
 <div class="actions"><button class="primary">Opslaan</button>${a?'<button class="quiet details-cal" type="button">Alle details</button>':''}${a&&!done?'<button class="quiet inbox-cal" type="button">Naar inbox</button>':''}</div></form>`;
 document.querySelector('#app').append(dialog);
 const form=dialog.querySelector('form'),f=form.elements;
 dialog.onclose=()=>dialog.remove();
 dialog.querySelector('.close-cal').onclick=()=>dialog.close();
 if(!done){
  const toggle=dialog.querySelector('.no-time');
  let lastStart=f.start.value;
  const syncTime=()=>{
   const untimed=!f.start.value;
   toggle.setAttribute('aria-pressed',String(untimed));
   toggle.textContent=untimed?'✓ Zonder tijdstip':'Zonder tijdstip';
   f.cascade.disabled=untimed;
   if(untimed)f.cascade.checked=false;
  };
  toggle.onclick=()=>{
   if(f.start.value){lastStart=f.start.value;f.start.value='';}
   else{
    f.start.value=lastStart||clock(suggestStart(p,f.day.value));
    if(!f.start.value)f.start.focus();
   }
   syncTime();
  };
  f.start.oninput=syncTime;
  syncTime();
 }
 if(a)dialog.querySelector('.details-cal').onclick=()=>{dialog.close();onDetails(id);};
 if(a&&!done)dialog.querySelector('.inbox-cal').onclick=()=>{dialog.close();onSave(place(p,id,'',null,today));};
 if(f.existing)f.existing.onchange=()=>{f.title.value=byId(p,f.existing.value)?.title??'';};
 form.onsubmit=e=>{
  e.preventDefault();e.stopPropagation();
  try{
   const task=a??byId(p,f.existing?.value);
   const fields=task??{status:'inbox',priority:'none',plannedDate:'',deadline:'',goalIds:[],subtasks:[],notes:''};
   const title=f.namedItem('title').value;
   let q=editAction(p,task?.id??null,{...fields,title});
   const key=task?.id??q.execution.actions.at(-1).id;
   if(done)q=editAction(q,key,{...a,title,slot:{...s,actual:f.actual.value===''?null:Number(f.actual.value)}});
   else{
    const [hour,min]=f.start.value.split(':').map(Number);
    q=place(q,key,f.day.value,{start:f.start.value?hour*60+min:null,minutes:Number(f.minutes.value),star:f.star.checked,actual:null},today,f.cascade.checked);
   }
   dialog.close();onSave(q);
  }catch(error){dialog.querySelector('[role=alert]').textContent=error.message;}
 };
 dialog.showModal();
}

// Pointer capture allows touch and mouse to share the same drop targets.
export function bindMoves(root,move){
 let drag=null;
 const clear=()=>{
  root.querySelector('.drop-here')?.classList.remove('drop-here');
  drag?.ghost?.remove();drag=null;
 };
 root.addEventListener('pointerdown',e=>{
  const handle=e.target.closest('[data-carry]');
  if(!handle||e.button!==0||!e.isPrimary||root.hasAttribute('aria-busy'))return;
  drag={id:handle.dataset.carry,x:e.clientX,y:e.clientY,handle,pointer:e.pointerId};
  handle.setPointerCapture(e.pointerId);
 });
 root.addEventListener('pointermove',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
  if(!drag.ghost){
   drag.ghost=document.createElement('div');drag.ghost.className='cal-ghost';
   drag.ghost.textContent=drag.handle.getAttribute('aria-label').slice(5);
   root.append(drag.ghost);
  }
  drag.ghost.style.transform=`translate(${e.clientX+10}px,${e.clientY+6}px)`;
  const under=document.elementFromPoint(e.clientX,e.clientY);
  root.querySelector('.drop-here')?.classList.remove('drop-here');
  const target=under?.closest('[data-swap],[data-drop]');
  if(target&&target.dataset.swap!==drag.id){
   const sourceDay=drag.handle.closest('.week-column');
   if(!target.dataset.swap||!sourceDay||sourceDay.dataset.drop)target.classList.add('drop-here');
  }
  if(e.clientY<90||e.clientY>innerHeight-90)window.scrollBy(0,e.clientY<90?-22:22);
 });
 root.addEventListener('pointercancel',clear);
 root.addEventListener('pointerup',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  const {id,ghost,handle}=drag,target=root.querySelector('.drop-here');
  clear();
  if(!ghost)return;
  const stop=evt=>{evt.stopImmediatePropagation();evt.preventDefault();};
  handle.addEventListener('click',stop,{once:true});
  setTimeout(()=>handle.removeEventListener('click',stop),400);
  if(target)move(id,target.dataset);
 });
}
