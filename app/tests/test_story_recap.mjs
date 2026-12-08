import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS } from '../web/ui/missions.js';
import { SCENE_BEATS } from '../web/ui/scene-narratives.js';
import { STORYBOARDS } from '../web/ui/cinematic-storyboards.js';
import { MISSION_ICON_IDS,missionIcon } from '../web/ui/mission-icons.js';
import { MISSION_COLORS } from '../web/ui/mission-colors.js';
import { buildStoryRecap,reachedReelStep } from '../web/ui/story-recap.js';

test('every mission has distinct operation numbering and complete authored narrative, icon and palette',()=>{
 const ids=Object.keys(MISSIONS),numbers=ids.map(id=>Number(MISSIONS[id].no)).sort((a,b)=>a-b);
 assert.deepEqual(numbers,Array.from({length:ids.length},(_,i)=>i+1));
 assert.deepEqual([...MISSION_ICON_IDS].sort(),[...ids].sort());
 assert.deepEqual(Object.keys(MISSION_COLORS).sort(),[...ids].sort());
 for(const id of ids){
  assert.equal(SCENE_BEATS[id].length,12,id);
  assert.ok(SCENE_BEATS[id].every(beat=>beat.length===2&&beat.every(t=>typeof t==='string'&&t.trim())),id);
  assert.equal(STORYBOARDS[id].focus.length,11,id);
  assert.equal(STORYBOARDS[id].dialogue.length,11,id);
  assert.ok(STORYBOARDS[id].dialogue.every(t=>typeof t==='string'&&t.trim()),id);
  assert.match(missionIcon(id),new RegExp('data-mission-mark="'+id+'"'));
  assert.equal(MISSION_COLORS[id].length,3,id);
 }
});
test('recap exports only reached authored scenes and allowlisted metadata for every mission',()=>{
 for(const id of Object.keys(MISSIONS)){
  const hidden={code:'PRIVATE-ROOM',token:'SECRET-TOKEN',runId:'PRIVATE-RUN',players:[{name:'PRIVATE-NAME'}],target:{text:'PRIVATE-TYPING'},storyRecap:['PRIVATE-RECAP'],finishReason:'PRIVATE-REASON',fieldOps:{history:[{operator:'PRIVATE-OPERATOR'}]}};
  for(let n=0;n<=10;n++){
   const recap=buildStoryRecap({...hidden,phase:'lost',mission:id,objectivesComplete:n,difficulty:'standard',finalGrade:'S'});
   assert.equal(recap.filename,'keystoria-operation-'+MISSIONS[id].no+'-'+id+'-recap.txt');
   assert.equal((recap.text.match(/^SCENE /gm)||[]).length,n+1);
   assert.match(recap.text,/Grade: F/);
   for(let i=0;i<=n;i++)assert.ok(recap.text.includes(SCENE_BEATS[id][i][1]),id);
   for(let i=n+1;i<12;i++)assert.ok(!recap.text.includes('SCENE '+String(i+1).padStart(2,'0')+' / '),id);
   assert.doesNotMatch(recap.text,/PRIVATE-|SECRET-TOKEN/);
  }
  const win=buildStoryRecap({...hidden,phase:'won',mission:id,difficulty:'overdrive',finalGrade:'A'});
  assert.equal((win.text.match(/^SCENE /gm)||[]).length,12);
  assert.match(win.text,/Difficulty: Overdrive\nGrade: A/);
  assert.doesNotMatch(win.text,/PRIVATE-|SECRET-TOKEN/);
 }
});
test('recap rejects active or unknown missions and handles malformed fields conservatively',()=>{
 for(const room of [null,{}, {phase:'playing',mission:'station'}, {phase:'won',mission:'__proto__'}, {phase:'lost',mission:'unknown'}])assert.equal(buildStoryRecap(room),null);
 assert.equal(reachedReelStep({phase:'lost',stage:2,progress:1}),6);
 assert.equal(reachedReelStep({phase:'lost',objectivesComplete:100}),10);
 assert.equal(reachedReelStep({phase:'lost',objectivesComplete:-5}),0);
 const r=buildStoryRecap({phase:'won',mission:'station',difficulty:'__proto__',finalGrade:'<script>BAD</script>'});
 assert.match(r.text,/Difficulty: Not recorded\nGrade: Not recorded/);
 assert.doesNotMatch(r.text,/BAD|<script>/);
});
