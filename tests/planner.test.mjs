import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultProfile,validateProfile} from '../src/model.js';
import {addDays,editAction,editHabit,logHabit,defaultSchedule,actionGroup} from '../src/execution.js';
import {editMandalaItem,setGoalStatus} from '../src/goals.js';
import {renderGoals} from '../src/goals-view.js';
import {renderActions,renderHabits} from '../src/execution-view.js';
import {agenda,captureAction,planAction,weekSummary,goalSteps,renderPlanner,renderToday,todayOrder} from '../src/planner.js';
import {sampleProfile} from '../src/sample.js';

const today='2026-12-19',yesterday=addDays(today,-1),tomorrow=addDays(today,1);
const at=today+'T12:00:00.000Z';
const habit=(p,title,schedule={},options={},goalIds=[])=>editHabit(p,null,{
 title,notes:'',options,goalIds,from:'2026-12-01',schedule:{...defaultSchedule(),...schedule}
},at,today);
const check=(p,i,d=today,amount=1,note='')=>logHabit(p,p.execution.habits[i].id,d,{state:'done',amount,note},at,today);
const home=(p,ui={})=>renderPlanner(p,ui,'',today);
const plan=(p,d=today)=>agenda(p,d,today);
const inspect=p=>p.execution.actions[0];

test('empty profile gives direct entry points, no fabricated progress or focus session',()=>{
 const html=home(defaultProfile());
 assert.match(html,/quick-action-form/);
 assert.match(html,/exec-habit-new/);
 assert.doesNotMatch(html,/rt-focus|NaN|undefined|<progress/);
 assert.equal((html.match(/class="day-cell/g)??[]).length,7);
});

test('one date per action, no accidental capture in the past, real inbox after unscheduling',()=>{
 let p=captureAction(defaultProfile(),'  Lopen  ',tomorrow,'',today);
 const {id}=inspect(p);
 assert.equal(inspect(p).title,'Lopen');
 assert.equal(plan(p).tasks.length,0);
 assert.equal(plan(p,tomorrow).tasks.length,1);
 assert.match(home(p,{plannerDay:tomorrow}),/data-day="2026-12-20"/);
 assert.doesNotMatch(home(p,{plannerDay:tomorrow}),/exec-complete-/);
 assert.throws(()=>planAction(p,id,yesterday,today));
 assert.throws(()=>captureAction(p,'X',yesterday,'',today));
 assert.throws(()=>captureAction(p,'X','2026-02-31','',today));
 assert.throws(()=>captureAction(p,'  ',today,'',today));
 p=planAction(p,id,today,today);
 assert.equal(plan(p).tasks.length,1);
 assert.equal(plan(p,tomorrow).tasks.length,0);
 p=planAction(p,id,'',today);
 assert.equal(actionGroup(inspect(p),today),'inbox');
 assert.equal(plan(p).tasks.length,0);
 assert.match(home(p),new RegExp('plan-move-'+today+'-'+id));
 assert.deepEqual(validateProfile(p),p);
});

test('rescheduling a late action keeps the deadline, notes and subtasks and shows the new date',()=>{
 let p=captureAction(defaultProfile(),'Onderhoud',today,'',today);
 const a={...inspect(p),priority:'high',notes:'Bewaren',deadline:yesterday,
  subtasks:[{id:'s-'+crypto.randomUUID(),title:'Datum kiezen',done:true}]};
 p=editAction(p,a.id,a,at);
 const original=structuredClone(p);
 const moved=planAction(p,a.id,tomorrow,today);
 assert.deepEqual(p,original);
 assert.equal(inspect(moved).deadline,yesterday);
 assert.equal(inspect(moved).notes,a.notes);
 assert.deepEqual(inspect(moved).subtasks,a.subtasks);
 assert.equal(plan(moved).tasks.length,1);
 assert.equal(plan(moved,tomorrow).tasks.length,1);
 assert.match(home(moved),/Gepland 20-12-2026 · Deadline 18-12-2026/);
 assert.equal(actionGroup({...a,deadline:'',status:'inbox',plannedDate:'2027-01-03'},today),'later');
});

test('waiting and closed actions stay out of today, completed items belong to their completion day',()=>{
 const p=captureAction(defaultProfile(),'Klaar',today,'',today);
 const a=inspect(p);
 for(const status of ['completed','archived','waiting']){
  const next=editAction(p,a.id,{...a,status},at);
  assert.equal(plan(next).tasks.length,0);
  assert.equal(plan(next).completed.length,status==='completed'?1:0);
  assert.equal(plan(next,tomorrow).completed.length,0);
  if(status!=='waiting')assert.throws(()=>planAction(next,a.id,tomorrow,today));
 }
});

test('week starts Monday across the year boundary and counts no optional or period obligations',()=>{
 const start='2027-01-01';
 let p=habit(defaultProfile(),'Dag');
 p=habit(p,'Week',{frequency:'weekly',count:3});
 p=habit(p,'Vrij',{frequency:'optional'});
 p=logHabit(p,p.execution.habits[0].id,start,{state:'done',amount:1,note:''},start+'T08:00:00Z',start);
 const days=weekSummary(p,start,start);
 assert.equal(days[0].day,'2026-12-28');
 assert.equal(days[6].day,'2027-01-03');
 assert.deepEqual(days[4],{day:start,count:1,done:1});
 assert.deepEqual(days[5],{day:'2027-01-02',count:1,done:0});
});

test('historic quick check-ins address the selected date, retaining notes and protecting measured entries',()=>{
 let p=habit(defaultProfile(),'Water',{quantitative:true,unit:'ml',target:1000});
 p=habit(p,'Kort');
 p=habit(p,'Met notitie');
 p=check(p,0,yesterday,350);
 p=check(p,2,yesterday,1,'<img onerror=alert()>');
 const [measured,simple,noted]=p.execution.habits;
 const html=home(p,{plannerDay:yesterday});
 assert.ok(html.includes('exec-day-'+yesterday+'-'+simple.id));
 for(const h of [measured,noted]){
  assert.ok(html.includes('exec-logday-'+yesterday+'-'+h.id));
  assert.ok(!html.includes('exec-day-'+yesterday+'-'+h.id));
 }
 assert.match(html,/350 \/ 1000 ml/);
 assert.doesNotMatch(html,/<img|quick-action-form/);
 assert.doesNotMatch(home(p,{plannerDay:tomorrow}),/exec-(day|logday|quick|check)-/);
 assert.deepEqual(validateProfile(p),p);
});

test('essential mode filters the day without changing the saved plan or hiding the exit',()=>{
 let p=habit(defaultProfile(),'Bijkomend',{}, {minutes:20});
 p=habit(p,'Ochtend',{}, {level:'essential',minutes:10,routine:'Voor het werk'});
 const copy=structuredClone(p);
 const light=agenda(p,today,today,true);
 assert.equal(light.minutes,10);
 assert.deepEqual(light.fixed.map(h=>h.title),['Ochtend']);
 assert.equal(plan(p).minutes,30);
 assert.doesNotMatch(home(p,{light:true}),/Bijkomend/);
 assert.match(home(p,{light:true}),/Toon alles/);
 assert.match(renderHabits(p,{},today),/data-name="Ochtend Voor het werk"/);
 assert.deepEqual(p,copy);
});

test('week, month and quarter stay separate, including rest, full quotas, measured totals and past days',()=>{
 let p=habit(defaultProfile(),'Weekdoel',{frequency:'weekly',count:3,rest:[6]});
 p=habit(p,'Maanddoel',{frequency:'monthly',quantitative:true,metric:'total',target:100,unit:'km'});
 p=habit(p,'Kwartaaldoel',{frequency:'quarterly'});
 p=check(p,1,today,12);
 p=check(p,2);
 assert.equal(plan(p).fixed.length,0);
 assert.equal(plan(p).periods[0].available,false);
 assert.equal(plan(p,yesterday).periods[1].pr.done,0);
 assert.equal(plan(p,tomorrow).periods[1].pr.done,12);
 assert.match(home(p),/Rustdag/);
 assert.match(home(p,{range:'monthly'}),/12\/100/);
 assert.doesNotMatch(home(p,{range:'monthly'}),/Weekdoel|Kwartaaldoel/);
 assert.match(home(p,{range:'quarterly'}),/Behaald/);
});

test('a linked next action moves a goal out of the missing list, an archived habit does not',()=>{
 const id='d1g1';
 let p=editMandalaItem(defaultProfile(),id,'Klimmen','',at);
 p=setGoalStatus(p,id,'active',at);
 p=habit(p,'Vroeger',{state:'archived'},{},[id]);
 const gaps=()=>renderGoals(p,null,{status:'active',gap:true},today);
 assert.equal(goalSteps(p,today)[0].missing,true);
 assert.match(gaps(),/plan-goal-d1g1/);
 p=captureAction(p,'Touw bestellen',tomorrow,id,today);
 assert.equal(goalSteps(p,today)[0].next.title,'Touw bestellen');
 assert.doesNotMatch(gaps(),/plan-goal-d1g1/);
 assert.match(renderGoals(p,id),/Touw bestellen/);
 assert.deepEqual(validateProfile(p),p);
});

test('new goals offer one vacant slot per domain and never overwrite an occupied slot',()=>{
 const p=sampleProfile(today);
 const html=renderGoals(p,null,{status:'empty'},today);
 assert.equal((html.match(/data-action="goal-open-/g)??[]).length,8);
 assert.doesNotMatch(html,/goal-open-d1g1"/);
 assert.match(html,/goal-open-d1g3"/);
});

test('planner, actions, and goal rows escape titles, notes, routine names and draft text',()=>{
 const dirty='"><img src=x onerror=alert(1)>';
 let p=editMandalaItem(defaultProfile(),'d1g1',dirty,'',at);
 p=habit(p,dirty,{}, {routine:dirty},['d1g1']);
 p=captureAction(p,dirty,today,'d1g1',today);
 for(const html of [renderPlanner(p,{},dirty,today),renderActions(p,{},today),renderGoals(p,null,{},today),renderGoals(p,'d1g1')]){
  assert.doesNotMatch(html,/<img/);
  assert.match(html,/&lt;img/);
 }
});

const overview=(p,draft='')=>renderToday(p,{},draft,new Date(today+'T12:00:00'));

test('a fresh day offers a single first action and direct access to day planning',()=>{
 const html=overview(defaultProfile());
 assert.match(html,/Je eerste actie/);
 assert.equal(overview(defaultProfile(),'Eerste concept').match(/id="quick-action-form"/g).length,1);
 assert.match(html,/data-action="plan-expand"/);
 assert.doesNotMatch(html,/rt-focus|Afgerond ·|day-jumps|data-timeline|undefined|NaN/);
});

test('today prioritizes a chosen star, a running block and missed deadlines without changing saved order',()=>{
 const task=(id,start=null,star=false)=>({id,plannedDate:today,slot:{start,minutes:30,star}});
 const items=[task('later',850),task('untimed'),task('earlier',780),task('current',710),
  task('missed',540),{...task('expired'),deadline:yesterday},task('star',900,true)];
 const before=structuredClone(items);
 assert.deepEqual(todayOrder(items,today,720).map(a=>a.id),['star','current','expired','missed','earlier','later','untimed']);
 assert.deepEqual(items,before);
 assert.equal(todayOrder(items.slice(0,-1),today,740)[0].id,'expired');
});

test('today limits visible rows, keeps drafts and escapes titles, while preserving all remaining tasks',()=>{
 let p=defaultProfile();
 for(let i=1;i<=6;i++)p=captureAction(p,'Taak <'+i+'>',today,'',today);
 for(let i=1;i<=4;i++)p=habit(p,'Stap '+i);
 const html=overview(p,'a"b');
 assert.match(html,/value="a&quot;b"/);
 assert.match(html,/Nog 2 acties/);
 assert.match(html,/Nog 1 gewoonte/);
 assert.equal(html.split('<details')[0].match(/class="task-box"/g).length,3);
 assert.equal(html.match(/data-action="exec-complete-/g).length,6);
 assert.match(html,/Taak &lt;1&gt;/);
 assert.doesNotMatch(html,/Taak <1>|data-timeline/);
});

test('a completed action moves under a closed disclosure and leaves a reflection entry point',()=>{
 const p=captureAction(defaultProfile(),'Gereed',today,'',today);
 const a=inspect(p);
 const html=overview(editAction(p,a.id,{...a,status:'completed'},at));
 assert.match(html,/quick-reflection/);
 assert.match(html,/Afgerond · 1/);
 assert.match(html,/aria-label="Heropen Gereed"/);
 assert.doesNotMatch(html,/rt-priority-|<details[^>]+ open/);
});

test('today keeps logged period habits accessible for corrections without requiring another check-in',()=>{
 const p=habit(defaultProfile(),'Fietsen',{frequency:'weekly',metric:'total',quantitative:true,target:50,unit:'km'});
 const html=overview(check(p,0,today,10));
 assert.match(html,/Vandaag gedaan · 1/);
 assert.match(html,/10\/50 km · week/);
 assert.match(html,/exec-logday-/);
 assert.doesNotMatch(html,/rt-focus/);
});
