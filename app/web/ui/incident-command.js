import { INCIDENT_CASES, start, choose, advance, evidenceFor, reviewEvidence } from './incident-engine.js?v=2';
import { loadPreferences, applyPreferences } from './preferences.js';
try { applyPreferences(loadPreferences()); } catch { document.body.dataset.uiTheme='signal'; }
const root=document.getElementById('incident-content');
let state=null;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(label,fn){const n=el('button',label,'incident-button');n.type='button';n.addEventListener('click',fn);return n}
function heading(label){const n=el('h2',label);n.tabIndex=-1;return n}
function render(focus=false){
 root.replaceChildren();
 if(!state){
  const h=heading('Choose an incident');root.append(h,el('p','Six fictional scenarios. Work through the evidence, choose a safe action, and verify the outcome. No timer or account.'));
  const grid=el('div',undefined,'incident-grid');for(const c of INCIDENT_CASES){const card=el('article',undefined,'incident-card');card.append(el('small',c.area),el('h3',c.title),el('p',c.impact),button('Start '+c.title,()=>{state=start(c.id);render(true)}));grid.append(card)}root.append(grid);if(focus)h.focus();return;
 }
 const c=INCIDENT_CASES.find(x=>x.id===state.id);const h=heading(c.title);root.append(h,el('p',c.area+' · '+c.impact));
 if(state.done){
  const result=el('section',undefined,'incident-card');result.append(el('h3','Debrief: incident resolved'),el('p',state.firstTry+' of '+c.steps.length+' decisions correct on the first attempt. All stages ultimately resolved.'));
  result.append(el('p',state.reviewed.length+' of '+(c.steps.length*2)+' evidence cards reviewed. Optional review does not change decision accuracy.')); const list=el('ol');for(const item of state.history){list.append(el('li',item.phase+': '+item.decision+' ('+item.attempts+' attempt'+(item.attempts===1?'':'s')+')'))}result.append(list,button('Retry this incident',()=>{state=start(c.id);render(true)}),button('Choose another incident',()=>{state=null;render(true)}));root.append(result);if(focus)h.focus();return;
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
 card.append(choices,feedback,next);root.append(card,button('Leave incident (discard session)',()=>{state=null;render(true)}));if(focus)stage.focus();
}
render();
