import {SHIFTS,ROUTES,startShift,pending,selectTicket,routeTicket} from './shift-engine.js?v=1';
import {loadPreferences,applyPreferences} from './preferences.js';
try{applyPreferences(loadPreferences())}catch{}
const root=document.getElementById('shift-content');let state=null;
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function button(text,fn){const b=el('button',text,'incident-button');b.type='button';b.addEventListener('click',fn);return b}
function heading(text){const h=el('h2',text);h.tabIndex=-1;return h}
function render(focus=false){
 root.replaceChildren();
 if(!state){const h=heading('Choose a shift');root.append(h,el('p','Three untimed fictional shifts. Select the highest-priority waiting ticket, then route it to the appropriate team.'));const grid=el('div',undefined,'incident-grid');for(const shift of SHIFTS){const card=el('article',undefined,'incident-card');card.append(el('h3',shift.title),el('p',shift.description),button('Start '+shift.title,()=>{state=startShift(shift.id);render(true)}));grid.append(card)}root.append(grid);if(focus)h.focus();return}
 const shift=SHIFTS.find(x=>x.id===state.id);const h=heading(state.done?'Shift complete':shift.title);root.append(h,el('p',state.resolved.length+' of 4 tickets routed · '+state.priorityErrors+' priority mistakes · '+state.routeErrors+' routing mistakes'));
 const status=el('p',state.feedback,'incident-feedback');status.setAttribute('role','status');status.setAttribute('aria-label','Shift feedback');root.append(status);
 if(state.done){const list=el('ol');for(const item of state.resolved){const ticket=shift.tickets.find(t=>t.id===item.id);list.append(el('li',ticket.title+' — '+ROUTES.find(r=>r.id===item.route).label+'. '+item.rationale))}root.append(el('h3','Shift handoff'),list,button('Retry shift',()=>{state=startShift(shift.id);render(true)}),button('Choose another shift',()=>{state=null;render(true)}));if(focus)h.focus();return}
 const active=pending(state).find(t=>t.id===state.active);
 if(active){const card=el('section',undefined,'incident-card');const target=heading('Route: '+active.title);card.append(target,el('p',active.report));const choices=el('div',undefined,'incident-choices');for(const route of ROUTES)choices.append(button(route.label,()=>{const old=state;state=routeTicket(state,route.id);if(state.active===old.active){status.textContent=state.feedback;root.querySelector('[data-shift-metrics]').textContent=state.resolved.length+' of 4 tickets routed · '+state.priorityErrors+' priority mistakes · '+state.routeErrors+' routing mistakes'}else render(true)}));card.append(choices);root.append(card);if(focus)target.focus()}
 else{const grid=el('div',undefined,'incident-grid');for(const ticket of pending(state)){const card=el('article',undefined,'incident-card');card.append(el('h3',ticket.title),el('p',ticket.report),el('small','Scope: '+ticket.impact+' · Urgency: '+ticket.urgency),button('Select '+ticket.title,()=>{state=selectTicket(state,ticket.id);if(state.active)render(true);else{status.textContent=state.feedback;root.querySelector('[data-shift-metrics]').textContent=state.resolved.length+' of 4 tickets routed · '+state.priorityErrors+' priority mistakes · '+state.routeErrors+' routing mistakes'}}));grid.append(card)}root.append(grid);if(focus)h.focus()}
 root.children[1].setAttribute('data-shift-metrics','');root.append(button('Leave shift (discard session)',()=>{state=null;render(true)}))
}
render();
