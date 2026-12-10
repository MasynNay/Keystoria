import assert from 'node:assert/strict';
import {chromium} from 'playwright';

// Keyboard and touch/desktop focus continuity across complete Academy courses.
// The randomized order is read from the actual game; no test-only lesson data.
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const errors=[];
try {
 for(const {width,height,phone} of [
  {width:390,height:844,phone:true},
  {width:844,height:390,phone:true},
  {width:320,height:844,phone:false},
  {width:1440,height:844,phone:false},
 ]){
  const ctx=await browser.newContext({
   viewport:{width,height},isMobile:phone,hasTouch:phone,reducedMotion:'reduce'
  });
  const page=await ctx.newPage();
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765/play/',{waitUntil:'domcontentloaded'});
  await page.locator('#app .brand-name').waitFor();
  const welcome=page.locator('.welcome-continue');
  if(await welcome.count()&&await welcome.isVisible())await welcome.click();
  const atlas=page.locator('#campaign-atlas');
  assert.equal(await atlas.locator('.campaign-chapter').count(),5);
  assert.equal(await atlas.locator('[data-campaign-mission]').count(),28);
  assert.match(await atlas.innerText(),/0 \/ 28/);
  assert.match(await atlas.innerText(),/0 \/ 84/);
  assert.equal(await atlas.locator('.campaign-mastery-slot').count(),84);
  assert.equal(await atlas.locator('.campaign-mastery-slot[data-won="true"]').count(),0);
  assert.equal(await atlas.locator('[data-action="campaign-select"]').count(),0);
  assert.ok(await atlas.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
  const dossier=page.locator('#player-dossier');
  assert.equal(await dossier.locator('.dossier-card').count(),4);
  assert.equal(await dossier.locator('.dossier-milestone').count(),12);
  assert.equal(await dossier.locator('[data-milestone="academy-first"]').getAttribute('data-earned'),'false');
  assert.equal(await dossier.locator('[data-milestone="guided-three"]').getAttribute('data-available'),'false');
  assert.match(await dossier.locator('[data-dossier="academy"]').innerText(),/0 \/ 9/);
  assert.match(await dossier.locator('[data-dossier="story"]').innerText(),/local Python edition/);
  assert.ok(await dossier.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
  const learning=page.locator('#learning-paths');
  assert.equal(await learning.locator('[data-learning-path]').count(),3);
  const technical=learning.locator('[data-learning-path="technical"]');
  assert.equal(await technical.getAttribute('data-next'),'course-linux');
  assert.equal(await learning.locator('[data-learning-step="story"]').getAttribute('data-status'),'local');
  await technical.locator('summary').click();
  assert.ok(await learning.evaluate(el=>el.scrollWidth<=el.clientWidth+2));
  await technical.locator('[data-action="learning-course"][data-os="linux"]').click();
  const input=page.locator('#lesson-input');
  // Zoom-narrowed desktop uses the compact action layout even with a mouse.
  const compact=width<=760||(phone&&height<=520);
  const cue=page.locator('#academy-step-announcement');
  assert.equal(await input.getAttribute('aria-describedby'),'lesson-target-text training-feedback');
  assert.equal(await cue.getAttribute('role'),'status');
  assert.equal(await cue.getAttribute('aria-live'),'polite');
  assert.equal(await cue.getAttribute('aria-atomic'),'true');
  const inputNode=phone?await input.evaluate(el=>{window.__academyOriginal=el;return el.isConnected;}):null;
  if(phone)assert.equal(inputNode,true);
  assert.equal(await input.evaluate(el=>document.activeElement===el),true,
   'opening Academy focuses the native typing field at '+width+'x'+height);
  const feedback=page.locator('#training-feedback');
  assert.equal(await feedback.getAttribute('role'),'status');
  assert.equal(await feedback.getAttribute('aria-live'),'polite');
  assert.equal(await feedback.getAttribute('aria-atomic'),'true');
  assert.equal(await input.getAttribute('aria-invalid'),'false');
  // A failed command must update the already-mounted status, not replace it.
  // This preserves an announceable live region on both phone and desktop.
  await page.evaluate(()=>{
    window.__academyFeedbackNode=document.querySelector('#training-feedback');
    window.__academyTypingNode=document.querySelector('#lesson-input');
    window.__academyStatusUpdates=0;
    window.__academyStatusObserver=new MutationObserver(records=>{window.__academyStatusUpdates+=records.length;});
    window.__academyStatusObserver.observe(window.__academyFeedbackNode,{childList:true,characterData:true,subtree:true});
  });
  await input.fill('not-an-actual-command');
  await input.press('Enter');
  assert.match(await feedback.innerText(),/Not quite/,'wrong input announces specific retry guidance');
  assert.equal(await input.getAttribute('aria-invalid'),'true','failed command sets native invalid state');
  assert.equal(await page.evaluate(()=>document.activeElement===window.__academyTypingNode),true,
    'submission keeps keyboard input focused');
  assert.deepEqual(await page.evaluate(()=>({
    feedback:document.querySelector('#training-feedback')===window.__academyFeedbackNode,
    input:document.querySelector('#lesson-input')===window.__academyTypingNode,
  })),{feedback:true,input:true},'failed command retains live-region and input DOM identity');
  await page.waitForFunction(()=>window.__academyStatusUpdates>0);
  await input.fill('correcting');
  assert.equal(await input.getAttribute('aria-invalid'),'false','editing clears the stale invalid state');
  assert.match(await feedback.innerText(),/Command edited/);
  const editedAnnouncement=await feedback.innerText();
  await input.fill('correcting more');
  assert.equal(await feedback.innerText(),editedAnnouncement,
   'typing additional characters cannot flood the live status');
  // Active compact typing deliberately hides the optional shuffle toolbar
  // while the virtual keyboard is open. Only click it in layouts where users
  // can actually reach it; error recovery above runs on every viewport.
  if(await page.locator('[data-action="training-shuffle"]').isVisible()){
    await page.locator('[data-action="training-shuffle"]').click();
    assert.equal(await feedback.evaluate(el=>el===window.__academyFeedbackNode),true,
     'reshuffling keeps the same live status for the new step');
    assert.equal(await input.evaluate(el=>el===window.__academyTypingNode),true,
     'reshuffling keeps the same editable native input');
    assert.equal(await input.getAttribute('aria-invalid'),'false');
    assert.equal(await input.inputValue(),'','reshuffle starts with a fresh command');
  }
  // The previous deliberately incorrect long input may append extra
  // character spans to the rendered reference. Remove the test draft
  // before reading its original command text in the full-course loop.
  // The reference sidebar is a keyboard navigation tool, not another
  // prompt to type. A rerender must not steal focus from the selected entry
  // or reopen the mobile software keyboard.
  await input.fill('practice draft');
  const glossary=page.locator('.mini-glossary [data-action="training-reference"]');
  for(const [index,key] of [[0,'Enter'],[1,'Space']]){
    await glossary.nth(index).focus();
    await page.keyboard.press(key);
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.action),'training-reference',
      'reference selection keeps keyboard focus in the command guide');
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.index),String(index),
      'focus returns to the chosen command after replacing the guide');
    assert.equal(await glossary.nth(index).getAttribute('aria-pressed'),'true');
    assert.equal(await input.inputValue(),'practice draft',
      'reading another command does not erase the active draft');
    assert.equal(await input.evaluate(el=>el===window.__academyTypingNode),true,
      'the native Academy input is still mounted after navigating the guide');
  }
  const review=page.locator(compact
    ?'.academy-mobile-entry .mobile-entry-actions [data-action="training-review"]'
    :'.terminal-inner > .training-buttons [data-action="training-review"]');
  await review.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.training-glossary').count(),1,
    'guide toggle reveals the full reference');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.action),'training-review',
    'revealing the full guide retains focus on the activated button');
  await page.keyboard.press('Space');
  assert.equal(await page.locator('.training-glossary').count(),0,
    'same focused guide button can hide the full reference');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.action),'training-review',
    'hiding the full guide retains focus, rather than moving to the typing field');

  // Resume command practice with its prior keyboard and pointer semantics.
  await input.focus();
  await input.fill('');
  let total=0;
  for(let i=0;i<20;i++){
   const steps=await page.locator('.terminal-bar').innerText();
   const m=steps.match(/STEP\s+(\d+)\s*\/\s*(\d+)/);
   assert.ok(m,'a numbered active step is displayed: '+steps);
   total=Number(m[2]);
   assert.equal(Number(m[1]),i+1,'step count must advance exactly once');
   const target=(await page.locator('#lesson-target-text').textContent()).trim();
   assert.ok(target.length>0,'command is available to keyboard and screen-reader users');
   await input.fill(target);
   if(i===0){
    // Clicking CHECK replaces the activated button with a NEXT button.
    // Focus must follow that new action rather than falling back to the body.
    const selector=compact
     ?'.academy-mobile-entry .mobile-entry-actions [data-action="training-submit"]'
     :'.terminal-inner > .training-buttons [data-action="training-submit"]';
    const check=page.locator(selector);
    await check.focus();
    await check.click();
    assert.match(await page.locator('#training-feedback').innerText(),/COMMAND RECOGNIZED/);
    assert.equal(await feedback.evaluate(el=>el===window.__academyFeedbackNode),true,
      'a correctly accepted command updates the same screen-reader status');
    assert.equal(await input.getAttribute('aria-invalid'),'false');
    assert.equal(await page.evaluate(()=>document.activeElement?.dataset.action),'training-next',
     'button activation must focus visible NEXT action at '+width+'x'+height);
    const next=page.locator(compact
     ?'.academy-mobile-entry .mobile-entry-actions [data-action="training-next"]'
     :'.terminal-inner > .training-buttons [data-action="training-next"]');
    await next.click();
   }else{
    // Physical Enter submits and, on second press, advances without
    // detaching focus from the real native input.
    await input.press('Enter');
    assert.match(await page.locator('#training-feedback').innerText(),/COMMAND RECOGNIZED/);
    assert.equal(await input.evaluate(el=>document.activeElement===el),true,
     'accepted command retains keyboard focus at step '+(i+1));
    await input.press('Enter');
   }
   if(i===total-1)break;
   assert.equal(await input.evaluate(el=>document.activeElement===el),true,
    'new command receives keyboard focus after advancing at step '+(i+2));
   assert.equal(await input.inputValue(),'','new command begins with clean input');
   assert.equal(await input.getAttribute('readonly'),null,'next step must be editable');
   const upcoming=(await page.locator('#lesson-target-text').textContent()).trim();
   assert.equal(await cue.textContent(),
    'Step '+(i+2)+' of '+total+'. Type: '+upcoming,
    'polite step cue reflects the next command exactly once');
   if(phone)assert.equal(await input.evaluate(el=>document.querySelector('#lesson-input')===window.__academyOriginal),true,
    'the native phone input remains the same DOM node');
   // Checkpoint at step three, then reload into a fresh browser document.
   // It must preserve shuffled command order but never a private typed draft.
   if(i===1){
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('keystoria.academy.checkpoints.v1')||'{}').linux);
    assert.equal(saved.index,2,'the next course step is committed locally');
    assert.equal(saved.answered,false);
    assert.equal(new Set(saved.order).size,total,'full randomized order persists');
    await input.fill('DO NOT STORE THIS PRIVATE COMMAND DRAFT');
    await page.reload({waitUntil:'domcontentloaded'});
    await page.locator('#app .brand-name').waitFor();
    const again=page.locator('.welcome-continue');
    if(await again.count()&&await again.isVisible())await again.click();
    const course=page.locator('[data-action="learn"][data-os="linux"]');
    assert.match(await course.innerText(),/CONTINUE COURSE/,
     'home card offers a clear way to resume an unfinished course');
    assert.match(await course.innerText(),new RegExp('IN PROGRESS\\s+2/'+total));
    await course.click();
    assert.match(await page.locator('.terminal-bar').innerText(),new RegExp('STEP\\s+0?3\\s*/\\s*'+total));
    assert.equal((await page.locator('#lesson-target-text').textContent()).trim(),upcoming,
     'the resumed course uses the original shuffled next command');
    assert.equal(await input.inputValue(),'','typed drafts must never survive a reload');
    assert.equal(await input.evaluate(el=>document.activeElement===el),true,
     'the resumed course returns focus to the native input');
    await page.evaluate(()=>{
      window.__academyTypingNode=document.querySelector('#lesson-input');
      window.__academyOriginal=window.__academyTypingNode;
      window.__academyFeedbackNode=document.querySelector('#training-feedback');
      window.__academyStatusObserver=new MutationObserver(()=>{});
      window.__academyStatusObserver.observe(window.__academyFeedbackNode,{childList:true});
    });
   }
  }
  assert.ok(total>1&&total<=20,'all lesson commands completed in finite number of steps');
  const complete=page.locator('#academy-complete-heading');
  assert.equal(await complete.textContent(),'MISSION ACCOMPLISHED.');
  assert.equal(await complete.getAttribute('tabindex'),'-1','completion heading receives managed focus but is not in Tab order');
  assert.equal(await complete.evaluate(el=>document.activeElement===el),true,
   'finishing the course focuses the result heading, not a removed input');
  assert.equal(await page.locator('#lesson-input').count(),0,'finished lesson has no stale typing input');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('keystoria.academy.checkpoints.v1')||'{}').linux),undefined,
   'successful completion clears the resumable checkpoint but keeps the completed badge');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement?.dataset.action),'training-restart',
   'Tab from completion heading reaches replay lesson');
  await page.evaluate(()=>window.__academyStatusObserver.disconnect());
  // Keep the existing completed Linux badge, then create an unfinished
  // Windows checkpoint and test the explicit privacy reset from the library.
  await page.locator('.training-nav [data-action="training-home"]').click();
  const welcomeBack=page.locator('.welcome-continue');
  if(await welcomeBack.count()&&await welcomeBack.isVisible())await welcomeBack.click();
  assert.equal(await page.locator('[data-action="academy-clear-progress"]').count(),0,
    'reset is hidden when no unfinished course exists');
  assert.match(await page.locator('[data-action="learn"][data-os="linux"]').innerText(),/COMPLETED/,
    'completed status remains after the checkpoint was cleared');
  await page.locator('[data-action="learn"][data-os="windows"]').click();
  await page.locator('#lesson-input').fill('THIS DRAFT IS NEVER SAVED');
  await page.locator('.training-nav [data-action="training-home"]').click();
  const homeAgain=page.locator('.welcome-continue');
  if(await homeAgain.count()&&await homeAgain.isVisible())await homeAgain.click();
  const clear=page.locator('[data-action="academy-clear-progress"]');
  assert.equal(await clear.count(),1,'reset appears when a course can be resumed');
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('keystoria.academy.checkpoints.v1')||'{}'));
  assert.ok(before.windows && !JSON.stringify(before).includes('THIS DRAFT'),
    'only the course step and shuffle, not native typing, may be stored');

  const cancelled=page.waitForEvent('dialog');
  const cancelClick=clear.click();
  const cancelDialog=await cancelled;
  assert.match(cancelDialog.message(),/Clear saved steps for 1 unfinished Field Academy course/);
  assert.match(cancelDialog.message(),/Completed-course badges will stay/);
  await cancelDialog.dismiss();
  await cancelClick;
  assert.equal(await clear.count(),1,'Cancel leaves the clear button and checkpoint intact');
  assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('keystoria.academy.checkpoints.v1')||'{}').windows));

  await clear.focus();
  const accepted=page.waitForEvent('dialog');
  const acceptClick=clear.press('Enter');
  const acceptDialog=await accepted;
  await acceptDialog.accept();
  await acceptClick;
  assert.equal(await clear.count(),0,'successful reset removes the now-unneeded control');
  assert.equal(await page.evaluate(()=>localStorage.getItem('keystoria.academy.checkpoints.v1')),null);
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'academy-course-heading',
    'reset restores keyboard focus to a stable heading instead of the body');
  assert.match(await page.locator('[data-action="learn"][data-os="linux"]').innerText(),/COMPLETED/,
    'clearing unfinished progress must not erase earned badges');
  assert.match(await page.locator('[data-action="learn"][data-os="windows"]').innerText(),/OPEN TERMINAL/,
    'cleared course offers a fresh start');
  assert.match(await dossier.locator('[data-dossier="academy"]').innerText(),/1 \/ 9/);
  assert.equal(await technical.getAttribute('data-next'),'course-network');
  assert.match(await dossier.locator('[data-dossier="academy"]').innerText(),/No unfinished courses/);
  // Exercise six specialist courses on the same real UI without executing commands.
  for(const courseId of ['git','network','docker','sql','python','services']){
   const card=page.locator('[data-action="learn"][data-os="'+courseId+'"]');
   await card.click();
   assert.equal(await page.locator('.academy-play').getAttribute('data-lesson'),courseId);
   const commandsSeen=new Set();
   for(let step=0;step<10;step++){
    const target=(await page.locator('#lesson-target-text').textContent()).trim();
    commandsSeen.add(target);
    await page.locator('#lesson-input').fill(target);
    await page.locator('#lesson-input').press('Enter');
    assert.match(await page.locator('#training-feedback').innerText(),/COMMAND RECOGNIZED/);
    const output=await page.locator('.sample-output pre').textContent();
    assert.ok(output.trim().length>0,'nonempty simulated output for '+target);
    if(target==='git branch --show-current')assert.equal(output.trim(),'main');
    if(courseId==='sql')assert.match(target,/^SELECT .*;$/);
    if(courseId==='docker')assert.match(target,/^docker /);
    if(courseId==='python')assert.match(target,/^python /);
    if(courseId==='services')assert.match(target,/^(systemctl|journalctl) /);
    await page.locator('#lesson-input').press('Enter');
   }
   assert.equal(commandsSeen.size,10);
   assert.match(await page.locator('#academy-complete-heading').innerText(),/MISSION ACCOMPLISHED/);
   assert.equal(await page.evaluate(id=>JSON.parse(localStorage.getItem('panic.lessons.v1')||'{}')[id],courseId),true);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=2);
   await page.locator('.training-nav [data-action="training-home"]').click();
   if(await welcome.count()&&await welcome.isVisible())await welcome.click();
   assert.match(await card.innerText(),/COMPLETED/);
  }
  // Exercise offline Lyric Lab challenge library without contacting a provider.
  await page.locator('[data-action="lyric-open"]').first().click();
  const rhythm=page.locator('#lyric-rhythm-library');
  assert.equal(await rhythm.locator('[data-action="lyric-rhythm"]').count(),3);
  const historyBefore=await page.evaluate(()=>localStorage.getItem('panic.lyric.history'));
  await rhythm.locator('[data-action="lyric-rhythm"][data-index="0"]').click();
  assert.match(await page.locator('#lyric-rhythm-active').innerText(),/90% ACCURACY/);
  await page.locator('#lyric-toggle').click();
  await page.locator('#lyric-input').waitFor();
  await page.locator('[data-action="lyric-rewind"]').click();
  assert.match(await page.locator('#lyric-rhythm-result').innerText(),/Practice only/);
  await page.locator('[data-action="lyric-retry"]').first().click();
  assert.match(await page.locator('#lyric-rhythm-result').innerText(),/Ready for the challenge/);
  await page.locator('#lyric-toggle').click();
  const words=await page.evaluate(async()=>{
   const {RHYTHM_CHALLENGES}=await import('/play/assets/ui/lyric-rhythm.js?v=0.1.0');
   const {parseLRC}=await import('/play/assets/ui/lyric-lab-core.js?v=0.52.0');
   const t=RHYTHM_CHALLENGES[0];
   return parseLRC(t.syncedLyrics,t.duration).words.map(w=>w.word);
  });
  for(const word of words){
   await page.locator('#lyric-input').fill(word);
   await page.locator('#lyric-input').press('Space');
  }
  assert.match(await page.locator('#lyric-rhythm-result').innerText(),/Challenge passed/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('panic.lyric.history')),historyBefore);
  await page.locator('[data-action="lyric-back"]').click();
  assert.equal(await rhythm.locator('[data-action="lyric-rhythm"]').count(),3);
  {
   const workshop=page.locator('#rhythm-workshop');
   const text='Follow the steady signal\nEvery word lights up\nFind your quiet rhythm\nLet the story begin';
   await page.locator('#workshop-title').fill('Workshop browser test');
   await page.locator('#workshop-text').fill(text);
   await page.locator('#workshop-bpm').selectOption('90');
   await page.locator('#workshop-beats').selectOption('8');
   await workshop.locator('[data-action="lyric-workshop-preview"]').click();
   assert.match(await page.locator('#workshop-preview').innerText(),/16 words · 90 BPM/);
   assert.equal(await page.locator('#workshop-preview li').count(),4);
   await page.locator('#workshop-text').fill('invalid');
   await workshop.locator('[data-action="lyric-workshop-play"]').click();
   assert.match(await page.locator('#workshop-status').innerText(),/4–16/);
   await page.locator('#workshop-text').fill(text);
   await workshop.locator('[data-action="lyric-workshop-play"]').click();
   assert.match(await page.locator('#lyric-rhythm-active').innerText(),/WORKSHOP · 95% ACCURACY/);
   await page.locator('#lyric-toggle').click();
   for(const word of text.split(/\s+/)){
    await page.locator('#lyric-input').fill(word);
    await page.locator('#lyric-input').press('Space');
   }
   assert.match(await page.locator('#lyric-finish-summary').innerText(),/Challenge passed.*No score saved/);
   assert.equal(await page.evaluate(()=>localStorage.getItem('panic.lyric.history')),historyBefore);
   await page.locator('[data-action="lyric-back"]').click();
   assert.equal(await workshop.count(),1);
   assert.equal(await page.locator('#workshop-title').inputValue(),'My rhythm chart');
  }
  await ctx.close();
 }
 assert.deepEqual(errors,[],'no uncaught runtime errors');
 console.log('PASS: Academy keyboard/button focus, persistent mobile input, step announcements and course completion');
}finally{await browser.close();}
