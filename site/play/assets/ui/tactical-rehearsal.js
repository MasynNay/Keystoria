/** Untimed fictional tactical drills. Independent of room state, rankings and storage. */
const deepFreeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(deepFreeze);Object.freeze(v)}return v};
export const DRILLS=deepFreeze([
{id:'heat',title:'Thermal recovery',setting:'Observatory training simulator',meter:'Heat',direction:'high',warning:65,start:72,integrity:76,seconds:50,brief:'The cooling circuit is strained. Reduce heat while preserving enough structural integrity and reserve time.',choices:[
{id:'cool',label:'Open auxiliary cooling',effect:{meter:-34,integrity:0,seconds:-12},phrase:'open auxiliary cooling',note:'Cooling lowers heat at a reserve-time cost.'},
{id:'brace',label:'Reinforce the chassis',effect:{meter:-6,integrity:18,seconds:-8},phrase:'reinforce the chassis',note:'Reinforcement protects structure, but heat remains elevated.'}]},
{id:'signal',title:'Relay interference',setting:'Mountain relay simulator',meter:'Interference',direction:'high',warning:60,start:78,integrity:72,seconds:45,brief:'A weak emergency signal needs a stable path. Compare the two recovery plans.',choices:[
{id:'shield',label:'Shield receiver',effect:{meter:-36,integrity:0,seconds:-13},phrase:'shield the training receiver',note:'The shield lowers interference.'},
{id:'route',label:'Route through backup',effect:{meter:-24,integrity:-8,seconds:8},phrase:'route through backup',note:'The backup saves reserve time but strains equipment.'}]},
{id:'air',title:'Air reserve',setting:'Submerged training chamber',meter:'Air reserve',direction:'low',warning:35,start:24,integrity:69,seconds:50,brief:'The reserve is low. Unlike heat, higher air reserve is safer.',choices:[
{id:'supply',label:'Connect reserve supply',effect:{meter:38,integrity:0,seconds:-14},phrase:'connect reserve supply',note:'The reserve rises above the warning threshold.'},
{id:'seal',label:'Seal leaking compartment',effect:{meter:18,integrity:12,seconds:-8},phrase:'seal training compartment',note:'Sealing improves both structure and air reserve.'}]},
{id:'habitat',title:'Habitat stability',setting:'Botanical training greenhouse',meter:'Imbalance',direction:'high',warning:63,start:81,integrity:66,seconds:42,brief:'The habitat needs circulation and structural protection. Every choice has a cost.',choices:[
{id:'flow',label:'Restore water circulation',effect:{meter:-40,integrity:0,seconds:-15},phrase:'restore training circulation',note:'Circulation reduces imbalance sharply.'},
{id:'support',label:'Support nursery frame',effect:{meter:-15,integrity:22,seconds:-9},phrase:'support nursery frame',note:'The nursery is stronger, but imbalance stays high.'}]},
{id:'charge',title:'Power reserve',setting:'Station training module',meter:'Charge',direction:'low',warning:30,start:18,integrity:80,seconds:40,brief:'The station has low power. Recover charge without exhausting reserve time.',choices:[
{id:'charge',label:'Connect reserve battery',effect:{meter:42,integrity:-6,seconds:-10},phrase:'connect reserve battery',note:'Power rises with a small integrity cost.'},
{id:'shed',label:'Shed nonessential load',effect:{meter:21,integrity:0,seconds:5},phrase:'shed nonessential load',note:'The reduced load saves reserve time.'}]},
{id:'sync',title:'Network synchronization',setting:'Concord training hub',meter:'Desynchronization',direction:'high',warning:64,start:89,integrity:63,seconds:46,brief:'Independent channels must remain available while the training network recovers.',choices:[
{id:'align',label:'Align practice coupler',effect:{meter:-43,integrity:0,seconds:-16},phrase:'align practice coupler',note:'The channels align at a reserve-time cost.'},
{id:'fallback',label:'Reinforce fallback routes',effect:{meter:-27,integrity:19,seconds:-10},phrase:'reinforce training fallback',note:'Fallback paths stabilize and the frame is reinforced.'}]}
]);
const find=id=>DRILLS.find(d=>d.id===id);
const clamp=(n,max=100)=>Math.max(0,Math.min(max,n));
const state=(s)=>Object.freeze(s);
export function startDrill(id){const d=find(id);return d?state({id,phase:'choose',choice:null,mistakes:0,meter:d.start,integrity:d.integrity,seconds:d.seconds}):null}
export function getDrill(s){return find(s?.id)??null}
export function risk(d,meter){return d.direction==='high'?meter>=d.warning:meter<=d.warning}
export function previewChoice(s,id){const d=getDrill(s),c=d?.choices.find(x=>x.id===id);if(!c||s.phase!=='choose')return null;const meter=clamp(s.meter+c.effect.meter),integrity=clamp(s.integrity+c.effect.integrity),seconds=clamp(s.seconds+c.effect.seconds,999);return state({meter,integrity,seconds,warning:risk(d,meter),safe:!risk(d,meter)&&integrity>0&&seconds>0})}
export function choose(s,id){if(!previewChoice(s,id))return s;return state({...s,phase:'type',choice:id})}
export function revise(s){return s?.phase==='type'?state({...s,phase:'choose',choice:null}):s}
export function submit(s,value){const d=getDrill(s);if(!d||s.phase!=='type'||typeof value!=='string')return s;const c=d.choices.find(x=>x.id===s.choice);if(!c)return s;
 if(value.trim().replace(/\s+/g,' ')!==c.phrase)return state({...s,mistakes:s.mistakes+1});
 const result=previewChoice({...s,phase:'choose'},c.id);
 return state({...s,...result,phase:'done',note:c.note});
}
export function compare(s){const d=getDrill(s);return d?d.choices.map(c=>({id:c.id,label:c.label,...previewChoice({...startDrill(d.id),phase:'choose'},c.id)})):[]}

/** Optional guided session: six independent exercises, no persistent records. */
export function startCircuit(){return deepFreeze({index:0,results:[]})}
export function circuitDrill(c){return c&&Number.isInteger(c.index)&&c.index>=0&&c.index<DRILLS.length&&Array.isArray(c.results)&&c.results.length===c.index?startDrill(DRILLS[c.index].id):null}
export function finishCircuitStep(c,s){
 const initial=circuitDrill(c);
 if(!initial||s?.phase!=='done'||s.id!==initial.id||!Number.isSafeInteger(s.mistakes)||s.mistakes<0)return c;
 const expected=previewChoice(initial,s.choice);
 if(!expected||['meter','integrity','seconds','warning','safe'].some(k=>expected[k]!==s[k]))return c;
 return deepFreeze({index:c.index+1,results:[...c.results,{id:s.id,choice:s.choice,mistakes:s.mistakes,...expected}]});
}
export function circuitSummary(c){
 if(!c||!Array.isArray(c.results))return null;
 return Object.freeze({completed:c.results.length,total:DRILLS.length,stable:c.results.filter(r=>r.safe).length,corrections:c.results.reduce((n,r)=>n+r.mistakes,0),done:c.results.length===DRILLS.length});
}
/** The hint describes an expected word, never stores or echoes typed input. */
export function commandHint(s,value=''){
 const d=getDrill(s);if(!d||s.phase!=='type'||typeof value!=='string')return null;
 const c=d.choices.find(x=>x.id===s.choice);if(!c)return null;
 const expected=c.phrase.split(' '),actual=value.trim().split(/\s+/).filter(Boolean);
 let i=0;while(i<expected.length&&actual[i]===expected[i])i++;
 if(i===expected.length)return Object.freeze({kind:actual.length===i?'ready':'extra'});
 return Object.freeze({kind:'word',position:i+1,total:expected.length,word:expected[i]});
}
