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
const header=(title,extra="")=>`<div class="page-title title-line"><h1>${esc(title)}</h1>${extra}</div>`;
const goals=(p,ids)=>`<details class="goal-picker" ${ids.length?'open':''}><summary>Gekoppelde doelen (${ids.length} geselecteerd)</summary><input type="search" class="goal-search" placeholder="Zoek een subdoel" aria-label="Zoek een subdoel"><fieldset class="exec-goals"><legend>Optioneel · meerdere mogelijk</legend>${allGoals(p).filter(g=>g.title&&(g.status!=='archived'||ids.includes(g.id))).map(g=>`<label class="check-label"><input type="checkbox" name="goalIds" value="${g.id}" ${ids.includes(g.id)?'checked':''}> ${g.number} · ${esc(g.title)}${g.status==='archived'?' (archief)':''}</label>`).join('')||'<small>Vul eerst doelen in de Mandala in, of maak een losse gewoonte of actie.</small>'}</fieldset></details>`;
const goalLabels=(p,ids)=>allGoals(p).filter(g=>ids.includes(g.id)).map(g=>`<span class="exec-tag">${esc(g.number+' '+g.title)}</span>`).join('');
const statusText={done:'Gedaan',partial:'Gedeeltelijk',skipped:'Overgeslagen',missed:'Gemist',pending:'Nog te doen',future:'Gepland','not-planned':'Niet ingepland',optional:'Vrijblijvend',quota:'Periode-doel'};
const badge=(s)=>`<span class="goal-status exec-${s}">${esc(statusText[s]??s)}</span>`;
const scheduleText=s=>s?.metric==='total'?HABIT_STATES[s.state]+' · '+s.target+' '+s.unit+' per '+PERIODS[s.frequency]:s?.metric==='sessions'?HABIT_STATES[s.state]+' · '+s.count+' × ≥ '+s.target+' '+s.unit+' per '+PERIODS[s.frequency]:!s?'Nog niet gestart':`${HABIT_STATES[s.state]} · ${s.frequency==='weekdays'?s.days.map(x=>['Ma','Di','Wo','Do','Vr','Za','Zo'][x-1]).join(', '):['weekly','monthly','quarterly','interval'].includes(s.frequency)?FREQUENCIES[s.frequency].replace('X',s.count):FREQUENCIES[s.frequency]}${s.quantitative?' · '+s.target+' '+s.unit:''}`;
const menu=items=>`<details class="row-menu"><summary aria-label="Meer opties" title="Meer opties">⋯</summary><div class="row-menu-items">${items.join('')}</div></details>`;
export const weekDays=day=>{const weekday=(new Date(day+'T00:00:00Z').getUTCDay()+6)%7;return Array.from({length:7},(_,i)=>addDays(day,i-weekday));};
// Simple check-ins can be undone directly; preserve quantities, notes and explicit missed/skipped states.
export function quickKind(h,day,today){const r=habitDay(h,day,today);if(day>today||r.schedule?.state!=='active'||!habitRelevant(h,day))return null;if(!r.schedule.quantitative&&!r.entry)return 'quick';if(!r.schedule.quantitative&&r.entry?.state==='done'&&r.entry.amount===1&&!r.entry.note)return 'undo';return 'check';}
export function habitControl(h,day,today,dated=false){const r=habitDay(h,day,today),k=quickKind(h,day,today),symbol=day>today?'·':({done:'✓',partial:'½',skipped:'↷',missed:'–',pending:'○',quota:'○',optional:'○',future:'·','not-planned':'·'}[r.status]??'·');const label=`${h.title} · ${dateBE(day)} · ${statusText[r.status]}${k==='quick'?' · afvinken':k==='undo'?' · ongedaan maken':k==='check'?' · aanpassen':''}`;const action=k==='check'?(dated?'exec-logday-'+day+'-'+h.id:'exec-check-'+h.id):k==='quick'||k==='undo'?(dated?'exec-day-'+day+'-'+h.id:'exec-'+k+'-'+h.id):'';return action?`<button type="button" class="habit-check check-${day>today?'future':r.status}" data-action="${action}" aria-label="${esc(label)}" title="${esc(label)}">${symbol}</button>`:`<span class="habit-check check-${day>today?'future':r.status}" title="${esc(label)}" aria-label="${esc(label)}">${symbol}</span>`;}
function habitIndex(p){
 const goals=new Map(allGoals(p).map(g=>[g.id,g]));
 return h=>h.goalIds.map(id=>goals.get(id)).filter(Boolean);
}
function rowData(h,links){
 const names=links(h).flatMap(g=>[g.number,g.title,g.domainTitle]);
 return `${domainAccent(h.goalIds)} data-habit-row="${esc(h.id)}" data-name="${esc([h.title,opt(h).routine,...names].join(' '))}"`;
}
function pauseButton(h,today){
 const last=h.schedules.at(-1);
 if(last.from>today||last.state==='archived')return '';
 return btn('rt-pause-'+h.id,last.state==='paused'?'Hervatten':'Pauzeren','quiet');
}
function habitRow(h,day,today,{dated=false,links}){
 const r=habitDay(h,day,today),s=r.schedule,pr=periodProgress(h,day,today);
 const canEdit=s?.state==='active'&&day<=today;
 const check=dated?'exec-logday-'+day+'-'+h.id:'exec-check-'+h.id;
 const info=[routineLabel(h),s?.quantitative?esc((r.entry?r.entry.amount+' / ':'')+s.target+' '+s.unit):'',
  r.entry?.note?esc(r.entry.note):'',r.status==='skipped'||r.status==='missed'&&r.entry?statusText[r.status]:''].filter(Boolean);
 return `<div class="compact-row habit-row" ${rowData(h,links)}>
  ${habitControl(h,day,today,dated)}
  <div class="row-text"><button type="button" class="row-title" data-action="${canEdit?check:'exec-history-'+h.id}">${esc(h.title)}</button>
   ${info.length?`<small>${info.join(' · ')}</small>`:''}</div>
  ${pr?`<span class="quota-label ${pr.status==='done'?'quota-done':''}" title="${dateBE(pr.from)} – ${dateBE(pr.to)}">${pr.done}/${pr.target} ${PERIODS[s.frequency]}</span>`:''}
  ${menu([btn('exec-habit-'+h.id,'Bewerken','quiet'),pauseButton(h,today),...(canEdit?[btn(check,'Check-in / notitie','quiet')]:[]),btn('rt-inspect-'+h.id,'Statistieken','quiet'),btn('exec-history-'+h.id,'Historie','quiet')])}
 </div>`;
}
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
 const routines=day===today?[...new Set(open.map(h=>opt(h).routine).filter(Boolean))]:[];
 const options={ui,day,today,links};
 const part=nowPart(),sorted=ordered(open);
 const grouped=sorted.some(h=>opt(h).part!=='free'||opt(h).favorite);
 const simple=!grouped&&open.length<=5;
 const sections=(simple?sorted.map(h=>habitRow(h,day,today,options)).join(''):grouped?
  [ 'favorite',part,'free',...Object.keys(PARTS).filter(k=>k!==part&&k!=='free')].map(k=>
   habitSection(k,k==='favorite'?'★ Favorieten':PARTS[k],sorted.filter(h=>(opt(h).favorite?'favorite':opt(h).part)===k),['favorite',part,'free'].includes(k),options)).join('')
  :domainGroups(p,open,ui.domain).map(g=>habitSection(g.key,g.name,g.items,true,options)).join(''))
  +habitSection('optional','Vrijblijvend',optional,false,options)
  +habitSection('recorded','Overgeslagen of gemist',recorded,false,options)
  +(ui.hideDone?'':habitSection('done','Gedaan',done,false,options));
 return `<div class="compact-toolbar habit-stats"><strong>${open.length} open · ${done.length} gedaan${open.some(h=>opt(h).minutes)?' · '+open.reduce((n,h)=>n+opt(h).minutes,0)+' min gepland':''}</strong>
  ${!simple&&sections?btn('exec-fold','Alles inklappen','quiet'):''}</div>
  ${routines.length?`<div class="habit-options"><select id="start-routine" aria-label="Start dagroutine">
    <option value="">Start dagroutine…</option>${routines.map(name=>`<option>${esc(name)}</option>`).join('')}
  </select></div>`:''}
  <section class="compact-list">${sections||'<p class="compact-empty">Geen gewoontes in deze weergave.</p>'}</section>`;
}
function matrix(p,day,today,links,domain){const days=weekDays(day),items=p.execution.habits.filter(h=>days.some(d=>habitRelevant(h,d)));return `<div class="matrix-wrap"><table class="habit-matrix"><thead><tr><th>Gewoonte</th>${days.map((d,i)=>`<th class="${d===today?'matrix-today':''}">${['Ma','Di','Wo','Do','Vr','Za','Zo'][i]}<small>${d.slice(8)}</small></th>`).join('')}<th>Periode</th></tr></thead>${domainGroups(p,items,domain).map(g=>`<tbody><tr class="matrix-group" ${domainAccent([g.key])}><th colspan="9">${esc(g.name)}</th></tr>${g.items.map(h=>{const ref=days.filter(d=>d<=today&&habitRelevant(h,d)).at(-1)??days.find(d=>habitRelevant(h,d));const pr=ref&&periodProgress(h,ref,today);return `<tr ${rowData(h,links)}><th>${esc(h.title)}<small>${esc(scheduleText(scheduleAt(h,ref)))}</small></th>${days.map(d=>`<td>${habitControl(h,d,today,true)}</td>`).join('')}<td>${pr?`${pr.done}/${pr.target}`:'—'}</td></tr>`;}).join('')}</tbody>`).join('')}</table></div><small class="matrix-legend">✓ Gedaan · ○ Open · ½ Gedeeltelijk · – Gemist · ↷ Overgeslagen · · Niet gepland/toekomstig. Klik op een beschikbare dag om te registreren.</small>`;}
function listTabs(prefix,options,active,mainCount){
 const buttons=Object.entries(options);
 return buttons.map(([id,label],i)=>`<button type="button" class="${id===active?'primary':'secondary'}${i>=mainCount?' wide-only':''}" aria-pressed="${id===active}" data-action="${prefix+id}">${esc(label)}</button>`).join('')+
  `<label class="compact-views">${buttons.slice(mainCount).some(([id])=>id===active)?'Meer •':'Meer ▾'}
   <select aria-label="Meer weergaven" id="list-view">
    <option value="" disabled ${buttons.slice(0,mainCount).some(([id])=>id===active)?'selected':''}>Kies weergave</option>
    ${buttons.slice(mainCount).map(([id,label])=>`<option value="${prefix+id}" ${active===id?'selected':''}>${esc(label)}</option>`).join('')}
   </select></label>`;
}
const modes={day:'Dag',week:'Week',month:'Maand',quarter:'Kwartaal',matrix:'Matrix',all:'Beheer'};
const frequencies={week:'weekly',month:'monthly',quarter:'quarterly'};
function periodNav(frequency,day,today){
 const {start,end}=periodBounds(frequency,day);
 const dates=[];
 for(let d=start;d<=end&&d<=today;d=addDays(d,1)){
  dates.push(`<option value="${d}" ${d===day?'selected':''}>${d===today?'Vandaag':dateBE(d)}</option>`);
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
   const range=active&&pr.to===end?'':pr.from===pr.to?dateBE(pr.from):dateBE(pr.from)+' – '+dateBE(pr.to);
   const entry=active?h.logs[day]:null;
   const info=[rest?'Rustdag':pace(h,ref,today),range,s.metric==='total'?'':s.quantitative?(entry?.amount?entry.amount+' / ':'')+s.target+' '+s.unit:'',entry?.note].filter(Boolean).join(' · ');
   const done=pr.status==='done';
   rows.push({done,title:h.title,html:`<div class="compact-row period-row" ${rowData(h,links)}>
    ${active?habitControl(h,day,today,true):'<span class="habit-check" title="Buiten dit schema">·</span>'}
    <div class="row-text">${active?btn('exec-logday-'+day+'-'+h.id,h.title,'row-title'):`<strong>${esc(h.title)}</strong>`}${info?`<small>${esc(info)}</small>`:''}
     <progress value="${Math.min(pr.done,pr.target)}" max="${pr.target}" aria-label="Voortgang ${esc(h.title)}"></progress></div>
    <span class="quota-label ${done?'quota-done':''}">${done?'✓ ':''}${pr.done}/${pr.target}${s.metric==='total'?' '+esc(s.unit):''}</span>
    ${menu([btn('exec-habit-'+h.id,'Bewerken','quiet'),pauseButton(h,today),...(active?[btn('exec-logday-'+day+'-'+h.id,'Check-in / notitie','quiet')]:[]),btn('rt-inspect-'+h.id,'Statistieken','quiet'),btn('exec-history-'+h.id,'Historie','quiet')])}
   </div>`});
  });
 }
 const done=rows.filter(r=>r.done).length;
 rows.sort((a,b)=>a.done-b.done||a.title.localeCompare(b.title,'nl'));
 return `${rows.length>1?`<div class="habit-stats"><strong>${done} van ${rows.length} behaald</strong></div>`:''}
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
     <small>${current?esc(scheduleText(current).split(' · ').slice(1).join(' · ')):''} ${opt(h).favorite?'★':''}</small>
     ${ui.density==='full'?`<small class="manage-columns"><span>${esc(opt(h).routine||'Geen routine')}</span><span>${PARTS[opt(h).part]}</span><span>${opt(h).minutes} min</span><span>${esc(links(h).map(g=>g.title).join(', ')||'Losse gewoonte')}</span></small>`:''}
     ${last.from>today?`<small>Vanaf ${dateBE(last.from)} · ${esc(scheduleText(last))}</small>`:''}
    </div>
    ${btn('exec-habit-'+h.id,'Bewerk','quiet')}
    ${menu([pauseButton(h,today),btn('rt-star-'+h.id,opt(h).favorite?'Favoriet uit':'★ Favoriet','quiet'),btn('rt-copy-'+h.id,'Dupliceren','quiet'),...(ui.orderBy==='manual'?[btn('rt-up-'+h.id,'Omhoog','quiet'),btn('rt-down-'+h.id,'Omlaag','quiet')]:[]),btn('rt-inspect-'+h.id,'Statistieken','quiet'),btn('exec-history-'+h.id,'Historie','quiet')])}
   </div>`).join('')}`).join('')}
  </details>`;
 }).join('');
 return ` <div class="manage-actions">
  <label class="check-label"><input id="manage-all" type="checkbox"> Alle zichtbare</label>
  <span id="manage-count" role="status">0 geselecteerd</span>
  <div id="manage-buttons" hidden>${btn('exec-state-paused','Pauzeer')}${btn('exec-state-active','Hervat')}${btn('exec-state-archived','Archiveer')}${bulkFields(p)}</div>
 </div><section class="compact-list">${list}</section>`;
}
function managePreferences(p,ui){
 const status=ui.manageStatus||'',period=ui.managePeriod||'';
 return `<details class="manage-prefs" data-ux-key="manage-preferences"><summary>Sortering, groepering en weergave</summary><div class="manage-filters">
 ${select('Sorteer op','orderBy',{title:'Naam',manual:'Eigen volgorde',part:'Dagdeel',level:'Prioriteit',minutes:'Duur',routine:'Routine',frequency:'Frequentie',goal:'Doel',domain:'Domein',state:'Status'},ui.orderBy??'title')}
 ${select('Volgorde','direction',{asc:'Oplopend',desc:'Aflopend'},ui.direction??'asc')}
 ${select('Groepeer binnen status','groupBy',{'':'Geen',routine:'Routine',part:'Dagdeel',frequency:'Frequentie',goal:'Eerste doel',domain:'Eerste domein'},ui.groupBy??'')}
 ${select('Weergave','density',{compact:'Compact',full:'Uitgebreid'},ui.density??'compact')}
 </div><small>Kies Eigen volgorde en sleep aan het handvat of gebruik het rijmenu.</small></details>
 <div class="manage-filters">
  ${select('Periode','managePeriod',{'':'Alle periodes',day:'Dag',week:'Week',month:'Maand',quarter:'Kwartaal'},period)}
  ${select('Status','manageStatus',{'':'Alle statussen',...HABIT_STATES,future:'Toekomstig'},status)}
 </div>
 ${btn('rt-budget',p.execution.available==null?'Beschikbare tijd instellen':p.execution.available+' min per dag wijzigen','text-link')}`;
}
function editorButtons(){
 return `<div class="actions"><button class="primary">Opslaan</button>${btn('exec-back','Annuleren','quiet')}</div>`;
}
export function renderHabits(p,ui,today=localDate()){
 const day=ui.day||today,h=p.execution.habits.find(x=>x.id===ui.id),base=header('Gewoontes',ui.screen?'':btn('exec-habit-new','+ Gewoonte','primary'));
 if(ui.screen==='edit'){
  const s=h?.schedules.at(-1)??{...defaultSchedule(),frequency:frequencies[ui.habitMode]??'daily'};
  return `<article class="simple-editor">
   <h1>${h?'Gewoonte bewerken':'Nieuwe gewoonte'}</h1>
   <form id="habit-form" data-id="${h?.id??'new'}">
    ${input('Naam','title',h?.title??'','required maxlength="120" placeholder="Bijv. Wandelen"')}
    ${select('Hoe vaak?','frequency',FREQUENCIES,s.frequency)}
    ${input('Aantal dagen','count',s.count,'type="number" min="1" max="365" step="1" required')}
    <fieldset class="exec-goals"><legend>Op welke dagen?</legend><div class="weekday-grid">${['Ma','Di','Wo','Do','Vr','Za','Zo'].map((n,i)=>`<label class="check-label"><input type="checkbox" name="days" value="${i+1}" ${s.days.includes(i+1)?'checked':''}>${n}</label>`).join('')}</div></fieldset>
    <details class="ux-disclosure more-fields" ${s.state!=='active'||s.from>today?'open':''}>
     <summary>Meer opties${s.quantitative?' · '+esc(s.target+' '+s.unit):''}</summary>
     ${select('Meetwijze','quantitative',{no:'Afvinken per dag',yes:'Minimum per dag',total:'Totaal per periode',sessions:'Minimum per sessie'},s.metric??(s.quantitative?'yes':'no'))}<div class="form-grid">${input('Doelhoeveelheid','target',s.target,'type="number" min="0.001" max="1000000" step="any" required')}${input('Eenheid (bv. km, minuten)','unit',s.unit,'maxlength="30"')}</div>
     ${select('Status','state',HABIT_STATES,s.state)}
     ${dateInput('Vanaf','from',h?s.from:today,true)}
     ${routineFields(p,h,s)}
     ${goals(p,h?.goalIds??ui.goalIds??[])}
     ${area('Notities','notes',h?.notes??'',1000)}
    </details>
    ${editorButtons()}
   </form></article>`;
 }
 if(ui.screen==='check'&&h){const s=scheduleAt(h,day),entries=sessions(h.logs[day]),idx=ui.session??0,c=entries[idx];if(!s||s.state!=='active')return base+btn('exec-back','Terug');return `<article class="simple-editor"><h1>${esc(h.title)}</h1><p class="muted">${day===today?'Vandaag':dateBE(day)}</p>${s.quantitative&&entries.length?`<div class="rt-line">${entries.map((x,i)=>btn('rt-session-'+i,'#'+(i+1)+' · '+x.amount+' '+s.unit,i===idx?'primary':'secondary')).join('')}${btn('rt-session-'+entries.length,'+ Sessie',idx===entries.length?'primary':'secondary')}</div>`:''}<form id="checkin-form" data-index="${idx}"  data-id="${h.id}">${s.quantitative?input('Hoeveelheid ('+esc(s.unit||'eenheden')+')','amount',c?.amount??(s.metric==='total'?'':s.target),'type="number" inputmode="decimal" min="0" max="1000000" step="any" required'):''}${select('Resultaat','state',CHECK_STATES,c?.state??'done')}${area('Opmerking','note',c?.note??'',300)}<div class="actions"><button class="primary">Opslaan</button>${c?btn('exec-clear-'+h.id,'Check-in verwijderen'):''}${btn('exec-back','Annuleren')}</div></form></article>`;}
 if(ui.screen==='history'&&h){const days=Array.from({length:31},(_,i)=>addDays(day,-i));return base+`<article class="panel">${btn('exec-back',ui.fromGoal?'← Naar doel':ui.fromPlan?'← Dagplanning':'← Naar gewoontes','quiet')}<h2>${esc(h.title)} · historie</h2><p>31 dagen tot en met ${dateBE(day)}. Selecteer een eerdere einddatum om verder terug te kijken.</p>${dateNav(day,today)}<div class="exec-history">${days.map(d=>{const r=habitDay(h,d,today),prog=periodProgress(h,d,today);return `<div class="exec-history-row"><span>${dateBE(d)}</span>${badge(r.status)}<span>${r.entry?.state==='done'&&r.schedule?.quantitative?esc(r.entry.amount+' '+r.schedule.unit):''}${prog?' '+prog.done+'/'+prog.target+' periode':''}</span>${r.schedule?.state==='active'&&d<=today?btn('exec-logday-'+d+'-'+h.id,'Wijzig','quiet'):''}</div>`;}).join('')}</div></article><article class="panel"><h2>Schemahistorie</h2>${h.schedules.map(s=>`<p>${dateBE(s.from)} · ${esc(scheduleText(s))}</p>`).join('')}</article>`;}
 const links=habitIndex(p),mode=ui.habitMode??'day';
 if(mode==='stats')return header('Statistieken')+btn('exec-hmode-day','← Gewoontes')+analytics(p,ui,today);
 const domains=p.mandala.domains.map((d,i)=>[d.id,d.title||`Domein ${i+1}`]);
 const choices=[['','Alle levensdomeinen'],...domains,['other','Zonder levensdomein']];
 if(ui.domain){
  const habits=p.execution.habits.filter(h=>ui.domain==='other'?!h.goalIds.length:links(h).some(g=>g.domainId===ui.domain));
  p={...p,execution:{...p.execution,habits}};
 }
 const frequency=frequencies[mode];
 const toolbar=`<div class="habit-tabs">${listTabs('exec-hmode-',{...modes,stats:'Statistieken'},mode,4)}</div>
 ${mode==='all'||mode==='matrix'?`<h2 class="compact-heading">${modes[mode]}</h2>`:''}
 <div class="habit-tools">
 ${mode==='all'?'':frequency?periodNav(frequency,day,today):dateNav(day,today,mode==='matrix')}</div>
 <details class="ux-disclosure filter-habits" data-ux-key="habit-filters">
 <summary>${mode==='all'?'Zoeken, filters en weergave':'Zoeken en filters'}<span class="filter-state" hidden> · actief</span></summary>
 <div class="habit-filters">

  <input id="habit-search" type="search" aria-label="Zoek gewoonte of doel" placeholder="Zoek gewoonte, routine of doel…" value="${esc(ui.habitQuery??'')}">
  <select id="habit-domain" aria-label="Levensdomein">${choices.map(([id,title])=>`<option value="${id}" ${ui.domain===id?'selected':''}>${esc(title)}</option>`).join('')}</select>
  ${mode==='day'||frequency?`<label class="check-label"><input id="habit-hide-done" type="checkbox" ${ui.hideDone?'checked':''}> Verberg voltooid</label>`:''}
 </div>
 ${mode==='all'?managePreferences(p,ui):''}
 <button type="button" class="quiet" data-action="rt-reset" hidden>Wis filters</button>
 </details>
 <div id="habit-results" role="status" hidden></div>`;
 const body=frequency?periodList(p,ui,day,today,links,frequency)
  :mode==='matrix'?matrix(p,day,today,links,ui.domain)
  :mode==='all'?management(p,ui,today,links):dailyList(p,ui,day,today,links);
 return base+toolbar+body;

}
function dateNav(day,today,week=false){
 const range=weekDays(day);
 return `<div class="pick-day">
  ${btn(week?'exec-weekprev':'exec-prev','←','quiet')}
  <label>${week?dateBE(range[0])+' – '+dateBE(range[6]):day===today?'Vandaag · '+dateBE(day):dateBE(day)}
   <input aria-label="Kies datum" type="date" id="plan-habit-date" max="${today}" value="${day}">
  </label>
  ${(week?range[6]<today:day<today)?btn(week?'exec-weeknext':'exec-next','→','quiet'):''}
  ${day===today?'':btn('exec-today','Vandaag','text-link')}
 </div>`;
}
export function plannerActions(a,today){
 if(['completed','archived'].includes(a.status))return '';
 const tomorrow=addDays(today,1);
 return `${a.plannedDate===today&&a.status!=='waiting'?'':btn('plan-move-'+today+'-'+a.id,'Vandaag','quiet')}
 ${a.plannedDate===tomorrow&&a.status!=='waiting'?'':btn('plan-move-'+tomorrow+'-'+a.id,'Morgen','quiet')}
 ${btn('plan-date-'+a.id,'Andere dag…','quiet')}
 ${a.plannedDate||a.status!=='inbox'?btn('plan-inbox-'+a.id,a.deadline?'Plandatum wissen':'Naar inbox','quiet'):''}`;
}
function actionRow(p,a,today){return `<div class="compact-row action-row" ${domainAccent(a.goalIds)}>${a.status!=='archived'?`<button type="button" class="habit-check check-${a.status==='completed'?'done':'pending'}" data-action="exec-complete-${a.id}" aria-label="${esc((a.status==='completed'?'Heropen ':'Afronden ')+a.title)}">${a.status==='completed'?'✓':'○'}</button>`:''}<div class="row-text"><button class="row-title" type="button" data-action="exec-action-${a.id}">${esc(a.title)}</button><small>${[a.priority!=='none'?PRIORITIES[a.priority]:'',a.plannedDate&&a.plannedDate!==a.deadline?dateBE(a.plannedDate):'',a.deadline?'Deadline '+dateBE(a.deadline):''].filter(Boolean).join(' · ')}</small>${a.subtasks.length?`<details class="inline-subtasks" data-ux-key="sub-${a.id}"><summary>${a.subtasks.filter(t=>t.done).length}/${a.subtasks.length} subtaken</summary>${a.subtasks.map(t=>`<button class="subtask ${t.done?'done':''}" type="button" data-action="exec-sub-${a.id}-${t.id}" aria-pressed="${t.done}">${t.done?'☑':'☐'} ${esc(t.title)}</button>`).join('')}</details>`:''}</div><span class="goal-status ${overdue(a,today)?'exec-missed':''}">${overdue(a,today)?'Te laat':a.status==='inbox'&&a.plannedDate?ACTION_STATES.planned:ACTION_STATES[a.status]}</span>${menu([plannerActions(a,today),btn('exec-archive-'+a.id,a.status==='archived'?'Heropenen':'Archiveren','quiet')])}</div>`;}
const GROUPS={today:'Vandaag',inbox:'Inbox',week:'Deze week',later:'Later',waiting:'Wachtend',completed:'Afgerond',archived:'Archief',all:'Alles'};
export function renderActions(p,ui,today=localDate()){
 const a=p.execution.actions.find(x=>x.id===ui.id),base=header('Acties',ui.screen?'':btn('exec-action-new','+ Actie','primary'));
 if(ui.screen==='edit'){
  const date=a?.plannedDate??(ui.filter?.group==='inbox'?'':today);
  const tomorrow=addDays(today,1);
  const when=[['','Inbox'],[today,'Vandaag'],[tomorrow,'Morgen'],['custom','Datum…']];
  const custom=!!date&&date!==today&&date!==tomorrow;
  return `<article class="simple-editor">
   <h1>${a?'Actie bewerken':'Nieuwe actie'}</h1>
   <form id="action-form" data-id="${a?.id??'new'}">
    ${input('Naam','title',a?.title??'','required maxlength="120" placeholder="Wat wil je doen?"')}
    <fieldset class="when"><legend>Wanneer?</legend>
     ${when.map(([value,label])=>`<label><input type="radio" name="when" value="${value}" ${value===(custom?'custom':date)?'checked':''}><span>${label}</span></label>`).join('')}
    </fieldset>
    <label class="chosen-date" ${custom?'':'hidden'}>Datum<input type="date" name="plannedDate" value="${date||today}" ${custom?'required':'disabled'}></label>
    <details class="ux-disclosure more-fields" ${a&&['waiting','archived','completed'].includes(a.status)?'open':''}>
     <summary>Meer opties${a?.deadline?' · Deadline '+dateBE(a.deadline):''}</summary>
     ${dateInput('Deadline','deadline',a?.deadline)}
     ${select('Status','status',ACTION_STATES,a?.status??(date?'planned':'inbox'))}
     ${select('Prioriteit','priority',PRIORITIES,a?.priority??'none')}
     ${goals(p,a?.goalIds??ui.goalIds??[])}
     ${area('Subtaken (één per regel)','subtasks',a?.subtasks.map(x=>x.title).join('\n')??'',6500)}
     ${area('Notities','notes',a?.notes??'',2000)}
    </details>
    ${editorButtons()}
   </form></article>`;
 }
 const f=ui.filter??{group:'today'},items=filterActions(p,f,today);
 if(['week','later'].includes(f.group)){
  const date=a=>[a.plannedDate,a.deadline].filter(Boolean).sort()[0];
  items.sort((a,b)=>date(a).localeCompare(date(b)));
 }
 const groups=Object.fromEntries(Object.entries(GROUPS).filter(([id])=>id!=='inbox').map(([v,t])=>[v,t+' ('+filterActions(p,{...f,group:v},today).length+')']));
 const primary=Object.keys(groups).slice(0,3).includes(f.group);
 const heading=f.group==='inbox'?header('Inbox',btn('exec-action-new','+ Actie','primary'))+
  '<p class="muted">Acties zonder datum of deadline. Kies een dag zodra je ze wilt inplannen.</p>':
  base+`<div class="exec-tabs">${listTabs('exec-group-',groups,f.group,3)}</div>
  ${primary?'':`<h2 class="compact-heading">${esc(groups[f.group])}</h2>`}`;
 return heading+`
 <form id="action-filter" class="panel"><div class="form-grid">${input('Zoeken','q',f.q??'','maxlength="120"')}${select('Prioriteit','priority',{'':'Alle',...PRIORITIES},f.priority??'')}${select('Doel','goalId',{'':'Alle',...Object.fromEntries(allGoals(p).filter(g=>g.title).map(g=>[g.id,g.number+' '+g.title]))},f.goalId??'')}</div><div class="actions"><button class="secondary">Filteren</button>${btn('exec-filter-reset','Reset')}</div></form><div class="compact-list">${items.map(a=>actionRow(p,a,today)).join('')||'<p class="compact-empty">Geen acties in deze weergave.</p>'}</div>`;
}
export function renderGoalExecution(p,id){
 const h=p.execution.habits.filter(x=>x.goalIds.includes(id)),a=p.execution.actions.filter(x=>x.goalIds.includes(id));
 const active=h.filter(x=>scheduleAt(x,localDate())?.state==='active');
 const open=a.filter(x=>!['completed','archived'].includes(x.status));
 const row=x=>`<div class="plan-row"><button type="button" class="plan-name" data-action="exec-goto-${x.schedules?'habit':'action'}-${x.id}">${esc(x.title)}
 <small>${x.schedules?esc(scheduleText(scheduleAt(x,localDate()))):ACTION_STATES[x.status]+(x.plannedDate?' · '+dateBE(x.plannedDate):'')}</small></button><span aria-hidden="true">›</span></div>`;
 const other=[...a.filter(x=>!open.includes(x)),...h.filter(x=>!active.includes(x))];
 const summary=goalSummary(p,id);
 return `<section class="day-section linked-steps">
  <div class="section-line"><h2>Acties</h2>${btn('exec-new-for-goal-'+id,'+ Actie','text-link')}</div>
  ${open.map(row).join('')}
  <div class="section-line"><h2>Gewoontes</h2>${btn('exec-new-habit-for-goal-'+id,'+ Gewoonte','text-link')}</div>
  ${active.map(row).join('')}
  ${other.length||summary?`<details class="day-fold"><summary>Activiteit en eerdere stappen</summary>${other.map(row).join('')}${summary}</details>`:''}
 </section>`;
}
