(() => {
'use strict';
const $=id=>document.getElementById(id), value=id=>Number($(id).value);
const {mi,mn,mo,mt,sub,frac,par,num,svgKit}=FPLChem;
const eq=mo('='),times=mo('·'),minus=mo('−'),plus=mo('+'),approx=mo('≈');
const n=Number, finite=window.Number.isFinite;
const fmt=(x,d=3)=>Number(x.toFixed(d)).toLocaleString('en-CA',{maximumFractionDigits:d});
const signed=(x,d=2)=>(x>0?'+':x<0?'−':'')+fmt(Math.abs(x),d);
const display=(...lines)=>lines.map(t=>'<div><math displaystyle="true"><mrow>'+t+'</mrow></math></div>').join('');
const reads=(values)=>$('thermal-readings').replaceChildren(...values.map(([key,value])=>{
 const d=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');
 t.textContent=key;v.textContent=value;d.append(t,v);return d;
}));
const updateOut=(id,suffix)=>{$(id+'-out').value=fmt(value(id))+suffix;};
const on=(ids,f)=>{for(const id of ids)$(id).addEventListener('input',f);};
const rng=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const R=8.314462618, WATER=4.184, MASS={water:['Water',WATER],aluminum:['Aluminum',.897],copper:['Copper',.385],iron:['Iron',.449]};
const gas=document.body.dataset.lab==='ideal-gas-law', diagram=$('thermal-figure');
const rect=(add,x,y,w,h,extra={})=>add('rect',{x,y,width:w,height:h,rx:8,...extra});
const text=(label,x,y,t,size=18)=>label(x,y,t,'middle',{'font-size':size});
const Q=mi('Q'),T=mi('T'),m=mi('m'),c=mi('c'),dT=mo('Δ')+T, Ti=sub(T,mi('i')),Tf=sub(T,mi('f'));
const W=mt('water'),gain=sub(Q,mt('cool')),loss=sub(Q,mt('warm'));
const heatKnown=(grams,specific,a,b)=>grams*specific*(b-a);
const mixTemp=(a,b,mtA,mtB)=>(a*mtA+b*mtB)/(a+b);
const qFormula=Q+eq+m+c+dT;
function tempBar({add,label},x,title,t,col) {
 rect(add,x-34,55,68,156,{fill:'#162842',stroke:'#7791aa'});
 const h=138*t/100;
 rect(add,x-26,203-h,52,h,{fill:col});
 text(label,x,251,title);
 text(label,x,278,fmt(t,2)+' °C',23);
}
let heatMode='single';
const hot='#ffb196', cool='#94ccff', teal='#8be9cf';
function renderHeat(){
 const k=svgKit(diagram),{add,label,line}=k;
 const yes=heatMode==='mix';
 for(const id of ['single','mix'])$(id).setAttribute('aria-pressed',String(id===heatMode));
 $('single-controls').hidden=yes;$('mix-controls').hidden=!yes;
 if(!yes){
  for(const id of ['mass','ti','tf'])updateOut(id,id==='mass'?' g':' °C');
  const grams=value('mass'),a=value('ti'),b=value('tf'), [material,specific]=MASS[$('material').value], q=heatKnown(grams,specific,a,b);
  tempBar(k,135,'Initial',a,cool);tempBar(k,385,'Final',b,q>0?hot:q<0?cool:teal);
  text(label,260,141,q>0?'Heat in':q<0?'Heat out':'No heat',24);
  text(label,260,177,q>0?'Warms':q<0?'Cools':'No change');
  diagram.setAttribute('aria-label',material+' goes from '+a+' to '+b+' degrees Celsius. '+(q>0?'Heat enters.':q<0?'Heat leaves.':'No net heat transfer.'));
  reads([['Specific heat',fmt(specific)+' J/(g·°C)'],['Temperature change',signed(b-a)+' °C'],['Heat into sample',signed(q)+' J'],['Same heat in kJ',signed(q/1000,3)+' kJ']]);
  $('thermal-caption').textContent=q<0?'Negative heat means energy leaves the sample. It does not mean the sample has negative energy.':q>0?'Positive heat means energy enters the sample.':'At the same initial and final temperature, the model gives zero heat transfer.';
  $('thermal-work').innerHTML=display(qFormula,dT+eq+Tf+minus+Ti,eq+num(b)+minus+num(a),eq+num(b-a)+mt(' °C'),Q+eq+par(num(grams)+mt(' g'))+par(num(specific)+mt(' J/(g·°C)'))+par(num(b-a)+mt(' °C')),approx+num(q)+mt(' J'));
 }else{
  for(const id of ['mh','th','mc','tc'])updateOut(id,id[0]==='m'?' g':' °C');
  const mh=value('mh'),mc=value('mc'),th=value('th'),tc=value('tc'), tf=mixTemp(mh,mc,th,tc),ql=heatKnown(mh,WATER,th,tf),qg=heatKnown(mc,WATER,tc,tf);
  tempBar(k,90,'Warm water',th,hot);tempBar(k,260,'Mixture',tf,teal);tempBar(k,430,'Cool water',tc,cool);
  text(label,260,28,'Heat moves from warm to cool',19);
  diagram.setAttribute('aria-label','Warm water at '+th+' degrees and cool water at '+tc+' degrees reach '+fmt(tf,2)+' degrees Celsius.');
  reads([['Final temperature',fmt(tf,2)+' °C'],['Heat change, warm water',signed(ql)+' J'],['Heat change, cool water',signed(qg)+' J'],['Net heat absorbed by both','0 J']]);
  const mhS=sub(m,mt('warm')),mcS=sub(m,mt('cool')),thS=sub(T,mt('warm')),tcS=sub(T,mt('cool'));
  $('thermal-caption').textContent='The final temperature lies between the starting temperatures. The larger water sample pulls it closer to its own starting temperature.';
  $('thermal-work').innerHTML=display(loss+plus+gain+eq+mn(0),Tf+eq+frac(mhS+thS+plus+mcS+tcS,mhS+plus+mcS),approx+num(tf)+mt(' °C'));
 }
}
const initialHeat={material:'water',mass:150,ti:20,tf:45,mh:100,mc:200,th:70,tc:20};
const pressure=mi('P'), volume=mi('V'), amount=mi('n'), constant=mi('R');
const pv=pressure+volume+eq+amount+constant+T;
const kelvinOffset=273.15, roundTemp=x=>Number(x.toFixed(2));
const toKelvin=c=>roundTemp(c+kelvinOffset), toCelsius=k=>roundTemp(k-kelvinOffset);
const tK=T+par(mt('K')), tC=T+par(mt('°C'));
const conversion=c=>[tK+eq+tC+plus+num(kelvinOffset),eq+num(c)+plus+num(kelvinOffset),eq+num(toKelvin(c))+mt(' K')];
const tempBounds={min:240,max:450};
let sliderUnit='K';
const sliderKelvin=()=>sliderUnit==='C'?toKelvin(value('temp')):value('temp');
function setTemperatureSlider(unit,kelvin){
 const slider=$('temp'), shown=unit==='C'?toCelsius:x=>x;
 for(const [key,k] of Object.entries(tempBounds))slider[key]=String(shown(k));
 slider.value=String(shown(kelvin));
 sliderUnit=unit;
}
let shape='balloon', state=null, dots=[], particles=[], last=null, frame=0;
const diagramVisible=()=>!diagram.closest('section').hidden;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let running=!reduced.matches;
const pcount=moles=>Math.max(4,Math.round(moles*40));
const wall = (box, mode) => mode==='balloon' ? box.r-5 : box.h-7;
function newParticle(mode,bound){
 const heading=Math.random()*2*Math.PI, speed=45+Math.random()*55;
 const angle=Math.random()*2*Math.PI, r=bound*Math.sqrt(Math.random());
 return {x:mode==='balloon'?r*Math.cos(angle):(2*Math.random()-1)*bound,
  y:mode==='balloon'?r*Math.sin(angle):(2*Math.random()-1)*bound,
  vx:speed*Math.cos(heading),vy:speed*Math.sin(heading)};
}
function stepParticle(p, dt, bound, kind){
 if(kind==='tank'){
  for(const [axis,velocity] of [['x','vx'],['y','vy']]){
   p[axis]+=dt*p[velocity];
   while(Math.abs(p[axis])>bound){
    p[axis]=Math.sign(p[axis])*2*bound-p[axis];
    p[velocity]*=-1;
   }
  }
  return;
 }
 // Fly in straight lines until the particle reaches the circular wall.
 const a=p.vx*p.vx+p.vy*p.vy;
 while(dt>1e-8){
  const nx=p.x+p.vx*dt, ny=p.y+p.vy*dt;
  if(Math.hypot(nx,ny)<=bound){p.x=nx;p.y=ny;break;}
  const b=p.x*p.vx+p.y*p.vy, c=p.x*p.x+p.y*p.y-bound*bound;
  const hit=Math.max(0,(-b+Math.sqrt(Math.max(0,b*b-a*c)))/a);
  const x=p.x+p.vx*hit, y=p.y+p.vy*hit, d=Math.hypot(x,y);
  const ux=x/d, uy=y/d, normalSpeed=p.vx*ux+p.vy*uy;
  p.vx-=2*normalSpeed*ux;p.vy-=2*normalSpeed*uy;
  p.x=ux*(bound-1e-4);p.y=uy*(bound-1e-4);
  dt-=hit;
 }
}
function paintDots(){
 const colour=state.temp>360?'#ffc99a':'#90e4d3';
 for(const [i,dot] of dots.entries()){
  dot.setAttribute('cx',260+particles[i].x);dot.setAttribute('cy',134+particles[i].y);
  dot.setAttribute('fill',colour);
 }
}
function animate(t){
 frame=0;
 if(!running||!state||!diagramVisible())return;
 if(last!==null){
  const dt=Math.min(.05,(t-last)/1000)*Math.sqrt(state.temp/300), bound=wall(state,state.shape);
  for(const p of particles)stepParticle(p,dt,bound,state.shape);
 }
 last=t;paintDots();frame=requestAnimationFrame(animate);
}
function animationUI(){
 $('particles').textContent=running?'Pause particles':'Play particles';
 $('particles').setAttribute('aria-pressed',String(running));
 if(running&&!frame&&diagramVisible()){last=null;frame=requestAnimationFrame(animate);}
 if(!running&&frame){cancelAnimationFrame(frame);frame=0;}
}
function renderGas(){
 $('explore-gas-visual').append($('gas-visual'));
 const moles=value('amount'),temp=sliderKelvin(),outside=value('outside'),capacity=value('capacity'),balloon=shape==='balloon';
 for(const id of ['balloon','tank'])$(id).setAttribute('aria-pressed',String(id===shape));
 $('outside-field').hidden=!balloon;$('capacity-field').hidden=balloon;
 for(const [id,unit] of [['amount',' mol'],['temp',sliderUnit==='C'?' °C':' K'],['outside',' kPa'],['capacity',' L']])updateOut(id,unit);
 $('temp').setAttribute('aria-valuetext',$('temp-out').value);
 const V=balloon?moles*R*temp/outside:capacity,P=balloon?outside:moles*R*temp/capacity;
 drawGas(shape,moles,temp,V,balloon?'Pressure held constant':'Volume held constant',
  (balloon?'Flexible balloon':'Rigid tank')+' contains '+fmt(moles)+' moles at '+temp+' K. Pressure is '+fmt(P,2)+' kPa and volume is '+fmt(V,2)+' litres.');
 $('invariant').textContent=balloon?'Hold pressure and temperature fixed. Adding gas increases volume.':'Hold volume and temperature fixed. Adding gas increases pressure.';
 $('thermal-caption').textContent=balloon?'The balloon can grow or shrink. For this model, inside pressure follows outside pressure.':'The walls do not move. Under identical temperature and amount, a smaller tank has higher pressure.';
 reads([['Pressure',fmt(P,2)+' kPa'],['Volume',fmt(V,2)+' L'],['Temperature',temp+' K ('+fmt(toCelsius(temp),2)+' °C)'],['Amount',fmt(moles)+' mol']]);
 const rhs=par(num(moles))+par(num(R))+par(num(temp));
 $('thermal-work').innerHTML=display(...(sliderUnit==='C'?conversion(value('temp')):[]),pv,balloon?volume+eq+frac(amount+constant+T,pressure):pressure+eq+frac(amount+constant+T,volume),eq+frac(rhs,num(balloon?P:V)),approx+num(balloon?V:P)+mt(balloon?' L':' kPa'));
}
function drawGas(kind,moles,temp,litres,title,description){
 const balloon=kind==='balloon';
 const previous=state;
 state={temp,r:Math.min(115,24*Math.cbrt(litres)),h:Math.min(110,76*Math.cbrt(litres/12)),shape:kind};
 const bound=wall(state,kind), count=pcount(moles);
 if(previous?.shape!==kind)particles=[];
 else{
  const scale=bound/wall(previous,kind);
  for(const p of particles){p.x*=scale;p.y*=scale;}
 }
 particles.length=Math.min(count,particles.length);
 while(particles.length<count)particles.push(newParticle(kind,bound));
 const {add,line,label}=svgKit(diagram);
 if(balloon){
  add('circle',{cx:260,cy:134,r:state.r,fill:'#173c53',stroke:teal,'stroke-width':4});
  add('path',{d:'M 251 '+(134+state.r-2)+' l -4 12 l 26 0 l -4 -12 Z',fill:teal});
 }else{
  rect(add,260-state.h,134-state.h,2*state.h,2*state.h,{rx:13,fill:'#173c53',stroke:'#cbd7ec','stroke-width':5});
  line(260-state.h+10,134-state.h-8,260+state.h-10,134-state.h-8,'#8398bb',3);
 }
 const particleGroup=add('g',{'aria-hidden':'true','data-gas-particles':''});dots=particles.map(()=>{
  const v=document.createElementNS('http://www.w3.org/2000/svg','circle');v.setAttribute('r','2.55');particleGroup.append(v);return v;
 });
 text(label,260,287,title,21);
 paintDots();animationUI();
 diagram.setAttribute('aria-label',description);
}
function renderQuizGas(question){
 $('quiz-gas-visual').append($('gas-visual'));
 // Substitute illustrative settings for the unknown rather than displaying or encoding the answer.
 const {kind,moles,temp,litres}=question.visual;
 const title=kind==='balloon'?'Flexible balloon':'Rigid tank';
 drawGas(kind,moles,temp,litres,title,title+' with particles moving in different directions and bouncing off the walls.');
 const withheld={P:'Pressure is not shown.',V:'The balloon size is illustrative.',n:'The dot count is illustrative.',T:'The particle speed is illustrative.',convert:'The particle speed is illustrative.'};
 $('thermal-caption').textContent='Each wall collision gives the wall a tiny push. Together those pushes create gas pressure. '+withheld[question.key];
}
const initialGas={amount:.5,outside:100,capacity:12};
function resetFields(initial){for(const [id,v] of Object.entries(initial))$(id).value=v;}
if(gas){
 on([...Object.keys(initialGas),'temp'],renderGas);
 $('temp-unit').addEventListener('change',()=>{const k=sliderKelvin();setTemperatureSlider($('temp-unit').value,k);renderGas();});
 for(const mode of ['balloon','tank'])$(mode).addEventListener('click',()=>{shape=mode;renderGas();});
 for(const [id,step] of [['pump',.1],['vent',-.1]])$(id).addEventListener('click',()=>{$('amount').value=String(Math.max(.1,Math.min(2,Math.round((value('amount')+step)*100)/100)));renderGas();});
 $('particles').addEventListener('click',()=>{running=!running;animationUI();});
 $('thermal-reset').addEventListener('click',()=>{shape='balloon';particles=[];resetFields(initialGas);setTemperatureSlider(sliderUnit,300);renderGas();});
 renderGas();
}else{
 on(Object.keys(initialHeat),renderHeat);
 for(const mode of ['single','mix'])$(mode).addEventListener('click',()=>{heatMode=mode;renderHeat();});
 $('thermal-reset').addEventListener('click',()=>{heatMode='single';resetFields(initialHeat);renderHeat();});
 renderHeat();
}
const pot=(a,b,c)=>par(num(a))+par(num(b))+par(num(c));
const mk=(prompt,answer,unit,steps,places=3)=>({prompt,promptWithRounding:prompt+' Round the final answer to '+places+' decimal places.',answer,unit,places,steps:[...steps.slice(0,-1),approx+mn(FPLAnswerRounding.format(answer,places))+mt(' '+unit)]});
const heatNames=['q','tf','m','c','mix'],gasNames=['P','V','n','T'];
function heatProblem(key){
 const grams=rng(11,37)*5, a=rng(18,38), delta=(rng(0,1)?1:-1)*rng(7,15), b=a+delta, names=Object.keys(MASS),[name,specific]=MASS[names[rng(0,names.length-1)]],q=heatKnown(grams,specific,a,b);
 const supplied=name+' has a specific heat of '+fmt(specific)+' J/(g·°C). ';
 if(key==='q')return mk(supplied+'A '+grams+' g sample goes from '+a+' °C to '+b+' °C. Find the signed heat into the sample.',q,'J',[qFormula,Q+eq+pot(grams,specific,delta),approx+num(q)+mt(' J')]);
 if(key==='tf')return mk(supplied+'A '+grams+' g sample starts at '+a+' °C and receives '+fmt(Math.abs(q),3)+' J of heat. Find its final temperature.',a+Math.abs(delta),'°C',[Tf+eq+Ti+plus+frac(Q,m+c),Tf+eq+num(a)+plus+frac(num(Math.abs(q)),par(num(grams))+par(num(specific))),approx+num(a+Math.abs(delta))+mt(' °C')]);
 if(key==='m')return mk(supplied+'A sample goes from '+a+' °C to '+b+' °C with a signed heat input of '+signed(q,3)+' J. Find its mass.',grams,'g',[m+eq+frac(Q,c+dT),m+eq+frac(num(q),par(num(specific))+par(num(delta))),approx+num(grams)+mt(' g')]);
 if(key==='c')return mk('A '+grams+' g sample goes from '+a+' °C to '+b+' °C with a signed heat input of '+signed(q,3)+' J. Find its specific heat.',specific,'J/(g·°C)',[c+eq+frac(Q,m+dT),c+eq+frac(num(q),par(num(grams))+par(num(delta))),approx+num(specific)+mt(' J/(g·°C)')]);
 const mh=rng(8,29)*10,mc=rng(9,31)*10,th=rng(57,89),tc=rng(16,30),tf=mixTemp(mh,mc,th,tc);
 return mk('Mix '+mh+' g of water at '+th+' °C and '+mc+' g at '+tc+' °C in an insulated cup. Find the mixture temperature.',tf,'°C',[loss+plus+gain+eq+mn(0),Tf+eq+frac(par(num(mh))+par(num(th))+plus+par(num(mc))+par(num(tc)),num(mh)+plus+num(mc)),approx+num(tf)+mt(' °C')]);
}
function gasProblem(key){
 const P=rng(80,170),V=rng(6,22),TC=rng(-10,60),TK=toKelvin(TC),M=rng(10,45)/25;
 if(key==='convert')return {...mk('A gas sample is at '+fmt(TC)+' °C. Convert its temperature to kelvin.',TK,'K',conversion(TC),2),key,visual:{kind:'tank',moles:.5,temp:300,litres:12}};
 const symbols={P:pressure,V:volume,n:amount,T};
 const model={
  P:[M*R*TK/V,'kPa','A '+V+' L rigid tank contains '+fmt(M)+' mol at '+fmt(TC)+' °C. Find the gas pressure. Convert the temperature to kelvin first.',frac(amount+constant+T,volume),frac(pot(M,R,TK),num(V))],
  V:[M*R*TK/P,'L','A flexible balloon contains '+fmt(M)+' mol at '+fmt(TC)+' °C and tracks an outside pressure of '+P+' kPa. Find its volume. Convert the temperature to kelvin first.',frac(amount+constant+T,pressure),frac(pot(M,R,TK),num(P))],
  n:[P*V/(R*TK),'mol','A '+V+' L rigid tank is at '+P+' kPa and '+fmt(TC)+' °C. Find the amount of gas. Convert temperature to kelvin first.',frac(pressure+volume,constant+T),frac(par(num(P))+par(num(V)),par(num(R))+par(num(TK)))],
  T:[P*V/(R*M),'K','A '+V+' L rigid tank contains '+fmt(M)+' mol at '+P+' kPa. Find the gas temperature in kelvin.',frac(pressure+volume,amount+constant),frac(par(num(P))+par(num(V)),par(num(M))+par(num(R)))]
 };
 const [v,unit,prompt,rel,subbed]=model[key],s=symbols[key];
 return {...mk(prompt,v,unit,[...(key==='T'?[]:conversion(TC)),pv,s+eq+rel,eq+subbed,approx+num(v)+mt(' '+unit)]),key,visual:{kind:key==='V'?'balloon':'tank',moles:key==='n'?.5:M,temp:key==='T'?300:TK,litres:key==='V'?12:V}};
}
let current,deck=[],lastPrompt='',revealed=false,checked=false;
function newProblem(){
 revealed=false;checked=false;
 let kind=$('problem-kind').value;
 if(kind==='mixed'){
  if(!deck.length){deck=[...(gas?gasNames:heatNames)];for(let j=deck.length-1;j>0;j--){const k=rng(0,j);[deck[j],deck[k]]=[deck[k],deck[j]];}}
  kind=deck.pop();
 }
 const fn=gas?gasProblem:heatProblem;
 for(let i=0;i<12;i++){current=fn(kind);if(current.prompt!==lastPrompt)break;}
 lastPrompt=current.prompt;
 $('problem-question').textContent=current.promptWithRounding;
 $('problem-unit').textContent=current.unit;
 $('problem-answer').value='';
 $('problem-feedback').textContent='';
 $('problem-details').open=false;
 $('problem-work').innerHTML=display(...current.steps);
 if(gas&&!$('thermal-quiz-panel').hidden)renderQuizGas(current);
}
$('problem-kind').addEventListener('change',()=>{deck=[];newProblem();});
$('problem-new').addEventListener('click',newProblem);
$('problem-form').addEventListener('submit',event=>{
 event.preventDefault();
 const raw=$('problem-answer').value.trim().replace(/−/g,'-');
 if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)||!finite(n(raw))){$('problem-feedback').textContent='Enter a number without units.';return;}
 const correct=FPLAnswerRounding.matches(n(raw),current.answer,current.places);
 if($('problem-details').open&&!checked)revealed=true;
 const steps=[...$('problem-work').querySelectorAll('math')].map(node=>globalThis.FPLMathText?.(node)||node.textContent);
 globalThis.FPLTrackCheck?.('quiz',current,correct,{prompt:current.promptWithRounding,answer:raw+' '+current.unit,correctAnswer:FPLAnswerRounding.format(current.answer,current.places)+' '+current.unit,solution:steps,solutionRevealed:revealed});
 checked=true;
 $('problem-feedback').textContent=correct?'Correct.':'Not quite. Check the sign, the units, and which quantity is unknown.';
});
$('problem-details').addEventListener('toggle',()=>{if($('problem-details').open&&!checked&&!$('thermal-quiz-panel').hidden)revealed=true;});
newProblem();
function mode(quiz){
 $('thermal-explore-panel').hidden=quiz;
 $('thermal-quiz-panel').hidden=!quiz;
 $('thermal-explore-mode').setAttribute('aria-pressed',String(!quiz));
 $('thermal-quiz-mode').setAttribute('aria-pressed',String(quiz));
 if(gas){if(quiz)renderQuizGas(current);else renderGas();}
}
$('thermal-explore-mode').addEventListener('click',()=>mode(false));
$('thermal-quiz-mode').addEventListener('click',()=>mode(true));
mode(false);
})();
