'use strict';
(() => {
 const $=id=>document.getElementById('cg-'+id), roll=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=xs=>xs[roll(0,xs.length-1)];
 const sq=x=>x*x, fmt=x=>String(Number(x.toFixed(2))), coord=p=>'('+p.map(fmt).join(', ')+')',
 signed=x=>x<0?'−'+fmt(-x):fmt(x), sub=(v,n)=>n===0?v:'('+v+(n<0?' + ':' − ')+fmt(Math.abs(n))+')',
 circleEq=(O,r)=>sub('x',O[0])+'² + '+sub('y',O[1])+'² = '+sq(r);
 const frac=(a,b)=>{if(!b)return '';if(b<0){a=-a;b=-b;}const gcd=(x,y)=>y?gcd(y,x%y):x,d=gcd(Math.abs(a),b);a/=d;b/=d;return b===1?signed(a):signed(a)+'/'+b;};
 const midpoint=(A,B)=>A.map((x,i)=>(x+B[i])/2), diff=(A,B)=>B.map((x,i)=>x-A[i]), dist=(A,B)=>Math.hypot(...diff(A,B));
 const lineEq=(vertical,m,b,ml,bl)=>vertical?'x = '+bl:m===0?'y = '+bl:'y = '+(m===1?'':m===-1?'−':ml)+'x'+(b===0?'':b<0?' − '+bl.replace(/^−/,''):' + '+bl);
 const same=(a,b)=>a.every((x,i)=>x===b[i]);
 const types=['midpoint','length','median','bisector','circle','circle-read','applications'];
 const recent=new Map();
 let quiz=false, data, problem, exampleId=0, saved, lastMix='';
 const numeric=(label,n,tolerance=1e-9)=>({label,n,tolerance});
 function compute(d){
  const {kind,A,B,C,O,r}=d;
  const [dx,dy]=diff(A,B), M=midpoint(A,B), D=dist(A,B);
  const midFields=[numeric('Midpoint x-coordinate',M[0]),numeric('Midpoint y-coordinate',M[1])];
  const midSteps=['Average the x-coordinates: ('+signed(A[0])+' + '+signed(B[0])+') ÷ 2 = '+signed(M[0])+'.','Average the y-coordinates: ('+signed(A[1])+' + '+signed(B[1])+') ÷ 2 = '+signed(M[1])+'.','The midpoint is M'+coord(M)+'.'];
  const lenSteps=['The horizontal change is Δx = '+signed(dx)+' and the vertical change is Δy = '+signed(dy)+'.','Use the Pythagorean theorem: AB = √('+sq(dx)+' + '+sq(dy)+') = √'+(sq(dx)+sq(dy))+'.','The positive length is '+(Number.isInteger(D)?'':'about ')+fmt(D)+' '+(kind==='applications'?'metres':'units')+'.'];
  const lenPrompt='Round to the nearest hundredth if needed.';
  const loc='A'+coord(A)+' and B'+coord(B);
  if(kind==='midpoint'||(kind==='applications'&&d.variant==='halfway')){
   const ask=kind==='midpoint'?'Find the midpoint M of the segment joining '+loc+'.':'Two entrances to a park are at '+loc+'. A bench will go exactly halfway between them. Find its coordinates.';
   return {ask,fields:midFields,solution:midSteps,answer:coord(M),mid:M,formula:'M = ((x₁ + x₂) ÷ 2, (y₁ + y₂) ÷ 2)'};
  }
  if(kind==='length'||(kind==='applications'&&d.variant==='route')){
   const ask=kind==='length'?'Find the length of the segment joining '+loc+'. ':'Find the straight-line distance from trail marker A'+coord(A)+' to marker B'+coord(B)+'. Each grid unit represents 1 metre. ';
   return {ask:ask+lenPrompt,fields:[numeric(kind==='length'?'Length (units)':'Distance (metres)',D,.00500000001)],solution:lenSteps,answer:fmt(D)+(kind==='length'?' units':' m'),leg:true,formula:'AB = √((Δx)² + (Δy)²)'};
  }
  if(kind==='median'){
   const med=dist(C,M),steps=midSteps.slice(0,2).concat(['Draw the median from vertex C to M'+coord(M)+', the midpoint of opposite side AB.','From C to M, Δx = '+signed(M[0]-C[0])+' and Δy = '+signed(M[1]-C[1])+'. The length CM is '+(Number.isInteger(med)?'':'about ')+fmt(med)+' units.']);
   return {ask:'Triangle ABC has vertices A'+coord(A)+', B'+coord(B)+' and C'+coord(C)+'. Find the midpoint M of opposite side AB and the length of the median from C to M. '+lenPrompt,fields:[...midFields,numeric('Median length CM (units)',med,.00500000001)],solution:steps,answer:'M'+coord(M)+'; CM = '+fmt(med)+' units',mid:M,median:true,formula:'Find the midpoint of AB, then use CM = √((Δx)² + (Δy)²).'};
  }
  if(kind==='bisector'||(kind==='applications'&&d.variant==='equidistant')){
   const vertical=dy===0,m=vertical?null:-dx/dy,b=vertical?M[0]:M[1]-m*M[0];
   const slope=vertical?'':frac(-dx,dy),intercept=vertical?signed(b):frac((A[1]+B[1])*dy+dx*(A[0]+B[0]),2*dy);
   const eq=lineEq(vertical,m,b,slope,intercept);
   const strategy=vertical?'AB is horizontal, so its perpendicular bisector is vertical. Enter the x-coordinate shared by every point on the line.':dx===0?'AB is vertical, so its perpendicular bisector is horizontal. The slope in y = mx + b is 0.':'For a nonvertical answer, enter slope m and y-intercept b in y = mx + b.';
   const ask=(kind==='bisector'?'Find the equation of the perpendicular bisector of the segment joining '+loc+'.':'Two wells stand at '+loc+'. Find the equation of the line containing all points that are equally far from the wells.')+' '+strategy+' Use fractions or round to the nearest hundredth.';
   const steps=midSteps.slice(0,2).concat([
    vertical?'AB is horizontal. The vertical line through M has equation '+eq+'.':dx===0?'AB is vertical. Its perpendicular line is horizontal and has equation '+eq+'.':'The slope of AB is '+frac(dy,dx)+'. The perpendicular slope is its negative reciprocal, '+slope+'.',
    vertical||dx===0?'This line meets AB at M and at a right angle.':'Substitute M'+coord(M)+' into y = mx + b. Then b = '+intercept+' and the equation is '+eq+'.'
   ]);
   return {ask,fields:vertical?[numeric('x in x = constant',b)]:[numeric('Slope m',m,.00500000001),numeric('y-intercept b',b,.00500000001)],solution:steps,answer:eq,mid:M,bisect:true,formula:'A perpendicular bisector crosses the segment at its midpoint and meets it at 90°.'};
  }
  const eq=circleEq(O,r);
  if(kind==='circle-read'){
   return {ask:'Read the centre and radius of the circle '+eq+'. Give the coordinates of the centre and the radius in units.',fields:[numeric('Centre x-coordinate',O[0]),numeric('Centre y-coordinate',O[1]),numeric('Radius (units)',r)],solution:['Compare the equation with (x − h)² + (y − k)² = r². The centre is (h, k).','Read h = '+signed(O[0])+' and k = '+signed(O[1])+'. A plus inside a bracket means the corresponding centre coordinate is negative.','Take the positive square root of '+sq(r)+': r = '+r+' units.'],answer:'Centre '+coord(O)+'; radius '+r+' units',circle:true,formula:'(x − h)² + (y − k)² = r²'};
  }
  const ask=kind==='applications'?'A sprinkler is at O'+coord(O)+' and reaches '+r+' metres in every direction. Each unit represents 1 metre. Write the equation of the boundary of its reach.':'A circle has centre O'+coord(O)+' and radius '+r+' units. Write its equation.';
  return {ask:ask+' Enter h, k and r² for (x − h)² + (y − k)² = r².',fields:[numeric('h (centre x-coordinate)',O[0]),numeric('k (centre y-coordinate)',O[1]),numeric('r² (right side)',sq(r))],solution:['Use the centre coordinates h = '+signed(O[0])+' and k = '+signed(O[1])+'.','Square the radius: '+r+'² = '+sq(r)+'.','Substitute and simplify the signs: '+eq+'.'],answer:eq,circle:true,formula:'(x − h)² + (y − k)² = r²'};
 }
 function cross(A,B,C){const [x,y]=diff(A,B),[u,v]=diff(A,C);return x*v-y*u;}
 function make(kind){
  let A=[roll(-7,6),roll(-7,6)],B=[roll(-6,7),roll(-6,7)],C=[roll(-7,7),roll(-7,7)];
  const variant=kind==='applications'?pick(['halfway','route','equidistant','sprinkler']):'';
  if(kind==='bisector'||variant==='equidistant'){const t=roll(0,5);if(t===0)B[0]=A[0];if(t===1)B[1]=A[1];}
  if(same(A,B))B=B.map((n,i)=>i===0?n+1:n);
  while(kind==='median'&&(Math.abs(cross(A,B,C))<7||dist(C,A)<2||dist(C,B)<2))C=[roll(-8,8),roll(-8,8)];
  return {kind,A,B,C,O:roll(1,5)===1?[0,0]:[roll(-4,4),roll(-4,4)],r:roll(2,6),variant};
 }
 const starter={kind:'midpoint',A:[-5,4],B:[5,-2],C:[4,6],O:[0,0],r:4,variant:''};

 const ns='http://www.w3.org/2000/svg';
 function element(parent,tag,attrs,content){
  const n=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(content!=null)n.textContent=content;
  parent.append(n);return n;
 }
 function draw(reveal,descriptions=true){
  const d=data,p=problem,{A,B,C,O,r,kind}=d,g=$('plot');
  g.replaceChildren();
  // Both axes use exactly the same scale, keeping circles circular and right angles square.
  const relevant=p.circle?[O.map(v=>Math.abs(v)+r)]:p.median?[A,B,C]:[A,B];
  const E=Math.max(8,Math.ceil((Math.max(...relevant.flat().map(Math.abs))+2)/2)*2);
  const S=360/(2*E),plot=([x,y])=>[225+S*x,225-S*y], low=45,high=405;
  const line=(U,V,stroke='#99caff',width=2.3,dash)=>{const [x1,y1]=plot(U),[x2,y2]=plot(V);return element(g,'line',{x1,y1,x2,y2,stroke,'stroke-width':width,...(dash?{'stroke-dasharray':dash}:{})});};
  const note=(x,y,t,cls='')=>element(g,'text',{x,y,'text-anchor':'middle','dominant-baseline':'central',class:cls},t);
  const tick=E>14?4:2;
  for(let v=-E;v<=E;v++){
   if(!v)continue;
   line([v,-E],[v,E],'#263a53',v%tick?0.6:1).classList.add('grid');
   line([-E,v],[E,v],'#263a53',v%tick?0.6:1).classList.add('grid');
  }
  line([-E,0],[E,0],'#8aabca',1.7);
  line([0,-E],[0,E],'#8aabca',1.7);
  note(421,225,'x');note(225,27,'y');
  const boxes=[],markers=[];
  function point(P,label,colour){
   const [x,y]=plot(P);
   markers.push([x,y]);
   element(g,'circle',{cx:x,cy:y,r:4.5,fill:colour,stroke:'#111e31','stroke-width':1.4});
   return {x,y,label};
  }
  function labels(points){
   for(const {x,y,label} of points){
    const shifts=[[14,-15],[14,15],[-14,-15],[-14,15],[0,-23],[0,23],[23,0],[-23,0],[25,-24],[-25,-24],[25,24],[-25,24]];
    // Avoid neighbouring point markers, previous labels and the numbered axis bands.
    const rate=([dx,dy])=>{
     const X=x+dx,Y=y+dy;
     if(X<low-10||X>high+10||Y<low-10||Y>high+10)return 1000;
     return boxes.reduce((a,[u,v])=>a+(Math.abs(X-u)<16&&Math.abs(Y-v)<18?100:0),0)
      +markers.reduce((a,[u,v])=>a+(Math.abs(X-u)<12&&Math.abs(Y-v)<14?60:0),0)
      +(Math.abs(X-216)<12||Math.abs(Y-236)<11?14:0)+Math.hypot(dx,dy)*.08;
    };
    shifts.sort((a,b)=>rate(a)-rate(b));
    const [dx,dy]=shifts[0];boxes.push([x+dx,y+dy]);note(x+dx,y+dy,label);
   }
  }
  let caption;
  if(p.circle){
   const [x,y]=plot(O);
   element(g,'circle',{cx:x,cy:y,r:r*S,fill:'#99caff','fill-opacity':.12,stroke:'#99caff','stroke-width':2.6});
   if(kind!=='circle-read'||reveal){
    line(O,[O[0]+r,O[1]],'#98edd0',2.5);
    const cx=x+r*S*.61;
    // Leave breathing room around the numbered x-axis and reserve the radius label before placing O.
    const labelY=[y-17,y+17,y-28,y+28].find(yy=>yy>28&&yy<419&&Math.abs(yy-237)>17)??y-24;
    boxes.push([cx-12,labelY],[cx+12,labelY]);
    labels([point(O,'O','#98edd0')]);
    note(cx,labelY,'r = '+r,'construction-text');
   }
   caption=kind==='circle-read'&&!reveal?'Use the equation. The circle is drawn without a centre or radius label.':'The mint line marks one radius, from the centre to the circle.';
  }else{
   if(p.median)element(g,'polygon',{points:[A,B,C].map(q=>plot(q).join(',')).join(' '),fill:'#99caff','fill-opacity':.1,stroke:'#99caff','stroke-width':2.2});
   else line(A,B,'#99caff',3);
   if(p.leg&&reveal){
    const K=[B[0],A[1]];line(A,K,'#ffd487',2,'6 5');line(K,B,'#ffd487',2,'6 5');
   }
   if(p.median&&reveal)line(C,p.mid,'#98edd0',3);
   if(p.bisect&&reveal){
    const M=p.mid,[dx,dy]=diff(A,B),n=[-dy,dx];
    // Clip the infinite line where it meets the four edges of the graph.
    const ts=n.flatMap((v,i)=>v?[(-E-M[i])/v,(E-M[i])/v]:[]).filter(t=>M.every((v,i)=>Math.abs(v+t*n[i])<=E+1e-8)).sort((x,y)=>x-y);
    if(ts.length>=2)line(M.map((v,i)=>v+ts[0]*n[i]),M.map((v,i)=>v+ts.at(-1)*n[i]),'#98edd0',2.7,'7 5');
    const len=Math.hypot(dx,dy),u=[dx/len,dy/len],v=[n[0]/len,n[1]/len],r=.55;
    element(g,'polyline',{points:[[r,0],[r,r],[0,r]].map(([a,b])=>plot(M.map((x,i)=>x+a*u[i]+b*v[i])).join(',')).join(' '),fill:'none',stroke:'#98edd0','stroke-width':1.9});
   }
   const points=[point(A,'A','#99caff'),point(B,'B','#99caff')];
   if(p.median)points.push(point(C,'C','#99caff'));
   if(p.mid&&reveal)points.push(point(p.mid,'M','#98edd0'));
   labels(points);
   caption=p.median?(reveal?'The mint median connects C to M, the midpoint of AB.':'Find M on AB first. The median starts at C.'):
    p.bisect?(reveal?'The dashed mint line is the perpendicular bisector. The square marks 90°.':'Start by finding the middle of AB.'):
    p.leg?(reveal?'Dashed guides show the horizontal and vertical changes.':'Use the coordinates to calculate the horizontal and vertical changes.'):
    reveal?'M marks the halfway point of AB.':'A and B are the endpoints of the segment.';
  }
  for(let v=-Math.floor(E/tick)*tick;v<=E;v+=tick){
   if(!v||Math.abs(v)===E)continue;
   const [x,y]=plot([v,v]);
   note(x,237,signed(v),'tick-label');note(213,y,signed(v),'tick-label');
  }
  note(213,237,'0','tick-label');
  if(descriptions){$('caption').textContent=caption;$('svg-desc').textContent=p.ask+' '+caption;}
 }
 function adjust(){
  const host=$('adjust');host.replaceChildren();host.hidden=quiz;
  if(quiz)return;
  const controls=problem.circle?['O','r']:problem.median?['A','B','C']:['A','B'];
  for(const name of controls){
   const box=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=name==='r'?'Radius':name==='O'?'Centre O':'Point '+name;box.append(legend);
   for(const i of name==='r'?[0]:[0,1]){
    const label=document.createElement('label');label.textContent=name==='r'?'r':i?'y':'x';
    const f=document.createElement('input');f.type='number';f.min=name==='r'?'1':'-12';f.max=name==='r'?'9':'12';f.step='1';
    f.value=name==='r'?data.r:data[name][i];f.setAttribute('aria-label',name==='r'?'Radius':name+' '+(i?'y':'x')+'-coordinate');label.append(f);box.append(label);
    f.addEventListener('change',()=>{
     const v=f.valueAsNumber,old=name==='r'?data.r:data[name][i];
     if(!Number.isInteger(v)||v<+f.min||v>+f.max){f.value=old;f.setCustomValidity('Enter a whole number from '+f.min+' to '+f.max+'.');f.reportValidity();f.setCustomValidity('');return;}
     const candidate={...data,[name]:name==='r'?v:data[name].map((x,k)=>k===i?v:x)};
     if(!problem.circle&&(same(candidate.A,candidate.B)||(problem.median&&cross(candidate.A,candidate.B,candidate.C)===0))){
      f.value=old;f.setCustomValidity(problem.median?'Choose three different points that do not lie on one line.':'Choose two different points.');f.reportValidity();f.setCustomValidity('');return;
     }
     data=candidate;problem=compute(data);paint(false);
    });
   }
   host.append(box);
  }
 }
 function clear(){const f=$('feedback');f.textContent='';delete f.dataset.state;}
 function paint(reset=true,open=!quiz){
  $('prompt').textContent=problem.ask;$('practice').hidden=!quiz;
  const list=$('steps');list.replaceChildren();
  problem.solution.forEach(s=>{const li=document.createElement('li');li.textContent=s;list.append(li);});
  if(reset){
   clear();adjust();$('fields').replaceChildren();
   if(quiz)for(const [i,field] of problem.fields.entries()){
    const l=document.createElement('label'),f=document.createElement('input');f.type='text';f.autocomplete='off';f.spellcheck=false;
    const id='cg-answer-'+i;f.id=id;l.htmlFor=id;l.textContent=field.label;f.addEventListener('input',clear);l.append(f);$('fields').append(l);
   }
  }
  if(reset)$('worked').open=open;
  draw(!quiz||$('worked').open);
 }
 function next(){
  let k=$('kind').value;
  if(k==='mixed'){k=pick(types.filter(v=>v!==lastMix));lastMix=k;}
  const previous=recent.get(k)??[];
  for(let i=0;i<40;i++){data=make(k);problem=compute(data);if(!previous.includes(problem.ask))break;}
  recent.set(k,[problem.ask,...previous].slice(0,18));exampleId++;paint();
 }
 function switchMode(on){
  if(on===quiz)return;
  if(on)saved={data,choice:$('kind').value,open:$('worked').open};
  quiz=on;$('quiz').setAttribute('aria-pressed',on);$('explore').setAttribute('aria-pressed',!on);
  $('next').textContent=on?'New problem':'New example';
  if(on)next();else{data=saved.data;$('kind').value=saved.choice;problem=compute(data);paint(true,saved.open);}
 }
 function value(text){
  const s=text.trim().replaceAll('−','-'),n='[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)';
  if(new RegExp('^'+n+'$').test(s))return Number(s);
  const f=s.match(new RegExp('^('+n+')\\s*/\\s*('+n+')$'));
  return f&&+f[2]!==0?+f[1]/+f[2]:NaN;
 }
 $('form').addEventListener('submit',e=>{
  e.preventDefault();if(!quiz)return;
  const inputs=[...$('fields').querySelectorAll('input')],vals=inputs.map(f=>value(f.value));
  const first=vals.findIndex(n=>!Number.isFinite(n)),feedback=$('feedback');
  if(first>=0){feedback.dataset.state='wrong';feedback.textContent='Enter a number or fraction in each answer box. Do not enter units.';inputs[first].focus();return;}
  const results=vals.map((n,i)=>Math.abs(n-problem.fields[i].n)<=problem.fields[i].tolerance),correct=results.every(Boolean);
  if(typeof globalThis.FPLTrackCheck==='function'){
   // Capture the worked construction in the PDF without exposing it in a closed solution.
   let diagram;const open=$('worked').open;
   if(!open)draw(true,false);
   try{diagram=globalThis.FPLCaptureReportFigure?.('cg-figure','figure');}
   finally{if(!open)draw(false,false);}
   globalThis.FPLTrackCheck(data.kind,[exampleId,data],correct,{prompt:problem.ask,formula:problem.formula,answer:inputs.map((f,i)=>problem.fields[i].label+': '+f.value.trim()).join('; '),correctAnswer:problem.answer,solution:problem.solution,diagram,figure:['cg-figure','figure']});
  }
  feedback.dataset.state=correct?'right':'wrong';
  feedback.textContent=correct?'Correct. Compare your method with the worked solution.':'Not quite. Check '+results.map((pass,i)=>pass?'':problem.fields[i].label).filter(Boolean).join(' and ')+'. You can try again.';
 });
 $('worked').addEventListener('toggle',()=>{if(quiz)draw($('worked').open);});
 $('explore').addEventListener('click',()=>switchMode(false));$('quiz').addEventListener('click',()=>switchMode(true));
 $('kind').addEventListener('change',next);$('next').addEventListener('click',next);
 data=starter;problem=compute(data);paint();
})();
