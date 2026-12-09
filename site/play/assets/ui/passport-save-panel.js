import {readPassport,savePassportResult} from './skills-passport.js?v=1';
/** User-triggered save only. Never write when rendering a result. */
export function passportSavePanel(record){
 const section=document.createElement('section');section.className='incident-card';section.setAttribute('aria-label','Save to Skills Passport');
 const p=document.createElement('p');p.textContent='Optional: save the latest result for this exercise on this device. No account or combined score. Saving replaces your previous saved result for this exercise.';
 const status=document.createElement('p');status.setAttribute('role','status');status.setAttribute('aria-label','Passport save status');
 const b=document.createElement('button');b.type='button';b.className='incident-button';b.textContent=readPassport().enabled?'Save to Skills Passport':'Enable passport and save result';
 b.disabled=!record;b.addEventListener('click',()=>{const ok=savePassportResult(record,{enable:true});status.textContent=ok?'Result saved to this device.':'Could not save. Browser storage may be unavailable.';if(ok)b.textContent='Save to Skills Passport'});
 const a=document.createElement('a');a.className='incident-back';a.href='skills-passport.html';a.textContent='Open Skills Passport (leave session)';
 section.append(p,b,status,a);return section;
}
