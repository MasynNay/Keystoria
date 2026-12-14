import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {DRILLS} from '../app/web/ui/tactical-rehearsal.js';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{for(const width of [390,1440]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<800,hasTouch:width<800});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto('http://127.0.0.1:8765/play/?demo=1');await p.getByRole('link',{name:'OPEN TACTICAL REHEARSAL'}).click();
 const before=await p.evaluate(()=>JSON.stringify({...localStorage}));
 for(const d of DRILLS){for(const c of d.choices){
 await p.getByRole('button',{name:'Practice '+d.title,exact:true}).click();
 await p.getByRole('button',{name:'Choose '+c.label,exact:true}).click();
 const input=p.getByLabel('Practice command',{exact:true});assert.equal(await input.evaluate(e=>e===document.activeElement),true);
 await input.fill('incorrect');await input.press('Enter');await p.getByRole('status').filter({hasText:'Command not matched'}).waitFor();
 await input.fill(c.phrase);await input.press('Enter');await p.getByRole('heading',{name:'Compare both possible outcomes'}).waitFor();
 assert.equal(await p.getByRole('region',{name:'Outcome comparison'}).getByRole('row').count(),3);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await p.getByRole('button',{name:'Choose another rehearsal'}).click();
 }}
 assert.equal(await p.evaluate(()=>JSON.stringify({...localStorage})),before);assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close()}
