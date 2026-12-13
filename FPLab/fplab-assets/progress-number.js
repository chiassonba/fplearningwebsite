
(() => {
 'use strict';
 // A confirmed student code is shared across FPLab in this browser and stays until Clear.
 const storageKey='fpl-progress-number';
 const codeLabel=document.currentScript?.dataset.codeLabel==='true';
 const nativeButton=document.currentScript?.dataset.numberButton, numberHost=document.currentScript?.dataset.numberHost;
 const indexHost=document.getElementById(document.currentScript?.dataset.indexNumber||'');
 const local=['127.0.0.1','localhost'].includes(location.hostname);
 const configured=document.currentScript?.dataset.endpoint||globalThis.FPLabProgressEndpoint||(local?location.origin:'');
 if(!configured&&!indexHost)return;
 const endpoint=indexHost?null:new URL(configured);
 if(endpoint&&endpoint.protocol!=='https:'&&!(endpoint.protocol==='http:'&&local&&['127.0.0.1','localhost'].includes(endpoint.hostname)))return;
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
 let mobile;
 if(!indexHost){
 const viewKey='fpl-applet-layout';
 mobile=el('button','Mobile');
 mobile.type='button';mobile.className='fpl-mobile-button';mobile.style.backgroundColor='#8be5cf';mobile.style.color='#10251f';
 const theme=el('link');theme.rel='stylesheet';theme.href=new URL('./applet-mobile.css?v=2',document.currentScript.src).href;document.head.append(theme);
 const root=document.documentElement;
 root.dataset.fplLayoutLab=lab;
 function applyView(value){
  const compact=value==='mobile';
  root.dataset.fplView=compact?'mobile':'desktop';
  mobile.textContent=compact?'Desktop':'Mobile';
  mobile.dataset.mobileView=String(compact);
  requestAnimationFrame(()=>window.dispatchEvent(new Event('resize')));
 }
 let savedView='desktop';try{savedView=localStorage.getItem(viewKey)||savedView;}catch{}
 applyView(savedView);
 mobile.addEventListener('click',()=>{
  const value=root.dataset.fplView==='mobile'?'desktop':'mobile';
  applyView(value);try{localStorage.setItem(viewKey,value);}catch{}
 });
 window.addEventListener('storage',event=>{if(event.key===viewKey||event.key===null)applyView(event.newValue);});
 }
 const confirmation=el('button',indexHost||codeLabel?'Set code':'Set number'), clear=el('button','Clear');
 if(!indexHost){input.classList.add('fpl-toolbar-code');confirmation.classList.add('fpl-code-action');clear.classList.add('fpl-code-action');}
 for(const button of [confirmation,clear]){button.style.backgroundColor='#8be5cf';button.style.color='#10251f';}
 clear.type='button';clear.setAttribute('aria-label',codeLabel?'Clear student code':'Clear student number');
 confirmation.type='button';
 status.role='status';status.id='fpl-number-status';status.style.display='block';
 input.autocomplete='off';input.inputMode='numeric';input.enterKeyHint='done';input.maxLength=12;input.spellcheck=false;
 input.setAttribute('aria-describedby',status.id);
 input.value=active;
 function note(){
  const proposed=input.value.trim();
  status.textContent=proposed!==active
    ? 'Press Enter or '+confirmation.textContent+' to confirm.'
    : active ? 'Using student '+(codeLabel?'code ':'number ')+active+' in this browser.' : '';
  confirmation.hidden=proposed===active;clear.hidden=!active;
 }
 function confirmNumber(){
  const proposed=input.value.trim();
  if(proposed&&!valid(proposed)){status.textContent='Use digits only.';return;}
  active=proposed;input.value=active;
  try{if(active)localStorage.setItem(storageKey,active);else localStorage.removeItem(storageKey);}catch{}
  try{sessionStorage.removeItem(storageKey);}catch{}
  note();
 }
 input.addEventListener('input',note);
 input.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.isComposing){event.preventDefault();confirmNumber();}
 });
 confirmation.addEventListener('click',confirmNumber);
 clear.addEventListener('click',()=>{input.value='';confirmNumber();input.focus();});
 function syncNumber(saved){
  const cleanInput=input.value.trim()===active;
  active=valid(saved)?saved:'';
  if(cleanInput||!active)input.value=active;
  note();
 }
 window.addEventListener('storage',event=>{if(event.storageArea===localStorage&&(event.key===storageKey||event.key===null))syncNumber(event.newValue);});
 window.addEventListener('pageshow',event=>{
  if(event.persisted){try{syncNumber(localStorage.getItem(storageKey));}catch{}}
 });
 if(indexHost){
  const label=el('label','Enter your student code');
  input.id='fpl-index-code';
  label.htmlFor=input.id;
  const row=el('div');
  row.className='fpl-index-number-row';
  const help=el('small','Optional. Enter it once for all FPLab applets in this browser. It stays until you click Clear.');
  help.id='fpl-index-code-help';
  input.setAttribute('aria-describedby',help.id+' '+status.id);
  clear.setAttribute('aria-label','Clear student code');
  row.append(label,input,confirmation,clear);
  indexHost.append(row,help,status);
  note();
  return;
 }
 if(!analysisField){
  box.setAttribute('style','margin:0;max-width:100%;color:inherit;padding:.2rem 0;font:.92rem/1.4 system-ui');
  const label=el('label',codeLabel?'Student code ':'Student number (optional) ');
  if(codeLabel){input.type='text';input.id='fpl-student-code';label.htmlFor=input.id;}
  input.style.width='8ch';
  label.append(input);box.append(label,mobile,confirmation,clear,status);
  const toolbar=nativeButton&&document.getElementById(nativeButton);
  const dedicated=numberHost&&document.getElementById(numberHost);
  if(toolbar){
   const slot=el('span');
   if(codeLabel)slot.className='fpl-student-code-slot';
   slot.style.cssText='display:inline-flex;max-width:100%;vertical-align:top;margin:0 0 .45rem .65rem;align-items:flex-start;flex-wrap:wrap;';
   label.style.cssText='display:inline-flex;align-items:center;gap:.3rem;flex-wrap:wrap;';
   clear.style.marginLeft=confirmation.style.marginLeft='.35rem';
   toolbar.after(slot);slot.append(box);
  }else if(dedicated){dedicated.append(box);}
  else globalThis.FPLMountStudentNumber=(where)=>{if(where&&box.parentNode!==where)where.prepend(box);};
 }else{
  input.closest('label').after(mobile,confirmation,clear,status);
 }
 note();


 // Report diagrams come from the assigned expression, not a learner's current graph window.
 globalThis.FPLReportCurve=({evaluate,points=[],bounds=null,asymptote})=>{
  if(typeof evaluate!=='function')return;
  points=points.filter(p=>Number.isFinite(p[0])&&Number.isFinite(p[1]));
  const xs=[0,...points.map(p=>p[0])], lo=Math.min(...xs),hi=Math.max(...xs), pad=Math.max(2,(hi-lo)*.25);
  const x0=bounds?.xmin??lo-pad,x1=bounds?.xmax??hi+pad;
  const samples=Array.from({length:181},(_,i)=>{const x=x0+(x1-x0)*i/180;return [x,evaluate(x)];});
  const ys=[0,...points.map(p=>p[1]),...samples.map(p=>p[1])].filter(Number.isFinite);
  if(Number.isFinite(asymptote))ys.push(asymptote);
  const yLo=Math.min(...ys),yHi=Math.max(...ys), dy=Math.max(1,(yHi-yLo)*.09);
  const y0=bounds?.ymin??yLo-dy,y1=bounds?.ymax??yHi+dy;
  if(![x0,x1,y0,y1].every(Number.isFinite)||x1<=x0||y1<=y0)return;
  const W=450,H=275,r=n=>Math.round(n*100)/100;
  const X=x=>r((x-x0)/(x1-x0)*W),Y=y=>r((y1-y)/(y1-y0)*H);
  const path=(points,role='outline',closed=false)=>({points,role,closed});
  const axes=[], curves=[], labels=[];
  if(x0<=0&&x1>=0){axes.push(path([[X(0),0],[X(0),H]]));labels.push({x:X(0),y:-16,text:'y'});}
  if(y0<=0&&y1>=0){axes.push(path([[0,Y(0)],[W,Y(0)]]));labels.push({x:W+17,y:Y(0)+13,text:'x'});}
  if(x0<=0&&x1>=0&&y0<=0&&y1>=0)labels.push({x:X(0)-15,y:Y(0)+16,text:'0'});
  const fmt=n=>String(Number(n.toPrecision(4))).replace(/-/g,'−');
  if(Number.isFinite(asymptote)&&asymptote>=y0&&asymptote<=y1){
   axes.push(path([[0,Y(asymptote)],[W,Y(asymptote)]],'guide'));labels.push({x:W-34,y:Y(asymptote)-10,text:'y = '+fmt(asymptote)});
  }
  // Clip line segments at the vertical bounds; never join across an undefined sample.
  let run=[];
  const flush=()=>{if(run.length>1)curves.push(path(run,'outline'));run=[];};
  for(let i=1;i<samples.length;i++){
   const [ax,ay]=samples[i-1],[bx,by]=samples[i], min=Math.min(ay,by),max=Math.max(ay,by);
   if(!Number.isFinite(ay)||!Number.isFinite(by)||max<y0||min>y1){flush();continue;}
   const project=(x,y,x2,y2)=>{
    const c=Math.min(y1,Math.max(y0,y));
    return [X(c===y?x:x+(x2-x)*(c-y)/(y2-y)),Y(c)];
   };
   const first=project(ax,ay,bx,by),last=project(bx,by,ax,ay);
   if(!run.length||run.at(-1)[0]!==first[0]||run.at(-1)[1]!==first[1]){flush();run.push(first);}
   run.push(last);
  }
  flush();
  if(!curves.length)return;
  const seen=new Set(),labelAnchors=[];
  for(const [x,y,show=true] of points){
   if(x<x0||x>x1||y<y0||y>y1)continue;
   const cx=X(x),cy=Y(y), key=cx+','+cy;
   if(seen.has(key))continue;seen.add(key);
   axes.push(path(Array.from({length:12},(_,i)=>[r(cx+3.5*Math.cos(i*Math.PI/6)),r(cy+3.5*Math.sin(i*Math.PI/6))]),'accent',true));
   if(!show||x===0&&y===0||labelAnchors.length>=4)continue;
   const px=cx+(cx>W*.60?-65:65),py=cy+(cy<38?24:-22);
   if(labelAnchors.some(([u,v])=>Math.abs(u-px)<132&&Math.abs(v-py)<22))continue;
   labelAnchors.push([px,py]);labels.push({x:px,y:py,text:'('+fmt(x)+', '+fmt(y)+')'});
  }
  return {kind:'chart',paths:[...axes,...curves],labels};
 };

 function graphic(id,kind,showLabels=true){
  const svg=document.getElementById(id);
  if(!svg||typeof svg.getCTM!=='function')return;
  const base=svg.getCTM()?.inverse();
  if(!base)return;
  const chart=kind==='chart', histogram=svg.dataset.reportChart==='histogram';
  const clean=v=>Math.round(v*1000)/1000;
  const transform=(x,y,m)=>{const t=new DOMPoint(x,y).matrixTransform(m).matrixTransform(base);return [clean(t.x),clean(t.y)];};
  const shapes=[];
  const query='path,polygon,polyline,line,rect,circle,ellipse';
  for(const node of svg.querySelectorAll(query)){
   if((histogram&&node.classList.contains('grid'))||node.closest('defs,marker,clipPath,mask,pattern')||typeof node.getTotalLength!=='function')continue;
   const matrix=node.getCTM();if(!matrix)continue;
   const style=getComputedStyle(node),stroke=style.stroke;
   if(style.display==='none'||style.visibility==='hidden'||+style.opacity===0||style.strokeOpacity==='0')continue;
   if(!chart&&(stroke==='rgb(38, 58, 83)'||stroke==='rgb(89, 117, 147)'))continue;
   let length;try{length=node.getTotalLength();}catch{continue;}
   if(!Number.isFinite(length)||length<1)continue;
   const tag=node.localName,closed=['polygon','rect','circle','ellipse'].includes(tag)||(tag==='path'&&/z\s*$/i.test(node.getAttribute('d')||''));
   let points;
   if(histogram&&tag==='rect'){
    const x=+node.getAttribute('x'),y=+node.getAttribute('y'),w=+node.getAttribute('width'),h=+node.getAttribute('height');
    if(w<=0||h<=0)continue;
    points=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(([x,y])=>transform(x,y,matrix));
   }else if(tag==='line'){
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
   try{const q=n.getStartPositionOfChar(0),bb=n.getBBox(),[x,y]=transform(bb.x+bb.width/2,q.y,m);if(Number.isFinite(x)&&Number.isFinite(y))labels.push({x,y,text:value});}catch{}
   if(labels.length>=(chart?60:20))break;
  }
  if(!shapes.length)return;
  const kept=chart?shapes.slice(0,800):shapes.sort((a,b)=>b.length-a.length).slice(0,30);
  return {kind,paths:kept.map(x=>x.path),labels};
 }
 globalThis.FPLCaptureReportFigure=graphic;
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
  const reading=lab==='double-slit'&&skill==='measurement'&&correct===null;
  if(!code||(!reading&&typeof correct!=='boolean')||!details)return;
  // Shared quizzes pass their saved task. Native quizzes pass their givens.
  const byTask=seed!==null&&typeof seed==='object'&&!Array.isArray(seed)&&skill==='quiz';
  const ids=byTask?quizProblems:problems;
  const problemKey=byTask?seed:skill+':'+JSON.stringify(seed);
  if(!ids.has(problemKey))ids.set(problemKey,crypto.randomUUID());
  const diagram=details.diagram??(details.figure?graphic(...details.figure):undefined);
  const solution=lines(details.solution);
  const problem={prompt:clean(details.prompt,2450),formula:clean(details.formula,1050),correct_answer:clean(details.correctAnswer,780),solution:solution.length?solution:[clean(details.correctAnswer,750)],...(diagram?{diagram}:{})};
  const payload={code,lab,skill,problem_id:ids.get(problemKey),problem,event:crypto.randomUUID(),correct,...(globalThis.FPLSolutionHistory?.forReport(details,clean(details.answer,780))??{answer:clean(details.answer,780)})};
  const error=()=>{if(studentNumber()===code)status.textContent='This check could not be saved.';};
  send(reading?'reading':'check',payload).then(saved=>{if(!saved)error();else if(studentNumber()===code){status.textContent=(reading?'Reading':'Checked answer')+' saved for student '+code+'.';}},error);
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
