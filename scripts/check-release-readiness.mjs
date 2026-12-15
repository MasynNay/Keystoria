import {readFileSync,writeFileSync} from 'node:fs';
import {parseArgs} from 'node:util';
import {blankManual,evaluate,markdown} from './release-readiness.mjs';
try{
 const {values:v}=parseArgs({options:{commit:{type:'string'},runs:{type:'string'},artifacts:{type:'string'},manual:{type:'string'},out:{type:'string'},template:{type:'boolean'}}});
 if(v.template){
  const json=JSON.stringify(blankManual(v.commit),null,2)+'\n';
  if(v.out)writeFileSync(v.out,json,{flag:'wx'});else process.stdout.write(json);
 }else{
  const read=p=>JSON.parse(readFileSync(p,'utf8'));
  const runs=v.runs?read(v.runs):[],artifacts=v.artifacts?read(v.artifacts):[];
  const report=evaluate({commit:v.commit,runs:Array.isArray(runs)?runs:runs.workflow_runs,artifacts:Array.isArray(artifacts)?artifacts:artifacts.artifacts,manual:v.manual?read(v.manual):null});
  const result=markdown(report);if(v.out)writeFileSync(v.out,result,{flag:'wx'});else process.stdout.write(result);
  if(!report.ready)process.exitCode=1;
 }
}catch(e){console.error(e.message);process.exitCode=2;}
