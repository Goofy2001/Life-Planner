import {renderPlanner} from '../src/planner.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {defaultProfile,validateProfile,backupFile,parseBackup} from '../src/model.js';
import {editMandalaItem,editPrinciple} from '../src/goals.js';
import {newSalt,derive,seal,open} from '../src/crypto.js';
import {defaultSchedule,editHabit,logHabit,habitDay,periodProgress,plannedAt,editAction,actionGroup,overdue,filterActions,subtasksFromText,addDays} from '../src/execution.js';
import {renderHabits,renderActions,renderGoalExecution} from '../src/execution-view.js';
const at='2026-12-10T12:00:00.000Z',today='2026-12-10';
const p0=()=>editMandalaItem(editMandalaItem(defaultProfile(),'d1g1','Zwemmen','',at),'d1g2','Lopen','',at);
const habit=(p,schedule={},from='2026-12-01',name='Routine')=>editHabit(p,null,{title:name,notes:'',goalIds:['d1g1'],from,schedule:{...defaultSchedule(),...schedule}},at,today);
const change=(p,schedule,from,day=today)=>{const h=p.execution.habits[0];return editHabit(p,h.id,{...h,from,schedule:{...h.schedules.at(-1),...schedule}},at,day);};
const log=(p,d,state='done',amount=1)=>logHabit(p,p.execution.habits[0].id,d,{state,amount,note:''},at,today);
const task=(p,v={})=>editAction(p,null,{title:'Train',notes:'',goalIds:['d1g1','d1g2'],status:'inbox',priority:'medium',plannedDate:'',deadline:'',subtasks:[],...v},at);
test('schema 3 migreert uit echte AES-back-up met profiel, doelen en principes intact',async()=>{const p=editPrinciple(p0(),null,{goalId:'d1g1',statement:'Consistentie',favorite:true,archived:false},at);const {execution,achievements,reflections,...old}=p;old.schema=3;const salt=newSalt(),k=await derive('een lange unieke testwachtzin',salt),iv=crypto.getRandomValues(new Uint8Array(12));const enc=new TextEncoder(),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('life-tracker:vault:1')},k,enc.encode(JSON.stringify(old)));const b64=a=>btoa(String.fromCharCode(...a));const migrated=await open(parseBackup(JSON.stringify(backupFile({format:1,salt,iv:b64(iv),ciphertext:b64(new Uint8Array(cipher))}))),k);assert.deepEqual(migrated,p);});
test('dagelijks, vaste weekdagen, interval, vrijblijvend en kalendergrenzen',()=>{let h=habit(p0()).execution.habits[0];assert.equal(habitDay(h,'2026-12-09',today).status,'missed');assert.equal(habitDay(h,today,today).status,'pending');assert.equal(habitDay(h,'2026-11-30',today).status,'not-planned');h=habit(p0(),{frequency:'weekdays',days:[1,4]}).execution.habits[0];assert.equal(plannedAt(h,today),true);assert.equal(plannedAt(h,'2026-12-09'),false);h=habit(p0(),{frequency:'interval',count:3}).execution.habits[0];assert.equal(plannedAt(h,today),true);h=habit(p0(),{frequency:'optional'}).execution.habits[0];assert.equal(habitDay(h,'2026-12-09',today).status,'optional');assert.equal(addDays('2028-02-28',1),'2028-02-29');});
test('kwantitatieve check-ins, gedeeltelijk, overgeslagen, gemist en correcties',()=>{let p=habit(p0(),{quantitative:true,target:30,unit:'min'});p=log(p,'2026-12-08','done',20);assert.equal(habitDay(p.execution.habits[0],'2026-12-08',today).status,'partial');p=log(p,'2026-12-08','done',40);assert.equal(habitDay(p.execution.habits[0],'2026-12-08',today).status,'done');p=log(p,'2026-12-08','skipped',40);assert.equal(p.execution.habits[0].logs['2026-12-08'].amount,0);p=log(p,'2026-12-09','missed',0);assert.equal(habitDay(p.execution.habits[0],'2026-12-09',today).status,'missed');p=logHabit(p,p.execution.habits[0].id,'2026-12-08',null,at,today);assert.equal(habitDay(p.execution.habits[0],'2026-12-08',today).status,'missed');assert.throws(()=>log(p,'2026-12-11'));assert.deepEqual(validateProfile(p),p);});
test('wekelijkse en maandelijkse quota tellen unieke succesvolle dagen, niet gemiste individuele dagen',()=>{let p=habit(p0(),{frequency:'weekly',count:2});p=log(log(p,'2026-12-07'),'2026-12-08');let h=p.execution.habits[0];assert.deepEqual(periodProgress(h,today,today),{from:'2026-12-07',to:'2026-12-13',done:2,target:2,status:'done'});assert.equal(habitDay(h,'2026-12-09',today).status,'quota');assert.equal(periodProgress(h,'2026-12-03',today).status,'missed');p=habit(p0(),{frequency:'monthly',count:3,quantitative:true,target:5,unit:'km'});p=log(log(p,'2026-12-02','done',5),'2026-12-03','done',3);h=p.execution.habits[0];assert.equal(periodProgress(h,today,today).done,1);assert.equal(periodProgress(h,today,today).to,'2026-12-31');});
test('frequentie en pauze vanaf ingangsdatum, historische regels behouden',()=>{let p=habit(p0(),{quantitative:true,target:10,unit:'km'});p=log(p,'2026-12-09','done',10);p=change(p,{target:20},today);let h=p.execution.habits[0];assert.equal(habitDay(h,'2026-12-09',today).status,'done');assert.equal(h.schedules.length,2);assert.throws(()=>change(p,{target:5},'2026-12-09'));p=change(p,{state:'paused'},'2026-12-11');assert.equal(habitDay(p.execution.habits[0],'2026-12-11',today).status,'not-planned');p=change(p,{state:'active'},'2026-12-15');assert.equal(habitDay(p.execution.habits[0],'2026-12-15',today).status,'future');assert.deepEqual(validateProfile(p),p);});
test('weekquota met wijziging midden in periode behoudt afzonderlijke segmenten',()=>{let p=habit(p0(),{frequency:'weekly',count:4});p=log(p,'2026-12-07');p=change(p,{count:2},today);const h=p.execution.habits[0];assert.equal(periodProgress(h,'2026-12-09',today).target,3);assert.equal(periodProgress(h,today,today).target,2);assert.equal(periodProgress(h,today,today).done,0);});
test('acties groeperen, deadlines en zoeken op meerdere gekoppelde doelen',()=>{let p=p0();for(const x of [{title:'Inbox'},{title:'Vandaag',plannedDate:today},{title:'Deze week',deadline:'2026-12-13'},{title:'Later',status:'planned',plannedDate:'2026-12-20'},{title:'Wachtend',status:'waiting',deadline:'2026-12-01'},{title:'Afgerond',status:'completed'},{title:'Archief',status:'archived'},{title:'Te laat',deadline:'2026-12-01'}])p=task(p,x);const groups=p.execution.actions.map(a=>actionGroup(a,today));assert.deepEqual(groups,['inbox','today','week','later','waiting','completed','archived','today']);assert.equal(filterActions(p,{group:'today',goalId:'d1g2'},today).length,2);assert.equal(filterActions(p,{group:'all',q:'te laat'},today).length,1);assert.equal(overdue(p.execution.actions[4],today),true);assert.deepEqual(validateProfile(p),p);});
test('subtaken behouden status na herordening, actie afronden en heropenen',()=>{let p=task(p0(),{subtasks:subtasksFromText('A\nB')});let a=p.execution.actions[0];p=editAction(p,a.id,{...a,subtasks:a.subtasks.map((s,i)=>({...s,done:i===0}))},at);a=p.execution.actions[0];const next=subtasksFromText('B\nA\nC',a.subtasks);assert.equal(next[1].done,true);assert.equal(next[0].id,a.subtasks[1].id);p=editAction(p,a.id,{...a,subtasks:next,status:'completed'},at);assert.equal(p.execution.actions[0].completedAt,at);p=editAction(p,a.id,{...p.execution.actions[0],status:'inbox'},at);assert.equal(p.execution.actions[0].completedAt,null);});
test('ongeldige koppelingen, hoeveelheden, dubbele ID, datums en frequenties worden geweigerd',()=>{assert.throws(()=>habit(p0(),{frequency:'weekdays',days:[]}));assert.throws(()=>habit(p0(),{frequency:'weekly',count:8}));assert.throws(()=>habit(p0(),{quantitative:true,target:0}));assert.throws(()=>task(p0(),{goalIds:['d1g3']}));assert.throws(()=>task(p0(),{deadline:'2027-02-29'}));assert.throws(()=>task(p0(),{status:'__proto__'}));const p=habit(p0());assert.throws(()=>validateProfile({...p,execution:{...p.execution,habits:[p.execution.habits[0],p.execution.habits[0]]}}));});
test('views veilig, navigatie, formulieren, gekoppelde doelen en dashboard',()=>{let p=habit(p0(),{},'2026-12-01','<script>');p=task(p,{title:'<img onerror=alert(1)>',notes:'</textarea>'});const h=p.execution.habits[0],a=p.execution.actions[0];const html=[renderHabits(p,{day:today},today),renderHabits(p,{day:today,screen:'edit',id:h.id},today),renderHabits(p,{day:today,screen:'check',id:h.id},today),renderHabits(p,{day:today,screen:'history',id:h.id},today),renderActions(p,{filter:{group:'all'}},today),renderActions(p,{screen:'edit',id:a.id},today),renderPlanner(p,{},'',today),renderGoalExecution(p,'d1g1')];for(const x of html){assert.ok(!x.includes('<script>'));assert.ok(!x.includes('<img onerror'));}assert.match(html[1],/id="habit-form"/);assert.match(html[2],/id="checkin-form"/);assert.match(html[5],/id="action-form"/);assert.match(html[7],/exec-new-habit-for-goal-d1g1/);});
test('versleutelde back-up met check-ins en acties',async()=>{let p=habit(p0(),{quantitative:true,target:2,unit:'km'});p=log(p,today,'done',2);p=task(p,{subtasks:subtasksFromText('Stap 1\nStap 2')});const salt=newSalt(),key=await derive('een lange unieke testwachtzin',salt);const e=await seal(p,key,salt);assert.deepEqual(await open(parseBackup(JSON.stringify(backupFile(e))),key),p);assert.ok(!e.ciphertext.includes('Routine'));});
test('archiveren en heropenen bewaart afgeronde actie en afrondingsdatum',()=>{let p=task(p0(),{status:'completed'}),a=p.execution.actions[0];p=editAction(p,a.id,{...a,status:'archived'},'2026-12-11T12:00:00Z');a=p.execution.actions[0];assert.equal(a.archivedFrom,'completed');assert.equal(a.completedAt,at);assert.deepEqual(validateProfile(p),p);p=editAction(p,a.id,{...a,status:a.archivedFrom},'2026-12-12T12:00:00Z');assert.equal(p.execution.actions[0].completedAt,at);assert.equal(p.execution.actions[0].archivedFrom,null);});

test('calendar quarters reset in January and April, including leap years',async()=>{
 const {periodBounds}=await import('../src/execution.js');
 assert.deepEqual(periodBounds('quarterly','2024-02-29'),{start:'2024-01-01',end:'2024-03-31'});
 assert.deepEqual(periodBounds('quarterly','2026-04-01'),{start:'2026-04-01',end:'2026-06-30'});
 let p=habit(p0(),{frequency:'quarterly',count:3,quantitative:true,target:20,unit:'min'},'2026-09-01');
 for(const [d,n] of [['2026-09-30',20],['2026-10-01',15],['2026-10-02',20]])p=log(p,d,'done',n);
 const h=validateProfile(p).execution.habits[0];
 assert.deepEqual(periodProgress(h,today,today),{from:'2026-10-01',to:'2026-12-31',done:1,target:3,status:'pending'});
 assert.equal(periodProgress(h,'2027-01-01',today).done,0);
 assert.equal(habitDay(h,'2026-10-01',today).status,'partial');
 assert.throws(()=>habit(p0(),{frequency:'quarterly',count:93}));
});

test('each period shows only its own habits, while the matrix includes all schedules',()=>{
 let p=p0();
 const cases=[['daily','day'],['weekly','week'],['monthly','month'],['quarterly','quarter']];
 for(const [frequency] of cases)p=habit(p,{frequency},'2026-12-01','Routine-'+frequency);
 for(const [freq,habitMode] of cases){
  const html=renderHabits(p,{habitMode},today);
  for(const [other] of cases)assert.equal(html.includes('Routine-'+other),freq===other);
 }
 for(const habitMode of ['matrix','all'])assert.equal((renderHabits(p,{habitMode},today).match(/data-habit-row/g)??[]).length,4);
 const dashboard=renderPlanner(p,{},'',today);
 assert.ok(dashboard.includes('Routine-daily')&&!dashboard.includes('Routine-quarterly'));
 assert.match(dashboard,/plan-range-quarter/);
});

test('bulk status changes preserve logs, skip unchanged rows and reject future schedules atomically',async()=>{
 const {planHabitState}=await import('../src/execution.js');
 const p=habit(habit(log(habit(p0()),today)),{},'2027-01-01');
 const [a,b,c]=p.execution.habits,ids=[a.id,b.id];
 assert.throws(()=>planHabitState(p,[...ids,c.id],'paused',today,at),/toekomstige/);
 assert.equal(a.schedules.length,1);
 const result=planHabitState(p,ids,'paused',today,at);
 assert.equal(result.tomorrow,1);
 const [first,second]=validateProfile(result.profile).execution.habits;
 assert.deepEqual(first.logs,a.logs);
 assert.equal(first.schedules.at(-1).from,'2026-12-11');
 assert.equal(second.schedules.at(-1).from,today);
 const restored=planHabitState(result.profile,[b.id],'active',today,at);
 assert.equal(restored.profile.execution.habits[1].schedules.at(-1).state,'active');
 assert.throws(()=>planHabitState(p,['missing'],'archived',today,at));
});

test('a schedule change mid-quarter leaves both periods accessible',()=>{
 let p=habit(p0(),{frequency:'quarterly',count:6},'2026-10-01');
 p=change(log(p,'2026-11-03'),{count:4},today);
 const html=renderHabits(p,{habitMode:'quarter'},today);
 assert.match(html,/1\/6/);
 assert.match(html,/0\/4/);
 assert.equal((html.match(/data-action="exec-day-/g)??[]).length,1);
});
