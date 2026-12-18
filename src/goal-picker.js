import {DOMAIN_COLORS} from './mandala.js';

// Goal IDs, not display titles, determine the domain. The stored form contract is unchanged.
export function goalDomain(id){return /^d[1-8]g[1-8]$/.test(String(id))?String(id).slice(0,2):'';}
export function groupGoalOptions(domains,options){
 return domains.map((d,i)=>({id:d.id,title:d.title||'Domein '+(i+1),color:DOMAIN_COLORS[i],options:options.filter(x=>goalDomain(x.id)===d.id)})).filter(d=>d.options.length);
}
const create=(doc,tag,cls='',text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function option(doc,id,text){const o=create(doc,'option','',text);o.value=id;return o;}
function domainSelect(doc,groups,required=false){
 const label=create(doc,'label','domain-picker-label','1. Levensdomein'),select=create(doc,'select','domain-picker-domain');
 select.required=required;select.append(option(doc,'','Kies een levensdomein'));
 for(const g of groups){const o=option(doc,g.id,g.id.slice(1)+'. '+g.title);o.style.color=g.color;select.append(o);}
 label.append(select);return {label,select};
}
function tint(box,groups,id){
 const color=groups.find(g=>g.id===id)?.color;
 if(color)box.style.setProperty('--picker-accent',color);else box.style.removeProperty('--picker-accent');
}
const refreshers=new WeakMap();
function multi(source,inputs,domains){
 const doc=source.ownerDocument;
 const items=inputs.map(input=>({id:input.value,input,label:input.closest('label'),title:input.closest('label')?.textContent.trim()||input.value}));
 if(items.some(x=>!x.label||!goalDomain(x.id)))return;
 const groups=groupGoalOptions(domains,items);
 if(!groups.length||groups.reduce((n,g)=>n+g.options.length,0)!==items.length)return;
 const isCycle=source.closest('form')?.id==='cycle-form';
 const wrap=source.parentElement?.matches('details.ux-disclosure')&&source.parentElement.children.length===2?source.parentElement:source;
 const box=create(doc,'fieldset','domain-goal-picker'),legend=create(doc,'legend','',isCycle?'Focusdoelen':'Gekoppelde doelen (optioneel)');
 box.append(legend);
 const {label,select}=domainSelect(doc,groups);
 box.append(label);
 const prompt=create(doc,'p','domain-picker-prompt','Kies eerst een levensdomein.');
 const step=create(doc,'div','domain-picker-step'),heading=create(doc,'div','domain-picker-label','2. Subdoelen');
 step.append(heading);box.append(prompt,step);
 for(const g of groups){
  const section=create(doc,'div','domain-picker-options');section.dataset.domain=g.id;
  for(const item of g.options){item.label.hidden=false;item.label.classList.add('domain-picker-option');section.append(item.label);}
  step.append(section);
 }
 const chosen=create(doc,'div','domain-picker-chosen');chosen.setAttribute('aria-live','polite');box.append(chosen);
 const updateSelected=()=>{
  const selected=items.filter(x=>x.input.checked);
  legend.textContent=(isCycle?'Focusdoelen':'Gekoppelde doelen (optioneel)')+' · '+selected.length+(isCycle?'/5':' geselecteerd');
  if(isCycle)for(const item of items)item.input.disabled=selected.length>=5&&!item.input.checked;
  chosen.replaceChildren();
  for(const item of selected){
   const b=create(doc,'button','domain-picker-chip',item.title+' ×');b.type='button';
   b.setAttribute('aria-label','Verwijder koppeling '+item.title);
   const color=groups.find(g=>g.id===goalDomain(item.id))?.color;
   if(color)b.style.setProperty('--picker-accent',color);
   b.addEventListener('click',()=>{item.input.checked=false;item.input.dispatchEvent(new Event('change',{bubbles:true}));updateSelected();});
   chosen.append(b);
  }
 };
 const updateDomain=()=>{
  const id=select.value;prompt.hidden=!!id;step.hidden=!id;
  for(const section of step.querySelectorAll('[data-domain]'))section.hidden=section.dataset.domain!==id;
  tint(box,groups,id);
 };
 select.value=goalDomain(items.find(x=>x.input.checked)?.id);
 select.addEventListener('change',e=>{e.stopPropagation();updateDomain();});
 select.addEventListener('input',e=>e.stopPropagation());
 box.addEventListener('change',e=>{if(e.target.name==='goalIds')updateSelected();});
 wrap.replaceWith(box);updateDomain();updateSelected();
 refreshers.set(box,()=>{if(!select.value)select.value=goalDomain(items.find(x=>x.input.checked)?.id);updateDomain();updateSelected();});
}
function single(original,domains){
 const label=original.closest('label');if(!label)return;
 const doc=original.ownerDocument,required=!!original.closest('#principle-form');
 const items=Array.from(original.options).filter(o=>goalDomain(o.value)).map(o=>({id:o.value,title:o.textContent}));
 const groups=groupGoalOptions(domains,items);
 if(!groups.length)return;
 const box=create(doc,'div','domain-goal-picker domain-goal-single');
 const {label:domainLabel,select:domain}=domainSelect(doc,groups,required);
 const goalLabel=create(doc,'label','domain-picker-label','2. Subdoel'),goal=create(doc,'select','domain-picker-goal');
 goal.required=required;goalLabel.append(goal);
 // Keep every option in the original named control for FormData and draft restoration.
 original.hidden=true;original.required=false;original.setAttribute('aria-hidden','true');original.tabIndex=-1;
 box.append(domainLabel,goalLabel,original);label.replaceWith(box);
 const update=(selected='')=>{
  const g=groups.find(x=>x.id===domain.value);
  goal.replaceChildren(option(doc,'',required?'Kies een subdoel':'Alle subdoelen'));
  for(const item of g?.options??[])goal.append(option(doc,item.id,item.title));
  goal.value=g?.options.some(x=>x.id===selected)?selected:'';
  goalLabel.hidden=!g;goal.disabled=!g;tint(box,groups,domain.value);
 };
 const sync=()=>{domain.value=goalDomain(original.value);update(original.value);};
 domain.addEventListener('input',e=>e.stopPropagation());
 domain.addEventListener('change',e=>{e.stopPropagation();original.value='';update();original.dispatchEvent(new Event('change',{bubbles:true}));});
 goal.addEventListener('input',e=>e.stopPropagation());
 goal.addEventListener('change',e=>{e.stopPropagation();original.value=goal.value;original.dispatchEvent(new Event('change',{bubbles:true}));});
 sync();refreshers.set(box,sync);
}
export function enhanceGoalPickers(root,domains){
 const inputs=Array.from(root.querySelectorAll('input[type="checkbox"][name="goalIds"]'));
 const hosts=new Map();
 for(const input of inputs){
  const host=input.closest('.goal-picker')||input.closest('fieldset')||input.closest('.cycle-picker')?.closest('details');
  if(!host||host.classList.contains('domain-goal-picker'))continue;
  if(!hosts.has(host))hosts.set(host,[]);hosts.get(host).push(input);
 }
 for(const [host,items] of hosts)multi(host,items,domains);
 for(const original of Array.from(root.querySelectorAll('select[name="goalId"]')))if(!original.closest('.domain-goal-picker'))single(original,domains);
}
export function refreshGoalPickers(root){
 for(const box of root.querySelectorAll('.domain-goal-picker'))refreshers.get(box)?.();
}
