/** In-memory authoring model. The caller supplies the shared validator; no browser/storage dependencies. */
const DRILL_TEXT=['id','title','setting','meter','direction','brief'];
const DRILL_NUMBER=['warning','start','integrity','seconds'];
const CHOICE_TEXT=['id','label','phrase','note'];
const EFFECT_NUMBER=['meter','integrity','seconds'];
const copyPack=value=>structuredClone(value);
const parseInteger=value=>typeof value==='string'&&/^-?\d+$/.test(value)&&Number.isSafeInteger(Number(value))?Number(value):null;

export function createEditor(initial,{validatePack,parsePack,FORMAT,LIMITS}){
  let pack=copyPack(initial),selected=0,acknowledged=false,baseline='';
  const requireValid=candidate=>{const r=validatePack(candidate);if(!r.ok)throw Error('Pack rejected: '+r.errors[0].path+' — '+r.errors[0].message);};
  requireValid(pack);
  const fingerprint=()=>JSON.stringify(pack);
  baseline=fingerprint();
  const snapshot=()=>({pack:copyPack(pack),selected,dirty:fingerprint()!==baseline,acknowledged});
  const change=()=>{acknowledged=false;};
  const serialize=()=>{
    const pretty=JSON.stringify(pack,null,2)+'\n';
    if(new TextEncoder().encode(pretty).length<=LIMITS.bytes)return pretty;
    const compact=JSON.stringify(pack)+'\n';
    if(new TextEncoder().encode(compact).length>LIMITS.bytes)throw Error('Pack exceeds 128 KiB; shorten authored text.');
    return compact;
  };
  const report=()=>{
    const result=validatePack(pack);
    if(result.ok){try{serialize();}catch(e){return {ok:false,errors:[{path:'$',code:'size',message:e.message}],warnings:result.warnings,previews:[]};}}
    return result;
  };
  return Object.freeze({
    snapshot,report,
    select(index){if(!Number.isInteger(index)||index<0||index>=pack.drills.length)throw Error('Unknown drill.');selected=index;},
    edit(group,key,value,choiceIndex){
      if(typeof value!=='string')throw Error('Expected field text.');
      const d=pack.drills[selected];
      if(group==='drill'&&DRILL_TEXT.includes(key))d[key]=value;
      else if(group==='drill'&&DRILL_NUMBER.includes(key))d[key]=parseInteger(value);
      else if(Number.isInteger(choiceIndex)&&choiceIndex>=0&&choiceIndex<2&&group==='choice'&&CHOICE_TEXT.includes(key))d.choices[choiceIndex][key]=value;
      else if(Number.isInteger(choiceIndex)&&choiceIndex>=0&&choiceIndex<2&&group==='effect'&&EFFECT_NUMBER.includes(key))d.choices[choiceIndex].effect[key]=parseInteger(value);
      else throw Error('Unsupported field.');
      change();
    },
    add(){
      if(pack.drills.length>=LIMITS.drills)throw Error('A pack can contain at most 32 drills.');
      const choice=(id,label,effect)=>({id,label,effect,phrase:'',note:''});
      pack.drills.push({id:'',title:'',setting:'',meter:'',direction:'high',warning:60,start:75,integrity:70,seconds:45,brief:'',choices:[
        choice('restore','Restore reserve',{meter:-30,integrity:-8,seconds:-12}),
        choice('reinforce','Reinforce system',{meter:-18,integrity:12,seconds:-5})
      ]});
      selected=pack.drills.length-1;change();
    },
    remove(){
      if(pack.drills.length===1)throw Error('The pack needs at least one drill.');
      pack.drills.splice(selected,1);selected=Math.min(selected,pack.drills.length-1);change();
    },
    move(offset){
      if(offset!==-1&&offset!==1)throw Error('Only adjacent moves are supported.');
      const target=selected+offset;
      if(target<0||target>=pack.drills.length)throw Error('Drill is already at this boundary.');
      [pack.drills[target],pack.drills[selected]]=[pack.drills[selected],pack.drills[target]];selected=target;change();
    },
    replace(candidate){
      const next=copyPack(candidate);requireValid(next);pack=next;selected=0;change();baseline=fingerprint();
    },
    parseImport(bytes){const next=parsePack(bytes);requireValid(next);return copyPack(next);},
    acknowledge(value){acknowledged=value===true;},
    exportText(){
      const r=report();if(!r.ok)throw Error('Resolve validation errors before export.');
      if(r.warnings.length&&!acknowledged)throw Error('Review and acknowledge balance warnings before export.');
      return serialize();
    },
    markExported(text){if(text!==serialize())throw Error('The draft changed before export.');baseline=fingerprint();}
  });
}
