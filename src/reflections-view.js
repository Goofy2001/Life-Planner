import {REFLECTION_TYPES,PERIODIC,blankEntry,periodStart,periodEnd,searchReflections} from './reflections.js';
import {dateBE} from './model.js';
import {localDate} from './execution.js';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const btn=(a,t,c='secondary')=>`<button type="button" class="${c}" data-action="${a}">${esc(t)}</button>`;
const input=(label,name,value,extra='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
const area=(label,name,value,max,rows=4)=>`<label>${label}<textarea name="${name}" rows="${rows}" maxlength="${max}">${esc(value)}</textarea></label>`;
const opts=(entries,val)=>entries.map(([k,t])=>`<option value="${esc(k)}" ${k===String(val??'')?'selected':''}>${esc(t)}</option>`).join('');
const select=(label,name,entries,val)=>`<label>${label}<select name="${name}">${opts(entries,val)}</select></label>`;
const periodLabel=x=>x.type==='weekly'?`${dateBE(x.date)} – ${dateBE(periodEnd(x.type,x.date))}`:x.type==='monthly'?x.date.slice(5,7)+'-'+x.date.slice(0,4):x.type==='yearly'?x.date.slice(0,4):dateBE(x.date);
const title=(t,sub)=>`<div class="page-title"><h1>${t}</h1><p>${sub}</p></div>`;
const display=(name,value)=>value?.trim()?`<section class="reflection-block"><h3>${name}</h3><p>${esc(value)}</p></section>`:'';
const tags=x=>x.tags.map(t=>`<span class="exec-tag">${esc(t)}</span>`).join('');
// Reflection is a written evaluation, not a mood/energy or habit scorecard.
const questions=[['Wat ging goed?','wins'],['Wat ging minder goed?','challenges'],['Wat heb ik geleerd?','lessons'],['Wat wil ik anders doen?','nextSteps']];
function entryForm(p,x){
 const periodic=PERIODIC.includes(x.type),grat=x.type==='gratitude';
 const hasAnswers=questions.some(([,name])=>x[name].trim());
 const prompt=periodic?'Wat wil je onthouden?':'Wat houdt je bezig?';
 return `<article class="simple-editor writing-editor">
 <h1>${esc(REFLECTION_TYPES[x.type])}</h1>
 <form id="reflection-form" data-id="${x.id??'new'}" data-type="${x.type}">
 <details class="edit-date"><summary>${periodLabel(x)} · Datum wijzigen</summary>
 ${input(periodic?'Datum binnen de periode':'Datum','date',dateBE(x.date),'required pattern="[0-9]{2}-[0-9]{2}-[0-9]{4}" placeholder="dd-mm-jjjj"')}</details>
 ${grat?`${area('Waar ben ik dankbaar voor?','gratitude0',x.gratitude[0],1000,4)}
 <details class="ux-disclosure" ${x.gratitude.slice(1).some(Boolean)?'open':''}><summary>Meer toevoegen</summary>
 ${x.gratitude.slice(1).map((g,i)=>area('Nog iets om te waarderen','gratitude'+(i+1),g,1000,2)).join('')}</details>`:
 area(prompt,'body',x.body,20000,periodic?4:7)}
 ${periodic?`<details class="ux-disclosure more-fields" ${hasAnswers?'open':''}>
 <summary>Reflectievragen en doelen</summary>${questions.map(([label,name])=>area(label,name,x[name],4000,2)).join('')}
 <input type="hidden" name="linkGoals" value="1"><fieldset class="goal-picker"><legend>Doelen koppelen</legend>${p.mandala.domains.flatMap(d=>d.goals).filter(g=>g.title||x.goalIds?.includes(g.id)).map(g=>`<label class="check-label"><input type="checkbox" name="goalIds" value="${g.id}" ${x.goalIds?.includes(g.id)?'checked':''}> ${esc(g.title||g.id)}</label>`).join('')||'Vul eerst doelen in de Mandala in.'}</fieldset>
 </details>`:''}
 <div class="actions"><button class="primary" type="submit">Opslaan</button>${btn('reflect-back','Annuleren')}</div>
 </form></article>`;
}
function legacyDetails(x){
 const periodic=PERIODIC.includes(x.type),grat=x.type==='gratitude';
 const parts=[
  !grat&&x.gratitude.some(t=>t.trim())?'<section class="reflection-block"><h3>Dankbaarheid</h3>'+x.gratitude.filter(t=>t.trim()).map(t=>'<p>'+esc(t)+'</p>').join('')+'</section>':'',
  x.mood!==null?'<p>Stemming: '+x.mood+'/5</p>':'',
  x.energy!==null?'<p>Energie: '+x.energy+'/5</p>':'',
  ...[['Levensdomeinen',x.domains,10],['Principes',x.principles,5]].map(([label,items,max])=>items.length?'<section class="reflection-block"><h3>'+label+'</h3>'+items.map(a=>'<p><strong>'+esc(a.label)+(a.rating!==null?' · '+a.rating+'/'+max:'')+'</strong> '+esc(a.note)+'</p>').join('')+'</section>':''),
  x.tags.length?'<p>'+tags(x)+'</p>':'',
  !periodic?questions.map(([label,name])=>display(label,x[name])).join(''):'',
  grat?display('Eerdere gedachten',x.body):''
 ].filter(Boolean);
 return parts.length?'<details class="ux-disclosure"><summary>Eerdere aanvullende gegevens</summary>'+parts.join('')+'</details>':'';
}
function detail(x){
 const periodic=PERIODIC.includes(x.type),grat=x.type==='gratitude';
 const content=periodic?display('Mijn reflectie',x.body)+questions.map(([label,name])=>display(label,x[name])).join(''):grat?x.gratitude.filter(t=>t.trim()).map(t=>'<p>'+esc(t)+'</p>').join(''):display('Mijn dagboek',x.body);
 return `${title(esc(x.title||REFLECTION_TYPES[x.type]),periodLabel(x))}<article class="panel writing-editor">${btn('reflect-back','← Terug','quiet')}${x.archived||x.status==='draft'?`<p class="muted">${x.archived?'Archief':'Concept'}</p>`:''}${content||'<p>Nog geen tekst.</p>'}${legacyDetails(x)}<div class="actions">${btn('reflect-edit-'+x.id,'Bewerken','primary')}${btn('reflect-archive-'+x.id,x.archived?'Heropenen':'Archiveren')}</div></article>`;
}
function writeButton(p,t){
 const current=PERIODIC.includes(t)&&p.reflections.entries.find(x=>x.type===t&&x.date===periodStart(t,localDate()));
 const names={journal:'Schrijf een notitie',gratitude:'Dankbaarheid',daily:'Vandaag',weekly:'Deze week',monthly:'Deze maand',yearly:'Dit jaar'};
 const suffix=current?.archived?' · Archief':current?' · Verder schrijven':'';
 return btn('reflect-new-'+t,names[t]+suffix,t==='daily'||t==='journal'?'primary':'secondary');
}
function entryTitle(x){
 const text=x.title||x.body||x.wins||x.challenges||x.lessons||x.nextSteps||x.gratitude.find(Boolean)||REFLECTION_TYPES[x.type];
 const first=text.trim().split('\n')[0];
 return first.length>70?first.slice(0,69)+'…':first;
}
function journalToday(p){
 const today=localDate();
 const entry=p.reflections.entries.find(x=>x.type==='daily'&&x.date===today);
 const label=entry?.archived?'Dagreflectie in archief':entry?.status==='completed'?'Dagreflectie bekijken':entry?'Dagreflectie afwerken':'Dagreflectie schrijven';
 const draft=p.reflections.entries.filter(x=>['journal','gratitude'].includes(x.type)&&x.status==='draft'&&!x.archived)
  .sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))[0];
 return `<div class="journal-today">
  ${btn(entry&&(entry.archived||entry.status==='completed')?'reflect-open-'+entry.id:'quick-reflection',label,'quiet')}
  ${draft?btn('reflect-edit-'+draft.id,'Verder met concept van '+dateBE(draft.date),'quiet'):''}
  ${btn('journey-year','Jaaroverzicht','quiet')}
 </div>`;
}
export function renderReflections(p,view,ui){if(ui.screen==='edit'){const x=p.reflections.entries.find(x=>x.id===ui.id)??blankEntry(ui.type,ui.date);return entryForm(p,x);}if(ui.screen==='detail'){const x=p.reflections.entries.find(x=>x.id===ui.id);if(x)return detail(x);}const isJournal=view==='journal';const types=isJournal?['journal','gratitude']:PERIODIC;const f=ui.filter??{};const rows=searchReflections(p,{...f,archived:f.archived==='yes'}).filter(x=>types.includes(x.type));const page=Math.max(0,Math.min(ui.page??0,Math.max(0,Math.ceil(rows.length/30)-1)));return `${title(isJournal?'Dagboek':'Reflecties','')}<article class="panel reflection-intro"><div class="actions">${types.map(t=>writeButton(p,t)).join('')}</div>${isJournal?journalToday(p):''}</article><article class="panel"><form id="reflection-filter"><div class="form-grid">${input('Zoeken','q',f.q??'','maxlength="200" placeholder="Titel, tekst of tag"')}${select('Type','type',[['','Alle types'],...types.map(t=>[t,REFLECTION_TYPES[t]])],f.type)}${select('Status','status',[['','Alle statussen'],['draft','Concept'],['completed','Afgerond']],f.status)}${select('Weergave','archived',[['no','Actief'],['yes','Archief']],f.archived??'no')}${input('Vanaf (dd-mm-jjjj)','from',f.from?dateBE(f.from):'')}${input('Tot (dd-mm-jjjj)','to',f.to?dateBE(f.to):'')}</div><div class="actions"><button class="primary">Filteren</button>${btn('reflect-reset','Wissen')}</div></form></article><div class="section-title"><h2>Geschiedenis</h2><span>${rows.length} ${rows.length===1?'vermelding':'vermeldingen'}</span></div><div class="development-grid">${rows.slice(page*30,page*30+30).map(x=>`<article class="panel exec-card"><span class="eyebrow">${esc(REFLECTION_TYPES[x.type])} · ${periodLabel(x)}</span><h3>${esc(entryTitle(x))}</h3><p>${esc((x.body||x.wins||x.gratitude.find(Boolean)||'').slice(0,180))}</p><div class="exec-tags"><span class="goal-status">${x.status==='draft'?'Concept':''}</span>${tags(x)}</div>${btn('reflect-open-'+x.id,'Bekijken')}</article>`).join('')||'<article class="panel">Geen vermeldingen gevonden.</article>'}</div>${rows.length>30?`<div class="actions">${page>0?btn('reflect-prev','Vorige'):''}<span>Pagina ${page+1} / ${Math.ceil(rows.length/30)}</span>${(page+1)*30<rows.length?btn('reflect-next','Volgende'):''}</div>`:''}`;}
export function renderReflectionSummary(p){const today=localDate();const due=PERIODIC.map(t=>({t,x:p.reflections.entries.find(x=>x.type===t&&x.date===periodStart(t,today))}));return `<article class="panel reflection-intro"><span class="eyebrow">REFLECTIE</span><h2>Even stilstaan</h2><div class="reflection-due">${due.map(({t,x})=>`<div><span>${REFLECTION_TYPES[t]}<small>${x?x.archived?'Gearchiveerd':x.status==='completed'?'Afgerond':'Concept':'Nog niet ingevuld'}</small></span>${btn(x?'reflect-open-'+x.id:'reflect-new-'+t,x?'Openen':'Starten')}</div>`).join('')}</div><div class="actions">${btn('nav-reflections','Alle reflecties')}</div></article>`;}
export function reflectionValues(p,form,old,type,date){
 const base=old??blankEntry(type,date),read=k=>String(form.get(k)??''),readScore=k=>read(k)===''?null:Number(read(k));
 const textValue=k=>form.has(k)?read(k):base[k];
 const collect=(prefix,items,previous)=>{
  const byId=new Map(previous.map(x=>[x.id,x]));
  for(const item of items){
   const rk=prefix+'-rating-'+item.id,nk=prefix+'-note-'+item.id;
   if(!form.has(rk)&&!form.has(nk))continue;
   const prior=byId.get(item.id),rating=form.has(rk)?readScore(rk):prior?.rating??null,note=form.has(nk)?read(nk):prior?.note??'';
   if(rating===null&&!note.trim())byId.delete(item.id);else byId.set(item.id,{id:item.id,label:prior?.label??item.label,rating,note});
  }
  return [...byId.values()];
 };
 return {...base,...(form.has('linkGoals')?{goalIds:form.getAll('goalIds')}:{}),date,title:textValue('title'),body:textValue('body'),...Object.fromEntries(['wins','challenges','lessons','nextSteps'].map(k=>[k,textValue(k)])),gratitude:base.gratitude.map((g,i)=>form.has('gratitude'+i)?read('gratitude'+i):g),mood:form.has('mood')?readScore('mood'):base.mood,energy:form.has('energy')?readScore('energy'):base.energy,tags:form.has('tags')?[...new Set(read('tags').split(',').map(x=>x.trim()).filter(Boolean))]:base.tags,status:form.has('status')?read('status'):'completed',domains:collect('domain',p.mandala.domains.map((d,i)=>({id:d.id,label:d.title||'Domein '+(i+1)})),base.domains),principles:collect('principle',p.development.principles.map(a=>({id:a.id,label:a.statement})),base.principles)};
}
