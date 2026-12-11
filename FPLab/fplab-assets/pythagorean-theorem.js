'use strict';
(() => {
 const $=id=>document.getElementById(id),ns='http://www.w3.org/2000/svg', nf=new Intl.NumberFormat('en-CA',{maximumFractionDigits:2,useGrouping:false});
 const fmt=n=>nf.format(n),sq=n=>n*n,between=(a,b,t=.5)=>a.map((x,i)=>x+(b[i]-x)*t);
 const node=(g,tag,attrs,text)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;g.append(e);return e;};
 const poly=(g,pts,fill,stroke='#d6e5f4',width=2)=>node(g,'polygon',{points:pts.map(x=>x.join(',')).join(' '),fill,stroke,'stroke-width':width,'stroke-linejoin':'round'});
 const text=(g,p,t,cls='')=>node(g,'text',{x:p[0],y:p[1],'text-anchor':'middle',class:cls},t);
 const box=(x,y,w)=>[[x,y],[x+w,y],[x+w,y+w],[x,y+w]];
 const pivot=([x,y],s)=>[20+x*s,20+y*s];
 const squarePaint=(target,regions,tiles,L)=>{
  const g=$(target);g.replaceChildren();const s=260/L,p=pt=>pivot(pt,s);
  const palette=['#326f99','#55578d','#316c7c','#536e9b'];
  regions.forEach(([pts,col])=>poly(g,pts.map(p),col));
  tiles.forEach((pts,i)=>{
   poly(g,pts.map(p),palette[i]);
   const middle=[0,1].map(k=>pts.reduce((sum,pt)=>sum+pt[k],0)/3);
   text(g,p(middle).map((n,i)=>i===1?n+4:n),String(i+1),'tile-number');
  });
  poly(g,box(0,0,L).map(p),'none','#cbdff1',2.6);
  regions.forEach(([pts,_col,label])=>{
   const middle=[0,1].map(k=>pts.reduce((sum,pt)=>sum+pt[k],0)/4);
   text(g,p(middle).map((n,i)=>i===1?n+7:n),label,'square-area');
  });
 };
 function proof(){
  const a=$('leg-a').valueAsNumber,b=$('leg-b').valueAsNumber,L=a+b,leftArea=sq(a)+sq(b),each=a*b/2;
  $('a-live').value=a;$('b-live').value=b;
  squarePaint('two-squares',[[box(0,0,a),'#276459','a²'],[box(a,a,b),'#257384','b²']],[
   [[a,0],[L,0],[a,a]],[[L,0],[L,a],[a,a]],[[0,a],[a,a],[0,L]],[[a,a],[a,L],[0,L]]
  ],L);
  squarePaint('one-square',[[[[a,0],[L,a],[b,L],[0,b]],'#276459','c²']],[
   [[0,0],[a,0],[0,b]],[[L,0],[L,a],[a,0]],[[L,L],[b,L],[L,a]],[[0,L],[0,b],[b,L]]
  ],L);
  $('sum-value').textContent=sq(a)+' + '+sq(b)+' = '+leftArea;
  $('centre-value').textContent=leftArea;
  $('conclusion').textContent='Same area in both layouts: a² + b² = c². Here, '+sq(a)+' + '+sq(b)+' = '+leftArea+' square units.';
  $('area-check').textContent='The outer square has area ('+a+' + '+b+')² = '+sq(L)+' square units. Each of the four triangles has area ('+a+' × '+b+') ÷ 2 = '+fmt(each)+' square units. In either layout, the uncovered area is '+sq(L)+' − 4('+fmt(each)+') = '+leftArea+' square units.';
 }
 for(const id of ['leg-a','leg-b'])$(id).addEventListener('input',proof);
 const roll=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
 const pick=a=>a[roll(0,a.length-1)];
 const modeTypes=['hypotenuse','leg','converse'];
 const recent=new Map();let exercise,practice=false,saved,id=0,lastMix='';
 function build(kind) {
  let u=roll(3,22),v=roll(3,22),long=Math.hypot(u,v), yes, missing, ask, steps, formula, answer;
  const unit=pick(['cm','cm','m','mm']);
  if(kind==='hypotenuse'){
   missing='AC';answer=long;
   ask='In triangle ABC, ∠ABC is a right angle. The legs are AB = '+u+' '+unit+' and BC = '+v+' '+unit+'. Find x, the length of AC (the hypotenuse), in '+unit+'.';
   formula='AC² = AB² + BC²';
   steps=['Identify the hypotenuse: AC is across from ∠ABC, the right angle.','Square each leg and add: AC² = '+u+'² + '+v+'² = '+(sq(u)+sq(v))+'.','Take the positive square root: AC = √'+(sq(u)+sq(v))+(Number.isInteger(answer)?' = ':' ≈ ')+fmt(answer)+' '+unit+'.'];
  }else if(kind==='leg'){
   // A Pythagorean triple fixes an integer hypotenuse; changing the given leg creates both exact and radical answers.
   const m=roll(2,6),n=roll(1,m-1),scale=roll(1,3),triple=[(m*m-n*n)*scale,2*m*n*scale];
   long=(m*m+n*n)*scale;const known=roll(0,1),given=roll(1,4)===1?roll(Math.ceil(long/3),long-1):triple[known];
   answer=Math.sqrt(sq(long)-sq(given));missing=known?'AB':'BC';
   u=known?answer:given;v=known?given:answer;
   const named=known?'BC':'AB';
   ask='In triangle ABC, ∠ABC is a right angle. The hypotenuse is AC = '+long+' '+unit+' and leg '+named+' is '+given+' '+unit+'. Find x, the length of leg '+missing+' in '+unit+'.';
   formula=missing+'² = AC² − '+named+'²';
   steps=['AC is the hypotenuse because it is opposite ∠ABC, the right angle.','Subtract the square of the given leg: '+missing+'² = '+long+'² − '+given+'² = '+(sq(long)-sq(given))+'.','Take the positive square root: '+missing+' = √'+(sq(long)-sq(given))+(Number.isInteger(answer)?' = ':' ≈ ')+fmt(answer)+' '+unit+'.'];
  }else{
   const m=roll(2,5),n=roll(1,m-1),k=roll(1,4);
   u=(m*m-n*n)*k;v=2*m*n*k;long=(m*m+n*n)*k;yes=roll(0,1)===1;
   if(!yes){
    // Keep a valid triangle and ensure AC remains the longest side.
    const alt=long+roll(1,Math.min(4,u+v-long-1));
    long=u+v-long>1?alt:long-1;
    if(long<=Math.max(u,v))long=u+v-1;
   }
   yes=sq(u)+sq(v)===sq(long);answer=yes?'yes':'no';
   ask='Triangle ABC has AB = '+u+' '+unit+', BC = '+v+' '+unit+' and AC = '+long+' '+unit+'. Do these sides form a right triangle?';
   formula='For a right triangle, the square of the longest side equals the sum of the squares of the other two sides.';
   steps=['Find the longest side: AC = '+long+' '+unit+'. If the triangle is right, AC must be its hypotenuse.','Compare AC² = '+sq(long)+' with AB² + BC² = '+sq(u)+' + '+sq(v)+' = '+(sq(u)+sq(v))+'.',yes?'The squares are equal, so the converse of the Pythagorean theorem says the triangle is right. The right angle is ∠ABC, opposite AC.':'The squares are different, so these sides do not form a right triangle.'];
  }
  return {kind,u,v,long,missing,unit,ask,formula,answer,steps};
 }
 function redraw(){
  const p=exercise,g=$('triangle-path');g.replaceChildren();
  const A=[73,247],B=[461,247],ratio=p.v/p.u;
  const natural=(sq(p.u)+sq(p.long)-sq(p.v))/(2*p.u),actualH=Math.sqrt(Math.max(0,sq(p.long)-sq(natural)));
  const exact=p.kind!=='converse',Cx=exact?1:natural/p.u;
  const schemeX=Math.max(.37,Math.min(1.13,Cx)),schemeY=Math.max(.28,Math.min(.62,exact?ratio:actualH/p.u));
  const C=[A[0]+388*schemeX,247-280*schemeY];
  if(C[0]>465)C[0]=465;
  poly(g,[A,B,C],'#234c6d','#d6eaff',3);
  if(exact)node(g,'polyline',{points:[[445,247],[445,231],[461,231]].map(x=>x.join(',')).join(' '),fill:'none',stroke:'#98edd0','stroke-width':2.5});
  for(const [pt,label] of [[[A[0]-17,A[1]+21],'A'],[[B[0]+16,B[1]+21],'B'],[[C[0]+17,C[1]-8],'C']])text(g,pt,label);
  const sides={AB:[A,B,[0,33],p.u],BC:[B,C,[27,3],p.v],AC:[A,C,[-12,-14],p.long]};
  for(const [name,[start,end,disp,value]] of Object.entries(sides)){
   text(g,between(start,end).map((x,i)=>x+disp[i]),p.missing===name?'x':fmt(value)+' '+p.unit,'side-readout');
  }
  $('triangle-desc').textContent=p.ask;
 }
 function clear(){const feedback=$('feedback');feedback.textContent='';delete feedback.dataset.state;}
 function render(open=!practice){
  $('problem').textContent=exercise.ask;$('practice').hidden=!practice;
  const converse=exercise.kind==='converse';
  $('answer').hidden=$('length-label').hidden=$('rounding').hidden=converse;
  $('decision').hidden=$('decision-label').hidden=!converse;
  $('length-label').textContent=converse?'':'Length of '+exercise.missing+' ('+exercise.unit+')';
  $('angle-note').textContent='The middle letter names the vertex: ∠ABC is at B. Schematic, not to scale.'+
   (converse?' Use the lengths, not the appearance, to decide if the triangle is right.':' The small square marks the given right angle.');
  $('answer').value=$('decision').value='';clear();redraw();
  $('worked').open=open;const steps=$('steps');steps.replaceChildren();
  exercise.steps.forEach(s=>{const li=document.createElement('li');li.textContent=s;steps.append(li)});
 }
 function next(){
  let kind=$('kind').value;
  if(kind==='mixed'){kind=pick(modeTypes.filter(x=>x!==lastMix));lastMix=kind;}
  const seen=recent.get(kind)??[];
  for(let i=0;i<60;i++){exercise=build(kind);if(!seen.includes(exercise.ask))break;}
  recent.set(kind,[exercise.ask,...seen].slice(0,24));
  id+=1;render();
 }
 function switchMode(yes) {
  if(yes===practice)return;
  if(yes)saved={choice:$('kind').value,exercise,open:$('worked').open};
  practice=yes;$('quiz').setAttribute('aria-pressed',yes);$('explore').setAttribute('aria-pressed',!yes);
  $('next').textContent=yes?'New problem':'New example';
  if(yes)next();
  else{$('kind').value=saved.choice;exercise=saved.exercise;render(saved.open);}
 }
 $('explore').addEventListener('click',()=>switchMode(false));$('quiz').addEventListener('click',()=>switchMode(true));
 $('kind').addEventListener('change',next);$('next').addEventListener('click',next);
 $('answer').addEventListener('input',clear);$('decision').addEventListener('change',clear);
 $('answer-form').addEventListener('submit',e=>{
  e.preventDefault();if(!practice)return;
  const p=exercise,numeric=p.kind!=='converse',f=$(numeric?'answer':'decision'),g=numeric?f.valueAsNumber:f.value,m=$('feedback');
  if(numeric?(!Number.isFinite(g)||g<=0):!g){m.dataset.state='wrong';m.textContent=numeric?'Enter a positive length.':'Choose Yes or No before checking.';f.focus();return;}
  const correct=numeric?Math.abs(g-p.answer)<=.00500000001:g===p.answer;
  const label=value=>numeric?value+' '+p.unit:value==='yes'?'Yes, a right triangle':'No, not a right triangle';
  globalThis.FPLTrackCheck?.(p.kind,[id,p.u,p.v,p.long,p.missing,p.unit],correct,{prompt:p.ask,formula:p.formula,answer:label(numeric?f.value:g),correctAnswer:label(numeric?fmt(p.answer):p.answer),solution:p.steps,figure:['triangle','triangle']});
  m.dataset.state=correct?'right':'wrong';
  m.textContent=correct?'Correct. Open Worked solution to compare your steps.':numeric?'Not quite. Check which side is the hypotenuse and whether to add or subtract the squared lengths.':'Not quite. Square the longest side and compare it with the sum of the other two squares.';
 });
 proof();next();
})();
