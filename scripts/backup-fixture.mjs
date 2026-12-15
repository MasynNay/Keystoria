/** Synthetic data only. Use real recordResult for campaign persistence. */
export function populateBackupFixture(storage,recordResult,lessons){
 recordResult({phase:'won',runId:'qa-portable-run',mission:'concord_beacon',difficulty:'standard',players:[],finalScore:321,finalGrade:'A'},storage);
 const data={
 'panic.lessons.v1':{linux:true},
 'keystoria.academy.checkpoints.v1':{linux:{index:1,answered:false,errors:0,order:lessons.linux.commands.map((_,i)=>i)}},
 'panic.speed.results.v1':[{pack:'technology',seconds:30,wpm:55,accuracy:98,at:'2026-01-01T00:00:00.000Z'}],
 'panic.lyric.history':[{title:'Original demo',artist:'Keystoria',date:'2026-01-01T00:00:00.000Z',wpm:45,accuracy:96,points:200,skipped:1}],
 'keystoria.passport.v1':{version:1,enabled:true,records:[{kind:'incident',id:'endpoint',firstTry:3,evidence:6}]},
 'panic.preferences.v1':{theme:'midnight',largerType:true,highContrast:false,reducedMotion:true}
 };
 for(const [key,value] of Object.entries(data))storage.setItem(key,JSON.stringify(value));
 storage.setItem('panic.best.concord_beacon','321');
 storage.setItem('qa-unrelated','must-not-export');
}
