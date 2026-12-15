(() => {
'use strict';
const el=id=>document.getElementById('sl-'+id);
const set=(id,str)=>{el(id).textContent=str;};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=values=>values[rnd(0,values.length-1)];
const int=n=>String(n).replace(/^-/, '−');
const label=p=>'('+int(p.x)+', '+int(p.y)+')';
const diff=(A,B)=>({rise:B.y-A.y,run:B.x-A.x});
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fraction=(rise,run)=>{
 if(run===0)return 'undefined';
 if(rise===0)return '0';
 const scale=gcd(rise,run)*Math.sign(run),n=rise/scale,d=run/scale;
 return int(n)+(d===1?'':'/'+d);
};
let isQuiz=false, active='A', points, task, last='';
const pools={
 application:['walk','ramp','water','battery'],
 algebra:['slope','missing','special'],
 theory:['direction','steepness','reversal']
};
let bag=[],deck={};
const {fraction:bar,exact,reference,fromPoints,render,plain,arrows}=globalThis.FPLSlopeMath;
const [slopeSymbol, riseOverRun, coordinateForm] = reference;
el('formula').append(render({lines:[slopeSymbol,riseOverRun,[bar('Δy','Δx')],coordinateForm]}));
const formula='m = (y₂ − y₁)/(x₂ − x₁). A zero run means the slope is undefined.';
function mixedType(){
 if(!bag.length)bag=['application','application','application','application','application','algebra','algebra','algebra','theory','theory'];
 const bucket=bag.splice(rnd(0,bag.length-1),1)[0];
 if(!deck[bucket]?.length)deck[bucket]=[...pools[bucket]];
 return deck[bucket].splice(rnd(0,deck[bucket].length-1),1)[0];
}
function generate(kind){
 const app=pools.application.includes(kind), theory=pools.theory.includes(kind);
 if(app){
  const x=kind==='ramp'?rnd(2,8):rnd(2,5),y=kind==='walk'?rnd(x,Math.min(6,2*x)):kind==='ramp'?rnd(1,Math.min(5,2*x)):kind==='water'?rnd(2,7):rnd(1,Math.min(3,x)), start=kind==='battery'?rnd(y+1,8):kind==='water'?rnd(0,8-y):kind==='walk'?rnd(-2,2):0;
  const B={x,y:kind==='battery'||kind==='walk'&&rnd(0,1)?start-y:start+y},A={x:0,y:start},rise=B.y-A.y,run=x;
  const description={
   walk:'A walker follows a straight path. Their position relative to a trail marker goes from '+int(start)+' m to '+int(B.y)+' m in '+x+' s. Find the signed rate of change in metres per second.',
   ramp:'A ramp rises '+(y*10)+' cm over a horizontal distance of '+(x*2)+' m. Find its grade as a percentage (use the same units for rise and run).',
   water:'A tank contains '+start+' L at the start of filling and '+B.y+' L after '+x+' min. Find the filling rate in litres per minute.',
   battery:'On a short measurement interval, a small battery drops from '+(start*10)+'% to '+(B.y*10)+'% in '+(x*10)+' min. Find the signed rate in percentage points per minute.'
  }[kind];
  const scaledRise=rise*(kind==='ramp'||kind==='battery'?10:1),scaledRun=run*(kind==='ramp'?200:kind==='battery'?10:1), factor=kind==='ramp'?100:1;
  const units={walk:['Time (s)','Position (m)','m','s',' m/s'],ramp:['Horizontal distance (m)','Rise (cm)','cm','cm','%'],water:['Time (min)','Volume (L)','L','min',' L/min'],battery:['Time (min)','Charge (%)','percentage points','min',' percentage points per minute']}[kind];
  const chart={xTitle:units[0],yTitle:units[1],xScale:kind==='ramp'?2:kind==='battery'?10:1,yScale:kind==='ramp'||kind==='battery'?10:1, xUnit:kind==='ramp'?'m':units[3],yUnit:units[2]};
  const note={walk:'Answer in m/s. Enter an exact value or round to the nearest hundredth.',ramp:'Enter the percentage without the % sign. Use an exact value or round to the nearest hundredth. Convert the run to centimetres before finding the percentage.',water:'Answer in L/min. Enter an exact value or round to the nearest hundredth.',battery:'Answer in percentage points per minute. Enter an exact value or round to the nearest hundredth. A drop has a negative rate.'}[kind];
  const exactValue=fraction(factor*scaledRise,scaledRun), rate=factor*scaledRise/scaledRun;
  const result=(kind==='ramp'&&Math.abs(rate*100-Math.round(rate*100))<1e-9?int(rate):exactValue)+units[4];
  return {A,B,run,rise,missingCoordinate:'',answer:rate,result,unit:units[4],chart,prompt:description,kind,bucket:'application',note,steps:[
    'The change in the quantity is '+int(scaledRise)+' '+units[2]+'.',
    kind==='ramp'?'Convert the run to centimetres: '+(x*2)+' m = '+scaledRun+' cm.':'The corresponding time change is '+int(scaledRun)+' '+units[3]+'.',
    {lines:[kind==='ramp'?'Grade':'Rate',
      [bar('rise','run'),...(kind==='ramp'?['×','100','%']:[])],
      [bar(int(scaledRise)+' '+units[2],scaledRun+' '+units[3]),...(kind==='ramp'?['×','100','%']:[])],
      [exact(kind==='ramp'&&Math.abs(rate*100-Math.round(rate*100))<1e-9?int(rate):exactValue),units[4]]]}]};
 }
 if(theory){
  const A={x:rnd(-7,-2),y:rnd(-5,5)}, step=rnd(2,5), delta=pick([-1,1])*rnd(1,3), B={x:A.x+step,y:A.y+delta},rise=delta,run=step;
  const m=fraction(rise,run), j=kind==='steepness'?rnd(2,4):1;
  const options=kind==='direction'?['Rises from left to right','Falls from left to right','Remains level']:kind==='steepness'?['The first line','The second line','They are equally steep']:['The slope stays the same','The slope changes sign','The slope becomes undefined'];
  const prompt=kind==='direction'?'The slope is '+m+'. What does that tell you about the line?':kind==='steepness'?'The first line has slope '+m+'. The second line has slope '+fraction(-rise*j,run)+'. Which line is steeper?':'The ordered points '+label(A)+' and '+label(B)+' give slope '+m+'. What happens to the slope if you compute rise and run from B to A instead?';
  return {A,B,run,rise,missingCoordinate:'',answer:kind==='steepness'?2:kind==='direction'&&rise<0?2:1,prompt,kind,bucket:'theory',options,other:kind==='steepness'?{x:A.x+run,y:A.y-rise*j}:null,steps:[kind==='direction'?'The sign of the slope tells the direction. A positive slope rises; a negative slope falls.':kind==='steepness'?'Compare the magnitudes, not the signs. The magnitude of the second slope is '+j+' times larger.':'Both the rise and the run change signs. The signs cancel in the slope fraction.']};
 }

 const family=kind==='special'?pick(['zero','vertical']):kind==='missing'?pick(['negative','positive','zero']):pick(['negative','positive','zero','vertical','rational']);
 let run,rise,A,B;
 do {
  A={x:rnd(-7,7),y:rnd(-7,7)};
  const sign=pick([-1,1]);
  run= family==='vertical'?0:sign*rnd(2,9);
  rise= family==='zero'?0:family==='vertical'?sign*rnd(2,9):family==='positive'?sign*rnd(1,8):family==='negative'?-sign*rnd(1,8):pick([-1,1])*rnd(1,8);
  B={x:A.x+run,y:A.y+rise};
 } while(Math.abs(B.x)>8||Math.abs(B.y)>8||(family==='rational'&&(rise%run===0)));
 const missingCoordinate=kind==='missing'?(rise===0?'y':pick(['x','y'])):'';
 return {
  A,B,run,rise,missingCoordinate,kind,bucket:'algebra',
  answer:missingCoordinate?B[missingCoordinate]:run===0?null:rise===0?0:rise/run,
  prompt:missingCoordinate?('The line through A '+label(A)+' and B ('+(missingCoordinate==='x'?'?':int(B.x))+', '+(missingCoordinate==='y'?'?':int(B.y))+') has slope '+fraction(rise,run)+'. Find the '+missingCoordinate+'-coordinate of point B.'):('Find the slope of the line through A '+label(A)+' and B '+label(B)+'.')
 };
}
function worked(){
 if(task.steps)return task.bucket==='application'?[...task.steps,'To the nearest hundredth: '+globalThis.FPLAnswerRounding.format(task.answer,2)+task.unit+'.']:task.steps;
 const {A,B,rise,run,missingCoordinate}=task, m=fraction(rise,run);
 const deltaX=int(B.x)+' − ('+int(A.x)+') = '+int(run),deltaY=int(B.y)+' − ('+int(A.y)+') = '+int(rise);
 if(missingCoordinate==='y')return [{lines:['m',[bar('rise','run')]]},'Subtract the x-coordinates to get run: '+deltaX+'.',
  {lines:['Rise',['m','×','run'],[exact(m),'×','('+int(run)+')'],[int(rise)]]},
  'Add rise to the y-coordinate of A: '+int(A.y)+' + ('+int(rise)+') = '+int(B.y)+'.'];
 if(missingCoordinate==='x')return [{lines:['m',[bar('rise','run')]]},'Subtract the y-coordinates to get rise: '+deltaY+'.',
  {lines:['Run',[bar('rise','m')],[bar(int(rise),exact(m))], [int(rise),'×',exact(fraction(run,rise))],[int(run)]]},
  'Add run to the x-coordinate of A: '+int(A.x)+' + ('+int(run)+') = '+int(B.x)+'.'];
 if(run===0)return ['Run = '+deltaX+'.','The line is vertical. Dividing the rise by zero is undefined.'];
 return [fromPoints(A.x,A.y,B.x,B.y,m)];
}
const lim=8.5;
const P=v=>35+(v+lim)*400/(2*lim);
const Q=v=>P(-v);
const l=(ax,ay,bx,by,attrs='')=>'<line x1="'+ax+'" y1="'+ay+'" x2="'+bx+'" y2="'+by+'" '+attrs+'/>';
const txt=(x,y,s,align='middle',colour='#243b54',font='15')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+colour+'" font-family="system-ui,sans-serif" font-size="'+font+'" style="paint-order:stroke;stroke:white;stroke-width:3.5px;stroke-linejoin:round">'+s+'</text>';
function clipped(A,B){
 const step={x:B.x-A.x,y:B.y-A.y};
 const vals=[];
 for(const k of ['x','y']){
  const j=k==='x'?'y':'x';
  if(step[k]===0)continue;
  for(const bound of [-lim,lim]){
   const t=(bound-A[k])/step[k],other=A[j]+t*step[j];
   if(Math.abs(other)<=lim+1e-8)vals.push({t,x:A.x+t*step.x,y:A.y+t*step.y});
  }
 }
 return vals.sort((a,b)=>a.t-b.t);
}
function continuing(ax,ay,bx,by,colour,dashes=''){
 return l(ax,ay,bx,by,'stroke="'+colour+'" stroke-width="2.9" '+dashes)+arrows(ax,ay,bx,by).map(points=>
   '<polyline points="'+points+'" fill="none" stroke="'+colour+'" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round" data-line-end/>').join('');
}
function draw(report=false){
 let markup='';
 const origin=P(0),edge=P(lim);
 const chart=isQuiz?task.chart:null;
 const found=isQuiz?el('worked').open||report===true:true;
 if(chart){drawApplication(chart,found);return;}
 const more='stroke="#617b96" stroke-width="1.4"';
 markup+=l(35,origin,edge+7,origin,more+' data-graph-arrow="both"')+l(origin,edge,origin,28,more+' data-graph-arrow="both"');
 markup+=txt(edge+14,origin-9,'x')+txt(origin+13,27,'y')+txt(origin-10,origin+17,'0','end');
 for(let t=-8;t<=8;t+=2)if(t!==0){
  markup+=l(P(t),origin-4,P(t),origin+4,more)+txt(P(t),origin+18,int(t));
  markup+=l(origin-4,Q(t),origin+4,Q(t),more)+txt(origin-8,Q(t)+5,int(t),'end');
 }
 const {A,B}=points,{rise,run}=diff(A,B),hideB=isQuiz&&task.missingCoordinate&&!el('worked').open&&report!==true;
 const point=(item,name,offset=1)=>{
  const x=P(item.x),y=Q(item.y),lx=Math.min(449,Math.max(20,x+15*offset)),ly=Math.min(449,Math.max(20,y-14));
  return '<circle cx="'+x+'" cy="'+y+'" r="5.2" fill="#204f84" stroke="#fff" stroke-width="1.7"/>'+txt(lx,ly,name,'middle','#143b64','19');
 };
 if(isQuiz&&task.bucket==='theory'&&!el('worked').open&&report!==true){
   el('draw').innerHTML=markup;
   set('svg-title','Coordinate plane for a reasoning problem');
   set('svg-desc','The solution graph is hidden until the worked solution is open.');
   return;
 }
 if(!hideB){
   const ends=clipped(A,B),first=ends[0],end=ends.at(-1);
   if(first&&end)markup+=continuing(P(first.x),Q(first.y),P(end.x),Q(end.y),'#326ca3');
   if(isQuiz&&task.other&&found){
    const secondary=clipped(A,task.other),s0=secondary[0],s1=secondary.at(-1);
    if(s0&&s1)markup+=continuing(P(s0.x),Q(s0.y),P(s1.x),Q(s1.y),'#7b3d91','stroke-dasharray="7 4"');
    markup+=txt(38,451,'First: solid','start','#143b64','17')+txt(420,451,'Second: dashed','end','#70398b','17');
   }
   if(run&&rise){
    markup+='<path d="M'+P(A.x)+' '+Q(A.y)+'H'+P(B.x)+'V'+Q(B.y)+'" fill="none" stroke="#99540e" stroke-width="2.5" stroke-dasharray="7 4"/>';
    const side=Math.sign(run),vertical=Math.sign(rise);
    markup+='<path d="M'+(P(B.x)-side*9)+' '+Q(A.y)+'v'+(-vertical*9)+'h'+(side*9)+'" fill="none" stroke="#99540e" stroke-width="1.5"/>';
    if(found){
     const runY=Q(A.y)+Math.sign(rise)*23,riseX=Math.max(25,Math.min(445,P(B.x)+side*30));
     markup+=txt((P(A.x)+P(B.x))/2,Math.max(15,Math.min(460,runY)),'run '+int(run),'middle','#834207','16');
     markup+=txt(riseX,(Q(A.y)+Q(B.y))/2,'rise '+int(rise),'middle','#834207','16');
    }
   }
   if(found&&(!run||!rise))markup+=txt(235,451,run?'Rise = 0':'Run = 0','middle','#834207','18');
   markup+=point(A,'A',-1)+point(B,'B',1);
 }else{
   markup+=point(A,'A');
 }
 el('draw').innerHTML=markup;
 set('svg-title',hideB?'Cartesian plane showing point A only':'Cartesian plane with line through A and B');
 set('svg-desc',hideB?'A '+label(A)+'. The missing point B is not plotted.':'A '+label(A)+', B '+label(B)+'. The line continues in both directions.'+(!isQuiz?' Rise '+int(rise)+', run '+int(run)+'.':''));
 if(!isQuiz){
  set('prompt','A '+label(A)+' and B '+label(B)+'. Measure rise and run from A to B.');
  el('reading').replaceChildren('Rise: '+int(rise)+' · Run: '+int(run),
    render(run?fromPoints(A.x,A.y,B.x,B.y,fraction(rise,run)):
     {lines:['Run',['0']],note:'The line is vertical, so its slope is undefined.'}));
 }
}
function drawApplication(chart,showWork){
 const {A,B}=points, cols=task.kind==='battery'?6:Math.max(3,B.x+1);
 const ymin=Math.min(0,B.y-1),ymax=Math.max(3,A.y+1,B.y+1);
 const X=x=>68+350*x/cols, Y=y=>405-343*(y-ymin)/(ymax-ymin);
 const axis='stroke="#617b96" stroke-width="1.4"';
 const grid='stroke="#d9e3ec" stroke-width="1"';
 let svg=l(X(0),Y(0),X(cols),Y(0),axis+' data-graph-arrow="end"')+l(X(0),Y(ymin),X(0),Y(ymax),axis+' data-graph-arrow="end"');
 for(let t=0;t<=cols;t++){
  if(t)svg+=l(X(t),Y(ymin),X(t),Y(ymax),grid);
  svg+=txt(X(t),430,int(t*chart.xScale));
 }
 for(let v=ymin;v<=ymax;v++){
  if(v)svg+=l(X(0),Y(v),X(cols),Y(v),grid);
  svg+=txt(58,Y(v)+5,int(v*chart.yScale),'end');
 }
 svg+=txt(68,33,chart.yTitle,'start','#143b64','19')+txt(420,453,chart.xTitle,'end','#143b64','19');
 svg+=l(X(A.x),Y(A.y),X(B.x),Y(B.y),'stroke="#326ca3" stroke-width="3.5"');
 if(showWork){
  svg+='<path d="M'+X(A.x)+' '+Y(A.y)+'H'+X(B.x)+'V'+Y(B.y)+'" fill="none" stroke="#99540e" stroke-width="2.5" stroke-dasharray="7 4"/>';
  svg+=txt((X(A.x)+X(B.x))/2,Math.min(397,Math.max(65,Y(A.y)-12)),'run '+int((B.x-A.x)*chart.xScale)+' '+chart.xUnit,'middle','#834207','17');
  svg+=txt(X(B.x)-7,(Y(A.y)+Y(B.y))/2+5,'rise '+int((B.y-A.y)*chart.yScale)+' '+chart.yUnit,'end','#834207','17');
 }
 for(const [name,p] of [['A',A],['B',B]]){
  svg+='<circle cx="'+X(p.x)+'" cy="'+Y(p.y)+'" r="6" fill="#204f84" stroke="#fff" stroke-width="1.7"/>'+txt(X(p.x)+(name==='A'?15:-15),Y(p.y)-12,name,'middle','#143b64','19');
 }
 el('draw').innerHTML=svg;
 set('svg-title',chart.yTitle+' versus '+chart.xTitle);
 set('svg-desc','A ('+int(A.x*chart.xScale)+', '+int(A.y*chart.yScale)+') and B ('+int(B.x*chart.xScale)+', '+int(B.y*chart.yScale)+').');
}
function fillCoords(){el('coord-x').value=points[active].x;el('coord-y').value=points[active].y;set('warning','');}
function refresh(){
 const kind=isQuiz?(el('topic').value==='mixed'?mixedType():el('topic').value):'slope';
 for(let i=0;i<20;i++){
  task=generate(kind);el('main').dataset.questionFamily=task.bucket;el('main').dataset.questionType=kind;
  const fingerprint=JSON.stringify(task);
  if(fingerprint!==last){last=fingerprint;break;}
 }
 points={A:{...task.A},B:{...task.B}};
 fillCoords();
 if(isQuiz){
  set('prompt',task.prompt);set('feedback','');el('answer').value='';
  el('answer').hidden=!!task.options;
  el('answer-choice').hidden=!task.options;el('answer-label').htmlFor=task.options?'sl-answer-choice':'sl-answer';
  el('answer-choice').replaceChildren(new Option('Choose an answer',''),...(task.options||[]).map((x,i)=>new Option(x,i+1)));
  set('note',task.options?'Choose one explanation.':task.note|| (task.missingCoordinate?'Enter the missing coordinate.':'Enter an integer, an exact fraction such as −2/3, or “undefined”.'));
  const details=el('worked');details.open=false;
  el('steps').replaceChildren(...worked().map(s=>{const li=document.createElement('li');li.append(typeof s==='string'?s:render(s));return li;}));
 }
 draw();
}
function mode(q){
 if(q&&!isQuiz){bag=[];deck={};}isQuiz=q;el('quiz').setAttribute('aria-pressed',q);
 el('explore').setAttribute('aria-pressed',!q);el('topic').hidden=!q;el('topic-label').hidden=!q;
 el('controls').hidden=q;el('feedback-panel').hidden=!q;
 el('main').classList.toggle('sl-explore',!q);set('next',q?'New problem':'New example');refresh();
}
function setPoint(x,y){
 if(isQuiz)return;
 const other=points[active==='A'?'B':'A'];
 if(other.x===x&&other.y===y){set('warning','A and B must be different points.');return;}
 points[active]={x,y};fillCoords();draw();
}
el('svg').addEventListener('click',event=>{
 if(isQuiz)return;
 const svg=el('svg'),point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
 const p=point.matrixTransform(svg.getScreenCTM().inverse());
 const snap=v=>Math.min(8,Math.max(-8,Math.round(v)));
 const scaled=(p.x-35)*2*lim/400-lim,y=lim-(p.y-35)*2*lim/400;
 if(Math.abs(scaled)>lim||Math.abs(y)>lim)return;
 setPoint(snap(scaled),snap(y));
});
el('coordinates').addEventListener('submit',evt=>{evt.preventDefault();setPoint(Number(el('coord-x').value),Number(el('coord-y').value));});
['A','B'].forEach(key=>el('select-'+key.toLowerCase()).addEventListener('click',()=>{
 active=key;el('select-a').setAttribute('aria-pressed',key==='A');
 el('select-b').setAttribute('aria-pressed',key==='B');fillCoords();
}));
function parse(value){
 const s=value.trim().toLowerCase().replace(/−/g,'-').replace(/\s+/g,'');
 if(s==='undefined'||s==='undef')return null;
 const m=/^([+-]?\d+)\/([+-]?\d+)$/.exec(s);
 if(m)return Number(m[2])!==0?Number(m[1])/Number(m[2]):NaN;
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN;
}
el('form').addEventListener('submit',evt=>{
 evt.preventDefault();
 const raw=task.options?el('answer-choice').value:el('answer').value;
 const value=task.options?(raw?Number(raw):NaN):parse(raw),valid=value===null||Number.isFinite(value);
 const ok=valid&&(task.answer===null?value===null:value!==null&&(task.bucket==='application'?globalThis.FPLAnswerRounding.matches(value,task.answer,2):Math.abs(value-task.answer)<=1e-10));
 if(valid){
  const expected=task.options?task.options[task.answer-1]:task.answer===null?'undefined':task.missingCoordinate?int(task.answer):task.bucket==='algebra'?fraction(task.rise,task.run):task.result;
  if(globalThis.FPLTrackCheck){
   const needsDraw=!el('worked').open;
   if(needsDraw)draw(true);
   try{globalThis.FPLTrackCheck('quiz',task,ok,{prompt:task.prompt,answer:task.options?task.options[value-1]:raw,correctAnswer:expected,solution:worked().map(plain),formula,figure:['sl-svg','figure',true]});}
   finally{if(needsDraw)draw();}
  }
 }
 el('feedback').className=ok?'sl-ok':'sl-error';
 set('feedback',ok?'Correct.':valid?'Not quite. Try again or open the worked solution.':task.options?'Choose an answer before checking.':'Enter an integer, an exact fraction, or “undefined”.');
});
el('worked').addEventListener('toggle',()=>{if(isQuiz)draw();});
el('next').addEventListener('click',refresh);el('topic').addEventListener('change',refresh);
el('explore').addEventListener('click',()=>mode(false));el('quiz').addEventListener('click',()=>mode(true));
mode(false);
})();
