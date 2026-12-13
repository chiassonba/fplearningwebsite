'use strict';
const $=id=>document.getElementById(id);
const token=location.hash.slice(1);
const api='https://fplcalendar.onrender.com/v1/student/assignments/';
const grades={correct:'Correct · 1 point',incorrect:'Incorrect · 0 points',early:'Solution revealed before saving · 0 points'};
let attempt,index=0,code='',busy=false;
const current=()=>attempt.items[index];
const answer=()=>new FormData($('response')).get('answer')?.trim()||'';
const dirty=()=>attempt&&!attempt.finished&&current().reveal!=='locked'&&answer()!==(current().saved??'');
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
function button(text,fn){
 const b=node('button',text);
 b.onclick=fn;
 return b;
}
if(/^[a-f0-9]{64}$/.test(token)){
 $('intro').textContent='Enter your student number to begin or resume.';
 $('access').hidden=false;
}
function go(i){
 if(busy||i<0||i>=attempt.items.length)return;
 if(dirty()&&!confirm('Leave this question and discard your unsaved changes?'))return;
 index=i;
 $('notice').textContent='';
 render();
 $('panel').scrollIntoView({block:'nearest'});
}
function render(show=false){
 const {items,finished}=attempt,t=current(),locked=finished||t.reveal==='locked';
 $('gate').hidden=true;
 $('desk').hidden=$('leave').hidden=false;
 $('counter').textContent='Question '+(index+1)+' of '+items.length;
 const count=items.filter(q=>q.saved!==null).length;
 $('progress').textContent=finished?'Submitted':count+' of '+items.length+' saved';
 $('rail').replaceChildren(...items.map((q,i)=>{
  const b=button(String(i+1)+(q.saved!==null?' ✓':''),()=>go(i));
  b.setAttribute('aria-label','Question '+(i+1)+(q.saved!==null?', saved':''));
  if(i===index)b.setAttribute('aria-current','step');
  return b;
 }));
 $('title').textContent=t.title;
 $('prompt').textContent=t.prompt;
 $('reference').hidden=!t.formula;
 $('formula').textContent=t.formula||'';
 $('figure').replaceChildren(assignmentFigure(t));
 $('field').replaceChildren();
 if(t.choices){
  t.choices.forEach((choice,i)=>{
   const input=document.createElement('input');
   input.type='radio';input.name='answer';input.id=i?'option'+i:'answer';
   input.value=String(i);input.checked=t.saved===String(i);input.disabled=locked;input.required=true;
   const label=document.createElement('label');
   label.append(input,node('span',choice));$('field').append(label);
  });
 }else{
  const input=document.createElement('input');
  input.id=input.name='answer';input.value=t.saved??'';input.required=true;
  input.placeholder='Number or fraction';input.maxLength=120;input.readOnly=locked;
  input.autocomplete='off';$('field').append(input);
 }
 $('save').hidden=locked;
 $('state').textContent=finished?grades[t.result]:t.reveal==='early'?'Revealed early. This question earns zero points.':locked?'Saved answer locked.':t.saved!==null?'Answer saved.':'';
 $('prev').disabled=index===0;
 $('next').disabled=index===items.length-1;
 $('finish').hidden=finished;
 $('finish').disabled=count!==items.length;
 $('worked').open=show;
 $('solution').replaceChildren();
 if(t.solution)$('solution').append(node('p','Answer: '+t.solution.answer),node('p',t.solution.steps));
 $('results').hidden=!finished;
 if(finished){
  $('score').textContent='Score: '+items.filter(q=>q.result==='correct').length+' / '+items.length;
  $('breakdown').replaceChildren(...items.map((q,i)=>{
   const li=document.createElement('li');
   li.append(button(q.title+' · '+grades[q.result],()=>{go(i);$('panel').scrollIntoView();}));
   return li;
  }));
 }
}
async function request(action,extra={}){
 if(busy)return;
 busy=true;
 $('notice').textContent=action==='open'?'Opening assignment…':'Saving…';
 $('desk').inert=$('gate').inert=true;
 try{
  const res=await fetch(api+action,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
   headers:{'Content-Type':'application/json'},body:JSON.stringify({token,code,index,revision:attempt?.revision,...extra})});
  if(!res.ok){
   $('notice').textContent=({400:'Enter a number or fraction, or choose an option.',403:'Check your link and student number.',409:'This attempt changed. Refresh and enter your number to load the latest saved work.',429:'Please wait a minute before trying again.'})[res.status]||'Could not confirm your request. Please retry.';
   return;
  }
  attempt=await res.json();
  if(action==='open'){
   $('code').value='';
   const first=attempt.items.findIndex(q=>q.saved===null);
   index=first<0?0:first;
  }
  render(action==='reveal');
  $('notice').textContent=action==='save'?'Answer saved.':'';
  if(action==='finish')$('results').scrollIntoView();
 }catch{
  $('notice').textContent='Could not confirm your request. Check your connection and try again.';
 }finally{
  busy=false;$('desk').inert=$('gate').inert=false;
 }
}
$('access').onsubmit=e=>{e.preventDefault();code=$('code').value;request('open');};
$('response').onsubmit=e=>{e.preventDefault();if(!attempt.finished&&current().reveal!=='locked')request('save',{answer:answer()});};
$('response').oninput=()=>{
 $('notice').textContent='';
 $('state').textContent=dirty()?'Unsaved changes':current().saved!==null?'Answer saved.':'';
 $('finish').disabled=dirty()||attempt.items.some(t=>t.saved===null);
};
$('worked').querySelector('summary').onclick=e=>{
 const t=current();
 if(t.solution)return;
 e.preventDefault();
 const early=t.saved===null;
 if(early&&!confirm('You have not saved an answer. Revealing the solution will flag this question and give it zero points, even if you answer later. Reveal it?'))return;
 if(!early&&!confirm('Reveal the solution and permanently lock your saved answer?'+(dirty()?' Your unsaved changes will be discarded.':'')))return;
 request('reveal',{confirmEarly:early});
};
$('prev').onclick=()=>go(index-1);
$('next').onclick=()=>go(index+1);
$('finish').onclick=()=>{if(!dirty()&&confirm('Submit all saved answers? You cannot edit them afterwards.'))request('finish');};
$('leave').onclick=()=>location.reload();
window.addEventListener('hashchange',()=>location.reload());
window.addEventListener('beforeunload',e=>{if(dirty()){e.preventDefault();e.returnValue=true;}});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
$('figure').onclick=async e=>{
 if(!e.target.closest('svg'))return;
 if(document.fullscreenElement)await document.exitFullscreen();
 else if(document.fullscreenEnabled)await $('figure').requestFullscreen();
};
