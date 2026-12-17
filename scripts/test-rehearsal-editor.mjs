import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {FORMAT,LIMITS,parsePack,validatePack} from './rehearsal-authoring.mjs';
import {createEditor} from './rehearsal-editor/model.mjs';
import {buildEditor} from './build-rehearsal-editor.mjs';
const example=parsePack(readFileSync(new URL('../docs/examples/rehearsal-pack-v1.json',import.meta.url)));
const create=()=>createEditor(example,{FORMAT,LIMITS,parsePack,validatePack});
const pack=e=>e.snapshot().pack;
const hash=s=>createHash('sha256').update(s).digest('base64');
test('starts with all four validated examples; no mutable references escape',()=>{
  const e=create();assert.equal(e.snapshot().selected,0);assert.equal(e.snapshot().dirty,false);assert.equal(e.report().previews.length,4);
  const s=e.snapshot();s.pack.drills[0].title='mutation';
  assert.equal(pack(e).drills[0].title,example.drills[0].title);
  assert.deepEqual(pack(e),example);
  assert.notStrictEqual(pack(e),example);
});
test('edits recompute actual validator results and bad inputs block all previews and export',()=>{
  const e=create(),initial=e.report().previews[0].choices[0].meter;
  e.edit('effect','meter','-50',0);assert.notEqual(e.report().previews[0].choices[0].meter,initial);
  e.edit('drill','warning','');assert.equal(pack(e).drills[0].warning,null);
  assert.equal(e.report().ok,false);assert.deepEqual(e.report().previews,[]);assert.throws(()=>e.exportText(),/validation errors/);
  e.edit('drill','warning','65');assert.equal(e.report().ok,true);
  assert.equal(e.snapshot().dirty,true);
  e.edit('drill','warning','1e2');assert.equal(e.report().ok,false);
});
test('selection and ordering preserve edits, bounds, and pack order',()=>{
  const e=create();e.select(2);const item=pack(e).drills[2].id;
  e.edit('drill','title','Canopy test');e.move(-1);assert.equal(e.snapshot().selected,1);
  assert.equal(pack(e).drills[1].id,item);assert.equal(pack(e).drills[1].title,'Canopy test');
  e.select(0);assert.throws(()=>e.move(-1));assert.throws(()=>e.move(0));assert.throws(()=>e.select(99));
  e.select(3);assert.throws(()=>e.move(1));
});
test('add creates intentionally unfinished draft, remove selects neighbor, maximum and minimum enforced',()=>{
  const e=create();e.add();assert.equal(e.snapshot().selected,4);assert.equal(pack(e).drills.length,5);assert.equal(e.report().ok,false);assert.throws(()=>e.exportText());
  e.remove();assert.equal(e.snapshot().selected,3);assert.equal(e.report().ok,true);
  while(pack(e).drills.length<LIMITS.drills)e.add();assert.throws(()=>e.add(),/32/);
  while(pack(e).drills.length>1)e.remove();assert.throws(()=>e.remove(),/at least one/);
});
test('unknown fields, object injection attempts and choice bounds do not mutate draft',()=>{
  const e=create();const before=pack(e);
  for(const args of [['drill','__proto__','x'],['choice','effect','bad',0],['effect','meter','-2',2],['drill','title',{}],['other','title','bad']])assert.throws(()=>e.edit(...args));
  assert.deepEqual(pack(e),before);assert.equal({}.polluted,undefined);
});
test('invalid import is atomic, valid import can replace and reset baseline',()=>{
  const e=create();e.edit('drill','title','Edited');const before=e.snapshot();
  assert.throws(()=>e.parseImport(Uint8Array.of(0xff)),/UTF-8/);
  assert.throws(()=>e.parseImport(new Uint8Array(LIMITS.bytes+1)),/128/);
  assert.throws(()=>e.parseImport(Buffer.from('{"format":"invalid","drills":[]}')),/rejected/);
  assert.throws(()=>e.replace({format:FORMAT,drills:[]}),/rejected/);
  assert.deepEqual(e.snapshot(),before);
  const imported=e.parseImport(Buffer.from(JSON.stringify(example)));e.replace(imported);imported.drills[0].id='mutated';
  assert.deepEqual(pack(e),example);assert.equal(e.snapshot().dirty,false);
});
test('warnings require explicit acknowledgement, reset on any edit and never change schema',()=>{
  const e=create();e.edit('effect','meter','-70',0);e.edit('effect','integrity','20',0);e.edit('effect','seconds','10',0);
  const r=e.report();assert.equal(r.ok,true);assert.ok(r.warnings.some(w=>w.code==='dominant-choice'));
  assert.throws(()=>e.exportText(),/acknowledge/);e.acknowledge(true);
  const exported=e.exportText();assert.deepEqual(JSON.parse(exported),pack(e));assert.equal(validatePack(JSON.parse(exported)).ok,true);
  e.edit('drill','title','Another title');assert.equal(e.snapshot().acknowledged,false);assert.throws(()=>e.exportText(),/acknowledge/);
});
test('download acknowledgement only accepts current serialized snapshot',()=>{
  const e=create();e.edit('drill','title','Edited');const text=e.exportText();e.edit('drill','title','Changed again');
  assert.throws(()=>e.markExported(text),/changed/);assert.equal(e.snapshot().dirty,true);
  e.markExported(e.exportText());assert.equal(e.snapshot().dirty,false);
});
test('creator builder is deterministic, embeds both sources and exact content security policy hashes',()=>{
  const html=buildEditor();assert.equal(html,buildEditor());
  const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1],style=html.match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.ok(html.includes("script-src 'sha256-"+hash(script)+"'"));assert.ok(html.includes("style-src 'sha256-"+hash(style)+"'"));
  assert.match(html,/connect-src 'none'/);assert.doesNotMatch(html,/\{\{(?:SCRIPT|STYLE)(?:_HASH)?\}\}/);
  assert.ok(script.includes('export function validatePack('));assert.ok(script.includes('export function createEditor('));assert.ok(script.includes('const EXAMPLE_PACK'));
  assert.doesNotMatch(script,/\.innerHTML\s*=|\bfetch\s*\(|\beval\s*\(|\blocalStorage\b|\bsessionStorage\b/);
  assert.doesNotMatch(html,/<script[^>]*\bsrc=|<link[^>]*\bhref=/i);
});
test('builder never silently overwrites output',()=>{
  const dir=mkdtempSync(join(tmpdir(),'rehearsal-editor-'));
  try{
    const path=join(dir,'studio.html'),cli=fileURLToPath(new URL('./build-rehearsal-editor.mjs',import.meta.url));
    const run=()=>spawnSync(process.execPath,[cli,'--out',path],{encoding:'utf8',timeout:10000});
    assert.equal(run().status,0);const before=readFileSync(path);assert.equal(run().status,2);assert.deepEqual(readFileSync(path),before);
  }finally{rmSync(dir,{recursive:true,force:true});}
});
