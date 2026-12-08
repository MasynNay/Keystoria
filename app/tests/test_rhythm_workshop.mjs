import test from 'node:test';
import assert from 'node:assert/strict';
import {buildWorkshopChart,WORKSHOP_TEMPOS,WORKSHOP_BEATS,WORKSHOP_GOALS} from '../web/ui/rhythm-workshop.js';
import {parseLRC} from '../web/ui/lyric-lab-core.js';
import {rhythmOutcome} from '../web/ui/lyric-rhythm.js';
const input={title:'New chart',text:'Follow the steady signal\nEvery word lights up\nFind your quiet rhythm\nLet the story begin',bpm:100,beats:8,goal:95};
test('all supported chart settings roundtrip through actual Lyric Lab parser',()=>{
 for(const bpm of WORKSHOP_TEMPOS)for(const beats of WORKSHOP_BEATS)for(const goal of WORKSHOP_GOALS){
  const chart=buildWorkshopChart({...input,bpm,beats,goal}),parsed=parseLRC(chart.syncedLyrics,chart.duration);
  assert.equal(chart.videoId,null);assert.equal(chart.demo,true);assert.equal(chart.rhythm,true);assert.equal(chart.workshop,true);
  assert.equal(parsed.lines.length,4);assert.equal(parsed.words.length,16);assert.equal(chart.wordCount,16);
  assert.equal(parsed.lines[0].time,0);assert.ok(parsed.lines.at(-1).time<chart.duration);
  parsed.lines.forEach((line,i)=>assert.ok(Math.abs(line.time-i*beats*60/bpm)<=.00501));
  assert.equal(rhythmOutcome(chart,{correct:16,attempts:16,total:16,skipped:0}),'passed');
  assert.equal(rhythmOutcome(chart,{correct:16,attempts:16,total:16,skipped:0,invalid:true}),'practice');
 }
});
test('reject parser injection, malformed lines, invalid limits and unsupported options',()=>{
 const bad=[null,{}, {...input,title:''},{...input,title:'x'.repeat(61)},{...input,bpm:0},{...input,beats:1},{...input,goal:99},{...input,text:'a b c'},{...input,text:Array(17).fill('a b c').join('\n')},{...input,text:input.text.replace('Follow','[00:12] Follow')},{...input,text:input.text.replace('Follow','<00:12> Follow')},{...input,text:input.text.replace('Follow','🦊 Follow')},{...input,text:input.text.replace('Follow','x'.repeat(25))},{...input,text:input.text.replace('Follow','!!!')},{...input,text:input.text.replace('Every word lights up','one two')},{...input,text:input.text.replace('Every','\nEvery')}];
 for(const value of bad)assert.equal(buildWorkshopChart(value),null);
 assert.equal(buildWorkshopChart({...input,text:'x'.repeat(2401)}),null);
 const chart=buildWorkshopChart({...input,title:'  New  chart ',text:input.text.replaceAll('\n','\r\n').replace('the steady','the\t steady'),videoId:'forbidden',artistName:'forbidden'});
 assert.equal(chart.trackName,'New chart');assert.equal(chart.artistName,'YOUR WORKSHOP');assert.equal(chart.videoId,null);
 assert.equal(chart.preview[0].line,'Follow the steady signal');
});
test('minute rollover and longest allowed chart remain finite and ordered',()=>{
 const chart=buildWorkshopChart({...input,bpm:60,beats:16,text:Array(16).fill('Follow the steady signal').join('\n')});
 const parsed=parseLRC(chart.syncedLyrics,chart.duration);
 assert.equal(chart.duration,258);assert.equal(parsed.lines.length,16);assert.equal(parsed.lines.at(-1).time,240);assert.equal(chart.preview.at(-1).time,'04:00.00');
});
