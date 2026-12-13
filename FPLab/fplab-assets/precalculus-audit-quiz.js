(() => {
'use strict';
// These quiz overlays are separate from the student's Explore workspace.
const lab = location.pathname.split('/').pop().replace(/\.html$/, '');
const bank = globalThis.FPLQuizBank?.[lab];

const r = (lo,hi) => lo+Math.floor(Math.random()*(hi-lo+1)), pick=a=>a[r(0,a.length-1)];
const svgNS='http://www.w3.org/2000/svg';
if(document.currentScript?.hasAttribute('data-assignment-chart')){
 globalThis.FPLAssignmentChart=show;
 return;
}
if (!bank) return;
const deg='°';
const degree=angle=>angle+deg;
const fmt=n=>String(Number(n.toFixed(3)));
const path=(points,role='outline',closed=false)=>({points,role,closed});
const label=(x,y,text)=>({x,y,text:String(text)});
const diagram=(paths,labels)=>({kind:'chart',paths,labels});
const number=(prompt,answer,explanation,formula)=>({prompt,answer,explanation,formula,tolerance:0});
const choice=(prompt,answer,distractors,explanation,formula)=>{
 const choices=distractors.slice();choices.splice(r(0,choices.length),0,answer);
 return {prompt,answer:choices.indexOf(answer),choices,explanation,formula};
};
function formatDiagram(task,d,desc){
 return {...task,diagram:d,renderFigure:()=>show(d,desc)};
}
function show(d,desc){
 const wrap=document.createElement('figure');wrap.className='fpl-assigned-figure';
 const svg=document.createElementNS(svgNS,'svg');
 const elems=[...d.paths.flatMap(p=>p.points),...d.labels.map(l=>[l.x,l.y])];
 const loX=Math.min(...elems.map(p=>p[0]))-42,hiX=Math.max(...elems.map(p=>p[0]))+42;
 const loY=Math.min(...elems.map(p=>p[1]))-24,hiY=Math.max(...elems.map(p=>p[1]))+26;
 svg.setAttribute('viewBox',[loX,loY,hiX-loX,hiY-loY].join(' '));
 svg.setAttribute('role','img');svg.setAttribute('aria-label',desc);
 Object.assign(svg.style,{width:'100%',display:'block',background:'#0d1b2e',borderRadius:'.5rem'});
 for(const p of d.paths){
  const item=document.createElementNS(svgNS,p.closed?'polygon':'polyline');
  item.setAttribute('points',p.points.map(p=>p.join(',')).join(' '));
  item.setAttribute('fill','none');
  item.setAttribute('stroke',p.role==='accent'?'#8be9cf':'#c5d2e7');
  item.setAttribute('stroke-width',p.role==='accent'?'2.5':'1.5');
  if(p.role==='guide')item.setAttribute('stroke-dasharray','4 4');
  svg.append(item);
 }
 for(const l of d.labels){
  const item=document.createElementNS(svgNS,'text');
  item.setAttribute('x',l.x);item.setAttribute('y',l.y);item.setAttribute('text-anchor','middle');
  item.setAttribute('font-size','14');item.setAttribute('fill','#f5f8ff');
  item.setAttribute('paint-order','stroke');item.setAttribute('stroke','#0d1b2e');item.setAttribute('stroke-width','3');
  item.textContent=l.text;svg.append(item);
 }
 const cap=document.createElement('figcaption');cap.textContent=desc;cap.className='quiet';
 wrap.append(svg,cap);return wrap;
}

const choose=(n,k)=>Array.from({length:k},(_,i)=>(n-i)/(i+1)).reduce((x,y)=>x*y,1);
const c=(n,k)=>Math.round(choose(n,k));
function pascal(task,n,k,hide=false){
 const s=51, labels=[label(-n*s/2-26,-15,'Row '+(n-1)),label(-n*s/2-26,32,'Row '+n)];
 for(let j=0;j<n;j++)labels.push(label((j-(n-1)/2)*s,-15,c(n-1,j)));
 for(let j=0;j<=n;j++)labels.push(label((j-n/2)*s,32,hide&&j===k?'?':c(n,j)));
 const x=(k-n/2)*s,paths=[path([[x-21,13],[x+21,13],[x+21,42],[x-21,42]],'accent',true)];
 if(hide)for(const dx of [-s/2,s/2])paths.push(path([[x+dx,-7],[x,11]],'guide'));
 return formatDiagram(task,diagram(paths,labels),'Pascal’s triangle: the two relevant rows. The target position is outlined.');
}
if(lab==='pascal-binomial'){
 const first=bank[0];
 bank[0]=()=>{const task=first(),{row,column}=task.reportGeometry;return pascal(task,row,column,true);};
 bank.push(()=>{
  const n=r(4,8),k=pick(Array.from({length:n-1},(_,j)=>j+1).filter(j=>2*j!==n)),b=pick([-1,-2,-3]),a=pick([1,2]),j=n-k,x=c(n,k)*a**(n-k)*b**k;
  return pascal(number('Find the coefficient of '+(j===1?'x':'x^'+j)+' in ('+(a===1?'':a)+'x − '+(-b)+')^'+n+'.',x,'Use position '+k+' in row '+n+'. Multiply '+c(n,k)+' × '+a+'^'+j+' × ('+b+')^'+k+' = '+x+'. The sign comes from the negative constant raised to power '+k+'.','Coefficient of x^(n−k) = C(n,k) a^(n−k)b^k.'),n,k);
 },()=>{
  const n=r(3,8),k=r(1,n-1),x=c(n,k);
  return pascal(number('Find the missing number at position '+k+' in Pascal row '+n+'. Count positions from zero.',x,'Add the two parents in row '+(n-1)+': '+c(n-1,k-1)+' + '+c(n-1,k)+' = '+x+'.','Each entry is the sum of the two entries above it.'),n,k,true);
 },()=>{
  const a=r(1,3), b=pick([-3,-2,-1,1,2,3]), ans=[a**3,3*a*a*b,3*a*b*b,b**3];
  const term=(v,p)=>((Math.abs(v)===1&&p>0)?'':Math.abs(v))+(p===3?'x³':p===2?'x²':p===1?'x':'');
  const expansion=nums=>nums.map((v,i)=>(i?(v<0?' − ':' + '):(v<0?'−':''))+term(v,3-i)).join('');
  const expected=expansion(ans), wrong=[expansion([ans[0],-ans[1],ans[2],ans[3]]),expansion([ans[0],ans[1]/3,ans[2]/3,ans[3]]),expansion([ans[0],ans[1],-ans[2],ans[3]])];
  const task=choice('Which expression equals ('+(a===1?'':a)+'x '+(b<0?'− ':'+ ')+Math.abs(b)+')³?',expected,wrong,'Multiply the row 3 coefficients 1, 3, 3, 1 by powers of '+a+'x and '+b+'. The exponent of x goes down as the exponent of the constant goes up.','(u + v)³ = u³ + 3u²v + 3uv² + v³.');
  const print=diagram([path([[-98,6],[98,6],[98,46],[-98,46]],'accent',true)],[label(0,-8,'Pascal row 3'),...Array.from({length:4},(_,k)=>label((k-1.5)*48,32,c(3,k)))]);
  return formatDiagram(task,print,'Use the outlined Pascal row to read the four multipliers.');
 });
}

const reduced=a=>((a%360)+360)%360;
function circle(task,a,showDegrees=true){
 const t=reduced(a)*Math.PI/180,p=[95*Math.cos(t),-95*Math.sin(t)];
 const outline=Array.from({length:72},(_,i)=>[95*Math.cos(i*Math.PI/36),95*Math.sin(i*Math.PI/36)]);
 const dot=Array.from({length:12},(_,i)=>[p[0]+3*Math.cos(i*Math.PI/6),p[1]+3*Math.sin(i*Math.PI/6)]);
 const paths=[path([[-110,0],[110,0]]),path([[0,-110],[0,110]]),path(outline,'outline',true),path([[0,0],p],'accent'),path(dot,'accent',true)];
 return formatDiagram(task,diagram(paths,[label(126,5,'x'),label(0,-118,'y'),...(showDegrees?[label(0,133,'θ = '+degree(a))]:[])]),'The horizontal x-axis and vertical y-axis meet at the centre. The solid radius shows the terminal ray.');
}
function coordinate(a){
 const quadrant=Math.floor(a/90), t=a%90, abs=[[0,'1','0'],[30,'√3/2','1/2'],[45,'√2/2','√2/2'],[60,'1/2','√3/2']].find(x=>x[0]===t).slice(1);
 const neg=x=>x==='0'?x:'−'+x,[x,y]=abs;
 return [[x,y],[neg(y),x],[neg(x),neg(y)],[y,neg(x)]][quadrant];
}
if(lab==='trigonometry-unit-circle'){
 for(let i=0;i<bank.length;i++){
  const original=bank[i];bank[i]=()=>{const task=original();return circle(task,task.reportGeometry.degrees,i>0&&i!==1);};
 }
 bank.push(()=>{
  const a=pick([30,45,60,120,135,150,210,225,240,300,315,330]), turns=pick([-3,-2,-1,1,2,3]), t=a+360*turns,[x,y]=coordinate(a),result='('+x+', '+y+')';
  const flip=k=>k.startsWith('−')?k.slice(1):'−'+k;
  return circle(choice('Which exact point is on the unit circle at '+degree(t)+'?',result,['('+flip(x)+', '+y+')','('+x+', '+flip(y)+')','('+flip(x)+', '+flip(y)+')'],'Remove '+Math.abs(turns)+' complete turn'+(Math.abs(turns)===1?'':'s')+' to get '+degree(a)+'. The horizontal coordinate is cosine and the vertical coordinate is sine. The marked quadrant gives their signs.','P(θ) = (cos θ, sin θ).'),t);
 },()=>{
  const a=r(1,23)*15,turns=r(1,4),t=a+360*turns;
  return circle(number('Find the angle at least 0° and less than 360° that ends on the same ray as '+degree(t)+'. Give your answer in degrees.',a,'Subtract '+turns+' full turns ('+degree(turns*360)+') to reach '+degree(a)+'.','Coterminal angles differ by a multiple of 360°.'),t);
 });
}
function ratePlot(task,fn,a,b,m,n,quantity,unit){
 const x0=quantity==='function'?a-2:Math.max(0,a-2),x1=b+2, endpoints=Array.from({length:41},(_,i)=>x0+(x1-x0)*i/40), values=endpoints.map(fn);
 const y0=Math.min(...values,fn(a-1),fn(a)+m*(b+1-a),fn(a)-m),y1=Math.max(...values,fn(a-1),fn(a)+m*(b+1-a),fn(a)-m), span=Math.max(.001,y1-y0);
 const X=x=>(x-x0)/(x1-x0)*320,Y=y=>160-(y-y0)/span*145;
 const tangent=x=>fn(a)+m*(x-a),secant=x=>fn(a)+n*(x-a);
 return formatDiagram(task,diagram([
  path([[0,160],[325,160]]),path([[0,5],[0,160]]),
  path(endpoints.map(x=>[X(x),Y(fn(x))])),
  path([[X(a-1),Y(tangent(a-1))],[X(b+1),Y(tangent(b+1))]],'accent'),
  path([[X(a),Y(secant(a))],[X(b),Y(secant(b))]],'guide'),
  path([[X(a),Y(fn(a))],[X(a),160]],'guide'),
  path([[X(b),Y(fn(b))],[X(b),160]],'guide')
 ],[label(X(a),180,'A: '+a),label(X(b),180,'B: '+b),label(-22,15,fmt(y1)),label(-22,162,fmt(y0)),label(145,201,quantity==='function'?'Input x':quantity==='position'?'Time (s)':'Horizontal distance (m)'),label(155,-8,quantity==='function'?'Output f(x)':quantity==='position'?'Position ('+unit+')':'Elevation ('+unit+')')]),'Curve with the solid tangent through A and dashed secant from A to B.');
}
if(lab==='iroc-first-principles'){
 for(let i=0;i<bank.length;i++){
  const original=bank[i];
  bank[i]=()=>{
   const task=original(),{coefficients, xs}=task.reportGeometry,[c0,c1,c2]=coefficients,a=xs[0],b=xs[1]??a+2;
   return ratePlot(task,x=>c0+c1*x+c2*x*x,a,b,c1+2*c2*a,c1+c2*(a+b),'function','units');
  };
 }
 for(const quantity of ['position','elevation']){
  bank.push(()=>{
   const a=r(2,6),h=r(1,4),b=a+h,isTrail=quantity==='elevation',
         k=pick([-2,-1,1,2])/(isTrail?50:1),m=pick([-6,-4,-2,2,4,6])/(isTrail?20:1),
         n=Number(fmt(m+k*h)),base=isTrail?r(110,180):r(20,50);
   const s=quantity==='position'?'t':'x',rateUnit=quantity==='position'?'m/s':'m per horizontal metre';
   const eq=s+' − '+a, desc=quantity==='position'?'An object’s position from a reference point in metres, after t seconds, is ':'A trail’s elevation in metres, at horizontal distance x metres, is ';
   const expr=base+(m<0?' − ':' + ')+(Math.abs(m)===1?'':Math.abs(m))+'('+eq+')'+(k<0?' − ':' + ')+(Math.abs(k)===1?'':Math.abs(k))+'('+eq+')²';
   const relation=v=>v<0?(quantity==='position'?'moving in the negative direction':'downhill'):v===0?'level at that scale':(quantity==='position'?'moving in the positive direction':'uphill');
   const instant=r(0,1)===1, ans=instant?m:n;
   const target=instant?'the instantaneous rate at A':'the average rate from A to B';
   const prompt=desc+expr+'. On the graph A is at '+s+' = '+a+' and B is at '+s+' = '+b+'. Find '+target+' and identify its direction.';
   const output=v=>v+' '+rateUnit+'; '+(quantity==='position'&&v===0?(instant?'stationary at A':'zero net displacement'):relation(v));
   const explanation='The secant slope from A to B is '+n+' '+rateUnit+' because the change is '+fmt(m*h+k*h*h)+' over '+h+'. The slope at A is '+m+' '+rateUnit+' because the difference quotient is '+m+' + ('+k+')h, which approaches '+m+' as h approaches 0. '+(instant?'The tangent':'The secant')+' gives the requested rate.';
   return ratePlot(choice(prompt,output(ans),[output(instant?n:m),output(-ans=== (instant?n:m)||ans===0?ans+(isTrail?.11:11):-ans)],explanation,'Average rate = change in output / change in input; instantaneous rate = limit of the difference quotient.'),x=>base+m*(x-a)+k*(x-a)**2,a,b,m,n,quantity,'m');
  });
 }
}
})();
