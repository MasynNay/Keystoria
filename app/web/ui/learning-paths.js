/** Explainable paths derived from existing validated local records.
 * No new storage, combined score, inferred personal traits or background work.
 */
const step=(id,label,reason,met,action,local=false)=>({id,label,reason,met:Boolean(met),action,local});
export function learningPaths(d,{browserEdition=false}={}){
 const courses=Array.isArray(d?.courses)?d.courses:[];
 const completed=id=>courses.some(c=>c.id===id&&c.completed===true);
 const resume=id=>courses.some(c=>c.id===id&&c.completed!==true&&Number.isInteger(c.progress));
 const course=(id,label)=>step('course-'+id,label,resume(id)?'Resume your saved Academy checkpoint.':'Practice simulated commands in Field Academy.',completed(id),{kind:'course',os:id,label:resume(id)?'RESUME COURSE':'OPEN COURSE'});
 const evidence=d?.learning??{};
 const general=step('regular','Finish a regular text drill','A positive saved text-drill result provides a starting point.',evidence.textRun,{kind:'speed',pack:'everyday',label:'START 30s DRILL'});
 const precision=step('precision','Reach 95% exact typing accuracy','Use an unassisted, positive text-drill result. Numpad and assisted records do not qualify.',evidence.exact95,{kind:'speed',pack:'everyday',label:'PRACTICE ACCURACY'});
 const lyric=step('lyric','Complete a saved Lyric Lab performance','Finish an ordinary song or original demo; offline challenge scores are not saved.',d?.lyricCount>0,{kind:'lyric',label:'OPEN LYRIC LAB'});
 const story=step('story','Win a story operation','Solo with ECHO or local co-op; story play requires the Python edition.',d?.storyWins>0,{kind:'story',label:'EXPLORE CAMPAIGN'},true);
 const firstCourse=courses.find(c=>!c.completed&&Number.isInteger(c.progress))??courses.find(c=>c.id==='linux')??courses[0];
 const academy=step('academy','Complete an Academy course','Choose a simulated technical course, or resume an unfinished one.',d?.completed>0,{kind:'course',os:firstCourse?.id??'linux',label:firstCourse&&!firstCourse.completed&&Number.isInteger(firstCourse.progress)?'RESUME COURSE':'OPEN COURSE'});
 const paths=[
  {id:'precision',title:'Keyboard confidence',detail:'Build an accurate, comfortable typing foundation.',steps:[general,precision,lyric]},
  {id:'technical',title:'Technical operator',detail:'Connect IT vocabulary with practical simulated commands.',steps:[course('linux','Linux terminal'),course('network','Network diagnostics'),step('tech-drill','Complete a technology vocabulary drill','Use a positive regular Technology pack result.',evidence.technologyRun,{kind:'speed',pack:'technology',label:'START TECHNOLOGY DRILL'}),course('git','Git fundamentals'),course('services','Linux service diagnostics')]},
  {id:'explorer',title:'Keystoria explorer',detail:'Try the distinct experiences without combining their scores.',steps:[general,academy,lyric,story]}
 ];
 return paths.map(path=>{
  const eligible=path.steps.filter(s=>!(browserEdition&&s.local));
  const next=eligible.find(s=>!s.met)??null;
  return {...path,done:eligible.filter(s=>s.met).length,total:eligible.length,next,steps:path.steps.map(s=>({...s,status:browserEdition&&s.local?'local':s.met?'met':s.id===next?.id?'next':'later'}))};
 });
}
