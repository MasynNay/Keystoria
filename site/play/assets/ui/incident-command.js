import {incidentRecord} from './skills-passport.js?v=1';
import {passportSavePanel} from './passport-save-panel.js?v=1';
import { INCIDENT_CASES, start, choose, advance, evidenceFor, reviewEvidence, startTimeline, timelineEvents, placeTimeline, incidentDebrief } from './incident-engine.js?v=3';
import { loadPreferences, applyPreferences } from './preferences.js';
try { applyPreferences(loadPreferences()); } catch { document.body.dataset.uiTheme='signal'; }
const root=document.getElementById('incident-content');
let state=null,timeline=null;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(label,fn){const n=el('button',label,'incident-button');n.type='button';n.addEventListener('click',fn);return n}
function heading(label){const n=el('h2',label);n.tabIndex=-1;return n}
function downloadDebrief(){const report=incidentDebrief(state,timeline);if(!report)return;const url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));const a=el('a');a.href=url;a.download='keystoria-incident-'+state.id+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function timelinePanel(){
 const panel=el('section',undefined,'incident-card incident-timeline');panel.setAttribute('aria-label','Incident timeline');
 if(!timeline){panel.append(el('h3','Optional timeline reconstruction'),el('p','Put four fictional events in chronological order. This does not affect decision accuracy.'),button('Start timeline',()=>{timeline=startTimeline(state.id);renderTimeline(panel,true)}));return panel}
 renderTimeline(panel,false);return panel;
}
function renderTimeline(panel,focus){
 panel.replaceChildren();const h=el('h3','Optional timeline reconstruction');h.tabIndex=-1;panel.append(h,el('p','Put four fictional events in chronological order. This does not affect decision accuracy.'));
 const events=timelineEvents(timeline),status=el('p',timeline.feedback||'Choose the first event.');status.setAttribute('role','status');status.setAttribute('aria-label','Timeline feedback');
 const progress=el('p',timeline.placed.length+' of '+events.length+' events placed · '+timeline.mistakes+' incorrect placements');progress.setAttribute('aria-label','Timeline progress');
 const list=el('ol');list.setAttribute('aria-label','Reconstructed sequence');for(const index of timeline.placed)list.append(el('li',events[index]));
 panel.append(progress,list,status);
 if(!timeline.done){const choices=el('div',undefined,'incident-choices');for(const index of timeline.order.filter(i=>!timeline.placed.includes(i))){const b=button(events[index],()=>{const previous=timeline;timeline=placeTimeline(timeline,index);if(timeline.placed.length!==previous.placed.length){renderTimeline(panel,true)}else{status.textContent=timeline.feedback;progress.textContent=timeline.placed.length+' of '+events.length+' events placed · '+timeline.mistakes+' incorrect placements'}});choices.append(b)}panel.append(choices)}
 panel.append(button('Reset timeline',()=>{timeline=startTimeline(state.id);renderTimeline(panel,true)}));if(focus)h.focus()
}
function render(focus=false){
 root.replaceChildren();
 if(!state){
  const h=heading('Choose an incident');root.append(h,el('p','Six fictional scenarios. Work through the evidence, choose a safe action, and verify the outcome. No timer or account.'));
  const grid=el('div',undefined,'incident-grid');for(const c of INCIDENT_CASES){const card=el('article',undefined,'incident-card');card.append(el('small',c.area),el('h3',c.title),el('p',c.impact),button('Start '+c.title,()=>{state=start(c.id);timeline=null;render(true)}));grid.append(card)}root.append(grid);if(focus)h.focus();return;
 }
 const c=INCIDENT_CASES.find(x=>x.id===state.id);const h=heading(c.title);root.append(h,el('p',c.area+' · '+c.impact));
 if(state.done){
  const result=el('section',undefined,'incident-card');result.append(el('h3','Debrief: incident resolved'),el('p',state.firstTry+' of '+c.steps.length+' decisions correct on the first attempt. All stages ultimately resolved.'));
  result.append(el('p',state.reviewed.length+' of '+(c.steps.length*2)+' evidence cards reviewed. Optional review does not change decision accuracy.')); const list=el('ol');for(const item of state.history){list.append(el('li',item.phase+': '+item.decision+' ('+item.attempts+' attempt'+(item.attempts===1?'':'s')+')'))}result.append(list,button('Retry this incident',()=>{state=start(c.id);timeline=null;render(true)}),button('Choose another incident',()=>{state=null;timeline=null;render(true)}));result.append(button('Download training debrief (.txt)',downloadDebrief));root.append(result,timelinePanel(),passportSavePanel(incidentRecord(state)));if(focus)h.focus();return;
 }
 const step=c.steps[state.step];const stage=heading('Stage '+(state.step+1)+' of '+c.steps.length+' · '+step[0]);
 const card=el('section',undefined,'incident-card');card.append(stage,el('p',step[1]),el('h3',step[2]));
 const evidence=el('section',undefined,'incident-evidence');evidence.setAttribute('aria-label','Evidence board');
 const count=el('p','Optional evidence: '+state.reviewed.filter(key=>key.startsWith(state.step+':')).length+' of 2 reviewed.');count.setAttribute('role','status');count.setAttribute('aria-label','Evidence review progress');
 evidence.append(el('h3','Evidence board'),count);
 for(const [i,artifact] of evidenceFor(state).entries()){
  const stageIndex=state.step,caseId=state.id;const detail=el('details',undefined,'incident-artifact');const summary=el('summary',artifact.title);detail.append(summary,el('p',artifact.detail));detail.open=state.reviewed.includes(state.step+':'+i);
  detail.addEventListener('toggle',()=>{if(detail.open&&detail.isConnected&&state?.id===caseId&&state.step===stageIndex){state=reviewEvidence(state,i);count.textContent='Optional evidence: '+state.reviewed.filter(key=>key.startsWith(state.step+':')).length+' of 2 reviewed.'}});
  evidence.append(detail)
 }
 card.append(evidence);
 const choices=el('div',undefined,'incident-choices');
 const feedback=el('p',state.feedback?.text||'','incident-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-label','Decision feedback');
 const next=button(state.step===c.steps.length-1?'View debrief':'Continue',()=>{state=advance(state);render(true)});next.hidden=!state.feedback?.correct;
 for(const [i,option] of step[3].entries()){
  const b=button(option[0],()=>{state=choose(state,i);feedback.textContent=(state.feedback.correct?'Correct. ':'Try again. ')+state.feedback.text;if(state.feedback.correct){next.hidden=false;next.focus();for(const choice of choices.children)choice.disabled=true}});
  b.disabled=!!state.feedback?.correct;choices.append(b)
 }
 card.append(choices,feedback,next);root.append(card,button('Leave incident (discard session)',()=>{state=null;timeline=null;render(true)}));if(focus)stage.focus();
}
render();
