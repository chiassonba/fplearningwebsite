(() => {
'use strict';
const G=9.81, roles=['A','B','C'], NS='http://www.w3.org/2000/svg';
const pick=a=>a[Math.floor(Math.random()*a.length)];
const range=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=range(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
const clean=x=>Math.abs(x)<1e-10?0:x;
const sign=x=>clean(x)>0?'downward':clean(x)<0?'upward':'at rest';
const topologies={
 simple:{title:'One fixed pulley',count:2,constraint:'aA + aB = 0',scene:'A lab group hangs two masses over an ideal bench pulley.'},
 redirect:{title:'Two fixed pulleys and a linked load',count:3,constraint:'aA + aB = 0; aC = aA',scene:'A theatre rig routes the main rope over two ceiling pulleys. A third load C hangs below A on a short separate cord.'},
 movable:{title:'One fixed and one movable pulley',count:2,constraint:'aA + 2aB = 0',scene:'A workshop hoist anchors one end of the main rope at the ceiling. The rope loops under a moving pulley carrying crate B, then over a fixed pulley to counterweight A.'},
 compound:{title:'Compound Atwood: two ropes and three masses',count:3,constraint:'2aA + aB + aC = 0',scene:'In a mechanics demo, upper rope 1 holds counterweight A and the axle of a movable pulley. A second rope passes over that movable pulley with loads B and C on its two ends.'}
};
const focusTypes=[
 ['mixed','Mixed practice'],['simple','One fixed pulley (warm-up)'],['redirect','Two fixed pulleys and linked load'],
 ['movable','Fixed + movable: mechanical advantage'],['compound','Compound Atwood: three masses'],
 ['inverse','Find a missing mass'],['motion','Motion after release'],['balance','Balance and zero acceleration']
];
function model(q){
 const [A,B,C]=q.m;
 let t1,t2,a;
 if(q.type==='simple'){
  t1=2*G/(1/A+1/B);
  a=[G-t1/A,G-t1/B];
 }else if(q.type==='redirect'){
  t1=2*G/(1/(A+C)+1/B);
  a=[G-t1/(A+C),G-t1/B,G-t1/(A+C)];
  t2=C*(G-a[2]);
 }else if(q.type==='movable'){
  t1=3*G/(1/A+4/B);
  t2=2*t1;
  a=[G-t1/A,G-t2/B];
 }else{
  t2=4*G/(4/A+1/B+1/C);
  t1=2*t2;
  a=[G-t1/A,G-t2/B,G-t2/C];
 }
 return {t1,t2,a:a.map(clean),pulley: q.type==='compound'?clean(-a[0]):q.type==='movable'?clean(a[1]):0};
}
const formulas={
 simple:'Block A: mA·g − T₁ = mA·aA. Block B: mB·g − T₁ = mB·aB.',
 redirect:'Treat A and C together: (mA + mC)g − T₁ = (mA + mC)aA. For B: mB·g − T₁ = mB·aB. For C: mC·g − T₂ = mC·aC.',
 movable:'For A: mA·g − T₁ = mA·aA. For B: mB·g − T₂ = mB·aB. For the light movable pulley, ΣF = 0.',
 compound:'For A: mA·g − T₁ = mA·aA. For B and C: m·g − T₂ = m·a. For the light movable pulley, ΣF = 0.'
};
const tensionFormula={
 simple:'T₁ = 2g / (1/mA + 1/mB)',
 redirect:'T₁ = 2g / (1/(mA + mC) + 1/mB)',
 movable:'T₁ = 3g / (1/mA + 4/mB)',
 compound:'T₂ = 4g / (4/mA + 1/mB + 1/mC)'
};
function generate(type,kind,style,sci){
 let m=Array.from({length:topologies[type].count},()=>range(12,160)/10);
 if(kind==='balance'){
  const n=range(20,80)/10;
  m=type==='simple'?[n,n]:type==='redirect'?[2*n,3*n,n]:type==='movable'?[n,2*n]:
    pick([[2*n,n,n],[4*n,n,n/2],[4*n,n/2,n]]);
 }
 if(sci){
   const scale=pick([.01,.1,10,100]); m=m.map(x=>x*scale);
 }
 const q={type,m,kind,style,sci};
 q.r=model(q);
 if(kind==='inverse'){
  q.time=null; q.hidden=0;
  q.target='mass';q.expected=m[0];q.unit='kg';
  q.prompt='Use the measured rope tension to calculate the missing mass of block A.';
  if(style==='theory'){
   q.target='inverse-theory';q.unit='';q.expected='Use the rope-length constraint and Newton’s second law';
   q.options=shuffle([q.expected,'Set every rope tension equal to the weight of A','Assume all blocks have the same acceleration','Add all the masses and divide by gravity']);
   q.prompt='Which method can you use to infer the mass of block A from this measurement?';
  }
 }else if(kind==='motion'&&style!=='theory'){
  q.block=range(0,m.length-1);q.time=range(4,14)/10;
  q.target=pick(['velocity','displacement']);q.expected=q.r.a[q.block]*(q.target==='velocity'?q.time:q.time**2/2);
  q.unit=q.target==='velocity'?'m/s':'m';
  q.prompt='Find the signed '+q.target+' of block '+roles[q.block]+' after '+format(q.time,sci)+' s. Use a negative sign for upward.';
 }else if(style==='theory'){
  if((type==='movable'||type==='compound')&&kind!=='balance'&&Math.random()<.4){
    q.target='relation';q.unit='';q.expected=type==='movable'?'T₂ = 2T₁':'T₁ = 2T₂';
    q.options=shuffle(['T₂ = 2T₁','T₁ = 2T₂','T₁ = T₂','The tension ratio depends on the masses']);
    q.prompt='Which relation between the rope tensions follows from the ideal movable pulley?';
  }else{
    q.block=range(0,m.length-1);q.target='direction';q.unit='';q.expected=sign(q.r.a[q.block]);
    q.options=shuffle(['upward','downward','at rest']);
    q.prompt='When released, which way does block '+roles[q.block]+' start to move, or does it stay at rest?';
  }
 }else{
  q.block=range(0,m.length-1);
  q.target=pick(type==='simple'?['acceleration','t1']:['acceleration','t1','t2',...(type==='compound'?['pulley']:[])]);
  q.expected=q.target==='acceleration'?q.r.a[q.block]:q.target==='pulley'?q.r.pulley:q.r[q.target];
  q.unit=q.target==='acceleration'||q.target==='pulley'?'m/s²':'N';
  const needDirection=q.target==='acceleration'||q.target==='pulley';
  q.prompt=q.target==='acceleration'?'Find the signed acceleration of block '+roles[q.block]+'.':q.target==='pulley'?'Find the signed acceleration of the movable pulley.':'Calculate the tension '+(q.target==='t1'?'T₁ in rope 1.':'T₂ in '+(type==='compound'?'rope 2.':'the short cord.'));
  if(needDirection)q.prompt+=' Use a negative sign for upward.';
 }
 return q;
}
function format(x,sci,precision=5){
 if(!clean(x))return '0';
 if(sci){
   const [n,e]=x.toExponential(precision-1).split('e');
   const supers={'-':'⁻','+':'⁺',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'};
   return Number(n)+' × 10'+[...String(Number(e))].map(d=>supers[d]).join('');
 }
 return String(Number(x.toPrecision(precision)));
}
function answerValue(text){
 const digits='⁰¹²³⁴⁵⁶⁷⁸⁹';
 const s=text.trim().replace(/([×*·]\s*10)\s*([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,b,e)=>b+'^'+[...e].map(d=>d==='⁻'?'-':d==='⁺'?'+':digits.indexOf(d)).join('')).replace(/−/g,'-').replace(/[×*·]\s*10\s*\^\s*/g,'e').replace(/\s+/g,'');
 return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s)?Number(s):NaN;
}
function detail(q){
 const f=(x,u)=>format(x,q.sci)+' '+u,[A,B,C]=q.m,r=q.r;
 const parts=['Set downward positive for every block. Along that axis, gravity has component mg cos 0° = +mg; each upward force has component T cos 180° = −T. The horizontal components are zero.'];
 if(q.type==='simple')parts.push('Rope 1 has fixed length, so aA + aB = 0. Add the two Newton equations after using that constraint.');
 if(q.type==='redirect')parts.push('Both ceiling pulleys are fixed: they only redirect rope 1. Its length gives aA + aB = 0. The short cord stays taut, so aC = aA. Combine A and C to find T₁, then use C alone to find T₂.');
 if(q.type==='movable')parts.push('When the axle and B move down, two spans of rope 1 grow by the same amount. Thus aA + 2aB = 0. Two spans pull up on the massless moving pulley; the short cord pulls down. Balance that pulley: T₂ = 2T₁.');
 if(q.type==='compound')parts.push('Rope 1 gives aA + aP = 0, where aP is the axle acceleration. Rope 2 gives (aB − aP) + (aC − aP) = 0. Eliminating aP gives 2aA + aB + aC = 0. Balance forces on the light pulley: T₁ = 2T₂.');
 if(q.target==='mass'||q.target==='inverse-theory'){
  const sensed=q.type==='compound'?'T₂':'T₁';
  const described=q.type==='simple'?'2g/T₁ − 1/mB':
     q.type==='redirect'?'1/(2g/T₁ − 1/mB) − mC':
     q.type==='movable'?'1/(3g/T₁ − 4/mB)':
     '4/(4g/T₂ − 1/mB − 1/mC)';
  parts.push('Solve '+tensionFormula[q.type]+' for the unknown mass. Given '+sensed+' = '+f(r[q.type==='compound'?'t2':'t1'],'N')+'.');
  parts.push(q.type==='simple'?'mA = 1/('+described+') = '+f(A,'kg')+'.':'mA = '+described+' = '+f(A,'kg')+'.');
 }else {
  const sub=q.type==='simple'?'/ (1/'+format(A,q.sci)+' + 1/'+format(B,q.sci)+')':
    q.type==='redirect'?'/ (1/('+format(A,q.sci)+' + '+format(C,q.sci)+') + 1/'+format(B,q.sci)+')':
    q.type==='movable'?'/ (1/'+format(A,q.sci)+' + 4/'+format(B,q.sci)+')':
    '/ (4/'+format(A,q.sci)+' + 1/'+format(B,q.sci)+' + 1/'+format(C,q.sci)+')';
  const mult=q.type==='movable'?3:q.type==='compound'?4:2;
  const mainT=q.type==='compound'?'T₂':'T₁';
  parts.push(tensionFormula[q.type]+' = ('+mult+' × '+G+') '+sub+' = '+f(r[q.type==='compound'?'t2':'t1'],'N')+'.');
  if(q.type==='compound')parts.push('T₁ = 2T₂ = '+f(r.t1,'N')+'.');
  if(q.type==='movable')parts.push('T₂ = 2T₁ = '+f(r.t2,'N')+'.');
  if(q.type==='redirect')parts.push('For the linked A and C, aA = aC = g − T₁/(mA + mC) = '+f(r.a[2],'m/s²')+'. For C alone: T₂ = mC(g − aC) = '+f(r.t2,'N')+'.');
  parts.push('Substitute the tensions into ΣF = ma: '+r.a.map((a,i)=>'a'+roles[i]+' = '+f(a,'m/s²')+' ('+sign(a)+')').join('; ')+'.');
  if(q.target==='pulley')parts.push('aP = −aA = '+f(r.pulley,'m/s²')+'.');
  if(q.target==='velocity'||q.target==='displacement')parts.push((q.target==='velocity'?'v = at':'Δy = ½at²')+' from rest, using a'+roles[q.block]+' = '+f(r.a[q.block],'m/s²')+' and t = '+f(q.time,'s')+'.');
 }
 return parts;
}

function geometry(q){
 const paths=[],labels=[],disc=[], roles=['A','B','C'],type=q.type;
 const add=(points,role='outline',closed=false)=>paths.push({points,role,closed});
 const text=(x,y,text)=>labels.push({x,y,text});
 const pulley=(x,y,r,name)=>{
  disc.push({x,y,r}); text(x,y+1,name);
  add(Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16)]),'outline',true);
 };
 const arc=(x,y,r,where)=>Array.from({length:21},(_,i)=>{
  const th=where==='top'?Math.PI+i*Math.PI/20:Math.PI-i*Math.PI/20;
  return [x+r*Math.cos(th),y+r*Math.sin(th)];
 });
 const box=(x,y,i)=>{
  add([[x-32,y],[x+32,y],[x+32,y+35],[x-32,y+35]],'given',true);
  text(x,y+18,roles[i]+(q.hidden===i?'  ?':''));
 };
 const mark=(x,y,which)=>text(x,y,which);
 const main='accent', second='secondary';
 if(type==='simple'){
  pulley(245,93,48,'F');
  add([[197,234],[197,93],...arc(245,93,48,'top'),[293,195]],main);
  add([[245,44],[245,25]]);box(197,234,0);box(293,195,1);mark(160,148,'T₁');mark(327,145,'T₁');
 }else if(type==='redirect'){
  pulley(146,80,34,'F₁');pulley(361,80,34,'F₂');
  add([[112,161],[112,80],...arc(146,80,34,'top').slice(0,11),...arc(361,80,34,'top').slice(10),[395,213]],main);
  add([[146,22],[146,44]]);add([[361,22],[361,44]]);
  box(112,161,0);box(395,213,1);box(112,251,2);
  add([[112,196],[112,251]],second);mark(72,126,'T₁');mark(432,130,'T₁');mark(73,225,'T₂');
 }else if(type==='movable'){
  pulley(186,82,39,'F');pulley(266,181,41,'P');
  add([[147,217],[147,82],...arc(186,82,39,'top'),[225,181],...arc(266,181,41,'bottom'),[307,29]],main);
  add([[186,40],[186,23]]);add([[287,28],[327,28]]);
  add([[266,193],[266,237]],'outline');
  add([[266,237],[266,262]],second);
  box(147,217,0);box(266,262,1);mark(110,149,'T₁');mark(201,148,'T₁');mark(337,134,'T₁');mark(302,248,'T₂');
 }else{
  pulley(226,78,41,'F');pulley(267,173,44,'P');
  add([[185,172],[185,78],...arc(226,78,41,'top'),[267,116]],main);
  add([[267,116],[267,159]],'outline');
  add([[223,263],[223,173],...arc(267,173,44,'top'),[311,230]],second);
  add([[226,36],[226,23]]);
  box(185,172,0);box(223,263,1);box(311,230,2);
  mark(148,130,'T₁');mark(300,103,'T₁');mark(197,245,'T₂');mark(352,184,'T₂');
 }
 add([[463,96],[463,147],[455,136],[463,147],[471,136]],'guide');text(463,76,'+ down');
 return {paths,labels,disc,kind:'chart'};
}
function svgNode(root,tag,attr={},text){
 const node=document.createElementNS(NS,tag);
 for(const [k,v] of Object.entries(attr))node.setAttribute(k,v);
 if(text!==undefined)node.textContent=text;
 root.append(node);return node;
}
function setup(svg,q,d){
 svg.replaceChildren();
 svg.setAttribute('viewBox','0 0 530 322');
 svg.setAttribute('aria-label',topologies[q.type].title+'. T₁ labels rope 1; T₂ labels the second rope or cord, when present. Down is positive.');
 for(const o of d.disc)svgNode(svg,'circle',{cx:o.x,cy:o.y,r:o.r,fill:'#112237'});
 for(const p of d.paths){
  const colour={accent:'#91eed6',secondary:'#ffd17f',given:'#adcbe4',outline:'#adcbe4',guide:'#acd2ff'}[p.role];
  svgNode(svg,p.closed?'polygon':'polyline',{points:p.points.map(x=>x.join(',')).join(' '),stroke:colour,'stroke-width':p.role==='accent'||p.role==='secondary'?3.5:1.7,fill:p.role==='given'?'#223f58':'none','stroke-linecap':'round','stroke-linejoin':'round',...(p.role==='secondary'?{'stroke-dasharray':'7 4'}:{})});
 }
 for(const p of d.labels)svgNode(svg,'text',{x:p.x,y:p.y,'text-anchor':'middle','dominant-baseline':'middle',fill:'#eef6ff','font-size':18,'font-weight':600},p.text);
}
function freeBody(name,arrows){
 const fig=document.createElement('figure'),s=svgNode(fig,'svg',{viewBox:'0 0 230 142',role:'img','aria-label':name+': '+arrows.map(([a,down])=>a+' '+(down?'downward':'upward')).join('; ')});
 const sides={false:arrows.filter(x=>!x[1]).length,true:arrows.filter(x=>x[1]).length}, taken={false:0,true:0};
 const wide=sides.false>1||sides.true>1;
 if(wide)svgNode(s,'rect',{x:88,y:69,width:56,height:8,rx:4,fill:'#f6faff'});
 else svgNode(s,'circle',{cx:116,cy:73,r:6,fill:'#f6faff'});
 arrows.forEach(([name,down])=>{
  const x=116+44*(taken[down]++-(sides[down]-1)/2), y=down?113:34, c=down?'#ffd17f':'#91eed6';
  svgNode(s,'polyline',{class:'force-vector',points:`${x},73 ${x},${y} ${x-5},${y+(down?-8:8)} ${x},${y} ${x+5},${y+(down?-8:8)}`,fill:'none',stroke:c,'stroke-width':2.7,'stroke-linejoin':'round'});
  svgNode(s,'text',{x,y:y+(down?18:-13),fill:'#f3f7ff','text-anchor':'middle','font-size':17},name);
 });
 const cap=document.createElement('figcaption');cap.textContent=name;fig.append(cap);return fig;
}
function fbd(container,q){
 const cards=q.m.map((_,i)=>{
  const isRedirectA=q.type==='redirect'&&i===0;
  const t=i===0||q.type==='simple'||(q.type==='redirect'&&i===1)?'T₁':'T₂';
  return freeBody('Block '+roles[i],[[t,false],['Fg',true],...(isRedirectA?[['T₂',true]]:[])]);
 });
 if(q.type==='movable')cards.push(freeBody('Movable pulley P',[['T₁',false],['T₁',false],['T₂',true]]));
 if(q.type==='compound')cards.push(freeBody('Movable pulley P',[['T₁',false],['T₂',true],['T₂',true]]));
 container.replaceChildren(...cards);
}

// Page controller
const $=id=>document.getElementById(id);
const focus=$('force-focus'), style=$('force-category'), sci=$('force-sci'), choice=$('force-choice'), input=$('force-response');
focus.replaceChildren(...focusTypes.map(([v,t])=>new Option(t,v)));
let q,d,quiz=false,turn=0,bag=[],recent=[],previousType;
const programs=[
 ['redirect','redirect'],['movable','movable'],['compound','compound'],
 ['compound','inverse'],['movable','motion'],['compound','balance'],
 ['redirect','inverse'],['compound','motion'],['simple','simple'],
 ['movable','inverse'],['redirect','balance'],['movable','balance']
];
let queue=[];
function nextSetup(){
 const v=focus.value;
 if(v==='mixed'){
  if(!queue.length)queue=shuffle(programs);
  if(queue[0][0]===previousType){const i=queue.findIndex(x=>x[0]!==previousType);if(i>0)[queue[0],queue[i]]=[queue[i],queue[0]];}
  return queue.shift();
 }
 if(v==='balance')return [pick(Object.keys(topologies)),v];
 if(v==='motion'||v==='inverse')return [pick(['redirect','movable','compound','simple']),v];
 return [v,v];
}
function fresh(){
 const [type,kind]=nextSetup();
 previousType=type;
 if(!bag.length)bag=shuffle(['application','application','application','application','application','algebra','algebra','algebra','theory','theory']);
 const present=style.value==='mixed'?bag.pop():style.value;
 for(let i=0;i<12;i++){
  q=generate(type,kind,present,sci.checked);
  const sig=JSON.stringify([q.type,q.kind,q.m,q.target,q.block]);
  if(!recent.includes(sig)){recent=[sig,...recent].slice(0,30);break;}
 }
 d=geometry(q); turn++;
 const f=(x,u)=>format(x,q.sci)+' '+u;
 $('force-kind').textContent=topologies[type].title+(kind==='inverse'?' · Missing mass':kind==='motion'?' · Motion':kind==='balance'?' · Balance':'');
 $('force-category-tag').textContent=({application:'Application',algebra:'Algebra',theory:'Theory'})[q.style];
 $('force-story').textContent=topologies[type].scene;
 const facts=q.m.map((m,i)=>'Block '+roles[i]+': '+(q.hidden===i?'unknown mass':f(m,'kg')));
 if(q.hidden===0)facts.push('Measured '+(type==='compound'?'T₂: '+f(q.r.t2,'N'):'T₁: '+f(q.r.t1,'N'))+'.');
 facts.push('Initially at rest. Massless, inextensible cords; ideal pulleys; no stops reached. Use g = '+G+' m/s².');
 $('force-facts').replaceChildren(...facts.map(s=>{const li=document.createElement('li');li.textContent=s;return li;}));
 $('force-direction').textContent='Downward is positive for every object. F = fixed pulley; P = movable pulley.';
 $('force-task').textContent=q.prompt;
 $('force-unit').textContent=q.unit;
 $('force-precision').hidden=!!q.options;
 $('atwood-formulas').textContent='ΣF = ma. '+formulas[type];
 $('atwood-constraint').textContent='Fixed rope length: '+topologies[type].constraint+(type==='compound'?' (aP = −aA).':'.');
 input.value=''; input.hidden=!!q.options;choice.hidden=!q.options;
 if(q.options){const start=new Option('Choose an answer','');start.disabled=true;choice.replaceChildren(start,...q.options.map(x=>new Option(x,x)));choice.value='';}
 $('force-feedback').textContent='';
 $('force-form').hidden=!quiz;
 setup($('force-diagram'),q,d); fbd($('force-bodies'),q);
 $('force-work').replaceChildren(...detail(q).map(s=>{const li=document.createElement('li');li.textContent=s;return li;}));
 $('force-answer-display').textContent='Answer: '+(q.options?q.expected:FPLAnswerRounding.formatSignificant(q.expected,3)+' '+q.unit);
 $('force-solution').open=false;
}
$('force-form').addEventListener('submit',e=>{
 e.preventDefault();if(!quiz)return;
 const raw=q.options?choice.value:input.value, number=q.options?null:answerValue(raw);
 const feedback=$('force-feedback');
 if(!raw||(!q.options&&!Number.isFinite(number))){feedback.dataset.state='wrong';feedback.textContent=q.options?'Choose an answer.':'Enter a signed number, without units.';return;}
 const pass=q.options?raw===q.expected:FPLAnswerRounding.matchesSignificant(number,q.expected,3);
 feedback.dataset.state=pass?'right':'wrong';feedback.textContent=pass?'Correct.':'Not quite. Check the signs and which strands share a tension.';
 const {kind,paths,labels}=d;
 globalThis.FPLTrackCheck?.('quiz',{type:q.type,task:q.kind,target:q.target,block:q.block,masses:q.m,turn},pass,{
  prompt:[$('force-story').textContent,...Array.from($('force-facts').children).map(x=>x.textContent),q.prompt].join(' '),
  formula:$('atwood-formulas').textContent+' '+$('atwood-constraint').textContent,
  answer:raw,correctAnswer:$('force-answer-display').textContent.slice(8),solution:detail(q).join('\n'),diagram:{kind,paths,labels}});
});
$('force-quiz-toggle').addEventListener('click',()=>{quiz=!quiz;$('force-quiz-toggle').setAttribute('aria-pressed',String(quiz));$('force-quiz-toggle').textContent=quiz?'Exit quiz mode':'Quiz mode';$('force-new').textContent=quiz?'New problem':'New example';$('force-form').hidden=!quiz;$('force-solution').open=false;});
$('force-new').addEventListener('click',fresh);
focus.addEventListener('change',()=>{queue=[];fresh();});
style.addEventListener('change',()=>{bag=[];fresh();});
sci.addEventListener('change',fresh);
const modal=$('atwood-dialog');
$('atwood-enlarge').addEventListener('click',()=>{
 $('atwood-large-figure').replaceChildren($('force-diagram').cloneNode(true));
 $('atwood-large-figure').firstChild.removeAttribute('id');
 modal.showModal();
});
$('atwood-close').addEventListener('click',()=>modal.close());
modal.addEventListener('close',()=>$('atwood-large-figure').replaceChildren());
fresh();
})();
