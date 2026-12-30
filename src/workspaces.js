// Each workspace renders its own screens from the shared, unlocked profile.
// Editors keep their original commands and never create a second copy of an item.
import {calendar} from './calendar.js';
import {renderPlanner,renderToday} from './planner.js';
import {localDate} from './execution.js';
import {focusView} from './routines.js';
import {renderActions,renderHabits,renderGoalExecution} from './execution-view.js';
import {renderGoals,renderPrinciples} from './goals-view.js';
import {renderAchievements,renderAchievementLinks} from './achievements-view.js';
import {renderMandala} from './mandala-view.js';
import {renderCycles} from './cycles-view.js';
import {renderReflections} from './reflections-view.js';
import {renderJourney} from './journey-view.js';

function planner(view,p,{execution,draft,icon}){
 if(view==='calendar')return calendar(p,execution);
 if(view==='day')return renderPlanner(p,execution,draft,localDate(),icon);
 const linked=execution.screen==='edit'&&p.execution.actions.some(a=>a.id===execution.id);
 return renderActions(p,execution)+(linked?renderAchievementLinks(p,'actionIds',execution.id):'');
}

function goals(view,p,ui){
 const {goalSelection,goalFilter,mandalaSelection,mandalaLayout}=ui;
 const hasTitle=id=>id&&p.mandala.domains.some(d=>d.goals.some(g=>g.id===id&&g.title));
 switch(view){
  case 'cycles':return renderCycles(p,ui.cycle);
  case 'principles':return renderPrinciples(p,ui.principleSelection,ui.principleFilter,ui.returnGoal);
  case 'milestones':
  case 'bucket':return renderAchievements(p,view,ui.achievement);
  case 'mandala':return renderMandala(p,mandalaSelection,mandalaLayout)+(hasTitle(mandalaSelection)
   ?renderGoalExecution(p,mandalaSelection)+renderAchievementLinks(p,'goalIds',mandalaSelection):'');
  case 'goals':return renderGoals(p,goalSelection,goalFilter)+(hasTitle(goalSelection)
   ?renderAchievementLinks(p,'goalIds',goalSelection):'');
 }
}

export function renderWorkspace(view,p,ui){
 const {execution,draft,icon}=ui;
 switch(view){
  case 'home':
   if(execution.focus)return focusView(p,execution.focus);
   if(execution.fullDay||execution.plannerDay)return planner('day',p,ui);
   return renderToday(p,execution,draft,new Date(),icon);
  case 'calendar':
  case 'actions':return planner(view,p,ui);
  case 'habits':return renderHabits(p,execution);
  case 'journal':
  case 'reflections':return renderReflections(p,view,ui.reflection);
  case 'journey':return renderJourney(p,ui.journey);
  case 'goals':
  case 'cycles':
  case 'mandala':
  case 'principles':
  case 'milestones':
  case 'bucket':return goals(view,p,ui);
  default:return '';
 }
}
