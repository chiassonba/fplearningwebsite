
(() => {
 'use strict';
 const storageKey='fpl-progress-number';
 const nativeButton=document.currentScript?.dataset.numberButton, numberHost=document.currentScript?.dataset.numberHost;
 const local=['127.0.0.1','localhost'].includes(location.hostname);
 const configured=document.currentScript?.dataset.endpoint||globalThis.FPLabProgressEndpoint||(local?location.origin:'');
 if(!configured)return;
 const endpoint=new URL(configured);
 if(endpoint.protocol!=='https:'&&!(endpoint.protocol==='http:'&&local&&['127.0.0.1','localhost'].includes(endpoint.hostname)))return;
 const page=location.pathname.split('/').at(-1),lab=page.replace(/\.html$/,'');
 const problems=new Map(), quizProblems=new WeakMap();
 let pendingWrite=Promise.resolve();
 function send(action,data){
  const url=new URL('/v1/student/'+action,endpoint), body=JSON.stringify(data);
  const options={credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{'Content-Type':'application/json'},body,cache:'no-store',keepalive:new Blob([body]).size<60000};
  const sendOnce=async()=>{
   const response=await fetch(url,options);
   const receipt=await response.json();
   return response.ok&&receipt.recorded===true;
  };
  // Keep this page's submissions in click order. Retry with the original event ID.
  const current=pendingWrite.then(()=>sendOnce().catch(sendOnce));
  pendingWrite=current.catch(()=>{});
  return current;
 }
 const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
 const box=el('div'),status=el('span');
 const analysisField=document.getElementById('analysis-student-code');
 const input=analysisField||el('input');
 const valid=value=>/^[0-9]{1,12}$/.test(value);
 let active='';
 try{const saved=localStorage.getItem(storageKey);const migrated=saved===null?sessionStorage.getItem(storageKey):saved;if(valid(migrated)){active=migrated;if(saved===null)localStorage.setItem(storageKey,active);}}catch{try{const saved=sessionStorage.getItem(storageKey);if(valid(saved))active=saved;}catch{}}
 const studentNumber=()=> input.value.trim()===active ? active : '';
 const confirmation=el('button','Set number'), clear=el('button','Clear');
 clear.type='button';clear.setAttribute('aria-label','Clear student number');
 confirmation.type='button';
 status.role='status';status.id='fpl-number-status';status.style.display='block';
 input.autocomplete='off';input.inputMode='numeric';input.enterKeyHint='done';input.maxLength=12;input.spellcheck=false;
 input.setAttribute('aria-describedby',status.id);
 input.value=active;
 function note(){
  const proposed=input.value.trim();
  status.textContent=proposed!==active
    ? 'Press Enter or Set number to confirm.'
    : active ? 'Using student number '+active+' in this browser.' : '';
  confirmation.hidden=proposed===active;clear.hidden=!active;
 }
 function confirmNumber(){
  const proposed=input.value.trim();
  if(proposed&&!valid(proposed)){status.textContent='Use digits only.';return;}
  active=proposed;input.value=active;
  try{localStorage.setItem(storageKey,active);}catch{}
  try{sessionStorage.removeItem(storageKey);}catch{}
  note();
 }
 input.addEventListener('input',note);
 input.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.isComposing){event.preventDefault();confirmNumber();}
 });
 confirmation.addEventListener('click',confirmNumber);
 clear.addEventListener('click',()=>{input.value='';confirmNumber();input.focus();});
 window.addEventListener('storage',event=>{if(event.key!==storageKey&&event.key!==null)return;const cleanInput=input.value.trim()===active;active=valid(event.newValue)?event.newValue:'';if(cleanInput||!active)input.value=active;note();});
 if(!analysisField){
  box.setAttribute('style','margin:0;max-width:100%;color:inherit;padding:.2rem 0;font:.92rem/1.4 system-ui');
  const label=el('label','Student number (optional) ');
  input.style.width='8ch';
  label.append(input);box.append(label,confirmation,clear,status);
  const toolbar=nativeButton&&document.getElementById(nativeButton);
  const dedicated=numberHost&&document.getElementById(numberHost);
  if(toolbar){
   const slot=el('span');
   slot.style.cssText='display:inline-flex;max-width:100%;vertical-align:top;margin:0 0 .45rem .65rem;align-items:flex-start;flex-wrap:wrap;';
   label.style.cssText='display:inline-flex;align-items:center;gap:.3rem;flex-wrap:wrap;';
   clear.style.marginLeft=confirmation.style.marginLeft='.35rem';
   toolbar.after(slot);slot.append(box);
  }else if(dedicated){dedicated.append(box);}
  else globalThis.FPLMountStudentNumber=(where)=>{if(where&&box.parentNode!==where)where.prepend(box);};
 }else{
  input.closest('label').after(confirmation,clear,status);
 }
 note();

 function graphic(id,kind,showLabels=true){
  const svg=document.getElementById(id);
  if(!svg||typeof svg.getCTM!=='function')return;
  const base=svg.getCTM()?.inverse();
  if(!base)return;
  const chart=kind==='chart';
  const clean=v=>Math.round(v*1000)/1000;
  const transform=(x,y,m)=>{const t=new DOMPoint(x,y).matrixTransform(m).matrixTransform(base);return [clean(t.x),clean(t.y)];};
  const shapes=[];
  const query='path,polygon,polyline,line,rect,circle,ellipse';
  for(const node of svg.querySelectorAll(query)){
   if(node.closest('defs,marker,clipPath,mask,pattern')||typeof node.getTotalLength!=='function')continue;
   const matrix=node.getCTM();if(!matrix)continue;
   const style=getComputedStyle(node),stroke=style.stroke;
   if(style.display==='none'||style.visibility==='hidden'||+style.opacity===0||style.strokeOpacity==='0')continue;
   if(!chart&&(stroke==='rgb(38, 58, 83)'||stroke==='rgb(89, 117, 147)'))continue;
   let length;try{length=node.getTotalLength();}catch{continue;}
   if(!Number.isFinite(length)||length<1)continue;
   const tag=node.localName,closed=['polygon','rect','circle','ellipse'].includes(tag)||(tag==='path'&&/z\s*$/i.test(node.getAttribute('d')||''));
   let points;
   if(tag==='line'){
    points=[transform(+node.getAttribute('x1'),+node.getAttribute('y1'),matrix),transform(+node.getAttribute('x2'),+node.getAttribute('y2'),matrix)];
   }else if(tag==='polyline'||tag==='polygon'){
    points=Array.from(node.points).slice(0,chart?420:55).map(pt=>transform(pt.x,pt.y,matrix));
   }else{
    const total=chart&&tag==='circle'?8:Math.max(8,Math.min(45,Math.ceil(length/10)));
    points=Array.from({length:total+1},(_,i)=>{const pt=node.getPointAtLength(i*length/total);return transform(pt.x,pt.y,matrix);});
   }
   if(points.length<2||!points.every(pt=>pt.every(Number.isFinite)))continue;
   const fit=node.dataset.regression;
   const role=fit==='linear'||fit==='quadratic'?fit+'-fit':node.classList.contains('grid')?'grid':style.strokeDasharray!=='none'?'guide':stroke==='rgb(255, 212, 135)'?'accent':stroke==='rgb(153, 202, 255)'?'secondary':'outline';
   shapes.push({length,path:{points,closed,role}});
  }
  const labels=[];
  for(const n of showLabels?svg.querySelectorAll('text'):[]){
   const m=n.getCTM(),value=n.textContent.trim().replace(/\s+/g,' ').slice(0,chart?44:28);
   if(!m||!value||n.closest('defs')||getComputedStyle(n).display==='none')continue;
   try{const q=n.getStartPositionOfChar(0),[x,y]=transform(q.x,q.y,m);if(Number.isFinite(x)&&Number.isFinite(y))labels.push({x,y,text:value});}catch{}
   if(labels.length>=(chart?60:20))break;
  }
  if(!shapes.length)return;
  const kept=chart?shapes.slice(0,800):shapes.sort((a,b)=>b.length-a.length).slice(0,30);
  return {kind,paths:kept.map(x=>x.path),labels};
 }
 const describe=x=>Array.isArray(x)?x.map(describe).join('; '):String(x??'');
 const clean=(x,max)=>describe(x).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').trim().slice(0,max);
 const lines=v=>(Array.isArray(v)?v:describe(v).split(/\n+/)).map(x=>clean(x,750)).filter(Boolean).slice(0,22);

 function notation(node){
  if(!node)return '';
  if(node.nodeType===3)return node.textContent;
  if(node.nodeType!==1)return '';
  const tag=node.localName,txt=Array.from(node.childNodes,notation).join('');
  if(tag==='br')return '\n';
  if(tag==='sup'||tag==='sub'){
   const source=tag==='sup'?'0123456789-+()in':'0123456789-+()aehijklmnoprstuvx';
   const target=tag==='sup'?'⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺⁽⁾ⁱⁿ':'₀₁₂₃₄₅₆₇₈₉₋₊₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ';
   const a=Array.from(txt.trim());
   return a.every(c=>source.includes(c))?a.map(c=>Array.from(target)[source.indexOf(c)]).join(''):(tag==='sup'?'^(':'_(')+txt+')';
  }
  if(tag==='strong'&&node.nextElementSibling&&!/[:.?!]\s*$/.test(txt))return txt+': ';
  if(['p','li','div'].includes(tag)&&node.nextElementSibling)return txt+'\n';
  return txt;
 }
 globalThis.FPLMathText=(node)=>notation(typeof node==='string'?document.querySelector(node):node).trim();
 globalThis.FPLReadWork=(selector,children)=>{
  const e=document.querySelector(selector);if(!e)return [];
  const read=globalThis.FPLMathText;
  return children?[...e.querySelectorAll(children)].map(read):read(e).split(/\n+/).map(x=>x.trim()).filter(Boolean);
 };

 globalThis.FPLTrackCheck=(skill,seed,correct,details)=>{
  const code=studentNumber();
  if(!code||typeof correct!=='boolean'||!details)return;
  // Shared quizzes pass their saved task. Native quizzes pass their givens.
  const byTask=seed!==null&&typeof seed==='object'&&!Array.isArray(seed)&&skill==='quiz';
  const ids=byTask?quizProblems:problems;
  const problemKey=byTask?seed:skill+':'+JSON.stringify(seed);
  if(!ids.has(problemKey))ids.set(problemKey,crypto.randomUUID());
  const diagram=details.diagram??(details.figure?graphic(...details.figure):undefined);
  const solution=lines(details.solution);
  const problem={prompt:clean(details.prompt,2450),formula:clean(details.formula,1050),correct_answer:clean(details.correctAnswer,780),solution:solution.length?solution:[clean(details.correctAnswer,750)],...(diagram?{diagram}:{})};
  const payload={code,lab,skill,problem_id:ids.get(problemKey),problem,event:crypto.randomUUID(),correct,answer:clean(details.answer,780)};
  const error=()=>{if(studentNumber()===code)status.textContent='This check could not be saved.';};
  send('check',payload).then(saved=>{if(!saved)error();else if(studentNumber()===code){status.textContent='Checked answer saved for student '+code+'.';}},error);
 };

 globalThis.FPLTrackActivity=async (_number,analysis)=>{
  const code=studentNumber();
  if(!code)return 'Analysis was not saved.';
  const {chartIds,modelJudgment,...data}=analysis;
  const categories=data.type==='category-frequencies';
  const problemKey=JSON.stringify([data.type,data.observations,data.categoryOrder,data.charts,data.bins,data.summaryColumn,data.linearFit,data.quadraticFit,data.regressionResults]);
  if(!problems.has(problemKey))problems.set(problemKey,crypto.randomUUID());
  const diagrams=chartIds.map(id=>id?graphic(id,'chart',!categories)||null:null);
  const comparisonText=['a','b'].map((id,i)=>{
   if(diagrams[i]||categories)return '';
   const plot=document.querySelector('#'+id+' .plot');
   return clean(plot?.innerText,30000);
  });
  const payload={code,lab,event:crypto.randomUUID(),problem_id:problems.get(problemKey),
    analysis:{...data,diagrams,comparisonText,...(modelJudgment?{modelJudgment}:{})}};
  try{if(await send('activity',payload))return 'Analysis saved.';}catch{}
  return 'This analysis could not be saved.';
 };
})();
