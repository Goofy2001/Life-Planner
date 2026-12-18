import {routineFields,ordered,routineLabel,analytics,pace,opt,bulkFields,manageGroups,goalSummary} from './routines.js';
import {PARTS,nowPart,sessions} from './execution.js';
import {domainAccent} from './mandala.js';
import {allGoals,PRIORITIES} from './goals.js';
import {PERIODS,periodBounds,habitModeFor,FREQUENCIES,HABIT_STATES,ACTION_STATES,CHECK_STATES,defaultSchedule,scheduleAt,habitDay,periodProgress,habitRelevant,localDate,addDays,filterActions,overdue} from './execution.js';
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
const scheduleText=s=>s?.metric==='total'?HABIT_STATES[s.state]+' · '+s.target+' '+s.unit+' per '+PERIODS[s.frequency]:s?.metric==='sessions'?HABIT_STATES[s.state]+' · '+s.count+' × ≥ '+s.target+' '+s.unit+' per '+PERIODS[s.frequency]:!s?'Nog niet gestart':`${HABIT_STATES[s.state]} · ${s.frequency==='weekdays'?s.days.map(x=>['Ma','Di','Wo','Do','Vr','Za','Zo'][x-1]).join(', '):['weekly','monthly','quarterly','interval'].includes(s.frequency)?FREQUENCIES[s.frequency].replace('X',s.count):FREQUENCIES[s.frequency]}${s.quantitative?' · '+s.target+' '+s.unit:''}`;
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
function habitRow(h,day,today,{dated=false,links}){const r=habitDay(h,day,today),pr=periodProgress(h,day,today),canEdit=r.schedule?.state==='active'&&day<=today;return `<div class="compact-row habit-row" ${rowData(h,links)}>${habitControl(h,day,today,dated)}<div class="row-text"><strong>${esc(h.title)}</strong><small>${routineLabel(h)||esc(scheduleText(r.schedule))}${r.entry&&r.schedule?.quantitative?' · '+esc(r.entry.amount+' '+r.schedule.unit):''}${r.entry?.note?' · '+esc(r.entry.note):''}</small></div><div class="row-meta">${pr?`<span class="quota-label ${pr.status==='done'?'quota-done':''}" title="${dateBE(pr.from)} – ${dateBE(pr.to)}">${pr.done}/${pr.target} ${PERIODS[r.schedule.frequency]}</span>`:''}${badge(r.status)}</div>${menu([...(canEdit?[btn(dated?'exec-logday-'+day+'-'+h.id:'exec-check-'+h.id,'Check-in / notitie','quiet')]:[]),btn('rt-inspect-'+h.id,'Statistieken','quiet'),btn('exec-history-'+h.id,'Historie','quiet'),btn('exec-habit-'+h.id,'Bewerken / pauzeren / archiveren','quiet')])}</div>`;}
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
 const daily=p.execution.habits.filter(h=>habitModeFor(scheduleAt(h,day)?.frequency)==='day');
 const {open,optional,recorded,done}=habitBuckets(daily,day,today);
 const options={ui,day,today,links};
 const part=nowPart(),sorted=ordered(open);
 const grouped=sorted.some(h=>opt(h).part!=='free'||opt(h).favorite);
 const sections=(grouped?
  [ 'favorite',part,'free',...Object.keys(PARTS).filter(k=>k!==part&&k!=='free')].map(k=>
   habitSection(k,k==='favorite'?'★ Favorieten':PARTS[k],sorted.filter(h=>(opt(h).favorite?'favorite':opt(h).part)===k),['favorite',part,'free'].includes(k),options)).join('')
  :domainGroups(p,open,ui.domain).map(g=>habitSection(g.key,g.name,g.items,true,options)).join(''))
  +habitSection('optional','Vrijblijvend',optional,false,options)
  +habitSection('recorded','Overgeslagen of gemist',recorded,false,options)
  +(ui.hideDone?'':habitSection('done','Gedaan',done,false,options));
 return `<div class="compact-toolbar habit-stats"><strong>${open.length} open · ${done.length} gedaan</strong>
  ${sections?btn('exec-fold','Alles inklappen','quiet'):''}</div>
  <section class="compact-list">${sections||'<p class="compact-empty">Geen gewoontes in deze weergave.</p>'}</section>`;
}
function matrix(p,day,today,links,domain){const days=weekDays(day),items=p.execution.habits.filter(h=>days.some(d=>habitRelevant(h,d)));return `<div class="matrix-wrap"><table class="habit-matrix"><thead><tr><th>Gewoonte</th>${days.map((d,i)=>`<th class="${d===today?'matrix-today':''}">${['Ma','Di','Wo','Do','Vr','Za','Zo'][i]}<small>${d.slice(8)}</small></th>`).join('')}<th>Periode</th></tr></thead>${domainGroups(p,items,domain).map(g=>`<tbody><tr class="matrix-group" ${domainAccent([g.key])}><th colspan="9">${esc(g.name)}</th></tr>${g.items.map(h=>{const ref=days.filter(d=>d<=today&&habitRelevant(h,d)).at(-1)??days.find(d=>habitRelevant(h,d));const pr=ref&&periodProgress(h,ref,today);return `<tr ${rowData(h,links)}><th>${esc(h.title)}<small>${esc(scheduleText(scheduleAt(h,ref)))}</small></th>${days.map(d=>`<td>${habitControl(h,d,today,true)}</td>`).join('')}<td>${pr?`${pr.done}/${pr.target}`:'—'}</td></tr>`;}).join('')}</tbody>`).join('')}</table></div><small class="matrix-legend">✓ Gedaan · ○ Open · ½ Gedeeltelijk · – Gemist · ↷ Overgeslagen · · Niet gepland/toekomstig. Klik op een beschikbare dag om te registreren.</small>`;}
const modes={day:'Dag',week:'Week',month:'Maand',quarter:'Kwartaal',matrix:'Matrix',all:'Beheer'};
const frequencies={week:'weekly',month:'monthly',quarter:'quarterly'};
function periodNav(frequency,day,today){
 const {start,end}=periodBounds(frequency,day);
 const dates=[];
 for(let d=start;d<=end&&d<=today;d=addDays(d,1)){
  dates.push(`<option value="${d}" ${d===day?'selected':''}>${dateBE(d)}${d===today?' · vandaag':''}</option>`);
 }
 const title=frequency==='quarterly'?'K'+Math.ceil(Number(day.slice(5,7))/3)+' · '+day.slice(0,4)
  :frequency==='monthly'?new Intl.DateTimeFormat('nl-BE',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(start))
  :dateBE(start)+' – '+dateBE(end);
 return `<div class="period-nav">
  <button type="button" class="secondary" data-action="exec-period-${addDays(start,-1)}" aria-label="Vorige ${PERIODS[frequency]}">←</button>
  <strong>${title}</strong>
  <button type="button" class="secondary" data-action="exec-period-${addDays(end,1)}" aria-label="Volgende ${PERIODS[frequency]}" ${end>=today?'disabled':''}>→</button>
  ${day===today?'':btn('exec-today','Vandaag','quiet')}
 </div>
 <label class="period-date">Afvinken op <select id="period-day">${dates.join('')}</select></label>`;
}
function periodList(p,ui,day,today,links,frequency){
 const {start,end}=periodBounds(frequency,day);
 const rows=[];
 // A change of schedule splits a period. Show each segment with its own progress.
 for(const h of p.execution.habits){
  h.schedules.forEach((s,i)=>{
   if(s.state!=='active'||s.frequency!==frequency||s.from>end||h.schedules[i+1]?.from<=start)return;
   const ref=s.from>start?s.from:start;
   const pr=periodProgress(h,ref,today);
   const rest=day>=pr.from&&day<=pr.to&&!habitRelevant(h,day);
   const active=day>=pr.from&&day<=pr.to&&!rest;
   const range=pr.from!==start||pr.to!==end?dateBE(pr.from)+' – '+dateBE(pr.to):'';
   const entry=active?h.logs[day]:null;
   const info=[rest?'Rustdag':pace(h,ref,today),range,s.metric==='total'?s.unit:s.quantitative?(entry?.amount?entry.amount+' / ':'')+s.target+' '+s.unit:'',entry?.note].filter(Boolean).join(' · ');
   const done=pr.status==='done';
   rows.push({done,title:h.title,html:`<div class="compact-row period-row" ${rowData(h,links)}>
    ${active?habitControl(h,day,today,true):'<span class="habit-check" title="Buiten dit schema">·</span>'}
    <div class="row-text"><strong>${esc(h.title)}</strong>${info?`<small>${esc(info)}</small>`:''}
     <progress value="${Math.min(pr.done,pr.target)}" max="${pr.target}" aria-label="Voortgang ${esc(h.title)}"></progress></div>
    <span class="quota-label ${done?'quota-done':''}">${done?'✓ ':''}${pr.done}/${pr.target}</span>
    ${menu([...(active?[btn('exec-logday-'+day+'-'+h.id,'Check-in / notitie','quiet')]:[]),btn('rt-inspect-'+h.id,'Statistieken','quiet'),btn('exec-history-'+h.id,'Historie','quiet'),btn('exec-habit-'+h.id,'Bewerken','quiet')])}
   </div>`});
  });
 }
 const done=rows.filter(r=>r.done).length;
 rows.sort((a,b)=>a.done-b.done||a.title.localeCompare(b.title,'nl'));
 return `<div class="habit-stats"><strong>Doelen behaald · ${done}/${rows.length}</strong></div>
 <section class="compact-list">${rows.filter(r=>!ui.hideDone||!r.done).map(r=>r.html).join('')}</section>`;
}
function management(p,ui,today,links){
 const status=ui.manageStatus||'',period=ui.managePeriod||'';
 const groups={active:[],paused:[],future:[],archived:[]};
 for(const h of p.execution.habits){
  const current=scheduleAt(h,today),last=h.schedules.at(-1),state=current?.state??'future';
  if(status&&status!==state||period&&period!==habitModeFor((current??last).frequency))continue;
  groups[state].push({h,current,last});
 }
 const list=Object.entries(groups).sort(([a],[b])=>ui.orderBy==='state'?a.localeCompare(b)*(ui.direction==='desc'?-1:1):0).map(([state,items])=>{
  if(!items.length)return '';
  const grouped=manageGroups(p,ui,items,links);
  return `<details class="manage-group" ${state==='active'||status?'open':''}>
   <summary>${HABIT_STATES[state]??'Toekomstig'} (<span data-count>${items.length}</span>)</summary>
   ${grouped.map(([label,rows])=>`${ui.groupBy?`<h4 class="group-label">${esc(ui.groupBy==='frequency'?FREQUENCIES[label]:label)||'Zonder groep'}</h4>`:''}${rows.map(({h,current,last})=>`<div data-move="${h.id}" class="compact-row manage-row" ${rowData(h,links)}>
    ${ui.orderBy==='manual'?`<button class="drag-handle quiet" draggable="true" aria-label="Versleep ${esc(h.title)}">⠿</button>`:''}
    <input type="checkbox" class="manage-check"  value="${h.id}" aria-label="Selecteer ${esc(h.title)}" ${last.from>today?'disabled title="Bewerk het toekomstige schema afzonderlijk"':''}>
    <div class="row-text"><strong>${esc(h.title)}</strong>
     <small>${esc(scheduleText(current))} ${opt(h).favorite?'★':''}</small>
     ${ui.density==='full'?`<small class="manage-columns"><span>${esc(opt(h).routine||'Geen routine')}</span><span>${PARTS[opt(h).part]}</span><span>${opt(h).minutes} min</span><span>${esc(links(h).map(g=>g.title).join(', ')||'Losse gewoonte')}</span></small>`:''}
     ${last.from>today?`<small>Vanaf ${dateBE(last.from)} · ${esc(scheduleText(last))}</small>`:''}
    </div>
    ${btn('rt-inline-'+h.id,'Bewerk','quiet')}
    ${menu([btn('rt-star-'+h.id,opt(h).favorite?'Favoriet uit':'★ Favoriet','quiet'),btn('rt-copy-'+h.id,'Dupliceren','quiet'),...(ui.orderBy==='manual'?[btn('rt-up-'+h.id,'Omhoog','quiet'),btn('rt-down-'+h.id,'Omlaag','quiet')]:[]),btn('rt-inspect-'+h.id,'Statistieken','quiet'),btn('exec-history-'+h.id,'Historie','quiet'),btn('exec-habit-'+h.id,'Bewerken / pauzeren / archiveren','quiet')])}
   </div>`).join('')}`).join('')}
  </details>`;
 }).join('');
 return `<details class="manage-prefs"><summary>Sortering, groepering en weergave</summary><div class="manage-filters">
 ${select('Sorteer op','orderBy',{title:'Naam',manual:'Eigen volgorde',part:'Dagdeel',level:'Prioriteit',minutes:'Duur',routine:'Routine',frequency:'Frequentie',goal:'Doel',domain:'Domein',state:'Status'},ui.orderBy??'title')}
 ${select('Volgorde','direction',{asc:'Oplopend',desc:'Aflopend'},ui.direction??'asc')}
 ${select('Groepeer binnen status','groupBy',{'':'Geen',routine:'Routine',part:'Dagdeel',frequency:'Frequentie',goal:'Eerste doel',domain:'Eerste domein'},ui.groupBy??'')}
 ${select('Weergave','density',{compact:'Compact',full:'Uitgebreid'},ui.density??'compact')}
 </div><small>Kies Eigen volgorde en sleep aan het handvat of gebruik het rijmenu.</small></details>
 <div class="manage-filters">
  ${select('Periode','managePeriod',{'':'Alle periodes',day:'Dag',week:'Week',month:'Maand',quarter:'Kwartaal'},period)}
  ${select('Status','manageStatus',{'':'Alle statussen',...HABIT_STATES,future:'Toekomstig'},status)}
 </div>
 <div class="manage-actions">
  <label class="check-label"><input id="manage-all" type="checkbox"> Alle zichtbare</label>
  <span id="manage-count" role="status">0 geselecteerd</span>
  <div id="manage-buttons" hidden>${btn('exec-state-paused','Pauzeer')}${btn('exec-state-active','Hervat')}${btn('exec-state-archived','Archiveer')}${bulkFields(p)}</div>
 </div><section class="compact-list">${list}</section>`;
}
export function renderHabits(p,ui,today=localDate()){
 const day=ui.day||today,h=p.execution.habits.find(x=>x.id===ui.id),base=header('Gewoontes','Kies een periode om je doelen af te vinken. In de matrix zie je alle gewoontes per dag.');
 if(ui.screen==='edit'){const s=h?.schedules.at(-1)??{...defaultSchedule(),frequency:frequencies[ui.habitMode]??'daily'};return base+`<article class="panel development-editor">${btn('exec-back','← Naar gewoontes','quiet')}<h2>${h?'Gewoonte bewerken':'Nieuwe gewoonte'}</h2><form id="habit-form" data-id="${h?.id??'new'}">${input('Naam','title',h?.title??'','required maxlength="120"')}${area('Notities','notes',h?.notes??'',1000)}${goals(p,h?.goalIds??ui.goalIds??[])}<div class="form-grid">${select('Frequentie','frequency',FREQUENCIES,s.frequency)}${select('Status','state',HABIT_STATES,s.state)}${dateInput('Schema geldig vanaf','from',h?s.from:today,true)}${input('Aantal dagen','count',s.count,'type="number" min="1" max="365" step="1" required')}</div><fieldset class="exec-goals"><legend>Vaste weekdagen (alleen indien gekozen)</legend><div class="weekday-grid">${['Ma','Di','Wo','Do','Vr','Za','Zo'].map((n,i)=>`<label class="check-label"><input type="checkbox" name="days" value="${i+1}" ${s.days.includes(i+1)?'checked':''}>${n}</label>`).join('')}</div></fieldset>${routineFields(p,h,s)}${select('Meetwijze','quantitative',{no:'Afvinken per dag',yes:'Minimum per dag',total:'Totaal per periode',sessions:'Minimum per sessie'},s.metric??(s.quantitative?'yes':'no'))}<div class="form-grid">${input('Doelhoeveelheid','target',s.target,'type="number" min="0.001" max="1000000" step="any" required')}${input('Eenheid (bv. km, minuten)','unit',s.unit,'maxlength="30"')}</div><p class="muted">Bij een schemawijziging schuift een oude ingangsdatum automatisch op naar vandaag, of naar morgen als je vandaag al hebt ingecheckt. Je kunt zelf een latere datum kiezen. Een totaal telt alle hoeveelheden op. Bij een sessiedoel moet elke sessie apart het minimum halen.</p><div class="actions"><button class="primary">Opslaan</button>${btn('exec-back','Annuleren')}</div></form></article>`;}
 if(ui.screen==='check'&&h){const s=scheduleAt(h,day),entries=sessions(h.logs[day]),idx=ui.session??0,c=entries[idx];if(!s||s.state!=='active')return base+btn('exec-back','Terug');return base+`<article class="panel development-editor">${btn('exec-back','← Terug','quiet')}<h2>${esc(h.title)}</h2><p>${dateBE(day)} · ${esc(scheduleText(s))}</p>${s.quantitative&&entries.length?`<div class="rt-line">${entries.map((x,i)=>btn('rt-session-'+i,'#'+(i+1)+' · '+x.amount+' '+s.unit,i===idx?'primary':'secondary')).join('')}${btn('rt-session-'+entries.length,'+ Sessie',idx===entries.length?'primary':'secondary')}</div>`:''}<form id="checkin-form" data-index="${idx}"  data-id="${h.id}">${select('Resultaat','state',CHECK_STATES,c?.state??'done')}${s.quantitative?input('Hoeveelheid ('+esc(s.unit||'eenheden')+')','amount',c?.amount??(s.metric==='total'?'':s.target),'type="number" min="0" max="1000000" step="any" required'):''}${area('Opmerking','note',c?.note??'',300)}<div class="actions"><button class="primary">Check-in opslaan</button>${c?btn('exec-clear-'+h.id,'Check-in verwijderen'):''}${btn('exec-back','Annuleren')}</div></form></article>`;}
 if(ui.screen==='history'&&h){const days=Array.from({length:31},(_,i)=>addDays(day,-i));return base+`<article class="panel">${btn('exec-back','← Naar gewoontes','quiet')}<h2>${esc(h.title)} · historie</h2><p>31 dagen tot en met ${dateBE(day)}. Selecteer een eerdere einddatum om verder terug te kijken.</p>${dateNav(day,today)}<div class="exec-history">${days.map(d=>{const r=habitDay(h,d,today),prog=periodProgress(h,d,today);return `<div class="exec-history-row"><span>${dateBE(d)}</span>${badge(r.status)}<span>${r.entry?.state==='done'&&r.schedule?.quantitative?esc(r.entry.amount+' '+r.schedule.unit):''}${prog?' '+prog.done+'/'+prog.target+' periode':''}</span>${r.schedule?.state==='active'&&d<=today?btn('exec-logday-'+d+'-'+h.id,'Wijzig','quiet'):''}</div>`;}).join('')}</div></article><article class="panel"><h2>Schemahistorie</h2>${h.schedules.map(s=>`<p>${dateBE(s.from)} · ${esc(scheduleText(s))}</p>`).join('')}</article>`;}
 const links=habitIndex(p),mode=ui.habitMode??'day';
 if(mode==='stats')return header('Statistieken','Bekijk je consistentie en evolutie.')+btn('exec-hmode-day','← Gewoontes')+analytics(p,ui,today);
 const domains=p.mandala.domains.map((d,i)=>[d.id,d.title||`Domein ${i+1}`]);
 const choices=[['','Alle levensdomeinen'],...domains,['other','Zonder levensdomein']];
 if(ui.domain){
  const habits=p.execution.habits.filter(h=>ui.domain==='other'?!h.goalIds.length:links(h).some(g=>g.domainId===ui.domain));
  p={...p,execution:{...p.execution,habits}};
 }
 const frequency=frequencies[mode];
 const toolbar=`<div class="habit-tabs">${Object.entries(modes).map(([v,t])=>`<button type="button" class="${mode===v?'primary':'secondary'}" aria-pressed="${mode===v}" data-action="exec-hmode-${v}">${t}</button>`).join('')}</div>
 <div class="habit-tools"><div class="rt-line">${btn('exec-habit-new','+ Gewoonte','primary')}${btn('exec-hmode-stats','Statistieken','quiet')}</div>
 ${mode==='all'?'':frequency?periodNav(frequency,day,today):dateNav(day,today,mode==='matrix')}</div>
 <div class="habit-filters">
  <input id="habit-search" type="search" aria-label="Zoek gewoonte of doel" placeholder="Zoek gewoonte of doel…" value="${esc(ui.habitQuery??'')}">
  <select id="habit-domain" aria-label="Levensdomein">${choices.map(([id,title])=>`<option value="${id}" ${ui.domain===id?'selected':''}>${esc(title)}</option>`).join('')}</select>
  ${mode==='day'||frequency?`<label class="check-label"><input id="habit-hide-done" type="checkbox" ${ui.hideDone?'checked':''}> Verberg voltooid</label>`:''}
 </div>
 ${ui.domain||ui.hideDone||mode==='all'&&(ui.managePeriod||ui.manageStatus)?btn('rt-reset','Wis filters','quiet'):''}
 <div id="habit-results" role="status" hidden></div>`;
 const body=frequency?periodList(p,ui,day,today,links,frequency)
  :mode==='matrix'?matrix(p,day,today,links,ui.domain)
  :mode==='all'?management(p,ui,today,links):dailyList(p,ui,day,today,links);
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
 const {open,optional,done,reached}=habitBuckets(p.execution.habits,today,today);
 const daily=h=>habitModeFor(scheduleAt(h,today)?.frequency)==='day';
 return {open:open.filter(daily),optional,finished:[...done,...reached],done:done.filter(daily)};
}
export function renderExecutionDaily(p,today=localDate(),quickAction=''){
 const {open,optional,done}=dailyHabitGroups(p,today);
 const periods=Object.entries(frequencies).map(([mode,freq])=>{
  const items=p.execution.habits.filter(h=>scheduleAt(h,today)?.frequency===freq&&habitRelevant(h,today));
  if(!items.length)return '';
  const count=items.filter(h=>periodProgress(h,today,today).status==='done').length;
  return btn('exec-hmode-'+mode,modes[mode]+' '+count+'/'+items.length,'secondary');
 }).join('');
 const options={ui:{},day:today,today,links:habitIndex(p),dated:true};
 const a=filterActions(p,{group:'today'},today);
 const preview=ordered(open).slice(0,5);
 const extra=open.length-preview.length;
 return `<section class="compact-dashboard">
 <div class="compact-toolbar"><h2>Gewoontes <small>${done.length} gedaan</small></h2>${btn('nav-habits','Alle gewoontes','quiet')}</div>
 <div class="compact-list">
  ${preview.map(h=>habitRow(h,today,today,options)).join('')||'<p class="compact-empty">Geen openstaande gewoontes voor vandaag.</p>'}
  ${extra?`<div class="compact-empty">Nog ${extra} open</div>`:''}
  ${habitSection('home-optional','Vrijblijvend',optional,false,options)}
  ${periods?`<div class="home-periods"><small>Doelen behaald</small>${periods}</div>`:''}
  ${habitSection('home-done','Gedaan',done,false,options)}
 </div><div class="compact-toolbar"><h2>Acties <small>${a.length>3?'3 van '+a.length:a.length}</small></h2>${btn('nav-actions','Alle acties','quiet')}</div>${quickAction}<div class="compact-list">${a.slice(0,3).map(x=>actionRow(p,x,today)).join('')||'<p class="compact-empty">Geen openstaande acties voor vandaag.</p>'}</div></section>`;}
export function renderGoalExecution(p,id){const h=p.execution.habits.filter(x=>x.goalIds.includes(id)),a=p.execution.actions.filter(x=>x.goalIds.includes(id));return goalSummary(p,id)+`<article class="panel"><h2>Gewoontes & acties</h2><p>${h.length} gekoppelde gewoontes · ${a.length} gekoppelde acties</p>${h.map(x=>`<p>${esc(x.title)} · ${btn('exec-goto-habit-'+x.id,'Bekijk','quiet')}</p>`).join('')}${a.map(x=>`<p>${esc(x.title)} · ${ACTION_STATES[x.status]} · ${btn('exec-goto-action-'+x.id,'Bekijk','quiet')}</p>`).join('')}<div class="actions">${btn('exec-new-for-goal-'+id,'+ Actie','primary')}${btn('exec-new-habit-for-goal-'+id,'+ Gewoonte')}</div></article>`;}
