import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {parseArgs} from 'node:util';
import {parsePack,validatePack,LIMITS} from './rehearsal-authoring.mjs';
import {renderStoryFile} from './rehearsal-editor/story-file.mjs';
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8').replace(/\r\n?/g,'\n');
const hash=value=>createHash('sha256').update(value).digest('base64');
const moduleText=name=>read('./rehearsal-editor/'+name+'.mjs');
const embedded=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const fixture=name=>parsePack(readFileSync(new URL('../docs/examples/'+name+'.json',import.meta.url)));
function bundle(page,sections){
  const js=sections.join('\n'),css=read('./rehearsal-editor/style.css');
  if(/<\/script/i.test(js)||/<\/style/i.test(css))throw Error('Unable to embed a closing script/style tag.');
  const values={SCRIPT:js,STYLE:css,SCRIPT_HASH:hash(js),STYLE_HASH:hash(css)};
  return read('./rehearsal-editor/'+page+'.html').replace(/\{\{(SCRIPT|STYLE|SCRIPT_HASH|STYLE_HASH)\}\}/g,(_,key)=>values[key]);
}
const common=()=>[moduleText('playtest'),read('./rehearsal-authoring.mjs'),moduleText('shared-ui')];
function playerTemplate(){
  return bundle('story',[...common(),'const STANDALONE=true;',moduleText('player-ui'),moduleText('story-home')]);
}
export function buildStory(pack=fixture('night-ferry-v2')){
  return renderStoryFile(playerTemplate(),pack,{validatePack,LIMITS});
}
export function buildEditor(){
  const example=fixture('rehearsal-pack-v1'),ferry=fixture('night-ferry-v2');
  if(!validatePack(example).ok||!validatePack(ferry).ok)throw Error('Built-in example is invalid.');
  return bundle('template',[...common(),moduleText('model'),moduleText('story-file'),
    'const EXAMPLE_PACK = '+embedded(example)+';','const FERRY_PACK = '+embedded(ferry)+';',
    'const PLAYER_TEMPLATE = '+embedded(playerTemplate())+';','const STANDALONE=false;',
    moduleText('player-ui'),moduleText('controller'),moduleText('studio-actions')]);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    const {values}=parseArgs({options:{out:{type:'string'},story:{type:'boolean'},file:{type:'string'}}});
    if(!values.out||values.file&&!values.story)throw Error('Usage: node scripts/build-rehearsal-editor.mjs --out file.html [--story [--file pack.json]]');
    const page=values.story?buildStory(values.file?parsePack(readFileSync(values.file)):undefined):buildEditor();
    writeFileSync(values.out,page,{flag:'wx'});
    console.log('Created '+values.out+' (standalone offline HTML).');
  }catch(e){console.error(e.message);process.exitCode=2;}
}
