/** Session-only original timed-text charts. No provider, persistence or new clock. */
export const WORKSHOP_TEMPOS=Object.freeze([60,75,90,100,120,150,180]);
export const WORKSHOP_BEATS=Object.freeze([4,8,16]);
export const WORKSHOP_GOALS=Object.freeze([90,95,98,100]);
export function buildWorkshopChart(value){
 if(!value||typeof value!=='object'||typeof value.title!=='string'||typeof value.text!=='string')return null;
 if(value.title.length>60||!(/^[ -~]+$/).test(value.title)||value.text.length>2400||!(/^[ -~\r\n\t]+$/).test(value.text))return null;
 const title=value.title.trim().replace(/ +/g,' ');
 if(!title||!WORKSHOP_TEMPOS.includes(value.bpm)||!WORKSHOP_BEATS.includes(value.beats)||!WORKSHOP_GOALS.includes(value.goal))return null;
 const lines=value.text.trim().split(/\r?\n/).map(s=>s.trim().replace(/[ \t]+/g,' '));
 if(lines.length<4||lines.length>16||lines.some(line=>{
  const words=line.split(' ');
  return !line||line.length>100||words.length<3||words.length>12||words.some(word=>word.length>24||!/[a-z0-9]/i.test(word)||/[\[\]<>\r]/.test(word));
 }))return null;
 const times=lines.map((_,i)=>Math.round(i*value.beats*6000/value.bpm));
 const duration=Math.round(lines.length*value.beats*6000/value.bpm)/100+2;
 const stamp=cs=>String(Math.floor(cs/6000)).padStart(2,'0')+':'+String(Math.floor(cs/100)%60).padStart(2,'0')+'.'+String(cs%100).padStart(2,'0');
 return {id:'workshop-session',trackName:title,artistName:'YOUR WORKSHOP',duration,videoId:null,demo:true,rhythm:true,workshop:true,level:'Workshop',goal:value.goal,bpm:value.bpm,beats:value.beats,syncedLyrics:lines.map((line,i)=>'['+stamp(times[i])+'] '+line).join('\n'),preview:lines.map((line,i)=>({time:stamp(times[i]),line})),wordCount:lines.reduce((n,line)=>n+line.split(' ').length,0)};
}
