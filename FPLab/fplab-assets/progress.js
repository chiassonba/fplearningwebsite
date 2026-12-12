
(() => {
 'use strict';
 const exploration=document.currentScript?.dataset.exploration==='true';
 const key='fpl-progress-session-v2', invites='fpl-progress-invite-v2';
 if(!['https:','http:'].includes(location.protocol))return;
 const loopback=['127.0.0.1','localhost'].includes(location.hostname);
 const configured=globalThis.FPLabProgressEndpoint||document.currentScript?.dataset.endpoint||'';
 if(!configured&&!loopback)return;
 let endpoint;
 try{endpoint=new URL(configured||location.origin);}catch{return;}
 if((endpoint.protocol!=='https:'&&!(loopback&&endpoint.protocol==='http:'&&endpoint.origin===location.origin))||endpoint.username||endpoint.password||endpoint.search||endpoint.hash||endpoint.pathname!=='/')return;
 const page=location.pathname.split('/').at(-1),lab=page.replace(/\.html$/,'');
 let session=null,pending='';
 try{
  const invite=location.hash.match(/^#invite=([A-Za-z0-9_-]{43})$/);
  if(invite){sessionStorage.setItem(invites,invite[1]);sessionStorage.removeItem(key);history.replaceState(null,'',location.pathname+location.search);}
  pending=sessionStorage.getItem(invites)||'';
  session=JSON.parse(sessionStorage.getItem(key)||'null');
 }catch{}
 const problems=new Map();
 const request=(action,data)=>fetch(new URL('/v1/student/'+action,endpoint),{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store'}).then(async r=>({ok:r.ok,...await r.json()}));
 if(exploration){

  const field=document.getElementById('analysis-student-code');if(field&&session?.code)field.value=session.code;
  globalThis.FPLTrackActivity=async (raw,analysis)=>{
   const code=(raw||session?.code||'').trim().toUpperCase();
   if(!/^(?=[A-Z0-9]*[0-9])[A-Z0-9]{1,12}$/.test(code))return 'Enter your student code or continue exploring without submitting.';
   const token=pending||(session?.code===code?session.token:null);
   if(!token)return 'Open your private practice link before submitting.';
   try{
    if(!session||session.code!==code){
     const activated=await request('activate',{code,token});
     if(!activated.ok)return activated.error||'The code could not be verified.';
     session={code,token};try{sessionStorage.setItem(key,JSON.stringify(session));sessionStorage.removeItem(invites);}catch{}pending='';
    }
    const {chartIds,...snapshot}=analysis;
    snapshot.diagrams=analysis.type==='category-frequencies'?[]:chartIds.map(id=>id?graphic(id,'figure')||null:null);
    const result=await request('activity',{code,token,lab,event:crypto.randomUUID(),kind:'data-analysis',analysis:snapshot});
    return result.ok?'Analysis recorded.':result.error||'Analysis was not recorded. You can keep exploring.';
   }catch{return 'Analysis was not recorded. You can keep exploring.';}
  };

 return;
 }
 const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
 const box=el('details'), summary=el('summary','Student code (optional)'), status=el('p');
 status.setAttribute('role','status');
 box.setAttribute('style','position:fixed;left:12px;bottom:12px;max-width:min(26rem,calc(100vw - 24px));z-index:799;background:#152437;color:#f4f8ff;border:1px solid #6683a5;border-radius:.55rem;padding:.55rem .8rem;font:1rem/1.4 system-ui;box-shadow:0 4px 14px #0006');
 summary.style.cursor='pointer';summary.style.fontWeight='700';
 const panel=el('div'),note=el('p','You can do every problem and check your answers without a student code. Turn this on only if you want your teacher to see the problems and answers you check.');
 const form=el('form'),label=el('label','Student code '),input=el('input'),set=el('button','Turn on tracking'),stop=el('button','Continue without tracking');
 input.required=true;input.autocomplete='off';input.maxLength=12;input.pattern='(?=[A-Za-z0-9]*[0-9])[A-Za-z0-9]{1,12}';
 input.style.width='8ch';set.type='submit';stop.type='button';
 label.append(input);form.append(label,set);panel.append(note,form,stop,status);box.append(summary,panel);document.body.append(box);
 function paint(msg=''){
  summary.textContent=session?'Student '+session.code+' (tracking on)':'Student code (optional)';
  status.textContent=msg||(session?'Checked questions and answers are recorded by code only. Do not enter names or other personal details.':'Tracking is off.');
  stop.hidden=!session;
 }
 addEventListener('hashchange',()=>{
  const invite=location.hash.match(/^#invite=([A-Za-z0-9_-]{43})$/);if(!invite)return;
  pending=invite[1];session=null;sessionStorage.setItem(invites,pending);sessionStorage.removeItem(key);history.replaceState(null,'',location.pathname+location.search);box.open=true;paint();
 });
 form.onsubmit=async e=>{
  e.preventDefault();
  const token=pending||session?.token,code=input.value.trim().toUpperCase();
  if(!token){paint('Open the private practice link from your teacher to turn on tracking. You can keep practising without it.');return;}
  set.disabled=true;
  try{
   const r=await request('activate',{code,token});if(!r.ok){paint(r.error||'Could not turn on tracking.');return;}
   session={code,token};sessionStorage.setItem(key,JSON.stringify(session));sessionStorage.removeItem(invites);input.value='';paint();
  }catch{paint('Tracking could not connect. You can still practise.');}finally{set.disabled=false;}
 };
 stop.onclick=()=>{session=null;pending='';sessionStorage.removeItem(key);sessionStorage.removeItem(invites);paint();};
 if(pending&&!session)box.open=true;
 paint();

 function graphic(id,kind){
  const svg=document.getElementById(id);
  if(!svg||typeof svg.getCTM!=='function')return;
  const base=svg.getCTM()?.inverse();
  if(!base)return;
  const clean=v=>Math.round(v*1000)/1000;
  const transform=(x,y,m)=>{const t=new DOMPoint(x,y).matrixTransform(m).matrixTransform(base);return [clean(t.x),clean(t.y)];};
  const shapes=[];
  const query='path,polygon,polyline,line,rect,circle,ellipse';
  for(const node of svg.querySelectorAll(query)){
   if(node.closest('defs,marker,clipPath,mask,pattern')||typeof node.getTotalLength!=='function')continue;
   const matrix=node.getCTM();if(!matrix)continue;
   const style=getComputedStyle(node),stroke=style.stroke;
   if(style.display==='none'||style.visibility==='hidden'||+style.opacity===0||style.strokeOpacity==='0')continue;
   if(stroke==='rgb(38, 58, 83)'||stroke==='rgb(89, 117, 147)')continue;
   let length;try{length=node.getTotalLength();}catch{continue;}
   if(!Number.isFinite(length)||length<1)continue;
   const tag=node.localName,closed=['polygon','rect','circle','ellipse'].includes(tag)||(tag==='path'&&/z\s*$/i.test(node.getAttribute('d')||''));
   let points;
   if(tag==='line'){
    points=[transform(+node.getAttribute('x1'),+node.getAttribute('y1'),matrix),transform(+node.getAttribute('x2'),+node.getAttribute('y2'),matrix)];
   }else if(tag==='polyline'||tag==='polygon'){
    points=Array.from(node.points).slice(0,55).map(pt=>transform(pt.x,pt.y,matrix));
   }else{
    const total=Math.max(8,Math.min(45,Math.ceil(length/10)));
    points=Array.from({length:total+1},(_,i)=>{const pt=node.getPointAtLength(i*length/total);return transform(pt.x,pt.y,matrix);});
   }
   if(points.length<2||!points.every(pt=>pt.every(Number.isFinite)))continue;
   const role=style.strokeDasharray!=='none'?'guide':stroke==='rgb(255, 212, 135)'?'accent':stroke==='rgb(153, 202, 255)'?'secondary':'outline';
   shapes.push({length,path:{points,closed,role}});
  }
  const labels=[];
  for(const n of svg.querySelectorAll('text')){
   const m=n.getCTM(),value=n.textContent.trim().replace(/\s+/g,' ').slice(0,28);
   if(!m||!value||n.closest('defs')||getComputedStyle(n).display==='none')continue;
   try{const q=n.getStartPositionOfChar(0),[x,y]=transform(q.x,q.y,m);if(Number.isFinite(x)&&Number.isFinite(y))labels.push({x,y,text:value});}catch{}
   if(labels.length>=20)break;
  }
  if(!shapes.length)return;
  return {kind,paths:shapes.sort((a,b)=>b.length-a.length).slice(0,30).map(x=>x.path),labels};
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
  if(!session||typeof correct!=='boolean'||!details)return;
  const fingerprint=skill+':'+JSON.stringify(seed);
  if(!problems.has(fingerprint))problems.set(fingerprint,crypto.randomUUID());
  const diagram=details.figure?graphic(...details.figure):undefined;
  const solution=lines(details.solution);
  const problem={prompt:clean(details.prompt,2450),formula:clean(details.formula,1050),correct_answer:clean(details.correctAnswer,780),solution:solution.length?solution:[clean(details.correctAnswer,750)],...(diagram?{diagram}:{})};
  const payload={code:session.code,token:session.token,lab,skill,problem_id:problems.get(fingerprint),problem,event:crypto.randomUUID(),correct,...(globalThis.FPLSolutionHistory?.forReport(details,clean(details.answer,780))??{answer:clean(details.answer,780)})};
  request('check',payload).then(r=>{if(!r.ok&&session?.token===payload.token)paint('This check could not be recorded. You can keep practising.');}).catch(()=>{if(session?.token===payload.token)paint('This check could not be recorded. You can keep practising.');});
 };
})();
