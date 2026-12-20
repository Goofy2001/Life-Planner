import {timeline,grip,clock} from './calendar.js';
// Read-only views of the vault. A plan uses existing action dates and habit schedules.
import {addDays,localDate,filterActions,editAction,habitDay,habitRelevant,nowPart,
  periodProgress,PERIODS,plannedAt,scheduleAt,PARTS,overdue} from './execution.js';
import {allGoals,validDate} from './goals.js';
import {dateBE} from './model.js';
import {cycleDay,cycleEnd} from './cycles.js';
import {periodStart} from './reflections.js';
import {opt,pace} from './routines.js';
import {weekDays,habitControl,plannerActions} from './execution-view.js';

const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const button=(id,label,cls='text-link',extra='')=>`<button type="button" class="${cls}" data-action="${id}" ${extra}>${esc(label)}</button>`;
const counter=n=>`<span class="counter">${n}</span>`;
const names=['ma','di','wo','do','vr','za','zo'];
const dateLong=new Intl.DateTimeFormat('nl-BE',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const shortDate=d=>dateBE(d).slice(0,5);
const fullDate=d=>dateLong.format(new Date(d));
const closed=a=>['completed','archived'].includes(a.status);
const open=a=>!closed(a)&&a.status!=='waiting';
const completion=a=>a.completedAt?localDate(new Date(a.completedAt)):'';
export const taskDate=a=>[a.plannedDate,a.deadline].filter(Boolean).sort()[0]||'';
// A missed deadline stays visible today, even when the work was rescheduled.
const atDate=(a,d,today)=>open(a)&&(d===today
 ?!!taskDate(a)&&taskDate(a)<=d
 :a.plannedDate===d||taskDate(a)===d);

export function planAction(profile,id,date,today=localDate()){
 const a=profile.execution.actions.find(x=>x.id===id);
 if(!a||closed(a))throw Error('Deze actie is niet meer open.');
 if(date&&validDate(date)<today)throw Error('Kies vandaag of later.');
 return editAction(profile,id,{...a,plannedDate:date,status:date?'planned':'inbox'});
}
export function captureAction(p,title,date,goalId='',today=localDate()){
 if(date&&validDate(date)<today)throw Error('Kies vandaag of later.');
 return editAction(p,null,{title,notes:'',goalIds:goalId?[goalId]:[],status:date?'planned':'inbox',
  priority:'none',plannedDate:date,deadline:'',subtasks:[]});
}
export function agenda(p,day,today,light=false,part=nowPart()){
 const actions=filterActions(p,{group:'all'},today);
 const tasks=actions.filter(a=>atDate(a,day,today));
 const completed=actions.filter(a=>a.status==='completed'&&completion(a)===day);
 const fixed=[],finished=[],skipped=[],optional=[],periods=[];
 for(const h of p.execution.habits){
  const s=scheduleAt(h,day);
  if(!s||s.state!=='active'||light&&h.options?.level!=='essential')continue;
  const r=habitDay(h,day,today);
  if(PERIODS[s.frequency]){
   const pr=periodProgress(h,day,day<today?day:today);
   periods.push({h,s,r,pr,available:habitRelevant(h,day)});
   continue;
  }
  if(!habitRelevant(h,day))continue;
  if(r.status==='done')finished.push(h);
  else if(r.entry&&r.status!=='partial')skipped.push(h);
  else if(s.frequency==='optional'&&!r.entry)optional.push(h);
  else fixed.push(h);
 }
 const score=h=>{
  const o=opt(h);
  return (h.logs[day]?0:o.favorite?1:o.part===part?2:o.part==='free'?3:4)*3+
   ['essential','standard','bonus'].indexOf(o.level);
 };
 fixed.sort((a,b)=>score(a)-score(b));
 const minutes=fixed.reduce((sum,h)=>sum+opt(h).minutes,0);
 return {tasks,completed,fixed,finished,skipped,optional,periods,minutes};
}
// Keep the seven-day strip cheap even with years of check-ins in the vault.
export function weekSummary(p,selected,today,light=false){
 return weekDays(selected).map(day=>{
  let count=0,done=0;
  for(const h of p.execution.habits){
   if(light&&h.options?.level!=='essential'||!plannedAt(h,day)||PERIODS[scheduleAt(h,day).frequency])continue;
   count++;
   if(habitDay(h,day,today).status==='done')done++;
  }
  for(const a of p.execution.actions){
   if(a.status==='completed'&&completion(a)===day){done++;count++;}
   else if(atDate(a,day,today))count++;
  }
  return {day,count,done};
 });
}
export function goalSteps(p,day=localDate()){
 const actions=filterActions(p,{},day).filter(open);
 const habits=p.execution.habits.filter(h=>scheduleAt(h,day)?.state==='active');
 return allGoals(p).filter(g=>g.title).map(g=>{
  const tasks=actions.filter(a=>a.goalIds.includes(g.id));
  const routines=habits.filter(h=>h.goalIds.includes(g.id));
  const next=tasks.filter(taskDate).sort((a,b)=>taskDate(a).localeCompare(taskDate(b)))[0]??tasks[0];
  return {g,next,routines,missing:!next&&!routines.length};
 });
}
function strip(p,day,today,light){
 const days=weekSummary(p,day,today,light);
 return `<nav class="date-strip" aria-label="Week van ${dateBE(days[0].day)}">
  ${button('plan-day-'+addDays(day,-7),'‹','change-week','aria-label="Vorige week"')}
  ${days.map(({day:d,count,done},i)=>{
   const label=fullDate(d)+(count?' · '+done+' van '+count+' gedaan':'');
   return `<button type="button" class="day-cell${d===today?' is-now':''}" data-action="plan-day-${d}"
    aria-label="${label}" title="${label}" aria-pressed="${day===d}" ${d===today?'aria-current="date"':''}>
    <span>${names[i]}</span><b>${Number(d.slice(8))}</b>
    <i class="day-bar ${count?'':'empty'}"><i style="width:${count?100*done/count:0}%"></i></i></button>`;
  }).join('')}
  ${button('plan-day-'+addDays(day,7),'›','change-week','aria-label="Volgende week"')}
 </nav>`;
}
const fold=(id,label,rows,render,expanded=false)=>rows.length?`<details class="day-fold" data-ux-key="${id}" ${expanded?'open':''}><summary>${esc(label)} ${counter(rows.length)}</summary>${rows.map(render).join('')}</details>`:'';
function capped(id,rows,limit,render){
 const visible=rows.slice(0,limit).map(render).join('');
 if(rows.length<=limit)return visible;
 const more=rows.slice(limit);
 const word=id.startsWith('tasks-')?'actie':id.startsWith('fixed-')?'gewoonte':'doel';
 const label=word+(more.length===1?'':word==='doel'?'en':'s');
 return visible+`<details class="day-fold" data-ux-key="${id}"><summary>Nog ${more.length} ${label}</summary>${more.map(render).join('')}</details>`;
}

function taskRow(a,day,today,goals){
 const done=a.status==='completed';
 const overdueDate=overdue(a,today);
 const priority=!done&&a.plannedDate===day&&a.slot?.star;
 const meta=[a.slot?.start==null&&a.slot?.minutes?a.slot.minutes+' min':'',a.plannedDate>day&&a.deadline&&a.deadline<=day?'Gepland '+dateBE(a.plannedDate):'',a.deadline?'Deadline '+dateBE(a.deadline)+(overdueDate?' · Te laat':''):a.plannedDate&&a.plannedDate<today?'Van '+shortDate(a.plannedDate):'',
  a.priority==='high'?'Hoog':'',a.subtasks.length?a.subtasks.filter(t=>t.done).length+'/'+a.subtasks.length+' subtaken':'',
  goals.get(a.goalIds[0])].filter(Boolean);
 const check=button('exec-complete-'+a.id,done?'✓':'','task-box'+(done?' marked':''),`aria-label="${done?'Heropen':'Voltooi'} ${esc(a.title)}"`);
 return `<div class="plan-row ${priority?'priority-row ':''}${done?'is-done':''}">
  ${priority?`<div class="priority-label">★ Dagprioriteit${day===today?button('rt-priority-'+a.id,'Start focus','priority-start'):''}</div>`:''}
  ${!done&&day>=today?grip(a):''}${done||day===today?check:'<span class="calendar-mark"></span>'}
  <button type="button" class="plan-name" data-action="exec-goto-action-${a.id}">${esc(a.title)}
  ${meta.length?`<small class="${overdueDate?'late':''}">${esc(meta.join(' · '))}</small>`:''}</button>
  ${done?'':`<details class="row-menu"><summary aria-label="Plan ${esc(a.title)}">⋯</summary><div class="row-menu-items">${button('cal-edit-'+a.id,'Tijd en dagprioriteit','quiet')}${plannerActions(a,today)}${button('exec-goto-action-'+a.id,'Bewerken','quiet')}</div></details>`}
 </div>`;
}
function captureForm(day,today,draft='',placeholder=''){
 const label=day===today?'Actie voor vandaag':'Actie voor '+shortDate(day);
 return `<form id="quick-action-form" data-day="${day}" class="line-capture">
  <input aria-label="${label}" name="title" placeholder="${placeholder||label}…" autocomplete="off" maxlength="120" required value="${esc(draft)}">
  <button class="add-line" type="submit" aria-label="Actie toevoegen">+</button></form>`;
}
function taskList(p,plan,day,today,draft,goals){
 const row=a=>taskRow(a,day,today,goals);
 const priority=a=>Number(a.plannedDate===day&&!!a.slot?.star);
 const ordered=plan.tasks.slice().sort((a,b)=>priority(b)-priority(a));
 const inbox=p.execution.actions.filter(a=>open(a)&&!taskDate(a));
 return `<section class="day-section plan-actions">
 <div class="section-line"><h2>Acties ${counter(plan.tasks.length)}</h2>${button('nav-actions','Alle acties →')}</div>
 ${capped('tasks-'+day,ordered,4,row)}
 ${day>=today?captureForm(day,today,draft):!plan.tasks.length&&!plan.completed.length?'<p class="day-empty">Geen acties op deze dag.</p>':''}
 ${day>=today&&inbox.length?fold('inbox-'+day,'Inplannen uit inbox',inbox,a=>`<div class="plan-row">${grip(a)}<button type="button" class="plan-name" data-action="exec-goto-action-${a.id}">${esc(a.title)}</button>${button('plan-move-'+day+'-'+a.id,day===today?'Vandaag':shortDate(day))}</div>`):''}
 ${fold('completed-'+day,'Afgerond',plan.completed,row)}</section>`;
}
function dailyHabit(h,day,today,goals){
 const {schedule:s,entry,status}=habitDay(h,day,today),o=opt(h);
 const context=[o.routine||goals.get(h.goalIds[0]),o.part!=='free'?PARTS[o.part]:'',o.minutes?o.minutes+' min':'',
  status==='skipped'?'Overgeslagen':status==='missed'&&entry?'Gemist':'',entry?.note].filter(Boolean);
 const pr=PERIODS[s.frequency]?periodProgress(h,day,today):null;
 if(pr)context.push(`${pr.done}/${pr.target} ${s.metric==='total'?s.unit:s.metric==='sessions'?'sessies':'dagen'} · ${PERIODS[s.frequency]}`);
 const measure=s.quantitative&&s.metric!=='total'?`<span class="amount">${entry?entry.amount+' / ':''}${s.target} ${esc(s.unit)}</span>`:'';
 const title=`${esc(h.title)}${context.length?`<small>${esc(context.join(' · '))}</small>`:''}`;
 return `<div class="plan-row ${status==='done'?'is-done':''}">
  ${habitControl(h,day,today,true)}
  ${day>today?`<div class="plan-name">${title}</div>`:`<button type="button" class="plan-name" data-action="exec-logday-${day}-${h.id}">${title}</button>`}
  ${measure}</div>`;
}
function habitList(p,plan,ui,day,today,goals){
 const {fixed,finished,skipped,optional,minutes}=plan;
 const row=h=>dailyHabit(h,day,today,goals);
 const estimate=minutes?(fixed.some(h=>!opt(h).minutes)?'Minstens ':'± ')+minutes+' min':'';
 const routines=[...new Set([...fixed,...plan.periods.filter(x=>x.available&&x.pr.status!=='done'&&['quota','partial'].includes(x.r.status)).map(x=>x.h)].map(h=>opt(h).routine).filter(Boolean))];
 const n=fixed.length+finished.length+skipped.length;
 const lightAvailable=p.execution.habits.some(h=>h.options?.level==='essential'&&habitRelevant(h,day));
 if(!n&&!optional.length&&!ui.light&&plan.periods.length)return '';
 if(n&&finished.length===n&&!optional.length&&!lightAvailable&&!ui.light){
  return `<section class="day-section plan-daily all-done">
   <details class="day-fold" data-ux-key="done-${day}"><summary>Gewoontes <span>✓ ${n} / ${n}</span></summary>
   ${finished.map(row).join('')}</details>
   ${button(day<=today?'plan-habits-'+day:'nav-habits','Alle gewoontes →')}</section>`;
 }
 return `<section class="day-section plan-daily">
 <div class="section-line"><h2>Gewoontes ${n?counter(finished.length+' / '+n):''}</h2>
 ${button(day<=today?'plan-habits-'+day:'nav-habits','Alle gewoontes →')}</div>
 ${day===today&&(lightAvailable||ui.light||routines.length||estimate)?`<div class="habit-options">
 ${lightAvailable||ui.light?button('rt-light',ui.light?'Toon alles':'Alleen essentieel','toggle-light',`aria-pressed="${!!ui.light}"`):''}
 ${routines.length?`<select aria-label="Start routine" id="start-routine"><option value="">Start routine…</option>${routines.map(g=>`<option value="${esc(g)}">${esc(g)}</option>`).join('')}</select>`:''}
 ${estimate?button('rt-budget',estimate+' open','text-link','title="Beschikbare tijd instellen"'):''}</div>`:''}
 ${!p.execution.habits.length?button('exec-habit-new','+ Eerste gewoonte','secondary'):
 !fixed.length&&!n?`<p class="day-empty">${ui.light?'Geen essentiële gewoontes op deze dag.':'Geen vaste gewoontes op deze dag.'}</p>`:''}
 ${capped('fixed-'+day,fixed,5,row)}
 ${fold('opt-'+day,'Vrijblijvend',optional,row)}
 ${fold('skipped-'+day,'Overgeslagen of gemist',skipped,row)}
 ${fold('done-'+day,'Gedaan',finished,row)}
 </section>`;
}
function targets(plan,day,today,ui){
 if(!plan.periods.length)return '';
 const types={weekly:'Week',monthly:'Maand',quarterly:'Kwartaal'};
 const available=Object.keys(types).filter(f=>plan.periods.some(x=>x.s.frequency===f));
 const freq=available.includes(ui.range)?ui.range:available.find(f=>plan.periods.some(x=>x.s.frequency===f&&x.pr.status!=='done'))||available[0];
 const rows=plan.periods.filter(x=>x.s.frequency===freq);
 const current=day===today;
 for(const x of rows){
  const hint=current&&x.available&&x.pr.status!=='done'&&x.r.status!=='done'?pace(x.h,day,today):'';
  x.pressure=hint==='Op schema'?'':hint;
 }
 rows.sort((a,b)=>Number(!!b.pressure)-Number(!!a.pressure)||Number(b.available)-Number(a.available)||Number(a.pr.status==='done')-Number(b.pr.status==='done'));
 const render=({h,s,pr,available,pressure})=>{
  const units=s.metric==='total'?s.unit:s.metric==='sessions'?'sessies':'dagen';
  const info=[!available?'Rustdag':pressure,s.quantitative&&s.metric!=='total'?s.target+' '+s.unit:''].filter(Boolean);
  return `<div class="plan-row quota">
   ${available?habitControl(h,day,today,true):'<span class="calendar-mark"></span>'}
   <button type="button" class="plan-name" data-action="${available&&day<=today?'exec-logday-'+day+'-':'exec-goto-habit-'}${h.id}">
    ${esc(h.title)}${info.length?`<small>${esc(info.join(' · '))}</small>`:''}
    <progress aria-label="${esc(h.title)}" value="${Math.min(pr.done,pr.target)}" max="${pr.target}"></progress>
   </button><span class="amount">${pr.done}/${pr.target}<small>${esc(units)}</small></span></div>`;
 };
 const pending=rows.filter(x=>x.pr.status!=='done');
 if(!pending.length&&available.length===1){
  return `<section class="day-section targets all-done" aria-label="Periodedoelen">
   <details class="day-fold" data-ux-key="met-${day}${freq}">
    <summary>${types[freq]} ${rows.length}/${rows.length} behaald</summary>
    ${rows.map(render).join('')}</details></section>`;
 }
 return `<section class="day-section targets" aria-label="Periodedoelen">
 <div class="switch-range">${available.map(f=>{
  const set=plan.periods.filter(x=>x.s.frequency===f);
  const completed=set.filter(x=>x.pr.status==='done').length;
  return button('plan-range-'+f,types[f],'range-tab',`aria-pressed="${f===freq}" aria-label="${types[f]} ${completed}/${set.length} behaald"`);
 }).join('')}</div>
 ${capped('periods-'+day+freq,pending,4,render)}
 ${fold('met-'+day+freq,'Behaald',rows.filter(x=>x.pr.status==='done'),render)}
 </section>`;
}
function direction(p,today,links){
 const cycle=p.cycles.items.find(x=>x.status==='active'&&!x.archived);
 const active=cycle?cycle.goalIds.map(id=>links.find(x=>x.g.id===id)).filter(x=>x&&!['archived','completed'].includes(x.g.status))
  :links.filter(x=>x.g.status==='active').sort((a,b)=>Number(b.g.priority==='high')-Number(a.g.priority==='high')).slice(0,3);
 if(!cycle&&!active.length)return '';
 const week=cycle?Math.ceil(cycleDay(cycle,today)/7):0;
 const reviewDue=cycle&&today>=cycle.start&&!cycle.reviews.some(r=>r.week===week)&&cycleDay(cycle,today)%7===0;
 return `<section class="day-section direction"><div class="section-line">
  <h2>${cycle?'90 dagen':'Actieve doelen'}</h2>${button(cycle?'cycle-open-'+cycle.id:'nav-goals',cycle?'Naar cyclus →':'Alle doelen →')}</div>
  ${cycle?`<strong>${esc(cycle.title)}</strong><small>${cycleEnd(cycle.start)<today?'Afgelopen op '+dateBE(cycleEnd(cycle.start)):'Dag '+cycleDay(cycle,today)+' van 90'}</small><progress max="90" value="${cycleDay(cycle,today)}" aria-label="Cyclusdagen"></progress>`:''}
  ${active.map(({g,next,routines,missing})=>`<div class="plan-row"><button type="button" class="plan-name" data-action="goal-open-${g.id}">${esc(g.title)}
   ${missing?'':`<small>${esc(next?next.title:routines[0].title)}</small>`}</button>
   ${missing?button('plan-goal-'+g.id,'+ Actie'):next&&!taskDate(next)?button('plan-move-'+today+'-'+next.id,'Vandaag'):''}</div>`).join('')}
 ${cycle&&today>=cycleEnd(cycle.start)?button('cycle-finish-'+cycle.id,'Eindevaluatie invullen'):
    reviewDue?button('cycle-week-'+week+'-'+cycle.id,'Week '+week+' evalueren'):''}
 </section>`;
}
function writing(p,today){
 const existing=type=>p.reflections.entries.find(x=>x.type===type&&!x.archived&&periodStart(type,x.date)===periodStart(type,today));
 const daily=existing('daily'),weekly=existing('weekly');
 const sunday=weekDays(today)[6]===today;
 return `<section class="day-section writing">
 ${button(daily?'reflect-open-'+daily.id:'quick-reflection',daily?'Dagreflectie bekijken':'Dagreflectie schrijven')}
 ${button('quick-journal','Dagboeknotitie')}
 ${sunday?button(weekly?'reflect-open-'+weekly.id:'reflect-new-weekly',weekly?'Weekreflectie bekijken':'Weekreflectie schrijven'):''}
 </section>`;
}
export function renderPlanner(p,ui={},draft='',today=localDate(),icon=()=> ''){
 const day=ui.plannerDay||today;
 const current=day===today,light=current&&ui.light;
 const plan=agenda(p,day,today,light);
 const links=goalSteps(p,today),goals=new Map(links.map(({g})=>[g.id,g.title]));
 const title=current?'Dagplanning':day===addDays(today,-1)?'Gisteren':day===addDays(today,1)?'Morgen':dateBE(day);
 const hasSteps=plan.tasks.length||plan.fixed.length||plan.periods.some(x=>x.available&&x.pr.status!=='done'&&['quota','partial'].includes(x.r.status));
 const habits=habitList(p,plan,ui,day,today,goals);
 const periods=targets(plan,day,today,ui);
 const first=current&&!p.execution.actions.length&&!p.execution.habits.length&&!links.length&&!p.cycles.items.length;
 const priority=plan.tasks.find(a=>a.plannedDate===day&&a.slot?.star);
 const withoutTime=a=>a.slot?.start==null||a.plannedDate!==day;
 const tasks=taskList(p,{...plan,tasks:plan.tasks.filter(withoutTime),completed:plan.completed.filter(withoutTime)},day,today,draft,goals);

 return `<div class="planner">
 ${button('nav-home','← Vandaag','text-link day-back')}
 <div class="day-heading"><div><h1>${title}</h1><p>${fullDate(day)}${title===dateBE(day)?'':' '+day.slice(0,4)}</p></div>
 <div class="day-buttons">${button('cal-week-'+day,'Week','secondary')}${!current?button('plan-day-'+today,'Naar vandaag','secondary'):hasSteps?`<button type="button" class="${priority?'secondary':'primary'}" data-action="rt-focus">${icon('play')} ${priority?'Focuslijst':'Start focus'}</button>`:''}</div></div>
 ${strip(p,day,today,light)}
 ${plan.tasks.length+plan.fixed.length+plan.periods.length>6&&(habits||periods)?`<nav class="day-jumps" aria-label="Snel naar">
   ${button('cal-jump-time','Tijdlijn','cal-link')}${button('cal-jump-tasks','Acties','cal-link')}${button('cal-jump-habits','Gewoontes','cal-link')}
 </nav>`:''}
 <div class="day-layout ${day>today?'future-plan':''}">
  <div class="day-main">${timeline(p,day,today,new Date(),first)}${tasks}${current?writing(p,today):''}</div>
  <div class="day-side">${habits}${periods}${first?`<section class="day-section first-goal"><h2>Doelen</h2><p>Waar wil je naartoe werken?</p>${button('nav-goals','Naar doelen →')}</section>`:''}${current?direction(p,today,links):''}</div>
 </div></div>`;
}

// The landing page is a short working list. Editing the schedule stays in renderPlanner.
function landscape(){
 return `<svg class="horizon" aria-hidden="true" focusable="false" viewBox="0 0 420 224" preserveAspectRatio="xMaxYMax meet">
 <defs>
  <linearGradient id="ridge" x1="0" x2="1"><stop stop-color="#dfd7f9"/><stop offset="1" stop-color="#a595de"/></linearGradient>
  <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff3df"/><stop offset="1" stop-color="#b9abe8"/></linearGradient>
  <path id="fir" d="M0 0l-4 14 2-1-5 11 3-1-6 13 4-2-7 14 11-2v7h4v-7l10 2-6-14 4 2-6-13 3 1-5-11 2 1z"/>
 </defs>
 <circle cx="288" cy="93" r="48" fill="#fff5df"/>
 <path d="M32 175Q124 129 154 126T213 98Q226 88 246 100L307 133L420 74V224H32Z" fill="#ded6f7"/>
 <path d="M76 171Q170 171 217 138T278 117Q294 120 310 110L365 78Q381 66 420 67V224H76Z" fill="url(#ridge)"/>
 <path d="M94 174L179 143Q204 133 244 146L303 164H98ZM290 164Q326 147 347 134T420 112V171Z" fill="#9481cf"/>
 <path d="M124 162H420V224H85Z" fill="url(#water)"/>
 <path d="M261 166h39m-49 5h37m-15 6h28m-48 5h22m-44 8h29" stroke="#fff9ef" stroke-width="2" stroke-linecap="round"/>
 <path d="M0 177C65 167 91 143 149 157S188 174 243 177C195 187 168 183 151 191L52 224H0Z" fill="#ac9cdd"/>
 <path d="M420 139Q382 148 343 174L308 183Q335 187 361 195L420 197Z" fill="#7661b7"/>
 <g fill="#624ba3"><use href="#fir" transform="translate(397 112) scale(1.3)"/><use href="#fir" transform="translate(377 138) scale(.8)"/><use href="#fir" transform="translate(362 146) scale(.65)"/></g>
 <path d="M0 171Q97 153 153 192T284 224H0Z" fill="#8973c6"/>
 <path d="M134 224C213 208 253 219 321 194Q389 177 420 145V224Z" fill="#5a449e"/>
 <g fill="#493481"><use href="#fir" transform="translate(406 116) scale(2.2)"/><use href="#fir" transform="translate(382 148) scale(1.55)"/><use href="#fir" transform="translate(356 167) scale(1.23)"/><use href="#fir" transform="translate(322 189) scale(.75)"/></g>
 <path d="M174 70q6-2 12 4 2-8 9-10m4 18q4-1 8 3 1-6 6-7m8-28q4-1 8 3 1-5 6-7" fill="none" stroke="#7965ad" stroke-width="1.7" stroke-linecap="round"/>
 </svg>`;
}

const scheduled=(a,day)=>a.plannedDate===day&&a.slot?.start!=null;
const starred=(a,day)=>a.plannedDate===day&&a.slot?.star;

export function todayOrder(tasks,day,minute){
 // Keep the existing priority/deadline order for ties. Never reschedule stored actions.
 const rank=a=>{
  if(starred(a,day))return 0;
  if(scheduled(a,day)&&a.slot.start<=minute&&minute<a.slot.start+a.slot.minutes)return 1;
  if(overdue(a,day))return 2;
  if(scheduled(a,day))return a.slot.start>=minute?4:3;
  return 5;
 };
 return tasks.slice().sort((a,b)=>rank(a)-rank(b)||(scheduled(a,day)&&scheduled(b,day)?a.slot.start-b.slot.start:0));
}

function timing(a,day){
 return [
  scheduled(a,day)?clock(a.slot.start)+' – '+clock(a.slot.start+a.slot.minutes):'',
  overdue(a,day)?'Te laat · '+shortDate(a.deadline).replace('-','‑'):a.deadline===day?'Vandaag afmaken':'',
  a.plannedDate>day?'Gepland '+shortDate(a.plannedDate):''
 ].filter(Boolean).join(' · ');
}

function todayTask(a,day){
 const done=a.status==='completed';
 const detail=done?'':timing(a,day);
 return `<div class="plan-row${done?' is-done':''}">
  ${button('exec-complete-'+a.id,done?'✓':'','task-box'+(done?' marked':''),`aria-label="${done?'Heropen':'Voltooi'} ${esc(a.title)}"`)}
  <button type="button" class="plan-name" data-action="${done&&!a.slot?'exec-goto-action-':'cal-edit-'}${a.id}">${esc(a.title)}
  ${detail?`<small class="${overdue(a,day)?'late':''}">${esc(detail)}</small>`:''}</button>
 </div>`;
}

function spotlight(a,day,minute,icon){
 const live=scheduled(a,day)&&a.slot.start<=minute&&minute<a.slot.start+a.slot.minutes;
 const label=starred(a,day)?'Dagprioriteit':live?'Nu bezig':scheduled(a,day)&&a.slot.start>minute?'Straks':'Eerstvolgende actie';
 const info=timing(a,day);
 return `<section class="spotlight" aria-labelledby="lead-title">
 ${landscape()}
 <div class="lead-copy">
 <span class="lead-label">${label}</span>
 <h2 id="lead-title"><button type="button" data-action="cal-edit-${a.id}"><span>${esc(a.title)}</span></button></h2>
 ${info?`<p class="${overdue(a,day)?'late':''}">${esc(info)}</p>`:''}
 <div class="lead-buttons">
 <button class="primary" type="button" data-action="rt-priority-${a.id}">${icon('play')}Start focus</button>
 ${button('exec-complete-'+a.id,'Afronden','quiet')}
 </div></div></section>`;
}

export function renderToday(p,ui={},draft='',now=new Date(),icon=()=> ''){
 const day=localDate(now),minute=now.getHours()*60+now.getMinutes();
 const plan=agenda(p,day,day,ui.light);
 const [lead,...rest]=todayOrder(plan.tasks,day,minute);
 // A log counts for this day even if a weekly or monthly target is still open.
 const logged=plan.periods.filter(x=>x.r.status==='done');
 const done=plan.completed.length+plan.finished.length+logged.length;
 const goals=new Map(allGoals(p).map(g=>[g.id,g.title]));
 const habit=h=>dailyHabit(h,day,day,goals);
 const first=!p.execution.habits.length&&!p.execution.actions.length;
 const changes=plan.tasks.filter(a=>scheduled(a,day)).flatMap(a=>[a.slot.start,a.slot.start+a.slot.minutes]);
 const nextChange=Math.min(1440,...changes.filter(m=>m>minute));
 const pending=plan.periods.filter(x=>x.available&&x.pr.status!=='done'&&['quota','partial'].includes(x.r.status));
 const habitRows=[...plan.fixed,...pending.map(x=>x.h)];
 const copy=habitRows.length?'Tijd voor je gewoontes':done?'Je daglijst is af':'Wat wil je vandaag doen?';
 const intro=`<section class="spotlight empty-lead">${landscape()}<div class="lead-copy">
 <h2 id="lead-title">${copy}</h2>
 ${habitRows.length?button('rt-focus','Start focus','primary'):done?button('quick-reflection','Dagreflectie','primary'):captureForm(day,day,draft,first?'Je eerste actie':'Nieuwe actie')}
 </div></section>`;
 return `<div class="today-page" data-today="${day}" data-next-change="${nextChange}">
 <div class="today-head"><div><h1>Vandaag</h1><p>${fullDate(day)}</p></div>
 <button type="button" data-action="plan-expand" class="open-plan">${icon('calendar')}Dagplanning</button></div>
 ${lead?spotlight(lead,day,minute,icon):intro}
 ${rest.length?`<section class="today-list"><h2>Verder vandaag ${counter(rest.length)}</h2>
 ${capped('tasks-'+day,rest,3,a=>todayTask(a,day))}</section>`:''}
 ${lead||habitRows.length||done?captureForm(day,day,draft):''}
 ${habitRows.length||ui.light?`<section class="today-list"><div class="section-line"><h2>Gewoontes</h2>
 ${ui.light?button('rt-light','Toon alles'):''}</div>${capped('fixed-'+day,habitRows,3,habit)}</section>`:''}
 ${done?`<details class="today-done day-fold" data-ux-key="today-done-${day}"><summary>${logged.length?'Vandaag gedaan':'Afgerond'} · ${done}</summary>
 ${plan.completed.map(a=>todayTask(a,day)).join('')}${plan.finished.map(habit).join('')}
 ${logged.map(({h})=>habit(h)).join('')}</details>`:''}
 </div>`;
}
