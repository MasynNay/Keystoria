import { SCENE_BEATS } from '../web/ui/scene-narratives.js';
import { renderFrontierScene } from '../web/ui/scene-frontier.js';
import { currentShot } from '../web/ui/cinematic-storyboards.js';
import { learningPaths } from '../web/ui/learning-paths.js';
import { masterySummary, mergeMastery, masteryFromRuns } from '../web/ui/story-mastery.js';
import { reachedReelStep, reelFrame, storyReelTemplate } from '../web/ui/story-reel.js';
import { campaignSummary, campaignAtlasTemplate, CAMPAIGN_IDS } from '../web/ui/campaign-atlas.js';
import { readCareer, readHistory, recordResult, MILESTONES } from '../web/ui/progression.js';
import { RHYTHM_CHALLENGES, rhythmOutcome } from '../web/ui/lyric-rhythm.js';
import { parseLRC } from '../web/ui/lyric-lab-core.js';
import { playerMilestones } from '../web/ui/player-milestones.js';
/** Training reference integrity and isolation: no command execution is exposed. */
import test from 'node:test';
import { summarizePlayerDossier, playerDossierTemplate } from '../web/ui/player-dossier.js';
import assert from 'node:assert/strict';
import { LESSONS, matchesCommand, savedLessons, saveLesson } from '../web/ui/lessons.js';
import { trainingTemplate, trainingLibrary } from '../web/ui/training-view.js';
import { LESSON_OUTPUTS } from '../web/ui/lesson-output.js';
import { COMMAND_GUIDES } from '../web/ui/command-guides.js';

const saved = new Map();
globalThis.localStorage = {
  getItem(key) { return saved.get(key) ?? null; },
  setItem(key, value) { saved.set(key, String(value)); },
};
const header = () => '<header>TEST HEADER</header>';
const session = (os, overrides = {}) => ({
  os, index:0, answered:false, errors:0, completed:false, review:false, errorMessage:'', draft:'', ...overrides,
});

test('nine separate courses teach curated real commands with context', () => {
  assert.deepEqual(Object.keys(LESSONS).sort(), ['docker','git','linux','macos','network','python','services','sql','windows']);
  for (const [id,lesson] of Object.entries(LESSONS)) {
    const count=['git','network','docker','sql','python','services'].includes(id)?10:14;
    assert.equal(lesson.commands.length,count);
    assert.ok(lesson.story.length>60);
    for (const command of lesson.commands) {
      assert.ok(command.text.length>1);
      assert.ok(command.title.length>3);
      assert.ok(command.detail.length>25);
    }
    assert.equal(new Set(lesson.commands.map(c=>c.text)).size,count);
  }
});

test('platform differences are accurate rather than pretending Linux equals macOS', () => {
  assert.ok(LESSONS.macos.commands.some(c=>c.text==='open .'));
  assert.ok(LESSONS.macos.commands.some(c=>c.text==='sw_vers'));
  assert.ok(LESSONS.windows.commands.some(c=>c.text==='Get-Service'));
  assert.ok(LESSONS.windows.commands.some(c=>c.text==='Get-Process'));
  assert.ok(LESSONS.linux.commands.some(c=>c.text==='ps aux'));
  assert.ok(LESSONS.linux.commands.some(c=>c.text==='chmod u+x script.sh'));
});

test('typing preserves meaningful case, ignores only accidental whitespace', () => {
  assert.equal(matchesCommand('  ls   -la  ','ls -la'),true);
  assert.equal(matchesCommand('get-childitem','Get-ChildItem'),false);
  assert.equal(matchesCommand('ls -l','ls -la'),false);
  assert.equal(matchesCommand('rm -rf /','pwd'),false);
});

test('all 102 real commands have clearly fictionalized example output', () => {
  for (const [os, lesson] of Object.entries(LESSONS)) {
    assert.equal(LESSON_OUTPUTS[os].length, lesson.commands.length);
    for (const output of LESSON_OUTPUTS[os]) assert.ok(output.length >= 4);
  }
});

test('training UI makes simulated safety and context unmistakable', () => {
  const page = trainingTemplate(session('windows'),header);
  assert.match(page,/SIMULATED CONSOLE/);
  assert.match(page,/No real shell commands are executed|nothing runs|nothing was executed/i);
  assert.match(page,/WHAT DOES IT DO/);
  assert.match(page,/Get-Location/);
  assert.match(page,/CHECK COMMAND/);
  assert.match(page,/PS C:/);
});

test('correct answer creates visible success state and a manual next step', () => {
  const page = trainingTemplate(session('linux',{answered:true}),header);
  assert.match(page,/COMMAND RECOGNIZED/);
  assert.match(page,/SIMULATED TERMINAL OUTPUT/);
  assert.match(page,/home\/operator/);
  assert.match(page,/NEXT COMMAND/);
  assert.doesNotMatch(page,/CHECK COMMAND ↵/);
});

test('optional full guide and completed guide include all fourteen explanations', () => {
  for (const options of [{review:true},{completed:true,index:13}]) {
    const page=trainingTemplate(session('macos',options),header);
    assert.match(page,/YOUR FIELD MANUAL/);
    assert.match(page,/screencapture -i screenshot.png/);
    assert.match(page,/man open/);
  }
});

test('completion is stored locally and corrupt browser storage is tolerated', () => {
  assert.match(trainingLibrary(),/OPEN TERMINAL/);
  saveLesson('linux');
  assert.equal(savedLessons().linux,true);
  assert.match(trainingLibrary(),/COMPLETED ✓/);
  saved.set('panic.lessons.v1','{not-json');
  assert.deepEqual(savedLessons(),{});
});

test('Git and network lessons retain exact command case and platform context',()=>{
 for(const id of ['git','network']){
  const lesson=LESSONS[id];
  assert.equal(lesson.commands.length,10);
  assert.match(lesson.note,/simulated|never sends traffic/);
  for(let index=0;index<lesson.commands.length;index++){
   const command=lesson.commands[index];
   const html=trainingTemplate(session(id,{index,answered:true,referenceIndex:index}),header);
   assert.match(html,/SIMULATED TERMINAL OUTPUT/);
   assert.match(html,/WHAT DOES IT DO/);
   assert.ok(LESSON_OUTPUTS[id][index].trim().length>0);
   assert.equal(matchesCommand(command.text,command.text),true);
  }
  const complete=trainingTemplate(session(id,{completed:true,index:9}),header);
  assert.match(complete,/All 10 commands completed/);
  assert.match(complete,/YOUR FIELD MANUAL/);
 }
 assert.ok(LESSONS.network.commands.some(c=>c.text==='ping -n 4 192.0.2.1'));
 assert.ok(LESSONS.network.commands.some(c=>c.text==='ping -c 4 192.0.2.1'));
 assert.ok(LESSONS.git.commands.some(c=>c.text==='git diff --staged'));
 assert.match(trainingLibrary(),/9 hands-on practice courses/);
});

test('Docker and SQL courses teach inspection only, with aligned simulated output and reference',()=>{
 for(const id of ['docker','sql']){
  const lesson=LESSONS[id];
  assert.equal(lesson.commands.length,10);
  assert.match(lesson.note,/simulated/);
  for(let index=0;index<lesson.commands.length;index++){
   const command=lesson.commands[index];
   assert.match(command.text,id==='docker'?/^docker /:/^SELECT .*;$/);
   const html=trainingTemplate(session(id,{index,answered:true,referenceIndex:index}),header);
   assert.match(html,/SIMULATED TERMINAL OUTPUT/);
   assert.match(html,/WHAT DOES IT DO/);
   assert.ok(LESSON_OUTPUTS[id][index].trim().length>0);
   assert.equal(matchesCommand(command.text,command.text),true);
   if(id==='sql')assert.match(html,/sqlite>/);
  }
  assert.match(trainingTemplate(session(id,{completed:true,index:9}),header),/All 10 commands completed/);
 }
 assert.ok(LESSONS.docker.commands.some(c=>c.text==='docker compose ps -a'));
 assert.ok(LESSONS.sql.commands.some(c=>c.text.includes(' JOIN ')));
 assert.match(trainingLibrary(),/9 hands-on practice courses/);
});

test('every Academy command has one matching guide and nonempty illustrative output',()=>{
 assert.deepEqual(Object.keys(COMMAND_GUIDES).sort(),Object.keys(LESSONS).sort());
 assert.deepEqual(Object.keys(LESSON_OUTPUTS).sort(),Object.keys(LESSONS).sort());
 for(const [id,lesson] of Object.entries(LESSONS)){
  assert.equal(COMMAND_GUIDES[id].length,lesson.commands.length);
  assert.equal(LESSON_OUTPUTS[id].length,lesson.commands.length);
  for(const guide of COMMAND_GUIDES[id])for(const field of ['use','benefit','caution'])
   assert.ok(typeof guide[field]==='string'&&guide[field].trim().length>10,id+' has contextual '+field);
  for(const output of LESSON_OUTPUTS[id])assert.ok(output.trim().length>0);
 }
});
test('SQL sample outputs refer to the same five fictional inventory records',()=>{
 const rows=LESSON_OUTPUTS.sql[0].split('\n').slice(1).map(line=>line.split('|').map(value=>value.trim()));
 assert.equal(rows.length,5);
 assert.equal(rows.reduce((sum,row)=>sum+Number(row[1]),0),58);
 assert.equal(LESSON_OUTPUTS.sql[5].trim().split('\n').at(-1),'5');
 assert.equal(LESSON_OUTPUTS.sql[6].trim().split('\n').at(-1),'58');
 assert.deepEqual(LESSON_OUTPUTS.sql[1].split('\n').slice(1),rows.filter(row=>Number(row[1])<10).map(row=>row[0]));
 assert.equal(LESSON_OUTPUTS.sql[9].split('\n').length,6);
});


test('Python tooling and systemd diagnostics provide ten simulated independent steps each',()=>{
 for(const id of ['python','services']){
  const lesson=LESSONS[id];
  assert.equal(lesson.commands.length,10);
  assert.match(lesson.note,/simulated/);
  for(let index=0;index<10;index++){
   const task=lesson.commands[index];
   assert.match(task.text,id==='python'?/^python /:/^(systemctl|journalctl) /);
   assert.equal(matchesCommand(task.text,task.text),true);
   const html=trainingTemplate(session(id,{index,answered:true,referenceIndex:index}),header);
   assert.match(html,/SIMULATED TERMINAL OUTPUT/);
   assert.match(html,/WHAT DOES IT DO/);
  }
  assert.match(trainingTemplate(session(id,{completed:true,index:9}),header),/All 10 commands completed/);
 }
 assert.ok(LESSONS.python.commands.some(c=>c.text==='python -m pip check'));
 assert.ok(LESSONS.services.commands.some(c=>c.text==='systemctl --failed'));
 assert.match(trainingLibrary(),/9 hands-on practice courses/);
});

test('unified player dossier reads existing bounded histories without writes or metric mixing',()=>{
 const values=new Map([
  ['panic.lessons.v1',JSON.stringify({linux:true,windows:'true',unknown:true})],
  ['panic.speed.results.v1',JSON.stringify([{pack:'numpad',seconds:30,wpm:100,cpm:220,accuracy:97,practiceMode:'mobile-exact'},{pack:'fake',seconds:30,wpm:999,accuracy:100}])],
  ['panic.lyric.history',JSON.stringify([{title:'<img src=x>',artist:'Demo',date:'2026-11-28T00:00:00Z',wpm:50,accuracy:92,points:300,skipped:2}])],
  ['panic.career.v1',JSON.stringify({runs:4,wins:2,best:100})],
 ]);
 const storage={getItem:k=>values.get(k)??null,setItem(){throw Error('unexpected write')},removeItem(){throw Error('unexpected removal')}};
 const d=summarizePlayerDossier(storage,new Date('2026-11-28T12:00:00Z'));
 assert.equal(d.completed,1);
 assert.equal(d.courses.length,9);
 assert.equal(d.speedCount,1);
 assert.equal(d.speed.unit,'CPM');
 assert.equal(d.speed.value,220);
 assert.equal(d.speed.mode,'Phone exact');
 assert.equal(d.activity,null);
 assert.equal(d.storyWins,2);
 const html=playerDossierTemplate({storage,browserEdition:true});
 assert.match(html,/220 CPM/);
 assert.match(html,/&lt;img src=x&gt;/);
 assert.doesNotMatch(html,/<img src=x>/);
 assert.match(html,/local Python edition/);
 assert.match(html,/No new tracking/);
 const empty=playerDossierTemplate({storage:{getItem(){throw Error('blocked')}}});
 assert.match(empty,/No saved regular drill yet/);
 assert.match(empty,/0 \/ 9/);
});

 test('journey achievements derive twelve bounded milestones without adding storage',()=>{
 const d={courses:Array.from({length:9}),completed:3,speedCount:10,lyricCount:3,storyWins:5,activity:null};
 const badges=playerMilestones(d), by=id=>badges.find(b=>b.id===id);
 assert.equal(badges.length,12);
 assert.equal(by('academy-three').earned,true);
 assert.equal(by('academy-all').earned,false);
 assert.equal(by('speed-five').value,5);
 assert.equal(by('lyric-three').earned,true);
 assert.equal(by('story-five').earned,true);
 assert.equal(by('explorer').earned,true);
 assert.equal(by('guided-three').available,false);
 assert.equal(by('guided-three').earned,false);
 const enabled=playerMilestones({...d,activity:{total:3,days:2}}).find(b=>b.id==='guided-three');
 assert.equal(enabled.earned,true);
 const cleared=playerMilestones({...d,speedCount:0}).find(b=>b.id==='explorer');
 assert.equal(cleared.earned,false);
 });

 test('three original offline rhythm challenges have bounded timed charts and exact qualification',()=>{
 assert.equal(RHYTHM_CHALLENGES.length,3);
 assert.equal(new Set(RHYTHM_CHALLENGES.map(t=>t.id)).size,3);
 assert.deepEqual(RHYTHM_CHALLENGES.map(t=>t.goal),[90,95,98]);
 assert.deepEqual(RHYTHM_CHALLENGES.map(t=>t.bpm),[90,120,150]);
 for(const t of RHYTHM_CHALLENGES){
  const chart=parseLRC(t.syncedLyrics,t.duration);
  assert.ok(chart.words.length>=30);
  assert.ok(chart.lines.at(-1).time<t.duration);
  const n=chart.words.length,m={total:n,correct:n,attempts:n,skipped:0};
  assert.equal(rhythmOutcome(t,m),'passed');
  assert.equal(rhythmOutcome(t,{...m,correct:n-1,skipped:1}),'incomplete');
  assert.equal(rhythmOutcome(t,{...m,attempts:n*2}),'accuracy');
  assert.equal(rhythmOutcome(t,{...m,invalid:true}),'practice');
 }
 });

 test('campaign atlas covers all 30 worlds and migrates legacy wins without inventing progress',()=>{
 const map=new Map([['panic.career.v1',JSON.stringify({runs:3,wins:2,best:100,worlds:['station','inkbound','unknown']})]]);
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v))};
 let c=readCareer(storage);
 assert.deepEqual(c.completedMissions,['station','inkbound']);
 assert.deepEqual(c.worlds,['station']);
 assert.equal(CAMPAIGN_IDS.length,30);
 assert.equal(new Set(CAMPAIGN_IDS).size,30);
 assert.equal(campaignSummary(c).next,'hollow');
 for(let i=0;i<26;i++){
  recordResult({phase:'won',runId:'atlas-'+i,mission:i===0?'aurora_arc':'hollow',difficulty:'normal',players:[],finalScore:1},storage);
 }
 c=readCareer(storage);
 assert.ok(c.completedMissions.includes('aurora_arc'),'victory survives the 24-run history retention');
 assert.equal(campaignSummary(c).completed,4);
 assert.equal(MILESTONES.find(b=>b.id==='all-worlds').unlocked(c),false);
 recordResult({phase:'lost',runId:'lost',mission:'outbreak',difficulty:'normal',players:[],finalScore:1},storage);
 assert.equal(readCareer(storage).completedMissions.includes('outbreak'),false);
 const full=campaignSummary({completedMissions:CAMPAIGN_IDS});
 assert.equal(full.next,null);assert.deepEqual(full.groups.map(g=>g.completed),[6,6,6,6,6]);
 assert.match(campaignAtlasTemplate({career:c,browserEdition:true}),/local Python edition/);
 assert.doesNotMatch(campaignAtlasTemplate({career:c,browserEdition:true}),/data-action="campaign-select"/);
 });

 test('story mastery retains best grade per difficulty without promoting losses or unknown difficulty',()=>{
 const map=new Map([['panic.history.v1',JSON.stringify([{runId:'old',won:true,mission:'station',difficulty:'story',grade:'A'},{runId:'loss',won:false,mission:'hollow',difficulty:'overdrive',grade:'S'}])]]);
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v))};
 assert.equal(readCareer(storage).mastery.station.story,'A');
 const submit=(id,mission,difficulty,grade,phase='won')=>recordResult({phase,runId:id,mission,difficulty,finalGrade:grade,players:[],finalScore:100},storage);
 submit('best','station','story','S');
 submit('worse','station','story','B');
 submit('standard','station','standard','A');
 submit('overdrive','station','overdrive','B');
 submit('bad','hollow','overdrive','S','lost');
 for(let i=0;i<25;i++)submit('extra-'+i,'hollow','standard','B');
 const m=masterySummary(readCareer(storage));
 assert.equal(m.mastery.station.story,'S');assert.equal(m.mastery.station.standard,'A');assert.equal(m.mastery.station.overdrive,'B');
 assert.equal(m.mastery.hollow.overdrive,undefined);assert.equal(m.cleared,4);assert.equal(m.total,90);assert.equal(m.mastered,1);assert.equal(m.sGrades,1);
 assert.deepEqual(mergeMastery({station:{story:'F',standard:'S',fake:'S'},unknown:{story:'S'}}),{station:{standard:'S'}});
 assert.deepEqual(masteryFromRuns([{won:true,mission:'station',difficulty:'story'}]),{station:{story:'cleared'}});
 assert.deepEqual(masteryFromRuns([{won:true,mission:'station',difficulty:'normal',grade:'S'}]),{});
 });
 test('cinematic replay never exposes future scenes after defeat',()=>{
 assert.equal(reachedReelStep({phase:'lost',objectivesComplete:0}),0);
 assert.equal(reachedReelStep({phase:'lost',stage:2,progress:2}),7);
 assert.equal(reachedReelStep({phase:'lost',objectivesComplete:99}),10);
 assert.equal(reachedReelStep({phase:'won'}),11);
 const frame=reelFrame({phase:'lost',mission:'station',objectivesComplete:2},11);
 assert.equal(frame.step,2);assert.equal(frame.limit,2);
 assert.equal(reelFrame({phase:'won',mission:'station'},11).step,11);
 });


test('cinematic replay exposes an announced status and only enables reached-scene navigation',()=>{
 const room={
  phase:'lost',mission:'station',stage:0,progress:2,objectivesComplete:2,
  role:'hacker',fieldOps:{},target:{text:'Restore the signal',explanation:'Follow the verified signal'},
  currentObjective:'Restore the signal',worldWarning:false,crisisActive:false
 };
 const html=storyReelTemplate(room);
 assert.match(html,/class="story-reel-text" role="status" aria-live="polite" aria-atomic="true"/);
 assert.match(html,/role="group" aria-label="Jump to a reached scene"/);
 const buttons=[...html.matchAll(/<button[^>]*data-action="reel-jump"[^>]*>/g)].map(match=>match[0]);
 assert.equal(buttons.length,12,'the replay keeps a stable twelve-scene navigation model');
 assert.match(buttons[0],/aria-current="step"/,'the opening scene is identified as current');
 assert.equal(buttons[2].includes('disabled'),false,'the last reached scene remains selectable');
 assert.match(buttons[3],/aria-label="Scene 4, not reached"/,'future scenes are named and unavailable after an early loss');
 assert.match(buttons[11],/aria-label="Scene 12, not reached"/,'the finale is identified as unavailable after an early loss');
 assert.equal(buttons[3].includes('disabled'),true,'future scene buttons are disabled');
 assert.equal(buttons[11].includes('disabled'),true,'the finale button is disabled after an early loss');
 assert.match(html,/Revisit only the scenes your squad reached/);
});

 test('learning paths derive only eligible local records, preserve assistance and numpad boundaries',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v))};
 const paths=(browserEdition=true)=>learningPaths(summarizePlayerDossier(storage),{browserEdition});
 const by=(id,browserEdition=true)=>paths(browserEdition).find(p=>p.id===id);
 assert.equal(by('precision').next.id,'regular');
 assert.equal(by('technical').next.id,'course-linux');
 assert.equal(by('explorer').total,3);
 assert.equal(by('explorer',false).total,4);
 assert.equal(by('explorer').steps.at(-1).status,'local');
 map.set('panic.speed.results.v1',JSON.stringify([{pack:'numpad',seconds:30,wpm:60,cpm:300,accuracy:100},{pack:'everyday',seconds:30,wpm:0,accuracy:100}]));
 assert.equal(by('precision').next.id,'regular');
 map.set('panic.speed.results.v1',JSON.stringify([{pack:'everyday',seconds:30,wpm:40,accuracy:100,practiceMode:'mobile-assisted'}]));
 assert.equal(by('precision').next.id,'precision');
 map.set('panic.speed.results.v1',JSON.stringify([{pack:'everyday',seconds:30,wpm:40,accuracy:94.9,practiceMode:'standard-exact'}]));
 assert.equal(by('precision').next.id,'precision');
 map.set('panic.speed.results.v1',JSON.stringify([{pack:'technology',seconds:30,wpm:40,accuracy:95,practiceMode:'mobile-exact'}]));
 assert.equal(by('precision').next.id,'lyric');
 map.set('panic.lessons.v1',JSON.stringify({linux:true,network:true}));
 assert.equal(by('technical').next.id,'course-git');
 assert.equal(by('technical').done,3);
 map.set('panic.lyric.history',JSON.stringify([{title:'demo',artist:'Keystoria',date:'2026-01-01T00:00:00Z',wpm:40,accuracy:97,points:100,skipped:0}]));
 assert.equal(by('precision').next,null);
 assert.equal(by('explorer').next,null);
 assert.equal(by('explorer',false).next.id,'story');
 const before=JSON.stringify([...map]);
 assert.match(playerDossierTemplate({storage,browserEdition:true}),/PERSONAL LEARNING PATHS/);
 assert.equal(JSON.stringify([...map]),before);
 map.delete('panic.speed.results.v1');
 assert.equal(by('precision').next.id,'regular');
 });

 test('learning paths maintain consistent next-step and eligibility invariants across retained record combinations',()=>{
 const ids=['linux','network','git','services'];
 for(let bits=0;bits<512;bits++){
  const courses=ids.map((id,i)=>({id,completed:!!(bits&(1<<i)),progress:null}));
  const d={courses,completed:courses.filter(c=>c.completed).length,learning:{textRun:!!(bits&16),exact95:!!(bits&32),technologyRun:!!(bits&64)},lyricCount:bits&128?1:0,storyWins:bits&256?1:0};
  for(const browserEdition of [false,true])for(const path of learningPaths(d,{browserEdition})){
   const eligible=path.steps.filter(s=>s.status!=='local');
   assert.equal(path.total,eligible.length);
   assert.equal(path.done,eligible.filter(s=>s.status==='met').length);
   assert.equal(path.next?.id??null,eligible.find(s=>!s.met)?.id??null);
   assert.equal(path.steps.filter(s=>s.status==='next').length,path.next?1:0);
   assert.equal(path.steps.filter(s=>s.status==='local').length,browserEdition&&path.id==='explorer'?1:0);
  }
 }
 const paths=learningPaths({courses:[{id:'network',completed:false,progress:2}],learning:{textRun:true}});
 assert.equal(paths.find(p=>p.id==='explorer').next.action.os,'network');
 assert.equal(paths.find(p=>p.id==='explorer').next.action.label,'RESUME COURSE');
 });

 test('Lanterns of the Rift has twelve distinct scene descriptions and evolving canyon art',()=>{
 assert.equal(SCENE_BEATS.rift_lanterns.length,12);
 assert.equal(new Set(SCENE_BEATS.rift_lanterns.map(b=>b[0])).size,12);
 const room={mission:'rift_lanterns'};
 const start=renderFrontierScene(room,0,false),end=renderFrontierScene(room,11,false);
 assert.match(start,/data-frontier-world="rift_lanterns"/);
 assert.notEqual(start,end);
 assert.match(currentShot(room,10).dialogue,/shelter beacon/i);
 });

 test('Tidal Archive includes twelve evolving underwater frames, original dialogue and campaign placement',()=>{
 assert.equal(CAMPAIGN_IDS.at(-5),'tide_archive');
 assert.equal(SCENE_BEATS.tide_archive.length,12);
 assert.equal(new Set(SCENE_BEATS.tide_archive.map(b=>b[0])).size,12);
 const room={mission:'tide_archive'};
 const frames=Array.from({length:12},(_,step)=>renderFrontierScene(room,step,false));
 assert.equal(new Set(frames).size,12);
 assert.ok(frames.every(frame=>frame.includes('data-frontier-world="tide_archive"')));
 assert.match(currentShot(room,10).dialogue,/surface recovery beacon/i);
 assert.equal(campaignSummary({completedMissions:CAMPAIGN_IDS.slice(0,-5)}).next,'tide_archive');
 });

 test('Sunward Observatory includes twelve evolving desert frames, original dialogue and campaign placement',()=>{
 assert.equal(CAMPAIGN_IDS.at(-4),'sunward_observatory');
 assert.equal(SCENE_BEATS.sunward_observatory.length,12);
 assert.equal(new Set(SCENE_BEATS.sunward_observatory.map(b=>b[0])).size,12);
 const room={mission:'sunward_observatory'};
 const frames=Array.from({length:12},(_,step)=>renderFrontierScene(room,step,false));
 assert.equal(new Set(frames).size,12);
 assert.ok(frames.every(frame=>frame.includes('data-frontier-world="sunward_observatory"')));
 assert.match(currentShot(room,10).dialogue,/meridian beacon/i);
 assert.equal(campaignSummary({completedMissions:CAMPAIGN_IDS.slice(0,-4)}).next,'sunward_observatory');
 });

 test('Stormglass Relay includes twelve evolving alpine frames, original dialogue and campaign placement',()=>{
 assert.equal(CAMPAIGN_IDS.at(-3),'stormglass_relay');
 assert.equal(SCENE_BEATS.stormglass_relay.length,12);
 assert.equal(new Set(SCENE_BEATS.stormglass_relay.map(b=>b[0])).size,12);
 const room={mission:'stormglass_relay'};
 const frames=Array.from({length:12},(_,step)=>renderFrontierScene(room,step,false));
 assert.equal(new Set(frames).size,12);
 assert.ok(frames.every(frame=>frame.includes('data-frontier-world="stormglass_relay"')));
 assert.match(currentShot(room,10).dialogue,/all clear signal/i);
 assert.equal(campaignSummary({completedMissions:CAMPAIGN_IDS.slice(0,-3)}).next,'stormglass_relay');
 });

 test('Verdant Sanctuary includes twelve evolving botanical frames, original dialogue and campaign placement',()=>{
 assert.equal(CAMPAIGN_IDS.at(-2),'verdant_sanctuary');
 assert.equal(SCENE_BEATS.verdant_sanctuary.length,12);
 assert.equal(new Set(SCENE_BEATS.verdant_sanctuary.map(b=>b[0])).size,12);
 const room={mission:'verdant_sanctuary'};
 const frames=Array.from({length:12},(_,step)=>renderFrontierScene(room,step,false));
 assert.equal(new Set(frames).size,12);
 assert.ok(frames.every(frame=>frame.includes('data-frontier-world="verdant_sanctuary"')));
 assert.match(currentShot(room,10).dialogue,/sanctuary renewal beacon/i);
 assert.equal(campaignSummary({completedMissions:CAMPAIGN_IDS.slice(0,-2)}).next,'verdant_sanctuary');
 });

 test('Concord Beacon includes twelve evolving five-channel frames, original dialogue and campaign placement',()=>{
 assert.equal(CAMPAIGN_IDS.at(-1),'concord_beacon');
 assert.equal(SCENE_BEATS.concord_beacon.length,12);
 assert.equal(new Set(SCENE_BEATS.concord_beacon.map(b=>b[0])).size,12);
 const room={mission:'concord_beacon'};
 const frames=Array.from({length:12},(_,step)=>renderFrontierScene(room,step,false));
 assert.equal(new Set(frames).size,12);
 assert.ok(frames.every(frame=>frame.includes('data-frontier-world="concord_beacon"')));
 assert.match(currentShot(room,10).dialogue,/Concord Beacon/i);
 assert.equal(campaignSummary({completedMissions:CAMPAIGN_IDS.slice(0,-1)}).next,'concord_beacon');
 for(const name of ['CANYON','ARCHIVE','SUNWARD','STORMGLASS','VERDANT'])assert.ok(frames[11].includes(name));
 });
 test('all 30 campaign worlds have scene narratives and all 90 difficulty slots',()=>{
 for(const id of CAMPAIGN_IDS){assert.ok(Array.isArray(SCENE_BEATS[id]),id);assert.equal(SCENE_BEATS[id].length,12,id);}
 assert.equal(masterySummary({}).total,90);
 assert.equal(campaignSummary({completedMissions:CAMPAIGN_IDS}).completed,30);
 });

 test('career commit survives legacy mirror failure and suppresses replayed old runs',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem(k,v){if(k==='panic.history.v1')throw Error('quota');map.set(k,v)}};
 const run=i=>({phase:'won',runId:'run-'+i,mission:'concord_beacon',difficulty:'standard',players:[],finalScore:123,finalGrade:'A'});
 for(let i=0;i<40;i++)recordResult(run(i),storage);
 assert.equal(readCareer(storage).runs,40);assert.equal(readHistory(storage).length,24);
 recordResult(run(0),storage);assert.equal(readCareer(storage).runs,40);
 assert.equal(readCareer(storage).mastery.concord_beacon.standard,'A');
 assert.equal(JSON.parse(map.get('panic.career.v1')).seenRunIds.length,40);
 });
 test('failed canonical career write leaves previous saved progress intact and retry is safe',()=>{
 const map=new Map([['panic.history.v1',JSON.stringify([{runId:'legacy',mission:'station',won:true,score:5}])]]);let fail=true;
 const storage={getItem:k=>map.get(k)??null,setItem(k,v){if(fail&&k==='panic.career.v1')throw Error('quota');map.set(k,v)}};
 const result={phase:'won',runId:'new',mission:'hollow',difficulty:'story',players:[],finalScore:30,finalGrade:'S'};
 assert.equal(recordResult(result,storage).length,1);assert.equal(readCareer(storage).runs,1);
 fail=false;recordResult(result,storage);recordResult(result,storage);
 assert.equal(readCareer(storage).runs,2);assert.equal(readHistory(storage).length,2);assert.deepEqual(readCareer(storage).completedMissions,['station','hollow']);
 });
