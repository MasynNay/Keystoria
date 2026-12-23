import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import * as core from './rehearsal-authoring.mjs';
import {createPlaytest,routeStats} from './rehearsal-editor/playtest.mjs';
import {buildEditor,buildStory} from './build-rehearsal-editor.mjs';
const story=core.parsePack(readFileSync(new URL('../docs/examples/night-ferry-v2.json',import.meta.url)));
const basic=core.parsePack(readFileSync(new URL('../docs/examples/rehearsal-pack-v1.json',import.meta.url)));
const run=()=>createPlaytest(story,'pack',0,core);
const play=(s,i)=>{const phrase=s.view().drill.choices[i].phrase;s.choose(i);assert.equal(s.submit(phrase),true);s.advance();};
const script=html=>html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const data=html=>JSON.parse(html.match(/<script type="application\/json" id="story-data">([\s\S]*?)<\/script>/)[1]);
const hash=value=>createHash('sha256').update(value).digest('base64');
test('file export preserves v1 and v2 packs and excludes editor and unrelated content',()=>{
  for(const pack of [basic,story]){
    const html=buildStory(pack);
    assert.deepEqual(data(html),pack);assert.equal(html,buildStory(pack));
    assert.doesNotMatch(html,/createEditor\(|id="drill-list"|id="export"|EXAMPLE_PACK|FERRY_PACK|@@STORY_DATA@@/);
    assert.ok(!html.includes(pack===basic?'Glasswater':'Frostline refuge'));
    assert.equal(script(html),script(buildStory()));
  }
});
test('standalone output keeps user text in data and handles replacement metacharacters literally',()=>{
  const copy=structuredClone(story);
  copy.drills[0].title='L’île & "$&" $1 $\' $'+'\u0060 @@STORY_DATA@@';
  const html=buildStory(copy);
  assert.deepEqual(data(html),copy);assert.equal(script(html),script(buildStory()));
  copy.drills[0].title='</script><script>unexpected()</script>';assert.throws(()=>buildStory(copy),/validation/);
  copy.drills[0].title='Clean';copy.drills[0].choices[0].next=1;assert.throws(()=>buildStory(copy),/validation/);
});
test('both generated apps have executable, independently hashed, offline-only scripts and styles',()=>{
  for(const html of [buildEditor(),buildStory()]){
    const js=script(html),css=html.match(/<style>([\s\S]*?)<\/style>/)[1];
    const check=spawnSync(process.execPath,['--input-type=module','--check'],{input:js,encoding:'utf8'});
    assert.equal(check.status,0,check.stderr);
    assert.ok(html.includes("script-src 'sha256-"+hash(js)+"'"));
    assert.ok(html.includes("style-src 'sha256-"+hash(css)+"'"));
    assert.match(html,/connect-src 'none'/);
    assert.doesNotMatch(js,/\.innerHTML\s*=|\bfetch\s*\(|\blocalStorage\b|\bsessionStorage\b|\beval\s*\(/);
  }
});
test('path statistics count distinct decisions across splits, joins and early endings',()=>{
  assert.deepEqual(routeStats(story,core.nextIndex),{min:4,max:4,sequences:16,choices:12});
  const copy=structuredClone(story);copy.drills[1].choices[0].next='end';
  assert.ok(core.validatePack(copy).ok);
  assert.deepEqual(routeStats(copy,core.nextIndex),{min:2,max:4,sequences:13,choices:12});
  const linear={format:core.FORMAT,drills:Array(32).fill(basic.drills[0])};
  assert.deepEqual(routeStats(linear,core.nextIndex),{min:32,max:32,sequences:4294967296,choices:64});
});
test('review rewind replaces only the changed suffix and never counts the same choice twice',()=>{
  const s=run();assert.throws(()=>s.rewind(0));
  for(let i=0;i<4;i++)play(s,0);
  const original=s.view();assert.equal(original.explored,4);
  for(const index of [-1,4,1.5,'2'])assert.throws(()=>s.rewind(index));
  s.rewind(1);assert.equal(s.view().index,1);assert.deepEqual(s.view().history,original.history.slice(0,1));
  assert.deepEqual(s.view().seen,[true,false]);assert.equal(s.view().suggested,1);
  play(s,1);assert.equal(s.view().index,4);play(s,1);play(s,1);
  assert.equal(s.view().explored,7);assert.equal(s.view().history.length,4);
  assert.deepEqual(s.view().history.map(r=>r.index),[0,1,4,5]);
  s.rewind(3);play(s,1);assert.equal(s.view().explored,7);
  s.restart();assert.equal(s.view().explored,7);assert.equal(s.view().history.length,0);
  assert.equal(run().view().explored,0);
});
test('recommended routes exhaust all twelve options without dead ends',()=>{
  const s=run();let loops=0;
  while(s.view().explored<12){
    const start=s.view().explored;
    while(s.view().phase!=='finished'){play(s,s.view().suggested??0);}
    assert.ok(s.view().explored>start);assert.ok(++loops<=12);s.restart();
  }
  assert.equal(s.view().suggested,null);assert.equal(s.view().total,12);
});
test('a single scene tracks only two outcomes and never includes uncommitted retries',()=>{
  const s=createPlaytest(story,'single',2,core);
  s.choose(0);s.submit(story.drills[2].choices[0].phrase);s.retry();
  assert.equal(s.view().explored,0);play(s,1);s.rewind(0);assert.equal(s.view().suggested,0);
  play(s,0);assert.equal(s.view().explored,2);assert.equal(s.view().total,2);
});
