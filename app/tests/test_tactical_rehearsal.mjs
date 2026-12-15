import test from 'node:test';
import assert from 'node:assert/strict';
import {DRILLS,startDrill,getDrill,risk,previewChoice,choose,revise,submit,compare,startCircuit,circuitDrill,finishCircuitStep,circuitSummary,commandHint} from '../web/ui/tactical-rehearsal.js';
test('all twelve tactical branches apply the exact effects once, no timer or persistence',()=>{
 assert.equal(DRILLS.length,6);assert.equal(new Set(DRILLS.map(d=>d.id)).size,6);
 for(const d of DRILLS){
 const initial=startDrill(d.id);assert.equal(initial.phase,'choose');assert.equal(risk(d,initial.meter),true);assert.equal(Object.isFrozen(d.choices[0].effect),true);
 assert.equal(compare(initial).length,2);
 for(const c of d.choices){
 const p=previewChoice(initial,c.id);const armed=choose(initial,c.id);assert.equal(armed.phase,'type');assert.equal(armed.meter,initial.meter);assert.equal(armed.seconds,initial.seconds);
 const wrong=submit(armed,c.phrase.toUpperCase());assert.equal(wrong.phase,'type');assert.equal(wrong.mistakes,1);assert.equal(wrong.meter,initial.meter);assert.equal(wrong.integrity,initial.integrity);assert.equal(wrong.seconds,initial.seconds);
 const done=submit(wrong,'  '+c.phrase.replaceAll(' ','  ')+'  ');assert.equal(done.phase,'done');assert.equal(done.mistakes,1);assert.equal(done.meter,p.meter);assert.equal(done.integrity,p.integrity);assert.equal(done.seconds,p.seconds);assert.equal(done.safe,p.safe);assert.equal(done.meter,Math.max(0,Math.min(100,d.start+c.effect.meter)));
 assert.equal(submit(done,c.phrase),done);assert.equal(choose(done,c.id),done);assert.equal(revise(done),done);assert.equal(Object.isFrozen(done),true);
 const changed=revise(armed);assert.equal(changed.phase,'choose');assert.equal(changed.choice,null);assert.equal(changed.meter,initial.meter);
 assert.equal(compare(done).find(x=>x.id===c.id).safe,done.safe);
 }
 assert.equal(risk(d,d.warning),true);assert.equal(risk(d,d.warning+(d.direction==='high'?-1:1)),false);
 }
});
test('invalid selection and out-of-phase input cannot change the simulation',()=>{
 assert.equal(startDrill('__proto__'),null);assert.equal(getDrill(null),null);assert.deepEqual(compare(null),[]);
 const s=startDrill('air');assert.equal(choose(s,'missing'),s);assert.equal(previewChoice(s,'missing'),null);assert.equal(submit(s,'connect reserve supply'),s);assert.equal(revise(s),s);assert.equal(submit(choose(s,'supply'),null).mistakes,0);
});
test('drills support both risk directions and meaningful tradeoffs',()=>{
 assert.equal(DRILLS.filter(d=>d.direction==='low').length,2);assert.equal(DRILLS.filter(d=>d.direction==='high').length,4);
 for(const d of DRILLS){const rows=compare(startDrill(d.id));assert.ok(rows.some(r=>r.safe));assert.notDeepEqual(rows.map(r=>r.meter)[0],rows.map(r=>r.meter)[1]);}
 assert.equal(compare(startDrill('heat'))[1].safe,false);assert.equal(compare(startDrill('habitat'))[1].safe,false);
});
test('all 64 complete circuit paths retain exactly six independent outcomes',()=>{
 for(let mask=0;mask<64;mask++){
  let circuit=startCircuit(),stable=0,corrections=0;
  for(let i=0;i<6;i++){
   const d=DRILLS[i],option=d.choices[(mask>>i)&1],s=circuitDrill(circuit);
   assert.equal(s.id,d.id);assert.equal(s.phase,'choose');assert.equal(s.meter,d.start);
   assert.equal(circuitSummary(circuit).completed,i);assert.equal(Object.isFrozen(circuit.results),true);
   assert.equal(finishCircuitStep(circuit,s),circuit);
   let typed=choose(s,option.id);typed=submit(typed,'wrong');typed=submit(typed,option.phrase);
   const predicted=previewChoice(s,option.id);
   assert.equal(finishCircuitStep(circuit,{...typed,meter:999}),circuit);
   const next=finishCircuitStep(circuit,typed);assert.equal(next.index,i+1);
   assert.equal(next.results.length,i+1);assert.equal(next.results[i].choice,option.id);assert.equal(next.results[i].safe,predicted.safe);
   assert.equal(Object.isFrozen(next.results[i]),true);assert.equal(finishCircuitStep(next,typed),next);
   assert.equal(circuit.results.length,i);stable+=Number(predicted.safe);corrections++;
   circuit=next;
  }
  assert.deepEqual(circuitSummary(circuit),{completed:6,total:6,stable,corrections,done:true});
  assert.equal(circuitDrill(circuit),null);
 }
});
test('command hints identify the first incomplete expected word without changing state',()=>{
 for(const d of DRILLS)for(const option of d.choices){
  const s=choose(startDrill(d.id),option.id),words=option.phrase.split(' ');
  assert.equal(commandHint(startDrill(d.id),''),null);
  for(let i=0;i<words.length;i++){
   assert.deepEqual(commandHint(s,words.slice(0,i).join(' ')),{kind:'word',position:i+1,total:words.length,word:words[i]});
   assert.deepEqual(commandHint(s,[...words.slice(0,i),'WRONG'].join(' ')),{kind:'word',position:i+1,total:words.length,word:words[i]});
  }
  assert.deepEqual(commandHint(s,'  '+option.phrase.replaceAll(' ','  ')+' '),{kind:'ready'});
  assert.deepEqual(commandHint(s,option.phrase+' extra'),{kind:'extra'});
  assert.equal(s.mistakes,0);assert.equal(s.phase,'type');assert.equal(commandHint(submit(s,option.phrase),''),null);
 }
});