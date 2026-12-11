(() => {
 'use strict';
 const node=id=>document.getElementById(id);
 const attr=(el,name,value)=>value===null?el.removeAttribute(name):el.setAttribute(name,value);
 // In-memory only. IDs are resolved again on restore because some controls are rebuilt.
 function controls(ids){
  const state=ids.flatMap(id=>{
   const el=node(id);return el?[[id,el.value,el.checked,el.getAttribute('aria-invalid')]]:[];
  });
  return ()=>{
   for(const [id,value,checked,invalid] of state){
    const el=node(id);if(!el)continue;
    el.value=value;if(typeof checked==='boolean')el.checked=checked;attr(el,'aria-invalid',invalid);
   }
  };
 }
 function text(ids,attributes=[]){
  const state=ids.flatMap(id=>{
   const el=node(id);return el?[[id,el.textContent,el.hidden,attributes.map(name=>[name,el.getAttribute(name)])]]:[];
  });
  return ()=>{
   for(const [id,content,hidden,attrs] of state){
    const el=node(id);if(!el)continue;
    el.textContent=content;el.hidden=hidden;
    for(const [name,value] of attrs)attr(el,name,value);
   }
  };
 }
 globalThis.FPLExploreState=Object.freeze({controls,text});
})();
