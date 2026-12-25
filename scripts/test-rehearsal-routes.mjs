import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as core from './rehearsal-authoring.mjs';
import {createPlaytest} from './rehearsal-editor/playtest.mjs';
import {createEditor} from './rehearsal-editor/model.mjs';
import {DRILLS,choose,submit,startDrill} from '../app/web/ui/tactical-rehearsal.js';
const load=name=>core.parsePack(readFileSync(new URL('../docs/examples/'+name+'.json',import.meta.url)));
const story=load('night-ferry-v2'),original=load('rehearsal-pack-v1');
const run=(p=story,mode='pack',i=0)=>createPlaytest(p,mode,i,core);
function finish(session,i){
  const c=session.view().drill.choices[i];
  session.choose(i);assert.ok(session.submit(c.phrase));session.advance();
}
test('all sixteen ferry sequences have four stages and the intended destinations',()=>{
  const seen=new Set();
  for(let n=0;n<16;n++){
    const s=run(),path=[0,n&1?2:1,n&2?4:3,5];
    for(let i=0;i<4;i++){
      const choice=(n>>i)&1;
      assert.equal(s.view().index,path[i]);
      assert.equal(s.view().phase,'choose');
      const c=story.drills[path[i]].choices[choice];s.choose(choice);
      assert.equal(s.submit(' '+c.phrase.replaceAll(' ','   ')+' '),true);
      assert.equal(s.view().nextTitle,story.drills[path[i+1]]?.title??null);
      assert.equal(s.view().history.length,i);
      s.advance();
    }
    assert.equal(s.view().phase,'finished');
    assert.deepEqual(s.view().history.map(r=>r.index),path);
    seen.add(s.view().history.map(r=>r.choice).join(''));
    assert.throws(()=>s.advance());s.restart();assert.equal(s.view().index,0);assert.equal(s.view().history.length,0);
  }
  assert.equal(seen.size,16);
});
test('single rehearsal ignores all destinations and restarts on selection',()=>{
  for(const [i,d] of story.drills.entries())for(const branch of [0,1]){
    const s=run(story,'single',i);finish(s,branch);
    assert.equal(s.view().phase,'finished');assert.equal(s.view().history[0].note,d.choices[branch].note);
    s.restart();assert.equal(s.view().index,i);
  }
});
test('all 64 legacy six-drill runs match shipped submission outcomes',()=>{
  const p={format:core.FORMAT,drills:DRILLS};
  for(let n=0;n<64;n++){
    const s=run(p);
    for(const [i,d] of DRILLS.entries()){
      const branch=(n>>i)&1,c=d.choices[branch];
      const expected=submit(choose(startDrill(d.id),c.id),c.phrase);
      finish(s,branch);
      const actual=s.view().history.at(-1).outcome;
      for(const key of ['meter','integrity','seconds','safe','warning'])assert.equal(actual[key],expected[key]);
    }
    assert.equal(s.view().phase,'finished');
  }
});
test('case, whitespace, hinting, extra words, retries, stale actions and privacy',()=>{
  const s=run();
  assert.throws(()=>s.submit('x'));assert.throws(()=>s.choose(2));s.choose(0);
  assert.throws(()=>s.choose(1));assert.throws(()=>s.submit(null));assert.throws(()=>s.hint('x'.repeat(161)));
  assert.equal(s.hint('light  the').word,'ridge');
  assert.equal(s.hint('light the ridge lanterns extra').kind,'extra');
  assert.equal(s.hint('light the ridge lanterns').kind,'ready');
  assert.equal(s.submit('Light the ridge lanterns'),false);
  assert.equal(s.submit('PRIVATE TYPED VALUE'),false);
  assert.equal(JSON.stringify(s.view()).includes('PRIVATE TYPED VALUE'),false);
  s.revise();s.choose(1);assert.equal(s.submit('follow the bell across the river'),true);
  assert.equal(s.view().corrections,2);assert.equal(s.view().hints,3);
  assert.throws(()=>s.submit('duplicate'));assert.throws(()=>s.revise());
  s.retry();assert.equal(s.view().history.length,0);assert.equal(s.view().corrections,0);assert.equal(s.view().hints,0);
  finish(s,0);assert.equal(s.view().index,1);assert.equal(s.view().history.length,1);assert.throws(()=>s.advance());
});
test('mutating the editor, source or view cannot rewrite the playtest or committed history',()=>{
  const p=structuredClone(story),e=createEditor(p,core),s=run(e.snapshot().pack);
  e.edit('drill','title','Changed draft');p.drills[0].title='Changed source';
  const snapshot=s.view();snapshot.drill.title='Changed view';snapshot.drill.choices[0].next='end';
  finish(s,0);assert.equal(s.view().index,1);assert.equal(s.view().history[0].title,story.drills[0].title);
  s.view().history[0].outcome.meter=999;assert.equal(s.view().history[0].outcome.meter,45);
  assert.equal(e.snapshot().dirty,true);assert.equal(e.snapshot().pack.drills[0].title,'Changed draft');
});
test('invalid destinations and unreachable nodes prevent import and play',()=>{
  for(const bad of [0,-1,1,1.5,7,'2','start',false,null,[],{}]){
    const p=structuredClone(story);p.drills[0].choices[0].next=bad;
    const r=core.validatePack(p);assert.equal(r.ok,false);assert.equal(r.previews.length,0);
    assert.ok(r.errors.some(e=>e.code==='route'));assert.throws(()=>run(p));
  }
  const e=createEditor(original,core),p=structuredClone(story);
  p.drills[0].choices[0].next=3;
  const report=core.validatePack(p);assert.ok(report.errors.some(x=>x.code==='unreachable'));
  assert.throws(()=>e.replace(p));assert.deepEqual(e.snapshot().pack,original);
  const missing=structuredClone(story);delete missing.drills[2].choices[1].next;
  assert.equal(core.validatePack(missing).ok,false);
  const old=structuredClone(original);old.drills[0].choices[0].next=2;
  assert.equal(core.validatePack(old).ok,false);
  assert.throws(()=>run(story,'single',-1));assert.throws(()=>run(story,'fake'));
});
test('route authoring upgrades only on demand, preserves v1 and round trips exactly',()=>{
  const e=createEditor(original,core);e.route(0,'next');assert.deepEqual(JSON.parse(e.exportText()),original);
  e.route(1,3);assert.equal(e.snapshot().pack.format,core.ROUTED_FORMAT);
  assert.equal(e.report().ok,true);const bytes=Buffer.from(e.exportText());const next=e.parseImport(bytes);
  assert.deepEqual(next,e.snapshot().pack);
  const s=run(next);finish(s,1);assert.equal(s.view().index,2);finish(s,0);finish(s,1);assert.equal(s.view().phase,'finished');
  e.route(1,'end');const short=run(e.snapshot().pack);finish(short,1);assert.equal(short.view().phase,'finished');
  for(const bad of [1,0,-1,5,'3',2.2])assert.throws(()=>e.route(0,bad));assert.throws(()=>e.route(2,'end'));
});
test('forward links follow reordering and deleted targets revert to next in order',()=>{
  const e=createEditor(story,core);e.select(1);e.move(1);
  assert.equal(e.report().ok,true);assert.deepEqual(e.snapshot().pack.drills[0].choices.map(c=>c.next),[3,2]);
  e.remove();assert.deepEqual(e.snapshot().pack.drills[0].choices.map(c=>c.next),['next',2]);
  assert.equal(e.report().ok,true);e.add();assert.equal(e.snapshot().pack.drills.at(-1).choices[1].next,'next');
  const b=createEditor(story,core);b.select(1);b.move(-1);
  assert.equal(b.report().ok,false);assert.throws(()=>b.exportText());b.move(1);assert.equal(b.report().ok,true);
});
test('maximum linear pack terminates in 32 steps with no recursion',()=>{
  const p={format:core.ROUTED_FORMAT,drills:[]};
  for(let i=0;i<32;i++){
    const d=structuredClone(original.drills[0]);d.id='stage-'+i;d.title='Stage '+i;
    for(const c of d.choices){c.next='next';c.phrase+=' '+String.fromCharCode(97+i%26)+(i>=26?'extra':'');}
    p.drills.push(d);
  }
  const s=run(p);for(let i=0;i<32;i++)finish(s,i%2);
  assert.equal(s.view().phase,'finished');assert.equal(s.view().history.length,32);
});
