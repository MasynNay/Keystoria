$('play-story').addEventListener('click',e=>launchPlaytest(FERRY_PACK,'pack',0,e.currentTarget));
$('edit-story').addEventListener('click',()=>attempt(()=>{
  if(canReplace()){++importRequest;editor.replace(FERRY_PACK);rebuild();message('The Last Ferry is ready to edit.','good');}
}));
for(const [id,mode] of [['play-one','single'],['play-pack','pack']]){
  $(id).addEventListener('click',e=>attempt(()=>{
    const state=editor.snapshot();
    if(!editor.report().ok)throw Error('Resolve pack errors before playtesting.');
    launchPlaytest(state.pack,mode,state.selected,e.currentTarget);
  }));
}
