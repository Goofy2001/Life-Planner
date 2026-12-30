// One catalogue for primary navigation, section menus, search and offline URLs.
// Only static paths go into browser history, never record IDs, dates or search terms.
export const groups = [
 {id:'home',title:'Vandaag',items:[
  ['home','Vandaag','Dagprioriteit, acties, gewoontes en dagboek','/today']
 ]},
 {id:'calendar',title:'Planner',items:[
  ['calendar','Agenda','Planning per week, maand, kwartaal en jaar','/planner'],
  ['day','Dagplanning','Tijdblokken, dagbudget en focus','/planner/day'],
  ['actions','Acties','Taken en deadlines','/planner/actions'],
  ['inbox','Inbox','Acties zonder datum of deadline','/planner/inbox']
 ]},
 {id:'habits',title:'Gewoontes',items:[
  ['habits','Gewoontes','Dag, week, maand en kwartaal','/habits'],
  ['week','Weekgewoontes','Wekelijkse doelen','/habits/week'],
  ['month','Maandgewoontes','Maandelijkse doelen','/habits/month'],
  ['quarter','Kwartaalgewoontes','Doelen per kwartaal','/habits/quarter'],
  ['matrix','Matrix','Registraties per week','/habits/matrix'],
  ['manage','Beheer','Gewoontes en routines beheren','/habits/manage'],
  ['stats','Statistieken','Voortgang per gewoonte','/habits/stats']
 ]},
 {id:'goals',title:'Doelen',items:[
  ['goals','Doelen','Prioriteiten en volgende stappen','/goals'],
  ['cycles','90 dagen','Cycli en wekelijkse evaluaties','/goals/cycles'],
  ['mandala','Mandala','Je levensvisie en 8 domeinen','/goals/mandala'],
  ['milestones','Mijlpalen','Meetbare doelen en records','/goals/milestones'],
  ['bucket','Bucketlist','Ervaringen die je wilt beleven','/goals/bucket'],
  ['principles','Principes','Persoonlijke waarden','/goals/principles']
 ]},
 {id:'journal',title:'Dagboek',items:[
  ['journal','Dagboek','Notities en dankbaarheid','/journal'],
  ['reflections','Reflecties','Dag, week, maand en jaar','/journal/reflections'],
  ['journey','Tijdlijn','Je levensverhaal en jaaroverzicht','/journal/timeline']
 ]},
 {id:'more',title:'Beheer',items:[
  ['user','Profiel','Persoonlijke gegevens','/profile'],
  ['settings','Instellingen','Synchronisatie, beveiliging en back-up','/settings']
 ]}
];
export const pages=groups.flatMap(g=>g.items);
export const mobileTabs=groups.filter(g=>g.id!=='more').map(g=>g.id);
const routes=new Map(pages.map(([id,,,path])=>[id,path]));
routes.set('more','/more');
routes.set('search','/search');
export const appPaths=['/','/index.html',...routes.values()];
export const pathFor=id=>routes.get(id)??'/today';
export const routeFor=path=>[...routes].find(([,url])=>url===path.replace(/\/$/,''))?.[0]??'home';
export const pageTitle=id=>pages.find(x=>x[0]===id)?.[1]??({more:'Meer',search:'Zoeken'}[id]??'Vandaag');
export const activeTab=id=>groups.find(g=>g.items.some(([key])=>key===id))?.id??'more';
const habitModes={week:'week',month:'month',quarter:'quarter',matrix:'matrix',manage:'all',stats:'stats'};
export function routeState(id){
 if(id==='day')return {view:'home',fullDay:true};
 if(id==='inbox')return {view:'actions',filter:{group:'inbox'}};
 if(Object.hasOwn(habitModes,id))return {view:'habits',habitMode:habitModes[id]};
 return {view:routes.has(id)?id:'home'};
}
export function currentRoute(view,ui){
 if(ui.focus?.source==='habits')return 'habits';
 if((view==='actions'||view==='habits')&&ui.screen){
  if(ui.fromGoal)return 'goals';
  if(ui.returnCalendar)return 'calendar';
  if(ui.fromPlan||ui.focus)view='home';
 }
 if(view==='home'&&(ui.fullDay||ui.plannerDay))return 'day';
 if(view==='actions'&&ui.filter?.group==='inbox')return 'inbox';
 if(view==='habits')return Object.keys(habitModes).find(id=>habitModes[id]===ui.habitMode)??view;
 return view;
}
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const iconFor=id=>({week:'calendar',month:'calendar',quarter:'calendar',day:'calendar',inbox:'actions',matrix:'calendar',manage:'settings',stats:'habits'}[id]??id);
const mainNav=(view,icon)=>mobileTabs.map(id=>{
 const selected=activeTab(view)===id;
 const label=groups.find(g=>g.id===id).title;
 return `<a href="${pathFor(id)}" data-action="nav-${id}" class="nav ${selected?'active':''}" ${selected?'aria-current="page"':''}>${icon(id)}<span>${label}</span></a>`;
}).join('');
export const desktopNav=(view,icon)=>`<div class="nav-group">${mainNav(view,icon)}</div>`;
export const mobileNav=mainNav;
export function sectionNav(view,inboxCount=0){
 const tab=activeTab(view);
 // The habit screen has its own period switcher and management menu.
 if(['home','habits'].includes(tab)||['search','more'].includes(view))return '';
 const group=groups.find(g=>g.id===tab);
 const ids=group.items.map(([id])=>id);
 const labels={day:'Dag',inbox:inboxCount?'Inbox ('+inboxCount+')':'Inbox'};
 const link=id=>`<button type="button" data-action="nav-${id}" aria-pressed="${id===view}">${esc(labels[id]??pageTitle(id))}</button>`;
 const extra=ids.slice(3);
 const links=tab!=='goals'?ids.map(link).join(''):`${ids.slice(0,3).map(link).join('')}
  <details class="row-menu section-more"><summary>${extra.includes(view)?pageTitle(view):'Meer'} ▾</summary>
   <div class="row-menu-items">${extra.map(link).join('')}</div>
  </details>`;
 return `<nav class="section-nav" aria-label="${group.title}">${links}</nav>`;
}
export function renderMore(icon){
 return `<div class="page-title"><h1>Meer</h1></div>
 <button class="module-tile search-tile" data-action="nav-search">${icon('search')}<span><strong>Zoeken in Life Tracker</strong><small>Vind doelen, acties en andere gegevens</small></span><span aria-hidden="true">›</span></button>
 <div class="module-groups">${groups.map(g=>`<section class="panel module-group"><h2>${g.title}</h2>${g.items.map(([id,n,desc])=>`<button type="button" class="module-tile" data-action="nav-${id}">${icon(iconFor(id))}<span><strong>${n}</strong><small>${desc}</small></span><span aria-hidden="true">›</span></button>`).join('')}</section>`).join('')}</div>`;
}
// Accept digits-only input from mobile numeric keyboards. Validation still happens in parseDateBE.
export function formatDateTyping(value){if(!/^[0-9\- /]*$/.test(value))return value;const iso=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);if(iso)return `${iso[3]}-${iso[2]}-${iso[1]}`;const d=value.replace(/\D/g,'').slice(0,8);return [d.slice(0,2),d.slice(2,4),d.slice(4,8)].filter(Boolean).join('-');}
