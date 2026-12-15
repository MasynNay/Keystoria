import {SECTIONS,MAX_BYTES,createBackup,parseBackup,previewRestore,restoreBackup} from './player-backup.js?v=1';
import {applyPreferences,loadPreferences} from './preferences.js';
try{applyPreferences(loadPreferences())}catch{}
const $=id=>document.getElementById(id);
const make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e};
const status=(msg)=>{$('backup-status').textContent=msg};
const download=(text,name)=>{const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=make('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
function choices(root,ids,defaultChecked=true){
 root.replaceChildren();
 for(const {id,label} of SECTIONS.filter(s=>ids.includes(s.id))){
  const l=make('label'),b=make('input');b.type='checkbox';b.value=id;b.checked=defaultChecked;l.append(b,document.createTextNode(' '+label));root.append(l);
 }
}
const selected=root=>[...root.querySelectorAll('input:checked')].map(b=>b.value);
let input=null,plan=null,request=0;
function resetPreview(){plan=null;$('backup-confirm').disabled=true;$('backup-preview').replaceChildren();$('backup-apply').disabled=true;$('backup-confirm').checked=false}
function refresh(){
 resetPreview();if(!input)return;
 try{
  plan=previewRestore(input,localStorage,selected($('restore-sections')));
  for(const section of plan.sections){$('backup-preview').append(make('li',section.label+' — '+(section.replaces?'replace existing local records':'add records')))}
  if(plan.selected.includes('passport'))$('backup-preview').append(make('li','Passport saving will use the imported enabled/disabled setting.'));
  $('backup-confirm').disabled=false;
  status('Preview ready. No data has changed.');
 }catch(e){status(e.message)}
}
choices($('export-sections'),SECTIONS.map(s=>s.id));
$('backup-export').addEventListener('click',()=>{try{download(createBackup(localStorage,selected($('export-sections'))),'keystoria-player-backup.json');status('Backup prepared. Keep the file somewhere private.')}catch(e){status(e.message)}});
$('backup-file').addEventListener('change',async()=>{
 const token=++request;input=null;resetPreview();$('restore-sections').replaceChildren();
 const file=$('backup-file').files[0];if(!file){status('No backup file selected. No records changed.');return;}
 status('Validating backup file. No records changed.');
 try{if(file.size>MAX_BYTES)throw Error('Backup exceeds 256 KB.');const content=await file.text();if(token!==request)return;const data=parseBackup(content);input=content;choices($('restore-sections'),Object.keys(data.sections));refresh()}catch(e){if(token===request)status(e.message)}
});
$('restore-sections').addEventListener('change',refresh);
$('backup-confirm').addEventListener('change',()=>{$('backup-apply').disabled=!plan||!$('backup-confirm').checked});
$('backup-before').addEventListener('click',()=>{try{download(createBackup(localStorage),'keystoria-before-restore.json');status('Pre-restore backup prepared.')}catch(e){status(e.message)}});
$('backup-apply').addEventListener('click',()=>{
 if(!plan||!$('backup-confirm').checked)return;
 const result=restoreBackup(plan,localStorage);resetPreview();
 if(result.ok){input=null;$('backup-file').value='';$('restore-sections').replaceChildren();try{applyPreferences(loadPreferences())}catch{}status('Restored '+result.sections+' selected sections. Return home or reload other open Keystoria tabs.')}
 else status(result.reason+' Select the file again before retrying.');
});

// Enable static controls only after every event handler has been installed.
for(const id of ['backup-export','backup-before','backup-file'])$(id).disabled=false;
status('Ready. No records changed.');
