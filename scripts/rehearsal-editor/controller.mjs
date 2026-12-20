// Bundled after the shared validator and editor model by build-rehearsal-editor.mjs.
const editor=createEditor(EXAMPLE_PACK,{validatePack,parsePack,FORMAT,LIMITS,ROUTED_FORMAT});
const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const setText=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
const controls=new Map();
let navButtons=[],importRequest=0;
const titleOf=d=>d.title.trim()||'Untitled scenario';
function message(text,tone=''){setText($('file-status'),text);$('file-status').className='file-status '+tone;}
function attempt(fn){try{fn();}catch(error){message(error.message,'error');}}
function field(parent,label,key,value,options={}){
  const {group='drill',choiceIndex,number,select,max,full=false,hint}=options;
  const wrap=make('div',undefined,'field'+(full?' full':''));
  const input=make(select?'select':key==='brief'||key==='note'?'textarea':'input');
  const id='field-'+group+'-'+(choiceIndex??'d')+'-'+key;
  const help=make('small',hint??'');help.id=id+'-help';
  const error=make('small','','error');error.id=id+'-error';error.hidden=true;
  input.id=id;
  input.setAttribute('aria-describedby',help.id+' '+error.id);
  if(select){for(const [v,t] of select){const option=make('option',t);option.value=v;input.append(option);}}
  else if(number){input.type='number';input.min=number[0];input.max=number[1];input.step='1';input.inputMode='numeric';}
  else{if(input.tagName==='INPUT')input.type='text';input.maxLength=max;input.autocomplete='off';}
  if(key==='phrase'||key==='id'){input.autocapitalize='off';input.spellcheck=false;}
  input.value=value??'';
  const labelNode=make('label',label);labelNode.htmlFor=id;
  wrap.append(labelNode,input,help,error);parent.append(wrap);
  const base='$.drills['+editor.snapshot().selected+']';
  const path=group==='drill'?base+'.'+key:base+'.choices['+choiceIndex+']'+(group==='effect'?'.effect':'')+'.'+key;
  controls.set(path,{input,error});
  input.addEventListener('input',()=>{editor.edit(group,key,input.value,choiceIndex);refresh();});
  return input;
}
function section(label){const fs=make('fieldset');fs.append(make('legend',label));const grid=make('div',undefined,'fields-grid');fs.append(grid);$('fields').append(fs);return grid;}
function renderFields(focus=false){
  const {pack,selected}=editor.snapshot(),d=pack.drills[selected];controls.clear();$('fields').replaceChildren();
  const identity=section('Scenario details');
  field(identity,'Scenario title','title',d.title,{max:64,full:true});
  field(identity,'Scenario ID','id',d.id,{max:32,hint:'Lowercase letters, digits and hyphens.'});
  field(identity,'Setting','setting',d.setting,{max:96});
  field(identity,'Scenario brief','brief',d.brief,{max:360,full:true});
  const setup=section('Initial conditions');
  field(setup,'Meter name','meter',d.meter,{max:40});
  field(setup,'Warning direction','direction',d.direction,{select:[['high','High values warn'],['low','Low values warn']]});
  field(setup,'Warning threshold','warning',d.warning,{number:[1,99]});
  field(setup,'Starting meter','start',d.start,{number:[0,100]});
  field(setup,'Starting integrity','integrity',d.integrity,{number:[1,100]});
  field(setup,'Reserve (seconds)','seconds',d.seconds,{number:[1,999]});
  for(let i=0;i<d.choices.length;i++){
    const c=d.choices[i],group=section('Choice '+(i===0?'A':'B')),choiceIndex=i;
    const opt={group:'choice',choiceIndex};
    field(group,'Choice label','label',c.label,{...opt,max:72,full:true});
    field(group,'Choice ID','id',c.id,{...opt,max:32});
    field(group,'Practice phrase','phrase',c.phrase,{...opt,max:160,hint:'Lowercase words separated by single spaces.',full:true});
    for(const [k,label,min,max] of [['meter','Meter change',-100,100],['integrity','Integrity change',-100,100],['seconds','Reserve change (seconds)',-999,999]])
      field(group,label,k,c.effect[k],{group:'effect',choiceIndex,number:[min,max]});
    field(group,'Outcome explanation','note',c.note,{...opt,max:240,full:true});
    const route=make('select'),label=make('label','After choice '+(i===0?'A':'B'));
    route.id='route-'+i;label.htmlFor=route.id;
    const wrap=make('div',undefined,'field full');
    const destination=c.next??'next';
    const options=[['next','Next in order'],['end','End the run']];
    if(Number.isInteger(destination)&&destination<=selected+1)options.push([String(destination),'Choose another destination']);
    for(let j=selected+1;j<pack.drills.length;j++)options.push([String(j+1),(j+1)+' · '+titleOf(pack.drills[j])]);
    for(const [value,text] of options){const o=make('option',text);o.value=value;route.append(o);}
    route.value=String(destination);
    route.addEventListener('change',()=>{editor.route(i,/^\d+$/.test(route.value)?Number(route.value):route.value);refresh();});
    const problem=make('small','','error');problem.id='route-error-'+i;problem.hidden=true;route.setAttribute('aria-describedby',problem.id);
    wrap.append(label,route,problem);group.append(wrap);
    controls.set('$.drills['+selected+'].choices['+i+'].next',{input:route,error:problem});
  }
  if(focus)$('editor-title').focus();
}
function renderNavigation(){
  $('drill-list').replaceChildren();navButtons=[];
  editor.snapshot().pack.drills.forEach((d,i)=>{
    const b=make('button',titleOf(d));b.type='button';b.addEventListener('click',()=>selectDrill(i));$('drill-list').append(b);navButtons.push(b);
  });
}
function selectDrill(index,path){
  editor.select(index);renderFields(!path);refresh();
  if(path){const entry=controls.get(path);if(entry)entry.input.focus();else $('editor-title').focus();}
}
function metric(parent,label,value,max,unit=''){
  const wrapper=make('div',undefined,'metric'),row=make('div'),bar=make('meter');
  row.append(make('span',label),make('strong',String(value)+(unit?' '+unit:'')+' / '+max+(unit?' '+unit:'')));
  bar.min=0;bar.max=max;bar.value=value;bar.setAttribute('aria-label',label);bar.setAttribute('aria-valuetext',String(value)+(unit?' '+unit:'')+' of '+max);
  wrapper.append(row,bar);parent.append(wrapper);
}
function outcomeCard(label,values,meterName,initial=false){
  const panel=make('article',undefined,'choice');panel.append(make('h3',label));
  if(!initial)panel.append(make('span',values.safe?'Stable outcome':'Warning outcome','result '+(values.safe?'good':'warn')));
  metric(panel,meterName,values.meter,100);metric(panel,'Integrity',values.integrity,100);metric(panel,'Reserve',values.seconds,999,'s');
  if(!initial&&!values.safe&&!values.warning)panel.append(make('p','Resource exhausted.','warn'));
  return panel;
}
function renderPreview(result,selected){
  const root=$('preview');root.replaceChildren();
  if(!result.ok){root.append(make('p','Preview unavailable until the entire pack is valid. Resolve the issues below.','muted'));return;}
  const p=result.previews[selected];if(!p)return;
  root.append(make('p',p.meter+' warns at '+p.warning+(p.direction==='high'?' or above.':' or below.'),'muted'));
  root.append(outcomeCard('Initial conditions',p.start,p.meter,true));
  p.choices.forEach((c,i)=>root.append(outcomeCard((i===0?'A · ':'B · ')+c.label,c,p.meter)));
}
function renderDiagnostics(r){
  const root=$('diagnostics');root.replaceChildren();
  root.append(make('h3','Validation'));
  if(!r.errors.length&&!r.warnings.length){root.append(make('p','No validation issues.','good'));return;}
  const list=make('ul');
  for(const [items,tone] of [[r.errors,'error'],[r.warnings,'warn']]){
    for(const issue of items){
      const row=make('li',undefined,tone);row.append(make('strong',issue.code),make('p',issue.message));
      const match=/^\$\.drills\[(\d+)\]/.exec(issue.path);
      if(match){const i=Number(match[1]),b=make('button','Review scenario '+(i+1));b.type='button';b.addEventListener('click',()=>selectDrill(i,issue.path));row.append(b);}
      list.append(row);
    }
  }
  root.append(list);
}
function refresh(){
  const state=editor.snapshot(),r=editor.report(),n=state.pack.drills.length;
  state.pack.drills.forEach((d,i)=>{setText(navButtons[i],titleOf(d));navButtons[i].setAttribute('aria-current',i===state.selected?'true':'false');});
  setText($('count'),n+' / '+LIMITS.drills);
  $('add').disabled=n>=LIMITS.drills;$('remove').disabled=n===1;$('up').disabled=state.selected===0;$('down').disabled=state.selected===n-1;
  const tone=!r.ok?'error':r.warnings.length?'warn':'good';
  const summary=!r.ok?r.errors.length+' validation issue(s)':r.warnings.length?r.warnings.length+' balance warning(s)':'Valid pack · '+n+' scenarios';
  setText($('pack-state'),summary+(state.dirty?' · Unsaved changes':''));$('pack-state').className=tone;
  for(const [path,{input,error}] of controls){
    const problem=r.errors.find(e=>e.path===path);input.setAttribute('aria-invalid',problem?'true':'false');error.hidden=!problem;setText(error,problem?.message??'');
  }
  renderPreview(r,state.selected);renderDiagnostics(r);
  $('ack-label').hidden=!r.ok||!r.warnings.length;$('ack').checked=state.acknowledged;
  $('play-pack').disabled=$('play-one').disabled=!r.ok;
  const routes=$('routes');routes.replaceChildren();
  for(const [i,d] of state.pack.drills.entries()){
    const text=d.choices.map((c,j)=>{
      const n=nextIndex(state.pack,i,c);
      return (j===0?'A':'B')+' → '+(n===null?'End':(n+1)+' · '+titleOf(state.pack.drills[n]));
    });
    const row=make('li');row.append(make('strong',titleOf(d)),make('p',text[0]),make('p',text[1]));routes.append(row);
  }
  $('export').disabled=!r.ok||Boolean(r.warnings.length&&!state.acknowledged);
}
function rebuild(focus=true){renderNavigation();renderFields(focus);refresh();}
$('add').addEventListener('click',()=>attempt(()=>{editor.add();rebuild();controls.get('$.drills['+editor.snapshot().selected+'].title')?.input.focus();}));
$('remove').addEventListener('click',()=>attempt(()=>{if(window.confirm('Remove this scenario? Choices pointing to it will follow the next scenario in order.')){editor.remove();rebuild();}}));
for(const [id,delta] of [['up',-1],['down',1]])$(id).addEventListener('click',()=>attempt(()=>{editor.move(delta);rebuild();}));
$('ack').addEventListener('change',()=>{editor.acknowledge($('ack').checked);refresh();});
function canReplace(){return !editor.snapshot().dirty||window.confirm('Replace the current draft? Unexported changes will be lost.');}
$('example').addEventListener('click',()=>attempt(()=>{if(canReplace()){++importRequest;editor.replace(EXAMPLE_PACK);rebuild();message('Example pack loaded.','good');}}));
$('import').addEventListener('click',()=>$('file').click());
$('file').addEventListener('change',async()=>{
  const file=$('file').files?.[0],request=++importRequest;$('file').value='';if(!file)return;
  try{
    if(file.size>LIMITS.bytes)throw Error('Import exceeds 128 KiB.');
    const next=editor.parseImport(new Uint8Array(await file.arrayBuffer()));
    if(request!==importRequest||!canReplace())return;
    editor.replace(next);rebuild();message('Imported valid scenario pack.','good');
  }catch(e){if(request===importRequest)message(e.message,'error');}
});
$('export').addEventListener('click',()=>attempt(()=>{
  const content=editor.exportText(),url=URL.createObjectURL(new Blob([content],{type:'application/json'}));
  const anchor=make('a');anchor.href=url;anchor.download='keystoria-rehearsal-pack.json';document.body.append(anchor);
  try{anchor.click();editor.markExported(content);refresh();message('Download requested. Confirm the JSON file was saved before closing.','good');}
  finally{anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
}));
window.addEventListener('beforeunload',e=>{if(editor.snapshot().dirty){e.preventDefault();e.returnValue='';}});
rebuild(false);
