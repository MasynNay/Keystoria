import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {DRILLS} from '../app/web/ui/tactical-rehearsal.js';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{for(const width of [320,390,1440]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<800,hasTouch:width<800,reducedMotion:'reduce'});
 await ctx.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:8765'?route.continue():route.abort('internetdisconnected'));
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 if(width===320)await p.addInitScript(()=>{if(location.origin==='http://127.0.0.1:8765')localStorage.setItem('panic.preferences.v1',JSON.stringify({theme:'midnight',largerType:true,highContrast:true,reducedMotion:true}))});
 await p.goto('http://127.0.0.1:8765/play/?demo=1');await p.getByRole('link',{name:'OPEN TACTICAL REHEARSAL'}).click();
 await p.getByRole('heading',{name:'Choose a rehearsal',exact:true}).waitFor();
 if(width===320){assert.equal(await p.locator('body').getAttribute('data-ui-theme'),'midnight');assert.equal(await p.locator('body').evaluate(e=>['larger-type','high-contrast','reduce-motion'].every(c=>e.classList.contains(c))),true)}
 const before=await p.evaluate(()=>JSON.stringify({...localStorage}));
 if(width!==320)for(const d of DRILLS){for(const c of d.choices){
 await p.getByRole('button',{name:'Practice '+d.title,exact:true}).click();
 await p.getByRole('button',{name:'Choose '+c.label,exact:true}).click();
 const input=p.getByLabel('Practice command',{exact:true});assert.equal(await input.evaluate(e=>e===document.activeElement),true);
 await input.fill('incorrect');await input.press('Enter');await p.getByRole('status').filter({hasText:'Command not matched'}).waitFor();
 await input.fill(c.phrase);await input.press('Enter');await p.getByRole('heading',{name:'Compare both possible outcomes'}).waitFor();
 assert.equal(await p.getByRole('region',{name:'Outcome comparison'}).getByRole('row').count(),3);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await p.getByRole('button',{name:'Choose another rehearsal'}).click();
 }}
 await p.getByRole('button',{name:'Start guided circuit',exact:true}).focus();await p.keyboard.press('Enter');
 for(const [i,d] of DRILLS.entries()){
  assert.equal(await p.getByRole('progressbar',{name:'Circuit progress'}).getAttribute('value'),String(i));
  const option=d.choices[i%2];
  const preview=p.getByText('Preview '+option.label+' outcome',{exact:true});await preview.focus();await p.keyboard.press('Enter');
  assert.equal(await preview.evaluate(e=>e.parentElement.open),true);
  const choose=p.getByRole('button',{name:'Choose '+option.label,exact:true});await choose.focus();await p.keyboard.press('Enter');
  const input=p.getByLabel('Practice command',{exact:true});
  const hint=p.getByRole('button',{name:'Show next word hint',exact:true});await hint.focus();await p.keyboard.press('Enter');
  await p.getByRole('status').filter({hasText:'Word 1 of'}).waitFor();
  assert.equal(await input.evaluate(e=>e===document.activeElement),true);
  await input.fill(option.phrase);await input.press('Enter');
  await p.getByRole('heading',{name:'Compare both possible outcomes'}).waitFor();
  if(i===0){await p.getByRole('button',{name:'Try again',exact:true}).click();assert.equal(await p.getByRole('progressbar',{name:'Circuit progress'}).getAttribute('value'),'0');await p.getByRole('button',{name:'Choose '+option.label,exact:true}).click();await input.fill(option.phrase);await input.press('Enter')}
  const advance=p.getByRole('button',{name:i===5?'Finish circuit':'Next rehearsal',exact:true});await advance.focus();await p.keyboard.press('Enter');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 }
 await p.getByRole('heading',{name:'Circuit complete',exact:true}).waitFor();
 assert.match(await p.locator('#rehearsal-content').innerText(),/6 of 6 rehearsals completed/);
 assert.equal(await p.locator('#rehearsal-content ol li').count(),6);
 await p.getByRole('button',{name:'Return to rehearsal menu'}).click();
 await p.getByRole('button',{name:'Start guided circuit'}).click();
 await p.getByRole('button',{name:'Exit circuit (discard session)'}).click();
 await p.getByRole('heading',{name:'Choose a rehearsal'}).waitFor();
 assert.equal(await p.evaluate(()=>JSON.stringify({...localStorage})),before);assert.deepEqual(errors,[]);await ctx.close();
}}finally{await browser.close()}
