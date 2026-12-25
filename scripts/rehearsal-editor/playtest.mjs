// All validated links go forward. Count decision sequences without enumerating paths.
export function routeStats(pack,nextIndex){
  const table=[];
  for(let i=pack.drills.length-1;i>=0;i--){
    const children=pack.drills[i].choices.map(c=>{
      const n=nextIndex(pack,i,c);
      return n===null?{min:0,max:0,sequences:1}:table[n];
    });
    table[i]={
      min:1+Math.min(...children.map(c=>c.min)),
      max:1+Math.max(...children.map(c=>c.max)),
      sequences:children[0].sequences+children[1].sequences
    };
  }
  return {...table[0],choices:pack.drills.length*2};
}

/** Standalone practice session. No draft, progress or input is written to the pack. */
export function createPlaytest(source,mode,selected,{validatePack,nextIndex},visited=new Set()){
  const pack=structuredClone(source);
  const report=validatePack(pack);
  if(!report.ok)throw Error('Resolve pack errors before playtesting.');
  if(!['single','pack'].includes(mode)||!Number.isInteger(selected)||!pack.drills[selected])
    throw Error('Invalid starting scenario or mode.');
  const first=mode==='single'?selected:0;
  let index=first,phase='choose',choice=null,corrections=0,hints=0;
  const history=[];
  const key=(i,j)=>i+'/'+j;
  const explored=i=>pack.drills[i].choices.map((_,j)=>visited.has(key(i,j)));
  // Work backwards so merged routes cost one visit per scene, even at the 32-stage limit.
  function remaining(){
    const scores=[];
    for(let i=pack.drills.length-1;i>=0;i--){
      scores[i]=pack.drills[i].choices.map((c,j)=>{
        const next=mode==='single'?null:nextIndex(pack,i,c);
        return (visited.has(key(i,j))?0:1)+(next===null?0:Math.max(...scores[next]));
      });
    }
    return scores;
  }
  const current=()=>pack.drills[index];
  const destination=()=>mode==='single'?null:nextIndex(pack,index,current().choices[choice]);
  const result=()=>({index,choice,corrections,hints,title:current().title,meter:current().meter,
    outcome:report.previews[index].choices[choice],note:current().choices[choice].note});
  function view(){
    const state={phase,mode,history,corrections,hints,explored:mode==='single'?explored(first).filter(Boolean).length:visited.size,
      total:mode==='single'?2:pack.drills.length*2};
    if(phase!=='finished'){
      Object.assign(state,{index,drill:current(),choice,seen:explored(index)});
      if(phase==='choose'){
        const route=remaining()[index];
        state.suggested=Math.max(...route)>0?route.indexOf(Math.max(...route)):null;
      }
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
      visited.add(key(index,choice));history.push(result());
      phase=next===null?'finished':'choose';index=next;choice=null;corrections=0;hints=0;
    },
    rewind(position){
      guard('finished');
      if(!Number.isInteger(position)||position<0||position>=history.length)throw Error('Invalid review position.');
      index=history[position].index;
      history.length=position;
      choice=null;phase='choose';corrections=0;hints=0;
    },
    restart(){history.length=0;index=first;choice=null;phase='choose';corrections=0;hints=0;}
  });
}
