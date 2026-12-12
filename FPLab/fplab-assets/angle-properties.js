'use strict';
(() => {
const $=id=>document.getElementById(id);
const rules={
 vertical:['Vertically opposite angles','Opposite angles formed by two intersecting straight lines are equal.'],
 straight:['Angles on a straight line','Adjacent angles along a straight line add to 180°.'],
 right:['Angles in a right angle','Parts of a right angle add to 90°. The small square marks the right angle.'],
 point:['Angles around a point','Angles in a full turn around a point add to 360°.'],
 triangle:['Angles inside a triangle','The three interior angles of a triangle add to 180°.'],
 exterior:['Triangle exterior angle','An exterior angle equals the sum of the two non-adjacent interior angles.'],
 outside:['One exterior angle at each vertex','One exterior angle at each vertex, taken in the same direction, adds to 360°.'],
 corresponding:['Corresponding angles','In parallel lines, angles in matching positions at the two crossings are equal.'],
 alternate:['Alternate interior angles','In parallel lines, inside angles on opposite sides of the transversal are equal.'],
 same:['Same-side interior angles','In parallel lines, inside angles on the same side of the transversal add to 180°.'],
 iso:['Isosceles base angles','Equal sides face equal angles. Find the angles opposite the matching ticks.'],
 bisect:['Angle bisector','A bisector splits an angle into two equal parts.']
};
const rad=Math.PI/180, point=(o,r,t)=>[o[0]+r*Math.cos(t*rad),o[1]-r*Math.sin(t*rad)];
const deg=(o,p)=>Math.atan2(o[1]-p[1],p[0]-o[0])/rad, norm=n=>(n%360+360)%360;
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t), d=n=>n+'°', rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const algebra=(m,b)=>m+'x'+(b<0?' − '+(-b):b>0?' + '+b:'');
const answer=(label,value,degree=true)=>({label,value,degree});
function drawData(){
 const strokes=[],labels=[],angles=[];
 const line=(a,b,cls='stem',ends)=>strokes.push({points:[a,b],cls,ends});
 const poly=(points,cls='mark')=>strokes.push({points,cls});
 const tag=(p,text,cls='vertex')=>labels.push({p,text,cls});
 const mark=(o,start,sweep,text,id,r=33,labelR=68)=>{
  if(/^[xyz]$/.test(text))text+='°';
  const points=Array.from({length:Math.ceil(Math.abs(sweep)/8)+1},(_,i,seq)=>point(o,r,start+sweep*i/Math.ceil(Math.abs(sweep)/8)));
  angles.push({points,id,anchor:point(o,r,start+sweep/2),label:{p:point(o,labelR,start+sweep/2),text,cls:'angle-label'+(/^[0-9]+°$/.test(text)?'':' target')}});
 };
 const between=(o,a,b,text,id,r,labelR)=>{
  let start=deg(o,a),delta=norm(deg(o,b)-start);
  if(delta>180){start=deg(o,b);delta=360-delta;}
  mark(o,start,delta,text,id,r,labelR);
 };
 const tick=(a,b)=>{const m=mix(a,b,.5),t=deg(a,b)+90;line(point(m,9,t),point(m,9,t+180),'mark');};
 const parallel=(a,b,t=.7)=>{
  const m=mix(a,b,t),s=deg(a,b);
  poly([point(m,11,s+140),m,point(m,11,s-140)]);
 };
 const square=(o,t,r=21)=>{
  const a=point(o,r,t),b=point(a,r,t+90),c=point(o,r,t+90);
  poly([a,b,c]);
 };
 return {strokes,labels,angles,line,poly,tag,mark,between,tick,parallel,square};
}
function triangle(g,a,b){
 // A and B lie on the baseline; C is the intersection of their two true-angle rays.
 const A=[139,254],B=[461,254], wa=Math.sin(a*rad),wb=Math.sin(b*rad);
 const h=(B[0]-A[0])*wa*wb/Math.sin((a+b)*rad);
 const C=[A[0]+h/Math.tan(a*rad),A[1]-h];
 g.line(A,B);g.line(A,C);g.line(B,C);
 g.tag([A[0]-16,A[1]+28],'A');g.tag([B[0]+10,B[1]+28],'B');g.tag([C[0]+3,C[1]-23],'C');
 return [A,B,C];
}
function problem(type){
 const g=drawData(),O=[300,175];let title, prompt, key, hint, vals, steps;
 const mk=(text,ids)=>({text,ids});
 switch(type){
 case 'vertical':{
 const a=rand(30,80);
 title='Four angles at a crossing';prompt='Find the measures of the three angles labelled x°, y° and z°.';key='vertical';hint='Start with the angle directly across from the given angle.';
 for(const t of [0,a])g.line(point(O,205,t),point(O,197,t+180),'stem','both');
 g.mark(O,0,a,d(a),'given',35,100);g.mark(O,180,a,'x','x',35,100);
 g.mark(O,a,180-a,'y','y',36,90);g.mark(O,180+a,180-a,'z','z',36,90);
 vals=[answer('x',a),answer('y',180-a),answer('z',180-a)];
 steps=[mk('x = '+d(a)+' because vertically opposite angles are equal.',['given','x']),mk('y = 180° − '+d(a)+' = '+d(180-a)+' because these angles form a straight line.',['given','y']),mk('z = '+d(180-a)+' because it is vertically opposite y.',['y','z'])];break;
 }
 case 'straight':{
 const n=rand(3,5),a=180/n;
 title='Equal sectors on a straight line';prompt='The marked angles are equal. How many degrees is each one?';key='straight';hint='Add only the sectors on the marked half turn.';
 g.line(point(O,230,0),point(O,230,180),'stem','both');
 // Leave enough space for each label to sit between its rays, without a pointer.
 for(let i=1;i<n;i++)g.line(O,point(O,174,i*a),'stem','end');
 for(let i=0;i<n;i++)g.mark(O,i*a,a,'x','x'+i,39,132);
 vals=[answer('x',a)];steps=[mk(n+' equal angles share a straight angle: '+n+'x = 180°.',['x0','x1','x2','x3','x4']),mk('x = 180 ÷ '+n+' = '+d(a)+'.',['x0','x1','x2','x3','x4'])];break;
 }
 case 'right':{
 const a=rand(24,66),t=rand(-34,10);
 title='Split right angle';prompt='Find the measure of the angle labelled x° inside the right angle.';key='right';hint='The square tells you the total, even if the diagram is turned.';
 for(const v of [t,t+a,t+90])g.line(O,point(O,150,v),'stem','end');
 g.square(O,t,20);g.mark(O,t,a,d(a),'given',43,101);g.mark(O,t+a,90-a,'x','x',43,101);
 vals=[answer('x',90-a)];steps=[mk('The square marks 90°. The two smaller angles give x + '+d(a)+' = 90°.',['x','given']),mk('x = 90° − '+d(a)+' = '+d(90-a)+'.',['x'])];break;
 }
 case 'point':{
 const a=rand(90,124),b=rand(65,96),c=rand(65,89),x=360-a-b-c;
 title='Full turn';prompt='Find the measure of the angle labelled x°. Do not assume any two rays form a straight line.';key='point';hint='All four marked sectors go around the same point.';
 for(const t of [0,a,a+b,a+b+c])g.line(O,point(O,148,t),'stem','end');
 [a,b,c,x].reduce((t,v,i)=>{g.mark(O,t,v,i===3?'x':d(v),'p'+i,36,86);return t+v;},0);
 vals=[answer('x',x)];steps=[mk(d(a)+' + '+d(b)+' + '+d(c)+' + x = 360°.',['p0','p1','p2','p3']),mk('x = 360° − '+d(a+b+c)+' = '+d(x)+'.',['p3'])];break;
 }
 case 'triangle':case 'right-algebra':case 'iso':{
 const right=type==='right-algebra',iso=type==='iso', m=right?rand(2,5):0, a=right?90:iso?rand(42,69):rand(43,70), b=right?rand(21,35):iso?a:rand(42,68),c=180-a-b, term=algebra(m,c-m*b);
 const [A,B,C]=triangle(g,a,b);
 if(right){g.square(A,0);g.between(B,C,A,'x','b',28,93);g.between(C,A,B,'('+term+')°','c',29,84);}
 else {g.between(A,B,C,d(a),'a',36,84);g.between(B,C,A,iso?'x':d(b),'b',36,83);g.between(C,A,B,iso?'y':'x','c',31,64);}
 if(iso){g.tick(A,C);g.tick(B,C);}
 title=right?'Right triangle with algebra':iso?'Isosceles triangle':'Triangle angle sum';
 prompt=right?'∠B is x°. Solve for x, then find the measure of ∠C, the other acute angle.':iso?'Find the measures of ∠B (x°, the interior angle at B) and ∠C (y°, the interior angle at C).':'Find the measure of ∠C, the interior angle at C labelled x°.';
 key=iso?'iso':'triangle';hint=iso?'Look for the angles opposite the matching side ticks.':'The three inside angles share 180°.';
 vals=right?[answer('x',b),answer('Other acute angle',c)]:iso?[answer('x',a),answer('y',c)]:[answer('x',c)];
 steps=right?[mk('90 + x + ('+term+') = 180 because the three interior angles add to 180°.',['b','c']),mk((m+1)+'x = '+((m+1)*b)+', so x = '+d(b)+'. Substituting into '+term+' gives '+d(c)+'.',['b','c'])]:iso?[mk('AC = BC, so the base angles are equal. x = '+d(a)+'.',['a','b']),mk('y = 180° − 2 × '+d(a)+' = '+d(c)+'.',['a','b','c'])]:[mk(d(a)+' + '+d(b)+' + x = 180°.',['a','b','c']),mk('x = 180° − '+d(a+b)+' = '+d(c)+'.',['c'])];break;
 }
 case 'exterior':case 'exterior-algebra':case 'outside':{
 const all=type==='outside',alg=type!=='exterior',x=rand(13,31), ma=rand(2,4),mb=rand(3,5),me=ma+mb+rand(1,3);
 const a=rand(43,68), b=rand(45,64),c=180-a-b,e=180-b;
 const [A,B,C]=triangle(g,a,b),D=[535,B[1]];
 g.line(B,D);
 const ea=180-a,ec=180-c,aa=algebra(ma,a-ma*x),bb=algebra(mb,c-mb*x),ee=algebra(me,e-me*x);
 const wrap=s=>'('+s+')°';
 if(all){
  const mm=2,nn=3,pp=4,ta=ea-mm*x,tb=e-nn*x,tc=ec-pp*x;
  const ax=mix(C,A,1.38),cx=mix(B,C,1.42);
  g.line(A,ax);g.line(C,cx);
  g.between(A,ax,B,wrap(algebra(mm,ta)),'a',31,94);g.between(B,C,D,wrap(algebra(nn,tb)),'b',31,81);g.between(C,cx,A,wrap(algebra(pp,tc)),'c',31,112);
  title='Three exterior angles';prompt='Use the three labelled exterior angles to solve for x. Enter x as a number.';key='outside';hint='Follow a turn around the triangle. Use exactly one exterior angle at each vertex.';
  vals=[answer('x',x,false)];steps=[mk('The three exterior angles sum to 360°: ('+algebra(mm,ta)+') + ('+algebra(nn,tb)+') + ('+algebra(pp,tc)+') = 360.',['a','b','c']),mk('Combine like terms: '+algebra(mm+nn+pp,ta+tb+tc)+' = 360.',['a','b','c']),mk((mm+nn+pp)+'x = '+((mm+nn+pp)*x)+', so x = '+x+'. The exterior angles are '+d(ea)+', '+d(e)+' and '+d(ec)+'.',['a','b','c'])];
 }else{
  g.between(A,B,C,alg?wrap(aa):'x','a',34,102);g.between(C,A,B,alg?wrap(bb):d(c),'c',31,71);g.between(B,C,D,alg?wrap(ee):d(e),'e',35,82);
  title=alg?'Algebra with a triangle exterior angle':'Interior and exterior angles';prompt=alg?'Solve for x, then give the measure of the exterior angle at B.':'Find the measures of ∠A (x°) and ∠B, the interior angles at A and B.';key='exterior';hint='The marked angle outside B equals the two inside angles that are not at B.';
  vals=alg?[answer('x',x,false),answer('Exterior B',e)]:[answer('x',a),answer('Interior B',b)];
  steps=alg?[mk(ee+' = ('+aa+') + ('+bb+') because the exterior angle equals the two non-adjacent interior angles.',['a','c','e']),mk((me-ma-mb)+'x = '+((me-ma-mb)*x)+', so x = '+x+'.',['a','c','e']),mk('Substitute x = '+x+' into '+ee+' to get '+d(e)+'.',['e'])]:[mk('The exterior angle equals the two far interior angles: '+d(e)+' = x + '+d(c)+'.',['a','c','e']),mk('x = '+d(e)+' − '+d(c)+' = '+d(a)+'.',['a']),mk('Interior B = 180° − '+d(e)+' = '+d(b)+'.',['e'])];
 }break;
 }
 case 'corresponding':case 'alternate':case 'same':case 'parallel-algebra':{
 const a=rand(43,73),co=type==='corresponding',same=type==='same',alg=type==='parallel-algebra';
 const low=[245,249], top=[245+148/Math.tan(a*rad),101], v=alg?rand(12,28):null;
 g.line([68,101],[545,101],'stem','both');g.line([55,249],[533,249],'stem','both');g.line(point(low,75,a+180),point(top,74,a),'stem','both');
 g.parallel([68,101],[545,101],.19);g.parallel([55,249],[533,249],.19);
 const answerAngle=same?180-a:a, b1=a-3*(v||0),b2=a-5*(v||0);
 g.mark(low,0,a,alg?'('+algebra(3,b1)+')°':d(a),'given',35,98);
 if(co)g.mark(top,0,a,'x','target',35,70);
 else if(same)g.mark(top,180+a,180-a,'x','target',36,79);
 else g.mark(top,180,a,alg?'('+algebra(5,b2)+')°':'x','target',36,94);
 key=co?'corresponding':same?'same':'alternate';
 title=alg?'Parallel lines with algebra':rules[key][0];prompt=alg?'Solve for x, then give the common measure of the two marked angles.':'Find the measure of the angle labelled x°. The lines with matching arrows are parallel.';
 hint=co?'Compare matching corners of the two crossings.':same?'These angles are inside the parallel lines on the same side of the transversal.':'These angles sit inside the parallel lines on opposite sides of the transversal.';
 vals=alg?[answer('x',v,false),answer('Marked angle',a)]:[answer('x',answerAngle)];
 steps=alg?[mk('The alternate interior angles are equal: '+algebra(3,b1)+' = '+algebra(5,b2)+'.',['given','target']),mk('2x = '+(2*v)+', so x = '+v+'. Then substitute into either angle to get '+d(a)+'.',['given','target'])]:[mk(same?'Same-side interior angles add to 180°: x + '+d(a)+' = 180°.':rules[key][0]+' are equal when the lines are parallel.',['given','target']),mk('x = '+(same?'180° − '+d(a)+' = ':'')+d(answerAngle)+'.',['target'])];break;
 }
 case 'infer-rule':{
 const a=rand(43,73), kind=['corresponding','alternate','same','vertical'][rand(0,3)];
 key=kind;title='Which property explains it?';
 if(kind==='vertical'){
  for(const t of [0,a])g.line(point(O,205,t),point(O,197,t+180),'stem','both');
  g.mark(O,0,a,d(a),'given',35,100);g.mark(O,180,a,'x = '+d(a),'x',35,115);
 }else{
  const low=[245,249],top=[245+148/Math.tan(a*rad),101];
  g.line([68,101],[545,101],'stem','both');g.line([55,249],[533,249],'stem','both');g.line(point(low,75,a+180),point(top,74,a),'stem','both');
  g.parallel([68,101],[545,101],.19);g.parallel([55,249],[533,249],.19);
  g.mark(low,0,a,d(a),'given',35,100);
  if(kind==='corresponding')g.mark(top,0,a,'x = '+d(a),'x',35,94);
  else if(kind==='alternate')g.mark(top,180,a,'x = '+d(a),'x',35,105);
  else g.mark(top,180+a,180-a,'x = '+d(180-a),'x',35,90);
 }
 prompt='The angle marked x already has its measure. Which angle property explains that result directly?';
 hint='Look at the positions of the marked arcs. Do they share a crossing? If not, are they between the parallel lines?';
 vals=[];steps=[mk(rules[key][1],['given','x']),mk(kind==='same'?'The measures add to 180°: '+d(a)+' + '+d(180-a)+' = 180°.':'The marked angles have equal measures: x = '+d(a)+'.',['given','x'])];break;
 }
 case 'cross-algebra':{
 const m=rand(2,4),n=rand(3,5),x=rand(13,32),a=rand(38,73),b=180-a, c1=a-m*x,c2=b-n*x;
 g.line(point(O,220,0),point(O,220,180),'stem','both');g.line(point(O,175,a),point(O,175,a+180),'stem','both');
 g.mark(O,0,a,'('+algebra(m,c1)+')°','a',38,118);g.mark(O,a,180-a,'('+algebra(n,c2)+')°','b',39,104);
 title='Algebra at a crossing';prompt='Solve for x, then give the measure of the smaller marked angle.';key='straight';hint='The marked angles share one ray. Their other rays point along one straight line.';
 vals=[answer('x',x,false),answer('Acute angle',a)];
 steps=[mk('The marked angles make a linear pair: ('+algebra(m,c1)+') + ('+algebra(n,c2)+') = 180.',['a','b']),mk('Combine like terms: '+algebra(m+n,c1+c2)+' = 180.',['a','b']),mk((m+n)+'x = '+((m+n)*x)+', so x = '+x+'. The acute angle is '+d(a)+'.',['a'])];break;
 }
 case 'chain':{
 const c=rand(50,59),s=rand(12,19),b=c+s,x=180-2*b;
 const [A,B,C]=triangle(g,b,c),D=[C[0]+(A[1]-C[1])/Math.tan(b*rad),A[1]],E=[540,A[1]];
 g.line(B,E);g.line(C,D);g.tick(A,C);g.tick(C,D);g.tag([D[0],D[1]+27],'D');
 g.between(B,C,E,d(180-c),'ext',31,78);
 g.between(C,D,B,d(s),'add',26,76);g.angles.at(-1).label.callout=[95,-19];g.between(C,A,D,'x','x',37,68);
 g.between(D,C,A,'y','y',28,57);
 title='Composite challenge: isosceles and exterior';prompt='AC and CD have equal lengths. Find the measures of ∠ACD (x°, at C) and ∠CDA (y°, at D).';key='straight';hint='First turn the exterior angle at B into the interior angle at B.';
 vals=[answer('x (∠ACD)',x),answer('y (∠CDA)',b)];
 steps=[mk('At B, the inside angle is 180° − '+d(180-c)+' = '+d(c)+'.',['ext']),mk('At D, y is an exterior angle of triangle CDB. So y = '+d(c)+' + '+d(s)+' = '+d(b)+'.',['ext','add','y']),mk('AC = CD, so triangle ACD has equal base angles. x = 180° − 2 × '+d(b)+' = '+d(x)+'.',['y','x'])];break;
 }
 case 'parallel-chain':{
 const a=2*rand(17,24),half=a/2, D=[125,83],C=point(D,350,-a),E=point(D,175/Math.cos(half*rad),-half);
 g.line([56,D[1]],[543,D[1]],'stem','both');g.line([55,C[1]],[548,C[1]],'stem','both');
 g.parallel([56,D[1]],[543,D[1]],.86);g.parallel([55,C[1]],[548,C[1]],.86);
 g.line(D,C);g.line(D,E);g.line(E,C);g.tick(D,E);g.tick(E,C);
 g.tag([D[0]-9,D[1]-22],'D');g.tag([C[0]+16,C[1]+24],'C');g.tag([E[0]+13,E[1]-23],'E');
 g.mark(C,180-a, a,d(a),'given',32,122);
 g.mark(D,360-a,half,'y','half',38,110);g.angles.at(-1).label.callout=[-66,31];
 g.mark(D,360-half,half,'','bis',38,84);
 g.mark(D,360-half,half,'','bis2',45,84);
 g.mark(D,360-a,half,'','half2',45,84);
 g.between(E,D,C,'x','x',28,48);g.angles.at(-1).label.callout=[88,-4];
 title='Composite challenge: parallel lines and bisector';prompt='At D, ray DE splits the marked angle into two equal parts. Let y represent the number of degrees in ∠CDE (at D) and x the number of degrees in ∠DEC (at E). Find both angle measures.';key='alternate';hint='Use the two parallels and transversal DC before using the bisector or matching side ticks.';
 vals=[answer('y (∠CDE)',half),answer('x (∠DEC)',180-a)];
 steps=[mk('Alternate interior angles give '+d(a)+' for the entire angle at D between the top parallel and DC.',['given','half','bis']),mk('DE bisects it, so y = '+d(a)+' ÷ 2 = '+d(half)+'.',['half','bis']),mk('DE = EC, so the base angles at D and C are both '+d(half)+'. Then x = 180° − '+d(a)+' = '+d(180-a)+'.',['x'])];break;
 }
 case 'bisector':{
 const a=rand(25,65);
 title='Angle bisector';prompt='The centre ray splits the whole angle into two equal parts. Find the measure of the whole angle, labelled x°.';key='bisect';hint='The two small arcs indicate equal halves.';
 for(const t of [0,a,2*a])g.line(O,point(O,182,t),'stem','end');
 g.mark(O,0,a,d(a),'half',37,81);g.mark(O,a,a,'','half2',37,80);g.mark(O,0,2*a,'x','all',112,155);g.angles.at(-1).label.p=point(O,136,a+13);
 vals=[answer('x',2*a)];steps=[mk('The bisector makes both small angles '+d(a)+'.',['half','half2']),mk('The whole angle is x = 2 × '+d(a)+' = '+d(2*a)+'.',['all'])];break;
 }
 default:throw Error('Unknown problem family');
 }
 return {type,g,title,prompt,key,hint,vals,steps};
}
const families={
 vertical:'Crossing lines · opposite angles',straight:'Straight line · equal sectors',right:'Split right angle',point:'Angles around a point',
 triangle:'Triangle interior angles',exterior:'Triangle interior and exterior',iso:'Isosceles triangle',bisector:'Bisected angle',
 corresponding:'Parallel lines · corresponding',alternate:'Parallel lines · alternate interior',same:'Parallel lines · same-side interior',
 'right-algebra':'Algebra · right triangle','cross-algebra':'Algebra · crossing lines','parallel-algebra':'Algebra · parallel lines','exterior-algebra':'Algebra · triangle exterior','outside':'Algebra · three exterior angles',
 'infer-rule':'Reasoning · infer the angle property',chain:'Multi-step · isosceles and exterior','parallel-chain':'Multi-step · parallel lines and bisector'
};
let current,quiz=false,step=-1,explore=null,previous='',bag=[],recent=[];
try{const saved=JSON.parse(sessionStorage.getItem('fpl.angle.recent.v1')||'[]');if(Array.isArray(saved))recent=saved.slice(-24);}catch{}
const shuffle=items=>items.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function signature(p){return [p.type,p.key,...p.g.angles.map(a=>a.label.text),...p.vals.map(v=>v.value)].join('|');}
function generate(){
 let type=$('family').value;
 if(!type){if(!bag.length)bag=shuffle(Object.keys(families));if(bag[0]===previous&&bag.length>1)[bag[0],bag[1]]=[bag[1],bag[0]];type=bag.shift();}
 let item;for(let n=0;n<35;n++){item=problem(type);if(!recent.includes(signature(item)))break;}
 previous=type;recent.push(signature(item));recent=recent.slice(-24);
 try{sessionStorage.setItem('fpl.angle.recent.v1',JSON.stringify(recent));}catch{}
 return item;
}
$('family').replaceChildren(new Option('Mixed practice',''),...Object.entries(families).map(([key,name])=>new Option(name,key)));
const ruleNames=Object.entries(rules);
$('rule-list').replaceChildren(...ruleNames.flatMap(([, [title,detail]])=>[Object.assign(document.createElement('dt'),{textContent:title,className:'rule'}),Object.assign(document.createElement('dd'),{textContent:detail})]));
const measure=document.createElement('canvas').getContext('2d');
function labelBox(text,[x,y],vertex=false){
 const font=vertex?20:25; measure.font='700 '+font+'px system-ui';
 const w=measure.measureText(text).width/2+9,h=font*.62+7;
 return {left:x-w,right:x+w,top:y-h,bottom:y+h,w,h};
}
function overlaps(a,b){return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;}
function crosses(a,b,box){
 let from=0,to=1;
 for(let j=0;j<2;j++){
  const t=b[j]-a[j], lo=j?box.top:box.left,hi=j?box.bottom:box.right;
  if(!t){if(a[j]<lo||a[j]>hi)return false;continue;}
  const p=(lo-a[j])/t,q=(hi-a[j])/t;
  from=Math.max(from,Math.min(p,q));to=Math.min(to,Math.max(p,q));
  if(from>to)return false;
 }
 return true;
}
function placeAngleLabels(g,paths,project,active){
 const tags=g.labels.map(o=>({...o,p:project(o.p)})),leaders=[];
 const taken=tags.map(o=>labelBox(o.text,o.p,true));
 const lines=paths.flatMap(o=>o.points.slice(1).map((b,i)=>[o.points[i],b]));
 const angles=g.angles.filter(o=>o.label.text).sort((a,b)=>Number(!!b.label.callout)-Number(!!a.label.callout));
 for(const a of angles){
  const anchor=project(a.anchor),preferred=project(a.label.p);
  const requested=a.label.callout?anchor.map((v,i)=>v+a.label.callout[i]):preferred;
  const inset=(pos)=>{const b=labelBox(a.label.text,pos);return [Math.round(Math.max(b.w+7,Math.min(593-b.w,pos[0]))),Math.round(Math.max(b.h+7,Math.min(343-b.h,pos[1])))];};
  const candidates=[requested];
  if(!a.label.callout){
   const ray=preferred.map((v,i)=>v-anchor[i]),unit=Math.hypot(...ray)||1;
   for(const offset of [21,42,63])candidates.push(preferred.map((v,i)=>v+offset*ray[i]/unit));
  }
  for(let r=22;r<=154;r+=22)for(let t=0;t<360;t+=45)candidates.push(point(requested,r,t));
  // Reserve clear drawing space at the margins as a last resort.
  for(let y=28;y<=326;y+=28)for(let x=65;x<=565;x+=50)candidates.push([x,y]);
  const inside=(p)=>{const box=labelBox(a.label.text,p);return !taken.some(b=>overlaps(box,b));};
  const needsLeader=p=>a.label.callout||Math.hypot(p[0]-preferred[0],p[1]-preferred[1])>13;
  const leaderEnd=(p,box)=>{
   const dx=anchor[0]-p[0],dy=anchor[1]-p[1],m=1/Math.max(Math.abs(dx)/(box.w+2),Math.abs(dy)/(box.h+2),1);
   return [Math.round(p[0]+dx*m),Math.round(p[1]+dy*m)];
  };
  const leaderClear=(p,box)=>!needsLeader(p)||!taken.some(b=>crosses(anchor,leaderEnd(p,box),b));
  let chosen=candidates.map(inset).find(p=>{
   const box=labelBox(a.label.text,p);
   return inside(p)&&leaderClear(p,box)&&!lines.some(([u,v])=>crosses(u,v,box));
  });
  chosen??=candidates.map(inset).find(p=>inside(p)&&leaderClear(p,labelBox(a.label.text,p)))??candidates.map(inset).find(inside)??inset(requested);
  const box=labelBox(a.label.text,chosen);
  taken.push(box);
  if(needsLeader(chosen)){
   const end=leaderEnd(chosen,box);
   leaders.push({points:[anchor,end],cls:'leader'+(active.includes(a.id)?' current':'')});
   lines.push([anchor,end]);
  }
  tags.push({...a.label,p:chosen,cls:a.label.cls+(active.includes(a.id)?' current-label':'')});
 }
 return {tags,leaders};
}
function diagram(item,active=[]){
 const g=item.g;
 const objects=[...g.strokes,...g.angles.map(a=>({...a,cls:'arc'+(active.includes(a.id)?' current':'')}))];
 const labels=[...g.labels,...g.angles.filter(a=>a.label.text).map(a=>({...a.label,cls:a.label.cls+(active.includes(a.id)?' current-label':'')}))];
 const coordinates=[...objects.flatMap(o=>o.points),...labels.map(l=>l.p)];
 const xmin=Math.min(...coordinates.map(p=>p[0])),xmax=Math.max(...coordinates.map(p=>p[0]));
 const ymin=Math.min(...coordinates.map(p=>p[1])),ymax=Math.max(...coordinates.map(p=>p[1]));
 const scale=Math.min(1.24,460/(xmax-xmin),250/(ymax-ymin));
 const project=([x,y])=>[Math.round((x-(xmin+xmax)/2)*scale+300),Math.round((y-(ymin+ymax)/2)*scale+175)];
 const paths=objects.map(o=>({...o,points:o.points.map(project)}));
 const {tags,leaders}=placeAngleLabels(g,paths,project,active);
 paths.push(...leaders);
 $('pointer-note').hidden=!leaders.length;
 $('diagram').innerHTML='<title id="shape-title">'+esc(item.title)+'</title><desc id="shape-desc">'+esc(item.prompt+' Diagram labels: '+tags.map(o=>o.text).join(', ')+'.')+'</desc>'+
 paths.map(o=>'<polyline '+(o.ends?'data-graph-arrow="'+o.ends+'" ':'')+'class="'+o.cls+'" points="'+o.points.map(p=>p.join(',')).join(' ')+'"/>').join('')+
 tags.map(o=>'<text class="'+o.cls+'" x="'+o.p[0]+'" y="'+o.p[1]+'">'+esc(o.text)+'</text>').join('');
 return {kind:'chart',paths:paths.map(o=>({points:o.points,role:o.cls==='stem'?'outline':o.cls.startsWith('arc')?'accent':o.cls.startsWith('leader')?'guide':'secondary'})),labels:tags.map(o=>({x:o.p[0],y:o.p[1],text:o.text}))};
}
function showStep(){
 const done=step>=current.steps.length, state=done?null:current.steps[step];
 $('step-line').textContent=state?state.text:done?'Read the full solution below.':'Try it yourself first, then reveal one step at a time.';
 $('step-all').textContent=done?'Hide steps':'Show all steps';
 $('step-back').disabled=step<0;$('step-next').disabled=done||step===current.steps.length-1;
 $('step-next').textContent=step<0?'First step':'Next step';
 $('explore-steps').hidden=!done;
 diagram(current,state?.ids||[]);
}
function rulePrompt(p){
 const specific={
  'infer-rule':'Which angle property explains the result directly?',
  vertical:'Which rule directly gives x from the given angle?',
  chain:'Which rule converts the exterior angle at B to its adjacent interior angle?',
  'parallel-chain':'Which rule connects the given angle at C to the full bisected angle at D?',
  exterior:'Which rule connects the exterior angle at B with x and the angle at C?',
  'exterior-algebra':'Which rule links the exterior angle at B to the two marked interior angles?',
  iso:'Which rule directly gives x from the given base angle?'
 };
 return specific[p.type]||'Which rule connects the marked angles?';
}
function populate(){
 $('prompt').textContent=current.title+' · '+current.prompt;
 $('hint-text').textContent=current.hint;
 $('rule-question').textContent=rulePrompt(current);
 $('feedback').textContent='';delete $('feedback').dataset.correct;
 $('hint').open=false;$('solution').open=false;$('solution').hidden=!quiz;
 for(const id of ['explore-steps','solution-steps'])$(id).replaceChildren(...current.steps.map(s=>Object.assign(document.createElement('li'),{textContent:s.text})));
 $('answers').hidden=!current.vals.length;
 $('answers').replaceChildren(...current.vals.map(v=>{
  const label=Object.assign(document.createElement('label'),{className:'control',textContent:v.degree?v.label+' (°)':v.label+' (number)'});
  const input=Object.assign(document.createElement('input'),{type:'number',inputMode:'decimal',step:'any',required:true,className:'answer'});
  label.append(input);return label;
 }));
 $('rule').replaceChildren(new Option('Choose a rule',''),...shuffle(ruleNames).map(([key,[name]])=> new Option(name,key)));
 if(quiz)diagram(current);else showStep();
}
function next(){current=generate();step=-1;populate();}
$('next').onclick=next;$('family').onchange=next;
$('step-next').onclick=()=>{step++;showStep();};
$('step-back').onclick=()=>{step--;showStep();};
$('step-all').onclick=()=>{step=step>=current.steps.length?-1:current.steps.length;showStep();};
$('quizMode').onclick=()=>{
 quiz=!quiz;
 $('quizMode').setAttribute('aria-expanded',String(quiz));
 $('quizMode').textContent=quiz?'Hide quiz':'Quiz mode';
 $('quiz').hidden=!quiz;$('explore').hidden=quiz;
 if(quiz){explore={current,step,family:$('family').value};next();}
 else if(explore){({current,step}=explore);$('family').value=explore.family;explore=null;populate();}
};
$('check').onsubmit=e=>{
 e.preventDefault();
 const fields=[...$('answers').querySelectorAll('input')],actual=fields.map(f=>f.valueAsNumber);
 const i=actual.findIndex(x=>!Number.isFinite(x));
 if(i>=0){$('feedback').textContent='Enter a number for '+current.vals[i].label+'.';fields[i].focus();return;}
 const first=$('rule').value;if(!first){$('feedback').textContent='Choose the rule you used to start.';$('rule').focus();return;}
 const wrong=current.vals.filter((v,i)=>Math.abs(v.value-actual[i])>0.005),rightRule=first===current.key;
 const correct=!wrong.length&&rightRule;
 $('feedback').dataset.correct=String(correct);
 $('feedback').textContent=correct?(fields.length?'Correct. Your values and starting rule match.':'Correct. That property explains the marked angle.'):(wrong.length?'Recheck '+wrong.map(v=>v.label).join(', ')+'. ':fields.length?'The values are correct. ':'')+(!rightRule?'Check which rule directly connects the givens to the requested angle.':'Your rule is correct.');
 const graphic=diagram(current);
 globalThis.FPLTrackCheck?.(current.type,[signature(current),...current.vals.map(v=>v.value)],correct,{
  prompt:current.title+'. '+current.prompt+' '+rulePrompt(current),
  formula:rules[current.key][0],
  answer:[...current.vals.map((v,i)=>v.label+' = '+actual[i]+(v.degree?'°':'')),'Starting rule: '+rules[first][0]],
  correctAnswer:[...current.vals.map(v=>v.label+' = '+v.value+(v.degree?'°':'')),'Starting rule: '+rules[current.key][0]],
  solution:current.steps.map(s=>s.text),diagram:graphic
 });
};
const viewer=$('viewer'),pic=$('picture'),slot=$('view-slot'),placeholder=document.createComment('Angle diagram location');
pic.before(placeholder);
$('enlarge').onclick=()=>{slot.append(pic);viewer.showModal();$('close-view').focus();};
$('close-view').onclick=()=>viewer.close();
viewer.addEventListener('close',()=>{placeholder.after(pic);$('enlarge').focus();});
next();
})();
