import {DRILLS,startDrill,getDrill,risk,choose,revise,submit,compare} from './tactical-rehearsal.js?v=1';
import {applyPreferences,loadPreferences} from './preferences.js';
try{applyPreferences(loadPreferences())}catch{}
const root=document.getElementById('rehearsal-content');
const status=document.getElementById('rehearsal-status');
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const button=(label,fn)=>{const b=el('button',label,'incident-button');b.type='button';b.addEventListener('click',fn);return b};
let s=null;
function heading(text){const h=el('h2',text);h.tabIndex=-1;root.append(h);h.focus();return h}
function metrics(parent,d,v){const group=el('dl',undefined,'rehearsal-metrics');for(const [name,value] of [[d.meter,v.meter+' / 100'],['Integrity',v.integrity+' / 100'],['Reserve time',v.seconds+' s (not counting down)']]){const pair=el('div');pair.append(el('dt',name),el('dd',value));group.append(pair)}parent.append(group,el('p',risk(d,v.meter)?'Warning threshold reached.':'Meter is within the safe range.'))}
function render(){
 root.replaceChildren();status.textContent='';
 if(!s){heading('Choose a rehearsal');const grid=el('div',undefined,'incident-grid');for(const d of DRILLS){const card=el('article',undefined,'incident-card');card.append(el('h3',d.title),el('p',d.setting),el('p',d.brief),button('Practice '+d.title,()=>{s=startDrill(d.id);render()}));grid.append(card)}root.append(grid);return}
 const d=getDrill(s);heading(d.title);root.append(el('p',d.brief),el('p',d.direction==='high'?'Lower '+d.meter.toLowerCase()+' is safer. Warning at '+d.warning+' or above.':'Higher '+d.meter.toLowerCase()+' is safer. Warning at '+d.warning+' or below.'));
 metrics(root,d,s);
 if(s.phase==='choose'){
 const section=el('section',undefined,'incident-grid');for(const c of d.choices){const card=el('article',undefined,'incident-card');const effect=c.effect;const signed=n=>(n>0?'+':'')+n;card.append(el('h3',c.label),el('p',c.note),el('p',d.meter+' '+signed(effect.meter)+' · Integrity '+signed(effect.integrity)+' · Reserve time '+signed(effect.seconds)+' s'),button('Choose '+c.label,()=>{s=choose(s,c.id);render()}));section.append(card)}root.append(section);
 }else if(s.phase==='type'){
 const c=d.choices.find(x=>x.id===s.choice);const card=el('section',undefined,'incident-card');card.append(el('h3',c.label),el('p','Type the practice command exactly. Extra spaces are allowed; letter case matters.'),el('code',c.phrase,'rehearsal-command'));
 const form=el('form');const label=el('label','Practice command');label.htmlFor='rehearsal-input';const input=el('input');input.id='rehearsal-input';input.type='text';input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.setAttribute('aria-describedby','rehearsal-status');const send=el('button','Execute practice command','incident-button');send.type='submit';form.append(label,input,send);form.addEventListener('submit',event=>{event.preventDefault();const next=submit(s,input.value);if(next.phase==='done'){s=next;render()}else{s=next;status.textContent='Command not matched. Try again. Attempts to correct: '+s.mistakes;input.focus()}});card.append(form,button('Change recovery plan',()=>{s=revise(s);render()}));root.append(card);input.focus();
 }else{
 const card=el('section',undefined,'incident-card');card.append(el('h3',s.safe?'Recovery stable':'Recovery still needs attention'),el('p',s.note),el('p','Typing corrections: '+s.mistakes),el('h3','Compare both possible outcomes'));
 const table=el('table');const head=el('thead');const tr=el('tr');for(const h of ['Plan',d.meter,'Integrity','Reserve time','Status']){const th=el('th',h);th.scope='col';tr.append(th)}head.append(tr);table.append(head);const body=el('tbody');for(const c of compare(s)){const row=el('tr');const label=el('th',c.label);label.scope='row';row.append(label);for(const v of [c.meter,c.integrity,c.seconds+' s',c.safe?'Stable':'Warning'])row.append(el('td',String(v)));body.append(row)}table.append(body);const wrap=el('div',undefined,'rehearsal-table');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Outcome comparison');wrap.append(table);card.append(wrap,button('Try again',()=>{s=startDrill(d.id);render()}));root.append(card);
 }
 root.append(button('Choose another rehearsal',()=>{s=null;render()}));
}
render();
