// A single navigation definition shared by desktop, mobile and search.
export const groups = [
  { title: 'Dagelijks', items: [['home','Vandaag','Dagoverzicht en aandachtspunten'],['calendar','Planning','Week, maand, kwartaal en jaar'],['habits','Gewoontes','Check-ins en voortgang'],['actions','Acties','Taken en deadlines']] },
  { title: 'Doelen en planning', items: [['mandala','Mandala','Je levensvisie en 8 domeinen'],['goals','Doelen','Prioriteiten en gekoppelde activiteiten'],['principles','Principes','Persoonlijke waarden'],['cycles','90 dagen','Focus en wekelijkse evaluaties']] },
  { title: 'Mijlpalen en ervaringen', items: [['milestones','Mijlpalen','Meetbare doelen en records'],['bucket','Bucketlist','Ervaringen die je wilt beleven'],['journey','Tijdlijn','Jouw levensverhaal']] },
  { title: 'Reflectie', items: [['reflections','Reflecties','Dag, week, maand en jaar'],['journal','Dagboek','Vrij schrijven en dankbaarheid']] },
  { title: 'Beheer', items: [['user','Profiel','Persoonlijke gegevens'],['settings','Instellingen','Synchronisatie, beveiliging en back-up']] }
];
export const pages=groups.flatMap(g=>g.items);
export const mobileTabs=['home','calendar','goals','habits','journal'];
const lanes={home:['home'],calendar:['calendar','actions'],goals:['goals','mandala','cycles','milestones','bucket','principles'],habits:['habits'],journal:['journal','reflections','journey'],more:['more','user','settings']};
export function sectionNav(view){
 const items=lanes[activeTab(view)];
 if(items.length<2||view==='search'||view==='more')return '';
 const link=id=>`<button type="button" data-action="nav-${id}" aria-pressed="${id===view}">${id==='calendar'?'Agenda':pageTitle(id)}</button>`;
 if(items.length<=3)return `<nav class="section-nav" aria-label="Onderdelen">${items.map(link).join('')}</nav>`;
 const visible=['goals','cycles'];
 const others=items.filter(id=>!visible.includes(id));
 return `<nav class="section-nav" aria-label="Onderdelen">${visible.map(link).join('')}
  <details class="row-menu section-more"><summary>${others.includes(view)?pageTitle(view):'Meer'} ▾</summary>
   <div class="row-menu-items">${others.map(link).join('')}</div>
  </details></nav>`;
}
export const pageTitle=id=>pages.find(x=>x[0]===id)?.[1]??({more:'Meer',search:'Zoeken'}[id]??'Vandaag');
export const activeTab=id=>Object.keys(lanes).find(key=>lanes[key].includes(id))??'more';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const navButton=(id,label,view,icon,mobile=false)=>`<button type="button" data-action="nav-${id}" class="nav ${view===id?'active':''}" ${view===id?'aria-current="page"':''} ${mobile&&id==='more'&&view===id?'aria-label="Meer, overige modules"':''}>${icon(id)}<span>${esc(label)}</span></button>`;
const mainLabel=pageTitle;
export const desktopNav=(view,icon)=>`<div class="nav-group">${mobileTabs.map(id=>navButton(id,mainLabel(id),activeTab(view),icon)).join('')}</div>
 <details class="nav-group nav-short" data-ux-key="nav-short"><summary>Snel naar</summary>${['actions','mandala','cycles','reflections'].map(id=>navButton(id,pageTitle(id),'',icon)).join('')}</details>`;
export const mobileNav=(view,icon)=>mobileTabs.map(id=>navButton(id,mainLabel(id),activeTab(view),icon,true)).join('');
export function renderMore(icon){return `<div class="page-title"><h1>Meer</h1></div><button class="module-tile search-tile" data-action="nav-search">${icon('search')}<span><strong>Zoeken in Life Tracker</strong><small>Vind doelen, acties en andere gegevens</small></span><span aria-hidden="true">›</span></button><div class="module-groups">${groups.map(g=>`<section class="panel module-group"><h2>${esc(g.title)}</h2>${g.items.map(([id,n,desc])=>`<button type="button" class="module-tile" data-action="nav-${id}">${icon(id)}<span><strong>${esc(n)}</strong><small>${esc(desc)}</small></span><span aria-hidden="true">›</span></button>`).join('')}</section>`).join('')}</div>`;}

// Accept digits-only input from mobile numeric keyboards. Validation still happens in parseDateBE.
export function formatDateTyping(value){if(!/^[0-9\- /]*$/.test(value))return value;const iso=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);if(iso)return `${iso[3]}-${iso[2]}-${iso[1]}`;const d=value.replace(/\D/g,'').slice(0,8);return [d.slice(0,2),d.slice(2,4),d.slice(4,8)].filter(Boolean).join('-');}
