/** Explicit, local-only, versioned backup. No credentials, drafts, URLs or arbitrary storage keys. */
import {MISSIONS} from './missions.js';
import {LESSONS} from './lessons.js';
import {THEMES} from './themes.js';
import {readAcademyCheckpoints} from './academy-checkpoint.js';
import {parseSpeedHistoryExport} from './speed-insights.js';
import {normalizeRecord,recordKey} from './skills-passport.js';
import {readCareer,readHistory} from './progression.js?v=0.3.0';
import {mergeMastery} from './story-mastery.js';
export const FORMAT='keystoria.player-backup';
export const MAX_BYTES=256*1024;
export const SECTIONS=Object.freeze([
 {id:'campaign',label:'Story campaign',keys:['panic.career.v1','panic.history.v1',...Object.keys(MISSIONS).map(id=>'panic.best.'+id)]},
 {id:'academy',label:'Field Academy',keys:['panic.lessons.v1','keystoria.academy.checkpoints.v1']},
 {id:'speed',label:'Speed Lab results',keys:['panic.speed.results.v1']},
 {id:'lyrics',label:'Lyric Lab results',keys:['panic.lyric.history']},
 {id:'passport',label:'Optional Skills Passport',keys:['keystoria.passport.v1']},
 {id:'appearance',label:'Appearance and accessibility',keys:['panic.preferences.v1']}
].map(s=>Object.freeze({...s,keys:Object.freeze(s.keys)})));
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const has=(v,k)=>Object.hasOwn(v,k);
const num=(v,max=1e12)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max;
const int=(v,max=1e12)=>Number.isSafeInteger(v)&&num(v,max);
const str=(v,max)=>typeof v==='string'&&v.length<=max;
const runId=v=>str(v,128)&&v.length>0;
const mission=v=>typeof v==='string'&&has(MISSIONS,v);
const diff=v=>['story','standard','overdrive','normal'].includes(v);
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const copyFields=(v,fields)=>Object.fromEntries(fields.filter(k=>has(v,k)).map(k=>[k,v[k]]));
const list=(v,max,fn,msg)=>{check(Array.isArray(v)&&v.length<=max,msg);return v.map(fn)};
const raw=(storage,key)=>{const v=storage.getItem(key);return v===null?null:JSON.parse(v)};
function storyRecord(r){
 check(object(r)&&runId(r.runId)&&mission(r.mission)&&typeof r.won==='boolean','Invalid campaign result.');
 const out=copyFields(r,['runId','mission','won']);
 if(has(r,'difficulty')){check(diff(r.difficulty),'Invalid campaign difficulty.');out.difficulty=r.difficulty}
 if(has(r,'grade')){check(['S','A','B','F','cleared',''].includes(r.grade),'Invalid campaign grade.');out.grade=r.grade}
 for(const k of ['score','wpm','accuracy','streak','mistakes','pulses','timestamp'])if(has(r,k)){check(num(r[k],k==='accuracy'?100:k==='timestamp'?8640000000000000:1e12),'Invalid campaign metric.');out[k]=r[k]}
 if(has(r,'solo')){check(typeof r.solo==='boolean','Invalid campaign mode.');out.solo=r.solo}
 return out;
}
function campaign(v){
 check(object(v)&&object(v.career)&&object(v.bests),'Invalid campaign section.');
 const c=v.career;check(int(c.runs)&&int(c.wins)&&c.wins<=c.runs&&num(c.best),'Invalid career counters.');
 const recent=list(c.recent,24,storyRecord,'Invalid recent campaign results.');
 const seen=list(c.seenRunIds,256,r=>{check(runId(r),'Invalid run identifier.');return r},'Invalid run identifiers.');
 check(new Set(recent.map(r=>r.runId)).size===recent.length&&new Set(seen).size===seen.length&&recent.every(r=>seen.includes(r.runId))&&recent.length<=c.runs&&recent.filter(r=>r.won).length<=c.wins,'Inconsistent campaign history.');
 const ids=(x,max)=>list(x,max,id=>{check(mission(id),'Unknown campaign mission.');return id},'Invalid mission collection.');
 const worlds=ids(c.worlds,3);check(worlds.every(x=>['station','hollow','outbreak'].includes(x)),'Invalid legacy worlds.');
 const completedMissions=ids(c.completedMissions,30);
 check(object(c.mastery),'Invalid mastery.');for(const [id,entry] of Object.entries(c.mastery)){check(mission(id)&&object(entry),'Invalid mastery mission.');for(const [d,g] of Object.entries(entry))check(['story','standard','overdrive'].includes(d)&&['cleared','B','A','S'].includes(g),'Invalid mastery grade.')}
 const mastery=mergeMastery(c.mastery);const flags={};for(const k of ['overdriveWin','cleanWin','pulseUsed']){check(typeof c[k]==='boolean','Invalid career flag.');flags[k]=c[k]}
 const bests={};for(const [id,n] of Object.entries(v.bests)){check(mission(id)&&num(n),'Invalid mission best.');bests[id]=n}
 return {career:{recordVersion:2,runs:c.runs,wins:c.wins,best:c.best,worlds:[...new Set(worlds)],completedMissions:[...new Set(completedMissions)],mastery,...flags,recent,seenRunIds:seen},bests};
}
function academy(v){
 check(object(v)&&object(v.badges)&&object(v.checkpoints),'Invalid Academy section.');
 const badges={};for(const [id,val] of Object.entries(v.badges)){check(has(LESSONS,id)&&val===true,'Invalid Academy badge.');badges[id]=true}
 const checkpoints=readAcademyCheckpoints({getItem:()=>JSON.stringify(v.checkpoints)});
 check(Object.keys(checkpoints).length===Object.keys(v.checkpoints).length,'Invalid or incompatible Academy checkpoint.');
 return {badges,checkpoints};
}
function lyric(r){
 check(object(r)&&str(r.title,120)&&r.title.trim()&&str(r.artist,80)&&str(r.date,40)&&Number.isFinite(Date.parse(r.date)),'Invalid lyric result.');
 const out={title:r.title,artist:r.artist,date:new Date(r.date).toISOString()};
 for(const [k,max] of Object.entries({wpm:5000,accuracy:100,points:1000000,skipped:100000})){check(num(r[k],max),'Invalid lyric metric.');out[k]=r[k]}
 for(const k of ['correct','attempts','bestStreak'])if(has(r,k)){check(int(r[k],100000),'Invalid lyric count.');out[k]=r[k]}
 return out;
}
function passport(v){
 check(object(v)&&v.version===1&&typeof v.enabled==='boolean'&&Array.isArray(v.records)&&v.records.length<=12,'Invalid passport.');
 const records=v.records.map(r=>{const n=normalizeRecord(r);check(n,'Invalid passport result.');return n});
 check(new Set(records.map(recordKey)).size===records.length&&(v.enabled||records.length===0),'Invalid passport consent or duplicate results.');
 return {version:1,enabled:v.enabled,records};
}
function appearance(v){
 check(object(v)&&THEMES.some(t=>t.id===v.theme),'Unknown appearance theme.');
 for(const k of ['largerType','highContrast','reducedMotion'])check(typeof v[k]==='boolean','Invalid accessibility setting.');
 return copyFields(v,['theme','largerType','highContrast','reducedMotion']);
}
function clean(id,v){
 switch(id){
 case 'campaign':return campaign(v);
 case 'academy':return academy(v);
 case 'speed':return parseSpeedHistoryExport(JSON.stringify({format:'keystoria.speed.history',version:1,records:v}));
 case 'lyrics':return list(v,40,lyric,'Invalid lyric history.');
 case 'passport':return passport(v);
 case 'appearance':return appearance(v);
 default:throw Error('Unknown backup section.');
 }
}
function parse(input){
 check(typeof input==='string'&&input.length<=MAX_BYTES&&new TextEncoder().encode(input).length<=MAX_BYTES,'Backup exceeds 256 KB.');
 let data;try{data=JSON.parse(input)}catch{throw Error('Invalid backup JSON.')}
 check(object(data)&&data.format===FORMAT&&data.version===1&&object(data.sections),'Use a Keystoria player backup version 1.');
 const sections={};for(const [id,v] of Object.entries(data.sections)){check(SECTIONS.some(s=>s.id===id),'Unknown backup section.');sections[id]=clean(id,v)}
 check(Object.keys(sections).length>0,'Backup contains no supported sections.');
 return {format:FORMAT,version:1,sections};
}
export function parseBackup(input){return parse(input)}
export function createBackup(storage,selected=SECTIONS.map(s=>s.id)){
 const sections={};
 for(const {id,keys} of SECTIONS){
  if(!selected.includes(id)||!keys.some(k=>storage.getItem(k)!==null))continue;
  let data;
  if(id==='campaign'){
   const stored=raw(storage,'panic.career.v1'),recent=readHistory(storage),c=readCareer(storage);
   const seen=[...new Set([...recent.map(r=>r.runId),...(stored?.recordVersion===2&&Array.isArray(stored.seenRunIds)?stored.seenRunIds:[])])].slice(0,256);
   const bests={};for(const key of keys.slice(2)){const value=storage.getItem(key);if(value!==null)bests[key.slice('panic.best.'.length)]=Number(value)}
   data={career:{...c,recent,seenRunIds:seen},bests};
  }else if(id==='academy')data={badges:raw(storage,keys[0])??{},checkpoints:raw(storage,keys[1])??{}};
  else data=raw(storage,keys[0]);
  sections[id]=clean(id,data);
 }
 const json=JSON.stringify({format:FORMAT,version:1,sections},null,2);
 return JSON.stringify(parse(json),null,2)+'\n';
}
const freeze=v=>{if(object(v)||Array.isArray(v)){Object.values(v).forEach(freeze);Object.freeze(v)}return v};
function writes(data,selected){
 const out=new Map();
 for(const {id,keys} of SECTIONS){
  if(!selected.includes(id)||!has(data.sections,id))continue;
  const v=data.sections[id];
  if(id==='campaign'){out.set(keys[0],JSON.stringify(v.career));out.set(keys[1],JSON.stringify(v.career.recent));for(const key of keys.slice(2))out.set(key,has(v.bests,key.slice('panic.best.'.length))?String(v.bests[key.slice('panic.best.'.length)]):null)}
  else if(id==='academy'){out.set(keys[0],JSON.stringify(v.badges));out.set(keys[1],JSON.stringify(v.checkpoints))}
  else out.set(keys[0],JSON.stringify(v));
 }
 return out;
}
/** Preview is read-only; the original raw file is revalidated on apply. */
export function previewRestore(input,storage,selected){
 const data=parse(input),ids=(selected??Object.keys(data.sections)).filter(id=>has(data.sections,id));
 const changes=writes(data,ids);check(changes.size>0,'Select at least one section.');
 const before=Object.fromEntries([...changes.keys()].map(k=>[k,storage.getItem(k)]));
 return freeze({input,selected:[...new Set(ids)],before,sections:ids.map(id=>({id,label:SECTIONS.find(s=>s.id===id).label,replaces:SECTIONS.find(s=>s.id===id).keys.some(k=>before[k]!==null)}))});
}
/** Best-effort rollback across keys; fail closed if preview no longer matches disk. */
export function restoreBackup(plan,storage){
 let changes;
 try{changes=writes(parse(plan.input),plan.selected);check(changes.size>0,'No selected sections.');
 for(const key of changes.keys())if(!has(plan.before,key)||storage.getItem(key)!==plan.before[key])return {ok:false,reason:'Local progress changed. Preview the file again.',rollback:true};
 }catch{return {ok:false,reason:'Invalid restore plan or storage unavailable.',rollback:true}}
 const attempted=[];
 try{
  for(const [key,value] of changes){attempted.push(key);if(value===null)storage.removeItem(key);else storage.setItem(key,value);check(storage.getItem(key)===value,'Write verification failed.')}
  return {ok:true,sections:plan.selected.length};
 }catch{
  let rollback=true;
  for(const key of attempted.reverse())try{const value=plan.before[key];if(storage.getItem(key)!==value){if(value===null)storage.removeItem(key);else storage.setItem(key,value)}if(storage.getItem(key)!==value)rollback=false}catch{rollback=false}
  return {ok:false,reason:rollback?'Restore failed; original records were retained.':'Restore failed and rollback was incomplete. Use your pre-restore backup.',rollback};
 }
}
