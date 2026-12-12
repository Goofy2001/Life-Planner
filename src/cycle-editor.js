import {parseDateBE} from './goals.js';
import {cycleEnd} from './cycles.js';
import {dateBE} from './model.js';
import {domainAccent} from './mandala.js';
import {scheduleAt,HABIT_STATES,ACTION_STATES} from './execution.js';
import {MILESTONE_STATES} from './achievements.js';

const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function cycleLinkVisible(row,focus,mode,query=''){
 const match=!query||row.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
 if(!match)return false;
 return mode==='all'||(mode==='selected'?row.selected:row.selected||(row.available&&row.goalIds.some(id=>focus.includes(id))));
}
export function cycleHabitAvailable(schedules,start,end){
 if(!start||!end)return false;
 const current=[...schedules].reverse().find(s=>s.from<=start);
 return current?.state==='active'||schedules.some(s=>s.from>start&&s.from<=end&&s.state==='active');
}
export function cycleDateRange(value){
 try{const start=parseDateBE(value);return start?dateBE(cycleEnd(start)):'';}catch{return '';}
}
const linkTypes=[['habitIds','Gewoontes'],['actionIds','Acties'],['milestoneIds','Mijlpalen']];
function linkGroup(name,title,rows,selected){
 return `<details class="cycle-link-group" data-cycle-group="${name}"><summary><span>${title}</span><small data-cycle-count>${selected.length} gekozen</small></summary><div class="cycle-link-tools"><label>Toon<select data-cycle-filter><option value="focus">Bij mijn focus</option><option value="selected">Gekoppeld</option><option value="all">Alle items</option></select></label><label>Zoeken<input type="search" data-cycle-query placeholder="Zoek ${title.toLowerCase()}"></label></div><div class="cycle-choice-list">${rows.map(r=>`<label class="cycle-choice" data-cycle-row data-goals="${esc((r.goalIds??[]).join(' '))}" data-available="${r.available?'yes':'no'}" ${r.schedules?`data-schedules="${esc(JSON.stringify(r.schedules.map(s=>({from:s.from,state:s.state}))))}"`:``} data-title="${esc(r.title)}" ${domainAccent(r.goalIds??[])}><input type="checkbox" name="${name}" value="${esc(r.id)}" ${selected.includes(r.id)?'checked':''}><span><strong>${esc(r.title)}</strong><small>${esc(r.info)}</small></span></label>`).join('')}</div><p class="cycle-no-results" data-cycle-empty hidden></p></details>`;
}
export function renderCycleLinkGroups(p,c){
 const habits=p.execution.habits.map(h=>{const s=scheduleAt(h,c.start)??h.schedules[0];return {...h,available:cycleHabitAvailable(h.schedules,c.start,cycleEnd(c.start)),info:HABIT_STATES[s?.state]??'Toekomstig'};});
 const actions=p.execution.actions.map(a=>({...a,available:!['archived','completed'].includes(a.status),info:ACTION_STATES[a.status]??a.status}));
 const milestones=p.achievements.milestones.map(m=>({...m,available:!['archived','reached'].includes(m.status),info:MILESTONE_STATES[m.status]??m.status}));
 return linkTypes.map(([name,title],i)=>linkGroup(name,title,[habits,actions,milestones][i],c[name])).join('');
}
const controllers=new WeakMap();
export function enhanceCycleEditor(root,initialStep=1){
 const form=root.querySelector('#cycle-form[data-cycle-wizard]');if(!form)return;
 const existing=controllers.get(form);if(existing){existing.refresh(initialStep);return;}
 const steps=Array.from(form.querySelectorAll('[data-cycle-step]'));
 const tabs=Array.from(form.querySelectorAll('[data-cycle-tab]'));
 const next=form.querySelector('[data-cycle-next]'),prev=form.querySelector('[data-cycle-prev]'),save=form.querySelector('[data-cycle-save]');
 const title=form.elements.namedItem('title'),start=form.elements.namedItem('start');
 const summary=form.querySelector('[data-cycle-summary]'),end=form.querySelector('[data-cycle-end]');
 const focusInputs=()=>Array.from(form.querySelectorAll('input[name="goalIds"]:checked'));
 const active=form.dataset.active==='yes';
 const groups=Array.from(form.querySelectorAll('[data-cycle-group]'));
 let step=1;
 const update=()=>{
  const focus=focusInputs().map(x=>x.value),endDate=cycleDateRange(start.value);
  const startISO=endDate?parseDateBE(start.value):'',endISO=endDate?parseDateBE(endDate):'';
  end.textContent=endDate?'Tot en met '+endDate+' · 90 kalenderdagen':'Kies een geldige startdatum.';
  const count=form.querySelector('[data-cycle-focus-count]');count.textContent=focus.length+' van 5 gekozen';
  form.querySelector('[data-cycle-focus-hint]').textContent=focus.length===0?'Kies bij voorkeur één tot drie doelen. Een geplande cyclus kan ook zonder focus worden bewaard.':focus.length>3?'Je hebt meerdere prioriteiten gekozen. Is dit haalbaar in 90 dagen?':'Houd je focus klein en haalbaar.';
  for(const group of groups){
   const filter=group.querySelector('[data-cycle-filter]').value,query=group.querySelector('[data-cycle-query]').value;
   const rows=Array.from(group.querySelectorAll('[data-cycle-row]'));
   let visible=0,selected=rows.filter(row=>row.querySelector('input').checked).length,recommended=0;
   for(const row of rows){
    const input=row.querySelector('input'),record={title:row.dataset.title,goalIds:row.dataset.goals.split(' ').filter(Boolean),available:row.dataset.schedules?cycleHabitAvailable(JSON.parse(row.dataset.schedules),startISO,endISO):row.dataset.available==='yes',selected:input.checked};
    input.disabled=selected>=100&&!input.checked;
    recommended+=Number(record.available&&record.goalIds.some(id=>focus.includes(id)));
    row.hidden=!cycleLinkVisible(record,focus,filter,query);if(!row.hidden)visible++;
   }
   group.querySelector('[data-cycle-count]').textContent=selected+' gekozen · '+recommended+' passend'+(selected>=100?' · maximum bereikt':'');
   const empty=group.querySelector('[data-cycle-empty]');empty.hidden=visible!==0;
   empty.textContent=!rows.length?'Nog geen items in deze module.':filter==='focus'&&!query?'Geen passende items. Kies Alle items om andere koppelingen te bekijken.':'Geen items voor deze selectie.';
  }
  summary.querySelector('[data-cycle-summary-title]').textContent=title.value.trim()||'Naamloze cyclus';
  summary.querySelector('[data-cycle-summary-date]').textContent=endDate?start.value+' – '+endDate:'Geen geldige periode';
  const list=summary.querySelector('[data-cycle-summary-goals]');list.replaceChildren();
  for(const input of focusInputs()){const li=form.ownerDocument.createElement('li');li.textContent=input.closest('label')?.textContent.trim()||input.value;list.append(li);}
  summary.querySelector('[data-cycle-summary-empty]').hidden=focus.length>0;
  summary.querySelector('[data-cycle-summary-links]').textContent=linkTypes.map(([name,t])=>form.querySelectorAll('input[name="'+name+'"]:checked').length+' '+t.toLowerCase()).join(' · ');
 };
 const show=(n,moveFocus=false)=>{
  step=Math.min(3,Math.max(1,Number(n)||1));form.dataset.currentStep=String(step);
  for(const panel of steps)panel.hidden=Number(panel.dataset.cycleStep)!==step;
  for(const tab of tabs){const current=Number(tab.dataset.cycleTab)===step;tab.toggleAttribute('aria-current',current);if(current)tab.setAttribute('aria-current','step');}
  prev.hidden=step===1;next.hidden=step===3;save.hidden=step!==3;
  update();
  if(moveFocus)steps[step-1].querySelector('h2')?.focus({preventScroll:true});
 };
 const validateBasis=()=>{
  title.setCustomValidity(title.value.trim()?'':'Geef de cyclus een naam.');
  start.setCustomValidity(cycleDateRange(start.value)?'':'Gebruik een geldige datum (dd-mm-jjjj).');
  if(!title.checkValidity()||!start.checkValidity()){show(1);(title.validity.valid?start:title).reportValidity();return false;}
  return true;
 };
 const navigate=n=>{if(n>step&&!validateBasis())return;show(n,true);};
 for(const tab of tabs)tab.addEventListener('click',()=>navigate(Number(tab.dataset.cycleTab)));
 prev.addEventListener('click',()=>navigate(step-1));next.addEventListener('click',()=>navigate(step+1));
 // Hidden controls remain enabled and named so FormData contains all steps.
 form.addEventListener('input',e=>{
  if(e.target.matches('[data-cycle-query],[data-cycle-filter]'))e.stopPropagation();
  if(e.target===title||e.target===start)e.target.setCustomValidity('');
  // The root's Belgian date formatter runs later in the input event's bubble phase.
  if(e.target===start)queueMicrotask(update);else update();
 });
 form.addEventListener('change',e=>{if(e.target.matches('[data-cycle-query],[data-cycle-filter]'))e.stopPropagation();update();});
 form.addEventListener('invalid',e=>{const panel=e.target.closest('[data-cycle-step]');if(panel)show(Number(panel.dataset.cycleStep));},true);
 form.addEventListener('submit',e=>{
  if(step!==3){e.preventDefault();e.stopPropagation();navigate(step+1);return;}
  if(!validateBasis()){e.preventDefault();e.stopPropagation();return;}
  if(active&&!focusInputs().length){e.preventDefault();e.stopPropagation();show(2,true);form.querySelector('[data-cycle-focus-hint]').textContent='Een actieve cyclus moet minstens één focusdoel behouden.';}
 });
 controllers.set(form,{refresh:n=>show(n||step)});
 show(initialStep);
}
