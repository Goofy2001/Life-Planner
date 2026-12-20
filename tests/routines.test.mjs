import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultProfile,validateProfile} from '../src/model.js';
import {derive,newSalt,seal,open} from '../src/crypto.js';
import {defaultSchedule,editHabit,logHabit,periodProgress,habitDay,scheduleAt,habitRelevant,localDate,addDays,nowPart} from '../src/execution.js';
import {moveHabit,queue,completeRoutine,updateMany,stats,pace,ordered,lastTouch,goalSummary,analytics} from '../src/routines.js';
import {editMandalaItem} from '../src/goals.js';
import {blankEntry,editReflection} from '../src/reflections.js';
const day='2026-12-10',at=day+'T12:00:00Z';
const make=(p,s={},o={})=>editHabit(p,null,{title:'Routine '+p.execution.habits.length,notes:'',options:o,goalIds:[],schedule:{...defaultSchedule(),...s},from:'2026-12-07'},at,day);
const log=(p,amount,index=0,d=day)=>logHabit(p,p.execution.habits[0].id,d,amount===null?null:{amount,note:'Sessie '+index,state:'done'},at,day,index);
const weekly={frequency:'weekly',quantitative:true,unit:'km',target:150,metric:'total'};
const progress=p=>periodProgress(p.execution.habits[0],day,day);
test('day, session and cumulative targets differ on the same day',()=>{
 for(const [metric,done] of [['days',1],['sessions',2],['total',75]]){
  const p=make(defaultProfile(),{...weekly,metric,target:30,count:3});
  const result=log(log(log(p,35),30,1),10,2);
  assert.equal(progress(result).done,done);
  assert.equal(progress(result).target,metric==='total'?30:3);
  assert.equal(progress(log(result,null,1)).done,metric==='total'?45:1);
  assert.equal(progress(log(result,5,0)).done,metric==='total'?45:1);
  assert.equal(result.execution.habits[0].logs[day].sessions[2].note,'Sessie 2');
 }
});
test('partial sessions never combine to reach a per-session minimum',()=>{
 const p=log(log(make(defaultProfile(),{...weekly,metric:'sessions',target:30}),20),20,1);
 assert.equal(progress(p).done,0);
 assert.equal(habitDay(p.execution.habits[0],day,day).status,'partial');
 assert.throws(()=>log(p,1,7));
});
test('schema 8 migrates and an encrypted round trip preserves sessions and options',async()=>{
 const old={...defaultProfile(),schema:8};
 const p=validateProfile(old);
 assert.equal(p.schema,10);
 let next=log(log(make(p,weekly,{routine:'Sport',level:'essential',minutes:15,part:'day',favorite:true}),40),60,1);
 next.execution.available=120;
 const salt=newSalt(),key=await derive('test wachtzin voor routines',salt);
 const restored=await open(await seal(next,key,salt),key);
 assert.deepEqual(restored,next);
 assert.equal(progress(restored).done,100);
 assert.throws(()=>make(p,{...weekly,frequency:'daily'}));
 assert.throws(()=>make(p,{}, {minutes:-1}));
});
test('bulk pause resumes automatically and a pending schedule cannot be overwritten',()=>{
 const p=log(make(defaultProfile()),1),id=p.execution.habits[0].id;
 const q=updateMany(p,[id],{resume:'2026-12-15'},day),h=q.execution.habits[0];
 assert.equal(scheduleAt(h,day).state,'active');
 assert.equal(scheduleAt(h,'2026-12-12').state,'paused');
 assert.equal(scheduleAt(h,'2026-12-15').state,'active');
 assert.deepEqual(h.logs,p.execution.habits[0].logs);
 assert.throws(()=>updateMany(q,[id],{frequency:'daily'},day));
 assert.throws(()=>updateMany(p,[id],{resume:'2026-12-11'},day));
});
test('reordering and assignment preserve IDs and original data',()=>{
 const p=make(make(defaultProfile())),[a,b]=p.execution.habits;
 const q=moveHabit(p,b.id,a.id);
 const r=updateMany(q,[a.id,b.id],{options:{routine:'Sport'},frequency:'monthly',count:8},day);
 assert.equal(r.execution.habits[0].id,b.id);
 assert.equal(scheduleAt(r.execution.habits[0],day).count,8);
 assert.ok(r.execution.habits.every(h=>h.options.routine==='Sport'));
 assert.equal(a.options.routine,'');
});
test('rest days and remaining opportunities control warnings',()=>{
 const h=make(defaultProfile(),{frequency:'weekly',count:3,rest:[6,7]}).execution.habits[0];
 assert.equal(pace(h,day,day),'Niet haalbaar volgens planning');
 assert.equal(habitRelevant(h,'2026-12-12'),false);
 assert.equal(pace(h,day,'2026-12-09'),'Aandacht nodig');
 assert.equal(pace(h,day,'2026-12-07'),'Op schema');
});
test('focus filters priority and bulk completion skips existing notes and quantities',()=>{
 const today=localDate();
 const p=make(make(make(defaultProfile(),{}, {routine:'Test',level:'essential'}),{quantitative:true},{routine:'Test'}),{}, {routine:'Test',favorite:true});
 const [a,b,c]=p.execution.habits;
 for(const h of p.execution.habits)h.schedules[0].from=today;
 const logged=logHabit(p,c.id,today,{amount:1,note:'Bewaren',state:'done'});
 assert.deepEqual(queue(logged,{light:true},'Test').ids,[a.id]);
 const r=completeRoutine(logged,[a.id,b.id,c.id],today);
 assert.equal(r.execution.habits[0].logs[today].state,'done');
 assert.equal(r.execution.habits[1].logs[today],undefined);
 assert.equal(r.execution.habits[2].logs[today].note,'Bewaren');
 assert.equal(ordered(p.execution.habits)[0],c);
 assert.deepEqual([nowPart(8),nowPart(13),nowPart(20)],['morning','day','evening']);
});
test('streaks ignore rest days and consistency uses completed quota periods',()=>{
 let p=make(defaultProfile(),{frequency:'weekdays',days:[1,3]});
 for(const d of ['2026-12-07','2026-12-09'])p=log(p,1,0,d);
 const x=stats(p.execution.habits[0],day);
 assert.equal(x.windows[2].score,100);
 assert.equal(x.streak,2);
 const w=make(defaultProfile(),{frequency:'weekly'}).execution.habits[0];
 assert.equal(stats(w,day).windows[0].score,null);
 assert.equal(stats(w,addDays(day,3)).windows[0].score,0);
 assert.match(analytics(p,{},day),/90 dagen/);
});
test('direct reflection links appear in the Mandala and survive validation',()=>{
 const p=editMandalaItem(defaultProfile(),'d1g1','Sport','',at);
 const q=validateProfile(editReflection(p,null,{...blankEntry('daily',day),status:'completed',wins:'Goed',goalIds:['d1g1']},at,day));
 assert.equal(lastTouch(q,'d1g1'),day);
 assert.match(goalSummary(q,'d1g1'),/reflect-open-/);
});
