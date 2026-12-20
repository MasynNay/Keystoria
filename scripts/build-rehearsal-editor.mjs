import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {parsePack,validatePack} from './rehearsal-authoring.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const hash=value=>createHash('sha256').update(value).digest('base64');
export function buildEditor(){
  const example=parsePack(readFileSync(new URL('../docs/examples/rehearsal-pack-v1.json',import.meta.url)));
  if(!validatePack(example).ok)throw Error('Built-in authoring example is invalid.');
  const ferry=parsePack(readFileSync(new URL('../docs/examples/night-ferry-v2.json',import.meta.url)));
  if(!validatePack(ferry).ok)throw Error('The Last Ferry is invalid.');
  const js=[read('./rehearsal-editor/playtest.mjs'),read('./rehearsal-authoring.mjs'),read('./rehearsal-editor/model.mjs'),
    'const EXAMPLE_PACK = '+JSON.stringify(example).replace(/</g,'\\u003c')+';','const FERRY_PACK = '+JSON.stringify(ferry).replace(/</g,'\\u003c')+';',
    read('./rehearsal-editor/controller.mjs'),read('./rehearsal-editor/player-ui.mjs')].join('\n');
  const css=read('./rehearsal-editor/style.css');
  if(/<\/script/i.test(js)||/<\/style/i.test(css))throw Error('Unable to embed a closing script/style tag.');
  const values={SCRIPT:js,STYLE:css,SCRIPT_HASH:hash(js),STYLE_HASH:hash(css)};
  const template=read('./rehearsal-editor/template.html');
  return template.replace(/\{\{(SCRIPT|STYLE|SCRIPT_HASH|STYLE_HASH)\}\}/g,(_,key)=>values[key]);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const {values}=parseArgs({options:{out:{type:'string'}}});
    if(!values.out)throw Error('Usage: node scripts/build-rehearsal-editor.mjs --out rehearsal-studio.html');
    writeFileSync(values.out,buildEditor(),{flag:'wx'});
    console.log('Created '+values.out+' (standalone offline HTML).');
  }catch(e){console.error(e.message);process.exitCode=2;}
}
