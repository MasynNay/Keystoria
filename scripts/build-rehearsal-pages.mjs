import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {buildEditor,buildStory} from './build-rehearsal-editor.mjs';

// Only the two first-party pages get site navigation. Exports stay self-contained.
function hosted(html,other,label,download){
  if(!html.includes('<main>'))throw Error('Missing page landmark');
  const nav=`<nav class="site-nav" aria-label="Keystoria" hidden>
<a href="../">← Home</a>
<a href="../${other}/">${label}</a>
<a href="index.html" download="Keystoria-${download}.html">Download for offline use</a>
</nav>`;
  return html.replace('<main>',()=>'<main>\n'+nav);
}
export function buildPages(){
  return [
    ['last-ferry',hosted(buildStory(),'studio','Open Studio','The-Last-Ferry')],
    ['studio',hosted(buildEditor(),'last-ferry','Play The Last Ferry','Rehearsal-Studio')]
  ];
}
export function syncPages(check=true){
  for(const [name,content] of buildPages()){
    const dir=new URL('../site/'+name+'/',import.meta.url);
    const path=new URL('index.html',dir);
    if(check){
      if(readFileSync(path,'utf8').replace(/\r\n/g,'\n')!==content)
        throw Error('Stale '+name+' page. Run node scripts/build-rehearsal-pages.mjs to rebuild.');
    }else{
      mkdirSync(dir,{recursive:true});writeFileSync(path,content);
    }
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2);
  if(args.length>1||args.length===1&&args[0]!=='--check')throw Error('Expected no options or --check');
  syncPages(args.length===1);
}
