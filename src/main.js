import {renderWorkspace} from './workspaces.js';
import {timeline,period,editBlock,bindMoves,place,swap,finish} from './calendar.js';
import {sessions} from './execution.js';
import {captureAction,planAction} from './planner.js';
import {todayList,queue,completeRoutine,moveHabit,updateMany,opt} from './routines.js';
import {enhanceCycleEditor} from './cycle-editor.js';
import {refreshGoalPickers} from './goal-picker.js';
import {captureUX,simplifyWorkspace} from './ux.js';
import {routeFor,pathFor,routeState,currentRoute,activeTab,pageTitle,sectionNav,desktopNav,mobileNav,renderMore,formatDateTyping} from './navigation.js';
import {searchIndex,renderSearch,renderSearchResults} from './search.js';
import {editEvent,editChapter,archiveJourney,recordVision} from './journey.js';
import {eventValues,chapterValues} from './journey-view.js';
import {editCycle,activateCycle,reviewCycle,finishCycle,archiveCycle} from './cycles.js';
import {cycleValues,reviewValues} from './cycles-view.js';
import {editReflection,periodStart,PERIODIC} from './reflections.js';
import {reflectionValues} from './reflections-view.js';
import {editAchievement,editMeasurement} from './achievements.js';
import {actionGroup,filterActions,scheduleFields,planHabitState,HABIT_STATES,habitModeFor,editHabit,logHabit,editAction,localDate,addDays,subtasksFromText,scheduleAt} from './execution.js';
import {quickKind} from './execution-view.js';
import {saveGoal,editMandalaItem,setGoalStatus,editPrinciple,goalDetails,parseDateBE} from './goals.js';
import {VERSION,MAX_CIPHER,MAX_BACKUP,defaultProfile,dateBE,validateProfile,syncDecision,backupFile,parseBackup} from './model.js';
import {newSalt,derive,seal,open,sealPhoto,openPhoto} from './crypto.js';
import {readLocal,writeLocal} from './storage.js';
const env=import.meta.env??{};
const config={apiKey:env.VITE_FIREBASE_API_KEY,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,projectId:env.VITE_FIREBASE_PROJECT_ID,appId:env.VITE_FIREBASE_APP_ID,messagingSenderId:env.VITE_FIREBASE_MESSAGING_SENDER_ID};
const configured=Boolean(config.apiKey&&config.authDomain&&config.projectId&&config.appId&&env.VITE_OWNER_UID);
const root=document.querySelector('#app');
let searchUI={q:'',includePrivate:false,includeArchived:false}, searchRows=[];
const resetSearch=()=>{searchUI={q:'',includePrivate:false,includeArchived:false};searchRows=[];};
let journeyUI={};
let cycleUI={};
let reflectionUI={};
let achievementUI={};
let executionUI={day:localDate(),filter:{group:'today'}};
const resetExecution=()=>{executionUI={...preferences(),light:executionUI.lightDay===localDate()&&executionUI.light,lightDay:localDate(),day:localDate(),filter:{group:'today'}};};
let goalSelection=null,principleSelection=null,returnGoal=null,goalFilter={},principleFilter={};
const resetDevelopment=()=>{quickActionDraft='';resetSearch();journeyUI={};cycleUI={};reflectionUI={};achievementUI={};resetExecution();goalSelection=principleSelection=returnGoal=null;goalFilter={};principleFilter={};};
let mandalaSelection=null,mandalaLayout=matchMedia('(max-width: 650px)').matches?'domains':'chart';
let cloud=null,user=null,scope=null,mode=null,record=null,key=null,profile=null,photoData=null,remote=null,remoteKnown=false,view='home',busy=false,conflict=false,notice='',status='Niet verbonden',dirtyForm=false,installEvent=null,swReg=null,updateReady=false,reloadPending=false,epoch=0;
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const icons={calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1"/>',play:'<path d="M7 4v16l13-8Z"/>',more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',journey:'<path d="M6 3v18m0-16h12m-12 7h8m-8 7h12"/><circle cx="6" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="6" cy="19" r="2"/>',cycles:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M7 2v4m10-4v4M3 9h18m-12 5h6m-3-3v6"/>',reflections:'<path d="M3 5h18v14H3zM7 9h10m-10 4h6"/>',journal:'<path d="M4 3h16v18H4zM8 3v18m4-13h4m-4 4h4"/>',milestones:'<path d="M8 21h8m-4-4v4M7 3h10v7a5 5 0 0 1-10 0zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4"/>',bucket:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 5V3h8v2M3 11h18m-12 0v3h6v-3"/>',habits:'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M7 2v4m10-4v4M3 9h18m-14 6 3 3 6-7"/>',actions:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m7 9 2 2 3-4m-5 9 2 2 3-4m2-4h3m-3 7h3"/>',goals:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',principles:'<path d="M4 4h6a2 2 0 0 1 2 2v15a3 3 0 0 0-3-3H4zm16 0h-6a2 2 0 0 0-2 2v15a3 3 0 0 1 3-3h5z"/>',mandala:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>',home:'<path d="M3 10 12 3l9 7v10H4V10m5 10v-7h6v7"/>',user:'<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',cloud:'<path d="M6 17a4 4 0 1 1 1-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6Z"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4Z"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>'};
const icon=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[n]??''}</svg>`;
const brand=()=>`<div class="brand"><div class="logo">${icon('compass')}</div><strong>Life Tracker</strong></div>`;
const btn=(a,t,cls='secondary')=>`<button type="button" class="${cls}" data-action="${a}" ${busy?'disabled':''}>${t}</button>`;
const field=(label,name,value,extra='')=>`<label>${label}<input name="${name}" value="${esc(value)}" ${extra}></label>`;
const textfield=(label,name,value,max)=>`<label>${label}<textarea name="${name}" maxlength="${max}" rows="4">${esc(value)}</textarea></label>`;
let quickActionDraft='',draftDay='',renderedDay='';
const banner=()=>`${notice?`<div class="notice" role="status">${esc(notice)}</div>`:''}${reloadPending||updateReady?`<div class="notice update">${reloadPending?'Nieuwe versie actief. Herlaad om bij te werken.':'Nieuwe versie beschikbaar.'} ${btn('update',reloadPending?'Herlaad applicatie':'Update installeren')}</div>`:''}`;
// Route changes reset transient editors without touching vault data or saved preferences.
function openRoute(id){
 const {view:next,...options}=routeState(id);
 if(view!==next)resetSearch();
 view=next;
 journeyUI={};cycleUI={};reflectionUI={};achievementUI={};
 resetExecution();Object.assign(executionUI,options);
 mandalaSelection=goalSelection=principleSelection=returnGoal=null;
 if(id==='goals')goalFilter={};
 dirtyForm=false;notice='';
}
function navigate(id){
 if(!discard())return false;
 if(['home','day'].includes(id)&&quickActionDraft.trim()&&draftDay!==localDate()){
  if(!confirm('Niet-opgeslagen actie voor '+dateBE(draftDay)+' verwerpen?'))return false;
  quickActionDraft='';
 }
 openRoute(id);
 render();window.scrollTo(0,0);
 if(view==='search')root.querySelector('#global-query')?.focus();
 else root.querySelector('#main-content')?.focus({preventScroll:true});
 return true;
}
window.addEventListener('popstate',()=>{
 if(!profile)return;
 if(busy||root.querySelector('dialog[open]')||!navigate(routeFor(location.pathname))){
  history.pushState(null,'',pathFor(currentRoute(view,executionUI)));
 }
});
function render(){
 const previousUX=captureUX(root);
 const oldNavTop=root.querySelector('.desktop-nav')?.scrollTop??0;
 if(!profile){document.title='Life Tracker';root.innerHTML=`<main class="gate"><section class="gate-card">${brand()}
 ${banner()}${!mode?`<h1>Aanmelden</h1>${configured?btn('google','Verder met Google','primary'): '<div class="muted-box">Firebase is nog niet geconfigureerd. De demo werkt zonder cloud.</div>'}${btn('demo','Lokale demo','secondary')}${installEvent?btn('install','App installeren','quiet'):''}`:`<h2>${record||remote?'Ontgrendel je kluis':'Maak je kluis aan'}</h2><p>${mode==='demo'?'Gegevens blijven in deze browser.':'Alleen het ingestelde Google-account heeft toegang.'} ${record||remote?'Voer je bestaande wachtzin in.':'Kies een lange unieke wachtzin. Bewaar die veilig. Zonder wachtzin kun je de kluis niet herstellen.'}</p>${mode==='cloud'&&!record&&!remoteKnown?'<div class="muted-box">Cloudstatus nog onbekend. Verbind met internet vóór de eerste toegang.</div>':''}<form id="unlock-form"><label>Wachtzin<input name="pass" type="password" minlength="12" maxlength="1024" autocomplete="${record||remote?'current-password':'new-password'}" required></label>${!record&&!remote?'<label>Herhaal wachtzin<input name="confirm" type="password" minlength="12" maxlength="1024" autocomplete="new-password" required></label>':''}<button class="primary" ${busy||mode==='cloud'&&!record&&!remoteKnown?'disabled':''}>${record||remote?'Ontgrendelen':'Kluis aanmaken'}</button></form>${mode==='cloud'&&!record&&!remoteKnown?btn('reload-vault','Cloud opnieuw controleren'):''}${btn('leave',mode==='cloud'?'Afmelden':'Terug','quiet')}`}</section><footer>${mode==='demo'?'Lokale demo · ':''}${VERSION}</footer></main>`;return;}
 renderedDay=localDate();
 if(quickActionDraft.trim()&&draftDay&&draftDay!==renderedDay&&view==='home'&&!executionUI.plannerDay){
  if(draftDay>renderedDay)executionUI.plannerDay=draftDay;
  else draftDay=renderedDay;
 }
 if(executionUI.lightDay!==localDate())executionUI.light=false;
 const label=mode==='demo'?'Lokale demo':status;const route=currentRoute(view,executionUI);
 const path=pathFor(route);
 if(location.pathname!==path){
  const canonical=pathFor(routeFor(location.pathname));
  const method=location.pathname===canonical?'pushState':'replaceState';
  history[method](null,'',path);
 }
 document.title=pageTitle(route)+' · Life Tracker';
 const navHTML=desktopNav(route,icon);
 const inbox=activeTab(route)==='calendar'?profile.execution.actions.filter(a=>actionGroup(a,renderedDay)==='inbox').length:0;
 let content=renderWorkspace(view,profile,{
  execution:executionUI,draft:quickActionDraft,icon,
  goalSelection,goalFilter,mandalaSelection,mandalaLayout,principleSelection,principleFilter,returnGoal,
  cycle:cycleUI,achievement:achievementUI,journey:journeyUI,reflection:reflectionUI
 });
 if(view==='more')content=renderMore(icon);
 if(view==='search'){searchRows=searchIndex(profile,searchUI);content=renderSearch(searchRows,searchUI);}
 if(view==='user'){content=`<div class="page-title"><h1>Profiel</h1></div><article class="panel"><div class="profile-head"><div class="avatar">${photoData?`<img alt="Lokale profielfoto" src="${esc(photoData)}">`:esc((profile.name||'L').slice(0,1).toUpperCase())}</div><div><h2>${esc(profile.name||'Jouw profiel')}</h2><small>Aangemaakt op ${dateBE(profile.createdAt)}</small></div></div><div class="actions photo-actions">${btn('photo','Profielfoto kiezen')}${photoData?btn('remove-photo','Foto verwijderen'):''}<input id="photo-file" type="file" accept="image/png,image/jpeg,image/webp" hidden><small>Versleuteld, alleen op dit apparaat.</small></div><form id="profile-form">${field('Naam','name',profile.name,'maxlength="100" autocomplete="name"')}${field('Geboortedatum (dd-mm-jjjj)','birthDate',dateBE(profile.birthDate)==='—'?'':dateBE(profile.birthDate),'placeholder="dd-mm-jjjj" maxlength="10" inputmode="numeric"')}${textfield('Centrale levensvisie','vision',profile.vision,1000)}${textfield('Over mij','bio',profile.bio,3000)}<div class="actions"><button class="primary" ${busy?'disabled':''}>Profiel opslaan</button>${btn('reset-form','Wijzigingen annuleren')}</div></form></article>`;}
 if(view==='settings'){content=`<div class="page-title"><h1>Instellingen</h1></div><article class="panel"><h2>${icon('cloud')} Opslag & synchronisatie</h2><dl><dt>Modus</dt><dd>${mode==='demo'?'Lokale demo':'Firebase (privé)'}</dd><dt>Netwerk</dt><dd>${navigator.onLine?'Online':'Offline'}</dd><dt>Status</dt><dd>${esc(label)}</dd><dt>Cloudrevisie</dt><dd>${mode==='cloud'?record.baseRev:'—'}</dd><dt>Kluiscapaciteit</dt><dd>${(record.envelope.ciphertext.length/MAX_CIPHER*100).toFixed(1)}% gebruikt</dd></dl>${record.envelope.ciphertext.length/MAX_CIPHER>=.8?'<p>De kluis nadert haar opslaglimiet. Maak een back-up; verdere grote uitbreidingen kunnen geweigerd worden.</p>':''}<progress class="vault-usage" aria-label="Gebruikte kluiscapaciteit" max="${MAX_CIPHER}" value="${record.envelope.ciphertext.length}"></progress><div class="actions">${mode==='cloud'?btn('sync','Nu synchroniseren','primary'):''}${btn('persist-storage','Offline opslag beschermen')}</div></article><article class="panel"><h2>${icon('lock')} Beveiliging</h2><p>Je gegevens worden vóór opslag versleuteld. De wachtzin en sleutel worden niet bewaard.</p><div class="actions">${btn('lock','Kluis vergrendelen')}${btn('leave',mode==='cloud'?'Afmelden':'Demo verlaten')}</div></article><article class="panel"><h2>${icon('download')} Back-up & herstel</h2><p>Download een versleutelde back-up van je volledige kluis inclusief dagboek en reflecties (exclusief lokale profielfoto). Bewaar deze samen met de bijbehorende wachtzin op een veilige plaats. Herstel vervangt alle huidige kluisgegevens.</p><div class="actions">${btn('backup','Back-up downloaden','primary')}${btn('restore','Back-up herstellen')}</div><input id="backup-file" type="file" accept=".json,application/json" hidden></article><article class="panel"><h2>Applicatie</h2><dl><dt>Versie</dt><dd>${VERSION}</dd><dt>Taal & datum</dt><dd>Nederlands (België) · dd-mm-jjjj</dd></dl><div class="actions">${btn('install','App installeren')}${btn('check-update','Controleer op updates')}</div></article>${mode==='demo'?`<article class="panel"><h2>Voorbeeldgegevens</h2><p>Probeer alle modules met fictieve gegevens. Dit vervangt alleen deze lokale demokluis, nooit je cloudkluis.</p>${btn('sample-demo','Voorbeeldgegevens laden','primary')}</article>`:''}`;}
 root.innerHTML=`<div class="shell"><aside>${brand()}<nav class="desktop-nav" aria-label="Hoofdnavigatie">${navHTML}</nav></aside><div class="workspace"><header><div class="mobile-brand">${brand()}</div>
 <button type="button" class="find-desk" data-action="nav-search">${icon('search')} Zoeken <kbd>Ctrl K</kbd></button><div class="status-pill" role="status"><span class="dot ${record.dirty&&mode==='cloud'?'pending':''}"></span>${esc(label)}</div><button type="button" class="icon-btn" aria-label="Zoeken" title="Zoeken (Ctrl+K)" data-action="nav-search">${icon('search')}</button><button type="button" class="icon-btn" aria-label="Kluis vergrendelen" title="Kluis vergrendelen" data-action="lock">${icon('lock')}</button><button type="button" class="user-circle" aria-label="Alle onderdelen, profiel en instellingen" data-action="nav-more">${photoData?`<img src="${esc(photoData)}" alt="">`:esc([...profile.name.trim()][0]?.toUpperCase()||'☰')}</button></header><main class="content" id="main-content" tabindex="-1">${banner()}${conflict?`<div class="conflict" role="alert"><strong>Synchronisatieconflict</strong><p>De cloudversie verschilt van je lokale versie. Download eerst een back-up. Kies bewust welke versie behouden blijft.</p><div class="actions">${btn('backup','Lokale back-up')}${btn('remote','Cloudversie laden')}${btn('overwrite','Lokale versie behouden')}</div></div>`:''}${executionUI.focus&&view==='home'?'':sectionNav(route,inbox)}${content}</main><div class="mobile-nav"><nav aria-label="Mobiele hoofdnavigatie">${mobileNav(route,icon)}</nav></div></div></div>`;
 simplifyWorkspace(root,view,previousUX,profile.mandala.domains);refreshConditionalFields();applyHabitSearch();const side=root.querySelector('.desktop-nav');if(side){side.scrollTop=oldNavTop;const current=side.querySelector('[aria-current="page"]');if(current&&side.clientHeight){const a=current.getBoundingClientRect(),b=side.getBoundingClientRect();if(a.bottom>b.bottom)side.scrollTop+=a.bottom-b.bottom+6;else if(a.top<b.top)side.scrollTop-=b.top-a.top+6;}}
}
const preferenceKeys=['domain','manageStatus','managePeriod','groupBy','orderBy','direction','density','hideDone'];
function remember(){
 try{localStorage.setItem('habit-view-'+mode,JSON.stringify(Object.fromEntries(preferenceKeys.map(k=>[k,executionUI[k]]))));}catch{}
}
function preferences(){
 try{
  const prefs=JSON.parse(localStorage.getItem('habit-view-'+mode)||'{}');
  return Object.fromEntries(preferenceKeys.filter(k=>typeof prefs[k]==='boolean'||typeof prefs[k]==='string'&&/^[a-z0-9]*$/i.test(prefs[k])).map(k=>[k,prefs[k]]));
 }catch{return {};}
}
function calendarSave(next){
 const before=profile;
 if(next===before)return;
 quickSave('Planning bijgewerkt',()=>next,()=>before);
}
bindMoves(root,(id,target)=>{
 if(busy||!profile)return;
 try{
  const a=profile.execution.actions.find(x=>x.id===id);
  if(target.swap){
   const other=profile.execution.actions.find(x=>x.id===target.swap);
   if(a.plannedDate>=localDate())return calendarSave(swap(profile,id,target.swap));
   // An unscheduled or overdue task joins this day, leaving the other task in place.
   target={drop:other.plannedDate};
  }
  const day=target.drop==='inbox'?'':target.drop;
  const slot={start:null,minutes:30,star:false,actual:null,...a.slot};
  if(target.minute!=null)slot.start=Number(target.minute);
  if(a.plannedDate!==day)slot.star=false;
  calendarSave(place(profile,id,day,slot,localDate(),true));
 }catch(e){notice=e.message;render();}
});
function calAction(action){
 const ui=executionUI,today=localDate(),anchor=ui.anchor||today;
 const cmd=action.split('-')[1],value=action.slice(cmd.length+5);
 if(cmd==='jump'){
  const target=root.querySelector({time:'.time-section',habits:'.plan-daily,.targets',tasks:'.plan-actions'}[value]);
  if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView();}
  return;
 }
 if(cmd==='new'||cmd==='edit'){
  const id=cmd==='edit'?value:null;
  const day=id?ui.plannerDay??today:value.slice(0,10);
  editBlock(profile,id,day,value.slice(11)?Number(value.slice(11)):undefined,calendarSave,key=>{
   ui.returnCalendar=view==='calendar';
   ui.fromPlan=view==='home';view='actions';ui.screen='edit';ui.id=key;render();
  });
  return;
 }
 if(cmd==='day'||cmd==='week'){
  if(quickActionDraft.trim()&&draftDay!==value&&!confirm('Niet-opgeslagen actie verwerpen?'))return;
  if(draftDay!==value)quickActionDraft='';
  if(cmd==='day'){view='home';ui.fullDay=true;ui.plannerDay=value===today?null:value;}
  else{view='calendar';ui.anchor=value;ui.span='week';}
 }else if(cmd==='review'){
  view='reflections';reflectionUI={screen:'edit',type:'weekly',date:value,id:'new'};
 }else if(cmd==='month'){ui.span='month';ui.anchor=value;}
 else if(cmd==='range')ui.span=value;
 else if(cmd==='now')ui.anchor=today;
 else if(cmd==='prev'||cmd==='next')ui.anchor=period(anchor,ui.span||'week',cmd==='prev'?-1:1).start;
 notice='';render();window.scrollTo(0,0);
}

function plannerAction(action){
 const today=localDate(),ui=executionUI;
 if(action==='plan-expand'){
  ui.fullDay=true;
 }else if(action.startsWith('plan-day-')){
  if((ui.plannerDay||today)===action.slice(9))return;
  if(quickActionDraft.trim()&&!confirm('Niet-opgeslagen actie verwerpen?'))return;
  quickActionDraft='';
  ui.plannerDay=action.slice(9)===today?null:action.slice(9);
  ui.range=null;
 }else if(action.startsWith('plan-range-')){
  ui.range=action.slice(11);
 }else if(action.startsWith('plan-habits-')){
  resetExecution();executionUI.day=action.slice(12);view='habits';
 }else if(action.startsWith('plan-move-')||action.startsWith('plan-inbox-')){
  const move=action.startsWith('plan-move-');
  const date=move?action.slice(10,20):'',id=action.slice(move?21:11);
  return scheduleTask(id,date);
 }else if(action.startsWith('plan-date-')||action.startsWith('plan-goal-')){
  const id=action.slice(10);
  const a=action.startsWith('plan-date-')?profile.execution.actions.find(x=>x.id===id):null;
  const g=action.startsWith('plan-goal-')?profile.mandala.domains.flatMap(d=>d.goals).find(x=>x.id===id):null;
  if(!a&&!g)return;
  const dialog=document.createElement('dialog');
  dialog.className='rt-editor plan-dialog';
  dialog.innerHTML=`<form><h2>${g?'Volgende actie':'Actie inplannen'}</h2><p>${esc((a||g).title)}</p>
   ${g?'<label>Actie<input name="title" required maxlength="120" autofocus></label>':''}
   <label>Uitvoeren op<input type="date" name="date" min="${today}" required value="${a?.plannedDate>=today?a.plannedDate:today}"></label>
   ${a?.deadline?`<small>Deadline blijft ${dateBE(a.deadline)}.</small>`:''}
   <div class="actions"><button class="primary">Inplannen</button><button type="button" class="quiet">Annuleren</button></div></form>`;
  root.append(dialog);
  dialog.onclose=()=>dialog.remove();
  dialog.querySelector('.quiet').onclick=()=>dialog.close();
  dialog.querySelector('form').onsubmit=e=>{
   e.preventDefault();e.stopPropagation();
   const values=new FormData(e.target),date=String(values.get('date'));
   if(g&&!String(values.get('title')).trim()){e.target.elements.namedItem('title').focus();return;}
   dialog.close();
   if(g)run(async()=>{
    await save(captureAction(profile,String(values.get('title')),date,id));
    if(!notice)notice='Actie ingepland voor '+dateBE(date)+'.';
   });
   else scheduleTask(id,date);
  };
  dialog.showModal();
  return;
 }else return;
 notice='';render();
 if(!action.startsWith('plan-range-'))window.scrollTo(0,0);
 if(action==='plan-expand')root.querySelector('#main-content')?.focus({preventScroll:true});
}
// The inverse changes a single item. A render, lock or newer operation invalidates the shortcut.
async function quickSave(label,change,undo){
 let saved=false;
 await run(async()=>{await save(change());saved=true;});
 if(!saved||!profile||conflict||notice)return;
 const confirmation=document.createElement('div');
 const message=document.createElement('span');
 const reverse=document.createElement('button');
 confirmation.className='undo-line';
 confirmation.setAttribute('role','status');
 message.textContent=label;
 reverse.type='button';
 reverse.textContent='Ongedaan maken';
 reverse.onclick=()=>{
  if(busy||!confirmation.isConnected||dirtyForm)return;
  confirmation.remove();
  run(()=>save(undo()));
 };
 confirmation.append(message,reverse);
 root.append(confirmation);
 function expire(){
  if(!confirmation.isConnected)return;
  if(confirmation.matches(':focus-within,:hover'))setTimeout(expire,1500);
  else confirmation.remove();
 }
 setTimeout(expire,7500);
}
function scheduleTask(id,date){
 const a=profile.execution.actions.find(x=>x.id===id);
 run(async()=>{
  await save(planAction(profile,id,date));
  if(!notice&&a?.deadline&&(!date||date>a.deadline))notice='Deadline blijft '+dateBE(a.deadline)+'. De actie blijft zichtbaar vanaf de deadline.';
 });
}
function routineAction(action){
 if(!discard())return;
 dirtyForm=false;
 const ui=executionUI,f=ui.focus;
 const [cmd,...args]=action.slice(3).split('-'),id=args.join('-');
 const h=profile.execution.habits.find(x=>x.id===id);
 if(cmd==='pause'&&h){
  const before=profile,resume=h.schedules.at(-1).state==='paused';
  const label=(resume?'Gewoonte hervat':'Gewoonte gepauzeerd')+(h.logs[localDate()]?' vanaf morgen':'');
  return quickSave(label,()=>planHabitState(before,[id],resume?'active':'paused').profile,()=>before);
 }
 if(cmd==='budget'){
  const dialog=document.createElement('dialog');
  dialog.className='rt-editor plan-dialog';
  dialog.setAttribute('aria-labelledby','budget-title');
  dialog.innerHTML=`<form><h2 id="budget-title">Dagbudget</h2>
   <p>Hoeveel tijd wil je per dag reserveren voor acties en gewoontes?</p>
   <label>Minuten per dag<input name="minutes" type="number" inputmode="numeric" min="0" max="1440"
    autofocus value="${profile.execution.available??''}" placeholder="Bijvoorbeeld 120" aria-describedby="budget-hint"></label>
   <small id="budget-hint">Laat leeg om je dagbudget te wissen.</small>
   <div class="actions"><button class="primary">Opslaan</button>
   <button type="button" class="quiet">Annuleren</button></div></form>`;
  root.append(dialog);
  dialog.onclose=()=>dialog.remove();
  dialog.querySelector('.quiet').onclick=()=>dialog.close();
  dialog.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   const value=e.target.elements.minutes.value;
   dialog.close();
   run(()=>save({...profile,execution:{...profile.execution,available:value?Number(value):undefined},updatedAt:new Date().toISOString()}));
  };
  dialog.showModal();
  return;
 }
 if(cmd==='reset'){
  for(const key of preferenceKeys)delete ui[key];
  ui.habitQuery='';remember();
 }
 if(cmd==='inspect'){ui.focus=null;view='habits';ui.screen=null;ui.habitMode='stats';ui.inspect=id;}
 if(cmd==='session')ui.session=Number(id);
 if(cmd==='light'){ui.light=!ui.light;ui.lightDay=localDate();}
 if(cmd==='focus')ui.focus=queue(profile,ui);
 if(cmd==='priority'){
  const session=queue(profile,ui);
  if(!session.ids.includes(id))return;
  ui.focus={...session,ids:[id],single:true};
 }
 if(cmd==='exit'){view=f?.source==='habits'?'habits':'home';ui.focus=null;}
 if(cmd==='next'&&f)f.index++;
 if(cmd==='complete'&&f){
  if(confirm('Alle resterende eenvoudige stappen afvinken? Hoeveelheden en eerdere registraties blijven ongemoeid.')){
   run(async()=>{
    await save(completeRoutine(profile,f.ids.slice(f.index),f.day));
    const remaining=new Set(todayList(profile,f.day).map(x=>x.id));
    f.ids=f.ids.slice(f.index).filter(x=>remaining.has(x));f.index=0;
   });
  }
  return;
 }
 if(cmd==='step'&&f){
  const current=f.ids[f.index],habit=profile.execution.habits.find(x=>x.id===current);
  const a=profile.execution.actions.find(x=>x.id===current);
  if(habit&&(scheduleAt(habit,f.day)?.quantitative||habit.logs[f.day])){
   view='habits';ui.day=f.day;ui.id=current;ui.screen='check';ui.session=sessions(habit.logs[f.day]).length;
  }else{
   run(async()=>{await save(a?finish(profile,a.id):completeRoutine(profile,[current],f.day));if(f.single)ui.focus=null;else f.index++;});
   return;
  }
 }
 if(cmd==='copy'&&h){
  const last=h.schedules.at(-1);
  run(async()=>{
   await save(editHabit(profile,null,{...h,title:h.title.slice(0,110)+' (kopie)',from:localDate(),schedule:{...last,state:'active'}}));
   ui.id=profile.execution.habits.at(-1).id;ui.screen='edit';notice='Kopie zonder registraties opgeslagen.';
  });
  return;
 }
 if(cmd==='star'&&h){run(()=>save(updateMany(profile,[id],{options:{favorite:!opt(h).favorite}})));return;}
 if(['up','down'].includes(cmd)){
  const rows=[...root.querySelectorAll('[data-move]')].filter(el=>el.getClientRects().length);
  const index=rows.findIndex(x=>x.dataset.move===id),other=rows[index+(cmd==='up'?-1:1)]?.dataset.move;
  if(other)run(()=>save(cmd==='up'?moveHabit(profile,id,other):moveHabit(profile,other,id)));
  return;
 }
 if(['group','frequency','resume'].includes(cmd)){
  const ids=visibleSelection().filter(el=>el.checked).map(el=>el.value);
  const changes=cmd==='group'?{options:{routine:root.querySelector('#multi-routine').value}}
   :cmd==='resume'?{resume:root.querySelector('#resume-date').value}
   :{frequency:root.querySelector('[name=multiFrequency]').value,count:Number(root.querySelector('#multi-count').value),days:[...root.querySelectorAll('[name=multiDays]:checked')].map(x=>Number(x.value))};
  if(cmd==='resume'&&!changes.resume){alert('Kies een hervatdatum.');return;}
  if(ids.length&&confirm(`Wijziging toepassen op ${ids.length} gewoontes?${cmd==='frequency'?' Dit vervangt ook de vaste rustdagen.':''}`))run(()=>save(updateMany(profile,ids,changes)));
  return;
 }
 render();
 window.scrollTo(0,0);
}
let touchMove=null;
root.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'||!e.target.matches('.drag-handle'))return;
 touchMove=e.target.closest('[data-move]').dataset.move;
 e.target.setPointerCapture(e.pointerId);
});
function endTouch(e){
 if(!touchMove)return;
 const from=touchMove,to=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-move]')?.dataset.move;
 touchMove=null;
 root.querySelector('.move-to')?.classList.remove('move-to');
 if(e.type==='pointerup'&&to&&to!==from&&!busy)run(()=>save(moveHabit(profile,from,to)));
}
root.addEventListener('pointermove',e=>{
 if(!touchMove)return;
 root.querySelector('.move-to')?.classList.remove('move-to');
 document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-move]')?.classList.add('move-to');
});
root.addEventListener('pointerup',endTouch);
root.addEventListener('pointercancel',endTouch);
let dragId=null;
root.addEventListener('dragstart',e=>{
 if(e.target.matches('.drag-handle')){dragId=e.target.closest('[data-move]').dataset.move;e.dataTransfer.setData('text/plain',dragId);}
});
root.addEventListener('dragover',e=>{if(dragId&&e.target.closest('[data-move]'))e.preventDefault();});
root.addEventListener('dragend',()=>{dragId=null;});
root.addEventListener('drop',e=>{
 const target=e.target.closest('[data-move]')?.dataset.move;
 if(!busy&&dragId&&target){e.preventDefault();const id=dragId;dragId=null;run(()=>save(moveHabit(profile,id,target)));}
});
root.addEventListener('change',e=>{
 if(e.target.closest('#action-form')&&e.target.form){
  const f=e.target.form.elements;
  if(e.target.name==='when'){
   const custom=f.when.value==='custom';
   refreshConditionalFields();
   if(['inbox','planned'].includes(f.status.value))f.status.value=f.when.value?'planned':'inbox';
   if(custom)f.plannedDate.focus();
  }else if(e.target.name==='status'&&['inbox','planned'].includes(f.status.value)){
   if(f.status.value==='inbox'||!f.when.value){
    f.when.value=f.status.value==='inbox'?'':localDate();
    refreshConditionalFields();
   }
  }
 }

 if(e.target.id==='list-view'&&e.target.value){
  root.querySelector('[data-action="'+e.target.value+'"]')?.click();return;
 }
 if(e.target.id==='start-routine'&&e.target.value){
  const fromHabits=view==='habits';
  const session=queue(profile,fromHabits?{light:false}:executionUI,e.target.value);
  if(fromHabits){
   session.source='habits';
   const ids=new Set([...root.querySelectorAll('[data-habit-row]:not([hidden])')].map(row=>row.dataset.habitRow));
   session.ids=session.ids.filter(id=>ids.has(id));
  }
  executionUI.focus=session;view='home';render();window.scrollTo(0,0);
 }
 if(e.target.name==='inspect'){executionUI.inspect=e.target.value;render();}
});

function visibleSelection(){
 return [...root.querySelectorAll('.manage-check:not(:disabled)')].filter(el=>el.getClientRects().length);
}
function refreshSelection(){
 const all=root.querySelector('#manage-all');
 if(!all)return;
 const visible=visibleSelection();
 const shown=new Set(visible);
 for(const el of root.querySelectorAll('.manage-check:checked'))if(!shown.has(el))el.checked=false;
 const n=visible.filter(el=>el.checked).length;
 all.checked=!!n&&n===visible.length;
 all.indeterminate=n>0&&n<visible.length;
 all.disabled=!visible.length;
 root.querySelector('#manage-count').textContent=n?n+' geselecteerd':'';
 root.querySelector('#manage-buttons').hidden=!n;
}
root.addEventListener('toggle',e=>{
 if(e.target.matches('.manage-group'))refreshSelection();
},true);
root.addEventListener('change',e=>{
 const field=e.target;
 if(field.matches('#manage-all,.manage-check')){
  if(field.id==='manage-all')for(const el of visibleSelection())el.checked=field.checked;
  refreshSelection();
 }else if(field.matches('.manage-filters select')){
  executionUI[field.name]=field.value;remember();
  render();
 }else if(field.id==='period-day'&&field.value&&field.validity.valid){
  executionUI.day=field.value;
  render();
 }
});
function updateHabitState(state){
 const ids=visibleSelection().filter(el=>el.checked).map(el=>el.value);
 try{
  const {profile:next,changed,tomorrow}=planHabitState(profile,ids,state);
  const when=tomorrow?` Voor ${tomorrow} met een check-in van vandaag gaat dit morgen in.`:'';
  if(confirm(`${changed} gewoonte(s) op ‘${HABIT_STATES[state]}’ zetten?${when} Je historiek blijft bewaard.`)){
   run(async()=>{await save(next);notice=`${changed} gewoonte(s) bijgewerkt.${when}`;});
  }
 }catch(error){alert(error.message);}
}
function updateFoldButton(){
 const button=root.querySelector('[data-action="exec-fold"]');
 if(!button)return;
 const groups=[...root.querySelectorAll('[data-fold]:not([hidden])')];
 button.hidden=!groups.length;
 button.textContent=groups.some(g=>g.open)?'Alles inklappen':'Alles uitklappen';
}
root.addEventListener('toggle',e=>{
 const group=e.target;
 if(view!=='habits'||!group.matches('[data-fold]')||!root.contains(group))return;
 if(!executionUI.habitQuery?.trim())(executionUI.folds??={})[group.dataset.fold]=group.open;
 updateFoldButton();
 refreshSelection();
},true);
function applyHabitSearch(){
 const result=root.querySelector('#habit-results');
 if(!result)return;
 const q=(executionUI.habitQuery??'').toLocaleLowerCase().trim();
 const ui=executionUI;
 const filtered=q||ui.domain||(ui.hideDone&&root.querySelector('#habit-hide-done'))||
  (ui.habitMode==='all'&&(ui.managePeriod||ui.manageStatus));
 for(const item of root.querySelectorAll('.filter-habits .filter-state,.filter-habits [data-action="rt-reset"]'))item.hidden=!filtered;
 let count=0;
 for(const row of root.querySelectorAll('[data-habit-row]')){
  row.hidden=!row.dataset.name.toLocaleLowerCase().includes(q);
  if(!row.hidden)count++;
 }
 for(const group of root.querySelectorAll('.compact-group,.manage-group,.habit-matrix tbody')){
  const n=group.querySelectorAll('[data-habit-row]:not([hidden])').length;
  group.hidden=!n;
  const badge=group.querySelector('[data-count]');
  if(badge)badge.textContent=n;
  if(group.matches('details')){
   if(q&&!group.hasAttribute('data-before-search'))group.dataset.beforeSearch=String(group.open);
   if(q)group.open=!!n;
   else if(group.hasAttribute('data-before-search')){
    group.open=group.dataset.beforeSearch==='true';
    delete group.dataset.beforeSearch;
   }
  }
 }
 const routine=root.querySelector("#start-routine");
 if(routine)routine.hidden=!!q;
 const stats=root.querySelector('.habit-stats strong');
 if(stats)stats.hidden=!!q;
 result.hidden=!q&&count>0;
 result.textContent=count?`${count} ${count===1?'resultaat':'resultaten'}`:'Geen gewoontes gevonden. Controleer je filters of datum.';
 for(const el of root.querySelectorAll('.matrix-wrap,.matrix-legend,.compact-list'))el.hidden=!count;
 updateFoldButton();
 refreshSelection();
}
root.addEventListener('click',e=>{
 if(!e.target.closest('[data-action="exec-fold"]'))return;
 const groups=[...root.querySelectorAll('[data-fold]:not([hidden])')];
 const expand=!groups.some(g=>g.open);
 for(const group of groups)group.open=expand;
 updateFoldButton();
 refreshSelection();
});

function refreshConditionalFields(){
 const action=root.querySelector('#action-form');
 if(action){
  const f=action.elements,custom=f.when.value==='custom';
  f.plannedDate.closest('label').hidden=f.plannedDate.disabled=!custom;
  f.plannedDate.required=custom;
 }
 const show=(field,visible)=>{if(!field)return;const label=field.closest('label');if(label)label.hidden=!visible;field.disabled=!visible;};
 const h=root.querySelector('#habit-form');if(h){const f=h.elements,frequency=f.frequency.value,period=['weekly','monthly','quarterly'].includes(frequency);
 for(const option of f.quantitative.options)if(['total','sessions'].includes(option.value))option.disabled=!period;
 if(!period&&['total','sessions'].includes(f.quantitative.value))f.quantitative.value='yes';
 const quant=f.quantitative.value!=='no',count=(period&&f.quantitative.value!=='total')||frequency==='interval';
 const rest=h.querySelector('#rest-days');rest.disabled=rest.hidden=!period;

 if(count){
  const max=f.quantitative.value==='sessions'?365:{weekly:7,monthly:31,quarterly:92,interval:365}[frequency];
  f.count.max=max;
  f.count.closest('label').firstChild.textContent=f.quantitative.value==='sessions'?'Aantal sessies':frequency==='interval'?'Om de hoeveel dagen?':'Aantal dagen per '+({weekly:'week',monthly:'maand',quarterly:'kwartaal'})[frequency]+' (1–'+max+')';
 }
 show(f.count,count);f.count.required=count;const weekday=h.querySelector('.weekday-grid')?.closest('fieldset');if(weekday){weekday.hidden=frequency!=='weekdays';weekday.disabled=frequency!=='weekdays';}show(f.target,quant);f.target.required=quant;show(f.unit,quant);}
 const a=root.querySelector('#achievement-form');if(a?.dataset.key==='milestones'){const f=a.elements,numeric=f.kind.value==='numeric';for(const name of ['direction','baseline','target','unit'])show(f[name],numeric);}
}
function setStatus(){if(mode==='demo')status='Lokale demo';else if(!navigator.onLine)status=record?.dirty?'Offline · lokaal opgeslagen':'Offline';else if(conflict)status='Conflict';else if(record?.dirty)status='Wacht op synchronisatie';else status=remoteKnown?'Gesynchroniseerd':'Nog niet gecontroleerd';}
async function loadScope(nextMode,nextScope){quickActionDraft='';resetDevelopment();epoch++;mode=nextMode;scope=nextScope;profile=key=remote=photoData=null;record=null;remoteKnown=false;conflict=false;dirtyForm=false;const token=epoch;const loaded=await readLocal(scope);if(token!==epoch)return;record=loaded;if(mode==='cloud'&&navigator.onLine&&!record){try{const fetched=await cloud.read();if(token!==epoch)return;remote=fetched;remoteKnown=true;}catch(e){notice='Cloud niet bereikbaar: '+e.message;}}setStatus();}
async function persist(next){const token=epoch;const target=scope;if(!target)throw Error('Kluis is gesloten.');const saved=await writeLocal(target,{...record,...next},record?.generation??0);if(token!==epoch)throw Error('Kluis is ondertussen gesloten.');record=saved;}
async function unlock(pass,confirm){const token=epoch;if(!record&&!remote&&pass!==confirm)throw Error('De wachtzinnen komen niet overeen.');if(mode==='cloud'&&!record&&!remoteKnown)throw Error('Cloudstatus onbekend.');const envelope=record?.envelope??remote;const salt=envelope?.salt??newSalt();const k=await derive(pass,salt);const p=envelope?await open(envelope,k):defaultProfile();if(token!==epoch)throw Error('Kluis is gesloten.');if(!record){await persist({envelope:envelope?{format:envelope.format,salt:envelope.salt,iv:envelope.iv,ciphertext:envelope.ciphertext}:await seal(p,k,salt),baseRev:remote?.revision??0,dirty:mode==='cloud'&&!remote});}if(token!==epoch)throw Error('Kluis is gesloten.');key=k;profile=p;photoData=null;if(record.photo){try{photoData=await openPhoto(record.photo,key);}catch{notice='Lokale profielfoto kon niet worden ontsleuteld.';}}if(token!==epoch){photoData=null;return;}openRoute(routeFor(location.pathname));setStatus();if(mode==='cloud')await sync();}
async function save(p,{trackVision=true}={}){const token=epoch;p=validateProfile(trackVision?recordVision(profile,p):p);const envelope=await seal(p,key,record.envelope.salt);if(token!==epoch)throw Error('Kluis is gesloten.');await persist({envelope,baseRev:record.baseRev,dirty:mode==='cloud'});profile=p;dirtyForm=false;notice='';setStatus();if(mode==='cloud')await sync();}
const sameEnvelope=(a,b)=>a&&b&&a.salt===b.salt&&a.iv===b.iv&&a.ciphertext===b.ciphertext;
async function sync(choice){if(mode!=='cloud'||!profile||!navigator.onLine)return;status='Synchroniseren…';const pill=root.querySelector('.status-pill');if(pill)pill.textContent=status;const token=epoch;try{const r=await cloud.read(choice?undefined:record.baseRev);if(token!==epoch)return;remote=r;remoteKnown=true;let decision=syncDecision(record,r);if(decision==='conflict'&&record.dirty&&sameEnvelope(record.envelope,r)){await persist({envelope:record.envelope,baseRev:r.revision,dirty:false});decision='noop';}if(choice==='remote'){if(!r)throw Error('Geen cloudversie beschikbaar.');decision='pull';}if(choice==='overwrite'){if(r)downloadBackup(r,'life-tracker-cloud');const rev=await cloud.push(record.envelope,r?.revision??0);if(token!==epoch)return;await persist({envelope:record.envelope,baseRev:rev,dirty:false});decision='noop';}if(decision==='conflict'){conflict=true;return;}if(decision==='pull'){if(!r)throw Error('Cloudkluis ontbreekt.');let nextKey=key;if(r.salt!==record.envelope.salt){if(choice!=='remote'){conflict=true;notice='Cloudkluis heeft een andere sleutel. Maak een lokale back-up voordat je een versie kiest.';return;}const pass=await passwordDialog('Wachtzin van de cloudkluis');if(pass===null)return;nextKey=await derive(pass,r.salt);}const p=await open(r,nextKey);const nextPhoto=nextKey!==key?(photoData?await sealPhoto(photoData,nextKey):null):record.photo??null;if(token!==epoch)return;const {format,salt,iv,ciphertext}=r;await persist({envelope:{format,salt,iv,ciphertext},baseRev:r.revision,dirty:false,photo:nextPhoto});key=nextKey;profile=p;}if(decision==='push'){const rev=await cloud.push(record.envelope,record.baseRev);if(token!==epoch)return;await persist({envelope:record.envelope,baseRev:rev,dirty:false});}conflict=false;}catch(e){if(e.code==='life/conflict')conflict=true;remoteKnown=false;notice='Synchronisatie niet voltooid. Je lokale gegevens blijven bewaard: '+e.message;status='Synchronisatie mislukt';return;}finally{if(status!=='Synchronisatie mislukt')setStatus();}}
function passwordDialog(label){return new Promise(resolve=>{const d=document.createElement('dialog');d.innerHTML=`<form method="dialog"><h2>${esc(label)}</h2><label>Wachtzin<input type="password" name="pass" minlength="12" maxlength="1024" required autocomplete="current-password"></label><div class="actions"><button class="primary" value="ok">Verder</button><button class="secondary" value="cancel" formnovalidate>Annuleren</button></div></form>`;document.body.append(d);d.addEventListener('close',()=>{const v=d.returnValue==='ok'?d.querySelector('input').value:null;d.remove();resolve(v);},{once:true});d.showModal();});}
function downloadBackup(envelope=record.envelope,prefix='life-tracker'){const blob=new Blob([JSON.stringify(backupFile(envelope),null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=prefix+'-'+new Date().toISOString().replaceAll(':','-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice='Versleutelde back-up geëxporteerd.';}
function discard(){return !dirtyForm||confirm('Niet-opgeslagen wijzigingen verwerpen?');}
async function leave(){quickActionDraft='';resetDevelopment();epoch++;key=profile=record=remote=photoData=null;scope=null;dirtyForm=false;conflict=false;const was=mode;mode=null;if(was==='cloud')await cloud.logout();user=null;}
async function run(fn){if(busy)return;const activeForm=root.querySelector('#profile-form,#mandala-form,#goal-form,#principle-form,#habit-form,#checkin-form,#action-form,#achievement-form,#measurement-form,#reflection-form,#cycle-form,#cycle-review-form,#journey-event-form,#journey-chapter-form');const cycleStep=activeForm?.dataset.currentStep;const draft=dirtyForm&&activeForm?Array.from(new FormData(activeForm).entries()):null;busy=true;notice='';root.setAttribute('aria-busy','true');const progress=document.createElement('div');progress.className='busy-indicator';progress.setAttribute('role','status');progress.textContent='Even verwerken…';root.append(progress);// Do not rerender a live password or profile form until the operation ends.
root.querySelectorAll('button,input,textarea,select').forEach(b=>b.disabled=true);try{await fn();}catch(e){notice=e?.message??String(e);}finally{busy=false;root.removeAttribute('aria-busy');render();if(draft&&dirtyForm){const form=root.querySelector('#profile-form,#mandala-form,#goal-form,#principle-form,#habit-form,#checkin-form,#action-form,#achievement-form,#measurement-form,#reflection-form,#cycle-form,#cycle-review-form,#journey-event-form,#journey-chapter-form');if(form)for(const el of form.elements){if(!el.name)continue;const values=draft.filter(([k])=>k===el.name).map(([,v])=>v);if(el.type==='checkbox'||el.type==='radio')el.checked=values.includes(el.value);else if(values.length)el.value=values[0];}refreshGoalPickers(root);enhanceCycleEditor(root,cycleStep);refreshConditionalFields();}}}
function updateSearch(reindex=false){if(!profile||view!=='search')return;if(reindex)searchRows=searchIndex(profile,searchUI);const target=root.querySelector('#search-results');if(target)target.innerHTML=renderSearchResults(searchRows,searchUI.q);}
root.addEventListener('input',e=>{if(e.target.closest('.plan-dialog'))return;if(e.target.closest('#quick-action-form')){draftDay=e.target.form.dataset.day;quickActionDraft=e.target.value;return;}if(e.target.id==='habit-search'){executionUI.habitQuery=e.target.value;applyHabitSearch();return;}if(e.target.matches('.goal-search')){const q=e.target.value.toLocaleLowerCase().trim();for(const label of e.target.closest('.goal-picker').querySelectorAll('.check-label'))label.hidden=!label.textContent.toLocaleLowerCase().includes(q);return;}if(e.target.matches('input[placeholder="dd-mm-jjjj"]')){const t=e.target,old=t.value,next=formatDateTyping(old);if(next!==old){const before=old.slice(0,t.selectionStart??old.length).replace(/\D/g,'').length;t.value=next;let i=0,n=0;while(i<next.length&&n<before){if(/\d/.test(next[i]))n++;i++;}t.setSelectionRange?.(i,i);}}if(e.target.id==='global-query'){searchUI.q=e.target.value;updateSearch();return;}if(e.target.closest('#profile-form,#mandala-form,#goal-form,#principle-form,#habit-form,#checkin-form,#action-form,#achievement-form,#measurement-form,#reflection-form,#cycle-form,#cycle-review-form,#journey-event-form,#journey-chapter-form'))dirtyForm=true;});
root.addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);if(e.target.id==='quick-action-form'){
 const date=e.target.dataset.day;
 run(async()=>{
  await save(captureAction(profile,String(f.get('title')),date));
  quickActionDraft='';
  requestAnimationFrame(()=>{if(matchMedia('(pointer:fine)').matches)root.querySelector('#quick-action-form input')?.focus({preventScroll:true});});
 });
 return;
}if(e.target.id==='journey-filter'){journeyUI={filter:{...Object.fromEntries(f),includePrivate:f.has('includePrivate'),includeArchived:f.has('includeArchived')},page:0};render();return;}if(e.target.id==='journey-year-form'){journeyUI={screen:'year',year:String(f.get('year')),includePrivate:f.has('includePrivate')};render();return;}if(['journey-event-form','journey-chapter-form'].includes(e.target.id)){const id=e.target.dataset.id,isEvent=e.target.id==='journey-event-form',keyName=isEvent?'events':'chapters';run(async()=>{const next=isEvent?editEvent(profile,id==='new'?null:id,eventValues(f)):editChapter(profile,id==='new'?null:id,chapterValues(f));await save(next);journeyUI=isEvent&&id==='new'?{}:{screen:isEvent?'event':'chapter',id:id==='new'?next.journey[keyName].at(-1).id:id};});return;}if(e.target.id==='cycle-form'){const id=e.target.dataset.id;run(async()=>{const v=cycleValues(f);v.start=parseDateBE(String(v.start));const next=editCycle(profile,id==='new'?null:id,v);await save(next);cycleUI={screen:'detail',id:id==='new'?next.cycles.items.at(-1).id:id};});return;}if(e.target.id==='cycle-review-form'){const {id,week,status}=e.target.dataset;run(async()=>{const v=reviewValues(f);await save(status?finishCycle(profile,id,status,v):reviewCycle(profile,id,Number(week),v));cycleUI={screen:'detail',id};});return;}if(e.target.id==='reflection-filter'){try{const filter=Object.fromEntries(f);filter.from=parseDateBE(filter.from);filter.to=parseDateBE(filter.to);if(filter.from&&filter.to&&filter.from>filter.to)throw Error('Begindatum ligt na einddatum.');reflectionUI.filter=filter;reflectionUI.page=0;render();}catch(err){alert(err.message);}return;}if(e.target.id==='reflection-form'){const id=e.target.dataset.id,type=e.target.dataset.type;run(async()=>{const old=profile.reflections.entries.find(x=>x.id===id);const next=editReflection(profile,id==='new'?null:id,reflectionValues(profile,f,old,type,parseDateBE(String(f.get('date')))));await save(next);
 reflectionUI=id==='new'?{}:{...reflectionUI,screen:'detail',id};
 });return;}if(e.target.id==='achievement-filter'){achievementUI.filter=Object.fromEntries(f);render();return;}if(e.target.id==='achievement-form'){const k=e.target.dataset.key,id=e.target.dataset.id;run(async()=>{const v={...Object.fromEntries(f),goalIds:f.getAll('goalIds'),actionIds:f.getAll('actionIds'),targetDate:parseDateBE(String(f.get('targetDate'))),completedDate:parseDateBE(String(f.get('completedDate'))),baseline:f.get('baseline')===''?NaN:Number(f.get('baseline')),target:f.get('target')===''?NaN:Number(f.get('target'))};const next=editAchievement(profile,k,id==='new'?null:id,v);const savedId=id==='new'?next.achievements[k].at(-1).id:id;await save(next);achievementUI={screen:'detail',id:savedId,filter:achievementUI.filter};});return;}if(e.target.id==='measurement-form'){const id=e.target.dataset.id,r=e.target.dataset.record;run(async()=>{await save(editMeasurement(profile,id,r==='new'?null:r,{date:parseDateBE(String(f.get('date'))),value:f.get('value')===''?NaN:Number(f.get('value')),note:String(f.get('note'))}));achievementUI={screen:'detail',id,filter:achievementUI.filter};});return;}if(e.target.id==='action-filter'){executionUI.filter={...executionUI.filter,...Object.fromEntries(f)};render();return;}if(e.target.id==='habit-form'){
 const id=e.target.dataset.id;
 run(async()=>{
  const schedule=scheduleFields({frequency:f.get('frequency'),state:f.get('state'),count:Number(f.get('count')??1),
   days:f.getAll('days').map(Number),rest:f.getAll('rest').map(Number),
   metric:['total','sessions'].includes(f.get('quantitative'))?f.get('quantitative'):'days',quantitative:f.get('quantitative')!=='no',target:Number(f.get('target')),unit:String(f.get('unit'))});
  const old=profile.execution.habits.find(h=>h.id===id),last=old?.schedules.at(-1),today=localDate();
  let from=parseDateBE(String(f.get('from')));
  const changed=last&&JSON.stringify(scheduleFields(last))!==JSON.stringify(schedule);
  if(changed&&from===last.from&&from<=today)from=old.logs[today]?addDays(today,1):today;
  await save(editHabit(profile,id==='new'?null:id,{title:String(f.get('title')),notes:String(f.get('notes')),goalIds:f.getAll('goalIds'),from,schedule,options:{
   favorite:f.has('favorite'),level:f.get('level'),minutes:Number(f.get('minutes')),part:f.get('part'),routine:f.get('routine')}}));
  if(changed)notice='Schema aangepast vanaf '+dateBE(from)+'.';
 if(executionUI.habitMode!=='all'&&executionUI.habitMode!=='matrix'){
  executionUI.habitMode=from>today||schedule.state!=='active'?'all':habitModeFor(schedule.frequency);
 }
 if(id==='new'){executionUI.day=localDate();executionUI.habitQuery='';executionUI.domain='';executionUI.managePeriod='';executionUI.manageStatus='';}
 executionUI.screen=null;executionUI.id=null;if(executionUI.fromGoal){executionUI.fromGoal=false;view='goals';}else if(executionUI.fromPlan){executionUI.fromPlan=false;view='home';}});return;}if(e.target.id==='checkin-form'){run(async()=>{await save(logHabit(profile,e.target.dataset.id,executionUI.day,{state:f.get('state'),amount:Number(f.get('amount')??1),note:String(f.get('note'))},undefined,localDate(),Number(e.target.dataset.index)));
 if(executionUI.focus)executionUI.focus.index++;if(executionUI.focus||executionUI.fromPlan)view='home';executionUI.fromPlan=false;executionUI.session=0;executionUI.screen=null;executionUI.id=null;});return;}if(e.target.id==='action-form'){const id=e.target.dataset.id;run(async()=>{
 const old=profile.execution.actions.find(x=>x.id===id);
 const plannedDate=f.get('when')==='custom'?f.get('plannedDate'):f.get('when');
 const status=f.get('status');
 await save(editAction(profile,id==='new'?null:id,{title:String(f.get('title')),notes:String(f.get('notes')),goalIds:f.getAll('goalIds'),status,priority:f.get('priority'),plannedDate,deadline:parseDateBE(String(f.get('deadline'))),subtasks:subtasksFromText(f.get('subtasks'),old?.subtasks)}));executionUI.screen=null;executionUI.id=null;if(executionUI.fromGoal){executionUI.fromGoal=false;view='goals';}else if(executionUI.fromPlan){executionUI.fromPlan=false;view='home';}else if(executionUI.returnCalendar){executionUI.returnCalendar=false;view='calendar';}else {
  const saved=id==='new'?profile.execution.actions.at(-1):profile.execution.actions.find(x=>x.id===id);
  if(!filterActions(profile,executionUI.filter??{group:'today'}).some(x=>x.id===saved.id))
   executionUI.filter={group:actionGroup(saved)};
 }});return;}if(e.target.id==='goal-filter'){const filter=Object.fromEntries(f);if(goalFilter.gap&&filter.status==='active')filter.gap=true;goalFilter=filter;render();return;}if(e.target.id==='principle-filter'){principleFilter={...Object.fromEntries(f),favorite:f.get('favorite')==='yes'};render();return;}if(e.target.id==='goal-form'){const id=e.target.dataset.id;run(()=>save(saveGoal(profile,id,{...Object.fromEntries(f),targetDate:parseDateBE(String(f.get('targetDate')))})));return;}if(e.target.id==='principle-form'){const id=e.target.dataset.id;run(async()=>{const p=editPrinciple(profile,id==='new'?null:id,{goalId:String(f.get('goalId')),statement:String(f.get('statement')),favorite:f.get('favorite')==='yes',archived:f.get('archived')==='yes'});await save(p);if(id==='new'){if(returnGoal){view='goals';goalSelection=returnGoal;returnGoal=null;}principleSelection=null;}});return;}if(e.target.id==='unlock-form')run(()=>unlock(f.get('pass'),f.get('confirm')));if(e.target.id==='mandala-form'){const id=e.target.dataset.id;run(()=>{const p={...profile,updatedAt:new Date().toISOString()};if(id==='vision')p.vision=String(f.get('vision')).trim();else return save(editMandalaItem(profile,id,String(f.get('title')),String(f.get('description'))));return save(p);});}if(e.target.id==='profile-form'){const date=String(f.get('birthDate')).trim();const m=/^(\d{2})-(\d{2})-(\d{4})$/.exec(date);if(date&&!m){notice='Gebruik dd-mm-jjjj voor de geboortedatum.';const n=root.querySelector('.notice');if(n)n.textContent=notice;else e.target.insertAdjacentHTML('beforebegin',`<div class="notice" role="alert">${esc(notice)}</div>`);return;}const p={...profile,name:f.get('name').trim(),birthDate:m?`${m[3]}-${m[2]}-${m[1]}`:'',vision:f.get('vision'),bio:f.get('bio'),updatedAt:new Date().toISOString()};try{validateProfile(p);}catch(err){alert(err.message);return;}run(()=>save(p));}});
root.addEventListener('click',e=>{
 if(e.target.closest('a.nav')){
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
  e.preventDefault();
 }
 const action=e.target.closest('[data-action]')?.dataset.action;if(!action||busy)return;
 if(quickActionDraft.trim()&&['lock','leave','update','restore','sample-demo','remote'].includes(action)){
  if(!confirm('Niet-opgeslagen actie verwerpen?'))return;
  quickActionDraft='';
 }
 if(action.startsWith('cal-')){calAction(action);return;}if(action.startsWith('plan-')){plannerAction(action);return;}if(action.startsWith('rt-')){routineAction(action);return;}if(view==='search'&&!action.startsWith('nav-'))resetSearch();if(action.startsWith('quick-')){if(!discard())return;dirtyForm=false;notice='';if(action==='quick-action'){resetExecution();view='actions';executionUI.screen='edit';executionUI.id='new';}else if(action==='quick-journal'||action==='quick-reflection'){view=action==='quick-journal'?'journal':'reflections';reflectionUI={screen:'edit',id:'new',type:action==='quick-journal'?'journal':'daily'};if(action==='quick-reflection'){const existing=profile.reflections.entries.find(x=>x.type==='daily'&&x.date===localDate());if(existing)reflectionUI={screen:existing.archived?'detail':'edit',id:existing.id,type:'daily'};}}render();window.scrollTo(0,0);return;}if(action.startsWith('journey-')){if(!discard())return;dirtyForm=false;notice='';view='journey';if(action==='journey-list')journeyUI={};else if(action==='journey-next'||action==='journey-prev')journeyUI={...journeyUI,page:Math.max(0,(journeyUI.page??0)+(action==='journey-next'?1:-1))};else if(action==='journey-chapters'||action==='journey-chapters-archive')journeyUI={screen:'chapters',archived:action.endsWith('-archive')};else if(action==='journey-year')journeyUI={screen:'year'};else if(action==='journey-visions')journeyUI={screen:'visions'};else if(action==='journey-event-new'||action==='journey-chapter-new')journeyUI={screen:action.includes('event')?'event-edit':'chapter-edit'};else{const m=/^journey-(?:(edit|archive)-)?(event|chapter|vision)-((?:ev|ch|vi)-[a-f0-9-]{36})$/.exec(action);if(!m)return;const [,op,kind,id]=m;if(op==='archive'){const k=kind==='event'?'events':'chapters',item=profile.journey[k].find(x=>x.id===id);if(!item)return;run(async()=>{await save(archiveJourney(profile,k,id,!item.archived));journeyUI={screen:kind,id};});return;}journeyUI={screen:op==='edit'?kind+'-edit':kind,id};}render();window.scrollTo(0,0);return;}if(action.startsWith('cycle-')){if(!discard())return;dirtyForm=false;notice='';view='cycles';if(action==='cycle-new')cycleUI={screen:'edit'};else if(action==='cycle-back'||action==='cycle-list')cycleUI={};else if(action==='cycle-archived')cycleUI={archived:true};else{const m=/^cycle-(open|edit|activate|finish|cancel|archive)-(c-[a-f0-9-]{36})$/.exec(action),w=/^cycle-week-(\d+)-(c-[a-f0-9-]{36})$/.exec(action);if(w)cycleUI={screen:'week',week:Number(w[1]),id:w[2]};else if(m){const [,op,id]=m;const c=profile.cycles.items.find(x=>x.id===id);if(!c)return;if(op==='activate'||op==='archive'){run(async()=>{await save(op==='activate'?activateCycle(profile,id):archiveCycle(profile,id,!c.archived));cycleUI={screen:'detail',id};});return;}cycleUI={screen:op==='open'?'detail':op==='edit'?'edit':'finish',id,...(['finish','cancel'].includes(op)?{status:op==='finish'?'completed':'cancelled'}:{})};}}render();window.scrollTo(0,0);return;}if(action.startsWith('reflect-')){if(!discard())return;dirtyForm=false;notice='';if(action==='reflect-back'){reflectionUI={...reflectionUI,screen:null,id:null};}else if(action==='reflect-reset'){reflectionUI={};}else if(action==='reflect-prev'){reflectionUI.page=Math.max(0,(reflectionUI.page??0)-1);}else if(action==='reflect-next'){reflectionUI.page=(reflectionUI.page??0)+1;}else if(action==='reflect-insights'){reflectionUI.screen='insights';}else if(action.startsWith('reflect-new-')){const type=action.slice(12);view=PERIODIC.includes(type)?'reflections':'journal';const current=PERIODIC.includes(type)&&profile.reflections.entries.find(x=>x.type===type&&x.date===periodStart(type,localDate()));
 reflectionUI={screen:current?.archived?'detail':'edit',id:current?.id??'new',type};}else if(action.startsWith('reflect-open-')||action.startsWith('reflect-edit-')){const x=profile.reflections.entries.find(x=>x.id===action.slice(13));if(!x)return;const nextView=PERIODIC.includes(x.type)?'reflections':'journal';if(view!==nextView)reflectionUI={};view=nextView;reflectionUI={...reflectionUI,screen:action.startsWith('reflect-open-')?'detail':'edit',id:x.id,type:x.type};}else if(action.startsWith('reflect-archive-')){const x=profile.reflections.entries.find(x=>x.id===action.slice(16));if(!x)return;if(confirm(x.archived?'Reflectie heropenen?':'Reflectie archiveren?'))run(()=>save(editReflection(profile,x.id,{...x,archived:!x.archived})));return;}render();window.scrollTo(0,0);return;}if(action.startsWith('nav-')){navigate(action.slice(4));return;}
 if(action.startsWith('ach-')){if(!discard())return;dirtyForm=false;notice='';const match=/^ach-(open|edit|archive|restore|back|reset|new)-(milestones|bucket)(?:-(.*))?$/.exec(action);const log=/^ach-(log|remove)-(m-[a-f0-9-]{36})-(new|r-[a-f0-9-]{36})$/.exec(action);if(log){const [,op,id,r]=log;view='milestones';if(op==='remove'){if(confirm('Deze meting definitief verwijderen?'))run(async()=>{await save(editMeasurement(profile,id,r,null));achievementUI={screen:'detail',id,filter:achievementUI.filter};});return;}achievementUI={screen:'log',id,recordId:r,filter:achievementUI.filter};}else if(match){const [,op,k,id]=match;const filter=view===k?achievementUI.filter:undefined;view=k;if(op==='archive'||op==='restore'){const x=profile.achievements[k].find(x=>x.id===id);if(!x)return;if(confirm(op==='archive'?'Dit item archiveren?':'Dit item herstellen naar de vorige status?'))run(async()=>{await save(editAchievement(profile,k,id,{...x,status:op==='archive'?'archived':x.archivedFrom}));achievementUI={screen:'detail',id,filter};});return;}if(op==='new'){const type=id?.startsWith('goal-')?'goalIds':'actionIds',link=id?.slice(type==='goalIds'?5:7);achievementUI={screen:'edit',id:'new',[type]:[link],filter};}else if(op==='back'||op==='reset'){achievementUI=op==='back'?{filter}:{};}else achievementUI={screen:op==='open'?'detail':'edit',id,filter};}render();window.scrollTo(0,0);return;}if(action==='exec-fold')return;if(action.startsWith('exec-')){if(!discard())return;dirtyForm=false;notice='';const go=(screen,id)=>{executionUI.screen=screen;executionUI.id=id;};if(action==='exec-back'){if(executionUI.fromGoal){executionUI.fromGoal=false;view='goals';}else if(executionUI.returnCalendar){executionUI.returnCalendar=false;view='calendar';}else if(executionUI.focus||executionUI.fromPlan)view='home';executionUI.fromPlan=false;executionUI.session=0;go(null,null);}else if(action.startsWith('exec-hmode-')){executionUI.session=0;if(view!=='habits'){resetExecution();view='habits';}
 executionUI.habitMode=action.slice(11);executionUI.habitQuery='';go(null,null);
 }else if(action.startsWith('exec-period-')){executionUI.day=action.slice(12);
 }else if(action.startsWith('exec-state-')){updateHabitState(action.slice(11));return;}else if(action==='exec-weekprev'||action==='exec-weeknext'){const next=addDays(executionUI.day,action==='exec-weekprev'?-7:7);executionUI.day=next>localDate()?localDate():next;}else if(action.startsWith('exec-day-')||action.startsWith('exec-undo-')){const dated=action.startsWith('exec-day-'),d=dated?action.slice(9,19):executionUI.day,id=dated?action.slice(20):action.slice(10),h=profile.execution.habits.find(x=>x.id===id),k=h&&quickKind(h,d,localDate());if(k!=='quick'&&k!=='undo')return;const done={state:'done',amount:1,note:''};
 if(k==='quick')quickSave('Afgevinkt',()=>logHabit(profile,id,d,done),()=>logHabit(profile,id,d,null));
 else run(()=>save(logHabit(profile,id,d,k==='undo'?null:done)));
 return;}else if(action==='exec-today')executionUI.day=localDate();else if(action==='exec-prev')executionUI.day=addDays(executionUI.day,-1);else if(action==='exec-next')executionUI.day=addDays(executionUI.day,1);else if(action.startsWith('exec-group-'))executionUI.filter={...executionUI.filter,group:action.slice(11)};else if(action==='exec-filter-reset')executionUI.filter={group:executionUI.filter?.group??'today'};else if(action.startsWith('exec-new-habit-for-goal-')){resetExecution();executionUI.fromGoal=view==='goals';view='habits';executionUI.goalIds=[action.slice(24)];go('edit','new');}else if(action.startsWith('exec-new-for-goal-')){resetExecution();executionUI.fromGoal=view==='goals';view='actions';executionUI.goalIds=[action.slice(18)];go('edit','new');}else if(action.startsWith('exec-goto-habit-')){resetExecution();view='habits';go('history',action.slice(16));}else if(action.startsWith('exec-goto-action-')){if(view==='home')executionUI.fromPlan=true;else resetExecution();view='actions';go('edit',action.slice(17));}else if(action.startsWith('exec-habit-')){executionUI.fromPlan=view==='home';view='habits';executionUI.goalIds=[];go('edit',action.slice(11));}else if(action.startsWith('exec-action-')){view='actions';executionUI.goalIds=[];go('edit',action.slice(12));}else if(action.startsWith('exec-history-')){view='habits';go('history',action.slice(13));}else if(action.startsWith('exec-quick-')){const id=action.slice(11),h=profile.execution.habits.find(x=>x.id===id),d=executionUI.day;if(!h||quickKind(h,d,localDate())!=='quick')return;quickSave('Afgevinkt',()=>logHabit(profile,id,d,{state:'done',amount:1,note:''}),()=>logHabit(profile,id,d,null));return;}else if(action.startsWith('exec-check-')){executionUI.session=0;go('check',action.slice(11));}else if(action.startsWith('exec-logday-')){executionUI.fromPlan=view==='home';executionUI.session=0;view='habits';executionUI.day=action.slice(12,22);go('check',action.slice(23));}else if(action.startsWith('exec-clear-')){if(confirm('Deze sessie verwijderen?'))run(async()=>{await save(logHabit(profile,action.slice(11),executionUI.day,null,undefined,localDate(),executionUI.session??0));executionUI.session=0;if(executionUI.focus||executionUI.fromPlan)view='home';executionUI.fromPlan=false;go(null,null);});return;}else if(action.startsWith('exec-complete-')||action.startsWith('exec-archive-')){const complete=action.startsWith('exec-complete-'),a=profile.execution.actions.find(x=>x.id===action.slice(complete?14:13));if(!a)return;const status=complete?(a.status==='completed'?(a.plannedDate?'planned':'inbox'):'completed'):(a.status==='archived'?a.archivedFrom:'archived');const change=()=>complete&&status==='completed'&&a.slot?finish(profile,a.id):editAction(profile,a.id,{...a,status});
 if(complete&&status==='completed')quickSave('Actie afgerond',change,()=>editAction(profile,a.id,a));
 else run(()=>save(change()));
 return;}else if(action.startsWith('exec-sub-')){const a=profile.execution.actions.find(x=>action.startsWith('exec-sub-'+x.id+'-'));if(!a)return;const id=action.slice(10+a.id.length);run(()=>save(editAction(profile,a.id,{...a,subtasks:a.subtasks.map(t=>t.id===id?{...t,done:!t.done}:t)})));return;}render();window.scrollTo(0,0);return;}if(/^(goal-|goals-|principle-|principles-|development-cancel$)/.test(action)){if(!discard())return;dirtyForm=false;notice='';if(action.startsWith('goal-status-')){const id=action.slice(12);const archived=goalDetails(profile,id).status==='archived';if(confirm(archived?'Doel heropenen als toekomstig?':'Doel archiveren? Je Mandala en principes blijven behouden.'))run(()=>save(setGoalStatus(profile,id,archived?'future':'archived')));else render();return;}if(action.startsWith('principle-favorite-')||action.startsWith('principle-archive-')){const fav=action.startsWith('principle-favorite-'),id=action.slice(fav?19:18),x=profile.development.principles.find(x=>x.id===id);if(!x)return;if(!fav&&!confirm(x.archived?'Principe heropenen?':'Principe archiveren? De geschiedenis blijft behouden.')){render();return;}run(()=>save(editPrinciple(profile,id,{...x,[fav?'favorite':'archived']:!x[fav?'favorite':'archived']})));return;}if(action.startsWith('goal-open-')){view='goals';goalSelection=action.slice(10);if(goalFilter.status==='empty')goalFilter={};}else if(action.startsWith('goal-mandala-')){view='mandala';mandalaSelection=action.slice(13);}else if(action==='goals-back'){goalSelection=null;}else if(action==='goals-reset'){goalFilter={};}else if(action==='goals-active'||action==='goals-gap'){goalFilter={status:'active',gap:action==='goals-gap'};}else if(action==='goals-empty'){goalFilter={status:'empty'};}else if(action==='principles-reset'){principleFilter={};}else if(action==='principle-new'||action.startsWith('principle-new-')){returnGoal=action==='principle-new'?null:action.slice(14);view='principles';principleSelection='new';}else if(action.startsWith('principle-open-')){returnGoal=view==='goals'?goalSelection:null;view='principles';principleSelection=action.slice(15);}else if(action==='principles-back'){if(returnGoal){view='goals';goalSelection=returnGoal;}principleSelection=returnGoal=null;}else if(action==='development-cancel'){if(view==='goals')goalSelection=null;else{if(returnGoal){view='goals';goalSelection=returnGoal;}principleSelection=returnGoal=null;}}render();window.scrollTo(0,0);return;}if(action.startsWith('mandala-')){if(!discard())return;dirtyForm=false;notice='';view='mandala';if(action==='mandala-back')mandalaSelection=null;else if(action==='mandala-vision')mandalaSelection='vision';else if(action.startsWith('mandala-layout-')){mandalaLayout=action.slice(15);mandalaSelection=null;}else if(action.startsWith('mandala-domain-'))mandalaSelection=action.slice(15);else if(action.startsWith('mandala-goal-'))mandalaSelection=action.slice(13);render();window.scrollTo(0,0);return;}if(action==='photo'){root.querySelector('#photo-file')?.click();return;}if(action==='restore'){if(!discard())return;dirtyForm=false;root.querySelector('#backup-file')?.click();return;}if(action==='install'){if(installEvent){installEvent.prompt();installEvent=null;}else alert('Open het browsermenu en kies App installeren of Zet op beginscherm (iOS Safari). Gebruik de productieversie via HTTPS of localhost.');return;}if(['leave','lock','update','sync','remote','overwrite'].includes(action)){if(!discard())return;dirtyForm=false;}run(async()=>{switch(action){case 'demo':if(user&&cloud)await cloud.logout();await loadScope('demo','demo');break;case 'google':if(!cloud)throw Error('Firebase is niet beschikbaar.');{const result=await cloud.login();if(result.user.uid!==cloud.owner){await cloud.logout();throw Error('Dit Google-account is niet de eigenaar.');}user=result.user;await loadScope('cloud','cloud:'+config.projectId+':'+user.uid);}break;case 'leave':await leave();break;case 'lock':resetSearch();epoch++;key=profile=photoData=null;remote=null;dirtyForm=false;view='home';await loadScope(mode,scope);break;case 'reset-form':dirtyForm=false;break;case 'remove-photo':await persist({photo:null});photoData=null;notice='Lokale profielfoto verwijderd.';break;case 'reload-vault':await loadScope(mode,scope);break;case 'sync':dirtyForm=false;await sync();break;case 'backup':downloadBackup();break;case 'remote':if(confirm('Lokale wijzigingen vervangen door cloudgegevens? Er wordt eerst een versleutelde kopie van je lokale gegevens gedownload.')){downloadBackup(record.envelope,'life-tracker-lokaal');await sync('remote');}break;case 'overwrite':if(confirm('Cloudgegevens vervangen door deze lokale versie?'))await sync('overwrite');break;case 'sample-demo':{if(mode!=='demo')throw Error('Voorbeeldgegevens zijn alleen in de lokale demo beschikbaar.');if(!confirm('De huidige demokluis wordt vervangen door fictieve gegevens. Eerst wordt een versleutelde kopie gedownload. Doorgaan?'))break;const {sampleProfile}=await import('./sample.js');if(mode!=='demo')throw Error('Demomodus is gesloten.');downloadBackup(record.envelope,'life-tracker-demo-voor-herstel');await save(sampleProfile(),{trackVision:false});resetDevelopment();view='home';notice='Fictieve voorbeeldgegevens geladen in de lokale demo.';window.scrollTo(0,0);break;}case 'persist-storage':{const ok=await navigator.storage?.persist?.();notice=ok?'Browseropslag is gemarkeerd als permanent. Maak toch regelmatig een back-up.':'De browser staat permanente opslag niet toe. Gebruik regelmatig een back-up.';break;}case 'check-update':if(!swReg)throw Error('Updates zijn beschikbaar in de productie-PWA.');await swReg.update();
 notice=updateReady||swReg.waiting||reloadPending?'':swReg.installing?'Nieuwe versie wordt opgehaald…':'Je gebruikt de recentste versie.';
 break;case 'update':if(reloadPending){dirtyForm=false;busy=false;location.reload();break;}if(swReg?.waiting){dirtyForm=false;swReg.waiting.postMessage('ACTIVATE_UPDATE');}break;}});});
root.addEventListener('change',async e=>{if(e.target.closest('.plan-dialog'))return;if(e.target.id==='plan-habit-date'){const day=e.target.value;if(day&&day<=localDate()&&e.target.validity.valid){executionUI.day=day;render();}return;}if(e.target.id==='habit-domain'){executionUI.domain=e.target.value;remember();render();return;}if(e.target.id==='habit-hide-done'){executionUI.hideDone=e.target.checked;remember();render();return;}if(e.target.matches('.goal-picker input[type=checkbox]')){const picker=e.target.closest('.goal-picker');picker.querySelector('summary').textContent='Gekoppelde doelen ('+picker.querySelectorAll('input:checked').length+' geselecteerd)';}if(e.target.closest('#habit-form,#achievement-form'))refreshConditionalFields();if(e.target.id==='search-private'||e.target.id==='search-archived'){searchUI[e.target.id==='search-private'?'includePrivate':'includeArchived']=e.target.checked;updateSearch(true);return;}if(e.target.closest('#goal-form,#principle-form,#habit-form,#checkin-form,#action-form,#achievement-form,#measurement-form,#reflection-form,#cycle-form,#cycle-review-form,#journey-event-form,#journey-chapter-form'))dirtyForm=true;if(e.target.id==='photo-file'){const file=e.target.files?.[0];if(file)run(async()=>{if(file.size>5000000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Kies een JPG, PNG of WebP van maximaal 5 MB.');const bitmap=await createImageBitmap(file);try{const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const side=Math.min(bitmap.width,bitmap.height);canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,256,256);const data=canvas.toDataURL('image/jpeg',.8);const encrypted=await sealPhoto(data,key);await persist({photo:encrypted});photoData=data;notice='Profielfoto lokaal versleuteld opgeslagen.';}finally{bitmap.close();}});return;}if(e.target.id!=='backup-file')return;const file=e.target.files?.[0];if(!file)return;if(file.size>MAX_BACKUP){alert('Back-up is te groot.');return;}const pass=await passwordDialog('Wachtzin van deze back-up');if(pass===null)return;run(async()=>{const envelope=parseBackup(await file.text());const k=await derive(pass,envelope.salt);const p=await open(envelope,k);if(!confirm('De back-up is geldig. Alle huidige kluisgegevens worden vervangen. Er wordt eerst een versleutelde veiligheidskopie gedownload. Doorgaan?'))return;downloadBackup(record.envelope,'life-tracker-voor-herstel');await save({...p,updatedAt:new Date().toISOString()},{trackVision:false});notice='Back-up hersteld. '+status;});});
window.addEventListener('keydown',e=>{if(profile&&!busy&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(view==='search')root.querySelector('#global-query')?.focus();else root.querySelector('header [data-action="nav-search"]')?.click();}});
window.addEventListener('online',()=>{setStatus();if(profile&&mode==='cloud'&&!busy&&!dirtyForm)run(()=>sync());else if(!busy&&!dirtyForm)render();});window.addEventListener('offline',()=>{setStatus();if(!busy&&!dirtyForm)render();});window.addEventListener('beforeunload',e=>{if(dirtyForm||busy||quickActionDraft.trim()){e.preventDefault();e.returnValue='';}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;});
if('serviceWorker'in navigator&&(env.PROD||location.port==='4178'||location.port==='4180')){
 navigator.serviceWorker.register('/sw.js').then(reg=>{
  swReg=reg;
  let lastCheck=Date.now();
  const editing=()=>dirtyForm||busy||quickActionDraft.trim()||root.querySelector('dialog[open]');
  const mark=()=>{
   if(!reg.waiting||!navigator.serviceWorker.controller)return;
   updateReady=true;
   if(notice==='Nieuwe versie wordt opgehaald…')notice='';
   if(!editing())render();
  };
  const watch=()=>reg.installing?.addEventListener('statechange',mark);
  mark();watch();reg.addEventListener('updatefound',watch);
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden||!navigator.onLine||Date.now()-lastCheck<30*60*1000)return;
   lastCheck=Date.now();
   reg.update().catch(err=>console.warn('Controle op updates mislukt',err));
  });
  let controlled=Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(controlled){
    reloadPending=true;
    if(!editing())location.reload();
   }
   controlled=true;
  });
 }).catch(e=>console.warn('PWA registratie',e));
}
render();
if(configured){busy=true;render();import('./cloud.js').then(m=>m.connectCloud(config,env.VITE_OWNER_UID)).then(c=>{cloud=c;let first=true;c.watch(async u=>{if(first){first=false;try{if(u?.uid===c.owner){user=u;await loadScope('cloud','cloud:'+config.projectId+':'+u.uid);}else if(u){await c.logout();notice='Dit account is niet de eigenaar.';}}catch(e){notice=e.message;}finally{busy=false;render();}return;}if(mode==='cloud'&&u?.uid!==c.owner){resetDevelopment();epoch++;key=profile=record=remote=photoData=null;scope=mode=user=null;dirtyForm=false;notice='Je bent afgemeld.';render();}});}).catch(e=>{busy=false;notice='Firebase kon niet starten: '+e.message;render();});}

// Keep the live block and suggested gaps current without replacing a form or
// interrupting a keyboard user, pointer drag or open dialog.
function refreshTimeline(){
 if(document.hidden||busy||!profile||view!=='home'||executionUI.focus)return;
 const overview=root.querySelector('[data-today]');
 if(overview){
  if(overview.matches(':focus-within,:active')||root.querySelector('dialog[open]'))return;
  const now=new Date();
  if(overview.dataset.today!==localDate(now)){
   if(!quickActionDraft.trim())render();
   return;
  }
  // Update only on a change of time block, keeping disclosure state intact.
  if(Number(overview.dataset.nextChange)<=now.getHours()*60+now.getMinutes())render();
  return;
 }
 const section=root.querySelector('[data-timeline]');
 if(!section||section.matches(':focus-within,:active')||root.querySelector('dialog[open],.drop-here'))return;
 const today=localDate();
 if(section.dataset.timeline!==today)return;
 const template=document.createElement('template');
 template.innerHTML=timeline(profile,today,today);
 const next=template.content.firstElementChild;
 if(!section.isEqualNode(next))section.replaceWith(next);
}
setInterval(refreshTimeline,60000);
document.addEventListener('visibilitychange',refreshTimeline);

// Installed apps can stay in memory across midnight. Preserve an open form or a specific date.
document.addEventListener('visibilitychange',()=>{
 if(document.hidden||!profile||busy||dirtyForm||renderedDay===localDate()||root.querySelector('dialog[open]'))return;
 if(view==='home'&&!executionUI.focus&&!quickActionDraft.trim())render();
 else if(view==='habits'&&!executionUI.screen&&executionUI.day===renderedDay){executionUI.day=localDate();render();}
});
function closeMenus(except){
 for(const menu of root.querySelectorAll('.row-menu[open]')){
  if(menu===except)continue;
  menu.open=false;
 }
}
document.addEventListener('click',e=>closeMenus(e.target.closest('.row-menu')));
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  const menu=root.querySelector('.row-menu[open]');
  if(menu){closeMenus();menu.querySelector('summary')?.focus();}
 }
});
