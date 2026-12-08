import { TECHNICAL_PACKS } from '../web/ui/technical-packs.js';
import { exportSpeedResults, parseSpeedHistoryExport } from '../web/ui/speed-insights.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PACKS, createWordStream, scoreSpeedRun, readSpeedHistory, saveSpeedResult } from '../web/ui/speed-engine.js';
import { speedTemplate } from '../web/ui/speed-view.js';

const careerPacks=['legal','education','government','healthcare','finance','hospitality'];
globalThis.localStorage={getItem(){return null},setItem(){}};

test('Six professional vocabulary packs extend, not replace, core Speed Lab',()=>{
 assert.deepEqual(Object.keys(PACKS).filter(id=>PACKS[id].professional),careerPacks);
 for(const id of ['everyday','technology','numpad','atmosphere'])assert.ok(PACKS[id]);
 assert.equal(PACKS.numpad.words.length,0);
});

for(const id of careerPacks){
 test(id+' uses varied, non-sensitive, single-word practice tokens',()=>{
  const pack=PACKS[id];
  assert.ok(pack.professional);
  assert.ok(pack.description.length>15);
  assert.ok(pack.words.length>=55,'at least 55 curated terms');
  assert.ok(new Set(pack.words).size>=55,'avoid repetitive drills');
  assert.ok(pack.words.every(word=>/^[a-z]+$/.test(word)),'no numbers, emails, names or punctuation');
  const stream=createWordStream(id,16,()=>0.5);
  assert.equal(stream.split(' ').length,16);
  assert.ok(stream.split(' ').every(word=>pack.words.includes(word)));
  assert.equal(createWordStream(id,3,()=>0),Array(3).fill(pack.words[0]).join(' '));
  assert.equal(createWordStream(id,1,()=>0.999),pack.words.at(-1));
 });
}

test('Grouped categories are keyboard-accessible and retain selected state',()=>{
 const session={pack:'government',seconds:30,status:'idle',reference:'permit council',typed:'',startedAt:null,keystrokes:0,result:null};
 const html=speedTemplate(session,()=>'<header>Test</header>');
 assert.match(html,/CORE DRILLS/);
 assert.match(html,/WORKPLACE DRILLS/);
 assert.match(html,/role="group" aria-label="Workplace practice categories"/);
 for(const id of careerPacks)assert.match(html,new RegExp('data-pack="'+id+'"'));
 assert.match(html,/data-pack="government"[^>]*aria-pressed="true"/);
 assert.match(html,/data-pack="numpad"/);
});

test('Workplace scoring and local saved history use the original WPM path',()=>{
 const storage={data:null,getItem(){return this.data},setItem(key,value){this.data=value}};
 const result=scoreSpeedRun('permit review','permit review',30,13);
 assert.equal(result.accuracy,100);
 assert.equal(result.wpm,5);
 saveSpeedResult({...result,pack:'government',seconds:30},storage);
 const history=readSpeedHistory(storage);
 assert.equal(history.length,1);
 assert.equal(history[0].pack,'government');
 assert.equal(history[0].wpm,result.wpm);
 const html=speedTemplate({pack:'government',seconds:30,status:'complete',reference:'permit review',typed:'permit review',result},()=>'<header>Test</header>');
 assert.match(html,/WPM/);
 assert.match(html,/GOVERNMENT/);
 assert.doesNotMatch(html,/id="speed-wpm">\d+<\/strong><small>CPM/);
});

const keyboardPacks=['home-row','top-row','bottom-row','shift-keys','symbols','mixed-numbers'];
test('six keyboard packs are distinct from professional and core categories',()=>{
 assert.deepEqual(Object.keys(PACKS).filter(id=>PACKS[id].keyboard),keyboardPacks);
 const patterns={'home-row':/^[asdfghjkl]+$/,'top-row':/^[qwertyuiop]+$/,'bottom-row':/^[zxcvbnm]+$/};
 for(const id of keyboardPacks){
  const pack=PACKS[id];
  assert.ok(!pack.professional);
  assert.ok(new Set(pack.words).size>=30);
  assert.ok(pack.words.every(word=>/^[\x21-\x7e]+$/.test(word)&&word.length<=12));
  if(patterns[id])assert.ok(pack.words.every(word=>patterns[id].test(word)));
  const stream=createWordStream(id,20,()=>0.5);
  assert.equal(stream.split(' ').length,20);
  assert.ok(stream.split(' ').every(word=>pack.words.includes(word)));
  assert.equal(scoreSpeedRun(stream,stream,30).accuracy,100);
 }
 for(const [id,alphabet] of Object.entries({'home-row':'asdfghjkl','top-row':'qwertyuiop','bottom-row':'zxcvbnm','shift-keys':'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz','symbols':'!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~','mixed-numbers':'0123456789'})){
  for(const ch of alphabet)assert.ok(PACKS[id].words.some(word=>word.includes(ch)),id+' covers '+ch);
 }
 const html=speedTemplate({pack:'symbols',seconds:30,status:'idle',reference:'<> []',typed:''},()=>'<header>Test</header>');
 assert.match(html,/aria-label="Keyboard practice categories"/);
 assert.match(html,/data-pack="symbols"[^>]*aria-pressed="true"/);
 assert.match(html,/SYMBOLS &amp; PUNCTUATION/);
});

const specialtyIds=['it-support','network-fundamentals','windows-admin','linux-admin','security-basics','cloud-devops'];
test('technical specialties preserve category boundaries and have original concept notes',()=>{
 assert.deepEqual(Object.keys(PACKS).filter(id=>PACKS[id].technical),specialtyIds);
 for(const id of specialtyIds){
  const p=TECHNICAL_PACKS[id];
  // Browser cache-version query strings create distinct ESM instances in Node.
  // Compare the complete exported content, not object identity across modules.
  assert.deepEqual(PACKS[id],p);
  assert.ok(Object.isFrozen(PACKS[id]));
  assert.ok(Object.isFrozen(PACKS[id].words));
  assert.ok(Object.isFrozen(PACKS[id].concepts));
  assert.ok(PACKS[id].concepts.every(Object.isFrozen));
  assert.ok(!p.professional&&!p.keyboard);
  assert.ok(p.words.length>=60);
  assert.equal(new Set(p.words).size,p.words.length);
  assert.ok(p.words.every(w=>/^[a-z][a-z0-9]*$/.test(w)),id+' valid technical tokens including ext4');
  assert.equal(p.concepts.length,6);
  assert.equal(new Set(p.concepts.map(c=>c.term)).size,6);
  for(const c of p.concepts){assert.ok(p.words.includes(c.term),id+' '+c.term);assert.ok(c.definition.length>20);}
  const stream=createWordStream(id,700,()=>.73);
  assert.equal(stream.split(' ').length,700);
  assert.ok(stream.split(' ').every(w=>p.words.includes(w)));
  assert.equal(scoreSpeedRun(stream,stream,60).accuracy,100);
  assert.equal(createWordStream(id,1,()=>0),p.words[0]);
  assert.equal(createWordStream(id,1,()=>.999),p.words.at(-1));
  const html=speedTemplate({pack:id,seconds:30,status:'idle',reference:stream,typed:''},()=>'<header>Test</header>');
  assert.match(html,/aria-label="IT specialty practice categories"/);
  assert.match(html,new RegExp('data-pack="'+id+'"[^>]*aria-pressed="true"'));
  assert.match(html,/aria-label="IT concept notes"/);
  assert.match(html,/not official certification questions/);
 }
 assert.equal(createWordStream('__proto__',1,()=>0),PACKS.everyday.words[0]);
});

test('all specialty results can be exported and imported without altering category identity',()=>{
 const records=specialtyIds.map(pack=>({pack,seconds:60,wpm:40,accuracy:97,practiceMode:'standard-exact'}));
 const exported=exportSpeedResults(records,new Date('2026-01-01T00:00:00Z'));
 assert.deepEqual(parseSpeedHistoryExport(JSON.stringify(exported)),records);
});
