'use strict';
(() => {
const $=id=>document.getElementById(id),drawing=$('drawing'),ns='http://www.w3.org/2000/svg';
const nfmt=new Intl.NumberFormat('en-CA',{maximumFractionDigits:2,useGrouping:false});
const f=n=>nfmt.format(n),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),between=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const node=(tag,attrs,txt)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt)e.textContent=txt;drawing.append(e);return e;};
const line=(a,b,cl='edge')=>node('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],class:cl});
const path=(p,cl)=>node('polyline',{points:p.map(q=>q.join(',')).join(' '),class:cl});
const tri=(p,inside=false)=>{node('polygon',{points:p.map(q=>q.join(',')).join(' '),class:'shape-fill'+(inside?' inner-fill':'')});path([...p,p[0]],inside?'edge inner':'edge')};
const text=(p,s,type='name')=>node('text',{x:p[0],y:p[1],class:type,fill:'#d9edff','text-anchor':'middle'},s);
const mids=(a,b,d=0)=>{const [x,y]=between(a,b,.5);return [x,y+d]};
const square=(o,a,b)=>{const p=between(o,a,12/len(o,a)),q=between(o,b,12/len(o,b));path([p,[p[0]+q[0]-o[0],p[1]+q[1]-o[1]],q],'mark')};
const tick=(a,b,count=1)=>{const m=between(a,b,.47),l=len(a,b),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;for(let i=0;i<count;i++){const d=5*(i-(count-1)/2),x=m[0]+ux*d,y=m[1]+uy*d;line([x-uy*6,y+ux*6],[x+uy*6,y-ux*6],'mark')}};
const parallel=(a,b)=>{const [x,y]=between(a,b,.72),l=len(a,b),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],p=(s,t)=>[x+s*u[0]-t*u[1],y+s*u[1]+t*u[0]];path([p(-5,-5),p(1,0),p(-5,5)],'mark')};
const angle=(o,a,b,r=24)=>{const p=between(o,a,r/len(o,a)),q=between(o,b,r/len(o,b));const cross=(p[0]-o[0])*(q[1]-o[1])-(p[1]-o[1])*(q[0]-o[0]);node('path',{d:'M'+p.join(' ')+' A'+r+' '+r+' 0 0 '+(cross>0?1:0)+' '+q.join(' '),class:'mark'})};
const output=(answer,formula,steps,prompt,sketch,desc,unit='cm')=>({answer,formula,steps,prompt,sketch,desc,unit});
const side=(label,a,b,dx=0,dy=-10)=>{const [x,y]=between(a,b,.5);text([x+dx,y+dy],label,'size')};
const numeric=(answer,formula,steps,prompt,sketch,desc,unit)=>output(answer,formula,steps,prompt,sketch,desc,unit);
const roll=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
function nested(i,iso=false){
 const {a,b,c}=i,x=a*c/b;
 const A=[iso?270:176,37],B=[69,289],C=[471,289],D=between(A,B,.48),E=between(A,C,.48);
 const prompt=iso?'In isosceles △ABC, AB = AC. Draw DE ∥ BC with D on AB and E on AC. AD = '+a+' cm, DE = '+b+' cm, and BC = '+c+' cm. Find the length of AC, labelled x.':'In △ABC, D lies on AB and E on AC. DE ∥ BC. AD = '+a+' cm, DE = '+b+' cm, and BC = '+c+' cm. Find the length of AB, labelled x.';
 return numeric(x,iso?'AD/AB = DE/BC; AB = AC':'AD/AB = DE/BC',[
 ['Prove the triangles similar','∠DAE and ∠BAC are the same angle at A. Since DE ∥ BC, ∠ADE = ∠ABC. Two matching angles give △ADE ~ △ABC by AA.'],
 ['Match the side pairs','AD ↔ AB and DE ↔ BC. Use small ÷ large in both ratios: '+a+'/AB = '+b+'/'+c+'.'],
 ['Find the whole side','AB = '+a+' × '+c+' ÷ '+b+' ≈ '+f(x)+' cm.'+(iso?' Since AB = AC, AC ≈ '+f(x)+' cm.':'')]
 ],prompt,()=>{
 tri([A,B,C]);tri([A,D,E],true);parallel(D,E);parallel(B,C);angle(A,D,E);
 text([A[0],A[1]-12],'A');text([B[0]-16,B[1]+17],'B');text([C[0]+16,C[1]+17],'C');text([D[0]-15,D[1]-2],'D');text([E[0]+18,E[1]-4],'E');
 side(String(a),A,D,-19,2);side(String(b),D,E,-22,-9);side(String(c),B,C,-24,24);
 if(iso){tick(A,B);tick(A,C);text([473,224],'AC = x','size')}else{text([77,209],'AB = x','size')}
 },iso?'An isosceles triangle with equal legs AB and AC. A segment DE runs parallel to its base.':'Two nested triangles share vertex A and have parallel bases DE and BC.');
}
function hourglass(i){
 const {a,b,c}=i,x=a*c/b,A=[78,65],B=[420,65],O=[253,172],C=between(O,A,-88/107),D=between(O,B,-88/107);
 return numeric(x,'AB/CD = AO/CO',[
 ['Prove the triangles similar','At the crossing O, ∠AOB and ∠COD are vertically opposite, so they are equal. AB ∥ CD gives ∠OAB = ∠OCD by alternate interior angles. Therefore △AOB ~ △COD by AA.'],
 ['Match the scales','AB ↔ CD and AO ↔ CO. '+b+'/'+c+' = '+a+'/CO.'],
 ['Solve for CO','CO = '+a+' × '+c+' ÷ '+b+' ≈ '+f(x)+' cm.']
 ],'AB ∥ CD, and diagonals AC and BD intersect at O. AB = '+b+' cm, CD = '+c+' cm, and AO = '+a+' cm. Find the length of CO, labelled x.',()=>{
 tri([A,O,B]);tri([C,O,D],true);parallel(A,B);parallel(D,C);angle(O,A,B,18);angle(O,C,D,18);
 for(const [p,s,dx,dy] of [[A,'A',-14,-6],[B,'B',16,-6],[O,'O',-27,8],[C,'C',17,18],[D,'D',-16,18]])text([p[0]+dx,p[1]+dy],s);
 side(String(b),A,B,-12,-12);side(String(c),D,C,-12,24);side(String(a),A,O,-15,18);side('x',O,C,15,-9);
 },'Two triangles point towards a common crossing O. AB and CD are parallel, A–O–C are collinear, and B–O–D are collinear.');
}
function rotated(i){
 const {a,b,c}=i,x=a*c/b,A=[65,248],B=[224,248],C=[65,130],D=[350,245],E=[350,55],F=[491,245];
 return numeric(x,'AB/CA = DE/FD',[
 ['Use the marked angles','∠A and ∠D are right angles. The matching marks show that ∠ABC (∠B) equals ∠DEF (∠E). Therefore △ABC ~ △DEF by AA.'],
 ['Match the flipped layout','A ↔ D, B ↔ E, C ↔ F. The bottom side AB corresponds to upright DE; upright CA corresponds to bottom FD.'],
 ['Solve for FD','FD = CA × DE ÷ AB = '+a+' × '+c+' ÷ '+b+' ≈ '+f(x)+' cm.']
 ],'∠A = ∠D = 90° and ∠B = ∠E. AB = '+b+' cm, CA = '+a+' cm, and DE = '+c+' cm. Find the length of FD, labelled x.',()=>{
  tri([A,B,C]);tri([D,E,F],true);square(A,B,C);square(D,E,F);angle(B,A,C);angle(E,D,F);
  for(const [p,s,dx,dy] of [[A,'A',-14,22],[B,'B',13,22],[C,'C',-15,-5],[D,'D',-14,22],[E,'E',-14,-5],[F,'F',13,22]])text([p[0]+dx,p[1]+dy],s);
  side(String(b),A,B,0,23);side(String(a),A,C,-18,1);side(String(c),D,E,-17,1);side('x',D,F,0,23);
 },'Separate right triangles. The marked equal angles are B and E; the orientation changes which way each corresponding leg points.');
}
function altitude(i){
 const {a,b}=i,x=Math.sqrt(a*b),A=[57,260],D=[57+426*a/(a+b),260],B=[483,260],C=[D[0],260-426*x/(a+b)];
 return numeric(x,'AD/CD = CD/DB',[
 ['Prove the small triangles similar','At the split corner D, ∠ADC and ∠CDB are both right angles. Because ∠ACB is 90°, ∠CAD = ∠DCB: each adds to 90° with ∠ABC. Thus △ADC ~ △CDB by AA.'],
 ['Use the geometric mean','AD ↔ CD and CD ↔ DB. So AD/CD = CD/DB, or CD² = AD × DB.'],
 ['Take the positive length','CD = √('+a+' × '+b+') = '+f(x)+' cm.']
 ],'△ABC has a right angle at C. The altitude CD meets hypotenuse AB at D. AD = '+a+' cm and DB = '+b+' cm. Find the length of CD, labelled x.',()=>{
 tri([A,B,C]);line(C,D,'edge inner');square(C,A,B);square(D,C,B);angle(A,D,C,32);angle(C,D,B,32);
 for(const [p,s,dx,dy] of [[A,'A',-13,22],[B,'B',13,22],[C,'C',0,-13],[D,'D',0,25]])text([p[0]+dx,p[1]+dy],s);
 side(String(a),A,D,-3,23);side(String(b),D,B,0,23);side('x',C,D,-17,-1);
 },'Right triangle ABC has right angle C. Altitude CD creates two smaller right triangles, with base segments AD and DB.');
}
function shadows(i){
 const {a,b,c}=i,x=a*c/b,L=[50,266],M=[50,197],N=[164,266],P=[250,266],Q=[250,127],R=[480,266];
 return numeric(x,'height / shadow = height / shadow',[
 ['Prove the triangles similar','The post and tree are vertical on level ground. Parallel sunlight gives the same angle where each light ray meets the ground. AA establishes similarity.'],
 ['Match post to tree','Post height ↔ tree height. Post shadow ↔ tree shadow. '+f(a)+'/'+f(b)+' = x/'+c+'.'],
 ['Solve for the tree height','x = '+f(a)+' × '+c+' ÷ '+f(b)+' ≈ '+f(x)+' m.']
 ],'A '+f(a)+' m post casts a '+f(b)+' m shadow on level ground. At the same time a tree casts a '+c+' m shadow. The sun’s rays are parallel. Find the height of the tree, labelled x.',()=>{
  tri([L,M,N]);tri([P,Q,R],true);square(L,M,N);square(P,Q,R);angle(N,M,L,24);angle(R,Q,P,24);
  side(f(a)+' m',L,M,33,-6);side(f(b)+' m',L,N,0,26);side('x',P,Q,-16,0);side(c+' m',P,R,0,26);
  text([L[0]+17,184],'Post');text([Q[0],110],'Tree');line(M,N,'edge inner');line(Q,R,'edge inner');
 },'Two right triangles represent post and tree heights against level ground. Equal ray angles and right-angle marks are shown.','m');
}
function scales(i){
 const {a,k,op,turn,order}=i, sideRatio=k/2, from=['A','B','C'],to=turn?['F','D','E']:['E','F','D'];
 const map=to.join(''),theta=turn?.76:1.0;
 const template=[[0,0],[152,0],[54,-136]],small=template.map(([x,y])=>[68+x,247+y]);
 const large=template.map(([x,y])=>{
  const c=Math.cos(theta),s=Math.sin(theta),u=-x*1.18,v=y*1.18;
  return [441+c*u-s*v,260+s*u+c*v];
 });
 const inputs=op==='area'?['Length scale factor','Area scale factor']:op==='perimeter'?['Length scale factor','Perimeter scale factor']:['Perimeter scale factor','Area scale factor'];
 const ans=inputs.map(x=>x.startsWith('Area')?sideRatio**2:sideRatio);
 const choices=order.map(name=>name.replace(/[ABC]/g,ch=>to[from.indexOf(ch)]));
 const entry=output(ans[0],'Length and perimeter scale by k. Area scales by k².',[
  ['Read the correspondence','Match the one-arc vertices and the two-arc vertices before reading the sides: △ABC ~ △'+map+'.'],
  ['Find the length scale','From △ABC to the turned triangle, k = '+f(a*sideRatio)+' ÷ '+a+' = '+f(sideRatio)+'.'],
  ['Compare the scales','Every side is multiplied by '+f(sideRatio)+', so the perimeter is too. Area uses two independent length directions; its scale factor is '+f(sideRatio)+'² = '+f(sideRatio**2)+'.']
 ],'Use the angle marks to match the vertices of △ABC to the turned triangle. Then find '+inputs.map(x=>x.toLowerCase()).join(' and ')+' from △ABC to the turned triangle.',()=>{
  tri(small);tri(large,true);
  for(const [p,labels,offsets] of [[small,from,[[-16,14],[16,14],[0,-12]]],[large,to,[[15,16],[-15,-8],[0,-12]]]]){
   p.forEach((pt,j)=>text(pt.map((x,n)=>x+offsets[j][n]),labels[j]));
   angle(p[0],p[1],p[2],24);angle(p[1],p[0],p[2],18);angle(p[1],p[0],p[2],25);
  }
  side(a+' cm',small[0],small[1],0,25);side(f(a*sideRatio)+' cm',large[0],large[1],-6,31);
 },'Two triangles, one turned or reflected. Each has a one-arc vertex and a two-arc vertex. A side between the marked angles gives the lengths '+a+' cm and '+f(a*sideRatio)+' cm.','');
 return {...entry,answers:ans,inputs,choices,map};
}
function criteria(i){
 const {a,b,c,k,mode,u,v}=i,correct=['AA','SAS','SSS','Not enough information'][mode];
 const A=[52,241],B=[230,241],C=[105,94],D=[310,241],E=[490,241],F=[364,91];
 const givens=[
 '∠A = ∠D = '+u+'° and ∠B = ∠E = '+v+'°.',
 '∠A = ∠D, AB = '+b+' cm, DE = '+(k*b)+' cm, AC = '+a+' cm, and DF = '+(k*a)+' cm.',
 'AB = '+b+' cm, AC = '+a+' cm, BC = '+c+' cm, DE = '+(k*b)+' cm, DF = '+(k*a)+' cm, and EF = '+(k*c)+' cm.',
 'AB = '+b+' cm, AC = '+a+' cm, DE = '+(k*b)+' cm, and DF = '+(k*a)+' cm. No other facts are given.'
 ][mode];
 const reason=[
 'Two angles match, so the third angle must also match.',
 'AB/DE = AC/DF = 1/'+k+', and the equal angles ∠A and ∠D lie between those two side pairs.',
 'AB/DE = AC/DF = BC/EF = 1/'+k+'. All three corresponding side pairs are proportional.',
 'Two proportional side pairs alone are insufficient: the included angles can differ. An equal included angle would supply SAS; a third proportional side pair would supply SSS.'
 ][mode];
 return output(correct,'AA: two equal angle pairs; SAS: proportional sides around the equal angle; SSS: three proportional side pairs.',
 [['Identify the evidence',givens],['Choose the criterion',reason],['Conclusion',mode===3?'Similarity is not established.':'△ABC ~ △DEF by '+correct+'.']],
 givens+' Which criterion proves △ABC ~ △DEF, if any?',()=>{
  tri([A,B,C]);tri([D,E,F],true);
  for(const [p,s,dx,dy] of [[A,'A',-15,18],[B,'B',15,18],[C,'C',0,-12],[D,'D',-15,18],[E,'E',15,18],[F,'F',0,-12]])text([p[0]+dx,p[1]+dy],s);
  if(mode<=1){angle(A,B,C,25);angle(D,E,F,25)}if(mode===0){angle(B,C,A,22);angle(B,C,A,28);angle(E,F,D,22);angle(E,F,D,28);text([72,279],'∠A = '+u+'°','size');text([200,279],'∠B = '+v+'°','size');text([329,279],'∠D = '+u+'°','size');text([460,279],'∠E = '+v+'°','size');}
  if(mode>=1){side(String(b),A,B,0,23);side(String(a),A,C,-19,0);side(String(k*b),D,E,0,23);side(String(k*a),D,F,-19,0);}
  if(mode===2){side(String(c),B,C,20,0);side(String(k*c),E,F,19,0);}
 },'Two separate triangles labelled A B C and D E F. Only the given angles and lengths are marked.','');
}
const decks={
 parallel:['Parallel segment inside a triangle',nested],
 isosceles:['Isosceles triangle with a parallel cut',i=>nested(i,true)],
 hourglass:['Hourglass and vertical angles',hourglass],
 rotated:['Turned and reflected triangles',rotated],
 altitude:['Right triangle and its altitude',altitude],
 shadows:['Post and tree shadows',shadows],
 scales:['Match vertices and compare scale factors',scales],
 criteria:['Which criterion: AA, SAS, SSS or not enough?',criteria]
};
const names=Object.keys(decks);let mode=false,id='parallel',idx,problem,attemptKey,explore=null,familyChoice='mixed',familyBag=[];
const recent=new Map();let previousCriterion=-1;
function randomValues(family){
 if(family==='scales'){
  const order=['ABC','ACB','BAC','BCA','CAB','CBA'];
  for(let i=order.length-1;i>0;i--){const j=roll(0,i);[order[i],order[j]]=[order[j],order[i]];}
  return {a:roll(3,14),k:roll(3,10),op:['length','perimeter','area'][roll(0,2)],turn:!!roll(0,1),order};
 }
 if(family==='criteria'){
  const a=roll(3,14),b=roll(3,14),c=roll(Math.abs(a-b)+1,a+b-1),k=roll(2,6);
  const mode=(previousCriterion+roll(1,3)+4)%4,u=roll(28,76),v=roll(30,82);return {a,b,c,k,mode,u,v};
 }
 const a=family==='shadows'?roll(5,16)/4:roll(4,18),b=family==='shadows'?roll(6,20)/4:roll(3,16);
 if(family==='altitude')return {a:roll(4,25),b:roll(4,25)};
 if(family==='hourglass')return {a,b:b+5,c:roll(3,b+4)};
 return {a,b,c:roll(Math.ceil(b)+1,Math.ceil(b)+15)};
}
function pick(family){
 const shown=recent.get(family)??[];let next,key;
 for(let t=0;t<35;t++){next=randomValues(family);key=decks[family][1](next).prompt;if(!shown.includes(key))break;}
 if(family==='criteria')previousCriterion=next.mode;
 recent.set(family,[key,...shown].slice(0,20));
 return next;
}
$('family').append(new Option('Mixed practice','mixed'));
for(const key of names){const o=document.createElement('option');o.value=key;o.textContent=decks[key][0];$('family').append(o)}
function clear(){const m=$('feedback');m.textContent='';delete m.dataset.state;}
function render(open=!mode){
 problem=decks[id][1](idx);attemptKey=Date.now()+'-'+Math.random().toString(36).slice(2);
 $('family').value=familyChoice;$('problem').textContent=problem.prompt;$('diagram-desc').textContent=problem.desc;drawing.replaceChildren();problem.sketch();
 const numeric=typeof problem.answer==='number';
 $('practice').hidden=!mode;$('answer').hidden=$('numeric-label').hidden=$('units').hidden=!numeric;$('proof').hidden=$('proof-label').hidden=numeric;
 $('units').textContent=problem.unit;$('rounding').hidden=!numeric;$('answer').value=$('proof').value='';
 const scale=!!problem.inputs;
 $('scale-fields').hidden=!scale;
 $('answer').hidden=$('numeric-label').hidden=!numeric||scale;
 $('numeric-label').textContent='Your answer';
 if(scale){
  $('vertex-match').replaceChildren(new Option('Choose the matching order',''),...problem.choices.map(order=>new Option('△'+order,order)));
  $('scale-answers').replaceChildren(...problem.inputs.map(name=>{
   const label=document.createElement('label'),field=document.createElement('input');
   field.type='number';field.step='any';field.inputMode='decimal';label.append(name+' ',field);return label;
  }));
 }
 $('worked').open=open;$('steps').replaceChildren();
 for(const [title,step] of problem.steps){
  const li=document.createElement('li'),heading=document.createElement('strong');heading.textContent=title+': ';li.append(heading,step);$('steps').append(li)
 }
 if(mode&&numeric){const li=document.createElement('li');li.textContent='Final answer: '+globalThis.FPLAnswerRounding.format(problem.answer,2)+' '+problem.unit+'.';$('steps').append(li);}
 clear();
}
function goQuiz(yes){
 if(mode===yes)return;
 if(yes)explore={id,idx,familyChoice,open:$('worked').open};
 mode=yes;$('explore').setAttribute('aria-pressed',String(!yes));$('quiz').setAttribute('aria-pressed',String(yes));$('next').textContent=yes?'New problem':'New example';
 if(yes){familyChoice='mixed';fresh(false);}else{({id,idx,familyChoice}=explore);render(explore.open);}
}
$('explore').addEventListener('click',()=>goQuiz(false));$('quiz').addEventListener('click',()=>goQuiz(true));
function fresh(open=!mode){
 if(familyChoice==='mixed'){
  if(!familyBag.length)familyBag=names.slice();
  const eligible=familyBag.filter(key=>key!==id),pool=eligible.length?eligible:familyBag;
  id=pool[Math.floor(Math.random()*pool.length)];familyBag.splice(familyBag.indexOf(id),1);
 }else id=familyChoice;
 idx=pick(id);render(open);
}
$('family').addEventListener('change',()=>{familyChoice=$('family').value;fresh()});$('next').addEventListener('click',()=>fresh());
$('answer').addEventListener('input',clear);$('proof').addEventListener('change',clear);
$('submit').addEventListener('submit',e=>{
 e.preventDefault();if(!mode)return;
 const m=$('feedback');
 if(problem.inputs){
  const map=$('vertex-match').value,fields=[...$('scale-answers').querySelectorAll('input')], vals=fields.map(f=>f.valueAsNumber);
  if(!map||vals.some(n=>!Number.isFinite(n)||n<=0)){
   m.dataset.state='wrong';m.textContent='Match the vertices and enter both positive scale factors.';
   (!map?$('vertex-match'):fields[vals.findIndex(n=>!Number.isFinite(n)||n<=0)]).focus();return;
  }
  const correct=map===problem.map&&vals.every((n,i)=>Math.abs(n-problem.answers[i])<1e-8);
  const label=(order,nums)=>['△ABC ~ △'+order,...nums.map((n,i)=>problem.inputs[i]+': '+n)];
  globalThis.FPLTrackCheck?.(id,[idx,attemptKey],correct,{prompt:problem.prompt,formula:problem.formula,answer:label(map,vals),correctAnswer:label(problem.map,problem.answers),solution:problem.steps.map(a=>a.join(': ')),figure:['triangle-diagram','triangle']});
  m.dataset.state=correct?'right':'wrong';m.textContent=correct?'Correct. Try explaining why only the area scale is squared.':map!==problem.map?'Match the vertex with one arc, then the vertex with two.':'Use the same factor for lengths and perimeter, and square it for area.';
  return;
 }
 const numeric=typeof problem.answer==='number',field=$(numeric?'answer':'proof'),raw=field.value;
 const answer=numeric?field.valueAsNumber:raw;
 if(numeric?(!Number.isFinite(answer)||answer<=0):!answer){m.dataset.state='wrong';m.textContent=numeric?'Enter a positive length.':'Choose a criterion before checking.';field.focus();return;}
 const correct=numeric?globalThis.FPLAnswerRounding.matches(answer,problem.answer,2):answer===problem.answer;
 globalThis.FPLTrackCheck?.(id,[idx,attemptKey],correct,{prompt:problem.prompt,formula:problem.formula,answer:numeric?raw+' '+problem.unit:raw,correctAnswer:numeric?globalThis.FPLAnswerRounding.format(problem.answer,2)+' '+problem.unit:problem.answer,solution:problem.steps.map(a=>a.join(': ')),figure:['triangle-diagram','triangle']});
 m.dataset.state=correct?'right':'wrong';m.textContent=correct?'Correct. Open Worked solution to compare steps.':numeric?'Not quite. Check which sides correspond, then try again.':'Not quite. Check what the givens establish, then try again.';
});
fresh();
})();
