import {domainAccent} from './mandala.js';
import {allGoals,PRIORITIES} from './goals.js';
import {FREQUENCIES,HABIT_STATES,ACTION_STATES,CHECK_STATES,defaultSchedule,scheduleAt,habitDay,periodProgress,habitRelevant,localDate,addDays,filterActions,overdue} from './execution.js';
import {dateBE} from './model.js';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const btn=(a,t,c='secondary')=>`<button type="button" class="${c}" data-action="${a}">${esc(t)}</button>`;
const input=(label,name,val,attrs='')=>`<label>${label}<input name="${name}" value="${esc(val)}" ${attrs}></label>`;
const area=(label,name,val,max)=>`<label>${label}<textarea name="${name}" maxlength="${max}" rows="3">${esc(val)}</textarea></label>`;
const select=(label,name,opts,val)=>`<label>${label}<select name="${name}">${Object.entries(opts).map(([v,t])=>`<option value="${esc(v)}" ${val===v?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
const dateInput=(label,name,val,required=false)=>input(label+' (dd-mm-jjjj)',name,val?dateBE(val):'','placeholder="dd-mm-jjjj" maxlength="10" inputmode="numeric" '+(required?'required':''));
const header=(title,desc)=>`<div class="page-title"><span class="eyebrow">VAN VISIE NAAR ACTIE</span><h1>${title}</h1><p>${desc}</p></div>`;
const goals=(p,ids)=>`<details class="goal-picker" ${ids.length?'open':''}><summary>Gekoppelde doelen (${ids.length} geselecteerd)</summary><input type="search" class="goal-search" placeholder="Zoek een subdoel" aria-label="Zoek een subdoel"><fieldset class="exec-goals"><legend>Optioneel · meerdere mogelijk</legend>${allGoals(p).filter(g=>g.title&&(g.status!=='archived'||ids.includes(g.id))).map(g=>`<label class="check-label"><input type="checkbox" name="goalIds" value="${g.id}" ${ids.includes(g.id)?'checked':''}> ${g.number} · ${esc(g.title)}${g.status==='archived'?' (archief)':''}</label>`).join('')||'<small>Vul eerst doelen in de Mandala in, of maak een losse gewoonte of actie.</small>'}</fieldset></details>`;
const goalLabels=(p,ids)=>allGoals(p).filter(g=>ids.includes(g.id)).map(g=>`<span class="exec-tag">${esc(g.number+' '+g.title)}</span>`).join('');
const statusText={done:'Gedaan',partial:'Gedeeltelijk',skipped:'Overgeslagen',missed:'Gemist',pending:'Nog te doen',future:'Gepland','not-planned':'Niet ingepland',optional:'Vrijblijvend',quota:'Periode-doel'};
const badge=(s)=>`<span class="goal-status exec-${s}">${esc(statusText[s]??s)}</span>`;
const scheduleText=s=>!s?'Nog niet gestart':`${HABIT_STATES[s.state]} · ${s.frequency==='weekdays'?s.days.map(x=>['Ma','Di','Wo','Do','Vr','Za','Zo'][x-1]).join(', '):['weekly','monthly','interval'].includes(s.frequency)?FREQUENCIES[s.frequency].replace('X',s.count):FREQUENCIES[s.frequency]}${s.quantitative?' · '+s.target+' '+s.unit:''}`;
const menu=items=>`<details class="row-menu"><summary aria-label="Meer opties" title="Meer opties">⋯</summary><div class="row-menu-items">${items.join('')}</div></details>`;
export const weekDays=day=>{const weekday=(new Date(day+'T00:00:00Z').getUTCDay()+6)%7;return Array.from({length:7},(_,i)=>addDays(day,i-weekday));};
// Simple check-ins can be undone directly; preserve quantities, notes and explicit missed/skipped states.
export function quickKind(h,day,today){const r=habitDay(h,day,today);if(day>today||r.schedule?.state!=='active'||!habitRelevant(h,day))return null;if(!r.schedule.quantitative&&!r.entry)return 'quick';if(!r.schedule.quantitative&&r.entry?.state==='done'&&r.entry.amount===1&&!r.entry.note)return 'undo';return 'check';}
function habitControl(h,day,today,dated=false){const r=habitDay(h,day,today),k=quickKind(h,day,today),symbol=day>today?'·':({done:'✓',partial:'½',skipped:'↷',missed:'–',pending:'○',quota:'○',optional:'○',future:'·','not-planned':'·'}[r.status]??'·');const label=`${h.title} · ${dateBE(day)} · ${statusText[r.status]}${k==='quick'?' · afvinken':k==='undo'?' · ongedaan maken':k==='check'?' · aanpassen':''}`;const action=k==='check'?(dated?'exec-logday-'+day+'-'+h.id:'exec-check-'+h.id):k==='quick'||k==='undo'?(dated?'exec-day-'+day+'-'+h.id:'exec-'+k+'-'+h.id):'';return action?`<button type="button" class="habit-check check-${day>today?'future':r.status}" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}">${symbol}</button>`:`<span class="habit-check check-${day>today?'future':r.status}" title="${esc(label)}" aria-label="${esc(label)}">${symbol}</span>`;}
function habitIndex(p){
 const goals=new Map(allGoals(p).map(g=>[g.id,g]));
 return h=>h.goalIds.map(id=>goals.get(id)).filter(Boolean);
}
function rowData(h,links){
 const names=links(h).flatMap(g=>[g.number,g.title,g.domainTitle]);
 return `${domainAccent(h.goalIds)} data-habit-row data-name="${esc([h.title,...names].join(' '))}"`;
}
function habitRow(h,day,today,{dated=false,links}){const r=habitDay(h,day,today),pr=periodProgress(h,day,today),canEdit=r.schedule?.state==='active'&&day<=today;return `<div class="compact-row habit-row" ${rowData(h,links)}>${habitControl(h,day,today,dated)}<div class="row-text"><strong>${esc(h.title)}</strong><small>${esc(scheduleText(r.schedule))}${r.entry&&r.schedule?.quantitative?' · '+esc(r.entry.amount+' '+r.schedule.unit):''}${r.entry?.note?' · '+esc(r.entry.note):''}</small></div><div class="row-meta">${pr?`<span class="quota-label ${pr.status==='done'?'quota-done':''}" title="${dateBE(pr.from)} – ${dateBE(pr.to)}">${pr.done}/${pr.target} ${r.schedule.frequency==='weekly'?'week':'maand'}</span>`:''}${badge(r.status)}</div>${menu([...(canEdit?[btn(dated?'exec-logday-'+day+'-'+h.id:'exec-check-'+h.id,'Check-in / notitie','quiet')]:[]),btn('exec-history-'+h.id,'Historie','quiet'),btn('exec-habit-'+h.id,'Bewerken / pauzeren / archiveren','quiet')])}</div>`;}
function domainGroups(p,items,domain){
 const groups=new Map(),byGoal=new Map();
 p.mandala.domains.forEach((d,i)=>{
  groups.set(d.id,{key:d.id,name:d.title||`Domein ${i+1}`,items:[]});
  for(const g of d.goals)byGoal.set(g.id,d.id);
 });
 groups.set('other',{key:'other',name:'Zonder levensdomein',items:[]});
 for(const h of items){
  const key=domain||h.goalIds.map(id=>byGoal.get(id)).sort()[0]||'other';
  groups.get(key).items.push(h);
 }
 return [...groups.values()].filter(g=>g.items.length);
}

// A period target is independent of today's check-in. Never count optional days as obligations.
export function habitBuckets(items,day,today){
 const groups={open:[],flex:[],optional:[],reached:[],recorded:[],done:[]};
 for(const h of items){
  if(!habitRelevant(h,day))continue;
  const {status,entry}=habitDay(h,day,today);
  if(status==='done')groups.done.push(h);
  else if(entry&&status!=='partial')groups.recorded.push(h);
  else if(status==='optional')groups.optional.push(h);
  else if(status==='quota')groups[periodProgress(h,day,today).status==='done'?'reached':'flex'].push(h);
  else groups.open.push(h);
 }
 return groups;
}
function habitSection(key,title,items,expanded,options){
 if(!items.length)return '';
 const {day,today,ui}=options;
 const open=ui.folds?.[key]??expanded;
 return `<details class="compact-group" data-fold="${key}" ${domainAccent([key])} ${open?'open':''}>
  <summary>${esc(title)} <span data-count>${items.length}</span></summary>
  ${items.map(h=>habitRow(h,day,today,options)).join('')}
 </details>`;
}
function dailyList(p,ui,day,today,links){
 const {open,flex,optional,reached,recorded,done}=habitBuckets(p.execution.habits,day,today);
 const options={ui,day,today,links};
 const sections=domainGroups(p,open,ui.domain).map(g=>habitSection(g.key,g.name,g.items,true,options)).join('')
  +habitSection('flex','Week- en maanddoelen',flex,!open.length,options)
  +habitSection('optional','Vrijblijvend',optional,false,options)
  +habitSection('reached','Periodedoel behaald',reached,false,options)
  +habitSection('recorded','Overgeslagen of gemist',recorded,false,options)
  +(ui.hideDone?'':habitSection('done','Gedaan',done,false,options));
 return `<div class="compact-toolbar habit-stats"><strong>${open.length} open · ${done.length} gedaan</strong>
  ${sections?btn('exec-fold','Alles inklappen','quiet'):''}</div>
  <section class="compact-list">${sections||'<p class="compact-empty">Geen gewoontes in deze weergave.</p>'}</section>`;
}
function matrix(p,day,today,links,domain){const days=weekDays(day),items=p.execution.habits.filter(h=>days.some(d=>habitRelevant(h,d)));return `<div class="matrix-wrap"><table class="habit-matrix"><thead><tr><th>Gewoonte</th>${days.map((d,i)=>`<th class="${d===today?'matrix-today':''}">${['Ma','Di','Wo','Do','Vr','Za','Zo'][i]}<small>${d.slice(8)}</small></th>`).join('')}<th>Periode</th></tr></thead>${domainGroups(p,items,domain).map(g=>`<tbody><tr class="matrix-group" ${domainAccent([g.key])}><th colspan="9">${esc(g.name)}</th></tr>${g.items.map(h=>{const ref=days.filter(d=>d<=today&&habitRelevant(h,d)).at(-1)??days.find(d=>habitRelevant(h,d));const pr=ref&&periodProgress(h,ref,today);return `<tr ${rowData(h,links)}><th>${esc(h.title)}<small>${esc(scheduleText(scheduleAt(h,ref)))}</small></th>${days.map(d=>`<td>${habitControl(h,d,today,true)}</td>`).join('')}<td>${pr?`${pr.done}/${pr.target}`:'—'}</td></tr>`;}).join('')}</tbody>`).join('')}</table></div><small class="matrix-legend">✓ Gedaan · ○ Open · ½ Gedeeltelijk · – Gemist · ↷ Overgeslagen · · Niet gepland/toekomstig. Klik op een beschikbare dag om te registreren.</small>`;}
export function renderHabits(p,ui,today=localDate()){
 const day=ui.day||today,h=p.execution.habits.find(x=>x.id===ui.id),base=header('Gewoontes','Bouw routines op die passen bij je doelen. Check in wanneer het jou uitkomt.');
 if(ui.screen==='edit'){const s=h?.schedules.at(-1)??defaultSchedule();return base+`<article class="panel development-editor">${btn('exec-back','← Naar gewoontes','quiet')}<h2>${h?'Gewoonte bewerken':'Nieuwe gewoonte'}</h2><form id="habit-form" data-id="${h?.id??'new'}">${input('Naam','title',h?.title??'','required maxlength="120"')}${area('Notities','notes',h?.notes??'',1000)}${goals(p,h?.goalIds??ui.goalIds??[])}<div class="form-grid">${select('Frequentie','frequency',FREQUENCIES,s.frequency)}${select('Status','state',HABIT_STATES,s.state)}${dateInput('Schema geldig vanaf','from',h?s.from:today,true)}${input('Aantal (week, maand of interval)','count',s.count,'type="number" min="1" max="365" step="1" required')}</div><fieldset class="exec-goals"><legend>Vaste weekdagen (alleen indien gekozen)</legend><div class="weekday-grid">${['Ma','Di','Wo','Do','Vr','Za','Zo'].map((n,i)=>`<label class="check-label"><input type="checkbox" name="days" value="${i+1}" ${s.days.includes(i+1)?'checked':''}>${n}</label>`).join('')}</div></fieldset>${select('Meetwijze','quantitative',{no:'Afvinken',yes:'Hoeveelheid'},s.quantitative?'yes':'no')}<div class="form-grid">${input('Doelhoeveelheid','target',s.target,'type="number" min="0.001" max="1000000" step="any" required')}${input('Eenheid (bv. km, minuten)','unit',s.unit,'maxlength="30"')}</div><p class="muted">Bij een schemawijziging: kies vandaag of een toekomstige ingangsdatum na bestaande check-ins. Een ongewijzigd schema mag zijn oorspronkelijke datum behouden. Week- en maanddoelen tellen succesvolle dagen, niet meerdere sessies op één dag.</p><div class="actions"><button class="primary">Opslaan</button>${btn('exec-back','Annuleren')}</div></form></article>`;}
 if(ui.screen==='check'&&h){const s=scheduleAt(h,day),c=h.logs[day];if(!s||s.state!=='active')return base+btn('exec-back','Terug');return base+`<article class="panel development-editor">${btn('exec-back','← Terug','quiet')}<h2>${esc(h.title)}</h2><p>${dateBE(day)} · ${esc(scheduleText(s))}</p><form id="checkin-form" data-id="${h.id}">${select('Resultaat','state',CHECK_STATES,c?.state??'done')}${s.quantitative?input('Hoeveelheid ('+esc(s.unit||'eenheden')+')','amount',c?.amount??s.target,'type="number" min="0" max="1000000" step="any" required'):''}${area('Opmerking','note',c?.note??'',300)}<div class="actions"><button class="primary">Check-in opslaan</button>${c?btn('exec-clear-'+h.id,'Check-in verwijderen'):''}${btn('exec-back','Annuleren')}</div></form></article>`;}
 if(ui.screen==='history'&&h){const days=Array.from({length:31},(_,i)=>addDays(day,-i));return base+`<article class="panel">${btn('exec-back','← Naar gewoontes','quiet')}<h2>${esc(h.title)} · historie</h2><p>31 dagen tot en met ${dateBE(day)}. Selecteer een eerdere einddatum om verder terug te kijken.</p>${dateNav(day,today)}<div class="exec-history">${days.map(d=>{const r=habitDay(h,d,today),prog=periodProgress(h,d,today);return `<div class="exec-history-row"><span>${dateBE(d)}</span>${badge(r.status)}<span>${r.entry?.state==='done'&&r.schedule?.quantitative?esc(r.entry.amount+' '+r.schedule.unit):''}${prog?' '+prog.done+'/'+prog.target+' periode':''}</span>${r.schedule?.state==='active'&&d<=today?btn('exec-logday-'+d+'-'+h.id,'Wijzig','quiet'):''}</div>`;}).join('')}</div></article><article class="panel"><h2>Schemahistorie</h2>${h.schedules.map(s=>`<p>${dateBE(s.from)} · ${esc(scheduleText(s))}</p>`).join('')}</article>`;}
 const links=habitIndex(p),mode=ui.habitMode??'day';
 const domains=p.mandala.domains.map((d,i)=>[d.id,d.title||`Domein ${i+1}`]);
 const choices=[['','Alle levensdomeinen'],...domains,['other','Zonder levensdomein']];
 if(ui.domain){
  const habits=p.execution.habits.filter(h=>ui.domain==='other'?!h.goalIds.length:links(h).some(g=>g.domainId===ui.domain));
  p={...p,execution:{...p.execution,habits}};
 }
 const toolbar=`<div class="compact-toolbar"><div class="exec-tabs">${[['day','Dag'],['week','Week'],['all','Beheer']].map(([v,t])=>btn('exec-hmode-'+v,t,mode===v?'primary':'secondary')).join('')}</div>${btn('exec-habit-new','+ Gewoonte','primary')}</div>
 ${mode!=='all'?dateNav(day,today,mode==='week'):''}
 <div class="habit-filters">
  <input id="habit-search" type="search" aria-label="Zoek gewoonte of doel" placeholder="Zoek gewoonte of doel…" value="${esc(ui.habitQuery??'')}">
  <select id="habit-domain" aria-label="Levensdomein">${choices.map(([id,title])=>`<option value="${id}" ${ui.domain===id?'selected':''}>${esc(title)}</option>`).join('')}</select>
  ${mode==='day'?`<label class="check-label"><input id="habit-hide-done" type="checkbox" ${ui.hideDone?'checked':''}> Verberg voltooid</label>`:''}
 </div>
 <div id="habit-results" role="status" hidden></div>`;
 const body=mode==='day'?dailyList(p,ui,day,today,links):mode==='week'?matrix(p,day,today,links,ui.domain):`<section class="compact-list">${['active','paused','archived','future'].map(state=>{const hs=p.execution.habits.filter(h=>(scheduleAt(h,today)?.state??'future')===state);return hs.length?`<details class="manage-group" ${state==='active'?'open':''}><summary>${HABIT_STATES[state]??'Toekomstig'} (<span data-count>${hs.length}</span>)</summary>${domainGroups(p,hs,ui.domain).map(g=>`<div class="compact-group"><div class="group-label" ${domainAccent([g.key])}>${esc(g.name)}</div>${g.items.map(h=>`<div class="compact-row" ${rowData(h,links)}><div class="row-text"><strong>${esc(h.title)}</strong><small>${esc(scheduleText(h.schedules.at(-1)))}</small></div>${menu([btn('exec-habit-'+h.id,'Bewerken / pauzeren / archiveren','quiet'),btn('exec-history-'+h.id,'Historie','quiet')])}</div>`).join('')}</div>`).join('')}</details>`:'';}).join('')||'<p class="compact-empty">Nog geen gewoontes.</p>'}</section>`;
 return base+toolbar+body;

}
function dateNav(day,today,week=false){return `<form id="habit-date" class="exec-date compact-date"><div class="actions">${btn(week?'exec-weekprev':'exec-prev','←')}${btn('exec-today','Vandaag')}${(week?weekDays(day).at(-1)<today:day<today)?btn(week?'exec-weeknext':'exec-next','→'):''}</div>${week?`<span>${dateBE(weekDays(day)[0])} – ${dateBE(weekDays(day)[6])}</span>`:dateInput('Datum','day',day,true)}${week?'':'<button class="secondary">Tonen</button>'}</form>`;}
function actionRow(p,a,today){return `<div class="compact-row action-row" ${domainAccent(a.goalIds)}>${a.status!=='archived'?`<button type="button" class="habit-check check-${a.status==='completed'?'done':'pending'}" data-action="exec-complete-${a.id}" aria-label="${esc((a.status==='completed'?'Heropen ':'Afronden ')+a.title)}">${a.status==='completed'?'✓':'○'}</button>`:''}<div class="row-text"><strong>${esc(a.title)}</strong><small>${esc(PRIORITIES[a.priority])}${a.plannedDate?' · '+dateBE(a.plannedDate):''}${a.deadline?' · deadline '+dateBE(a.deadline):''}</small>${a.subtasks.length?`<details class="inline-subtasks"><summary>${a.subtasks.filter(t=>t.done).length}/${a.subtasks.length} subtaken</summary>${a.subtasks.map(t=>`<button class="subtask ${t.done?'done':''}" type="button" data-action="exec-sub-${a.id}-${t.id}" aria-pressed="${t.done}">${t.done?'☑':'☐'} ${esc(t.title)}</button>`).join('')}</details>`:''}</div><span class="goal-status ${overdue(a,today)?'exec-missed':''}">${overdue(a,today)?'Te laat':ACTION_STATES[a.status]}</span>${menu([btn('exec-action-'+a.id,'Bewerken / details','quiet'),btn('exec-archive-'+a.id,a.status==='archived'?'Heropenen':'Archiveren','quiet')])}</div>`;}
const GROUPS={all:'Alle acties',inbox:'Inbox',today:'Vandaag',week:'Deze week',later:'Later',waiting:'Wachtend',completed:'Afgerond',archived:'Archief'};
export function renderActions(p,ui,today=localDate()){
 const a=p.execution.actions.find(x=>x.id===ui.id),base=header('Acties','Maak concrete stappen en plan wanneer je ze uitvoert.');
 if(ui.screen==='edit'){return base+`<article class="panel development-editor">${btn('exec-back','← Naar acties','quiet')}<h2>${a?'Actie bewerken':'Nieuwe actie'}</h2><form id="action-form" data-id="${a?.id??'new'}">${input('Naam','title',a?.title??'','required maxlength="120"')}${area('Notities','notes',a?.notes??'',2000)}${goals(p,a?.goalIds??ui.goalIds??[])}<div class="form-grid">${select('Status','status',ACTION_STATES,a?.status??'inbox')}${select('Prioriteit','priority',PRIORITIES,a?.priority??'none')}${dateInput('Geplande uitvoerdatum','plannedDate',a?.plannedDate)}${dateInput('Deadline','deadline',a?.deadline)}</div>${area('Subtaken (één per regel)','subtasks',a?.subtasks.map(x=>x.title).join('\n')??'',6500)}<div class="actions"><button class="primary">Opslaan</button>${btn('exec-back','Annuleren')}</div></form></article>`;}
 const f=ui.filter??{group:'today'},items=filterActions(p,f,today);return base+`<div class="section-title"><h2>Mijn acties</h2>${btn('exec-action-new','+ Actie','primary')}</div><div class="exec-tabs">${Object.entries(GROUPS).map(([v,t])=>btn('exec-group-'+v,t+' ('+filterActions(p,{group:v},today).length+')',f.group===v?'primary':'secondary')).join('')}</div><form id="action-filter" class="panel"><div class="form-grid">${input('Zoeken','q',f.q??'','maxlength="120"')}${select('Prioriteit','priority',{'':'Alle',...PRIORITIES},f.priority??'')}${select('Doel','goalId',{'':'Alle',...Object.fromEntries(allGoals(p).filter(g=>g.title).map(g=>[g.id,g.number+' '+g.title]))},f.goalId??'')}</div><div class="actions"><button class="secondary">Filteren</button>${btn('exec-filter-reset','Reset')}</div></form><div class="compact-list">${items.map(a=>actionRow(p,a,today)).join('')||'<p class="compact-empty">Geen acties in deze weergave.</p>'}</div>`;
}
export function dailyHabitGroups(p,today=localDate()){
 const {open,flex,optional,done,reached}=habitBuckets(p.execution.habits,today,today);
 return {open:[...open,...flex],optional,finished:[...done,...reached],done,reached};
}
export function renderExecutionDaily(p,today=localDate(),quickAction=''){
 const {open,optional,done,reached}=dailyHabitGroups(p,today);
 const options={ui:{},day:today,today,links:habitIndex(p),dated:true};
 const a=filterActions(p,{group:'today'},today);
 const preview=open.slice(0,5);
 const extra=open.length-preview.length;
 return `<section class="compact-dashboard">
 <div class="compact-toolbar"><h2>Gewoontes <small>${done.length} gedaan</small></h2>${btn('nav-habits','Alle gewoontes','quiet')}</div>
 <div class="compact-list">
  ${preview.map(h=>habitRow(h,today,today,options)).join('')||'<p class="compact-empty">Geen openstaande gewoontes voor vandaag.</p>'}
  ${extra?`<div class="compact-empty">Nog ${extra} open of flexibel</div>`:''}
  ${habitSection('home-optional','Vrijblijvend',optional,false,options)}
  ${habitSection('home-reached','Week- of maanddoel · periodedoel bereikt',reached,false,options)}
  ${habitSection('home-done','Gedaan',done,false,options)}
 </div><div class="compact-toolbar"><h2>Acties <small>${a.length}</small></h2>${btn('nav-actions','Alle acties','quiet')}</div>${quickAction}<div class="compact-list">${a.map(x=>actionRow(p,x,today)).join('')||'<p class="compact-empty">Geen openstaande acties voor vandaag.</p>'}</div></section>`;}
export function renderGoalExecution(p,id){const h=p.execution.habits.filter(x=>x.goalIds.includes(id)),a=p.execution.actions.filter(x=>x.goalIds.includes(id));return `<article class="panel"><h2>Gewoontes & acties</h2><p>${h.length} gekoppelde gewoontes · ${a.length} gekoppelde acties</p>${h.map(x=>`<p>${esc(x.title)} · ${btn('exec-goto-habit-'+x.id,'Bekijk','quiet')}</p>`).join('')}${a.map(x=>`<p>${esc(x.title)} · ${btn('exec-goto-action-'+x.id,'Bekijk','quiet')}</p>`).join('')}<div class="actions">${btn('exec-new-for-goal-'+id,'+ Actie','primary')}${btn('exec-new-habit-for-goal-'+id,'+ Gewoonte')}</div></article>`;}
