import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultProfile,validateProfile} from '../src/model.js';
import {derive,newSalt,seal,open} from '../src/crypto.js';
import {sampleProfile} from '../src/sample.js';
import {captureAction,renderPlanner,planAction} from '../src/planner.js';
import {editAction,editHabit,defaultSchedule} from '../src/execution.js';
import {queue} from '../src/routines.js';
import {renderCycles} from '../src/cycles-view.js';
import {timeline,calendar,suggestStart,loadDay,finish,period,place,swap,clock} from '../src/calendar.js';

const day='2026-12-20',tomorrow='2026-12-21';
const tasks=p=>p.execution.actions;
const at=(p,i)=>tasks(p)[i];
const slot=(start,minutes=30,star=false)=>({start,minutes,star,actual:null});
const book=(p,i,s,d=day,cascade=false)=>place(p,at(p,i).id,d,s,day,cascade);
const fixture=()=>['Lezen','Wandelen','Bellen'].reduce((p,t)=>captureAction(p,t,'','',day),defaultProfile());

test('existing schema 9 data, links, history and unscheduled actions survive migration and encrypted storage',async()=>{
 const old=sampleProfile(day);
 old.schema=9;
 for(const a of tasks(old))delete a.slot;
 const p=validateProfile(old);
 assert.deepEqual(p,{...old,schema:10});
 const q=book(p,0,slot(810,45,true));
 assert.deepEqual(at(q,0).goalIds,at(old,0).goalIds);
 assert.equal(at(q,0).deadline,at(old,0).deadline);
 const salt=newSalt(),key=await derive('test voor de kalender',salt);
 assert.deepEqual(validateProfile(await open(await seal(q,key,salt),key)),q);
});

test('one daily priority, details retained through edits, return to inbox clears schedule',()=>{
 let p=book(fixture(),0,slot(570,60,true));
 p=book(p,1,slot(null,15,true));
 assert.equal(at(p,0).slot.star,false);
 const {slot:ignored,...a}=at(p,1);
 p=editAction(p,a.id,{...a,title:'Kort wandelen',deadline:day});
 assert.deepEqual(at(p,1).slot,slot(null,15,true));
 p=planAction(p,a.id,tomorrow,day);
 assert.deepEqual(at(p,1).slot,slot(null,15,false));
 p=book(p,1,null,'');
 assert.equal(at(p,1).slot,undefined);
 assert.equal(at(p,1).deadline,day);
 assert.equal(at(p,1).status,'inbox');
});

test('collisions can be flagged or shifted, preserving original data on failure',()=>{
 const p=book(book(fixture(),0,slot(600,60)),1,slot(660,25));
 assert.ok(loadDay(book(p,2,slot(590)),day).overlap);
 const q=book(p,2,slot(590),day,true);
 assert.deepEqual(tasks(q).map(a=>a.slot.start),[620,680,590]);
 assert.equal(loadDay(q,day).overlap,false);
 assert.throws(()=>book(p,2,slot(590,840),day,true),/middernacht/);
 assert.equal(at(p,0).slot.start,600);
 assert.equal(at(p,2).slot,undefined);
 assert.throws(()=>book(p,2,slot(620),'2026-12-19'));
 for(const s of [slot(1439,2),slot(-1),slot(1.5),slot(null,0),slot(0,20,'yes')])assert.throws(()=>book(p,2,s));
 assert.equal(clock(0),'00:00');
 assert.equal(clock(1440),'24:00');
});

test('swap retains lengths and assigns priorities by day',()=>{
 const p=book(book(fixture(),0,slot(600,60,true)),1,slot(720,20),tomorrow);
 const q=swap(p,at(p,0).id,at(p,1).id,day);
 assert.deepEqual(at(q,0).slot,slot(720,60));
 assert.equal(at(q,0).plannedDate,tomorrow);
 assert.deepEqual(at(q,1).slot,slot(600,20,true));
 assert.equal(at(q,1).plannedDate,day);
});

test('completion estimates duration only on the planned day, reopening resets it',()=>{
 const p=book(fixture(),0,slot(600,60,true));
 const id=at(p,0).id;
 const q=finish(p,id,new Date(day+'T11:15:00'));
 assert.equal(at(q,0).slot.actual,75);
 assert.equal(at(finish(p,id,new Date(day+'T09:30:00')),0).slot.actual,null);
 assert.equal(at(finish(p,id,new Date(tomorrow+'T11:15:00')),0).slot.actual,null);
 assert.throws(()=>book(q,1,slot(600),day,true),/afgeronde/);
 assert.equal(at(editAction(q,id,{...at(q,0),status:'planned'}),0).slot.actual,null);
});

test('capacity includes timed and untimed tasks and active daily habits only',()=>{
 let p=book(book(fixture(),0,slot(60,40)),1,slot(null,25));
 for(const frequency of ['daily','optional'])p=editHabit(p,null,{
  title:frequency,notes:'',options:{minutes:15},goalIds:[],from:day,schedule:{...defaultSchedule(),frequency}
 },day+'T00:00:00Z',day);
 p.execution.available=70;
 const load=loadDay(p,day);
 assert.equal(load.over,10);
 assert.equal(load.total,80);
 assert.equal(load.habits.length,1);
 assert.equal(load.timed.length,1);
 const html=renderPlanner(p,{},'',day);
 assert.match(html,/10 min boven budget/);
 assert.equal(html.split('data-action="exec-complete-'+at(p,0).id+'"').length,2);
});

test('calendar periods use Monday weeks and calendar boundaries, including leap day',()=>{
 assert.equal(period('2027-01-01','week').start,'2026-12-28');
 assert.equal(period('2028-01-31','month',1).end,'2028-02-29');
 assert.equal(period(day,'quarter',1).end,'2027-03-31');
 assert.equal(period(day,'year',-1).start,'2025-01-01');
});

test('agenda escapes titles, groups deadlines and keeps inbox items visible',()=>{
 const p=captureAction(sampleProfile(day),'<svg onload="error">',day,'',day);
 for(const span of ['week','month','quarter','year']){
  const html=calendar(p,{span},day);
  assert.doesNotMatch(html,/<svg|undefined|NaN/);
  assert.match(html,/Deadline/);
  if(span==='week')assert.match(html,/Vriend bellen/);
  if(['week','month'].includes(span))assert.match(html,/&lt;svg/);
 }
});

test('suggested start finds the next gap and leaves full days unscheduled',()=>{
 const p=book(book(fixture(),0,slot(600,60)),1,slot(670,45));
 assert.equal(suggestStart(p,day,new Date(day+'T09:34:00')),715);
 assert.equal(suggestStart(p,tomorrow,new Date(day+'T23:59:00')),540);
 assert.equal(suggestStart(p,day,new Date(day+'T23:34:00')),null);
});

test('day suggestions exclude elapsed minutes, preserve future gaps and never wrap after midnight',()=>{
 const first=book(fixture(),0,slot(1020,20));
 const both=book(first,1,slot(1125));
 const view=(p,when,d=day)=>timeline(p,d,day,new Date(day+'T'+when));
 assert.doesNotMatch(view(both,'18:43:00'),/cal-gap/);
 assert.match(view(first,'18:43:00'),/data-minute="1125"/);
 assert.match(view(both,'18:04:00'),/data-minute="1095".*30 min vrij/);
 assert.match(view(both,'17:01:00'),/class="live-label">Nu/);
 assert.doesNotMatch(view(first,'23:57:00'),/data-minute=/);
 assert.match(view(first,'23:57:00',tomorrow),/data-minute="540"/);
});

test('one visible priority per day, with explicit single-task focus and star-first queue',()=>{
 let p=book(fixture(),0,slot(600,30,true));
 p=editAction(p,at(p,1).id,{...at(p,1),deadline:'2026-12-19'});
 const priority=at(p,0).id;
 assert.deepEqual(queue(p,{},'',day).ids.slice(0,2),[priority,at(p,1).id]);
 assert.equal(queue(p,{},'',tomorrow).ids[0],at(p,1).id);
 for(const start of [600,null]){
  p=book(p,0,slot(start,30,true));
  const html=renderPlanner(p,{},'',day);
  assert.equal(html.split('rt-priority-'+priority).length,2);
  assert.equal((html.match(/★ Dagprioriteit/g)??[]).length,1);
 }
 const done=finish(p,priority,new Date(day+'T13:00:00'));
 assert.doesNotMatch(renderPlanner(done,{},'',day),/rt-priority-/);
 assert.equal(queue(done,{},'',day).ids[0],at(p,1).id);
});

test('empty day gives one start prompt and the current cycle gets a direct review route',()=>{
 const fresh=renderPlanner(defaultProfile(),{},'',day);
 assert.match(fresh,/Plan je eerste actie/);
 assert.doesNotMatch(fresh,/day-jumps/);
 const p=sampleProfile(day),html=renderCycles(p,{},day);
 assert.ok(html.includes('Ga verder')&&html.indexOf('Ga verder')<html.indexOf('Nieuwe cyclus'));
 assert.match(html,/cycle-week-3-/);
 assert.doesNotMatch(renderCycles(p,{archived:true},day),/active-cycle/);
 assert.doesNotMatch(renderPlanner(p,{},'',day),/first-day/);
});
