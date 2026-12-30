import {cycleDay,cycleEnd} from './cycles.js';
import {goalSteps,taskDate} from './planner.js';
import {localDate} from './execution.js';
import {renderGoalExecution} from './execution-view.js';
import {domainAccent} from './mandala.js';
import {STATUSES,PRIORITIES,goalDetails,findGoal,allGoals,filterGoals,filterPrinciples,dailyPrinciple} from './goals.js';
import {dateBE} from './model.js';
import {DOMAIN_COLORS} from './mandala.js';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const btn=(a,t,c='secondary')=>`<button type="button" class="${c}" data-action="${a}">${t}</button>`;
const opts=(entries,v)=>entries.map(([k,t])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(t)}</option>`).join('');
const select=(label,name,entries,v)=>`<label>${label}<select name="${name}">${opts(entries,v)}</select></label>`;
const input=(label,name,value,extra='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
const area=(label,name,value,max)=>`<label>${label}<textarea name="${name}" maxlength="${max}" rows="3">${esc(value)}</textarea></label>`;
const header=title=>`<div class="page-title"><h1>${esc(title)}</h1></div>`;
const status=g=>`<span class="goal-status status-${g.status}">${STATUSES[g.status]}</span>`;
const named=p=>allGoals(p).filter(g=>g.title.trim());
const goalOptions=p=>named(p).map(g=>[g.id,`${g.number} · ${g.title}${g.status==='archived'?' (archief)':''}`]);
function history(items,render){return `<article class="panel"><h2>Wijzigingsgeschiedenis <small>(${items.length})</small></h2>${items.length?`<p>Vorige versies, meest recente eerst. De datum is het moment waarop deze versie werd vervangen.</p><div class="version-list">${[...items].reverse().map(x=>`<details><summary>${dateBE(x.at)} · ${esc(new Date(x.at).toLocaleTimeString('nl-BE',{hour:'2-digit',minute:'2-digit'}))}</summary>${render(x)}</details>`).join('')}</div>`:'<p>Nog geen eerdere versies.</p>'}</article>`;}
const goalHistory=x=>`<dl><dt>Titel</dt><dd>${esc(x.title)}</dd><dt>Beschrijving</dt><dd>${esc(x.description||'—')}</dd><dt>Status</dt><dd>${STATUSES[x.status]}</dd><dt>Prioriteit</dt><dd>${PRIORITIES[x.priority]}</dd><dt>Doeldatum</dt><dd>${dateBE(x.targetDate)}</dd><dt>Situatie</dt><dd>${esc(x.situation||'—')}</dd><dt>Motivatie</dt><dd>${esc(x.motivation||'—')}</dd><dt>Notities</dt><dd>${esc(x.notes||'—')}</dd></dl>`;
const principleHistory=(p,x)=>`<p>${esc(x.statement)}</p><dl><dt>Gekoppeld doel</dt><dd>${esc(findGoal(p.mandala,x.goalId).goal.title||x.goalId)}</dd><dt>Favoriet</dt><dd>${x.favorite?'Ja':'Nee'}</dd><dt>Archief</dt><dd>${x.archived?'Ja':'Nee'}</dd></dl>`;
function principleCard(p,x){const {goal}=findGoal(p.mandala,x.goalId);return `<article class="compact-row principle-row" ${domainAccent([x.goalId])}><div class="row-text"><strong>“${esc(x.statement)}”</strong><small>${esc(goal.title)}${x.archived?' · Archief':''}</small></div><details class="row-menu"><summary aria-label="Meer opties">⋯</summary><div class="row-menu-items">${btn('principle-open-'+x.id,'Bekijken / bewerken','quiet')}${btn('principle-favorite-'+x.id,x.favorite?'Favoriet verwijderen':'Favoriet maken','quiet')}${btn('principle-archive-'+x.id,x.archived?'Heropenen':'Archiveren','quiet')}</div></details></article>`;}
export function renderDaily(p){const x=dailyPrinciple(p);return `<article class="panel daily-principle" ${domainAccent(x?[x.goalId]:[])}><span class="eyebrow">PRINCIPE VAN DE DAG</span>${x?`<p>${esc(x.statement)}</p><small>${esc(findGoal(p.mandala,x.goalId).goal.title)}</small>`:'<p>Voeg persoonlijke principes toe om dagelijks een herinnering aan je waarden te zien.</p>'}<div class="actions">${btn('nav-principles','Mijn principes')}</div></article>`;}
function cycleSummary(p,today){
 const cycle=p.cycles.items.find(c=>c.status==='active'&&!c.archived);
 if(!cycle)return '';
 const day=cycleDay(cycle,today),week=Math.ceil(day/7);
 const due=day>0&&day%7===0&&!cycle.reviews.some(r=>r.week===week);
 const end=cycleEnd(cycle.start);
 const label=today<cycle.start?'Start op '+dateBE(cycle.start):today>end?'Afgelopen op '+dateBE(end):'Dag '+day+' van 90';
 return `<section class="cycle-summary">
  <button type="button" data-action="cycle-open-${cycle.id}">
   <span><strong>${esc(cycle.title)}</strong><small>${label} ›</small></span>
   <progress max="90" value="${day}" aria-label="Cyclusdagen"></progress>
  </button>
  ${today>=end?btn('cycle-finish-'+cycle.id,'Eindevaluatie invullen','quiet'):
   due?btn('cycle-week-'+week+'-'+cycle.id,'Week '+week+' evalueren','quiet'):''}
 </section>`;
}
export function renderGoals(p,id,f={},today=localDate()){
 if(!id)return goalList(p,f,today);
 const {domain,goal}=findGoal(p.mandala,id);
 const g=goalDetails(p,id);
 const principle=p.development.principles.find(x=>x.goalId===id&&!x.archived);
 return `<article class="goal-detail">
  ${btn('goals-back','← Doelen','quiet')}
  <p class="muted">${esc(domain.title||'Domein '+id[1])} · ${id[1]}.${id[3]}</p>
  <div class="title-line"><h1>${esc(goal.title||'Nieuw doel')}</h1>${goal.title?status(g):''}</div>
  ${principle?`<blockquote class="motto">${esc(principle.statement)}</blockquote>`:''}
  ${goal.description?`<p>${esc(goal.description)}</p>`:''}
  ${g.targetDate?`<small>Doeldatum ${dateBE(g.targetDate)}</small>`:''}
  <details class="ux-disclosure goal-edit" ${goal.title?'':'open'}><summary>Doel bewerken</summary>
  <form id="goal-form" data-id="${id}">${input('Naam','title',goal.title,'maxlength="100" required placeholder="Wat wil je bereiken?"')}
  <label>Principe (optioneel)<textarea name="principle" rows="2" maxlength="500" placeholder="Bijv. Elke stap telt">${esc(principle?.statement)}</textarea></label>
  <details class="ux-disclosure more-fields"><summary>Meer opties</summary>
  ${area('Beschrijving','description',goal.description,400)}<div class="form-grid">${select('Status','status',Object.entries(STATUSES),goal.title?g.status:'active')}${select('Prioriteit','priority',Object.entries(PRIORITIES),g.priority)}${input('Doeldatum (dd-mm-jjjj)','targetDate',g.targetDate?dateBE(g.targetDate):'','placeholder="dd-mm-jjjj" maxlength="10" inputmode="numeric"')}</div>${area('Huidige situatie','situation',g.situation,1000)}${area('Motivatie','motivation',g.motivation,1000)}${area('Notities','notes',g.notes,2000)}</details><div class="actions"><button class="primary">Doel opslaan</button>${btn('development-cancel','Annuleren')}${goal.title?btn('goal-mandala-'+id,'Bekijk in Mandala'):''}${goal.title?btn('goal-status-'+id,g.status==='archived'?'Heropenen':'Archiveren'):''}</div></form></details>
 </article>
 ${goal.title?`${renderGoalExecution(p,id)}
  ${g.history.length?`<details class="day-fold"><summary>Vorige versies (${g.history.length})</summary>${history(g.history,goalHistory)}</details>`:''}`:''}`;
}
function goalList(p,f,today){
 if(f.status==='empty'){
  const slots=filterGoals(p,{status:'empty'});
  return `${btn('goals-reset','← Doelen','quiet')}${header('Nieuw doel')}
  ${slots.length?'<h2>Kies een domein</h2>':'<p>Alle 64 plaatsen zijn in gebruik.</p>'}
  <div class="compact-list">${p.mandala.domains.map((d,i)=>{
   const available=slots.filter(g=>g.domainId===d.id);
   if(!available.length)return '';
   return `<button type="button" class="compact-row" ${domainAccent([d.id])} data-action="goal-open-${available[0].id}">
    ${esc(d.title||'Domein '+(i+1))}<small>${available.length} vrij</small><span aria-hidden="true">›</span></button>`;
  }).join('')}</div>${btn('nav-mandala','Kies een specifieke plaats in de Mandala','quiet')}`;
 }
 const links=new Map(goalSteps(p,today).map(x=>[x.g.id,x]));
 const active=[...links.values()].filter(x=>x.g.status==='active');
 const without=active.filter(x=>x.missing);
 const rows=filterGoals(p,f).filter(g=>!f.gap||links.get(g.id)?.missing);
 const tab=(v,t,n,on)=>`<button type="button" class="range-tab" aria-pressed="${on}" data-action="goals-${v}">${t}${n==null?'':' ('+n+')'}</button>`;
 const principles=new Map(p.development.principles.filter(x=>!x.archived).map(x=>[x.goalId,x.statement]));
 const render=g=>{
  const {next,routines,missing}=links.get(g.id);
  const closed=['completed','archived'].includes(g.status);
  const link=next?next.title+(taskDate(next)?' · '+dateBE(taskDate(next)):' · nog te plannen')
   :routines.length?routines[0].title+(routines.length>1?' + '+(routines.length-1):''):'Geen actie of actieve gewoonte';
  return `<div class="plan-row goal-step" ${domainAccent([g.id])}>
   <span class="goal-index" style="color:${DOMAIN_COLORS[g.di]}">${esc(g.number)}</span>
   <button type="button" class="plan-name" data-action="goal-open-${g.id}">${esc(g.title)}
    <small>${esc([STATUSES[g.status],g.priority==='high'?'Hoge prioriteit':'',g.targetDate?'Doeldatum '+dateBE(g.targetDate):''].filter(Boolean).join(' · '))}</small>
    ${principles.has(g.id)?`<span class="motto-line">“${esc(principles.get(g.id))}”</span>`:''}
    ${closed||f.gap||missing?'':`<span class="goal-hint">${esc(link)}</span>`}</button>
   ${closed?'':missing?btn('plan-goal-'+g.id,'+ Actie','text-link'):next&&!taskDate(next)?btn('plan-move-'+today+'-'+next.id,'Vandaag','text-link'):''}
  </div>`;
 };
 return `<div class="page-title title-line"><h1>Doelen</h1>${btn('goals-empty','+ Doel','primary')}</div>
  ${cycleSummary(p,today)}
  <div class="switch-range goal-tabs">
   ${tab('reset','Overzicht',null,!f.status&&!f.gap)}
   ${tab('active','Actief',active.length,f.status==='active'&&!f.gap)}
   ${tab('gap','Zonder stap',without.length,!!f.gap)}
  </div>
  ${f.gap?'<p class="gap-note" role="status">Actieve doelen zonder open actie of actieve gewoonte.</p>':''}
  <form id="goal-filter">
   <div class="form-grid">${input('Zoeken','q',f.q||'','placeholder="Titel, motivatie, notities…"')}
    ${select('Domein','domain',[['','Alle domeinen'],...p.mandala.domains.map((d,i)=>[d.id,d.title||`Domein ${i+1}`])],f.domain||'')}
    ${select('Status','status',[['','Niet gearchiveerd'],['all','Alle ingevulde doelen'],...Object.entries(STATUSES)],f.status||'')}
    ${select('Prioriteit','priority',[['','Alle prioriteiten'],...Object.entries(PRIORITIES)],f.priority||'')}</div>
   <div class="actions"><button class="primary">Filter toepassen</button>${btn('goals-reset','Filters wissen')}</div>
  </form>
  <div class="compact-list goal-groups">${p.mandala.domains.map((d,i)=>{
   const items=rows.filter(g=>g.domainId===d.id);
   if(!items.length)return '';
   const n=items.filter(g=>g.status==='active').length;
   items.sort((a,b)=>Number(b.status==='active')-Number(a.status==='active')||Number(b.priority==='high')-Number(a.priority==='high'));
   return `<details class="compact-group" data-ux-key="goals-${d.id}-${esc(JSON.stringify(f))}" ${domainAccent([d.id])}
    ${rows.length<14||f.status||f.q||f.priority||f.domain?'open':''}>
    <summary>${esc(d.title||`Domein ${i+1}`)} <span>${!f.status?n+' van '+items.length+' actief':items.length}</span></summary>
    ${items.map(render).join('')}</details>`;
  }).join('')}</div>
  ${rows.length?'':`<p class="day-empty">${f.gap?'Geen actieve doelen zonder volgende stap.':links.size?'Geen doelen met deze filters.':'Kies + Doel om je eerste doel toe te voegen.'}</p>`}`;
}
export function renderPrinciples(p,id,f={},returnGoal=null){const h=header('Principes');if(id){const old=id==='new'?null:p.development.principles.find(x=>x.id===id);if(id!=='new'&&!old)return h+'<p>Principe niet gevonden.</p>';const options=goalOptions(p).filter(([key])=>old?.goalId===key||!p.development.principles.some(x=>!x.archived&&x.goalId===key));if(!options.length)return h+`<article class="panel"><p>Kies een doel zonder principe of pas een bestaand principe aan.</p>${btn('nav-goals','Naar doelen')}</article>`;const x=old||{goalId:returnGoal||'',statement:'',favorite:false,archived:false};return h+`<article class="panel development-editor">${btn('principles-back','← Terug','quiet')}<h2>${old?'Principe bewerken':'Nieuw principe'}</h2><form id="principle-form" data-id="${id}">${select('Gekoppeld doel','goalId',[['','Kies een subdoel'],...options],x.goalId)}${area('Mijn persoonlijke principe','statement',x.statement,500)}${select('Favoriet','favorite',[['no','Nee'],['yes','Ja']],x.favorite?'yes':'no')}${select('Status','archived',[['no','Actueel'],['yes','Gearchiveerd']],x.archived?'yes':'no')}<div class="actions"><button class="primary">Principe opslaan</button>${btn('development-cancel','Annuleren')}${old?btn('principle-archive-'+id,x.archived?'Heropenen':'Archiveren'):''}</div></form></article>${old?history(old.history,v=>principleHistory(p,v)):''}`;}
 const rows=filterPrinciples(p,f);return h+`<article class="panel"><form id="principle-filter"><div class="form-grid">${input('Zoeken','q',f.q||'','placeholder="Principe of doel…"')}${select('Doel','goalId',[['','Alle doelen'],...goalOptions(p)],f.goalId||'')}${select('Status','state',[['','Actueel'],['archived','Archief'],['all','Alle']],f.state||'')}${select('Favorieten','favorite',[['no','Alle'],['yes','Alleen favorieten']],f.favorite?'yes':'no')}</div><div class="actions"><button class="primary">Filter toepassen</button>${btn('principles-reset','Filters wissen')}${named(p).some(g=>!p.development.principles.some(x=>x.goalId===g.id&&!x.archived))?btn('principle-new','+ Principe'):''}</div></form></article><div class="section-title"><h2>Mijn principes</h2><span>${rows.length} resultaten</span></div><div class="compact-list">${rows.map(x=>principleCard(p,x)).join('')||'<p class="compact-empty">Geen principes gevonden.</p>'}</div>`;}
