import {shiftRecord} from './skills-passport.js?v=1';
import {passportSavePanel} from './passport-save-panel.js?v=1';
import {SHIFTS,ROUTES,startShift,pending,selectTicket,routeTicket,assistTicket,shiftTickets,shiftTotal} from './shift-engine.js?v=2';
import {loadPreferences,applyPreferences} from './preferences.js';
try{applyPreferences(loadPreferences())}catch{}
const root=document.getElementById('shift-content');let state=null;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,fn){const b=el('button',text,'incident-button');b.type='button';b.addEventListener('click',fn);return b}
function heading(text){const h=el('h2',text);h.tabIndex=-1;return h}
function metrics(){return state.resolved.length+' of '+shiftTotal(state)+' tickets routed · '+state.priorityErrors+' priority mistakes · '+state.routeErrors+' routing mistakes'+(state.mode==='advanced'?' · '+state.assistErrors+' coordination mistakes':'')}
function render(focus=false){
 root.replaceChildren();
 if(!state){const h=heading('Choose a shift');root.append(h,el('p','Three untimed fictional shifts. Classic mode has four tickets; advanced mode adds two arriving requests and coordinated escalation.'));const grid=el('div',undefined,'incident-grid');for(const shift of SHIFTS){const card=el('article',undefined,'incident-card');card.append(el('h3',shift.title),el('p',shift.description),button('Start '+shift.title,()=>{state=startShift(shift.id);render(true)}),button('Advanced: '+shift.title,()=>{state=startShift(shift.id,'advanced');render(true)}));grid.append(card)}root.append(grid);if(focus)h.focus();return}
 const shift=SHIFTS.find(x=>x.id===state.id);const h=heading(state.done?'Shift complete':shift.title);root.append(h,el('p',metrics()));
 const status=el('p',state.feedback,'incident-feedback');status.setAttribute('role','status');status.setAttribute('aria-label','Shift feedback');root.append(status);
 if(state.done){const list=el('ol');for(const item of state.resolved){const ticket=shiftTickets(state).find(t=>t.id===item.id);list.append(el('li',ticket.title+' — '+ROUTES.find(r=>r.id===item.route).label+(item.assist?' + '+ROUTES.find(r=>r.id===item.assist).label:'')+'. '+item.rationale))}root.append(el('h3','Shift handoff'),list,button('Retry shift',()=>{state=startShift(shift.id,state.mode);render(true)}),button('Choose another shift',()=>{state=null;render(true)}));root.append(passportSavePanel(shiftRecord(state)));if(focus)h.focus();return}
 const active=pending(state).find(t=>t.id===state.active);
 if(active){const card=el('section',undefined,'incident-card');const target=heading((state.lead?'Support: ':'Route: ')+active.title);card.append(target,el('p',active.report));if(state.lead)card.append(el('p','Lead: '+ROUTES.find(r=>r.id===state.lead).label+'. '+active.coordination));const choices=el('div',undefined,'incident-choices');for(const route of ROUTES)choices.append(button(route.label,()=>{const old=state;state=state.lead?assistTicket(state,route.id):routeTicket(state,route.id);if(state.active===old.active&&state.lead===old.lead){status.textContent=state.feedback;root.querySelector('[data-shift-metrics]').textContent=metrics()}else render(true)}));card.append(choices);root.append(card);if(focus)target.focus()}
 else{const grid=el('div',undefined,'incident-grid');for(const ticket of pending(state)){const card=el('article',undefined,'incident-card');card.append(el('h3',ticket.title),el('p',ticket.report),el('small','Scope: '+ticket.impact+' · Urgency: '+ticket.urgency),button('Select '+ticket.title,()=>{state=selectTicket(state,ticket.id);if(state.active)render(true);else{status.textContent=state.feedback;root.querySelector('[data-shift-metrics]').textContent=metrics()}}));grid.append(card)}root.append(grid);if(focus)h.focus()}
 root.children[1].setAttribute('data-shift-metrics','');root.append(button('Leave shift (discard session)',()=>{state=null;render(true)}))
}
render();
