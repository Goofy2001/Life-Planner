import {enhanceCycleEditor} from './cycle-editor.js';
import {enhanceGoalPickers} from './goal-picker.js';
import {DOMAIN_COLORS,domainIndices} from './mandala.js';
// Presentation-only progressive disclosure. Existing controls, form names and event routes
// stay intact; collapsed fields remain part of FormData.
const el=(doc,tag,cls,text)=>{const x=doc.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
const field=(form,name)=>Array.from(form.querySelectorAll('input,textarea,select')).find(x=>x.name===name)?.closest('label');
const panel=(doc,label,key)=>{const d=el(doc,'details','ux-disclosure');d.dataset.uxKey=key;d.append(el(doc,'summary','',label));return d;};
function split(form,names,label,key,extra=[]){
 const nodes=[...new Set([...extra,...names.map(n=>field(form,n))].filter(Boolean))];
 if(!nodes.length)return;
 const d=panel(form.ownerDocument,label,key);
 const footer=Array.from(form.children).find(n=>n.classList.contains('actions'));
 form.insertBefore(d,footer??null);
 for(const n of nodes)d.append(n);
 for(const grid of form.querySelectorAll('.form-grid'))if(!grid.children.length)grid.remove();
 return d;
}
function flatten(form){
 for(const grid of Array.from(form.children).filter(x=>x.classList.contains('form-grid'))){
  while(grid.firstChild)form.insertBefore(grid.firstChild,grid);grid.remove();
 }
}
function setupForm(form){
 const id=form.id,doc=form.ownerDocument;
 if(id==='cycle-form'&&form.hasAttribute('data-cycle-wizard'))return;
 const rules={
 'habit-form':[['Meetwijze (optioneel)',['quantitative','target','unit']],['Extra instellingen',['notes','state','from']]],
 'action-form':[['Extra opties',['notes','status','priority','deadline','subtasks']]],
 'goal-form':[['Extra doelinstellingen',['status','priority','targetDate','situation','motivation','notes']]],
 'principle-form':[['Extra opties',['favorite','archived']]],
 'achievement-form':[['Extra opties',['notes','priority','targetDate','completedDate','status','category','location','memory']]],
 'journey-event-form':[['Extra opties',['category','location','chapterId']]],
 'journey-chapter-form':[['Extra opties',['end','description']]],
 'checkin-form':[['Opmerking',['note']]],
 'measurement-form':[['Opmerking',['note']]],
 'profile-form':[['Extra profielgegevens',['birthDate','bio']]],
 'cycle-form':[['Intentie (optioneel)',['intention']]]
 };
 if(id==='reflection-form'){
  // Each writing type now has its own focused form.
 }else if(rules[id]){
  flatten(form);
  for(const [label,names] of rules[id])split(form,names,label,id+'-'+label);
  if(id==='habit-form'){
   const note=Array.from(form.children).find(x=>x.matches('p.muted'));
   const extra=form.querySelector('[data-ux-key="habit-form-Extra instellingen"]');if(note&&extra)extra.append(note);
  }
  if(id==='achievement-form'){
   // Keep measure type and conditional numeric inputs in the ordinary form.
   for(const fs of Array.from(form.querySelectorAll('fieldset'))){
    if(fs.closest('details'))continue;
    const d=panel(doc,fs.querySelector('legend')?.textContent||'Koppelingen',id+'-'+(fs.querySelector('legend')?.textContent||'links'));fs.before(d);d.append(fs);
   }
   for(const p of Array.from(form.children).filter(x=>x.matches('p.muted'))){
    const d=panel(doc,'Toelichting',id+'-help-'+p.textContent.slice(0,20));p.before(d);d.append(p);
   }
  }
  if(id==='journey-event-form'){
   const fs=form.querySelector('.journey-goals');if(fs){const d=panel(doc,'Gekoppelde doelen',id+'-goals');fs.before(d);d.append(fs);}
  }
 }
 for(const d of form.querySelectorAll('.goal-picker,.cycle-picker')){if(d.tagName==='DETAILS'){d.open=false;d.dataset.uxKey=id+'-goals';}}
 // If native validation fails, reveal the invalid control before the browser focuses it.
 form.addEventListener('invalid',e=>{for(let n=e.target.parentElement;n&&n!==form;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;},true);
}
function filterBox(form){
 const doc=form.ownerDocument;
 // Creation stays outside filters. Moving real buttons preserves delegated actions.
 const creation=Array.from(form.querySelectorAll('button[data-action]')).filter(b=>/^(goals-empty|principle-new)$/.test(b.dataset.action));
 if(creation.length){const bar=el(doc,'div','ux-create');for(const b of creation){b.classList.remove('secondary');b.classList.add('primary');bar.append(b);}form.before(bar);}
 const active=Array.from(form.elements).filter(x=>x.name&&x.type!=='button'&&x.type!=='submit'&&x.type!=='reset').some(x=>x.type==='checkbox'?x.checked:x.tagName==='SELECT'?x.selectedIndex>0:!!x.value.trim());
 const d=panel(doc,active?'Zoeken & filters · actief':'Zoeken & filters',form.id);form.before(d);d.append(form);
 // Keep current values available after collapsing, never disable controls.
}
function compactCards(main,view){
 const prefix={milestones:'ach-open-milestones-',bucket:'ach-open-bucket-',reflections:'reflect-open-',journal:'reflect-open-',cycles:'cycle-open-'}[view];
 if(!prefix)return;
 for(const grid of main.querySelectorAll('.development-grid')){
  const cards=Array.from(grid.children).filter(x=>x.matches('article.exec-card'));
  if(!cards.length||!cards.every(c=>c.querySelector('button[data-action^="'+prefix+'"]')))continue;
  grid.classList.add('ux-record-list');
  for(const card of cards){
   const old=card.querySelector('button[data-action^="'+prefix+'"]'),doc=card.ownerDocument;
   const b=el(doc,'button','ux-record-row');b.type='button';b.dataset.action=old.dataset.action;if(card.dataset.domainAccent){b.dataset.domainAccent=card.dataset.domainAccent;b.style.setProperty('--domain-accent',card.style.getPropertyValue('--domain-accent'));}
   const body=el(doc,'span','ux-record-body');
   body.append(el(doc,'strong','',card.querySelector('h3')?.textContent||old.textContent));
   const meta=[card.querySelector('.eyebrow')?.textContent,card.querySelector('.goal-meta')?.textContent,card.querySelector('.exec-progress>span')?.textContent,card.querySelector('.cycle-progress>div')?.textContent,card.querySelector('.goal-status')?.textContent].filter(Boolean).map(t=>t.trim()).filter(Boolean);
   if(meta.length)body.append(el(doc,'small','',meta.join(' · ')));
   b.append(body,el(doc,'span','ux-chevron','›'));card.replaceWith(b);
  }
 }
}
function reduceButtons(main,view){
 const doc=main.ownerDocument;
 for(const tabs of main.querySelectorAll('.exec-tabs,.reflection-intro>.actions')){
  const buttons=Array.from(tabs.children).filter(x=>x.tagName==='BUTTON'&&x.dataset.action);
  let keep;
  if(view==='actions'&&buttons.some(b=>b.dataset.action.startsWith('exec-group-')))keep=b=>['exec-group-today','exec-group-inbox','exec-group-week'].includes(b.dataset.action)||b.classList.contains('primary');
  else if(view==='reflections'&&buttons.some(b=>b.dataset.action.startsWith('reflect-new-')))keep=b=>['reflect-new-daily','reflect-new-weekly'].includes(b.dataset.action);
  else if(view==='journal'&&buttons.some(b=>b.dataset.action.startsWith('reflect-new-')))keep=b=>b.dataset.action==='reflect-new-journal';
  else if(view==='journey'&&buttons.some(b=>b.dataset.action==='journey-event-new'))keep=b=>b.dataset.action==='journey-event-new';
  else if(view==='cycles'&&buttons.some(b=>b.dataset.action==='cycle-new'))keep=b=>b.dataset.action==='cycle-new'||b.dataset.action==='cycle-list';
  if(!keep)continue;
  const more=buttons.filter(b=>!keep(b));if(!more.length)continue;
  const d=panel(doc,'Meer',view+'-more-actions');d.classList.add('ux-inline-more');
  for(const b of more){b.classList.remove('primary');b.classList.add('secondary');d.append(b);}
  tabs.append(d);
 }
}
export function captureUX(root){
 const main=root.querySelector('#main-content');if(!main)return null;
 return {view:main.dataset.uxView,screen:main.dataset.uxScreen,scroll:main.ownerDocument.defaultView?.scrollY??0,open:Object.fromEntries(Array.from(root.querySelectorAll('details[data-ux-key]')).map(d=>[d.dataset.uxKey,d.open]))};
}
export function simplifyWorkspace(root,view,previous,domains=[]){
 const main=root.querySelector('#main-content');if(!main)return;
 main.dataset.uxView=view;const doc=main.ownerDocument;
 const forms=Array.from(main.querySelectorAll('form'));
 const screen=forms.find(f=>!f.id.endsWith('-filter')&&!['habit-date','quick-action-form'].includes(f.id))?.id|| (main.querySelector('.development-grid,.compact-list,.matrix-wrap,.journey-timeline')?'list':'other');
 main.dataset.uxScreen=screen;
 for(const form of forms){if(form.id.endsWith('-filter'))filterBox(form);else setupForm(form);}
 compactCards(main,view);reduceButtons(main,view);
 enhanceGoalPickers(main,domains);
 enhanceCycleEditor(main);
 // Large optional link pickers get local search. No named control or data is added.
 for(const box of main.querySelectorAll('fieldset.exec-goals,fieldset.journey-goals,.cycle-picker')){
  if(box.closest('.goal-picker'))continue;
  const labels=Array.from(box.querySelectorAll('label')).filter(l=>l.querySelector('input[type=checkbox]'));
  if(labels.length<9)continue;
  const input=el(doc,'input','ux-picker-search');input.type='search';input.placeholder='Zoek…';input.setAttribute('aria-label','Zoek binnen koppelingen');
  const legend=box.querySelector('legend');if(legend)legend.after(input);else box.prepend(input);
  input.addEventListener('input',e=>{e.stopPropagation();const q=input.value.toLocaleLowerCase().trim();for(const label of labels)label.hidden=!(label.querySelector('input').checked||label.textContent.toLocaleLowerCase().includes(q));});
 }
 // Goal pickers and goal links share the exact same palette as the Mandala.
 for(const node of main.querySelectorAll('input[name="goalIds"],select[name="goalId"],[data-action^="goal-open-"]')){
  if(node.matches('select')){for(const option of node.options){const i=domainIndices([option.value])[0];if(i!==undefined)option.style.color=DOMAIN_COLORS[i];}continue;}
  const target=node.matches('input')?node.closest('label'):node;
  const i=domainIndices([node.matches('input')?node.value:node.dataset.action.slice(10)])[0];
  if(target&&i!==undefined&&!target.dataset.domainAccent){target.dataset.domainAccent='d'+(i+1);target.style.setProperty('--domain-accent','linear-gradient('+DOMAIN_COLORS[i]+','+DOMAIN_COLORS[i]+')');}
 }
 for(const b of main.querySelectorAll('[data-action="reflect-new-weekly"]')){if(b.parentElement?.classList.contains('actions')){b.classList.remove('primary');b.classList.add('secondary');}}

 if(view==='home'){
  const shortcuts=main.querySelector('.quick-grid');if(shortcuts){for(const b of shortcuts.querySelectorAll('[data-action="nav-cycles"],[data-action="nav-mandala"]')){const detail=Array.from(main.querySelectorAll('.dashboard-details')).find(d=>d.querySelector('summary')?.textContent.includes(b.dataset.action==='nav-cycles'?'Focus':'richting'));if(detail)detail.append(b);}}
  const status=main.querySelector('.notice');if(status?.textContent==='Gegevens lokaal opgeslagen.')status.classList.add('ux-save-notice');
 }
 // Sidebar: daily navigation visible; secondary groups expand only on demand or if active.
 for(const group of root.querySelectorAll('.desktop-nav .nav-group')){
  const title=group.querySelector('.nav-label');if(!title||title.textContent==='Dagelijks')continue;
  const d=panel(doc,title.textContent,'nav-'+title.textContent);d.classList.add('ux-nav-group');d.open=!!group.querySelector('[aria-current="page"]');title.remove();while(group.firstChild)d.append(group.firstChild);group.append(d);
 }
 if(view==='goals'&&screen==='list'){
  const filter=main.querySelector('#goal-filter');
  const filtered=filter&&Array.from(filter.elements).some(x=>x.name&&(x.tagName==='SELECT'?x.selectedIndex>0:!!x.value.trim()));
  for(const [index,d] of Array.from(main.querySelectorAll('.compact-group')).entries()){d.dataset.uxKey='goal-domain-'+index+'-'+d.querySelector('summary')?.textContent.replace(/\\s+\\d+$/,'');d.open=!!filtered;}
 }
 if(view==='goals'||view==='principles'||view==='milestones'||view==='bucket'||view==='mandala'){
  const stats=main.querySelector('.mandala-summary');if(stats){const d=panel(doc,'Statistieken',view+'-stats');stats.before(d);d.append(stats);}
 }
 for(const [i,d] of Array.from(main.querySelectorAll('.compact-group')).entries())if(!d.dataset.uxKey&&!(view==='habits'&&d.hasAttribute('data-fold')))d.dataset.uxKey='list-group-'+(d.querySelector('summary')?.textContent.replace(/\\s*\\(\\d+\\)$/, '').replace(/\\s+\\d+$/, '')||i);
 // Preserve disclosure state within the same screen, including after check-ins.
 if(previous?.view===view&&previous.screen===screen){
  for(const d of root.querySelectorAll('details[data-ux-key]'))if(!d.dataset.uxKey.startsWith('goal-domain-')&&Object.hasOwn(previous.open,d.dataset.uxKey)&&!d.querySelector('[aria-current="page"]'))d.open=previous.open[d.dataset.uxKey];
  if(screen==='list'||view==='home')doc.defaultView?.scrollTo(0,previous.scroll);
 }
 // If the user opens a row menu, keep at most one open.
 for(const menu of main.querySelectorAll('.row-menu'))menu.addEventListener('toggle',()=>{if(menu.open)for(const other of main.querySelectorAll('.row-menu[open]'))if(other!==menu)other.open=false;});
}
