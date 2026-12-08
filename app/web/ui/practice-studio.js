/** Explicit local-only custom practice decks; never executable commands or ranked records. */
export const STUDIO_KEY='keystoria.practiceStudio.v1';
export const STUDIO_LIMIT=8;
export const STUDIO_DURATIONS=Object.freeze([30,60,120]);
export function normalizeDeck(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||typeof value.title!=='string'||typeof value.passage!=='string')return null;
 if(value.title.length>80||value.passage.length>2400||!/^\x20*[\x20-\x7e]+$/.test(value.title)||!/^[\x20-\x7e\r\n\t]+$/.test(value.passage))return null;
 const title=value.title.trim().replace(/ +/g,' '),passage=value.passage.trim().replace(/[ \r\n\t]+/g,' ');
 if(!title||title.length>60||passage.length<20||passage.length>1200||!STUDIO_DURATIONS.includes(value.seconds))return null;
 return {title,passage,seconds:value.seconds};
}
export function validateStudioDecks(values){
 if(!Array.isArray(values)||values.length>STUDIO_LIMIT)return null;
 const decks=values.map(normalizeDeck);
 if(decks.some(d=>!d)||new Set(decks.map(d=>d.title.toLowerCase())).size!==decks.length)return null;
 return decks;
}
export function readStudio(storage){
 try{const raw=(storage??localStorage).getItem(STUDIO_KEY);if(!raw)return [];if(raw.length>20000)return [];return validateStudioDecks(JSON.parse(raw))??[];}catch{return [];}
}
export function writeStudio(decks,storage){
 const clean=validateStudioDecks(decks);if(!clean)return false;
 try{(storage??localStorage).setItem(STUDIO_KEY,JSON.stringify(clean));return true;}catch{return false;}
}
export function upsertDeck(decks,deck,replaceIndex=null){
 const clean=validateStudioDecks(decks),next=normalizeDeck(deck);if(!clean||!next)return null;
 if(replaceIndex!==null&&(!Number.isInteger(replaceIndex)||replaceIndex<0||replaceIndex>=clean.length))return null;
 if(replaceIndex===null){if(clean.length>=STUDIO_LIMIT)return null;clean.push(next);}else clean[replaceIndex]=next;
 return validateStudioDecks(clean);
}
export function importStudio(raw){
 if(typeof raw!=='string'||raw.length>20000)return null;
 try{const value=JSON.parse(raw);return value&&value.format==='keystoria.practiceStudio'&&value.version===1?validateStudioDecks(value.decks):null;}catch{return null;}
}
export function exportStudio(decks){
 const clean=validateStudioDecks(decks);return clean?JSON.stringify({format:'keystoria.practiceStudio',version:1,decks:clean},null,2):null;
}
