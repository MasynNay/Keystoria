/** Insert a validated copy as inert data. The executable script stays identical for every story. */
export function renderStoryFile(template,source,{validatePack,LIMITS}){
  const marker='@@STORY_DATA@@';
  if(template.split(marker).length!==2)throw Error('Invalid story template.');
  const pack=JSON.parse(JSON.stringify(source));
  if(!validatePack(pack).ok)throw Error('Fix validation errors before creating a playable story.');
  const raw=JSON.stringify(pack);
  if(new TextEncoder().encode(raw).length>LIMITS.bytes)throw Error('Story exceeds 128 KiB.');
  const encoded=raw.replace(/[<>&]/gu,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
  return template.replace(marker,()=>encoded);
}
