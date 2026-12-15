import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:width<800,hasTouch:width<800,acceptDownloads:true});
 await context.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:8765'?route.continue():route.abort('internetdisconnected'));const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8765/play/?demo=1');
 // Deliberately hold the entry module until the static document is visible.
 let releaseModule;const holdModule=new Promise(resolve=>{releaseModule=resolve});
 await page.route('**/ui/player-backup-page.js?*',async route=>{await holdModule;await route.continue()});
 try{
  const target=await page.getByRole('link',{name:'OPEN PLAYER BACKUP'}).getAttribute('href');
  await page.goto(new URL(target,page.url()).href,{waitUntil:'commit'});
  await page.getByRole('heading',{name:'Export a backup'}).waitFor();
  for(const id of ['backup-export','backup-before','backup-file','backup-confirm','backup-apply'])
   assert.equal(await page.locator('#'+id).isDisabled(),true,id+' before initialization');
  assert.match(await page.getByRole('status').innerText(),/Loading backup controls/);
 }finally{releaseModule()}

 await page.getByRole('heading',{name:'Export a backup'}).waitFor();
 await page.getByRole('status').filter({hasText:'Ready. No records changed.'}).waitFor();
 assert.equal(await page.locator('#export-sections input:checked').count(),6);
 assert.equal(await page.locator('#backup-confirm').isDisabled(),true);
 await page.evaluate(()=>{localStorage.setItem('panic.preferences.v1',JSON.stringify({theme:'signal',largerType:false,highContrast:false,reducedMotion:false}));localStorage.setItem('unrelated','unchanged')});
 const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export player backup (.json)'}).click()]);assert.equal(download.suggestedFilename(),'keystoria-player-backup.json');
 const exported=JSON.parse(await readFile(await download.path(),'utf8'));
 assert.equal(exported.format,'keystoria.player-backup');assert.equal(exported.sections.appearance.theme,'signal');
 assert.ok(!JSON.stringify(exported).includes('unrelated'));
 const data={format:'keystoria.player-backup',version:1,sections:{appearance:{theme:'midnight',largerType:true,highContrast:false,reducedMotion:true}}};
 await page.locator('#backup-file').setInputFiles({name:'backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 await page.getByRole('status').filter({hasText:'Preview ready'}).waitFor();
 assert.equal(await page.locator('#backup-apply').isDisabled(),true);
 assert.equal(await page.locator('#backup-confirm').isEnabled(),true);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('panic.preferences.v1')).theme),'signal');
 await page.locator('#backup-confirm').check();await page.locator('#backup-apply').click();await page.getByRole('status').filter({hasText:'Restored 1 selected sections'}).waitFor();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('panic.preferences.v1')).theme),'midnight');
 assert.equal(await page.evaluate(()=>localStorage.getItem('unrelated')),'unchanged');
 await page.locator('#backup-file').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});
 await page.getByRole('status').filter({hasText:'Invalid backup JSON'}).waitFor();assert.equal(await page.locator('#backup-apply').isDisabled(),true);assert.equal(await page.locator('#backup-confirm').isDisabled(),true);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));assert.deepEqual(errors,[]);await context.close();
 }
}finally{await browser.close()}
