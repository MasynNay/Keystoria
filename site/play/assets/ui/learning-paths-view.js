import { learningPaths } from './learning-paths.js?v=0.1.0';
import { safe } from './helpers.js';
function actionTemplate(action){
 if(!action)return '<p>All currently available steps are reflected in your retained records. Replay any mode whenever you like.</p>';
 if(action.kind==='course')return `<button type="button" class="btn btn-outline" data-action="learning-course" data-os="${safe(action.os)}">${safe(action.label)}</button>`;
 if(action.kind==='speed')return `<button type="button" class="btn btn-outline" data-action="learning-speed" data-pack="${safe(action.pack)}">${safe(action.label)}</button>`;
 if(action.kind==='lyric')return `<button type="button" class="btn btn-outline" data-action="learning-lyric">${safe(action.label)}</button>`;
 if(action.kind==='story')return '<a href="#campaign-atlas">EXPLORE CAMPAIGN</a>';
 return '';
}
export function learningPathsTemplate(d,browserEdition=false){
 const paths=learningPaths(d,{browserEdition});
 return `<section class="learning-paths" id="learning-paths" aria-labelledby="learning-paths-heading"><h3 id="learning-paths-heading">PERSONAL LEARNING PATHS</h3><p>Choose an optional route. Suggestions use your existing local records only; no new tracking, combined rank, or mandatory daily streak. A cleared or expired record may change the suggested step.</p><div class="learning-path-grid">${paths.map(path=>`<details class="learning-path" data-learning-path="${path.id}" data-next="${path.next?.id??'complete'}"><summary><strong>${safe(path.title)}</strong><span>${path.done} / ${path.total} available steps</span></summary><p>${safe(path.detail)}</p><progress value="${path.done}" max="${path.total}" aria-label="${safe(path.title)} progress"></progress><ol>${path.steps.map(s=>`<li data-learning-step="${s.id}" data-status="${s.status}"><strong>${safe(s.label)}</strong><span>${s.status==='met'?'REACHED':s.status==='local'?'LOCAL EDITION':s.status==='next'?'SUGGESTED NEXT':'LATER'}</span><p>${safe(s.reason)}</p></li>`).join('')}</ol><div class="learning-next">${actionTemplate(path.next?.action)}</div></details>`).join('')}</div></section>`;
}
