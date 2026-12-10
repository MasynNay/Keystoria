/** Optional, explicitly saved fictional training results. No identity, timestamps, or combined rank. */
export const PASSPORT_KEY='keystoria.passport.v1';
const INCIDENT_IDS=Object.freeze(['endpoint','network','windows','linux','security','cloud']);
const SHIFT_IDS=Object.freeze(['morning','operations','release']);
const int=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
function disk(storage){return storage??globalThis.localStorage}
function empty(){return {version:1,enabled:false,records:[]}}
export function normalizeRecord(r){
 if(!r||typeof r!=='object')return null;
 if(r.kind==='incident'&&INCIDENT_IDS.includes(r.id)&&int(r.firstTry,3)&&int(r.evidence,6))return {kind:'incident',id:r.id,firstTry:r.firstTry,evidence:r.evidence};
 if(r.kind==='shift'&&SHIFT_IDS.includes(r.id)&&['classic','advanced'].includes(r.mode)&&int(r.priorityErrors,1000000)&&int(r.routeErrors,1000000)&&int(r.assistErrors,1000000)&&(r.mode==='advanced'||r.assistErrors===0))return {kind:'shift',id:r.id,mode:r.mode,priorityErrors:r.priorityErrors,routeErrors:r.routeErrors,assistErrors:r.assistErrors};
 return null;
}
export function recordKey(r){return r.kind+':'+r.id+(r.kind==='shift'?':'+r.mode:'')}
export function readPassport(storage){
 try{const raw=disk(storage).getItem(PASSPORT_KEY);if(!raw||raw.length>24000)return empty();const data=JSON.parse(raw);if(data?.version!==1||data.enabled!==true||!Array.isArray(data.records))return empty();const records=new Map();for(const item of data.records){const r=normalizeRecord(item);if(r)records.set(recordKey(r),r)}return {version:1,enabled:true,records:[...records.values()]}}catch{return empty()}
}
function write(data,storage){try{disk(storage).setItem(PASSPORT_KEY,JSON.stringify(data));return true}catch{return false}}
export function enablePassport(storage){const current=readPassport(storage);return current.enabled||write({...empty(),enabled:true},storage)}
export function savePassportResult(record,{enable=false}={},storage){
 const r=normalizeRecord(record);if(!r)return false;const current=readPassport(storage);if(!current.enabled&&!enable)return false;
 const records=current.records.filter(x=>recordKey(x)!==recordKey(r));records.push(r);return write({version:1,enabled:true,records},storage);
}
export function clearPassport(storage){try{disk(storage).removeItem(PASSPORT_KEY);return true}catch{return false}}
export function incidentRecord(s){return s?.done&&s.history?.length===3?normalizeRecord({kind:'incident',id:s.id,firstTry:s.firstTry,evidence:s.reviewed?.length}):null}
export function shiftRecord(s){return s?.done&&s.resolved?.length===(s.mode==='advanced'?6:4)?normalizeRecord({kind:'shift',id:s.id,mode:s.mode,priorityErrors:s.priorityErrors,routeErrors:s.routeErrors,assistErrors:s.assistErrors}):null}
export function exportPassport(storage){const p=readPassport(storage);return p.enabled?JSON.stringify({format:'keystoria-practice-passport',version:1,note:'Fictional practice records, not certification. Latest explicitly saved result per exercise.',records:p.records},null,2)+'\n':null}
