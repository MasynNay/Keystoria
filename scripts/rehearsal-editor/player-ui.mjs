// The modal owns a disposable copy. Editing stays inert until the player closes.
const stage=$('stage'),dialog=$('playtest');
let session=null,openingButton=null,importRequest=0;
function launchPlaytest(source,mode,index,button,visited){
  const run=createPlaytest(source,mode,index,{validatePack,nextIndex},visited);
  ++importRequest;
  openingButton=button;session=run;dialog.showModal();drawStage();
}
function action(label,handler,cls){
  const b=make('button',label,cls);b.type='button';
  b.addEventListener('click',()=>{if(session&&stage.contains(b))handler();});
  return b;
}
function stepButton(label,handler,cls){return action(label,()=>{handler();drawStage();},cls);}
function announceStage(title){
  const h=make('h2',title);h.id='scene-title';h.tabIndex=-1;
  stage.append(h);return h;
}
function rollup(history,key){return history.reduce((sum,r)=>sum+r[key],0);}
function drawReview(s){
  const h=announceStage('Run complete');
  const stable=s.history.filter(x=>x.outcome.safe).length;
  stage.append(make('p',stable+' of '+s.history.length+' outcomes stable · '+rollup(s.history,'corrections')+' corrections · '+rollup(s.history,'hints')+' hints','stats'));
  const list=make('ol',undefined,'journey');
  const progress=make('progress',undefined,'explore-bar');progress.max=s.total;progress.value=s.explored;
  progress.setAttribute('aria-label','Choices explored');
  stage.append(progress,make('p',s.explored+' of '+s.total+' choices explored. Open a stage to replay from that decision.','muted'));
  for(const [position,r] of s.history.entries()){
    const row=make('li'),detail=make('details');
    detail.append(make('summary',r.title+' — '+r.outcome.label+' · '+(r.outcome.safe?'Stable':'Warning')),
      make('p',r.note),make('p',r.meter+' '+r.outcome.meter+' · Integrity '+r.outcome.integrity+' · Reserve '+r.outcome.seconds+' s','muted'),
      make('p',r.corrections+' corrections · '+r.hints+' hints','muted'));
    detail.append(stepButton('Replay from here',()=>session.rewind(position),'rewind'));
    row.append(detail);list.append(row);
  }
  const actions=make('div',undefined,'toolbar');
  actions.append(stepButton('Play again',session.restart,'primary'),action(STANDALONE?'Return to title screen':'Back to Studio',()=>dialog.close()));
  stage.append(list,actions);h.focus();
}
function drawDecision(s){
  const d=s.drill;
  stage.append(make('p',d.brief,'brief'),make('p',d.meter+' '+d.start+' / 100 · Integrity '+d.integrity+' / 100 · Reserve '+d.seconds+' s','stats'),
    make('p',(d.direction==='high'?'Lower is safer. Warning at '+d.warning+' or above.':'Higher is safer. Warning at '+d.warning+' or below.')+' Reserve is untimed.','muted'));
  const choices=make('div',undefined,'decisions');
  d.choices.forEach((choice,i)=>{
    const label=choice.label,change=n=>n>0?'+'+n:String(n);
    const b=stepButton(label,()=>session.choose(i),'option');
    b.append(make('span',d.meter+' '+change(choice.effect.meter)+' · Integrity '+change(choice.effect.integrity)+' · Reserve '+change(choice.effect.seconds)+' s','muted'));
    if(s.explored>0){
      const label=s.seen[i]?'Explored':'New choice';
      b.append(make('span',label+(s.suggested===i?' · Suggested route':''),'explored'));
    }
    choices.append(b);
  });
  stage.append(choices);
}
function drawTyping(s){
  const choice=s.drill.choices[s.choice];
  const target=make('code',undefined,'target');target.setAttribute('aria-hidden','true');
  const spoken=make('p','Type exactly, including letter case. Extra spaces are allowed. '+choice.phrase,'sr');spoken.id='spoken-target';
  const input=make('input');input.id='trial-input';input.maxLength=160;input.type='text';
  input.autocapitalize='off';input.autocomplete='off';input.spellcheck=false;input.setAttribute('autocorrect','off');
  input.setAttribute('aria-describedby','spoken-target');
  const label=make('label','Practice command');label.htmlFor=input.id;
  const feedback=make('p','','trial-feedback');feedback.setAttribute('role','status');
  function updateTarget(){
    const value=input.value.trimStart().replace(/\s+/gu,' ');
    const expected=choice.phrase;
    let k=0;while(k<expected.length&&value[k]===expected[k])k++;
    target.replaceChildren(make('span',expected.slice(0,k),'good'));
    if(k<expected.length){
      const mark=make('span',expected[k]===' '?'␣':expected[k],k<value.length?'mismatch':'cursor');
      target.append(mark,document.createTextNode(expected.slice(k+1)));
    }else if(value.trimEnd().length>k)target.append(make('span',' + extra text','mismatch'));
    input.removeAttribute('aria-invalid');
  }
  input.addEventListener('input',()=>{updateTarget();feedback.textContent='';});
  let composing=false;
  input.addEventListener('compositionstart',()=>{composing=true;});
  input.addEventListener('compositionend',()=>{composing=false;updateTarget();});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.isComposing||composing))e.preventDefault();});
  const form=make('form',undefined,'trial-form');
  const send=make('button','Confirm command','primary');send.type='submit';
  const hint=action('Word hint',()=>{
    const tip=session.hint(input.value);
    feedback.textContent=tip.kind==='ready'?'Ready. Press Enter to confirm.':tip.kind==='extra'?'Remove the extra words.':'Word '+tip.position+' of '+tip.total+' is “'+tip.word+'”.';
    input.focus();
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();if(composing||!stage.contains(form))return;
    if(session.submit(input.value)){drawStage();return;}
    input.setAttribute('aria-invalid','true');
    feedback.textContent='Check the highlighted character or extra text. Corrections so far: '+session.view().corrections+'.';
    input.focus();
  });
  const actions=make('div',undefined,'toolbar');
  actions.append(send,hint,stepButton('Change choice',session.revise));
  form.append(label,input,feedback,actions);
  stage.append(make('h3',choice.label),target,spoken,form);updateTarget();input.focus();
}
function drawResult(s){
  const r=s.result;
  stage.append(make('p',r.note,'brief'),outcomeCard(r.outcome.label,r.outcome,r.meter),
    make('p',r.corrections+' corrections · '+r.hints+' hints','muted'));
  const actions=make('div',undefined,'toolbar');
  actions.append(stepButton(s.nextTitle===null?'Finish run':'Continue to '+s.nextTitle,session.advance,'primary'),
    stepButton('Retry scenario',session.retry));
  stage.append(actions);
}
function drawStage(){
  const s=session.view();
  stage.replaceChildren();
  $('trial-position').textContent=s.phase==='finished'?'Route review':s.mode==='single'?'Single scenario':'Stage '+(s.history.length+1);
  if(s.phase==='finished'){drawReview(s);dialog.scrollTop=0;return;}
  stage.append(make('p',s.drill.setting,'brand'));
  const heading=announceStage(s.drill.title);
  if(s.phase==='choose')drawDecision(s);
  if(s.phase==='type')drawTyping(s);
  if(s.phase==='result')drawResult(s);
  if(s.phase!=='type')heading.focus();
  if(s.phase!=='type')dialog.scrollTop=0;
}
$('leave').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{stage.replaceChildren();session=null;openingButton?.focus();openingButton=null;});
