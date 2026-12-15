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
 const applications=['halfway','route','equidistant','sprinkler'];
 const contextKeys=['mixed','application'];
 const procedureKeys=types.filter(x=>x!=='applications'&&x!=='circle-read');
 const memoryKey='fplab-coordinate-generator-v2';
 const history={recent:Object.create(null),draws:Object.create(null)};
 // Keep only short, anonymous exercise fingerprints; no student or response data.
 try{
  const savedHistory=JSON.parse(localStorage.getItem(memoryKey));
  for(const key of procedureKeys){
   const rows=savedHistory?.recent?.[key];
   if(Array.isArray(rows))history.recent[key]=rows.filter(row=>Array.isArray(row)&&row.length===2&&row.every(v=>typeof v==='string'&&v.length<100)).slice(0,24);
  }
  for(const key of contextKeys){
   const values=key==='mixed'?types:applications,d=savedHistory?.draws?.[key];
   if(d&&values.includes(d.last)&&Array.isArray(d.left)){
    history.draws[key]={last:d.last,left:[...new Set(d.left.filter(v=>values.includes(v)&&v!==d.last))]};
   }
  }
 }catch{} // The lab also works when storage is unavailable.
 function remember(){try{localStorage.setItem(memoryKey,JSON.stringify(history));}catch{}}
 function drawChoice(key,values){
  const bag=history.draws[key]??(history.draws[key]={last:'',left:[]});
  if(!bag.left.length)bag.left=values.slice();
  const choices=bag.left.filter(v=>v!==bag.last);
  const selected=pick(choices.length?choices:bag.left);
  bag.left.splice(bag.left.indexOf(selected),1);bag.last=selected;
  return selected;
 }
 let quiz=false, data, problem, exampleId=0, saved;
 const numeric=(label,n,tolerance=1e-9)=>({label,n,tolerance,places:tolerance===.00500000001?2:null});
 const rounded=x=>globalThis.FPLAnswerRounding.format(x,2);
 function compute(d){
  const {kind,A,B,C,O,r}=d;
  const [dx,dy]=diff(A,B), M=midpoint(A,B), D=dist(A,B);
  const midFields=[numeric('Midpoint x-coordinate',M[0]),numeric('Midpoint y-coordinate',M[1])];
  const midSteps=['Average the x-coordinates: ('+signed(A[0])+' + '+signed(B[0])+') ÷ 2 = '+signed(M[0])+'.','Average the y-coordinates: ('+signed(A[1])+' + '+signed(B[1])+') ÷ 2 = '+signed(M[1])+'.','The midpoint is M'+coord(M)+'.'];
  const lenSteps=['The horizontal change is Δx = '+signed(dx)+' and the vertical change is Δy = '+signed(dy)+'.','Use the Pythagorean theorem: AB = √('+sq(dx)+' + '+sq(dy)+') = √'+(sq(dx)+sq(dy))+'.','The positive length is '+(Number.isInteger(D)?'':'about ')+(quiz?rounded(D):fmt(D))+' '+(kind==='applications'?'metres':'units')+'.'];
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
   const [u,v,w]=d.names,base=u+v,median=w+'M',med=dist(C,M);
   const vertices=Object.entries({[u]:A,[v]:B,[w]:C}).sort(([a],[b])=>a.localeCompare(b)).map(([name,pt])=>name+coord(pt));
   const steps=midSteps.slice(0,2).concat(['Draw the median from vertex '+w+' to M'+coord(M)+', the midpoint of opposite side '+base+'.','From '+w+' to M, Δx = '+signed(M[0]-C[0])+' and Δy = '+signed(M[1]-C[1])+'. The length '+median+' is '+(Number.isInteger(med)?'':'about ')+(quiz?rounded(med):fmt(med))+' units.']);
   return {ask:'Triangle ABC has vertices '+vertices[0]+', '+vertices[1]+' and '+vertices[2]+'. Find the midpoint M of side '+base+' and the length of the median from '+w+' to M. '+lenPrompt,fields:[...midFields,numeric('Median length '+median+' (units)',med,.00500000001)],solution:steps,answer:'M'+coord(M)+'; '+median+' = '+(quiz?rounded(med):fmt(med))+' units',mid:M,median:true,formula:'Find the midpoint of '+base+', then use '+median+' = √((Δx)² + (Δy)²).'};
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

 const procedures={halfway:'midpoint',route:'length',equidistant:'bisector',sprinkler:'circle'};
 const direction=n=>roll(0,1)?n:-n;
 const coordinate=()=>roll(-12,12);
 function make(kind,variant=''){
  const procedure=procedures[variant]??kind;
  if(procedure==='circle'||procedure==='circle-read'){
   const regime=roll(0,9),nonZero=()=>direction(roll(1,12)),r=roll(1,9);
   const O=regime===0?[0,0]:regime<4?(roll(0,1)?[0,nonZero()]:[nonZero(),0]):[nonZero(),nonZero()];
   return {kind,variant,O,r,A:[0,0],B:[1,0],C:[0,1]};
  }
  const orientation=roll(0,9);
  let vector;
  if(procedure==='length'&&orientation<3){
   // Generate exact-distance examples from Euclid's formula, alongside non-integer distances.
   const m=roll(2,4),n=roll(1,m-1),u=m*m-n*n,v=2*m*n;
   const scale=roll(1,Math.floor(24/Math.max(u,v)));
   const legs=[direction(u*scale),direction(v*scale)];
   vector=roll(0,1)?legs:legs.reverse();
  }else if(orientation===3||(procedure==='bisector'&&orientation===0)){
   vector=[0,direction(roll(4,20))];
  }else if(orientation===4||(procedure==='bisector'&&orientation===1)){
   vector=[direction(roll(4,20)),0];
  }else{
   vector=[direction(roll(2,21)),direction(roll(2,21))];
   if(Math.hypot(...vector)<4)vector[roll(0,1)]=direction(roll(4,9));
  }
  if(procedure==='bisector'&&orientation===2){vector[0]=direction(roll(4,18));vector[1]=direction(1);}
  const A=vector.map(v=>roll(Math.max(-12,-12-v),Math.min(12,12-v)));
  const B=A.map((v,i)=>v+vector[i]);
  let C=[0,0],names;
  if(procedure==='median'){
   const altitude=P=>Math.abs(cross(A,B,P))/Math.hypot(...vector);
   const allowed=P=>altitude(P)>=3&&dist(A,P)>=4&&dist(B,P)>=4;
   for(let i=0;i<64;i++){C=[coordinate(),coordinate()];if(allowed(C))break;}
   // Non-degenerate fallback if the random attempts are exhausted.
   if(!allowed(C))C=[[-12,-12],[12,-12],[12,12],[-12,12]].sort((p,q)=>altitude(q)-altitude(p))[0];
   names=pick([['A','B','C'],['B','C','A'],['C','A','B']]);
  }
  return {kind,A,B,C,O:[0,0],r:1,variant,...(names?{names}:{})};
 }
 function fingerprints(d,p,procedure){
  if(p.circle){
   return [JSON.stringify([d.O,d.r]),'radius '+d.r+' region '+d.O.map(Math.sign).join(',')];
  }
  const ends=[d.A.join(','),d.B.join(',')].sort();
  const [dx,dy]=diff(d.A,d.B);
  const delta=[Math.abs(dx),Math.abs(dy)].sort((a,b)=>a-b).join(',');
  if(p.median){
   const squareDist=(U,V)=>diff(U,V).reduce((a,b)=>a+b*b,0);
   return [ends.join('|')+'|'+d.C.join(','),[squareDist(d.A,d.B),...[squareDist(d.A,d.C),squareDist(d.B,d.C)].sort((a,b)=>a-b)].join(',')];
  }
  return [ends.join('|'),procedure==='length'?String(sq(dx)+sq(dy)):procedure==='bisector'?p.answer:delta];
 }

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
  const ticks=[];
  for(let v=-Math.floor(E/tick)*tick;v<=E;v+=tick){
   if(!v||Math.abs(v)===E)continue;
   const [x,y]=plot([v,v]);ticks.push([x,237,signed(v)],[213,y,signed(v)]);
  }
  ticks.push([213,237,'0']);
  // Reserve the actual tick-label rectangles, not the entire horizontal and vertical bands.
  const inset=(x,y,w,h)=>({l:x-w,r:x+w,t:y-h,b:y+h});
  const intersect=(a,b)=>a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;
  const bounds=(n,pad=3)=>{const b=n.getBBox();return {l:b.x-pad,r:b.x+b.width+pad,t:b.y-pad,b:b.y+b.height+pad};};
  const axes=ticks.map(([x,y,s])=>bounds(note(x,y,s,'tick-label'),2));
  for(let v=-E;v<=E;v++){
   if(!v)continue;
   line([v,-E],[v,E],'#263a53',v%tick?0.6:1).classList.add('grid');
   line([-E,v],[E,v],'#263a53',v%tick?0.6:1).classList.add('grid');
  }
  line([-E,0],[E,0],'#8aabca',1.7).setAttribute('data-graph-arrow','both');
  line([0,-E],[0,E],'#8aabca',1.7).setAttribute('data-graph-arrow','both');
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
    const tag=note(0,0,label), measured=bounds(tag);
    const move=(X,Y)=>({l:X+measured.l,r:X+measured.r,t:Y+measured.t,b:Y+measured.b});
    const shifts=[[14,-15],[14,15],[-14,-15],[-14,15],[0,-23],[0,23],[23,0],[-23,0],[25,-24],[-25,-24],[25,24],[-25,24]];
    // Avoid neighbouring point markers, previous labels and the numbered axis bands.
    const rate=([dx,dy])=>{
     const X=x+dx,Y=y+dy;
     if(X<low-10||X>high+10||Y<low-10||Y>high+10)return 1000;
     const labelBox=move(X,Y);
     return boxes.reduce((a,b)=>a+(intersect(labelBox,b)?100:0),0)
      +markers.reduce((a,[u,v])=>a+(intersect(labelBox,inset(u,v,6,6))?60:0),0)
      +axes.reduce((a,b)=>a+(intersect(labelBox,b)?50:0),0)+Math.hypot(dx,dy)*.08;
    };
    for(const r of [31,38,45])for(let a=0;a<8;a++)shifts.push([r*Math.cos(a*Math.PI/4),r*Math.sin(a*Math.PI/4)]);
    shifts.sort((a,b)=>rate(a)-rate(b));
    const [dx,dy]=shifts[0];boxes.push(move(x+dx,y+dy));tag.setAttribute('x',x+dx);tag.setAttribute('y',y+dy);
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
    const labelY=[y-17,y+17,y-28,y+28].find(yy=>yy>28&&yy<419&&!axes.some(b=>intersect(inset(cx,yy,22,10),b)))??y-24;
    boxes.push(inset(cx,labelY,22,10));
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
    if(ts.length>=2)line(M.map((v,i)=>v+ts[0]*n[i]),M.map((v,i)=>v+ts.at(-1)*n[i]),'#98edd0',2.7,'7 5').setAttribute('data-graph-arrow','both');
    const len=Math.hypot(dx,dy),u=[dx/len,dy/len],v=[n[0]/len,n[1]/len],r=.55;
    element(g,'polyline',{points:[[r,0],[r,r],[0,r]].map(([a,b])=>plot(M.map((x,i)=>x+a*u[i]+b*v[i])).join(',')).join(' '),fill:'none',stroke:'#98edd0','stroke-width':1.9});
   }
   const [a,b,c]=p.median?d.names:['A','B','C'];
   const points=[point(A,a,'#99caff'),point(B,b,'#99caff')];
   if(p.median)points.push(point(C,c,'#99caff'));
   if(p.mid&&reveal)points.push(point(p.mid,'M','#98edd0'));
   labels(points);
   caption=p.median?(reveal?'The mint median connects '+c+' to M, the midpoint of '+a+b+'.':'Find M on '+a+b+' first. The median starts at '+c+'.'):
    p.bisect?(reveal?'The dashed mint line is the perpendicular bisector. The square marks 90°.':'Start by finding the middle of AB.'):
    p.leg?(reveal?'Dashed guides show the horizontal and vertical changes.':'Use the coordinates to calculate the horizontal and vertical changes.'):
    reveal?'M marks the halfway point of AB.':'A and B are the endpoints of the segment.';
  }
  if(descriptions){$('caption').textContent=caption;$('svg-desc').textContent=p.ask+' '+caption;}
 }
 function adjust(){
  const host=$('adjust');host.replaceChildren();host.hidden=quiz;
  if(quiz)return;
  const controls=problem.circle?['O','r']:problem.median?['A','B','C']:['A','B'];
  for(const name of controls){
   const display=problem.median?data.names['ABC'.indexOf(name)]:name;
   const box=document.createElement('fieldset'),legend=document.createElement('legend');legend.textContent=name==='r'?'Radius':name==='O'?'Centre O':'Point '+display;box.append(legend);
   for(const i of name==='r'?[0]:[0,1]){
    const label=document.createElement('label');label.textContent=name==='r'?'r':i?'y':'x';
    const f=document.createElement('input');f.type='number';f.min=name==='r'?'1':'-12';f.max=name==='r'?'9':'12';f.step='1';
    f.value=name==='r'?data.r:data[name][i];f.setAttribute('aria-label',name==='r'?'Radius':display+' '+(i?'y':'x')+'-coordinate');label.append(f);box.append(label);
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
  $('prompt').textContent=problem.ask;
  $('answer-shape').textContent=problem.bisect?'Give an equation of a line.':problem.circle?(data.kind==='circle-read'?'Give a centre point and a radius.':'Give the values in an equation of a circle.'):problem.median?'Give a point (x, y) and a distance.':problem.mid?'Give a point (x, y).':'Give one distance.';$('practice').hidden=!quiz;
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
  const choice=$('kind').value;
  const k=choice==='mixed'?drawChoice('mixed',types):choice;
  const variant=k==='applications'?drawChoice('application',applications):'';
  const procedure=procedures[variant]??k,historyKind=procedure==='circle-read'?'circle':procedure,previous=history.recent[historyKind]??[];
  let choiceData;
  for(let i=0;i<80;i++){
   const candidate=make(k,variant),p=compute(candidate),f=fingerprints(candidate,p,procedure);
   if(previous.some(row=>row[0]===f[0]))continue;
   choiceData??={candidate,p,f};
   if(!previous.slice(0,8).some(row=>row[1]===f[1])){choiceData={candidate,p,f};break;}
  }
  // The exact problem space exceeds the small fingerprint window for every procedure.
  if(!choiceData){
   const candidate=make(k,variant),p=compute(candidate);
   choiceData={candidate,p,f:fingerprints(candidate,p,procedure)};
  }
  data=choiceData.candidate;problem=choiceData.p;
  history.recent[historyKind]=[choiceData.f,...previous].slice(0,24);
  remember();exampleId++;paint();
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
  const results=vals.map((n,i)=>problem.fields[i].places===null?Math.abs(n-problem.fields[i].n)<=problem.fields[i].tolerance:globalThis.FPLAnswerRounding.matches(n,problem.fields[i].n,problem.fields[i].places)),correct=results.every(Boolean);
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
 next();
})();
