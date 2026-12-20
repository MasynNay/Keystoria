/** Standalone practice session. No draft, progress or input is written to the pack. */
export function createPlaytest(source,mode,selected,{validatePack,nextIndex}){
  const pack=structuredClone(source);
  const report=validatePack(pack);
  if(!report.ok)throw Error('Resolve pack errors before playtesting.');
  if(!['single','pack'].includes(mode)||!Number.isInteger(selected)||!pack.drills[selected])
    throw Error('Invalid starting scenario or mode.');
  const first=mode==='single'?selected:0;
  let index=first,phase='choose',choice=null,corrections=0,hints=0;
  const history=[];
  const current=()=>pack.drills[index];
  const destination=()=>mode==='single'?null:nextIndex(pack,index,current().choices[choice]);
  const result=()=>({index,choice,corrections,hints,title:current().title,meter:current().meter,
    outcome:report.previews[index].choices[choice],note:current().choices[choice].note});
  function view(){
    const state={phase,mode,history,corrections,hints};
    if(phase!=='finished'){
      Object.assign(state,{index,drill:current(),choice});
      if(phase==='result'){
        const next=destination();
        state.result=result();
        state.nextTitle=next===null?null:pack.drills[next].title;
      }
    }
    return structuredClone(state);
  }
  function guard(expected){if(phase!==expected)throw Error('Action unavailable in this phase.');}
  const normalize=value=>value.trim().replace(/\s+/gu,' ');
  function response(value){
    guard('type');
    if(typeof value!=='string'||value.length>160)throw Error('Invalid practice input.');
    const target=current().choices[choice].phrase.split(' ');
    const typed=normalize(value).split(' ');
    const position=target.findIndex((word,i)=>typed[i]!==word);
    if(position!==-1)return {kind:'word',position:position+1,word:target[position],total:target.length};
    return {kind:typed.length===target.length?'ready':'extra'};
  }
  return Object.freeze({
    view,
    choose(i){
      guard('choose');if(i!==0&&i!==1)throw Error('Unknown choice.');
      choice=i;phase='type';
    },
    hint(value){const guide=response(value);hints++;return guide;},
    submit(value){
      if(response(value).kind!=='ready'){corrections++;return false;}
      phase='result';return true;
    },
    revise(){guard('type');choice=null;phase='choose';},
    retry(){guard('result');choice=null;phase='choose';corrections=0;hints=0;},
    advance(){
      guard('result');const next=destination();
      history.push(result());
      phase=next===null?'finished':'choose';index=next;choice=null;corrections=0;hints=0;
    },
    restart(){history.length=0;index=first;choice=null;phase='choose';corrections=0;hints=0;}
  });
}
