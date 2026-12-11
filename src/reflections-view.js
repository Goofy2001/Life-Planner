import {REFLECTION_TYPES,PERIODIC,blankEntry,periodStart,periodEnd,searchReflections,domainHistory} from './reflections.js';
import {dateBE} from './model.js';
import {localDate} from './execution.js';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const btn=(a,t,c='secondary')=>`<button type="button" class="${c}" data-action="${a}">${esc(t)}</button>`;
const input=(label,name,value,extra='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
const area=(label,name,value,max,rows=4)=>`<label>${label}<textarea name="${name}" rows="${rows}" maxlength="${max}">${esc(value)}</textarea></label>`;
const opts=(entries,val)=>entries.map(([k,t])=>`<option value="${esc(k)}" ${k===String(val??'')?'selected':''}>${esc(t)}</option>`).join('');
const select=(label,name,entries,val)=>`<label>${label}<select name="${name}">${opts(entries,val)}</select></label>`;
const ratings=(label,name,value,max)=>select(label,name,[['','Niet beoordeeld'],...Array.from({length:max},(_,i)=>[String(i+1),`${i+1} / ${max}`])],value);
const periodLabel=x=>x.type==='weekly'?`${dateBE(x.date)} – ${dateBE(periodEnd(x.type,x.date))}`:x.type==='monthly'?x.date.slice(5,7)+'-'+x.date.slice(0,4):x.type==='yearly'?x.date.slice(0,4):dateBE(x.date);
const title=(t,sub)=>`<div class="page-title"><span class="eyebrow">BEWUST LEVEN</span><h1>${t}</h1><p>${sub}</p></div>`;
const display=(name,value)=>value?.trim()?`<section class="reflection-block"><h3>${name}</h3><p>${esc(value)}</p></section>`:'';
const evalForm=(label,prefix,items,old,max)=>`<details class="reflection-evals" ${old.length?'open':''}><summary>${label} (${old.length} ingevuld)</summary>${items.map(item=>{const x=old.find(y=>y.id===item.id);return `<div class="reflection-eval"><strong>${esc(x?.label??item.label)}</strong>${ratings('Score',prefix+'-rating-'+item.id,x?.rating,max)}${area('Toelichting',prefix+'-note-'+item.id,x?.note??'',1000,2)}</div>`;}).join('')||'<p>Nog geen onderdelen ingevuld in je Mandala of principes.</p>'}</details>`;
const tags=x=>x.tags.map(t=>`<span class="exec-tag">${esc(t)}</span>`).join('');
// Reflection is a written evaluation, not a mood/energy or habit scorecard.
const questions=[['Wat ging goed?','wins'],['Wat ging minder goed?','challenges'],['Wat heb ik geleerd?','lessons'],['Wat wil ik anders doen?','nextSteps']];
function entryForm(p,x){
 const periodic=PERIODIC.includes(x.type),grat=x.type==='gratitude';
 return `${title(esc(REFLECTION_TYPES[x.type]),periodic?'Kijk terug en bepaal wat je meeneemt.':grat?'Sta stil bij wat je waardeert.':'Schrijf vrij over je dag.') }
 <article class="panel development-editor writing-editor">${btn('reflect-back','← Terug','quiet')}
 <form id="reflection-form" data-id="${x.id??'new'}" data-type="${x.type}">
 ${input(periodic?'Datum binnen de periode':'Datum','date',dateBE(x.date),'required pattern="[0-9]{2}-[0-9]{2}-[0-9]{4}" placeholder="dd-mm-jjjj"')}
 ${periodic?questions.map(([label,name])=>area(label,name,x[name],4000,3)).join(''):grat?x.gratitude.map((g,i)=>area('Waar ben ik dankbaar voor? '+(i+1),'gratitude'+i,g,1000,3)).join(''):area('Mijn dagboek','body',x.body,20000,12)}
 ${periodic&&x.body?'<details class="ux-disclosure"><summary>Eerder geschreven vrije tekst</summary>'+area('Vrije tekst','body',x.body,20000,4)+'</details>':''}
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
 const content=periodic?questions.map(([label,name])=>display(label,x[name])).join('')+display('Eerdere vrije tekst',x.body):grat?x.gratitude.filter(t=>t.trim()).map(t=>'<p>'+esc(t)+'</p>').join(''):display('Mijn dagboek',x.body);
 return `${title(esc(x.title||REFLECTION_TYPES[x.type]),periodLabel(x))}<article class="panel writing-editor">${btn('reflect-back','← Terug','quiet')}<p class="muted">${periodLabel(x)}${x.archived?' · Archief':''}${x.status==='draft'?' · Concept':''}</p>${content||'<p>Nog geen tekst.</p>'}${legacyDetails(x)}<div class="actions">${btn('reflect-edit-'+x.id,'Bewerken','primary')}${btn('reflect-archive-'+x.id,x.archived?'Heropenen':'Archiveren')}</div></article>`;
}
export function renderReflections(p,view,ui){if(ui.screen==='edit'){const x=p.reflections.entries.find(x=>x.id===ui.id)??blankEntry(ui.type);return entryForm(p,x);}if(ui.screen==='detail'){const x=p.reflections.entries.find(x=>x.id===ui.id);if(x)return detail(x);}const isJournal=view==='journal';const types=isJournal?['journal','gratitude']:PERIODIC;const f=ui.filter??{};const rows=searchReflections(p,{...f,archived:f.archived==='yes'}).filter(x=>types.includes(x.type));const page=Math.max(0,Math.min(ui.page??0,Math.max(0,Math.ceil(rows.length/30)-1)));return `${title(isJournal?'Mijn dagboek':'Mijn reflecties',isJournal?'Een privéplek voor je gedachten en dankbare momenten.':'Kijk terug, leer en geef bewust richting aan je leven.')}<article class="panel reflection-intro"><span class="eyebrow">NIEUW MOMENT</span><div class="actions">${types.map(t=>btn('reflect-new-'+t,REFLECTION_TYPES[t],'primary')).join('')}</div></article><article class="panel"><form id="reflection-filter"><div class="form-grid">${input('Zoeken','q',f.q??'','maxlength="200" placeholder="Titel, tekst of tag"')}${select('Type','type',[['','Alle types'],...types.map(t=>[t,REFLECTION_TYPES[t]])],f.type)}${select('Status','status',[['','Alle statussen'],['draft','Concept'],['completed','Afgerond']],f.status)}${select('Weergave','archived',[['no','Actief'],['yes','Archief']],f.archived??'no')}${input('Vanaf (dd-mm-jjjj)','from',f.from?dateBE(f.from):'')}${input('Tot (dd-mm-jjjj)','to',f.to?dateBE(f.to):'')}</div><div class="actions"><button class="primary">Filteren</button>${btn('reflect-reset','Wissen')}</div></form></article><div class="section-title"><h2>Geschiedenis</h2><span>${rows.length} vermeldingen</span></div><div class="development-grid">${rows.slice(page*30,page*30+30).map(x=>`<article class="panel exec-card"><span class="eyebrow">${esc(REFLECTION_TYPES[x.type])} · ${periodLabel(x)}</span><h3>${esc(x.title||REFLECTION_TYPES[x.type])}</h3><p>${esc((x.body||x.wins||x.gratitude.find(Boolean)||'').slice(0,180))}</p><div class="exec-tags"><span class="goal-status">${x.status==='completed'?'Afgerond':'Concept'}</span>${tags(x)}</div>${btn('reflect-open-'+x.id,'Bekijken')}</article>`).join('')||'<article class="panel">Geen vermeldingen gevonden.</article>'}</div>${rows.length>30?`<div class="actions">${page>0?btn('reflect-prev','Vorige'):''}<span>Pagina ${page+1} / ${Math.ceil(rows.length/30)}</span>${(page+1)*30<rows.length?btn('reflect-next','Volgende'):''}</div>`:''}`;}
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
 return {...base,date,title:textValue('title'),body:textValue('body'),...Object.fromEntries(['wins','challenges','lessons','nextSteps'].map(k=>[k,textValue(k)])),gratitude:base.gratitude.map((g,i)=>form.has('gratitude'+i)?read('gratitude'+i):g),mood:form.has('mood')?readScore('mood'):base.mood,energy:form.has('energy')?readScore('energy'):base.energy,tags:form.has('tags')?[...new Set(read('tags').split(',').map(x=>x.trim()).filter(Boolean))]:base.tags,status:form.has('status')?read('status'):'completed',domains:collect('domain',p.mandala.domains.map((d,i)=>({id:d.id,label:d.title||'Domein '+(i+1)})),base.domains),principles:collect('principle',p.development.principles.map(a=>({id:a.id,label:a.statement})),base.principles)};
}
