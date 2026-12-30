/** Developer-only rehearsal pack validator and outcome preview. Never executes a phrase. */
export const FORMAT = 'keystoria.rehearsal-pack.v1';
export const ROUTED_FORMAT = 'keystoria.rehearsal-pack.v2';
export const LIMITS = Object.freeze({ bytes: 128 * 1024, drills: 32, choices: 2 });
const DRILL_KEYS = ['id','title','setting','meter','direction','warning','start','integrity','seconds','brief','choices'];
const CHOICE_KEYS = ['id','label','effect','phrase','note'];
const EFFECT_KEYS = ['meter','integrity','seconds'];
const own = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
const plain = obj => obj !== null && typeof obj === 'object' && !Array.isArray(obj) &&
  (Object.getPrototypeOf(obj) === Object.prototype || Object.getPrototypeOf(obj) === null);
const bounded = (v,min,max) => Number.isSafeInteger(v) && v >= min && v <= max;
const identifier = v => typeof v === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(v);
const content = (v,max) => typeof v === 'string' && v.length >= 1 && v.length <= max &&
  v.trim() === v && !/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}<>]/u.test(v);
const phrase = v => typeof v === 'string' && v.length >= 3 && v.length <= 160 &&
  /^[a-z]+(?: [a-z]+)+$/.test(v);
const clamp = (v,max=100) => Math.max(0,Math.min(max,v));
const atRisk = (d,meter) => d.direction === 'high' ? meter >= d.warning : meter <= d.warning;
function outcome(d,c) {
  const meter = clamp(d.start+c.effect.meter);
  const integrity = clamp(d.integrity+c.effect.integrity);
  const seconds = clamp(d.seconds+c.effect.seconds,999);
  const warning = atRisk(d,meter);
  return { meter, integrity, seconds, warning, safe: !warning && integrity > 0 && seconds > 0 };
}
function compareVector(d,o) { return [d.direction === 'high' ? -o.meter : o.meter, o.integrity, o.seconds]; }
function dominates(d,a,b) {
  const left=compareVector(d,a),right=compareVector(d,b);
  return left.every((v,i)=>v>=right[i]) && left.some((v,i)=>v>right[i]);
}
function equalOutcome(a,b) {return EFFECT_KEYS.every(k=>a[k]===b[k]);}

/**
 * Validate untrusted structured authoring input; errors have stable path/code. Warnings
 * identify balancing concerns, not release criteria. No file I/O, storage or global state.
 */
export function validatePack(pack) {
  const errors=[],warnings=[],previews=[];
  const add=(list,path,code,message)=>list.push({path,code,message});
  const err=(path,code,message)=>add(errors,path,code,message);
  const warn=(path,code,message)=>add(warnings,path,code,message);
  const keys=(value,allowed,path)=>{
    if(!plain(value)){err(path,'type','Expected an object.');return false;}
    for(const key of allowed) if(!own(value,key))err(path+'.'+key,'required','Required field is missing.');
    // Do not echo arbitrary unknown keys (they may contain controls or private data).
    if(Object.keys(value).some(k=>!allowed.includes(k)))err(path,'unknown-field','Unexpected field(s); use only the versioned schema.');
    return true;
  };
  const check=(condition,path,code,message)=>{if(!condition)err(path,code,message);};
  if(!keys(pack,['format','drills'],'$'))return {ok:false,errors,warnings,previews};
  const routed=pack.format===ROUTED_FORMAT;
  check(routed||pack.format===FORMAT,'$.format','version','Unsupported rehearsal pack format.');
  if(!Array.isArray(pack.drills)||pack.drills.length<1||pack.drills.length>LIMITS.drills){
    err('$.drills','length','Expected 1–32 drills.');return {ok:false,errors,warnings,previews};
  }
  const ids=new Set(),titles=new Set(),phrases=new Set();
  for(let i=0;i<pack.drills.length;i++){
    const d=pack.drills[i],path='$.drills['+i+']',before=errors.length;
    if(!keys(d,DRILL_KEYS,path))continue;
    check(identifier(d.id),path+'.id','id','Use a lowercase slug of 1–32 characters.');
    if(identifier(d.id)){check(!ids.has(d.id),path+'.id','duplicate-id','Drill ID must be unique in this pack.');ids.add(d.id);}
    for(const [k,max] of [['title',64],['setting',96],['meter',40],['brief',360]]){
      check(content(d[k],max),path+'.'+k,'text','Use nonempty single-line plain text, at most '+max+' code units.');
    }
    if(content(d.title,64)){
      const key=d.title.normalize('NFC').toLowerCase();
      check(!titles.has(key),path+'.title','duplicate-title','Drill title must be distinct.');titles.add(key);
    }
    check(['high','low'].includes(d.direction),path+'.direction','direction','Use high (lower meter is safer) or low (higher is safer).');
    for(const [k,min,max] of [['warning',1,99],['start',0,100],['integrity',1,100],['seconds',1,999]]){
      check(bounded(d[k],min,max),path+'.'+k,'range','Expected an integer from '+min+' to '+max+'.');
    }
    if(!Array.isArray(d.choices)||d.choices.length!==LIMITS.choices){
      err(path+'.choices','length','Version 1 requires exactly two choices.');continue;
    }
    const choiceIds=new Set(),labels=new Set();
    for(let j=0;j<d.choices.length;j++){
      const c=d.choices[j],p=path+'.choices['+j+']';
      if(!keys(c,routed?[...CHOICE_KEYS,'next']:CHOICE_KEYS,p))continue;
      if(routed)check(c.next==='end'||c.next==='next'||bounded(c.next,i+2,pack.drills.length),
        p+'.next','route','Choose a later scenario, the next in order, or the end of the run.');
      check(identifier(c.id),p+'.id','id','Use a lowercase slug of 1–32 characters.');
      if(identifier(c.id)){check(!choiceIds.has(c.id),p+'.id','duplicate-choice','Choice ID must be distinct within its drill.');choiceIds.add(c.id);}
      check(content(c.label,72),p+'.label','text','Use nonempty plain text, at most 72 code units.');
      check(content(c.note,240),p+'.note','text','Use nonempty plain text, at most 240 code units.');
      if(content(c.label,72)){
        const key=c.label.normalize('NFC').toLowerCase();
        check(!labels.has(key),p+'.label','duplicate-label','Choice labels must be distinct.');labels.add(key);
      }
      check(phrase(c.phrase),p+'.phrase','phrase','Use 2+ lowercase ASCII words, single spaces, at most 160 characters; fictional typing only.');
      if(phrase(c.phrase)){check(!phrases.has(c.phrase),p+'.phrase','duplicate-phrase','Practice phrase must be distinct across the pack.');phrases.add(c.phrase);}
      if(keys(c.effect,EFFECT_KEYS,p+'.effect')){
        for(const k of EFFECT_KEYS)check(bounded(c.effect[k],k==='seconds'?-999:-100,k==='seconds'?999:100),p+'.effect.'+k,'range','Effect must be a bounded integer.');
      }
    }
    if(errors.length!==before)continue;
    const choices=d.choices.map(c=>({id:c.id,label:c.label,...outcome(d,c)}));
    check(atRisk(d,d.start),path+'.start','initial-risk','A recovery drill must start at or beyond its warning threshold.');
    check(choices.some(c=>c.safe),path+'.choices','no-recovery','At least one choice must lead to a stable meter and positive integrity/reserve.');
    check(!equalOutcome(choices[0],choices[1]),path+'.choices','identical-outcomes','Choices must produce distinct outcomes after clamping.');
    if(choices.some(c=>c.integrity===0||c.seconds===0))warn(path+'.choices','depleted','A choice exhausts integrity or reserve; review feedback before publishing.');
    if(dominates(d,choices[0],choices[1])||dominates(d,choices[1],choices[0]))warn(path+'.choices','dominant-choice','One choice is at least as good on every metric and better on another; consider a meaningful trade-off.');
    if(errors.length===before)previews.push({id:d.id,title:d.title,meter:d.meter,direction:d.direction,warning:d.warning,start:{meter:d.start,integrity:d.integrity,seconds:d.seconds},choices});
  }
  if(routed&&errors.length===0){
    const reachable=new Set([0]);
    for(const [i,d] of pack.drills.entries()){
      if(!reachable.has(i)){
        err('$.drills['+i+']','unreachable','No route reaches this scenario. Link it from an earlier choice.');
        continue;
      }
      for(const c of d.choices){
        const dest=nextIndex(pack,i,c);
        if(dest!==null)reachable.add(dest);
      }
    }
  }
  // Fail closed: never provide a partial result as an accepted pack.
  return {ok:errors.length===0,errors,warnings,previews:errors.length?[]:previews};
}

export function parsePack(bytes) {
  if(!(bytes instanceof Uint8Array)||bytes.byteLength>LIMITS.bytes)throw new Error('Rehearsal JSON must be at most 128 KiB.');
  let text;
  try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{throw new Error('Rehearsal JSON must be valid UTF-8.');}
  try{return JSON.parse(text);}catch{throw new Error('Rehearsal JSON could not be parsed.');}
}

// Validated destinations use one-based positions in files, zero-based positions in memory.
export function nextIndex(pack,index,choice){
  if(pack.format===FORMAT||choice.next==='next')return index+1<pack.drills.length?index+1:null;
  return choice.next==='end'?null:choice.next-1;
}
