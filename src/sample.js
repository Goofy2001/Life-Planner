// Synthetic data only. Never loaded automatically or pushed to Firebase.
import {defaultProfile,validateProfile} from './model.js';
import {editMandalaItem,editGoal,goalDetails,editPrinciple} from './goals.js';
import {editHabit,editAction,logHabit,defaultSchedule,localDate,addDays} from './execution.js';
import {editAchievement,editMeasurement} from './achievements.js';
import {editReflection,blankEntry} from './reflections.js';
import {editCycle,activateCycle,reviewCycle,blankReview} from './cycles.js';
import {editChapter,editEvent,recordVision} from './journey.js';
export function sampleProfile(today=localDate()){
 const at=today+'T12:00:00.000Z',ago=n=>addDays(today,-n),later=n=>addDays(today,n);
 let p={...defaultProfile(),name:'Alex Voorbeeld',vision:'Een evenwichtig leven met aandacht voor gezondheid, relaties en groei.',bio:'Fictieve testgegevens voor Life Tracker. Geen echte persoonsgegevens.',birthDate:'1995-05-15',createdAt:ago(365)+'T12:00:00.000Z',updatedAt:at};
 const domains=[['Gezondheid','Regelmatig bewegen','Goed slapen'],['Financiën','Spaarbuffer','Bewust besteden'],['Wonen','Een fijne thuis','Opruimen'],['Relaties','Vriendschappen onderhouden','Samen tijd maken'],['Leren','Een taal leren','Lezen'],['Avontuur','Wandeltochten','Nieuwe plekken'],['Rust','Dagelijks reflecteren','Buiten zijn'],['Karakter','Consistentie','Dankbaarheid']];
 for(let i=0;i<domains.length;i++){const id='d'+(i+1);p=editMandalaItem(p,id,domains[i][0],'Voorbeelddomein',at);for(let j=1;j<=2;j++){const g=id+'g'+j;p=editMandalaItem(p,g,domains[i][j],'Een fictief doel',at);p=editGoal(p,g,{...goalDetails(p,g),title:domains[i][j],description:'Een fictief doel',status:j===1?'active':'future',priority:j===1?'high':'medium',targetDate:later(60)},at);}}
 for(const [goalId,statement] of [['d1g1','Consistentie boven perfectie.'],['d4g1','Maak tijd voor de mensen die belangrijk zijn.'],['d8g1','Begin klein en blijf doorgaan.']])p=editPrinciple(p,null,{goalId,statement,favorite:true,archived:false},at);
 for(const [title,goalId,schedule] of [['Wandelen','d1g1',{frequency:'daily',quantitative:true,target:30,unit:'min'}],['Lezen','d5g2',{frequency:'weekly',count:3}],['Reflecteren','d7g1',{frequency:'daily'}]]){p=editHabit(p,null,{title,notes:'Voorbeeldgewoonte',goalIds:[goalId],from:ago(28),schedule:{...defaultSchedule(),...schedule}},at,today);const h=p.execution.habits.at(-1);for(let d=0;d<14;d++)if(d%3!==1)p=logHabit(p,h.id,ago(d),{state:'done',amount:schedule.quantitative?30:1,note:''},at,today);}
 for(const [title,goalId,plannedDate,deadline,status] of [['Weekplanning maken','d8g1',today,later(1),'planned'],['Boek uitkiezen','d5g2',today,later(3),'planned'],['Spaarrekening bekijken','d2g1',ago(3),ago(1),'planned'],['Vriend bellen','d4g1','','','inbox'],['Wandeling voorbereiden','d6g1',ago(5),ago(3),'completed']])p=editAction(p,null,{...(title==='Weekplanning maken'?{slot:{start:1020,minutes:20,star:true,actual:null}}:{}),title,notes:'Fictieve actie',goalIds:[goalId],status,priority:'medium',plannedDate,deadline,subtasks:[]},at);
 const common={notes:'Voorbeeld',priority:'medium',targetDate:later(60),status:'active',goalIds:['d1g1'],actionIds:[],completedDate:''};
 p=editAchievement(p,'milestones',null,{...common,title:'10 km wandelen',kind:'numeric',direction:'higher',baseline:3,target:10,unit:'km'},at,today);const mid=p.achievements.milestones.at(-1).id;for(const [d,value] of [[21,4],[14,6],[7,8]])p=editMeasurement(p,mid,null,{date:ago(d),value,note:'Fictieve meting'},at,today);
 p=editAchievement(p,'milestones',null,{...common,title:'Eerste georganiseerde wandeling',kind:'binary',status:'reached',completedDate:ago(10)},at,today);
 p=editAchievement(p,'bucket',null,{...common,title:'Een meerdaagse trektocht',category:'Avontuur',location:'Alpen',memory:'',goalIds:['d6g1']},at,today);
 p=editAchievement(p,'bucket',null,{...common,title:'Een nacht onder de sterren',category:'Avontuur',location:'Natuur',memory:'Een fictieve herinnering.',status:'completed',completedDate:ago(15),goalIds:['d6g1']},at,today);
 for(const [type,days,title] of [['daily',1,'Een rustige dag'],['weekly',7,'Week terugblik'],['journal',2,'Fictief dagboekfragment'],['gratitude',3,'Kleine momenten']])p=editReflection(p,null,{...blankEntry(type,ago(days)),title,status:'completed',body:'Voorbeeldtekst, uitsluitend voor lokale demonstratie.',mood:4,energy:3,gratitude:['Een wandeling','','']},at,today);
 p=editCycle(p,null,{title:'Een sterke basis',start:ago(20),intention:'Kleine stappen, dagelijks.',goalIds:['d1g1','d8g1'],habitIds:p.execution.habits.map(h=>h.id),actionIds:p.execution.actions.slice(0,2).map(x=>x.id),milestoneIds:[mid]},at);const cid=p.cycles.items.at(-1).id;p=activateCycle(p,cid,today,at);p=reviewCycle(p,cid,1,{...blankReview(),rating:7},today,at);
 p=editChapter(p,null,{title:'Een nieuw hoofdstuk',start:ago(90),end:'',description:'Een fictieve periode.'},at,today);
 p=editEvent(p,null,{title:'Een eerste wandelweekend',date:ago(40),category:'adventure',description:'Een verzonnen herinnering.',location:'Ardennen',goalIds:['d6g1'],chapterId:p.journey.chapters[0].id},at,today);
 p=recordVision(p,{...p,vision:p.vision+' Geniet van de reis.',updatedAt:at},at);
 return validateProfile(p);
}
