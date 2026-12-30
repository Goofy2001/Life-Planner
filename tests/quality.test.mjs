import {renderPlanner,agenda} from '../src/planner.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sectionNav,routeFor,routeState,currentRoute,pathFor,appPaths,desktopNav,mobileNav,mobileTabs,activeTab,groups,pages,renderMore} from '../src/navigation.js';
import {searchIndex,searchAll,renderSearch,renderSearchResults} from '../src/search.js';
import {sampleProfile} from '../src/sample.js';
import {defaultProfile,validateProfile,backupFile,parseBackup,syncDecision,VERSION} from '../src/model.js';
import {derive,newSalt,seal,open} from '../src/crypto.js';
import {editMandalaItem,setGoalStatus} from '../src/goals.js';
import {readFileSync} from 'node:fs';
const icon=id=>`<svg data-icon="${id}"></svg>`;
const today='2026-12-10';
const actions=s=>[...s.matchAll(/data-action="nav-([a-z]+)"/g)].map(x=>x[1]);
test('one daily overview and four workspaces share a consistent directory and active tab',()=>{
 assert.deepEqual(mobileTabs,['home','calendar','habits','goals','journal']);
 const ids=pages.map(x=>x[0]);
 assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(groups.map(g=>g.id),[...mobileTabs,'more']);
 assert.deepEqual(actions(renderMore(icon)),['search',...ids]);
 for(const group of groups){
  for(const [id] of group.items){
   assert.equal(activeTab(id),group.id);
   for(const render of [mobileNav,desktopNav]){
    const html=render(id,icon);
    assert.deepEqual(actions(html),mobileTabs);
    assert.equal((html.match(/aria-current="page"/g)||[]).length,group.id==='more'?0:1);
   }
   if(!['home','habits'].includes(group.id)){
    const html=sectionNav(id);
    assert.deepEqual(actions(html),group.items.map(([key])=>key));
    assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
   }
  }
 }
 assert.match(sectionNav('inbox',2),/Inbox \(2\)/);
});
test('all deep links round trip with no personal data in their paths',()=>{
 assert.deepEqual(mobileTabs.map(pathFor),['/today','/planner','/habits','/goals','/journal']);
 assert.equal(new Set(appPaths).size,appPaths.length);
 for(const path of appPaths.slice(2)){
  const id=routeFor(path);
  const {view,...ui}=routeState(id);
  assert.equal(routeFor(path+'/'),id);
  assert.equal(currentRoute(view,{...ui,id:'private',habitQuery:'sensitive'}),id);
  assert.equal(pathFor(id),path);
 }
 for(const path of ['/','/index.html','/habits/private','/unknown','/planner/../','/__proto__'])
  assert.equal(routeFor(path),'home');
 assert.equal(currentRoute('actions',{screen:'edit',fromPlan:true,fullDay:true}),'day');
 assert.equal(currentRoute('habits',{screen:'edit',fromGoal:true}),'goals');
 assert.equal(currentRoute('home',{focus:{source:'habits'}}),'habits');
 assert.equal(currentRoute('habits',{screen:'check',focus:{source:'habits'}}),'habits');
});
test('module dashboards share existing data without duplicating daily planning or exposing journal content',async()=>{
 const {renderToday}=await import('../src/planner.js');
 const {renderReflections}=await import('../src/reflections-view.js');
 const {renderGoals}=await import('../src/goals-view.js');
 const {renderActions}=await import('../src/execution-view.js');
 const p=sampleProfile(today),before=structuredClone(p);
 const home=renderToday(p,{},'',new Date(today+'T12:00:00'));
 assert.match(home,/Dagoverzicht/);
 assert.match(home,/2 van 2 gedaan/);
 assert.match(home,/quick-journal/);
 assert.doesNotMatch(home,/Fictief dagboekfragment/);
 assert.doesNotMatch(renderPlanner(p,{},'',today),/quick-journal|cycle-open-/);
 assert.match(renderGoals(p,null,{},today),/Dag 21 van 90/);
 assert.match(renderActions(p,routeState('inbox'),today),/<h1>Inbox<\/h1>/);
 assert.match(renderReflections(p,'journal',{}),/journey-year/);
 assert.deepEqual(p,before);
});
test('navigation labels, search results and module routes preserve existing handlers',()=>{const p=sampleProfile(today);const ix=searchIndex(p,{includePrivate:true});const source=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');for(const r of ix){const prefix=r.action.split('-').slice(0,2).join('-');if(prefix==='nav-home'||r.action.startsWith('nav-'))continue;const handler=r.action.startsWith('journey-')?'journey-':r.action.startsWith('cycle-')?'cycle-':r.action.startsWith('ach-')?'ach-':r.action.startsWith('reflect-')?'reflect-':r.action.startsWith('exec-')?'exec-':r.action.startsWith('mandala-')?'mandala-':prefix;assert.ok(source.includes(handler),r.action);}assert.ok(ix.some(x=>x.action.startsWith('exec-goto-habit-')));assert.ok(ix.some(x=>x.action.startsWith('journey-event-')));assert.ok(ix.some(x=>x.action.startsWith('cycle-open-')));});
test('search is accent insensitive, token based, title ranked and capped',()=>{const p=sampleProfile(today),ix=searchIndex(p);assert.ok(searchAll(ix,'financien').results.some(x=>x.type==='Levensdomein'));assert.ok(searchAll(ix,'week planning').results.some(x=>x.title==='Weekplanning maken'));assert.equal(searchAll(ix,'   ').total,0);assert.equal(searchAll(ix,'abcdef987').total,0);const r=searchAll(ix,'voorbeeld',2);assert.ok(r.total>2);assert.equal(r.results.length,2);assert.ok(searchAll(ix,'wandelen').results.some(x=>x.type==='Mijlpaal'));});
test('private writing is opt-in and archived items excluded by default',()=>{let p=sampleProfile(today);assert.equal(searchAll(searchIndex(p),'fictief dagboekfragment').total,0);assert.equal(searchAll(searchIndex(p,{includePrivate:true}),'fictief dagboekfragment').total,1);p=setGoalStatus(p,'d1g1','archived');assert.equal(searchIndex(p).some(x=>x.action==='goal-open-d1g1'),false);assert.equal(searchIndex(p,{includeArchived:true}).find(x=>x.action==='goal-open-d1g1').archived,true);});
test('global search safely escapes user HTML and does not render private body snippets',()=>{let p=editMandalaItem(defaultProfile(),'d1g1','<script>alert(1)</script>','<img src=x>',today+'T12:00:00Z');let html=renderSearchResults(searchIndex(p),'alert');assert.ok(html.includes('&lt;script&gt;'));assert.ok(!html.includes('<script>'));assert.ok(!html.includes('<img src=x>'));const s=renderSearch(searchIndex(p),{q:'"><svg onload=alert(1)>',includePrivate:false});assert.ok(s.includes('&quot;&gt;&lt;svg'));assert.ok(!s.includes('<svg onload'));p=sampleProfile(today);html=renderSearchResults(searchIndex(p,{includePrivate:true}),'uitsluitend voor lokale demonstratie');assert.ok(!html.includes('Voorbeeldtekst, uitsluitend'));});
test('synthetic sample populates all modules and validates without mutating defaults',()=>{const p=sampleProfile(today);assert.deepEqual(validateProfile(p),p);assert.equal(p.schema,10);assert.equal(p.mandala.domains.filter(d=>d.title).length,8);assert.equal(p.mandala.domains.flatMap(d=>d.goals).filter(g=>g.title).length,16);assert.ok(p.development.principles.length);assert.ok(p.execution.actions.length);assert.ok(p.execution.habits.every(h=>Object.keys(h.logs).length));assert.ok(p.achievements.milestones.some(x=>x.measurements.length));assert.ok(p.achievements.bucket.length);assert.equal(p.reflections.entries.length,4);assert.ok(p.cycles.items[0].reviews.length);assert.ok(p.journey.events.length&&p.journey.chapters.length&&p.journey.visions.length);assert.equal(defaultProfile().execution.habits.length,0);});
test('sample backup roundtrip and phase 8 compatibility',async()=>{const p=sampleProfile(today),salt=newSalt(),key=await derive('test wachtzin voor beta',salt);const e=await seal(p,key,salt);assert.deepEqual(await open(parseBackup(JSON.stringify(backupFile(e))),key),p);assert.equal(VERSION,JSON.parse(readFileSync(new URL('../package.json',import.meta.url),'utf8')).version);assert.equal(validateProfile(p).schema,10);});
test('revision-only read safely drives unchanged and dirty synchronization decisions',()=>{const remote={revision:3,unchanged:true};assert.equal(syncDecision({baseRev:3,dirty:false},remote),'noop');assert.equal(syncDecision({baseRev:3,dirty:true},remote),'push');assert.equal(syncDecision({baseRev:2,dirty:true},remote),'conflict');assert.equal(syncDecision({baseRev:2,dirty:false},remote),'pull');assert.equal(syncDecision({baseRev:4,dirty:false},remote),'conflict');});

test('one-tap habit UI never replaces an existing check-in or a measured quantity',async()=>{const {renderHabits}=await import('../src/execution-view.js');const {editHabit,defaultSchedule,logHabit}=await import('../src/execution.js');let p=defaultProfile();p=editHabit(p,null,{title:'Routine',notes:'',goalIds:[],from:today,schedule:defaultSchedule()},today+'T12:00:00Z',today);let h=p.execution.habits[0];assert.ok(renderHabits(p,{day:today},today).includes('exec-quick-'+h.id));p=logHabit(p,h.id,today,{state:'done',amount:1,note:'Bewaren'},today+'T12:00:00Z',today);assert.ok(!renderHabits(p,{day:today},today).includes('exec-quick-'+h.id));p=editHabit(p,null,{title:'Kwantitatief',notes:'',goalIds:[],from:today,schedule:{...defaultSchedule(),quantitative:true,target:20,unit:'min'}},today+'T12:00:00Z',today);h=p.execution.habits[1];assert.ok(!renderHabits(p,{day:today},today).includes('exec-quick-'+h.id));});

test('mobile date typing supplies separators but leaves calendar validation to the model',async()=>{const {formatDateTyping}=await import('../src/navigation.js');const {parseDateBE}=await import('../src/goals.js');assert.equal(formatDateTyping('10122026'),'10-12-2026');assert.equal(formatDateTyping('10/12/2026'),'10-12-2026');assert.equal(formatDateTyping('2026-12-10'),'10-12-2026');assert.equal(formatDateTyping('101'),'10-1');assert.equal(formatDateTyping(''),'');assert.equal(parseDateBE(formatDateTyping('29022028')),'2028-02-29');assert.throws(()=>parseDateBE(formatDateTyping('31022026')));});

test('compact habit views separate daily, weekly and management and preserve notes',async()=>{const {renderHabits,quickKind,weekDays}=await import('../src/execution-view.js');const {editHabit,defaultSchedule,logHabit}=await import('../src/execution.js');let p=defaultProfile();const at=today+'T12:00:00Z';p=editHabit(p,null,{title:'Routine <veilig>',notes:'',goalIds:[],from:'2026-12-07',schedule:defaultSchedule()},at,today);const id=p.execution.habits[0].id;let h=p.execution.habits[0];assert.deepEqual(weekDays(today),['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11','2026-12-12','2026-12-13']);assert.equal(quickKind(h,today,today),'quick');assert.equal(quickKind(h,'2026-12-11',today),null);const daily=renderHabits(p,{day:today},today);assert.match(daily,/compact-row habit-row/);assert.match(daily,/row-menu/);assert.ok(daily.includes('Routine &lt;veilig&gt;'));assert.ok(!daily.includes('Routine <veilig>'));const weekly=renderHabits(p,{day:today,habitMode:'matrix'},today);assert.match(weekly,/habit-matrix/);assert.ok(weekly.includes('exec-day-2026-12-10-'+id));assert.ok(!weekly.includes('exec-day-2026-12-11-'+id));assert.ok(renderPlanner(p,{},'',today).includes('exec-day-'+today+'-'+id));p=logHabit(p,id,today,{state:'done',amount:1,note:''},at,today);h=p.execution.habits[0];assert.equal(quickKind(h,today,today),'undo');assert.ok(renderHabits(p,{day:today},today).includes('exec-undo-'+id));assert.ok(!renderHabits(p,{day:today,hideDone:true},today).includes('Routine &lt;veilig&gt;'));p=logHabit(p,id,today,{state:'done',amount:1,note:'Bewaren'},at,today);assert.equal(quickKind(p.execution.habits[0],today,today),'check');assert.ok(!renderHabits(p,{day:today},today).includes('exec-undo-'+id));assert.ok(renderHabits(p,{day:today,habitMode:'all'},today).includes('rt-pause-'+id));assert.ok(!renderHabits(p,{day:today,habitMode:'all'},today).includes('exec-quick-'+id));});

test('weekly matrix handles measured, paused and fixed weekday habits without a fast overwrite',async()=>{const {quickKind,renderHabits}=await import('../src/execution-view.js');const {editHabit,defaultSchedule}=await import('../src/execution.js');let p=defaultProfile();for(const [title,fields] of [['Hoeveelheid',{quantitative:true,target:20,unit:'min'}],['Gepauzeerd',{state:'paused'}],['Maandag',{frequency:'weekdays',days:[1]}]])p=editHabit(p,null,{title,notes:'',goalIds:[],from:'2026-12-07',schedule:{...defaultSchedule(),...fields}},today+'T12:00:00Z',today);const [measured,paused,monday]=p.execution.habits;assert.equal(quickKind(measured,today,today),'check');assert.equal(quickKind(paused,today,today),null);assert.equal(quickKind(monday,today,today),null);assert.equal(quickKind(monday,'2026-12-07',today),'quick');const w=renderHabits(p,{day:today,habitMode:'matrix'},today);assert.ok(w.includes('exec-logday-'+today+'-'+measured.id));assert.ok(!w.includes('exec-day-'+today+'-'+measured.id));assert.ok(!w.includes('Gepauzeerd'));assert.ok(renderHabits(p,{day:today,habitMode:'all'},today).includes('Gepauzeerd'));});

test('day groups separate flexible, optional, partial and completed habits',async()=>{
 const {habitBuckets}=await import('../src/execution-view.js');
 const {defaultSchedule}=await import('../src/execution.js');
 const make=(fields={},logs={})=>({schedules:[{...defaultSchedule(),from:'2026-12-01',...fields}],logs});
 const done={state:'done',amount:1};
 const daily=make(),partial=make({quantitative:true,target:2},{[today]:done});
 const weekly=make({frequency:'weekly',count:2});
 const reached=make({frequency:'monthly'},{'2026-12-09':done});
 const optional=make({frequency:'optional'}),finished=make({},{[today]:done});
 const skipped=make({},{[today]:{state:'skipped'}});
 const habits=[daily,weekly,reached,partial,optional,finished,skipped,make({state:'paused'})];
 assert.deepEqual(habitBuckets(habits,today,today),{
  open:[daily,partial],flex:[weekly],reached:[reached],optional:[optional],done:[finished],recorded:[skipped]
 });
});

test('96 habits have a five-row preview and multi-domain filtering never duplicates rows',async()=>{
 const {renderHabits}=await import('../src/execution-view.js');
 const p=sampleProfile(today);
 p.execution.habits=Array.from({length:96},(_,i)=>({...p.execution.habits[2],
  id:'h-'+crypto.randomUUID(),title:'Routine '+i,logs:{},goalIds:i===0?['d1g1','d2g1']:[]}));
 const count=html=>(html.match(/data-habit-row/g)??[]).length;
 const home=renderPlanner(p,{},'',today);
 assert.equal((home.split('<details class="day-fold" data-ux-key="fixed-')[0].match(/data-action="exec-day-/g)??[]).length,5);
 assert.equal((home.match(/data-action="exec-day-/g)??[]).length,96);
 for(const habitMode of ['day','matrix','all']){
  const view=domain=>renderHabits(p,{habitMode,domain},today);
  assert.equal(count(view('')),96);
  assert.equal(count(view('other')),95);
  for(const domain of ['d1','d2']){
   assert.equal(count(view(domain)),1);
   assert.match(view(domain),/Regelmatig bewegen/);
  }
 }
});

 test('daily dashboard treats satisfied weekly quotas and optional routines separately',async()=>{const {editHabit,defaultSchedule,logHabit}=await import('../src/execution.js');let p=defaultProfile();const at=today+'T12:00:00Z';for(const [title,frequency] of [['Weekdoel','weekly'],['Vrijblijvend','optional'],['Dagelijks','daily']])p=editHabit(p,null,{title,notes:'',goalIds:[],from:'2026-12-07',schedule:{...defaultSchedule(),frequency}},at,today);const week=p.execution.habits[0];p=logHabit(p,week.id,'2026-12-08',{state:'done',amount:1,note:''},at,today);const g=agenda(p,today,today);assert.deepEqual(g.fixed.map(x=>x.title),['Dagelijks']);assert.deepEqual(g.periods.filter(x=>x.pr.status==='done').map(x=>x.h.title),['Weekdoel']);assert.deepEqual(g.optional.map(x=>x.title),['Vrijblijvend']);assert.match(renderPlanner(p,{},'',today),/Week 1\/1/);});

test('Mandala accents use stable IDs and exact palette without duplicate domains',async()=>{const {domainAccent,domainIndices,DOMAIN_COLORS}=await import('../src/mandala.js');assert.deepEqual(domainIndices(['d7g2','d1g1','d7g4','d0','bad']),[0,6]);const a=domainAccent(['d7g2','d1g1']);assert.ok(a.includes(DOMAIN_COLORS[0]));assert.ok(a.includes(DOMAIN_COLORS[6]));assert.equal(domainAccent([]),'');});

test('linked habit accents render in day, week and management',async()=>{const {renderHabits}=await import('../src/execution-view.js');const {editMandalaItem}=await import('../src/goals.js');const {editHabit,defaultSchedule}=await import('../src/execution.js');const at=today+'T12:00:00Z';let p=editMandalaItem(defaultProfile(),'d1g1','Sport','',at);p=editHabit(p,null,{title:'Routine',notes:'',goalIds:['d1g1'],from:today,schedule:defaultSchedule()},at,today);for(const habitMode of ['day','matrix','all'])assert.match(renderHabits(p,{day:today,habitMode},today),/data-domain-accent="d1"/);});

test('domain chooser groups real goal IDs, with a maximum of eight choices and no cross-domain duplicates',async()=>{const {goalDomain,groupGoalOptions}=await import('../src/goal-picker.js');const {DOMAIN_COLORS}=await import('../src/mandala.js');const domains=Array.from({length:8},(_,i)=>({id:'d'+(i+1),title:'Domein '+(i+1)}));const options=domains.flatMap(d=>Array.from({length:8},(_,i)=>({id:d.id+'g'+(i+1),title:'Doel '+(i+1)})));const groups=groupGoalOptions(domains,options);assert.equal(groups.length,8);assert.ok(groups.every(g=>g.options.length===8&&g.options.every(o=>goalDomain(o.id)===g.id)));assert.deepEqual(groups.map(g=>g.color),DOMAIN_COLORS);assert.equal(goalDomain('d1'),'');assert.equal(goalDomain('d9g1'),'');assert.deepEqual(groupGoalOptions(domains,[options[63]]).map(g=>g.id),['d8']);});

test('short editors keep defaults and optional fields available for later edits',async()=>{
 const {renderHabits,renderActions}=await import('../src/execution-view.js');
 const {renderGoals}=await import('../src/goals-view.js');
 const p=defaultProfile();
 const ui={screen:'edit',id:'new'};
 const habit=renderHabits(p,ui,today);
 const action=renderActions(p,ui,today);
 for(const html of [habit,action,renderGoals(p,'d1g1')]){
  const i=html.indexOf('<summary>Meer opties');
  assert.ok(i>0);
  assert.match(html.slice(0,i),/name="title"/);
  assert.doesNotMatch(html.slice(0,i),/name="notes"|name="priority"|name="state"|name="goalIds"/);
  assert.match(html.slice(i),/name="notes"/);
 }
 assert.match(habit,/value="daily" selected/);
 assert.match(action,/name="when" value="2026-12-10" checked/);
 assert.match(renderActions(p,{...ui,filter:{group:'inbox'}},today),/name="when" value="" checked/);
});

test('all workspace entry points render with an empty and a populated vault',async()=>{
 const {renderWorkspace}=await import('../src/workspaces.js');
 for(const p of [defaultProfile(),sampleProfile(today)]){
  for(const [id] of pages){
   if(activeTab(id)==='more')continue;
   const {view,...execution}=routeState(id);
   const html=renderWorkspace(view,p,{execution,icon,draft:'',mandalaLayout:'domains',
    cycle:{},journey:{},reflection:{},achievement:{},goalFilter:{},principleFilter:{}});
   assert.match(html,/<h1[ >]/,id);
   assert.doesNotMatch(html,/undefined|NaN/,id);
  }
 }
});
