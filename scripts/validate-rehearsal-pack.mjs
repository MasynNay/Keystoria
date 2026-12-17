import {open} from 'node:fs/promises';
import {parseArgs} from 'node:util';
import {FORMAT,LIMITS,parsePack,validatePack} from './rehearsal-authoring.mjs';
import {DRILLS} from '../app/web/ui/tactical-rehearsal.js';
async function readBounded(path){
  const file=await open(path,'r');
  try{
    const meta=await file.stat();
    if(!meta.isFile()||meta.size>LIMITS.bytes)throw new Error('Input must be a regular JSON file no larger than 128 KiB.');
    const buffer=Buffer.alloc(LIMITS.bytes+1);
    // Loop so a short read cannot silently truncate a regular file.
    let length=0;
    while(length<buffer.length){
      const {bytesRead}=await file.read(buffer,length,buffer.length-length,null);
      if(!bytesRead)break;
      length+=bytesRead;
    }
    return buffer.subarray(0,length);
  }finally{await file.close();}
}
function human(result){
  const lines=[result.ok?'VALID REHEARSAL PACK':'INVALID REHEARSAL PACK'];
  for(const e of result.errors)lines.push('ERROR '+e.path+' ['+e.code+']: '+e.message);
  for(const w of result.warnings)lines.push('WARNING '+w.path+' ['+w.code+']: '+w.message);
  for(const d of result.previews){
    lines.push('',''+d.title+' ('+d.id+')',d.meter+': '+d.start.meter+' / 100 · Integrity '+d.start.integrity+' · Reserve '+d.start.seconds+' s');
    for(const c of d.choices)lines.push('  '+c.label+': '+c.meter+' · Integrity '+c.integrity+' · Reserve '+c.seconds+' s · '+(c.safe?'STABLE':'WARNING'));
  }
  return lines.join('\n');
}
try{
  const {values}=parseArgs({options:{file:{type:'string'},builtin:{type:'boolean'},json:{type:'boolean'},strict:{type:'boolean'},help:{type:'boolean'}}});
  if(values.help){console.log('Usage: node scripts/validate-rehearsal-pack.mjs (--builtin | --file pack.json) [--json] [--strict]');}
  else{
    if(Boolean(values.file)===Boolean(values.builtin))throw new Error('Choose exactly one source: --builtin or --file pack.json.');
    const pack=values.builtin?{format:FORMAT,drills:DRILLS}:parsePack(await readBounded(values.file));
    const result=validatePack(pack);
    console.log(values.json?JSON.stringify(result,null,2):human(result));
    if(!result.ok||(values.strict&&result.warnings.length))process.exitCode=1;
  }
}catch(error){console.error('Rehearsal authoring: '+error.message);process.exitCode=2;}
