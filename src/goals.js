import {updateMandala} from './mandala.js';
export const STATUSES={future:'Toekomstig',active:'Actief',maintaining:'Onderhouden',paused:'Gepauzeerd',completed:'Voltooid',archived:'Gearchiveerd'};
export const PRIORITIES={none:'Niet ingesteld',low:'Laag',medium:'Normaal',high:'Hoog'};
export const goalIds=Array.from({length:64},(_,i)=>`d${Math.floor(i/8)+1}g${i%8+1}`);
const own=(o,k)=>Object.hasOwn(o,k);
const text=(v,max)=>{if(typeof v!=='string'||v.length>max)throw Error('Ongeldige tekst (max. '+max+' tekens).');return v;};
const stamp=v=>{if(typeof v!=='string'||v.length>40||!Number.isFinite(Date.parse(v)))throw Error('Ongeldige tijdstempel.');return v;};
export function validDate(v){if(v==='')return v;if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))throw Error('Ongeldige doeldatum.');const d=new Date(v+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==v)throw Error('Ongeldige doeldatum.');return v;}
export function parseDateBE(v){v=v.trim();if(!v)return '';const m=/^(\d{2})-(\d{2})-(\d{4})$/.exec(v);if(!m)throw Error('Gebruik dd-mm-jjjj voor de doeldatum.');return validDate(`${m[3]}-${m[2]}-${m[1]}`);}
export const emptyGoal=()=>({status:'future',priority:'none',targetDate:'',situation:'',motivation:'',notes:''});
export const emptyDevelopment=()=>({goals:{},principles:[]});
function goalFields(g){if(!g||!own(STATUSES,g.status)||!own(PRIORITIES,g.priority))throw Error('Ongeldige status of prioriteit.');return {status:g.status,priority:g.priority,targetDate:validDate(g.targetDate),situation:text(g.situation,1000),motivation:text(g.motivation,1000),notes:text(g.notes,2000)};}
function history(h,fn){if(!Array.isArray(h))throw Error('Ongeldige geschiedenis.');return h.map(x=>({at:stamp(x.at),...fn(x)}));}
function goalSnapshot(g){return {title:text(g.title,100),description:text(g.description,400),...goalFields(g)};}
function principleFields(p){if(!p||!goalIds.includes(p.goalId)||typeof p.favorite!=='boolean'||typeof p.archived!=='boolean')throw Error('Ongeldig principe.');const statement=text(p.statement,500).trim();if(!statement)throw Error('Schrijf eerst een principe.');return {goalId:p.goalId,statement,favorite:p.favorite,archived:p.archived};}
export function validateDevelopment(v,mandala){if(!v||!v.goals||typeof v.goals!=='object'||Array.isArray(v.goals)||!Array.isArray(v.principles))throw Error('Ongeldige ontwikkelingsgegevens.');const goals={};for(const [id,g] of Object.entries(v.goals)){if(!goalIds.includes(id))throw Error('Onbekend doel.');goals[id]={...goalFields(g),history:history(g.history,goalSnapshot)};if(!findGoal(mandala,id).goal.title.trim())throw Error('Doel zonder titel.');}const seen=new Set();const principles=v.principles.map(p=>{if(!p||typeof p.id!=='string'||!/^p-[a-f0-9-]{36}$/.test(p.id)||seen.has(p.id))throw Error('Ongeldige of dubbele principe-ID.');seen.add(p.id);const fields=principleFields(p);if(!findGoal(mandala,fields.goalId).goal.title.trim())throw Error('Principe moet aan een ingevuld doel gekoppeld zijn.');return {id:p.id,...fields,createdAt:stamp(p.createdAt),history:history(p.history,principleFields)};});
 // Older vaults can contain several statements per goal. Keep every ID and history.
 const linked=new Set();
 for(const x of principles.slice().reverse()){
  if(x.archived)continue;
  if(linked.has(x.goalId))x.archived=true;
  linked.add(x.goalId);
 }
 return {goals,principles};
}
export function findGoal(m,id){const domain=m.domains.find(d=>d.goals.some(g=>g.id===id));if(!domain)throw Error('Onbekend doel.');return {domain,goal:domain.goals.find(g=>g.id===id)};}
export function goalDetails(p,id){return p.development.goals[id]??{...emptyGoal(),history:[]};}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function editGoal(p,id,values,at=new Date().toISOString()){
 const {goal}=findGoal(p.mandala,id),old=goalDetails(p,id);const title=text(values.title,100).trim(),description=text(values.description,400).trim();if(!title)throw Error('Geef het doel een naam. Archiveer een bestaand doel in plaats van de titel te wissen.');const fields=goalFields(values);const before=goalSnapshot({...goal,...old}),after=goalSnapshot({title,description,...fields});if(same(before,after))return p;const mandala=updateMandala(p.mandala,id,title,description);const development={...p.development,goals:{...p.development.goals,[id]:{...fields,history:goal.title.trim()?[...old.history,{at:stamp(at),...before}]:old.history}}};return {...p,mandala,development,updatedAt:at};
}
export function editMandalaItem(p,id,title,description,at=new Date().toISOString()){
 if(goalIds.includes(id)){const {goal}=findGoal(p.mandala,id);if(!goal.title.trim()&&!title.trim())return {...p,mandala:updateMandala(p.mandala,id,title,description),updatedAt:at};return editGoal(p,id,{...goalDetails(p,id),title,description},at);}
 return {...p,mandala:updateMandala(p.mandala,id,title,description),updatedAt:at};
}
export function setGoalStatus(p,id,status,at){const {goal}=findGoal(p.mandala,id);return editGoal(p,id,{...goalDetails(p,id),...goal,status},at);}
export function editPrinciple(p,id,values,at=new Date().toISOString()){
 const fields=principleFields(values);if(!findGoal(p.mandala,fields.goalId).goal.title.trim())throw Error('Kies een ingevuld doel.');const old=id?p.development.principles.find(x=>x.id===id):null;if(id&&!old)throw Error('Onbekend principe.');if(old&&same(principleFields(old),fields))return p;
 if(!fields.archived&&p.development.principles.some(x=>x.id!==id&&!x.archived&&x.goalId===fields.goalId))
  throw Error('Dit doel heeft al een principe. Pas het aan bij het doel of archiveer het eerst.');
 const next=old?{...old,...fields,history:[...old.history,{at:stamp(at),...principleFields(old)}]}:{id:'p-'+crypto.randomUUID(),...fields,createdAt:stamp(at),history:[]};const principles=old?p.development.principles.map(x=>x.id===id?next:x):[...p.development.principles,next];return {...p,development:{...p.development,principles},updatedAt:at};
}
export const allGoals=p=>p.mandala.domains.flatMap((d,i)=>d.goals.map((g,j)=>({...g,...goalDetails(p,g.id),domainId:d.id,domainTitle:d.title||`Domein ${i+1}`,number:`${i+1}.${j+1}`,di:i})));
const localDay=(now)=>`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
export function dailyPrinciple(p,now=new Date()){const a=p.development.principles.filter(x=>!x.archived&&goalDetails(p,x.goalId).status!=='archived').sort((a,b)=>a.id.localeCompare(b.id));if(!a.length)return null;const day=Math.floor(Date.parse(localDay(now)+'T00:00:00Z')/86400000);return a[((day%a.length)+a.length)%a.length];}
export function filterGoals(p,f={}){const q=(f.q||'').trim().toLowerCase();return allGoals(p).filter(g=>(f.status==='empty'?!g.title.trim():!!g.title.trim()&&(f.status==='all'||(f.status?g.status===f.status:g.status!=='archived')))&&(!f.domain||g.domainId===f.domain)&&(!f.priority||g.priority===f.priority)&&(!q||[g.title,g.description,g.domainTitle,g.situation,g.motivation,g.notes].some(s=>s.toLowerCase().includes(q))));}
export function filterPrinciples(p,f={}){const q=(f.q||'').trim().toLowerCase();return p.development.principles.filter(x=>(f.state==='all'||(f.state==='archived'?x.archived:!x.archived))&&(!f.goalId||x.goalId===f.goalId)&&(!f.favorite||x.favorite)&&(!q||[x.statement,findGoal(p.mandala,x.goalId).goal.title].some(s=>s.toLowerCase().includes(q))));}

export function saveGoal(p,id,values,at=new Date().toISOString()){
 const next=editGoal(p,id,values,at);
 if(!Object.hasOwn(values,'principle'))return next;
 const current=next.development.principles.find(x=>x.goalId===id&&!x.archived);
 const statement=values.principle.trim();
 if(!statement&&!current)return next;
 return editPrinciple(next,current?.id??null,{
  goalId:id,statement:statement||current.statement,favorite:current?.favorite??false,archived:!statement
 },at);
}
