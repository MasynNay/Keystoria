import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {syncPages} from './build-rehearsal-pages.mjs';

export async function testStoryPages(browser,base,width){
  syncPages();
  const ctx=await browser.newContext({viewport:{width,height:844},acceptDownloads:true,hasTouch:width<800,isMobile:width<800});
  const errors=[],dir=mkdtempSync(join(tmpdir(),'keystoria-download-'));
  ctx.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  try{
    const page=await ctx.newPage();
    page.setDefaultTimeout(10000);
    await page.goto(base+'/');
    assert.equal(await page.locator('#stories a[href="last-ferry/"]').count(),1);
    assert.equal(await page.locator('#stories a[href="studio/"]').count(),1);
    const saved=[];
    async function verifyDownload(route,name){
      assert.equal(page.url(),base+'/'+route+'/');
      const [file]=await Promise.all([page.waitForEvent('download'),page.locator('.site-nav a[download]').click()]);
      assert.equal(file.suggestedFilename(),name);
      const bytes=readFileSync(await file.path());
      assert.ok(bytes.equals(readFileSync(new URL('../site/'+route+'/index.html',import.meta.url))));
      const path=join(dir,name);writeFileSync(path,bytes);saved.push(path);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1),false);
    }
    await page.locator('.hero a[href="last-ferry/"]').click();
    await page.locator('#play-story:enabled').waitFor();
    await verifyDownload('last-ferry','Keystoria-The-Last-Ferry.html');
    await page.locator('#play-story').click();
    await page.locator('.option').first().click();
    await page.locator('#trial-input').fill('light the ridge lanterns');
    await page.locator('#trial-input').press('Enter');
    await page.locator('#stage .result').waitFor();
    await page.locator('#leave').click();
    await page.locator('.site-nav a[href="../studio/"]').click();
    await page.locator('#share:enabled').waitFor();
    await verifyDownload('studio','Keystoria-Rehearsal-Studio.html');
    await page.locator('.site-nav a[href="../"]').click();
    await page.waitForURL(base+'/');
    await page.locator('#stories a[href="studio/"]').click();
    await page.locator('#edit-story').click();
    assert.equal(await page.locator('#drill-list button').count(),6);
    await ctx.setOffline(true);
    for(const [i,path] of saved.entries()){
      await page.goto(pathToFileURL(path).href);
      await page.locator(i?'#share:enabled':'#play-story:enabled').waitFor();
      assert.equal(await page.locator('.site-nav').isVisible(),false);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS: portfolio links, typing, Studio and offline copies at '+width+'px');
  }finally{
    await ctx.close();rmSync(dir,{recursive:true,force:true});
  }
}
