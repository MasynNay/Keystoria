import assert from 'node:assert/strict';
import test from 'node:test';
import {createBackup,parseBackup,previewRestore,restoreBackup,SECTIONS,FORMAT,MAX_BYTES} from '../web/ui/player-backup.js';
import {LESSONS} from '../web/ui/lessons.js';
import {recordResult,readCareer,readHistory} from '../web/ui/progression.js';
import {readPassport} from '../web/ui/skills-passport.js';
const store=(entries=[])=>{const map=new Map(entries);return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)}};
const file=sections=>JSON.stringify({format:FORMAT,version:1,sections});
const appearance={theme:'midnight',largerType:true,highContrast:false,reducedMotion:true};
const speed=[{pack:'technology',seconds:30,wpm:55,accuracy:98,at:'2026-01-01T00:00:00.000Z'}];
const lyrics=[{title:'Original demo',artist:'Keystoria',date:'2026-01-01T00:00:00.000Z',wpm:45,accuracy:96,points:200,skipped:1}];
const passport={version:1,enabled:true,records:[{kind:'incident',id:'endpoint',firstTry:3,evidence:6}]};
const academy={badges:{linux:true},checkpoints:{linux:{index:1,answered:false,errors:0,order:LESSONS.linux.commands.map((_,i)=>i)}}};
function sample(){const s=store();recordResult({phase:'won',runId:'test-run',mission:'concord_beacon',difficulty:'standard',players:[],finalScore:321,finalGrade:'A'},s);
 for(const [k,v] of Object.entries({'panic.lessons.v1':academy.badges,'keystoria.academy.checkpoints.v1':academy.checkpoints,'panic.speed.results.v1':speed,'panic.lyric.history':lyrics,'keystoria.passport.v1':passport,'panic.preferences.v1':appearance}))s.setItem(k,JSON.stringify(v));
 s.setItem('panic.best.concord_beacon','321');s.setItem('session-secret','never-export');return s}
test('six-section cross-device round trip and private fields excluded',()=>{
 const source=sample();const json=createBackup(source),data=parseBackup(json);assert.equal(Object.keys(data.sections).length,6);assert.ok(!json.includes('never-export'));const target=store([['session-secret','leave-alone']]);const plan=previewRestore(json,target);assert.equal(target.map.size,1);assert.equal(restoreBackup(plan,target).ok,true);assert.deepEqual(parseBackup(createBackup(target)),data);assert.equal(target.getItem('session-secret'),'leave-alone');assert.equal(readCareer(target).mastery.concord_beacon.standard,'A');assert.equal(readHistory(target).length,1);assert.equal(readPassport(target).records.length,1);
});
test('selective replace preserves excluded sections and unknown keys',()=>{
 const source=sample(),target=sample();target.setItem('panic.best.station','99');target.setItem('panic.speed.results.v1','[]');const before=target.getItem('panic.career.v1');
 const plan=previewRestore(createBackup(source),target,['speed']);assert.equal(plan.sections.length,1);assert.equal(restoreBackup(plan,target).ok,true);assert.equal(target.getItem('panic.career.v1'),before);assert.equal(target.getItem('panic.best.station'),'99');assert.deepEqual(JSON.parse(target.getItem('panic.speed.results.v1')),speed);
 const p=previewRestore(createBackup(source,['campaign']),target);assert.equal(restoreBackup(p,target).ok,true);assert.equal(target.getItem('panic.best.station'),null);
});
test('invalid inputs rejected before writes',()=>{
 const bad=['{','[]',JSON.stringify({format:FORMAT,version:2,sections:{speed}}),file({}),file({unknown:[]}),file({speed:[{...speed[0],accuracy:101}]}),file({lyrics:[{...lyrics[0],date:'invalid'}]}),file({passport:{...passport,enabled:false}}),file({passport:{...passport,records:[...passport.records,...passport.records]}}),file({academy:{...academy,checkpoints:{linux:{...academy.checkpoints.linux,order:[0,0]}}}}),file({appearance:{...appearance,theme:'bogus'}}),JSON.stringify({format:FORMAT,version:1,sections:JSON.parse('{"__proto__":{}}')}),' '.repeat(MAX_BYTES+1)];
 const data=parseBackup(createBackup(sample()));bad.push(file({campaign:{...data.sections.campaign,career:{...data.sections.campaign.career,wins:999}}}));
 const target=sample(),before=[...target.map];for(const input of bad){assert.throws(()=>previewRestore(input,target));assert.deepEqual([...target.map],before)}
});
test('stale preview refuses to overwrite newer progress',()=>{
 const target=sample(),plan=previewRestore(file({speed}),target);target.setItem('panic.speed.results.v1','[]');assert.equal(restoreBackup(plan,target).ok,false);assert.equal(target.getItem('panic.speed.results.v1'),'[]');
});
test('rollback retains original values on any one write failure',()=>{
 const input=createBackup(sample());const original=store([['panic.career.v1','{"runs":0,"wins":0}'],['panic.best.station','99'],['panic.preferences.v1',JSON.stringify({...appearance,theme:'signal'})],['unrelated','safe']]);const count=Object.keys(previewRestore(input,original).before).length;
 for(let i=1;i<=count;i++){const target=store(original.map),before=Object.fromEntries(target.map),plan=previewRestore(input,target);let writes=0;const set=target.setItem,remove=target.removeItem;target.setItem=(k,v)=>{if(++writes===i)throw Error('quota');set(k,v)};target.removeItem=k=>{if(++writes===i)throw Error('quota');remove(k)};
 const result=restoreBackup(plan,target);assert.equal(result.ok,false);assert.equal(result.rollback,true);assert.deepEqual(Object.fromEntries(target.map),before)}
});
test('persistent rollback failure is explicitly reported',()=>{
 const target=store([['panic.lessons.v1','{}'],['keystoria.academy.checkpoints.v1','{}']]);const p=previewRestore(file({academy}),target);let n=0;const set=target.setItem;target.setItem=(k,v)=>{if(++n>1)throw Error('storage');set(k,v)};assert.deepEqual(restoreBackup(p,target),{ok:false,reason:'Restore failed and rollback was incomplete. Use your pre-restore backup.',rollback:false});
});
test('legacy story progress migrates and excluded media metadata is stripped',()=>{
 const s=store([['panic.history.v1',JSON.stringify([{runId:'legacy',mission:'station',won:true,score:100}])],['panic.lyric.history',JSON.stringify([{...lyrics[0],videoId:'private-media',id:'track-id',typed:'private-text'}])]]);
 const result=parseBackup(createBackup(s));assert.equal(result.sections.campaign.career.runs,1);assert.deepEqual(result.sections.campaign.career.seenRunIds,['legacy']);assert.deepEqual(result.sections.lyrics,lyrics);assert.ok(!JSON.stringify(result).includes('private'));
});
test('off passport cannot be re-enabled implicitly by unselected restore',()=>{
 const target=store();assert.equal(restoreBackup(previewRestore(file({passport,appearance}),target,['appearance']),target).ok,true);assert.equal(readPassport(target).enabled,false);
 assert.equal(restoreBackup(previewRestore(file({passport}),target),target).ok,true);assert.equal(readPassport(target).enabled,true);
});
