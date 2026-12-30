const packData=JSON.parse($('story-data').textContent);
if(!validatePack(packData).ok){
  $('book-title').textContent='Unable to open story';
  $('instructions').textContent='The story failed validation. Export a fresh copy from Rehearsal Studio.';
}else{
  const first=packData.drills[0],stats=routeStats(packData,nextIndex);
  const visited=new Set();
  document.title=first.title+' · Keystoria';
  $('book-title').textContent=first.title;
  $('world').textContent=first.setting;
  $('intro').textContent=first.brief;
  $('length').textContent=stats.min===stats.max?String(stats.min):stats.min+'–'+stats.max;
  $('sequences').textContent=stats.sequences.toLocaleString('en-US');
  const updateCoverage=()=>{$('coverage').textContent=visited.size+' / '+stats.choices;};
  updateCoverage();
  $('play-story').disabled=false;
  $('play-story').addEventListener('click',e=>launchPlaytest(packData,'pack',0,e.currentTarget,visited));
  dialog.addEventListener('close',()=>{updateCoverage();$('play-story').textContent='Start story';});
}
