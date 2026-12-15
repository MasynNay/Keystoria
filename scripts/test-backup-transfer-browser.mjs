import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {populateBackupFixture} from './backup-fixture.mjs';
import {parseBackup} from '../app/web/ui/player-backup.js';

const base='http://127.0.0.1:8765',url=base+'/play/assets/player-backup.html';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const errors=[];
async function profile(width){
 const context=await browser.newContext({viewport:{width,height:844},isMobile:width<800,hasTouch:width<800,acceptDownloads:true});
 await context.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort('internetdisconnected'));
 const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(url);
 await page.getByRole('status').filter({hasText:'Ready. No records changed.'}).waitFor();
 return {context,page};
}
async function download(page){
 const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export player backup (.json)'}).click()]);
 assert.equal(file.suggestedFilename(),'keystoria-player-backup.json');
 return await readFile(await file.path());
}
async function selectFile(page,bytes){
 await page.locator('#backup-file').setInputFiles({name:'transfer.json',mimeType:'application/json',buffer:bytes});
 await page.getByRole('status').filter({hasText:'Preview ready'}).waitFor();
}
async function apply(page,count){
 await page.locator('#backup-confirm').check();
 await page.locator('#backup-apply').click();
 await page.getByRole('status').filter({hasText:'Restored '+count+' selected sections'}).waitFor();
}
const storage=page=>page.evaluate(()=>({...localStorage}));
try{
 const source=await profile(1440);
 // Seed synthetic records using the actual shipped browser progression engine.
 await source.page.evaluate(async fixtureSource=>{
  const {recordResult}=await import('./ui/progression.js?v=0.3.0');
  const {LESSONS}=await import('./ui/lessons.js');
  // Test-only fixture function supplied by this repository's own test module.
  const seed=new Function('return ('+fixtureSource+')')();
  seed(localStorage,recordResult,LESSONS);
 },populateBackupFixture.toString());
 const bytes=await download(source.page),data=parseBackup(bytes.toString('utf8'));
 assert.equal(Object.keys(data.sections).length,6);
 assert.ok(!bytes.toString().includes('must-not-export'));
 assert.equal(data.sections.campaign.career.mastery.concord_beacon.standard,'A');
 assert.equal(data.sections.campaign.bests.concord_beacon,321);
 assert.equal(data.sections.passport.records.length,1);
 await source.context.close();
 for(const width of [390,1440]){
  const {context,page}=await profile(width);
  assert.deepEqual(await storage(page),{});
  await page.evaluate(()=>localStorage.setItem('qa-unrelated','keep-target'));
  await selectFile(page,bytes);
  assert.deepEqual(await storage(page),{'qa-unrelated':'keep-target'});
  assert.equal(await page.locator('#restore-sections input:checked').count(),6);
  assert.equal(await page.locator('#backup-apply').isDisabled(),true);
  // Restore five sections, deliberately omit passport consent.
  await page.locator('#restore-sections input[value="passport"]').uncheck();
  await apply(page,5);
  assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.passport.v1')),null);
  const subset=parseBackup((await download(page)).toString('utf8'));
  const {passport,...expected}=data.sections;
  assert.deepEqual(subset.sections,expected);
  // Re-open the exact same downloaded file; select only the passport section.
  await selectFile(page,bytes);
  for(const id of Object.keys(expected))await page.locator('#restore-sections input[value="'+id+'"]').uncheck();
  const before=await storage(page);
  await apply(page,1);
  const after=await storage(page);
  for(const [key,value] of Object.entries(before))assert.equal(after[key],value,key);
  assert.equal(after['qa-unrelated'],'keep-target');
  const complete=parseBackup((await download(page)).toString('utf8'));
  assert.deepEqual(complete,data);
  // Stale preview must refuse to overwrite a newer record.
  await selectFile(page,bytes);
  await page.evaluate(()=>localStorage.setItem('panic.best.concord_beacon','999'));
  const stale=await storage(page);
  await page.locator('#backup-confirm').check();await page.locator('#backup-apply').click();
  await page.getByRole('status').filter({hasText:'Local progress changed'}).waitFor();
  assert.deepEqual(await storage(page),stale);
  assert.equal(await page.locator('#backup-apply').isDisabled(),true);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await context.close();
 }
 assert.deepEqual(errors,[]);
 console.log('PASS: real six-section download, fresh mobile/desktop profile transfer, selective consent and stale preview');
}finally{await browser.close()}
