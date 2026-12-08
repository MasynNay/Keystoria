/** Director Mode: only authored narrative and validated result labels leave the page.
 * Never serialize room snapshots, submitted text, player names, codes, or tokens.
 */
import { MISSIONS } from './missions.js';
import { SCENE_BEATS } from './scene-narratives.js';
const difficultyLabels=Object.freeze({story:'Cadet',standard:'Standard',overdrive:'Overdrive'});
export function reachedReelStep(room){
 if(room?.phase==='won')return 11;
 if(!room)return 0;
 const fallback=(room.stage===2?5:0)+(Number.isInteger(room.progress)?Math.max(0,room.progress):0);
 const count=Number.isInteger(room.objectivesComplete)?room.objectivesComplete:fallback;
 return Math.max(0,Math.min(10,count));
}
export function buildStoryRecap(room){
 if(!room||!['won','lost'].includes(room.phase)||typeof room.mission!=='string'||!Object.hasOwn(MISSIONS,room.mission)||!Object.hasOwn(SCENE_BEATS,room.mission))return null;
 const mission=MISSIONS[room.mission],beats=SCENE_BEATS[room.mission];
 if(!Array.isArray(beats)||beats.length!==12||beats.some(b=>!Array.isArray(b)||typeof b[0]!=='string'||typeof b[1]!=='string'))return null;
 const won=room.phase==='won',limit=reachedReelStep(room);
 const difficulty=typeof room.difficulty==='string'&&Object.hasOwn(difficultyLabels,room.difficulty)?difficultyLabels[room.difficulty]:'Not recorded';
 const grade=won?(['S','A','B'].includes(room.finalGrade)?room.finalGrade:'Not recorded'):'F';
 const lines=['KEYSTORIA / DIRECTOR MODE',mission.name,'Operation '+mission.no,'Result: '+(won?'Victory':'Mission ended before extraction'),'Difficulty: '+difficulty,'Grade: '+grade,'Objectives completed: '+limit+' / 11','Scenes reached: '+(limit+1)+' / 12','','This is an authored story recap, not a transcript or recording. Later scenes are omitted after a loss.',''];
 for(let i=0;i<=limit;i++){
  lines.push('SCENE '+String(i+1).padStart(2,'0')+' / '+beats[i][0],beats[i][1],'');
 }
 return {filename:'keystoria-operation-'+mission.no+'-'+room.mission+'-recap.txt',text:lines.join('\n')};
}
export function downloadStoryRecap(room){
 const recap=buildStoryRecap(room);
 if(!recap)return false;
 let url,link;
 try{
  url=URL.createObjectURL(new Blob([recap.text],{type:'text/plain;charset=utf-8'}));
  link=document.createElement('a');link.href=url;link.download=recap.filename;
  document.body.appendChild(link);link.click();return true;
 }catch{return false;}
 finally{
  link?.remove();
  if(url)window.setTimeout(()=>URL.revokeObjectURL(url),3000);
 }
}
