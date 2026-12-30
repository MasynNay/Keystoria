const $=id=>document.getElementById(id);
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
function metric(parent,label,value,max,unit=''){
  const wrapper=make('div',undefined,'metric'),row=make('div'),bar=make('meter');
  row.append(make('span',label),make('strong',String(value)+(unit?' '+unit:'')+' / '+max+(unit?' '+unit:'')));
  bar.min=0;bar.max=max;bar.value=value;bar.setAttribute('aria-label',label);bar.setAttribute('aria-valuetext',String(value)+(unit?' '+unit:'')+' of '+max);
  wrapper.append(row,bar);parent.append(wrapper);
}
function outcomeCard(label,values,meterName,initial=false){
  const panel=make('article',undefined,'choice');panel.append(make('h3',label));
  if(!initial)panel.append(make('span',values.safe?'Stable outcome':'Warning outcome','result '+(values.safe?'good':'warn')));
  metric(panel,meterName,values.meter,100);metric(panel,'Integrity',values.integrity,100);metric(panel,'Reserve',values.seconds,999,'s');
  if(!initial&&!values.safe&&!values.warning)panel.append(make('p','Resource exhausted.','warn'));
  return panel;
}

const siteNav=document.querySelector('.site-nav');
if(siteNav&&['https:','http:'].includes(location.protocol))siteNav.hidden=false;
