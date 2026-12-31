(() => {
'use strict';
const $=id=>document.getElementById(id), Ω=' Ω', ns='http://www.w3.org/2000/svg';
const drillsOnly=document.currentScript?.dataset.drillsOnly==='true';
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const n=x=>Number(x.toFixed(3)).toString();
const qs=[
 ['basics','series','resistance'],['basics','parallel','resistance'],['basics','series','current'],['basics','parallel','power'],
 ['networks','mixed','resistance'],['networks','mixed','current'],['networks','mixed','branch'],['networks','branches','resistance'],['networks','branches','branch'],['networks','branches','power'],
 ['meters','mixed','voltage-position'],['meters','branches','current-position'],['meters','mixed','voltage-reading'],['meters','branches','voltage-reading']
];
const higher=[
 ['networks','mixed','resistance'],['networks','mixed','current'],['networks','mixed','branch'],
 ['networks','branches','resistance'],['networks','branches','branch'],['networks','branches','power'],
 ['meters','mixed','voltage-position'],['meters','branches','current-position'],['meters','mixed','voltage-reading'],['meters','branches','voltage-reading'],
 ['kirchhoff','meshes','left'],['kirchhoff','meshes','right'],['kirchhoff','meshes','shared'],['kirchhoff','meshes','node'],['kirchhoff','mixed','junction']
 ];
const lower=qs.filter(q=>q[0]==='basics').concat([['meters','series','voltage-position'],['meters','parallel','current-position'],['meters','series','voltage-reading']]);
const resistor=[47,68,82,100,120,150,180,220,270,330,390,470];
const title={series:'Two in series',parallel:'Two in parallel',mixed:'R₁ in series with R₂ and R₃ in parallel',branches:'Two series branches in parallel',meshes:'Two coupled loops with a shared resistor'};
const ids=['R₁','R₂','R₃','R₄'];
const fmt=(x,u)=>n(x)+u;
const par=(a,b)=>a*b/(a+b);
const formulas={resistance:'Series: add resistances. Parallel: add reciprocals then invert.',current:'Find Rₑq, then I = V/Rₑq.',branch:'V = IR. Current splits at a junction.',power:'P = VI. For the source, use battery voltage and total current.','voltage-position':'A voltmeter compares two node voltages.','current-position':'An ammeter measures current along one path.','voltage-reading':'Vreading = Vred − Vblack; use V = IR for each resistor.'};
function meshes([a,b,c],v,w,type){
 const D=(a+c)*(b+c)-c*c, L=((b+c)*v-c*w)/D, R=(c*v-(a+c)*w)/D;
 const shared=L-R, potential=c*shared;
 let ask,unit=' mA',answer;
 if(type==='left'){ask='Find the signed clockwise mesh current I_L in the left loop.';answer=L*1000;}
 if(type==='right'){ask='Find the signed clockwise mesh current I_R in the right loop.';answer=R*1000;}
 if(type==='shared'){ask='Find the signed current through shared resistor R₃. Take downward (A to G) as positive.';answer=shared*1000;}
 if(type==='node'){ask='Find the potential at A relative to return node G.';answer=potential;unit=' V';}
 return {layout:'meshes',type,rs:[a,b,c],v,w,unit,answer,prompt:'Both sources have their positive terminals at the top. Take both mesh directions as clockwise. '+ask+' Give your answer in '+unit.trim()+'.',
  formula:'KVL: signed voltage changes sum to zero in each loop. KCL: current in equals current out at a junction.',
  steps:[
   'Define I_L and I_R clockwise, so I_L flows down through R₃ and I_R flows up through it. Downward shared current is I_L − I_R.',
   'Left-loop KVL: +'+v+' − '+a+' I_L − '+c+'(I_L − I_R) = 0, so '+(a+c)+' I_L − '+c+' I_R = '+v+'.',
   'Right-loop KVL: −'+w+' − '+b+' I_R − '+c+'(I_R − I_L) = 0, so −'+c+' I_L + '+(b+c)+' I_R = −'+w+'.',
   'Eliminate I_R: determinant ('+(a+c)+' × '+(b+c)+') − '+c+'² = '+D+'. I_L = (('+(b+c)+' × '+v+') − ('+c+' × '+w+')) ÷ '+D+' A ≈ '+fmt(L*1000,' mA')+'.',
   'Substitute in the right-loop equation: I_R = ('+c+' I_L − '+w+') ÷ '+(b+c)+' ≈ '+fmt(R*1000,' mA')+'.',
   'Junction check at A: I_L = I_R + I₃, so I₃ = I_L − I_R ≈ '+fmt(shared*1000,' mA')+'. Then V_A − V_G = '+c+' I₃ ≈ '+fmt(potential,' V')+'. A negative current means flow opposite the stated positive direction.',
   'Requested result: '+fmt(answer,unit)+'.'
  ]};
}
function generate([group,layout,type]){
 const [a,b,c,d]=shuffle(resistor).slice(0,4), v=pick([6,9,12,15,18,24]);
 if(layout==='meshes')return meshes([a,b,c],v,pick([3,5,8,10]),type);
 const rs=layout==='branches'?[a,b,c,d]:layout==='mixed'?[a,b,c]:[a,b];
 const eq=layout==='series'?a+b:layout==='parallel'?par(a,b):layout==='mixed'?a+par(b,c):par(a+b,c+d);
 const total=v/eq, vA=layout==='mixed'?total*par(b,c):layout==='branches'||layout==='series'?v*b/(a+b):0, vB=v*d/(c+d);
 if(type==='junction'){
  const incoming=Number(n(total*1000)),i2=Number(n(vA/b*1000));
  const i3=(Math.round(incoming*1000)-Math.round(i2*1000))/1000;
  return {layout,type,rs,v,unit:' mA',answer:i3,formula:'KCL: I₁ = I₂ + I₃ at the split.',prompt:'At node A, '+n(total*1000)+' mA enters through R₁ and '+n(i2)+' mA leaves through R₂. Use Kirchhoff’s junction law to find the current leaving through R₃, in mA.',steps:['At node A, the current entering through R₁ splits into the two outgoing currents. I₁ = I₂ + I₃.','Subtract: I₃ = '+n(incoming)+' − '+n(i2)+' ≈ '+fmt(i3,' mA')+'.']};
 }
 const steps=layout==='series'?['Add the resistances on the same path: '+a+' + '+b+' = '+fmt(eq,Ω)+'.']
 :layout==='parallel'?['The parallel resistors share both nodes. Rₑq = ('+a+' × '+b+') ÷ ('+a+' + '+b+') = '+fmt(eq,Ω)+'.']
 :layout==='mixed'?['Reduce the two parallel resistors: R₂₃ = ('+b+' × '+c+') ÷ ('+b+' + '+c+') = '+fmt(par(b,c),Ω)+'.','Add R₁ in series: Rₑq = '+a+' + '+n(par(b,c))+' = '+fmt(eq,Ω)+'.']
 :['Add within each branch: R₁ + R₂ = '+fmt(a+b,Ω)+'; R₃ + R₄ = '+fmt(c+d,Ω)+'.','Put those two branch resistances in parallel: ('+(a+b)+' × '+(c+d)+') ÷ ('+(a+b)+' + '+(c+d)+') = '+fmt(eq,Ω)+'.'];
 const source='Apply Ohm’s law to the whole circuit: I = '+v+' ÷ '+n(eq)+' ≈ '+fmt(total*1000,' mA')+'.';
 let ask,unit,answer,choices;
 if(type==='resistance'){ask='Find the equivalent resistance seen by the battery.';unit=Ω;answer=eq;}
 if(type==='current'){ask='Find the total current supplied by the battery.';unit=' mA';answer=total*1000;steps.push(source);}
 if(type==='power'){ask='Find the power supplied by the battery.';unit=' mW';answer=v*total*1000;steps.push(source,'P = VI = '+v+' × '+n(total*1000)+' ≈ '+fmt(answer,unit)+'. Multiplying volts by milliamperes gives milliwatts.');}
 if(type==='branch'){
  const first=pick([true,false]), target=layout==='mixed'?(first?'R₂':'R₃'):(first?'R₂':'R₄'), r=first?b:layout==='mixed'?c:d;
  ask='Find the current through '+target+'.';unit=' mA';
  if(layout==='mixed'){answer=vA/r*1000;steps.push(source,'The voltage across the parallel pair is I × R₂₃ ≈ '+fmt(vA,' V')+'.','Each branch sees that voltage. I through '+target+' = '+n(vA)+' ÷ '+r+' A ≈ '+fmt(answer,unit)+'.');}
  else{const branch=first?a+b:c+d;answer=v/branch*1000;steps.push('This branch has the full battery voltage '+fmt(v,' V')+' and its two resistors share the same current. I = '+v+' ÷ '+branch+' A ≈ '+fmt(answer,unit)+'.');}
 }
 if(type==='voltage-position'){
  const target=pick(ids.slice(0,rs.length)), top=target==='R₁';
  const correct=top?'Red at S, black at A':'Red at A, black at G';
  ask='Which ideal meter connection measures the positive voltage drop across '+target+'?';
  choices=shuffle([correct,top?'Red at A, black at G':'Red at S, black at A',top?'Red at A, black at S':'Red at G, black at A','Insert the voltmeter along the resistor’s branch']);
  answer=correct;steps.splice(0,steps.length,'Place the voltmeter across the two nodes that bound '+target+', not in its current path.','Use red on the higher-potential side and black on the lower-potential side: '+correct+'.');
 }
 if(type==='current-position'){
  const target=pick(ids.slice(0,rs.length)), left=(layout==='parallel'?['R₁']:['R₁','R₂']).includes(target), direction=left?'left':'right';
  const correct='Insert an ammeter in the '+direction+' branch';
  ask='Where should the ideal meter be placed to measure current through '+target+' without including the current in the other branch?';
  choices=shuffle([correct,'Insert an ammeter in the '+(left?'right':'left')+' branch','Insert an ammeter before the split at S','Put a voltmeter across '+target]);
  answer=correct;steps.splice(0,steps.length,'The current entering at S splits between two branches. A meter before the split reads their sum.',layout==='parallel'?'The ammeter goes in series on the '+direction+' branch, along the path through '+target+'.':'Both resistors in the '+direction+' branch have the same current, so the ammeter goes in series anywhere on that branch.');
 }
 if(type==='voltage-reading'){
  const reverse=pick([true,false]), node=layout==='branches'?'B':'G', difference=vA-(node==='B'?vB:0);
  ask='An ideal voltmeter has its red probe at '+(reverse?node:'A')+' and its black probe at '+(reverse?'A':node)+'. What signed reading does it show?';unit=' V';answer=reverse?-difference:difference;
  if(layout==='mixed')steps.push(source,'V at A = I × R₂₃ ≈ '+fmt(vA,unit)+'; G is the 0 V return.');
  else if(layout==='series')steps.push('Use the drop across R₂ to get V at A = '+v+' × '+b+' ÷ ('+a+' + '+b+') ≈ '+fmt(vA,unit)+'. V at G is 0 V.');
  else steps.push('V at A = '+v+' × '+b+' ÷ ('+a+' + '+b+') ≈ '+fmt(vA,unit)+'. V at B = '+v+' × '+d+' ÷ ('+c+' + '+d+') ≈ '+fmt(vB,unit)+'.');
  steps.push('Subtract black from red. Vreading ≈ '+fmt(answer,unit)+'.');
 }
 return {layout,type,rs,v,answer,unit,choices,steps,formula:formulas[type],prompt:ask+(unit?' Give your answer in '+unit.trim()+' (round your final answer to two decimal places).':'')};
}
function drawing(q){
 const paths=[],labels=[];
 const line=(points,role='outline')=>paths.push({points,role});
 const text=(x,y,text)=>labels.push({x,y,text});
 const h=(x1,y,x2)=>line([[x1,y],[x2,y]]);
 const vi=(x,y1,y2)=>line([[x,y1],[x,y2]]);
 const edge=(x,y1,y2,i)=>{
  const mid=(y1+y2)/2;
  vi(x,y1,mid-23);vi(x,mid+23,y2);
  line([[x,mid-23],...Array.from({length:8},(_,j)=>[x+(j%2?-7:7),mid-19+j*5.5]),[x,mid+23]],'accent');
  text(x+48,mid-6,ids[i]);text(x+48,mid+15,q.rs[i]+Ω);
 };
 if(q.layout==='meshes'){
  const source=(x,V)=>{vi(x,60,108);vi(x,140,211);h(x-13,108,x+13);h(x-8,140,x+8);text(x+(x>235?29:-25),127,V+' V');};
  source(55,q.v);source(407,q.w);h(55,211,407);edge(230,60,211,2);
  const topRes=(x0,x1,i)=>{
   const mid=(x0+x1)/2;h(x0,60,mid-26);h(mid+26,60,x1);
   line([[mid-26,60],...Array.from({length:8},(_,j)=>[mid-22+j*6.2,60+(j%2?-7:7)]),[mid+26,60]],'accent');
   text(mid,31,ids[i]+' = '+q.rs[i]+Ω);
  };
  topRes(55,230,0);topRes(230,407,1);
  text(230,43,'A');text(230,232,'G');
  text(124,188,'I_L ↻');
  text(334,188,'I_R ↻');
  return {kind:'figure',paths,labels};
 }
 const railTop={series:245,parallel:340,mixed:245,branches:332}[q.layout];
 const railBottom=q.layout==='mixed'?337:railTop;
 h(52,32,railTop);h(52,208,railBottom);vi(52,32,105);vi(52,137,208);
 h(37,105,67);h(44,137,60);text(20,123,q.v+' V');
 text(railTop+22,36,'S');text(railBottom+22,212,'G');
 if(q.layout==='series'){
  edge(245,32,120,0);edge(245,120,208,1);text(223,122,'A');
 }else if(q.layout==='parallel'){
  edge(195,32,208,0);edge(340,32,208,1);
 }else if(q.layout==='mixed'){
  edge(245,32,111,0);h(170,111,337);edge(170,111,208,1);edge(337,111,208,2);text(225,117,'A');
 }else{
  edge(169,32,120,0);edge(169,120,208,1);edge(332,32,120,2);edge(332,120,208,3);
  text(146,123,'A');text(309,123,'B');
 }
 return {kind:'figure',paths,labels};
}
function renderDiagram(q,d){
 const svg=$('dc-assigned');
 svg.replaceChildren();
 const add=(tag,attrs,content)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(content)e.textContent=content;svg.append(e);};
 add('title',{},title[q.layout]);
 for(const path of d.paths)add('polyline',{points:path.points.map(x=>x.join(',')).join(' '),fill:'none',stroke:path.role==='accent'?'#ffdb92':'#abd1ff','stroke-width':path.role==='accent'?3:2.4,'stroke-linecap':'round','stroke-linejoin':'round'});
 for(const t of d.labels)add('text',{x:t.x,y:t.y,fill:'#f3f7ff','font-size':16,'text-anchor':'middle'},t.text);
}
let current,deck=[],past=[],diagram;
const roundedAnswer=q=>globalThis.FPLAnswerRounding.format(q.answer,2)+q.unit;
function fresh(){
 const topic=$('dc-topic').value;
 if(!deck.length){
  const pool=$('dc-level').value==='4U'?higher:lower;
  if(topic!=='mixed')deck=shuffle(pool.filter(q=>q[0]===topic));
  else deck=shuffle(pool);
 }
 const template=deck.pop();
 for(let i=0;i<30;i++){
  current=generate(template);
  const fp=JSON.stringify([current.type,current.layout,current.rs,current.v,current.w,current.prompt,current.answer]);
  if(!past.includes(fp)||i===29){past=[fp,...past].slice(0,16);break;}
 }
 diagram=drawing(current);renderDiagram(current,diagram);
 if(!current.choices){
  current.prompt=current.prompt.replace(/ \(round your final answer to two decimal places\)(?=\.$)/,'')+' Round only your final answer to two decimal places.';
  current.steps.push('Final answer (two decimal places): '+roundedAnswer(current)+'.');
 }
 $('dc-question').textContent=current.prompt;
 $('dc-response').hidden=!!current.choices;$('dc-response').disabled=!!current.choices;$('dc-response').value='';
 $('dc-options').hidden=!current.choices;$('dc-options').disabled=!current.choices;
 $('dc-options').replaceChildren(new Option('Choose an answer',''),...(current.choices||[]).map(choice=>new Option(choice,choice)));
 $('dc-unit').textContent=current.unit?'('+current.unit.trim()+')':'';
 $('dc-feedback').textContent='';$('dc-work').open=false;
 $('dc-steps').replaceChildren(...current.steps.map(step=>{const li=document.createElement('li');li.textContent=step;return li;}));
}
function setMode(quiz){
 $('dc-quiz').hidden=!quiz;
 $('dc-explore').hidden=quiz;
 $('dc-quiz-toggle').setAttribute('aria-pressed',String(quiz));
 $('dc-explore-toggle').setAttribute('aria-pressed',String(!quiz));
 if(quiz&&!current)resetCourse();
}
$('dc-quiz-toggle').addEventListener('click',()=>setMode(true));
$('dc-explore-toggle').addEventListener('click',()=>setMode(false));
$('dc-next').addEventListener('click',fresh);
$('dc-topic').addEventListener('change',()=>{deck=[];fresh();});
function resetCourse(){
 const is4=$('dc-level').value==='4U';
 $('dc-kirchhoff-reference').hidden=!is4;
 for(const opt of $('dc-topic').options){const unavailable=is4?opt.value==='basics':['networks','kirchhoff'].includes(opt.value);opt.hidden=opt.disabled=unavailable;}
 $('dc-topic').value='mixed';deck=[];fresh();
}
$('dc-level').addEventListener('change',resetCourse);
if(drillsOnly)resetCourse();
$('dc-answer').addEventListener('submit',ev=>{
 ev.preventDefault();if(!current||$('dc-quiz').hidden)return;
 const value=current.choices?$('dc-options').value:$('dc-response').value.trim().replace(/−/g,'-');
 const numeric=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value)?Number(value):NaN;
 if(!value||(!current.choices&&!Number.isFinite(numeric))){$('dc-feedback').textContent=current.choices?'Choose one answer.':'Enter a number without units.';return;}
 const correct=current.choices?value===current.answer:globalThis.FPLAnswerRounding.matches(numeric,current.answer,2);
 $('dc-feedback').textContent=correct?'Correct.':'Not quite. Try again or open the worked solution.';
 const givens=title[current.layout]+(current.w?'; left supply '+current.v+' V and right supply '+current.w+' V; ':'; supply '+current.v+' V; ')+current.rs.map((r,i)=>ids[i]+' = '+r+Ω).join(', ')+'. ';
 globalThis.FPLTrackCheck?.('quiz',current,correct,{prompt:givens+current.prompt,formula:current.formula,answer:value,correctAnswer:current.choices?current.answer:roundedAnswer(current),solution:current.steps.join('\n'),diagram});
});
})();
