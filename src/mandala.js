// A fixed 8 × 8 structure, with stable IDs for future goal modules.
export const POSITIONS=[0,1,2,3,5,6,7,8];
export const DOMAIN_COLORS=['#7654bd','#426d9c','#287c79','#a46c27','#a04f79','#637b36','#5d60b0','#9b5744'];
export const emptyMandala=()=>({domains:Array.from({length:8},(_,i)=>({id:`d${i+1}`,title:'',description:'',goals:Array.from({length:8},(_,j)=>({id:`d${i+1}g${j+1}`,title:'',description:''}))}))});
function str(value,max){if(typeof value!=='string'||value.length>max)throw Error('Ongeldige Mandala-tekst.');return value;}
export function validateMandala(value){if(!value||!Array.isArray(value.domains)||value.domains.length!==8)throw Error('Mandala vereist acht levensdomeinen.');return {domains:value.domains.map((d,i)=>{const id=`d${i+1}`;if(!d||d.id!==id||!Array.isArray(d.goals)||d.goals.length!==8)throw Error('Ongeldig levensdomein.');return {id,title:str(d.title,100),description:str(d.description,400),goals:d.goals.map((g,j)=>{if(!g||g.id!==`${id}g${j+1}`)throw Error('Ongeldig subdoel.');return {id:g.id,title:str(g.title,100),description:str(g.description,400)};})};})};}
export function updateMandala(value,id,title,description){const m=validateMandala(value);title=str(title.trim(),100);description=str(description.trim(),400);const target=m.domains.find(d=>d.id===id)||m.domains.flatMap(d=>d.goals).find(g=>g.id===id);if(!target)throw Error('Onbekend Mandala-onderdeel.');target.title=title;target.description=description;return validateMandala(m);}
export const domainCount=d=>d.goals.filter(g=>g.title.trim()).length;
export const mandalaCounts=m=>({domains:m.domains.filter(d=>d.title.trim()).length,goals:m.domains.reduce((n,d)=>n+domainCount(d),0)});
// Nine blocks, each nine cells. The middle block repeats the domain titles.
export function mandalaBlocks(m,vision){return Array.from({length:9},(_,block)=>Array.from({length:9},(_,cell)=>{const di=POSITIONS.indexOf(block),gi=POSITIONS.indexOf(cell);if(block===4){if(cell===4)return {kind:'vision',id:'vision',title:vision};const d=m.domains[gi];return {kind:'domain',id:d.id,title:d.title,di:gi};}const d=m.domains[di];if(cell===4)return {kind:'domain',id:d.id,title:d.title,di};const g=d.goals[gi];return {kind:'goal',id:g.id,title:g.title,di,gi};}));}

// Derive visual accents from stable Mandala IDs, never from mutable titles.
export function domainIndices(ids=[]){return [...new Set(ids.map(id=>/^d([1-8])(?:g[1-8])?$/.exec(String(id))?.[1]).filter(Boolean).map(n=>Number(n)-1))].sort((a,b)=>a-b);}
export function domainAccent(ids=[]){
 const indices=domainIndices(ids);if(!indices.length)return '';
 const stops=indices.flatMap((i,n)=>[DOMAIN_COLORS[i]+' '+(n*100/indices.length)+'%',DOMAIN_COLORS[i]+' '+((n+1)*100/indices.length)+'%']);
 return 'data-domain-accent="'+indices.map(i=>'d'+(i+1)).join(' ')+'" style="--domain-accent:linear-gradient(to bottom,'+stops.join(',')+')"';
}
