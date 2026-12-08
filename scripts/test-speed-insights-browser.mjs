import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const errors=[];
try {
 for(const width of [390,1440]){
  const mobile=width<800;
  const context=await browser.newContext({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile,acceptDownloads:true});
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/play/',{waitUntil:'domcontentloaded'});
  await page.locator('#app .brand-name').waitFor();
  const welcome=page.locator('.welcome-continue');
  if(await welcome.count()&&await welcome.isVisible())await welcome.click();
  await page.locator('[data-action="speed-open"]').first().click();
  const insight=page.locator('#speed-practice-insights');
  const input=page.locator('#speed-input');
  assert.equal(await insight.getAttribute('data-matches'),'0','new visitors have no comparable progress yet');
  assert.equal(await page.locator('#speed-saved-focus-plan').getAttribute('data-saved'),'false');
  assert.equal(await page.locator('#speed-guided-activity').getAttribute('data-enabled'),'false');
  const daily=page.locator('#speed-daily-practice');
  assert.equal(await daily.getAttribute('data-suggestion'),'regular');
  assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1')),null);
  assert.equal(await page.locator('[data-action="speed-plan-save"]').count(),0);
  const week=insight.locator('.speed-week-activity');
  assert.equal(await week.getAttribute('data-active-days'),'0');
  assert.equal(await week.getAttribute('data-saved-runs'),'0');
  assert.equal(await week.locator('li').count(),7,'activity always contains seven local days');
  assert.match(await week.innerText(),/newest 25 saved results/i);
  assert.match(await insight.innerText(),/Finish a run/);
  assert.match(await insight.locator('.speed-insight-next strong').innerText(),/Complete your first timed run/,
   'new players get a useful first-run suggestion without inventing a prior score');
  await page.evaluate(()=>{
    window.__speedInputNode=document.getElementById('speed-input');
    window.__compassBefore=document.getElementById('speed-practice-insights');
    window.__goal90Before=document.querySelector('[data-action="speed-goal"][data-goal="90"]');
    window.__statusBefore=document.querySelector('.speed-insight-tip');
    window.__pickerBefore=document.getElementById('speed-import-file');
    window.__clearBefore=document.querySelector('[data-action="speed-clear"]');
  });
  assert.equal(await insight.locator('.speed-insight-tip').getAttribute('aria-live'),'polite');
  assert.equal(await insight.locator('.speed-insight-tip').getAttribute('aria-atomic'),'true');
  await input.fill('a');
  await page.locator('[data-action="speed-goal"][data-goal="90"]').click();
  assert.equal(await input.inputValue(),'a','goal change must not clear an active session');
  assert.equal(await page.evaluate(()=>document.getElementById('speed-input')===window.__speedInputNode),true,'goal change must not replace focused input');
  assert.equal(await insight.locator('[data-goal="90"]').getAttribute('aria-pressed'),'true');
  assert.deepEqual(await page.evaluate(()=>({
    panel:document.getElementById('speed-practice-insights')===window.__compassBefore,
    goalButton:document.querySelector('[data-action="speed-goal"][data-goal="90"]')===window.__goal90Before,
    liveStatus:document.querySelector('.speed-insight-tip')===window.__statusBefore,
    filePicker:document.getElementById('speed-import-file')===window.__pickerBefore,
    clearButton:document.querySelector('[data-action="speed-clear"]')===window.__clearBefore,
    focused:document.activeElement===window.__goal90Before,
  })),{panel:true,goalButton:true,liveStatus:true,filePicker:true,clearButton:true,focused:true},
   'updating a practice goal must preserve all focusable controls and the live region');
  assert.match(await insight.locator('.speed-insight-tip').innerText(),/Accuracy goal 90%:/);
  const reference=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
  await input.fill(reference);
  await page.locator('#speed-results-heading').waitFor();
  assert.equal(await insight.getAttribute('data-matches'),'1','saved run appears as a comparable insight');
  const review=page.locator('#speed-key-review');
  assert.equal(await review.getAttribute('data-error-count'),'0');
  assert.match(await review.innerText(),/No mistakes remain/);
  assert.equal(await review.locator('li').count(),0);
  assert.equal(await page.locator('[data-action="speed-targeted"]').count(),0,'perfect run has no invented focus keys');
  assert.equal(await week.getAttribute('data-active-days'),'1','a finished run counts once today');
  assert.equal(await week.getAttribute('data-saved-runs'),'1');
  assert.equal(await week.locator('li').last().getAttribute('data-runs'),'1');
  assert.match(await insight.innerText(),/RECENT AVERAGE ACCURACY/);
  assert.match(await insight.locator('.speed-insight-qualified').innerText(),/BEST AT 90%/);
  assert.match(await insight.locator('.speed-insight-qualified strong').innerText(),/\d+ WPM/,
    'a fully accurate run creates an accuracy-qualified best');

  const oneRun=insight.locator('.speed-insight-trail li');
  assert.equal(await oneRun.count(),1,'first comparable run appears in the progress trail');
  assert.match(await oneRun.first().innerText(),/WPM/);
  assert.equal(await insight.locator('.speed-insight-trend').count(),1);

  // Exercise the ordinary on-device saved-record path. The trail is bounded
  // and chronologically ordered without detaching the practice textarea.
  await page.locator('[data-action="speed-restart"]').click();
  await page.evaluate((mode)=>{
    localStorage.setItem('panic.speed.results.v1',JSON.stringify([
      {pack:'everyday',seconds:30,practiceMode:mode,wpm:50,accuracy:97},
      {pack:'everyday',seconds:30,practiceMode:mode,wpm:40,accuracy:96},
      {pack:'everyday',seconds:30,practiceMode:mode,wpm:30,accuracy:95},
      {pack:'everyday',seconds:30,practiceMode:mode,wpm:20,accuracy:90},
      {pack:'everyday',seconds:30,practiceMode:mode,wpm:10,accuracy:99},
      {pack:'everyday',seconds:30,practiceMode:mode,wpm:88,accuracy:96},
      {pack:'numpad',seconds:30,practiceMode:'standard-exact',wpm:900,cpm:900,accuracy:100},
    ].map((run,i)=>{
      const today=new Date();
      const offset=[0,0,1,3,6,8,6][i];
      // Today may be before noon in CI. A future noon timestamp must
      // correctly be ignored by the app, so use the actual current time.
      const date=offset===0?today:new Date(today.getFullYear(),today.getMonth(),
       today.getDate()-offset,12);
      return {...run,at:date.toISOString()};
    })));
    window.__speedInputNode=document.getElementById('speed-input');
  },mobile?'mobile-assisted':'standard-exact');
  await page.locator('[data-action="speed-goal"][data-goal="95"]').click();
  assert.equal(await insight.getAttribute('data-matches'),'5');
  assert.equal(await week.getAttribute('data-active-days'),'4',
    'all saved Speed Lab modes count toward device-local activity');
  assert.equal(await week.getAttribute('data-saved-runs'),'6',
    'the dated run from eight days ago is outside the rolling seven days');
  assert.deepEqual(await week.locator('li').evaluateAll(items=>
    items.map(item=>Number(item.dataset.runs))),[2,0,0,1,0,1,2]);
  assert.match(await week.innerText(),/not a speed comparison/i);
  assert.deepEqual((await insight.locator('.speed-insight-bar-label').allTextContents()).map(x=>x.trim()),[
    '10 WPM','20 WPM','30 WPM','40 WPM','50 WPM'
  ]);
  assert.match(await insight.locator('.speed-insight-trend').innerText(),/\+10 WPM/);
  assert.match(await insight.locator('.speed-insight-stats').innerText(),/BEST IN LAST 5/);
  assert.match(await insight.locator('.speed-insight-qualified strong').innerText(),/88 WPM/,
    'qualified best includes older saved results, not just the trend');
  assert.match(await insight.locator('.speed-insight-qualified').innerText(),/6 comparable saved runs/);
  assert.match(await insight.locator('.speed-insight-next strong').innerText(),/Try 52 WPM at 95%\+ accuracy/,
   'next target follows latest matching run (50 WPM), not an older qualified best (88 WPM)');
  assert.match(await insight.locator('.speed-insight-next p').innerText(),/not a record to beat/);
  assert.match(await insight.locator('.speed-insight-trend').innerText(),/3 consecutive runs/);
  assert.equal(await page.evaluate(()=>document.getElementById('speed-input')===window.__speedInputNode),true,
   'changing the goal preserves the original practice textarea');
  await page.locator('[data-action="speed-goal"][data-goal="98"]').click();
  assert.match(await insight.locator('.speed-insight-trend').innerText(),/0 consecutive runs/,
   'streak recalculates when accuracy goal increases');
  assert.match(await insight.locator('.speed-insight-qualified strong').innerText(),/10 WPM/,
    'raising the goal recalculates the qualified best without modifying history');
  assert.match(await insight.locator('.speed-insight-next strong').innerText(),/Reach 98%\+ accuracy/,
   'latest saved run below new accuracy goal switches suggestion from speed to precision');
  assert.match(await insight.locator('.speed-insight-tip').innerText(),/Next session: Reach 98%\+ accuracy/,
   'existing polite live status announces an updated target after a goal change');
  assert.match(await insight.locator('.speed-insight-tip').innerText(),/Accuracy goal 98%:/,
   'a goal change updates the existing polite screen-reader announcement');
  assert.equal(await insight.locator('.speed-insight-trail li').count(),5,'a long history uses at most five bars');
  const horizontalOverflow=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);
  assert.ok(horizontalOverflow<=2,'progress trail must not cause horizontal overflow: '+horizontalOverflow);

  // Export is an intentional user gesture; verify the file is valid JSON,
  // without making network requests or sending the saved record elsewhere.
  const [download]=await Promise.all([
   page.waitForEvent('download'),
   page.locator('[data-action="speed-export"]').click(),
  ]);
  assert.equal(download.suggestedFilename(),'keystoria-speed-results.json');
  const exportData=JSON.parse(await readFile(await download.path(),'utf8'));
  assert.equal(exportData.format,'keystoria.speed.history');
  assert.equal(exportData.records.length,7);
  assert.equal(exportData.records[0].pack,'everyday');

  // Clearing needs explicit confirmation; cancelling must retain the score.
  await page.evaluate(()=>{
    window.__compassBeforeClear=document.getElementById('speed-practice-insights');
    window.__statusBeforeClear=document.querySelector('.speed-insight-tip');
    window.__clearBeforeClear=document.querySelector('[data-action="speed-clear"]');
    window.__pickerBeforeClear=document.getElementById('speed-import-file');
  });
  page.once('dialog',dialog=>dialog.dismiss());
  await page.locator('[data-action="speed-clear"]').click();
  assert.equal(await insight.getAttribute('data-matches'),'5');
  page.once('dialog',dialog=>dialog.accept());
  await page.locator('[data-action="speed-clear"]').click();
  assert.equal(await insight.getAttribute('data-matches'),'0');
  assert.equal(await week.getAttribute('data-active-days'),'0',
    'clearing saved records removes activity in place');
  assert.equal(await week.getAttribute('data-saved-runs'),'0');
  assert.deepEqual(await week.locator('li').evaluateAll(items=>
    items.map(item=>Number(item.dataset.runs))),Array(7).fill(0));
  assert.match(await insight.locator('.speed-insight-qualified').innerText(),/No matching saved run reached this goal/);
  assert.match(await insight.locator('.speed-insight-next strong').innerText(),/Complete your first timed run/,
   'clearing local records resets the next-session suggestion');
  assert.equal(await insight.locator('.speed-insight-trail').count(),0,'clearing removes the stale trend');
  assert.deepEqual(await page.evaluate(()=>({
    panel:document.getElementById('speed-practice-insights')===window.__compassBeforeClear,
    liveStatus:document.querySelector('.speed-insight-tip')===window.__statusBeforeClear,
    clear:document.querySelector('[data-action="speed-clear"]')===window.__clearBeforeClear,
    picker:document.getElementById('speed-import-file')===window.__pickerBeforeClear,
    focused:document.activeElement===window.__clearBeforeClear,
  })),{panel:true,liveStatus:true,clear:true,picker:true,focused:true},
   'clearing history changes summary in place and preserves the focusable clear control');
  assert.equal(await page.evaluate(()=>document.getElementById('speed-practice-insights')===window.__compassBefore),false,
   'a completed run and restart legitimately remount the session view');
  assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),null);
  assert.equal(await page.locator('#speed-history-panel .speed-empty').count(),1);

  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#app .brand-name').waitFor();
  const welcomeAgain=page.locator('.welcome-continue');
  if(await welcomeAgain.count()&&await welcomeAgain.isVisible())await welcomeAgain.click();
  await page.locator('[data-action="speed-open"]').first().click();
  assert.equal(await page.locator('[data-action="speed-goal"][data-goal="98"]').getAttribute('aria-pressed'),'true','accuracy goal persists independently of result history');
  assert.equal(await page.locator('#speed-practice-insights').getAttribute('data-matches'),'0');
  assert.match(await page.locator('.speed-insight-next strong').innerText(),/Complete your first timed run/,
   'no stored results after reload means no invented progress target');
  // Older exports may have the keyboardAssisted flag but no practiceMode.
  // Recent results and the Compass must agree about their assisted status.
  await page.evaluate(()=>{
    localStorage.setItem('panic.speed.results.v1',JSON.stringify([
      {pack:'everyday',seconds:30,wpm:31,accuracy:96,keyboardAssisted:true},
      {pack:'everyday',seconds:30,wpm:37,accuracy:97,practiceMode:'mobile-assisted'},
      {pack:'everyday',seconds:30,wpm:44,accuracy:98,practiceMode:'mobile-exact'},
      {pack:'everyday',seconds:30,wpm:51,accuracy:99,practiceMode:'standard-exact'},
    ]));
  });
  // Compact phone layouts and desktop both render a Restart control.
  // Target the currently visible button rather than an ambiguous pair.
  await page.locator('[data-action="speed-restart"]:visible').first().click();
  const labels=await page.locator('#speed-history-panel .speed-history > div b').allTextContents();
  assert.equal(labels.length,4);
  for(const [index,expected] of ['PHONE ASSISTED','PHONE ASSISTED','PHONE EXACT','DESKTOP EXACT'].entries())
    assert.match(labels[index],new RegExp(expected),
      'saved result '+index+' must have a faithful mode label');
  assert.equal(await page.locator('#speed-practice-insights').getAttribute('data-matches'),mobile?'2':'1',
    'legacy assisted and exact sessions must not cross-contaminate comparison scopes');
  assert.equal(await page.locator('#speed-input').inputValue(),'',
    'mode label refresh must not change the new typing field');
  // Test remaining mistakes in text and numeric drills, without persisting
  // any detailed key breakdown, native draft, or target passage.
  for(const pack of ['everyday','numpad']){
   if(pack==='numpad')await page.locator('[data-action="speed-pack"][data-pack="numpad"]').click();
   assert.equal(await review.count(),0,'no recap during active typing');
   const full=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   // Pick a repeated character rather than relying on the random first word.
   const candidates=[...new Set(full.match(pack==='numpad'?/[0-9]/g:/[A-Za-z]/g))];
   const key=candidates.find(ch=>full.split(ch).length>=3);
   assert.ok(key,'the long drill contains a repeated target character');
   const positions=[];for(let i=0;i<full.length;i++)if(full[i]===key)positions.push(i);
   assert.ok(positions.length>=2);
   const draft=full.split('');
   const wrong=pack==='numpad'?(key==='9'?'8':'9'):'!';
   draft[positions[0]]=wrong;draft[positions[1]]=wrong;
   draft[full.indexOf(' ')]=pack==='numpad'?'7':'!';
   await page.locator('#speed-input').fill(draft.join(''));
   await page.locator('#speed-results-heading').waitFor();
   assert.equal(await review.getAttribute('data-error-count'),'3');
   const rows=await review.locator('li').evaluateAll(items=>items.map(el=>({key:el.dataset.key,text:el.textContent})));
   assert.equal(rows.length,2);
   assert.equal(rows[0].key,key);
   assert.match(rows[0].text,new RegExp('2 of '+positions.length+' positions missed'));
   assert.equal(rows[1].key,' ');
   assert.match(rows[1].text,/Space/);
   assert.match(await review.innerText(),/Corrected mistakes and untyped characters are not counted/);
   assert.match(await review.innerText(),/not saved or exported/);
   const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('panic.speed.results.v1')||'[]'));
   assert.ok(saved.length>0);
   assert.equal(saved[0].incorrect,3);
   assert.equal(saved[0].keyReview,undefined);
   assert.equal(saved[0].reference,undefined);
   assert.equal(saved[0].typed,undefined);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)<=2);

   // Start the follow-up using the completed review, then exercise actual
   // targeted typing, unchanged scoring, private history, retry and exit.
   const storageBefore=await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1'));
   await page.locator('[data-action="speed-targeted"]').click();
   const banner=page.locator('#speed-targeted-banner');
   assert.match(await banner.innerText(),/TARGETED PRACTICE · NOT SAVED/);
   assert.match(await banner.innerText(),/Space/);
   assert.equal(await review.count(),0);
   const focusReference=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   const tokens=focusReference.split(' ');
   assert.ok(tokens.length>=100);
   assert.ok(tokens.every((word,i)=>i%2===0?word.includes(key):word.length<= (pack==='numpad'?3:4)),
    'alternating focus keys and short space tokens appear in the generated passage');
   assert.equal(await page.locator('#speed-input').getAttribute('inputmode'),pack==='numpad'?'numeric':'text');
   await page.locator('#speed-input').fill(focusReference);
   await page.locator('#speed-results-heading').waitFor();
   assert.match(await page.locator('.speed-assist-result-label').innerText(),/TARGETED PRACTICE \(NOT SAVED\)/);
   assert.equal(await page.locator('#speed-accuracy').innerText(),'100%');
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),storageBefore,
    'even a perfect targeted drill never alters regular score history');
   assert.equal(await page.locator('[data-action="speed-targeted"]').count(),0);
   assert.equal(await page.locator('[data-action="speed-guided"]').count(),0);
   const comparison=page.locator('#speed-focus-comparison');
   assert.equal(await comparison.getAttribute('data-comparison'),'first');
   assert.equal(await comparison.locator('li').count(),2);
   assert.ok((await comparison.locator('li strong').allTextContents()).every(x=>x==='100%'));
   await page.locator('[data-action="speed-restart"]').first().click();
   assert.equal(await banner.count(),1,'Test Again keeps targeted drill mode');
   assert.equal(await review.count(),0);
   assert.equal(await comparison.count(),0,'comparison is absent while typing');
   const repeat=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   await page.locator('#speed-input').fill(repeat.split('').map(ch=>ch===key?wrong:ch).join(''));
   await page.locator('#speed-results-heading').waitFor();
   assert.equal(await comparison.getAttribute('data-comparison'),'matched');
   const keyRows=await comparison.locator('li').evaluateAll(items=>items.map(el=>({
    key:el.dataset.key,rate:el.querySelector('strong').textContent,delta:el.querySelector('[data-delta]')?.dataset.delta
   })));
   assert.deepEqual(keyRows,[{key,rate:'0%',delta:'-100'},{key:' ',rate:'100%',delta:'0'}]);
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),storageBefore);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)<=2);
   // Retry again; improvement is relative to the last attempt, not a saved best.
   await page.locator('[data-action="speed-restart"]').first().click();
   const recovery=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   await page.locator('#speed-input').fill(recovery);
   await page.locator('#speed-results-heading').waitFor();
   assert.equal(await comparison.getAttribute('data-comparison'),'matched');
   assert.equal(await comparison.locator('[data-delta="100"]').count(),1);
   await page.locator('[data-action="speed-duration"][data-seconds="15"]').click();
   assert.equal(await banner.count(),1,'duration changes keep focused mode');
   const shorter=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   await page.locator('#speed-input').fill(shorter);
   await page.locator('#speed-results-heading').waitFor();
   assert.equal(await comparison.getAttribute('data-comparison'),'first','duration change resets the comparison');
   await page.locator('[data-action="speed-regular"]').click();
   assert.equal(await banner.count(),0,'explicit return restores regular drills');
   assert.equal(await page.locator('#speed-time').innerText(),'15');
   assert.equal(await page.locator('#speed-input').inputValue(),'');
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),storageBefore);
   await page.locator('[data-action="speed-duration"][data-seconds="30"]').click();
   // Opt into a guided routine after an ordinary missed-key result.
   const regular=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   const focusKey=regular.match(pack==='numpad'?/[0-9]/:/[A-Za-z]/)[0];
   const wrongKey=pack==='numpad'?(focusKey==='9'?'8':'9'):'!';
   await page.locator('#speed-input').fill(regular.split('').map(ch=>ch===focusKey?wrongKey:ch).join(''));
   await page.locator('#speed-results-heading').waitFor();
   const savedBeforeRoutine=await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1'));
   assert.equal(await daily.getAttribute('data-suggestion'),'review');
   await daily.locator('[data-action="speed-daily-start"]').click();
   assert.equal(await daily.getAttribute('data-suggestion'),'continue');
   const routine=page.locator('#speed-focus-routine');
   const activity=page.locator('#speed-guided-activity');
   assert.equal(await activity.getAttribute('data-enabled'),'false');
   await page.locator('[data-action="speed-activity-enable"]').click();
   assert.equal(await activity.getAttribute('data-total'),'0');
   const milestones=activity.locator('.speed-training-milestones');
   assert.equal(await milestones.getAttribute('data-reached'),'0');
   assert.equal(await milestones.locator('progress').count(),6);
   assert.equal(await routine.getAttribute('data-streak'),'0');
   assert.equal(await routine.getAttribute('data-routine-status'),'ready');
   assert.match(await routine.innerText(),/Goal: 98% or higher/);
   await page.locator('[data-action="speed-goal"][data-goal="90"]').click();
   assert.match(await routine.innerText(),/Goal: 98% or higher/,'goal changes do not silently alter an active routine');
   await page.locator('[data-action="speed-goal"][data-goal="98"]').click();
   const attempt=async(correct)=>{
    const passage=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
    await page.locator('#speed-input').fill(correct?passage:passage.split('').map(ch=>ch===focusKey?wrongKey:ch).join(''));
    await page.locator('#speed-results-heading').waitFor();
   };
   await attempt(true);
   assert.equal(await routine.getAttribute('data-streak'),'1');
   assert.equal(await routine.getAttribute('data-routine-status'),'qualified');
   await page.locator('[data-action="speed-restart"]').first().click();
   await attempt(false);
   assert.equal(await routine.getAttribute('data-streak'),'0');
   assert.equal(await routine.getAttribute('data-routine-status'),'below-goal');
   for(const expected of ['1','2']){
    await page.locator('[data-action="speed-restart"]').first().click();
    await attempt(true);
    assert.equal(await routine.getAttribute('data-streak'),expected);
   }
   assert.equal(await routine.getAttribute('data-routine-status'),'complete');
   assert.equal(await activity.getAttribute('data-total'),'1');
   assert.equal(await milestones.getAttribute('data-reached'),'1');
   assert.equal(await milestones.locator('[data-milestone="first-routine"]').getAttribute('data-reached'),'true');
   assert.equal(await milestones.locator('[data-milestone="three-days"] progress').getAttribute('value'),'1');
   assert.match(await milestones.locator('.speed-training-weeks strong').first().innerText(),/1 routine · 1 active day/);
   assert.match(await milestones.locator('.speed-training-weeks strong').last().innerText(),/0 routines · 0 active days/);
   assert.equal(await daily.getAttribute('data-suggestion'),'done-today');
   assert.equal(await daily.locator('button').count(),0,'no obligation to continue after daily suggestion is satisfied');
   assert.equal(await activity.locator('.speed-guided-days span').count(),30);
   const activityData=await page.evaluate(()=>JSON.parse(localStorage.getItem('keystoria.speed.guidedActivity.v1')));
   assert.deepEqual(Object.keys(activityData).sort(),['days','enabled']);
   assert.deepEqual(Object.values(activityData.days),[1]);
   assert.match(await routine.innerText(),/ROUTINE COMPLETE/);
   assert.equal(await routine.locator('progress').getAttribute('value'),'2');
   assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.focusPlan.v1')),null,'no automatic persistence of focus keys');
   await page.locator('[data-action="speed-plan-save"]').click();
   const planPanel=page.locator('#speed-saved-focus-plan');
   assert.equal(await planPanel.getAttribute('data-saved'),'true');
   assert.equal(await page.locator('[data-action="speed-plan-save"]').isDisabled(),true);
   assert.ok(await page.evaluate(()=>document.querySelector('.speed-console').compareDocumentPosition(document.getElementById('speed-saved-focus-plan'))&Node.DOCUMENT_POSITION_FOLLOWING),'saved-plan management does not occupy the active typing console');
   const savedPlan=await page.evaluate(()=>JSON.parse(localStorage.getItem('keystoria.speed.focusPlan.v1')));
   assert.deepEqual(savedPlan,{pack,seconds:30,goal:98,keys:[focusKey]});
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),savedBeforeRoutine);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth)<=2);
   await page.locator('[data-action="speed-duration"][data-seconds="15"]').click();
   assert.equal(await routine.count(),0,'duration change ends the guided routine');
   assert.equal(await banner.count(),1,'targeted free practice remains available');
   await page.locator('[data-action="speed-regular"]').click();
   assert.equal(await banner.count(),0);
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),savedBeforeRoutine);
   // Reload from the same browser: configuration survives, results do not.
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#app .brand-name').waitFor();
   if(await welcome.count()&&await welcome.isVisible())await welcome.click();
   await page.locator('[data-action="speed-open"]').first().click();
   assert.equal(await planPanel.getAttribute('data-saved'),'true');
   assert.equal(await activity.getAttribute('data-total'),'1','completion counts survive reload');
   assert.equal(await milestones.getAttribute('data-reached'),'1','milestones derive from existing local counts after reload');
   assert.equal(await daily.getAttribute('data-suggestion'),'done-today');
   page.once('dialog',d=>d.accept());
   await page.locator('[data-action="speed-activity-clear"]').click();
   assert.equal(await daily.getAttribute('data-suggestion'),'saved','saved plan is suggested when tracking is off');
   assert.equal(await milestones.count(),0,'disabled activity hides all milestones');
   assert.match(await planPanel.innerText(),/30s · 98% goal/);
   await daily.locator('[data-action="speed-daily-start"]').click();
   assert.equal(await daily.getAttribute('data-suggestion'),'continue');
   assert.equal(await page.locator('.speed-page').getAttribute('data-speed'),pack);
   await page.locator('[data-action="speed-activity-enable"]').click();
   assert.equal(await routine.getAttribute('data-streak'),'0','saved plan launches a fresh routine');
   assert.equal(await routine.getAttribute('data-routine-status'),'ready');
   assert.equal(await page.locator('#speed-focus-comparison').count(),0);
   const launched=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   assert.ok(launched.split(' ').every(word=>word.includes(focusKey)));
   await page.locator('#speed-input').fill(launched.slice(0,1));
   await page.locator('[data-action="speed-plan-launch"]').click();
   assert.equal(await page.locator('#speed-input').inputValue(),launched.slice(0,1),'plan launch cannot abandon active typing');
   page.once('dialog',d=>d.accept());
   await page.locator('[data-action="speed-plan-clear"]').click();
   assert.equal(await planPanel.getAttribute('data-saved'),'false');
   assert.equal(await page.locator('#speed-input').inputValue(),launched.slice(0,1),'clearing a plan never detaches the draft');
   assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.focusPlan.v1')),null);
   assert.equal(await activity.getAttribute('data-total'),'0','plan removal does not erase the enabled activity slot');
   assert.equal(await activity.getAttribute('data-enabled'),'true');
   page.once('dialog',d=>d.accept());
   await page.locator('[data-action="speed-activity-clear"]').click();
   assert.equal(await activity.getAttribute('data-enabled'),'false');
   assert.equal(await page.locator('#speed-input').inputValue(),launched.slice(0,1),'activity removal preserves active draft');
   assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1')),null);
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),savedBeforeRoutine);
   await page.locator('[data-action="speed-regular"]').click();
   assert.equal(await daily.getAttribute('data-suggestion'),'regular');
   await page.locator('#speed-input').fill('1');
   const dailyDraft=await page.locator('#speed-input').inputValue();
   await daily.locator('[data-action="speed-daily-start"]').click();
   assert.equal(await page.locator('#speed-input').inputValue(),dailyDraft,'daily recommendation cannot replace active typing');
   await page.locator('[data-action="speed-duration"][data-seconds="30"]').click();
  }
  // Three rounds, retry, interruption rules, isolated score history.
  for(const pack of ['everyday','numpad']){
   await page.locator('[data-action="speed-pack"][data-pack="'+pack+'"]').click();
   const ladder=page.locator('#speed-accuracy-ladder');
   assert.equal(await ladder.getAttribute('data-ladder'),'off');
   const scores=await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1'));
   const priorActivity=await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1'));
   await page.locator('#speed-input').fill('1');
   await ladder.locator('[data-action="speed-ladder-start"]').click();
   assert.equal(await page.locator('#speed-input').inputValue(),'1','starting ladder cannot replace active draft');
   await page.locator('[data-action="speed-restart"]:visible').first().click();
   await ladder.locator('[data-action="speed-ladder-start"]').click();
   assert.equal(await ladder.getAttribute('data-stage'),'1');
   assert.equal(await ladder.getAttribute('data-ladder'),'ready');
   assert.equal(await page.locator('#speed-time').innerText(),'15');
   const finishRound=async(correct)=>{
    const passage=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
    const bad=pack==='numpad'?passage.replace(/[0-9]/g,d=>d==='9'?'8':'9'):passage.split('').map(ch=>ch==='!'?'?':'!').join('');
    await page.locator('#speed-input').fill(correct?passage:bad);
    await page.locator('#speed-results-heading').waitFor();
   };
   await finishRound(false);
   assert.equal(await ladder.getAttribute('data-ladder'),'below-goal');
   assert.equal(await ladder.locator('[data-action="speed-ladder-next"]').count(),0);
   await page.locator('[data-action="speed-restart"]').first().click();
   await finishRound(true);
   assert.equal(await ladder.getAttribute('data-ladder'),'passed');
   await ladder.locator('[data-action="speed-ladder-next"]').click();
   assert.equal(await ladder.getAttribute('data-stage'),'2');
   assert.equal(await page.locator('#speed-time').innerText(),'30');
   await finishRound(false);
   assert.equal(await ladder.getAttribute('data-ladder'),'below-goal');
   await page.locator('[data-action="speed-restart"]').first().click();
   assert.equal(await ladder.getAttribute('data-stage'),'2','retry retains passed stages');
   await finishRound(true);
   await ladder.locator('[data-action="speed-ladder-next"]').click();
   assert.equal(await page.locator('#speed-time').innerText(),'60');
   await finishRound(true);
   assert.equal(await ladder.getAttribute('data-ladder'),'complete');
   assert.equal(await ladder.locator('progress').getAttribute('value'),'3');
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),scores);
   assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1')),priorActivity);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=2);
   await page.locator('[data-action="speed-restart"]').first().click();
   assert.equal(await ladder.getAttribute('data-stage'),'1');
   await ladder.locator('[data-action="speed-regular"]').click();
   assert.equal(await ladder.getAttribute('data-ladder'),'off');
  }
  // Survival uses short fully submitted waves and a shared error budget.
  for(const pack of ['everyday','numpad']){
   await page.locator('[data-action="speed-pack"][data-pack="'+pack+'"]').click();
   const survival=page.locator('#speed-survival');
   const scores=await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1'));
   const activity=await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1'));
   await page.locator('#speed-input').fill('1');
   await survival.locator('[data-action="speed-survival-start"]').click();
   assert.equal(await page.locator('#speed-input').inputValue(),'1');
   await page.locator('[data-action="speed-restart"]:visible').first().click();
   await survival.locator('[data-action="speed-survival-start"]').click();
   assert.equal(await survival.getAttribute('data-wave'),'1');
   assert.equal(await survival.getAttribute('data-budget'),'5');
   assert.equal(await page.locator('#speed-accuracy-ladder').count(),0);
   const passage=()=>page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   const submit=async(errors)=>{
    const reference=await passage();
    let missed=0;
    const typed=reference.split('').map(ch=>{
     if(ch===' '||missed>=errors)return ch;
     missed++;
     return pack==='numpad'?(ch==='9'?'8':'9'):(ch==='!'?'?':'!');
    }).join('');
    await page.locator('#speed-input').fill(typed);
    await page.locator('#speed-results-heading').waitFor();
   };
   await submit(6);
   assert.equal(await survival.getAttribute('data-survival'),'depleted');
   assert.equal(await survival.locator('[data-action="speed-survival-next"]').count(),0);
   await page.locator('[data-action="speed-restart"]:visible').first().click();
   assert.equal(await survival.getAttribute('data-budget'),'5');
   for(const [i,count] of [8,12,16,20,24].entries()){
    assert.equal((await passage()).split(' ').length,count);
    assert.equal(await survival.getAttribute('data-wave'),String(i+1));
    await submit(i===0?3:i===1?2:0);
    assert.equal(await survival.getAttribute('data-budget'),i===0?'2':'0');
    assert.equal(await survival.getAttribute('data-survival'),i===4?'complete':'passed');
    if(i<4){
      await survival.locator('[data-action="speed-survival-next"]').click();
      if(i===0){
       await page.locator('#speed-input').fill((await passage()).slice(0,1));
       await page.locator('[data-action="speed-pause"]:visible').first().click();
       await page.locator('#speed-pause-banner').waitFor({state:'visible'});
       await page.locator('[data-action="speed-restart"]:visible').first().click();
       assert.equal(await survival.getAttribute('data-wave'),'2','paused restart retains wave');
       assert.equal(await survival.getAttribute('data-budget'),'2','paused restart retains remaining budget');
      }
     }
   }
   assert.equal(await survival.locator('progress').getAttribute('value'),'5');
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),scores);
   assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1')),activity);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=2);
   await survival.locator('[data-action="speed-regular"]').click();
   assert.equal(await survival.getAttribute('data-survival'),'off');
  }
  // Adaptive circuit: rise, fall, steady, completion and no score pollution.
  for(const pack of ['everyday','numpad']){
   await page.locator('[data-action="speed-pack"][data-pack="'+pack+'"]').click();
   const arcade=page.locator('#speed-challenge-arcade');
   const circuit=page.locator('#speed-adaptive-circuit');
   assert.equal(await arcade.locator('.speed-arcade-grid>section').count(),3);
   const saved=await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1'));
   const activity=await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1'));
   await circuit.locator('[data-action="speed-circuit-start"][data-tier="1"]').click();
   assert.equal(await circuit.getAttribute('data-tier'),'1');
   assert.equal(await arcade.count(),0);
   for(const [i,tier] of [1,2,1,2,3].entries()){
    const reference=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
    assert.equal(reference.split(' ').length,[6,10,14,18,22][tier]);
    assert.equal(await circuit.getAttribute('data-tier'),String(tier));
    assert.equal(await circuit.getAttribute('data-round'),String(i+1));
    const typed=i===1?reference.replace(/[^ ]/g,ch=>pack==='numpad'?(ch==='9'?'8':'9'):(ch==='!'?'?':'!')):reference;
    await page.locator('#speed-input').fill(typed);
    await page.locator('#speed-results-heading').waitFor();
    assert.equal(await circuit.getAttribute('data-count'),String(i+1));
    assert.equal(await circuit.getAttribute('data-circuit'),i===4?'complete':'review');
    assert.match(await page.locator('.speed-results').innerText(),/Challenge rates use/);
    if(i<4)await circuit.locator('[data-action="speed-circuit-next"]').click();
   }
   assert.equal(await circuit.locator('progress').getAttribute('value'),'5');
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),saved);
   assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1')),activity);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=2);
   await circuit.locator('[data-action="speed-regular"]').click();
   assert.equal(await arcade.count(),1);
  }
  // Pace race uses existing saved records, never saves a race score, and retains native input.
  await page.evaluate(mobile=>localStorage.setItem('panic.speed.results.v1',JSON.stringify([
    {pack:'numpad',seconds:30,wpm:40,cpm:200,accuracy:96,practiceMode:mobile?'mobile-exact':'standard-exact'}
  ])),mobile);
  await page.locator('[data-action="speed-pack"][data-pack="numpad"]').click();
  await page.locator('[data-action="speed-duration"][data-seconds="30"]').click();
  const ghost=page.locator('#speed-pace-ghost');
  assert.match(await ghost.innerText(),/200 CPM/);
  const beforeGhost=await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1'));
  await ghost.locator('[data-action="speed-ghost-start"]').click();
  assert.match(await ghost.innerText(),/PERSONAL PACE RACE · 200 CPM/);
  const native=page.locator('#speed-input');
  const passage=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
  await native.evaluate(el=>window.__ghostInput=el);
  await native.fill(passage.slice(0,3));
  assert.equal(await native.evaluate(el=>el===window.__ghostInput),true);
  assert.equal(await page.locator('#speed-ghost-player').innerText(),'3');
  await page.locator('[data-action="speed-pause"]:visible').first().click();
  assert.match(await page.locator('#speed-ghost-status').innerText(),/Interrupted/);
  await page.locator('[data-action="speed-restart"]:visible').first().click();
  assert.match(await ghost.innerText(),/200 CPM/);
  const ref=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
  await native.fill(ref);
  await page.locator('#speed-results-heading').waitFor();
  assert.match(await page.locator('#speed-ghost-result').innerText(),/Finish:/);
  assert.match(await page.locator('.speed-results').innerText(),/PACE RACE \(NOT SAVED\)/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),beforeGhost);
  await ghost.locator('[data-action="speed-regular"]').click();
  assert.equal(await ghost.locator('[data-action="speed-ghost-start"]').count(),1);
  const calendar=page.locator('#speed-calendar-challenges');
  assert.equal(await calendar.locator('[data-calendar-kind]').count(),2);
  const calendarBefore=await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1'));
  for(const kind of ['daily','weekly']){
    await calendar.locator('[data-action="speed-calendar-start"][data-kind="'+kind+'"]').click();
    const ref=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
    assert.equal(ref.split(' ').length,kind==='daily'?10:20);
    await page.locator('#speed-input').fill(ref);
    await page.locator('#speed-results-heading').waitFor();
    assert.equal(await calendar.getAttribute('data-calendar-status'),'passed');
    const prior=await page.evaluate(()=>JSON.parse(localStorage.getItem('keystoria.speed.calendar.v1')||'{}'));
    assert.equal(prior[kind],undefined);
    await calendar.locator('[data-action="speed-calendar-save"]').click();
    assert.match(await calendar.innerText(),/Completion remembered/);
    assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),calendarBefore);
    await calendar.locator('[data-action="speed-regular"]').click();
  }
  page.once('dialog',dialog=>dialog.accept());
  await calendar.locator('[data-action="speed-calendar-clear"]').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.calendar.v1')),null);
  {
  // Practice Studio: explicit local storage, fixed-passage replay and history isolation.
  const studio=page.locator('#practice-studio'),deckText='verify local network status';
  const recordsBefore=await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1'));
  const guidedBefore=await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1'));
  await page.locator('#studio-title').fill('Network basics');
  await page.locator('#studio-passage').fill(deckText);
  await page.locator('#studio-duration').selectOption('30');
  await studio.locator('[data-action="studio-save"]').click();
  assert.match(await studio.locator('#studio-status').innerText(),/Deck saved/);
  assert.equal(await studio.locator('[data-action="studio-play"]').count(),1);
  await studio.locator('[data-action="studio-play"]').click();
  assert.match(await page.locator('.speed-targeted-banner').innerText(),/Network basics/);
  assert.equal(await page.locator('#practice-studio').count(),0);
  assert.equal(await page.locator('#speed-calendar-challenges').count(),0);
  await page.locator('#speed-input').evaluate(el=>window.__studioInput=el);
  await page.locator('#speed-input').fill(deckText.slice(0,7));
  assert.equal(await page.locator('#speed-input').evaluate(el=>el===window.__studioInput),true);
  await page.locator('#speed-input').fill(deckText);
  await page.locator('#speed-results-heading').waitFor();
  assert.match(await page.locator('.speed-results').innerText(),/CUSTOM DECK \(NOT SAVED\)/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),recordsBefore);
  assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.speed.guidedActivity.v1')),guidedBefore);
  await page.locator('[data-action="speed-restart"]:visible').first().click();
  assert.equal(await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent),deckText);
  await page.locator('[data-action="speed-regular"]').click();
  await studio.locator('[data-action="studio-edit"]').click();
  assert.equal(await page.locator('#studio-title').inputValue(),'Network basics');
  await page.locator('#studio-title').fill('Network review');
  await studio.locator('[data-action="studio-save"]').click();
  assert.match(await studio.innerText(),/Network review/);
  await studio.locator('summary').click();
  const backup=await page.evaluate(()=>localStorage.getItem('keystoria.practiceStudio.v1'));
  await page.locator('#studio-import').fill('{}');
  await studio.locator('[data-action="studio-import"]').click();
  assert.match(await studio.locator('#studio-status').innerText(),/Invalid deck library/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.practiceStudio.v1')),backup);
  const downloadPromise=page.waitForEvent('download');
  await studio.locator('[data-action="studio-export"]').click();
  const download=await downloadPromise;
  assert.equal(download.suggestedFilename(),'keystoria-practice-decks.json');
  const exported=JSON.parse(await readFile(await download.path(),'utf8'));
  assert.equal(exported.decks[0].title,'Network review');
  page.once('dialog',dialog=>dialog.accept());
  await studio.locator('[data-action="studio-delete"]').click();
  assert.equal(await studio.locator('[data-action="studio-play"]').count(),0);
  await studio.locator('summary').click();
  await page.locator('#studio-import').fill(JSON.stringify(exported));
  page.once('dialog',dialog=>dialog.accept());
  await studio.locator('[data-action="studio-import"]').click();
  assert.match(await studio.locator('#studio-status').innerText(),/Deck library imported/);
  assert.equal(await studio.locator('[data-action="studio-play"]').count(),1);
  page.once('dialog',dialog=>dialog.accept());
  await studio.locator('[data-action="studio-delete"]').click();
  await page.locator('#studio-title').fill('Unsaved deck');
  await page.locator('#studio-passage').fill(deckText);
  await studio.locator('[data-action="studio-draft"]').click();
  await page.locator('#speed-input').fill(deckText);
  await page.locator('#speed-results-heading').waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.practiceStudio.v1')),'[]');
  assert.equal(await page.evaluate(()=>localStorage.getItem('panic.speed.results.v1')),recordsBefore);
  }
  {
   await page.locator('[data-action="speed-regular"]').click();
   const group=page.locator('[role="group"][aria-label="IT specialty practice categories"]');
   assert.equal(await group.locator('[data-action="speed-pack"]').count(),6);
   await group.locator('[data-pack="network-fundamentals"]').click();
   assert.equal(await group.locator('[data-pack="network-fundamentals"]').getAttribute('aria-pressed'),'true');
   assert.match(await page.locator('.speed-technical-notes').innerText(),/dns/i);
   assert.equal(await page.locator('.speed-technical-notes dt').count(),6);
   const reference=await page.locator('#speed-letters').evaluate(el=>el.dataset.fullReference||el.textContent);
   assert.ok(reference.trim().length>0);
   const field=page.locator('#speed-input');
   await field.evaluate(el=>window.__technicalField=el);
   await field.fill(reference.slice(0,12));
   assert.equal(await field.evaluate(el=>el===window.__technicalField),true);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=2);
  }
  await context.close();
 }
 assert.deepEqual(errors,[],'practice progress browser actions must be error-free');
 console.log('PASS: private practice insights, accuracy goal, JSON export, confirmed clear, and active typing continuity on phone/desktop viewports');
}finally{await browser.close();}
