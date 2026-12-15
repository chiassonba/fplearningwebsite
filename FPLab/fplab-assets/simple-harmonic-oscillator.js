(() => {
'use strict';
const el = name => document.getElementById('sh-' + name);
const set = (key, value) => {el(key).textContent=value;};
const num = (v,n=6) => Math.abs(v)<1e-13 ? '0' : String(Number(v.toPrecision(n))).replace(/^-/, '−');
const show = (v,u) => {
 if(v===0 || !el('sci').checked) return num(v)+' '+u;
 const [c,e] = v.toExponential(3).split('e');
 const power=String(Number(e)).split('').map(x=>x==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(x)]).join('');
 return num(Number(c))+' × 10'+power+' '+u;
};
const rand = (min,max) => min+Math.floor(Math.random()*(max-min+1));
const pick = xs => xs[rand(0,xs.length-1)];
const state = (m,k,A,degrees,cycles) => {
 const w=Math.sqrt(k/m),T=2*Math.PI/w,p=degrees*Math.PI/180+(cycles%1)*2*Math.PI;
 const clamp=n=>Math.abs(n)<1e-13?0:n;
 const x=clamp(A*Math.cos(p)),v=clamp(-A*w*Math.sin(p));
 return {x,v,a:-w*w*x,F:-k*x,w,T,f:1/T,A,U:.5*k*x*x,K:.5*m*v*v,E:.5*k*A*A};
};
const props={x:['Position','m','#8cead1'],v:['Velocity','m/s','#ffd27c'],a:['Acceleration','m/s²','#d8b4ff']};
let elapsed=0,quantity='x',frame=0,stamp=null,problem,lastProblem;
const seconds=new Intl.NumberFormat('en-CA',{maximumFractionDigits:3});
const controls=['mass','spring','amplitude','phase'];
const read=()=>controls.map(key=>Number(el(key).value));
const xy=(x,y,value,align='middle',fontsize=13)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="#dbeaff" font-family="system-ui,sans-serif" font-size="'+fontsize+'">'+value+'</text>';
function render() {
 if(el('simulation').hidden)return;
 const [m,k,A,phase]=read(), period=2*Math.PI*Math.sqrt(m/k), cycles=elapsed/period;
 const s=state(m,k,A,phase,cycles);
 const time=el('time');
 time.max=String(Math.max(2,Math.floor(cycles)+1)*period);
 time.value=String(elapsed);
 ['kg','N/m','m','°'].forEach((u,i)=>set(controls[i]+'-out',num([m,k,A,phase][i])+' '+u));
 set('time-out',seconds.format(elapsed)+' s');
 const W=Math.max(245,Math.floor(el('spring-svg').getBoundingClientRect().width)-2||640), hx=W/2;
 el('spring-svg').setAttribute('viewBox','0 0 '+W+' 145');
 const amplitudePx=(W-155)/2*(A/.4), centre=hx+s.x/A*amplitudePx, leftX=centre-21;
 const start=28,end=leftX-5,zig=[[start,70],[start+4,70]];
 for(let i=1;i<18;i++)zig.push([start+(end-start)*i/18,70+(i%2?10:-10)]);
 zig.push([end,70],[leftX,70]);
 let markup='<path d="M25 38v69 M25 44l-10 8 M25 58l-10 8 M25 72l-10 8 M25 86l-10 8 M25 100l-10 8" stroke="#56738e" fill="none" stroke-width="2"/><path d="M24 99H'+(W-20)+'" stroke="#a3b7cd" stroke-width="2"/><path d="M'+hx+' 23V109" stroke="#718ca7" stroke-dasharray="5 5"/>';
 markup+='<polyline fill="none" stroke="#98bfdc" stroke-width="2.5" points="'+zig.map(r=>r.join(',')).join(' ')+'"/><rect x="'+leftX+'" y="49" width="42" height="42" fill="#a9ebce" stroke="#98bfdc" stroke-width="2" rx="5"/>'+xy(centre,75,'m')+xy(hx,127,'Equilibrium');
 if(Math.abs(s.F)>1e-10){
   const tip=centre-Math.sign(s.x)*(24+Math.min(43,Math.abs(s.x/A)*43));
   const tail=centre-Math.sign(s.x)*23;
   markup+='<path d="M'+tail+' 36H'+tip+'m'+(Math.sign(s.x)*7)+' -5l'+(-Math.sign(s.x)*7)+' 5l'+(Math.sign(s.x)*7)+' 5" fill="none" stroke="#ffb590" stroke-width="2"/>'+xy((tail+tip)/2,22,'F');
 }
 el('spring-draw').innerHTML=markup;
 const G=Math.max(275,Math.floor(el('graph').getBoundingClientRect().width)-2||640);
 const chart=quantity==='force'?hookePlot(k,s,G):plot({m,k,A,phase,cursor:cycles,start:Math.max(0,cycles-1.8)},quantity,G);
 el('graph').setAttribute('viewBox',chart.viewBox);
 set('graph-title',chart.title);set('graph-desc',chart.alt);set('graph-key',chart.key);
 el('graph-draw').innerHTML=chart.markup;
 if(el('plot-dialog').open){
  const enlarged=el('plot-stage').querySelector('svg');
  if(enlarged){
   enlarged.setAttribute('viewBox',chart.viewBox);
   enlarged.setAttribute('aria-label',chart.alt);
   enlarged.querySelector('g').innerHTML=chart.markup;
  }
 }
 const stats=[['Period',s.T,'s'],['Frequency',s.f,'Hz'],['Position',s.x,'m'],['Velocity',s.v,'m/s'],['Acceleration',s.a,'m/s²'],['Restoring force',s.F,'N'],['Kinetic energy',s.K,'J'],['Spring energy',s.U,'J'],['Total energy',s.E,'J']];
 if(el('explore-work').open){
  const angle=phase+360*cycles;
  const steps=['ω = √('+num(k)+' / '+num(m)+') = '+num(s.w)+' rad/s. At '+seconds.format(elapsed)+' s, the phase angle is '+num(angle,5)+'°.',
   'x = A cos(phase angle) = '+num(A)+' cos('+num(angle,5)+'°) = '+num(s.x)+' m.',
   'v = −Aω sin(phase angle) = '+num(s.v)+' m/s; a = −ω²x = '+num(s.a)+' m/s².',
   'K = ½mv² = '+num(s.K)+' J; U = ½kx² = '+num(s.U)+' J. Together they give '+num(s.E)+' J.'];
  el('explore-steps').replaceChildren(...steps.map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));
 }
 el('readings').innerHTML=stats.map(([label,val,u])=>'<div class="sh-control"><strong>'+label+'</strong><br>'+num(val,4)+' '+u+'</div>').join('');
}
function hookePlot(k,s,W){
 const H=248,L=59,R=W-24,top=33,base=194;
 const X=x=>L+(R-L)*(x+.4)/.8,Y=f=>base-(base-top)*(f+16)/32;
 const line=(x1,y1,x2,y2,colour,width=1,ends)=>'<line '+(ends?'data-graph-arrow="'+ends+'" ':'')+'x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+colour+'" stroke-width="'+width+'"/>';
 let markup=xy(L,22,'Spring force (N)','start',13);
 for(const f of [-16,-8,0,8,16]){
  markup+=line(L,Y(f),R,Y(f),f===0?'#a8c2dc':'#34516e',1,f===0?'both':null)+xy(L-8,Y(f)+4,num(f),'end',11);
 }
 for(const x of [-.4,-.2,0,.2,.4]){
  markup+=line(X(x),top,X(x),base,x===0?'#a8c2dc':'#34516e',1,x===0?'both':null)+xy(X(x),base+20,num(x),'middle',11);
 }
 markup+=line(X(-s.A),Y(k*s.A),X(s.A),Y(-k*s.A),'#8cead1',3)+xy((L+R)/2,base+42,'Displacement (m)');
 markup+='<circle cx="'+X(s.x)+'" cy="'+Y(s.F)+'" r="5" fill="#ffe096" stroke="#0c1829" stroke-width="1.4"/>';
 return {markup,viewBox:'0 0 '+W+' '+H,title:'Restoring force versus displacement',alt:'A descending straight line through the origin. Its slope is minus the spring constant.',key:'The dot marks the current position. Increase spring stiffness to make the line steeper; the axis scales stay fixed.'};
}
function plot(q,type,width=480){
 const {m,k,A,phase,cursor,start=0}=q,s=state(m,k,A,phase,0), W=width,L=61,R=W-21;
 const specs=type==='phase'?[
  ['Normalized position x/A','#8cead1',c=>c.x/A,''],['Normalized velocity v/(Aω)','#ffd27c',c=>c.v/(A*s.w),'7 4'],['Normalized acceleration a/(Aω²)','#d8b4ff',c=>c.a/(A*s.w*s.w),'2 4']
 ]:type==='energy'?[['Spring potential energy U','#8cead1',v=>v.U,''],['Kinetic energy K','#ffd27c',v=>v.K,'7 4'],['Total energy E','#d8b4ff',v=>v.E,'2 4']]:
 [[props[type][0]+' ('+props[type][1]+')',props[type][2],v=>v[type],'']];
 const panels=type==='phase'?3:1, H=panels===3?410:248, X=c=>L+(R-L)*(c-start)/2;
 const drawn=[],labels=[];
 let markup='', title=type==='phase'?'Position, velocity and acceleration on aligned axes':type==='energy'?'Spring, kinetic and total energy versus time':props[type][0]+' versus time';
 const key=type==='phase'?'Each curve uses its own peak magnitude as 1, with the same time axis. Compare timing, not magnitudes in different units.':type==='energy'?'Solid: spring potential energy. Dashed: kinetic energy. Dotted: total energy.':'';
 const alt=title+'. The vertical marker follows the same instant on every plot. Time window: '+seconds.format(start*s.T)+' to '+seconds.format((start+2)*s.T)+' seconds.'+(key?' '+key:'');
 function line(points,colour,width=1,dash='',role='outline',ends){
  markup+='<polyline '+(ends?'data-graph-arrow="'+ends+'" ':'')+'points="'+points.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+colour+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  drawn.push({points,role,closed:false});
 }
 function label(x,y,t,align='middle',size=13){markup+=xy(x,y,t,align,size);labels.push({x,y,text:String(t)});}
 for(let row=0;row<panels;row++){
  const top=37+row*114, bottom=panels===3?top+76:H-54;
  const max=type==='phase'?1:type==='energy'?s.E:{x:A,v:A*s.w,a:A*s.w*s.w}[type], min=type==='energy'?0:-max;
  const Y=v=>bottom-(v-min)/(max-min)*(bottom-top);
  label(L,top-10,panels===3?specs[row][0]:type==='energy'?'Energy (J)':specs[0][0],'start',W<440?12:13);
  for(const v of type==='energy'?[0,max/2,max]:[min,0,max]){
   line([[L,Y(v)],[R,Y(v)]],v===0?'#7792b2':'#344e69',1,'','grid');
   label(L-8,Y(v)+4,num(v,3),'end',11);
  }
  for(const offset of W<440?[0,1,2]:[0,.5,1,1.5,2]){
   const c=start+offset;
   line([[X(c),top],[X(c),bottom]],'#314c66',1,'','grid');
   if(row===panels-1)label(X(c),bottom+19,seconds.format(c*s.T),offset===0?'start':offset===2?'end':'middle',11);
  }
  line([[L,top],[L,bottom],[R,bottom]],'#a8c2dc',1,'','outline','both');
  if(row===panels-1)label((L+R)/2,bottom+39,'Time (s)');
  for(const [name,col,read,dash] of (panels===3?[specs[row]]:specs)){
   const dots=Array.from({length:161},(_,i)=>[X(start+i/80),Y(read(state(m,k,A,phase,start+i/80)))]);
   line(dots,col,2.6,dash,name.startsWith('Kinetic')||name.includes('velocity')?'secondary':'accent');
  }
  if(Number.isFinite(cursor))line([[X(cursor),top],[X(cursor),bottom]],'#f9f2cf',1.8,'5 4','guide');
 }
 return {markup,viewBox:'0 0 '+W+' '+H,title,key,alt,diagram:{kind:'chart',paths:drawn,labels}};
}
const ref='ω = √(k/m), T = 2π/ω, F = −kx, a = −ω²x. Energy: U = ½kx²; K = ½mv²; E = K + U.';
function energyQuestion(q,topic,style){
 const {m,k,A,phase}=q,kind=topic==='phase'?'phase':topic==='energy'?'energy':style==='theory'?pick(['phase','energy']):'energy', c=kind==='energy'&&style!=='theory'?pick([0,.125,.25,.375,.5,.625,.75,.875]):q.c, s=state(m,k,A,phase,c);
 const diagram={m,k,A,phase,cursor:c}, opts=(prompt,choices,val,why)=>({prompt,choices,val,u:'',steps:[why],category:style,type:kind,diagram});
 if(kind==='energy'&&style!=='theory'){
   const which=pick(['K','U','E']), name={K:'kinetic',U:'spring potential',E:'total mechanical'}[which];
   const x=s.x, position=Math.abs(x)<1e-12?'at equilibrium':Math.abs(Math.abs(x)-A)<1e-12?'at a turning point':'at the marked phase';
   return {prompt:'A spring cart of mass '+show(m,'kg')+' oscillates with spring constant '+show(k,'N/m')+' and amplitude '+show(A,'m')+'. At the marked instant it is '+position+' (displacement '+show(x,'m')+'). Find its '+name+' energy.',val:s[which],u:'J',type:kind,category:style,steps:['Total energy E = ½kA² = ½ × '+num(k)+' × '+num(A)+'² = '+show(s.E,'J')+'.','Spring potential energy U = ½kx² = ½ × '+num(k)+' × ('+num(x)+')² = '+show(s.U,'J')+'.','Kinetic energy K = E − U = '+show(s.K,'J')+'.','The requested '+name+' energy is '+show(s[which],'J')+'.'],diagram};
 }
 if(kind==='energy'){
   if(Math.abs(s.x)<1e-12)return opts('At the marked equilibrium crossing, how is the energy divided?',['All kinetic','All spring potential','Exactly half kinetic and half spring potential'],0,'At x = 0, spring potential energy is zero. Total energy is conserved, so it is entirely kinetic.');
   return opts('At the marked turning point, how is the energy divided?',['All kinetic','All spring potential','Exactly half kinetic and half spring potential'],1,'At a turning point, velocity is zero. The energy is entirely stored in the spring.');
 }
 const family=rand(0,2);
 if(family===0)return phaseAtEquilibrium();
 if(family===1){
   diagram.cursor=((270-phase+360)%360)/360;
   return opts('The marker is at a positive velocity peak. In how much more time will the position reach its next positive peak?',['One quarter of a period','One half of a period','Three quarters of a period'],0,'From the positive velocity peak at phase 270°, the mass moves right until the next positive position peak at phase 360°. The 90° gap is one quarter of a period, so velocity leads position by T/4.');
 }
 function phaseAtEquilibrium(){
   diagram.cursor=((90-phase+360)%360)/360;
   return opts('At the marked equilibrium crossing, what is the acceleration?',['Zero','At the positive maximum','At the negative maximum'],0,'At the crossing x = 0, so a = −ω²x = 0. The cart can still be moving fastest.');
 }
 diagram.cursor=((360-phase)%360)/360;
 return opts('The marker is at a positive position peak. Which statement about this instant is true?',['Velocity is zero and acceleration is at its negative peak.','Velocity and acceleration both have positive peaks.','Velocity is at its negative peak and acceleration is zero.'],0,'The cart momentarily stops as it turns. Its acceleration points to equilibrium, opposite its positive displacement.');
}
function stop(){cancelAnimationFrame(frame);frame=0;stamp=null;set('play','Play');}
// Each shuffled mixed block has five applications, three calculations and two concepts.
let mixBag=[];
const practiceMix=topic=>{
 if(topic!=="mixed")return topic;
 if(!mixBag.length){
  mixBag=["application","application","application","application","application","algebra","algebra","algebra","theory","theory"];
  for(let i=mixBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[mixBag[i],mixBag[j]]=[mixBag[j],mixBag[i]];}
 }
 return mixBag.pop();
};
function gen(topic,scientific,category=practiceMix(topic)){
 const scale=scientific?pick([.01,.1,10,100]):1;
 const m=rand(1,9)/2*scale,k=rand(2,40)*scale,A=rand(4,30)/100*(scientific?pick([.01,.1,1]):1);
 const phase=pick([0,90,180,270]),c=pick([0,1,2,3])/4;
 const s=state(m,k,A,phase,c), types={period:['T','f','w'],motion:['x','v','a'],force:['F']};
 const general=Object.values(types).flat();
 if(topic==='energy'||topic==='phase'||(['mixed','application','algebra','theory'].includes(topic)&&Math.random()<.3))return energyQuestion({m,k,A,phase,c},topic,category);
 if(category==='theory'){
  const [prompt,choices,val,reason]=pick([
   ['At equilibrium, what is always true about the ideal mass–spring oscillator?',['The restoring force is zero.','The speed is zero.','The displacement is greatest.'],0,'At equilibrium x = 0, so F = −kx = 0. A moving mass crosses equilibrium at its greatest speed.'],
   ['What happens to the period if you increase the mass but do not change the spring?',['It gets shorter.','It gets longer.','It stays the same.'],1,'T = 2π√(m/k), so a greater mass produces a longer period.'],
   ['What happens to period if the amplitude of an ideal spring oscillator doubles?',['It doubles.','It is cut in half.','It does not change.'],2,'For an ideal spring oscillator, period depends on m and k, not amplitude.'],
   ['Just after the mass is released from its rightmost position, what direction is its acceleration?',['Left, towards equilibrium.','Right, away from equilibrium.','There is no acceleration.'],0,'When x is positive, F = −kx and a = F/m are negative, towards equilibrium.'],
   ['Which location has the greatest speed during one cycle?',['At either endpoint.','At equilibrium.','The speed is constant.'],1,'Kinetic energy is greatest at equilibrium where spring potential energy is smallest.']
  ]);
  return {prompt,choices,val,u:'',steps:[reason],type:'concept',category};
 }
 const massText=show(m,'kg'),springText=show(k,'N/m'),amplitudeText=show(A,'m');
 if(category==='application'){
  const apparatus=pick(['a lab cart','a test sled','a component mounted on a low-friction guide']);
  const full=rand(3,12),offset=pick([-1,1])*rand(3,8)*A/10,observed=show(full*s.T,'s');
  const [type,prompt,val,u,steps]=pick([
   ['fixture','A technician measures vibration on a spring fixture carrying '+apparatus+'. The mass is '+massText+' and the spring constant is '+springText+'. How long should one complete oscillation take?',s.T,'s',['Use T = 2π√(m/k) = '+show(s.T,'s')+'.']],
   ['hooke','On a spring test fixture, '+apparatus+' is displaced '+show(Math.abs(offset),'m')+' '+(offset<0?'left':'right')+' of equilibrium. Spring constant: '+springText+'. Find the signed restoring force, taking right as positive.',-k*offset,'N',['Hooke’s law F = −kx gives '+show(-k*offset,'N')+'. The force is towards equilibrium.']],
   ['findMass','The mass label is missing from '+apparatus+'. Attached to a spring of constant '+springText+', it completes '+full+' cycles in '+observed+'. Find its mass.',m,'kg',['Divide elapsed time by '+full+' to find T = '+show(s.T,'s')+'.','Rearrange T = 2π√(m/k) to get m = k(T/2π)² = '+massText+'.']],
   ['findK','An experimenter measures '+full+' full cycles in '+observed+' for a '+massText+' oscillator. What is the spring constant?',k,'N/m',['Divide by the cycle count to find T = '+show(s.T,'s')+'.','Solve for k: k = 4π²m/T² = '+springText+'.']],
   ['maxSpeed','A sensor tracks '+apparatus+' oscillating at amplitude '+amplitudeText+'. Mass: '+massText+'; spring constant: '+springText+'. What maximum speed should the sensor report?',A*s.w,'m/s',['First get ω = √(k/m) = '+show(s.w,'rad/s')+'.','Maximum speed occurs at equilibrium: vₘₐₓ = Aω = '+show(A*s.w,'m/s')+'.']],
   ['maxAccel','A component of mass '+massText+' on a '+springText+' mount oscillates with amplitude '+amplitudeText+'. Find the greatest magnitude of acceleration.',A*s.w*s.w,'m/s²',['Acceleration magnitude is greatest at an endpoint where |x| = A.','Use aₘₐₓ = (k/m)A = '+show(A*s.w*s.w,'m/s²')+'.']],
   ['cycles','A timer tracks '+apparatus+' with mass '+massText+' on a '+springText+' spring. How many seconds elapse during '+full+' complete oscillations?',full*s.T,'s',['Find T = 2π√(m/k) = '+show(s.T,'s')+'.','Multiply by '+full+' to get '+observed+'.']]
  ]);
  return {prompt,val,u,steps,type,category};
 }
 const type=pick(types[topic]||general);
 const descriptions={T:['the period','s'],f:['the frequency','Hz'],w:['the angular frequency','rad/s'],x:['the displacement','m'],v:['the velocity','m/s'],a:['the acceleration','m/s²'],F:['the signed spring force','N']};
 const [ask,u]=descriptions[type];
 const base='A mass of '+show(m,'kg')+' oscillates on a frictionless surface with a spring constant of '+show(k,'N/m')+'. ';
 const motion='The amplitude is '+show(A,'m')+' and the starting phase is '+num(phase)+'°. ';
 const forcePos= A*(pick([-1,1]))*rand(3,10)/10;
 const atTime=' Find '+ask+' at '+pickTime(c)+'. Use right as the positive direction.';
 const prompt=type==='F'?base+'The mass is at a displacement of '+show(forcePos,'m')+'. Find '+ask+'. Use right as the positive direction.':types.motion.includes(type)?base+motion+atTime:base+'Find '+ask+'.';
 const val=type==='F'? -k*forcePos:s[type];
 const omega='Angular frequency ω = √(k/m) = '+show(s.w,'rad/s')+'.';
 const angle='At '+pickTime(c)+', the phase angle is '+(phase+c*360)+'° (starting phase + '+c*360+'°).';
 const answers={
    T:[omega,'Period T = 2π/ω = '+show(val,'s')+'.'],
    f:[omega,'Frequency f = ω/(2π) = '+show(val,'Hz')+'.'],
    w:[omega],
    x:[angle,'Displacement x = A cos(phase angle) = '+show(val,'m')+'.'],
    v:[omega,angle,'Velocity v = −Aω sin(phase angle) = '+show(val,'m/s')+'.'],
    a:[omega,angle,'Displacement x = A cos(phase angle) = '+show(s.x,'m')+'.','Acceleration a = −ω²x = '+show(val,'m/s²')+'.'],
    F:['Hooke’s law gives F = −kx.','Multiply '+show(k,'N/m')+' by −('+show(forcePos,'m')+') to get '+show(val,'N')+'. The force points back towards equilibrium.']
 };
 return {prompt,val,u,steps:answers[type],type,category:'algebra'};
}
const pickTime = c => {const times={'0':'the start','0.25':'one quarter of a period','0.5':'half a period','0.75':'three quarters of a period'};return times[c];};
const baseFigure=el('quiz-figure').innerHTML;
function fresh(){
 const topic=el('topic').value,category=practiceMix(topic);
 for(let attempt=0;attempt<15;attempt++){
   problem=gen(topic,el('sci').checked,category);
   if(problem.prompt!==lastProblem)break;
 }
 lastProblem=problem.prompt;set('problem',problem.prompt);set('units',problem.u);set('reference',ref);
 const fig=el('quiz-figure');
 if(problem.diagram){
  let graph=plot(problem.diagram,problem.type,480);
  // Quantitative energy problems may not read their answer from the ordinate.
  if(problem.type==='energy'&&!problem.choices)graph=plot(problem.diagram,'phase',480);
  fig.innerHTML=graph.markup;fig.setAttribute('viewBox',graph.viewBox);fig.setAttribute('aria-label',graph.alt);problem.report=graph.diagram;
 }else{
  fig.innerHTML=baseFigure;fig.setAttribute('viewBox','0 0 500 88');fig.setAttribute('aria-label','A mass on a horizontal spring, with positive direction to the right.');
 }
 el('answer').hidden=!!problem.choices;
 el('answer-choice').hidden=!problem.choices;
 el('answer-choice').replaceChildren(new Option('Choose an answer',''),...(problem.choices||[]).map((v,i)=>new Option(v,String(i))));
 if(!problem.choices){
   set('problem',problem.prompt+=' Round to 3 significant figures if needed.');
   problem.steps.push('Final answer: '+FPLAnswerRounding.formatSignificant(problem.val,3)+' '+problem.u+'.');
 }
 set('feedback','');el('answer').value='';el('solution').open=false;
 el('steps').replaceChildren(...problem.steps.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));
}
function mode(quiz){
 stop();
 el('simulation').hidden=quiz;el('practice').hidden=!quiz;
 el('quiz').setAttribute('aria-pressed',quiz);
 el('explore').setAttribute('aria-pressed',!quiz);
 if(quiz)fresh();else render();
}
const parse=str=>{
 const s=str.trim().replace(/[−⁻]/g,'-').replace(/⁺/g,'+').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).replace(/\s+/g,'').replace(/(?:[×x*])10\^?/i,'e');
 return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)?Number(s):NaN;
};
el('form').addEventListener('submit',evt=>{
 evt.preventDefault(); if(!problem||el('practice').hidden)return;
 const choices=problem.choices, field=el(choices?'answer-choice':'answer'), n=choices?(field.value===""?NaN:Number(field.value)):parse(field.value), valid=Number.isFinite(n),
 correct=valid&&(choices?n===problem.val:FPLAnswerRounding.matchesSignificant(n,problem.val,3));
 if(valid)globalThis.FPLTrackCheck?.('quiz',problem,correct,{prompt:problem.prompt,answer:choices?choices[n]:field.value,correctAnswer:choices?choices[problem.val]:FPLAnswerRounding.formatSignificant(problem.val,3)+' '+problem.u,solution:problem.steps.join(' '),...(problem.report?{diagram:problem.report}:{figure:['sh-quiz-figure','figure',true]})});
 el('feedback').className=correct?'sh-ok':'sh-error';
 set('feedback',correct?'Correct.':choices?(valid?'Not quite. Try another answer.':'Choose an answer.'):valid?'Not quite. Check your units and the sign.':'Enter a number such as −0.35, or use scientific notation such as 4.2e-3.');
});
el('quiz').addEventListener('click',()=>mode(true));
el('explore').addEventListener('click',()=>mode(false));
controls.forEach(key=>el(key).addEventListener('input',render));
['sci','topic'].forEach(key=>el(key).addEventListener('change',fresh));
el('next').addEventListener('click',fresh);
el('explore-work').addEventListener('toggle',render);
el('time').addEventListener('input',()=>{stop();elapsed=Number(el('time').value);render();});
el('reset').addEventListener('click',()=>{stop();elapsed=0;render();});
el('play').addEventListener('click',()=>{
 if(frame){stop();return;}
 set('play','Pause');
 const next=t=>{
   if(stamp!==null)elapsed+=(t-stamp)/1000;
   stamp=t;render();
   frame=requestAnimationFrame(next);
 };
 frame=requestAnimationFrame(next);
});
document.querySelectorAll('[data-sh-quantity]').forEach(b=>b.addEventListener('click',()=>{
 quantity=b.dataset.shQuantity;
 document.querySelectorAll('[data-sh-quantity]').forEach(x=>x.setAttribute('aria-pressed',x===b));render();
}));
['graph','quiz'].forEach(name=>el('enlarge-'+name).addEventListener('click',()=>{
 const newSvg=el(name==='quiz'?'quiz-figure':'graph').cloneNode(true);newSvg.removeAttribute('id');
 const original=el(name==='quiz'?'quiz-figure':'graph');if(original.hasAttribute('aria-labelledby')){newSvg.removeAttribute('aria-labelledby');newSvg.setAttribute('aria-label',el('graph-title').textContent);}
 for(const node of newSvg.querySelectorAll('[id]'))node.removeAttribute('id');
 el('plot-stage').replaceChildren(newSvg);el('plot-dialog').showModal();
}));
el('plot-close').addEventListener('click',()=>el('plot-dialog').close());
el('plot-dialog').addEventListener('close',()=>el('plot-stage').replaceChildren());
render();new ResizeObserver(render).observe(el('graph'));
})();
