import assert from 'node:assert/strict';
import test from 'node:test';
import {AUTOMATED,MANUAL,blankManual,evaluate,markdown} from './release-readiness.mjs';
const commit='a'.repeat(40),old='b'.repeat(40),now=new Date('2026-12-15T12:00:00Z');
const runs=AUTOMATED.map((g,i)=>({id:100+i,name:g.name,head_sha:commit,head_branch:'main',event:'push',run_number:1,run_attempt:1,status:'completed',conclusion:'success'}));
const pack=runs.find(r=>r.name==='Validate Local Release Candidate');
const artifacts=[{id:987,name:'keystoria-local-candidate-'+commit,expired:false,expires_at:'2026-12-20T00:00:00Z',size_in_bytes:1000,workflow_run:{id:pack.id,head_sha:commit}}];
const manual=blankManual(commit);manual.checks=manual.checks.map(c=>({...c,status:'passed',date:'2026-12-14',environment:'Test fixture only',notes:'Synthetic pass for evaluator unit testing'}));
const check=(overrides={})=>evaluate({commit,runs,artifacts,manual,now,...overrides});
test('every required gate and current artifact plus manual attestation are necessary',()=>{
 assert.equal(AUTOMATED.length,9);assert.equal(MANUAL.length,8);
 assert.equal(check().ready,true);assert.match(markdown(check()),/Human release authorization/);
 for(const r of runs){const result=check({runs:runs.filter(x=>x!==r)});assert.equal(result.ready,false);assert.equal(result.automatic.find(g=>g.name===r.name).state,'missing')}
 for(const c of manual.checks){assert.equal(check({manual:{...manual,checks:manual.checks.filter(x=>x!==c)}}).ready,false)}
});
test('reject stale commit, PR, branch, cancelled, failed or running evidence',()=>{
 for(const mutation of [{head_sha:old},{event:'pull_request'},{head_branch:'feature'},{conclusion:'cancelled'},{conclusion:'failure'},{conclusion:'skipped'},{status:'in_progress',conclusion:null}]){
  const result=check({runs:runs.map((r,i)=>i===0?{...r,...mutation}:r)});assert.equal(result.ready,false);assert.notEqual(result.automatic[0].state,'passed');
 }
 assert.equal(check({runs:runs.map(r=>({...r,event:'workflow_dispatch'}))}).ready,true);
});
test('latest run and rerun attempt override earlier success',()=>{
 for(const extra of [{run_number:2,run_attempt:1},{run_number:1,run_attempt:2}]){
  const r={...runs[0],...extra,status:'completed',conclusion:'failure'};assert.equal(check({runs:[...runs,r]}).automatic[0].state,'failed');
 }
 assert.equal(check({runs:[...runs,{...runs[0],head_sha:old,run_number:999,conclusion:'failure'}]}).ready,true);
});
test('missing, expired or mismatched artifacts fail the gate',()=>{
 for(const a of [{expired:true},{expires_at:'2026-12-14T00:00:00Z'},{name:'keystoria-local-candidate-'+old},{workflow_run:{id:999,head_sha:commit}},{workflow_run:{id:pack.id,head_sha:old}},{size_in_bytes:0}]){
  assert.equal(check({artifacts:[{...artifacts[0],...a}]}).artifact.state,'missing');
 }
 assert.equal(check({artifacts:[]}).ready,false);
});
test('manual records are revision bound and require explicit complete attestation',()=>{
 assert.equal(check({manual:blankManual(commit)}).ready,false);assert.equal(check({manual:{...manual,commit:old}}).ready,false);
 for(const mutation of [{status:'failed'},{status:'pending'},{date:'2027-01-01'},{date:'2026-02-30'},{environment:''},{notes:''}]){
  assert.equal(check({manual:{...manual,checks:manual.checks.map((c,i)=>i===0?{...c,...mutation}:c)}}).ready,false);
 }
 assert.equal(check({manual:{...manual,checks:[...manual.checks,manual.checks[0]]}}).ready,false);
 assert.throws(()=>blankManual('short'));assert.throws(()=>evaluate({commit,runs:null,artifacts:[],now}));
 assert.match(markdown(check({manual:null})),/NOT READY/);
});