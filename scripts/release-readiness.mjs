/** Pure release evidence evaluator. It never publishes or changes a repository. */
export const AUTOMATED=Object.freeze([
 ['pages','Deploy Keystoria portfolio'],
 ['engine','Validate Local Co-op Security'],
 ['install','Validate Clean Local Installation'],
 ['package','Validate Local Release Candidate'],
 ['mobile','Validate Mobile Typing'],
 ['themes','Validate Keystoria themes'],
 ['lyrics','Validate Lyric Provider Recovery'],
 ['numpad','Validate Numpad Challenge'],
 ['vocabulary','Validate Speed Lab Vocabulary']
].map(([id,name])=>Object.freeze({id,name})));
export const MANUAL=Object.freeze([
 ['windows','Windows first launch, browser opening, solo play and restart'],
 ['macos','macOS first launch, browser opening, solo play and restart'],
 ['linux','Linux first launch, port conflict, solo play and shutdown'],
 ['mobile','Physical mobile device typing, keyboard reopening and scrolling'],
 ['accessibility','Keyboard-only and real screen-reader use; contrast, motion and larger text'],
 ['backup','Private backup round trip in a fresh profile; deselected records preserved'],
 ['story','Representative solo and human co-op, reconnect during briefing/play/role switch'],
 ['release-notes','Review release notes, known limitations and distribution instructions']
].map(([id,name])=>Object.freeze({id,name})));
const sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const safeInteger=n=>Number.isSafeInteger(n)&&n>0;
const validDate=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const nonempty=(s,n)=>typeof s==='string'&&s.trim().length>0&&s.length<=n;
const safeText=s=>String(s).replace(/[\r\n\t|]/g,' ').replace(/[<>]/g,'');
export function blankManual(commit){
 if(!sha(commit))throw Error('A full lowercase Git commit SHA is required.');
 return {format:'keystoria.manual-acceptance.v1',commit,checks:MANUAL.map(({id})=>({id,status:'pending',date:'',environment:'',notes:''}))};
}
export function evaluate({commit,runs,artifacts,manual,now=new Date()}){
 if(!sha(commit))throw Error('A full lowercase Git commit SHA is required.');
 if(!Array.isArray(runs)||!Array.isArray(artifacts))throw Error('Runs and artifacts must be arrays.');
 if(!(now instanceof Date)||!Number.isFinite(now.getTime()))throw Error('Invalid evaluation date.');
 const automatic=AUTOMATED.map(g=>{
  const same=runs.filter(r=>r&&r.name===g.name&&r.head_sha===commit&&r.head_branch==='main'&&['push','workflow_dispatch'].includes(r.event)&&safeInteger(r.id)&&safeInteger(r.run_number)&&safeInteger(r.run_attempt));
  same.sort((a,b)=>b.run_number-a.run_number||b.run_attempt-a.run_attempt||b.id-a.id);
  const r=same[0];
  if(!r)return {...g,state:'missing',detail:'No exact-revision main-branch run'};
  const state=r.status==='completed'?(r.conclusion==='success'?'passed':r.conclusion==='cancelled'?'cancelled':'failed'):'pending';
  return {...g,state,detail:r.status==='completed'?String(r.conclusion):String(r.status),runId:r.id,runAttempt:r.run_attempt};
 });
 const packageRun=automatic.find(g=>g.id==='package');
 const name='keystoria-local-candidate-'+commit;
 const matching=artifacts.filter(a=>a&&a.name===name&&a.workflow_run?.id===packageRun.runId&&a.workflow_run?.head_sha===commit&&safeInteger(a.id));
 const candidate=matching.find(a=>a.expired===false&&Number.isFinite(Date.parse(a.expires_at))&&Date.parse(a.expires_at)>now.getTime()&&safeInteger(a.size_in_bytes));
 const artifact=packageRun.state==='passed'&&candidate?{state:'passed',detail:'Unexpired candidate artifact',id:candidate.id}:{state:'missing',detail:'No unexpired artifact from the passing exact-revision packaging run'};
 const current=manual?.format==='keystoria.manual-acceptance.v1'&&manual.commit===commit&&Array.isArray(manual.checks);
 const human=MANUAL.map(g=>{
  const matching=current?manual.checks.filter(c=>c?.id===g.id):[];
  if(matching.length!==1)return {...g,state:'missing',detail:current?'Missing or duplicate acceptance record':'No acceptance record for this commit'};
  const c=matching[0];
  if(c.status==='failed')return {...g,state:'failed',detail:'Manual check reported failed'};
  if(c.status!=='passed')return {...g,state:'pending',detail:'Manual verification outstanding'};
  if(!validDate(c.date)||Date.parse(c.date)>now.getTime()||!nonempty(c.environment,160)||!nonempty(c.notes,1000))return {...g,state:'invalid',detail:'Pass requires date, environment and concrete notes'};
  return {...g,state:'passed',detail:'Manually attested: '+safeText(c.environment)+' · '+c.date};
 });
 return {commit,automatic,artifact,human,ready:automatic.every(g=>g.state==='passed')&&artifact.state==='passed'&&human.every(g=>g.state==='passed')};
}
export function markdown(report){
 const line=g=>'| '+g.name+' | '+g.state+' | '+safeText(g.detail)+(g.runId?' ([run '+g.runId+'](https://github.com/MasynNay/Keystoria/actions/runs/'+g.runId+'))':'')+' |';
 return ['# Keystoria release readiness','', 'Commit: `'+report.commit+'`','',report.ready?'All required evidence recorded. Human release authorization is still required.':'NOT READY — one or more release gates remain open.','','| Automated gate | State | Evidence |','| --- | --- | --- |',...report.automatic.map(line),line({name:'Candidate archive',...report.artifact}),'','| Manual acceptance | State | Evidence |','| --- | --- | --- |',...report.human.map(line),'','Manual records are attestations, not automated proof. This tool never publishes a release.',''].join('\n');
}
