import { safe } from './helpers.js';
import { WORKSHOP_TEMPOS,WORKSHOP_BEATS,WORKSHOP_GOALS } from './rhythm-workshop.js?v=0.1.0';
const options=(values,selected,suffix='')=>values.map(n=>`<option value="${n}" ${n===selected?'selected':''}>${n}${suffix}</option>`).join('');
export function workshopPanel(){
 return `<section class="lyric-rhythm rhythm-workshop" id="rhythm-workshop" aria-labelledby="workshop-heading"><h2 id="workshop-heading">RHYTHM WORKSHOP.</h2><p>Turn your own original or permitted text into a timed practice chart with a generated electronic beat. Everything stays in this tab; no chart or result is saved. Returning to the library discards the chart, so keep your own copy of any text you want to reuse. Enter four to sixteen lines, three to twelve words per line, using printable ASCII. No timestamp or markup tags.</p><div class="workshop-fields"><label for="workshop-title">Chart title</label><input id="workshop-title" maxlength="60" autocomplete="off" value="My rhythm chart"><label for="workshop-text">One phrase per line</label><textarea id="workshop-text" rows="6" maxlength="2400" spellcheck="false">Follow the steady signal
Every word lights up
Find your quiet rhythm
Let the story begin</textarea><div class="workshop-options"><div><label for="workshop-bpm">Tempo</label><select id="workshop-bpm">${options(WORKSHOP_TEMPOS,100,' BPM')}</select></div><div><label for="workshop-beats">Beats per line</label><select id="workshop-beats">${options(WORKSHOP_BEATS,8)}</select></div><div><label for="workshop-goal">Accuracy goal</label><select id="workshop-goal">${options(WORKSHOP_GOALS,95,'%')}</select></div></div><div class="workshop-actions"><button type="button" class="btn btn-outline" data-action="lyric-workshop-preview">PREVIEW TIMING</button><button type="button" class="btn btn-primary" data-action="lyric-workshop-play">PRACTICE CHART</button></div></div><p id="workshop-status" role="status" aria-live="polite"></p><div id="workshop-preview"></div></section>`;
}
export function workshopPreview(chart){
 return `<p><strong>${chart.wordCount} words · ${chart.bpm} BPM · ${chart.beats} beats per line · ${chart.duration.toFixed(2)} seconds</strong></p><ol>${chart.preview.map(p=>`<li><span>${safe(p.time)}</span> ${safe(p.line)}</li>`).join('')}</ol>`;
}
