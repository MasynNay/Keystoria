import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AUTOMATED} from './release-readiness.mjs';
const marker='docs/RELEASE-CANDIDATE.md';
const files=['pages','server-security-qa','local-install-qa','release-package-qa','mobile-qa','themes-qa','lyric-recovery-qa','numpad-qa','vocabulary-qa'];
test('candidate marker triggers every release gate for a push to main and PR review',()=>{
 assert.equal(files.length,AUTOMATED.length);
 for(const [i,file] of files.entries()){
  const source=readFileSync(new URL('../.github/workflows/'+file+'.yml',import.meta.url),'utf8');
  assert.equal(source.split('\n')[0],'name: '+AUTOMATED[i].name,file);
  const header=source.split('\npermissions:')[0];
  const push=header.match(/^  push:\n((?:    .*\n|\n)*)/m)?.[1];
  const pr=header.match(/^  pull_request:\n((?:    .*\n|\n)*)/m)?.[1];
  assert.ok(push&&pr,file+' event');
  assert.match(push,/branches: \[[^\]\n]*\bmain\b[^\]\n]*\]/,file+' main');
  for(const trigger of [push,pr]){
   if(file==='pages')assert.ok(!trigger.includes('paths:'),'Pages remains unconditional on main');
   else assert.ok(trigger.includes("'"+marker+"'"),file+' candidate path');
  }
  assert.match(header,/^  workflow_dispatch:/m,file+' manual dispatch');
 }
});
test('candidate marker and notes are explicitly nonpublishing',()=>{
 const candidate=readFileSync(new URL('../docs/RELEASE-CANDIDATE.md',import.meta.url),'utf8');
 assert.match(candidate,/Candidate only/);assert.match(candidate,/not authorization to publish/i);
 assert.match(candidate,/Manual acceptance/);
});
