import {PARTS,LEVELS,PERIODS,habitOptions,nowPart,habitDay,habitRelevant,scheduleAt,periodProgress,addDays,editHabit,logHabit,localDate,filterActions} from './execution.js';
import {dateBE} from './model.js';
export const opt=h=>habitOptions(h.options);
const dayIndex=d=>(new Date(d+'T00:00:00Z').getUTCDay()+6)%7;
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const button=(a,t,c='secondary')=>`<button type="button" class="${c}" data-action="${a}">${esc(t)}</button>`;
const choices=(key,values,val)=>`<select name="${key}">${Object.entries(values).map(([v,t])=>`<option value="${esc(v)}" ${v===val?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
const names=['Ma','Di','Wo','Do','Vr','Za','Zo'];
export function routineFields(p,h,s){
 const o=opt(h??{});
 return `<details class="ux-disclosure"><summary>Routine, dagdeel en prioriteit</summary>
 <label>Routine<input list="routine-names" name="routine" maxlength="60" placeholder="Bijv. Voor het werk" value="${esc(o.routine)}"></label>
 <datalist id="routine-names">${routines(p).map(x=>`<option value="${esc(x)}"></option>`).join('')}</datalist>
 <label>Dagdeel${choices('part',PARTS,o.part)}</label><label>Prioriteit${choices('level',LEVELS,o.level)}</label>
 <label>Minuten per keer<input type="number" min="0" max="1440" name="minutes" value="${o.minutes}"></label>
 <label class="check-label"><input type="checkbox" name="favorite" ${o.favorite?'checked':''}>Favoriet</label></details>
 <fieldset id="rest-days"><legend>Vaste rustdagen (optioneel)</legend><div class="weekday-grid">${names.map((n,i)=>`<label class="check-label"><input type="checkbox" name="rest" value="${i+1}" ${s.rest?.includes(i+1)?'checked':''}>${n}</label>`).join('')}</div></fieldset>`;
}
export const routines=p=>[...new Set(p.execution.habits.map(h=>h.options?.routine).filter(Boolean))].sort();
export function ordered(habits,part=nowPart()){
 const rank=h=>Number(!h.options?.favorite)*4+(h.options?.part===part?0:!h.options?.part||h.options.part==='free'?1:2);
 return [...habits].sort((a,b)=>rank(a)-rank(b));
}
export function pace(h,d,today){
 const s=scheduleAt(h,d),pr=periodProgress(h,d,today);
 if(!pr)return '';
 if(pr.status==='done')return 'Behaald';
 if(pr.to<today)return 'Niet behaald';
 let total=0,left=0;
 for(let x=pr.from;x<=pr.to;x=addDays(x,1)){
  if(s.rest?.includes(dayIndex(x)+1))continue;
  total++;
  if(x>=today&&(s.metric||habitDay(h,x,today).status!=='done'))left++;
 }
 if(!left||(!s.metric&&pr.target-pr.done>left))return 'Niet haalbaar volgens planning';
 const elapsed=Math.max(0,total-left);
 return pr.done<Math.floor(pr.target*elapsed/total)||(!s.metric&&pr.target-pr.done===left)?'Aandacht nodig':'Op schema';
}
export function todayList(p,day,essential=false){
 return ordered(p.execution.habits.filter(h=>{
  if(!habitRelevant(h,day)||essential&&h.options?.level!=='essential')return false;
  const r=habitDay(h,day,day);
  return ['pending','partial','quota'].includes(r.status)&&periodProgress(h,day,day)?.status!=='done';
 }));
}
export function completeRoutine(p,ids,day){
 const wanted=new Set(ids);
 for(const h of todayList(p,day)){
  if(!wanted.has(h.id)||h.logs[day]||scheduleAt(h,day).quantitative)continue;
  p=logHabit(p,h.id,day,{state:'done',amount:1,note:''});
 }
 return p;
}
export function updateMany(p,ids,changes,today=localDate()){
 const selected=new Set(ids);
 const habits=p.execution.habits.map(h=>{
  if(!selected.delete(h.id))return h;
  const options=habitOptions({...opt(h),...changes.options});
  if(!changes.frequency&&!changes.resume)return {...h,options};
  const s=h.schedules.at(-1),from=h.logs[today]?addDays(today,1):today;
  if(s.from>today||s.state!=='active')throw Error('Kies alleen actieve gewoontes zonder toekomstige wijziging.');
  let schedule={...s};
  if(changes.resume){
   if(changes.resume<=from)throw Error('De hervatdatum moet na de eerste pauzedag liggen.');
   schedule.state='paused';
  }else{
   if(s.metric)throw Error('Pas cumulatieve en sessiedoelen afzonderlijk aan om de meetwijze te behouden.');
   schedule={...s,frequency:changes.frequency,count:changes.count,days:changes.days??[],rest:[]};
  }
  let next=editHabit(p,h.id,{...h,options,schedule,from},undefined,today).execution.habits.find(x=>x.id===h.id);
  if(changes.resume)next={...next,schedules:[...next.schedules,{...s,from:changes.resume}]};
  return next;
 });
 if(selected.size)throw Error('Onbekende selectie.');
 return {...p,execution:{...p.execution,habits},updatedAt:new Date().toISOString()};
}
export function moveHabit(p,id,before){
 const habits=[...p.execution.habits],i=habits.findIndex(h=>h.id===id);
 if(i<0||id===before)return p;
 const [h]=habits.splice(i,1);
 const j=habits.findIndex(x=>x.id===before);
 habits.splice(j<0?habits.length:j,0,h);
 return {...p,execution:{...p.execution,habits},updatedAt:new Date().toISOString()};
}

// Count fixed days and closed quota periods separately. Open periods do not lower consistency.
export function series(h,end,n=730){
 const rows=[];
 for(let i=n-1;i>=0;i--){
  const day=addDays(end,-i),s=scheduleAt(h,day);
  const row={day,value:null,amount:h.logs[day]?.amount??0};
  if(s?.state==='active'){
   const r=habitDay(h,day,end);
   row.hit=r.status==='done';
   if(PERIODS[s.frequency]){
    const next=addDays(day,1);
    const boundary=s.frequency==='weekly'?dayIndex(day)===6:s.frequency==='monthly'?next.slice(5,7)!==day.slice(5,7):['01-01','04-01','07-01','10-01'].includes(next.slice(5));
    if(boundary||scheduleAt(h,next)!==s)row.value=Number(periodProgress(h,day,end).status==='done');
   }else if(s.frequency!=='optional'&&habitRelevant(h,day))row.value=Number(row.hit);
  }
  rows.push(row);
 }
 return rows;
}
function rate(rows){
 const counted=rows.filter(r=>r.value!==null);
 return counted.length?Math.round(100*counted.reduce((n,x)=>n+x.value,0)/counted.length):null;
}
const pct=n=>n===null?'—':n+'%';
export function stats(h,day){
 const rows=series(h,day),windows=[7,30,90,365].map(n=>({n,score:rate(rows.slice(-n)),previous:rate(rows.slice(-2*n,-n))}));
 let streak=0,best=0;
 for(const r of rows){
  if(r.value===null)continue;
  if(r.value)best=Math.max(best,++streak);
  else if(r.day!==day)streak=0;
 }
 return {rows,windows,streak,best};
}
export function analytics(p,ui,today){
 const habits=p.execution.habits,h=habits.find(x=>x.id===ui.inspect)??habits[0];
 if(!h)return '<p>Voeg eerst een gewoonte toe.</p>';
 const {rows,windows,streak,best}=stats(h,today),recent=rows.slice(-90);
 const scores=habits.filter(x=>scheduleAt(x,today)?.state==='active').map(x=>({h:x,score:rate(series(x,today,90))})).filter(x=>x.score!==null).sort((a,b)=>a.score-b.score);
 const days=names.map((name,i)=>({name,score:rate(recent.filter(r=>dayIndex(r.day)===i&&!PERIODS[scheduleAt(h,r.day)?.frequency]))})).filter(x=>x.score!==null).sort((a,b)=>b.score-a.score);
 const peak=Math.max(0,...recent.map(r=>r.amount));
 return `<article class="panel insights"><label>Gewoonte${choices('inspect',Object.fromEntries(habits.map(x=>[x.id,x.title])),h.id)}</label>
 <h2>${pct(windows[2].score)} · laatste 90 dagen</h2>
 <div class="insight-grid">${windows.map(w=>`<div>${w.n} dagen<strong>${pct(w.score)}</strong><small>Vorige ${pct(w.previous)}</small></div>`).join('')}</div>
 <p>Reeks ${streak} · langste reeks ${best} in twee jaar</p>
 <small>Per geplande dag of afgesloten periode. Vrijblijvende en gepauzeerde dagen tellen niet mee. Een open dag onderbreekt je reeks pas morgen.</small>
 <h3>Registraties · 90 dagen</h3><div class="heat" style="--offset:${dayIndex(recent[0].day)+1}">${recent.map(r=>`<i class="${r.hit?'hit':r.amount?'some':r.value===0&&r.day!==today?'miss':''}" title="${dateBE(r.day)} · ${r.amount}"></i>`).join('')}</div>
 <small>Paars geregistreerd · lila gedeeltelijk · oranje doel gemist · grijs overige</small>
 ${days.length?`<p>Beste dag ${days[0].name} ${pct(days[0].score)} · laagste ${days.at(-1).name} ${pct(days.at(-1).score)}</p>`:''}
 ${h.schedules.at(-1).quantitative?`<h3>Hoeveelheid per dag</h3><div class="bars">${recent.map(r=>`<i style="height:${100*r.amount/(peak||1)}%" title="${dateBE(r.day)} · ${r.amount}"></i>`).join('')}</div><small>Piek ${peak} · eenheid volgens dagschema</small>`:''}
 <h3>Gemiddelde per domein · 90 dagen</h3>${p.mandala.domains.map(d=>{
 const values=scores.filter(x=>d.goals.some(g=>x.h.goalIds.includes(g.id)));
 return values.length?`<p>${esc(d.title)} · ${Math.round(values.reduce((n,x)=>n+x.score,0)/values.length)}%</p>`:'';
 }).join('')}
 <h3>Laagste consistentie</h3>${scores.filter(x=>x.score<100).slice(0,5).map(x=>button('rt-inspect-'+x.h.id,x.h.title+' · '+x.score+'%','quiet')).join('')||'Geen achterstand'}
 <p>Gemiddeld ${Math.round(habits.reduce((n,x)=>n+Object.entries(x.logs).reduce((sum,[d,c])=>sum+(d>=recent[0].day&&d<=today?(c.sessions??[c]).filter(v=>v.state==='done').length:0),0)*opt(x).minutes,0)/90)} min per dag geschat over alle gewoontes.</p></article>`;
}

export function launchpad(p,ui,today){
 const active=todayList(p,today),todo=active.filter(h=>!ui.light||opt(h).level==='essential');
 const fixed=todo.filter(h=>!PERIODS[scheduleAt(h,today).frequency]);
 const warnings=todo.filter(h=>PERIODS[scheduleAt(h,today).frequency]&&pace(h,today,today)!=='Op schema');
 const planned=[...fixed,...warnings];
 const minutes=planned.reduce((t,h)=>t+opt(h).minutes,0),budget=p.execution.available;
 const cycle=p.cycles.items.find(x=>x.status==='active');
 const present=new Set(todo.map(h=>h.options?.routine));
 const groups=routines(p).filter(v=>present.has(v));
 const done=p.execution.habits.filter(h=>(!ui.light||opt(h).level==='essential')&&habitDay(h,today,today).status==='done'&&!PERIODS[scheduleAt(h,today).frequency]).length;
 return `<section class="launch">
 <div class="rt-line"><strong>${PARTS[nowPart()]} · ${fixed.length} dagtaken open</strong>
 ${button('rt-focus','Start focus','primary')}</div>
 <progress aria-label="Dagvoortgang" value="${done}" max="${done+fixed.length||1}"></progress>
 <div class="rt-line"><small>${minutes} min gepland${budget!=null?' · '+budget+' min vrij':''}${minutes>budget?' · '+(minutes-budget)+' min te veel':''}${planned.some(h=>!opt(h).minutes)?' · deels zonder tijd':''}</small>
 ${button('rt-budget','Tijd instellen','quiet')}</div>
 <div class="rt-line">${button('rt-light',ui.light?'Drukke dag aan · toon alles':'Drukke dag',ui.light?'primary':'secondary')}
 ${groups.length?`<select aria-label="Start routine" id="start-routine"><option value="">Start routine…</option>${groups.map(g=>`<option value="${esc(g)}">${esc(g)}</option>`).join('')}</select>`:''}</div>
 ${ui.light?'<small>Alleen essentiële gewoontes. Je planning blijft intact.</small>':''}
 ${warnings.length?`<details class="rt-attention" ${warnings.length<=3?'open':''}><summary>${warnings.length} periodedoelen vragen aandacht</summary>${warnings.map(h=>button('exec-logday-'+today+'-'+h.id,h.title+' · '+pace(h,today,today),'quiet')).join('')}</details>`:''}
 ${cycle?`<div class="cycle-mini">${button('nav-cycles',cycle.title,'quiet')}<small>${dateBE(cycle.start)} – ${dateBE(addDays(cycle.start,89))}</small><progress max="90" value="${Math.max(0,Math.min(90,1+(Date.parse(today)-Date.parse(cycle.start))/86400000))}"></progress></div>`:''}
 </section>`;
}
export function queue(p,ui,group=''){
 const today=localDate();
 const habits=todayList(p,today,ui.light).filter(h=>!group||opt(h).routine===group);
 const actions=group?[]:filterActions(p,{group:'today'},today);
 return {group,day:today,ids:[...habits,...actions].map(h=>h.id),index:0};
}
export function focusView(p,f){
 const id=f.ids[f.index],h=p.execution.habits.find(x=>x.id===id),a=p.execution.actions.find(x=>x.id===id);
 const s=h&&scheduleAt(h,f.day);
 return `<article class="panel focus-view"><div class="rt-line"><strong>${esc(f.group||'Focus')}</strong>${button('rt-exit','Sluiten','quiet')}</div>
 <progress max="${f.ids.length||1}" value="${f.index}"></progress>
 <small>${f.index} van ${f.ids.length} doorlopen</small>
 ${h||a?`<h1>${esc((h??a).title)}</h1><p>${esc((h??a).notes)}</p>
 ${h?`<small>${opt(h).minutes||'—'} min · ${esc(s?.unit)}</small>`:''}
 <div class="rt-line">${button('rt-next','Overslaan')}${button('rt-step',s?.quantitative||h?.logs[f.day]?'Registreren':'Gedaan','primary')}</div>
 ${f.group?button('rt-complete','Resterende eenvoudige stappen afvinken','quiet'):''}`:`<h2>${f.ids.length?'Einde van de lijst':'Geen open taken'}</h2>${button('rt-exit','Terug naar Vandaag','primary')}`}</article>`;
}
export function routineLabel(h){
 const o=opt(h);
 return [o.favorite?'★':'',o.routine,o.part==='free'?'':PARTS[o.part],o.level==='standard'?'':LEVELS[o.level],o.minutes?o.minutes+' min':''].filter(Boolean).map(esc).join(' · ');
}
export function lastTouch(p,id){
 const dates=[];
 for(const h of p.execution.habits)if(h.goalIds.includes(id))for(const [d,c] of Object.entries(h.logs))if(c.state==='done')dates.push(d);
 for(const a of p.execution.actions)if(a.goalIds.includes(id)&&a.completedAt)dates.push(a.completedAt.slice(0,10));
 for(const m of p.achievements.milestones)if(m.goalIds.includes(id)){
  if(m.completedDate)dates.push(m.completedDate);
  for(const x of m.measurements??[])if(x.date)dates.push(x.date);
 }
 const principles=p.development.principles.filter(x=>x.goalId===id);
 for(const r of p.reflections.entries)if(!r.archived&&(r.goalIds?.includes(id)||r.principles.some(v=>principles.some(x=>x.id===v.id))))dates.push(r.date);
 return dates.sort().at(-1);
}
export function attentionMark(p,id){
 const d=lastTouch(p,id);
 return !d?'geen':d>=addDays(localDate(),-29)?'recent':'ouder';
}
export function goalSummary(p,id){
 const habits=p.execution.habits.filter(x=>x.goalIds.includes(id)),principles=p.development.principles.filter(x=>x.goalId===id&&!x.archived);
 const cycle=p.cycles.items.find(x=>x.status==='active'&&x.goalIds.includes(id));
 const refs=p.reflections.entries.filter(x=>!x.archived&&(x.goalIds?.includes(id)||x.principles.some(v=>principles.some(y=>y.id===v.id))));
 return `<article class="panel"><h2>Activiteit · ${dateBE(lastTouch(p,id))}</h2>
 ${habits.map(h=>button('rt-inspect-'+h.id,h.title+' · '+pct(rate(series(h,localDate(),90)))+' in 90 dagen','quiet')).join('')}
 ${cycle?`<p>${esc(cycle.title)} · ${dateBE(cycle.start)} – ${dateBE(addDays(cycle.start,89))}</p><progress aria-label="Cyclusdagen" max="90" value="${Math.max(0,Math.min(90,1+(Date.parse(localDate())-Date.parse(cycle.start))/86400000))}"></progress>${button('nav-cycles','Bekijk cyclus')}`:''}
 ${principles.map(x=>`<p>${esc(x.statement)}</p>`).join('')}
 ${refs.length?'<h3>Gekoppelde reflecties</h3>'+refs.map(x=>button('reflect-open-'+x.id,dateBE(x.date),'quiet')).join(''):''}</article>`;
}
export function bulkFields(p){
 return `<details class="bulk-fields"><summary>Meer bewerkingen</summary>
 <label>Routine<input id="multi-routine" maxlength="60" list="known-routines" placeholder="Leeg om los te koppelen"></label>
 <datalist id="known-routines">${routines(p).map(x=>`<option value="${esc(x)}"></option>`).join('')}</datalist>
 ${button('rt-group','Routine toepassen')}
 <label>Frequentie${choices('multiFrequency',{daily:'Dagelijks',weekdays:'Vaste weekdagen',weekly:'Per week',monthly:'Per maand',quarterly:'Per kwartaal',interval:'Interval',optional:'Vrijblijvend'},'daily')}</label>
 <label>Aantal dagen of interval<input id="multi-count" type="number" min="1" max="365" value="1"></label>
 <div class="weekday-grid">${names.map((n,i)=>`<label class="check-label"><input type="checkbox" name="multiDays" value="${i+1}">${n}</label>`).join('')}</div>
 ${button('rt-frequency','Frequentie toepassen')}
 <label>Hervatten op<input id="resume-date" type="date"></label>${button('rt-resume','Pauzeren tot deze datum')}</details>`;
}
export function manageGroups(p,ui,items,links){
 const groups=new Map();
 function value({h,current,last},key){
  const o=opt(h),g=links(h)[0],s=current??last;
  return ({title:h.title,part:PARTS[o.part],routine:o.routine,level:LEVELS[o.level],minutes:o.minutes,goal:g?.title,domain:g?.domainTitle,frequency:s.frequency,state:current?.state??'future'})[key]??'';
 }
 const sort=ui.orderBy??'title';
 if(sort!=='manual')items.sort((a,b)=>String(value(a,sort)).localeCompare(String(value(b,sort)),'nl',{numeric:true})*(ui.direction==='desc'?-1:1));
 for(const item of items){
  const k=ui.groupBy?value(item,ui.groupBy):'';
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(item);
 }
 return [...groups];
}


export function evening(p,today){
 const tomorrow=addDays(today,1);
 const actions=filterActions(p,{group:'all'},today).filter(a=>!['completed','archived'].includes(a.status)&&(a.plannedDate===tomorrow||a.deadline===tomorrow));
 const habits=p.execution.habits.filter(h=>habitRelevant(h,tomorrow)&&!PERIODS[scheduleAt(h,tomorrow).frequency]&&scheduleAt(h,tomorrow).frequency!=='optional');
 return `<details class="panel dashboard-details"><summary>Dag afsluiten · morgen ${habits.length} gewoontes en ${actions.length} acties</summary>
 <p>${habits.reduce((n,h)=>n+opt(h).minutes,0)} min aan ingeplande gewoontes met tijdsduur</p>
 ${actions.map(a=>button('exec-goto-action-'+a.id,a.title,'quiet')).join('')}
 <div class="rt-line">${button('quick-reflection','Reflecteer op vandaag','primary')}${button('exec-action-new','Actie plannen')}</div></details>`;
}
