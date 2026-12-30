import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {FORMAT,LIMITS,parsePack,validatePack} from './rehearsal-authoring.mjs';
import {DRILLS,startDrill,previewChoice,choose,submit,compare} from '../app/web/ui/tactical-rehearsal.js';
const examplePath=fileURLToPath(new URL('../docs/examples/rehearsal-pack-v1.json',import.meta.url));
const cli=fileURLToPath(new URL('./validate-rehearsal-pack.mjs',import.meta.url));
const fixture=parsePack(readFileSync(examplePath));
const fresh=()=>structuredClone(fixture);
const single=()=>({format:FORMAT,drills:[structuredClone(fixture.drills[0])]});
const checkError=(mutate,code)=>{const pack=fresh();mutate(pack);const report=validatePack(pack);assert.equal(report.ok,false);assert.equal(report.previews.length,0);assert.ok(report.errors.some(e=>e.code===code),JSON.stringify(report.errors));};
const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',timeout:10000});
const withFile=(data,fn)=>{const dir=mkdtempSync(join(tmpdir(),'keystoria-rehearsal-'));try{const path=join(dir,'pack.json');writeFileSync(path,data);return fn(path);}finally{rmSync(dir,{recursive:true,force:true});}};

test('all six shipped drills validate, and all twelve previews match shipped engine exactly',()=>{
  const result=validatePack({format:FORMAT,drills:DRILLS});
  assert.equal(result.ok,true);assert.equal(result.warnings.length,0);assert.equal(result.previews.length,6);
  let count=0;
  for(const d of DRILLS){
    const initial=startDrill(d.id);
    const report=result.previews.find(p=>p.id===d.id);
    assert.deepEqual(report.choices,compare(initial));
    for(const c of d.choices){
      const {id,label,...prediction}=report.choices.find(p=>p.id===c.id);
      assert.deepEqual(prediction,previewChoice(initial,c.id));
      const typed=submit(choose(initial,c.id),c.phrase);
      for(const [key,value] of Object.entries(prediction))assert.equal(typed[key],value,d.id+'/'+c.id+'/'+key);
      count++;
    }
  }
  assert.equal(count,12);
});
test('local and hosted rehearsal engines are byte-identical',()=>{
  assert.deepEqual(readFileSync(new URL('../app/web/ui/tactical-rehearsal.js',import.meta.url)),
    readFileSync(new URL('../site/play/assets/ui/tactical-rehearsal.js',import.meta.url)));
});
test('four original example drills have eight distinct outcomes, stable alternatives and no balance warnings',()=>{
  const result=validatePack(fixture);
  assert.equal(result.ok,true);assert.equal(result.warnings.length,0);
  assert.equal(result.previews.length,4);assert.equal(result.previews.flatMap(d=>d.choices).length,8);
  assert.equal(new Set(fixture.drills.map(d=>d.id)).size,4);
  assert.ok(result.previews.every(d=>d.choices.some(c=>c.safe)));
  assert.equal(result.previews.find(d=>d.id==='canopy').choices[1].safe,false);
  assert.deepEqual(result.previews.find(d=>d.id==='frost').choices[0],{id:'thermal-bank',label:'Activate thermal bank',meter:44,integrity:60,seconds:34,warning:false,safe:true});
  assert.deepEqual(validatePack(fresh()),result);
});
test('validation does not change input or retain references to authored content',()=>{
  const input=fresh(),before=JSON.stringify(input),report=validatePack(input);
  assert.equal(JSON.stringify(input),before);report.previews[0].choices[0].meter=0;
  assert.equal(JSON.stringify(input),before);
  input.drills[0].title='Changed';
  assert.equal(report.previews[0].title,'Frostline refuge');
});
test('unknown versions, fields and invalid object/array shapes fail closed',()=>{
  for(const p of [null,[],1,'pack',{}, {format:FORMAT,drills:[]},{format:FORMAT,drills:new Array(33).fill(null)}]){
    assert.equal(validatePack(p).ok,false);
  }
  checkError(p=>p.format='v2','version');
  checkError(p=>p.metadata='surprise','unknown-field');
  checkError(p=>delete p.drills[0].brief,'required');
  checkError(p=>p.drills[0].choices.pop(),'length');
  checkError(p=>p.drills[0].choices[0].effect.other=1,'unknown-field');
  checkError(p=>p.drills[0].choices[0]=null,'type');
  checkError(p=>p.drills[0].choices[0].effect=[],'type');
  checkError(p=>p.drills[0]=JSON.parse('{"__proto__":{"polluted":true}}'),'unknown-field');
  assert.equal({}.polluted,undefined);
});
test('reject duplicate drill IDs/titles, choice IDs/labels and global practice phrases',()=>{
  checkError(p=>p.drills[1].id=p.drills[0].id,'duplicate-id');
  checkError(p=>p.drills[1].title=p.drills[0].title.toUpperCase(),'duplicate-title');
  checkError(p=>p.drills[0].choices[1].id=p.drills[0].choices[0].id,'duplicate-choice');
  checkError(p=>p.drills[0].choices[1].label=p.drills[0].choices[0].label.toUpperCase(),'duplicate-label');
  checkError(p=>p.drills[1].choices[0].phrase=p.drills[0].choices[0].phrase,'duplicate-phrase');
});
test('reject malformed IDs, markup, controls, oversized text and non-word command syntax',()=>{
  for(const id of ['','Upper','space id','a'.repeat(33),'../../path'])checkError(p=>p.drills[0].id=id,'id');
  for(const title of ['',' trim ', '<script>', 'bad\nline','bad\x1b[31m','bad\u202e','bad\u200d','bad\u2028','x'.repeat(65)])checkError(p=>p.drills[0].title=title,'text');
  for(const phrase of ['single','UPPER CASE','two  spaces','type; echo','run $(thing)','path /tmp','x '.repeat(81)+'y','line\nbreak'])checkError(p=>p.drills[0].choices[0].phrase=phrase,'phrase');
});
test('numeric fields require safe integers, bounds and supported direction',()=>{
  for(const [field,value] of [['warning',0],['warning',100],['start',101],['start',-1],['integrity',0],['seconds',1000],['seconds',1.3],['seconds','40'],['start',Infinity],['start',NaN],['start',true]]){
    checkError(p=>p.drills[0][field]=value,'range');
  }
  checkError(p=>p.drills[0].direction='sideways','direction');
  for(const [k,v] of [['meter',101],['meter',-101],['integrity',-101],['seconds',1000],['seconds',-1000],['integrity',false],['meter',0.5]])checkError(p=>p.drills[0].choices[0].effect[k]=v,'range');
});
test('high and low threshold equality is a warning, clamping works and exhaustion is never safe',()=>{
  const high=single(),d=high.drills[0];d.start=65;d.choices[0].effect={meter:0,integrity:100,seconds:999};d.choices[1].effect={meter:-100,integrity:0,seconds:0};
  let result=validatePack(high);assert.equal(result.ok,true);
  assert.deepEqual(result.previews[0].choices.map(c=>[c.meter,c.integrity,c.seconds,c.warning,c.safe]),[[65,100,999,true,false],[0,68,52,false,true]]);
  const low=single(),ld=low.drills[0];ld.direction='low';ld.warning=35;ld.start=35;ld.choices[0].effect={meter:0,integrity:-100,seconds:-999};ld.choices[1].effect={meter:100,integrity:0,seconds:0};
  result=validatePack(low);assert.equal(result.ok,true);
  assert.deepEqual(result.previews[0].choices.map(c=>[c.meter,c.integrity,c.seconds,c.warning,c.safe]),[[35,0,0,true,false],[100,68,52,false,true]]);
  assert.ok(result.warnings.some(w=>w.code==='depleted'));
});
test('reject already-safe initial state, all-failure packs and identical clamped outcomes',()=>{
  checkError(p=>p.drills[0].start=10,'initial-risk');
  checkError(p=>p.drills[0].choices.forEach(c=>{c.effect.meter=0;}),'no-recovery');
  checkError(p=>p.drills[0].choices.forEach(c=>{c.effect.seconds=-999;}),'no-recovery');
  checkError(p=>p.drills[0].choices.forEach(c=>{c.effect.integrity=-100;}),'no-recovery');
  checkError(p=>{p.drills[0].choices[0].effect={meter:-100,integrity:100,seconds:999};p.drills[0].choices[1].effect={meter:-99,integrity:99,seconds:998};},'identical-outcomes');
});
test('dominant choice warning does not imply invalidity, strict CLI rejects warnings',()=>{
  const pack=single();pack.drills[0].choices[0].effect={meter:-70,integrity:20,seconds:10};pack.drills[0].choices[1].effect={meter:-25,integrity:0,seconds:0};
  const report=validatePack(pack);
  assert.equal(report.ok,true);assert.ok(report.warnings.some(w=>w.code==='dominant-choice'));
  withFile(JSON.stringify(pack),path=>{
    assert.equal(run('--file',path).status,0);
    const strict=run('--file',path,'--strict','--json');assert.equal(strict.status,1);assert.equal(JSON.parse(strict.stdout).ok,true);
  });
});
test('UTF-8 parser rejects malformed, oversized and invalid byte input',()=>{
  assert.deepEqual(parsePack(Buffer.from(JSON.stringify(fixture))),fixture);
  assert.throws(()=>parsePack('not bytes'),/128 KiB/);
  assert.throws(()=>parsePack(new Uint8Array(LIMITS.bytes+1)),/128 KiB/);
  assert.throws(()=>parsePack(Uint8Array.of(0xff,0xfe)),/UTF-8/);
  assert.throws(()=>parsePack(Buffer.from('{broken')),/parsed/);
});
test('CLI is read-only, output machine-readable, exit statuses distinguish input and validation',()=>{
  const good=run('--builtin','--json','--strict');assert.equal(good.status,0);assert.equal(JSON.parse(good.stdout).previews.length,6);
  assert.equal(run('--file',examplePath,'--strict').status,0);
  assert.equal(run('--help').status,0);
  for(const args of [[],['--builtin','--file',examplePath],['--no-such-argument']])assert.equal(run(...args).status,2);
  withFile('{"format":"bad","drills":[]}',path=>{
    const before=readFileSync(path),res=run('--file',path,'--json');
    assert.equal(res.status,1);assert.equal(JSON.parse(res.stdout).ok,false);assert.deepEqual(readFileSync(path),before);
  });
  for(const data of [Buffer.alloc(LIMITS.bytes+1,32),Buffer.from([0xff]),'{oops']){
    withFile(data,path=>assert.equal(run('--file',path).status,2));
  }
});
