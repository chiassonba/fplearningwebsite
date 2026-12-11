'use strict';
(() => {
const id=x=>document.getElementById('nf-'+x), put=(x,s)=>{id(x).textContent=s};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[rnd(0,a.length-1)], sign=()=>pick([-1,1]);
const zero=n=>Math.abs(n)<1e-11?0:n;
const base=['force','mass','accel','sum','balance'];
const kinds={force:'Find net force',mass:'Find mass',accel:'Find acceleration',sum:'Add two horizontal forces',balance:'Find a balancing force',vector:'Add two angled forces'};
let quiz=false, problem=null, last='', bag=[];
let forcePair3U=[18,-10], forcePair4U=null, previous4U=false;
const advanced=()=>id('course').value==='4u', sci=()=>id('scientific').checked;
function fmt(n) {
  n=zero(n);
  if(!n)return '0';
  const plain=x=>String(Number(x.toPrecision(5))).replace(/-/g,'−');
  if(!sci())return plain(n);
  const [m,e]=n.toExponential(4).split('e');
  return plain(Number(m))+' × 10'+[...String(Number(e))].map(c=>({'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'}[c])).join('');
}
const signed=(n,u)=>fmt(n)+' '+u+(n!==0?' ('+(n>0?'right':'left')+')':'');
const term=n=>'('+fmt(n)+')';
const components=(f,t)=>[zero(f*Math.cos(t*Math.PI/180)),zero(f*Math.sin(t*Math.PI/180))];
const showComponents=(label,m,angle,cx,cy)=>label+': Fₓ = '+fmt(m)+' cos('+angle+'°) = '+fmt(cx)+' N; Fᵧ = '+fmt(m)+' sin('+angle+'°) = '+fmt(cy)+' N.';
const vectorSum=(f,a,g,b)=>{const [x,y]=components(f,a),[u,v]=components(g,b);return [zero(x+u),zero(y+v)]};
const shift=(x,y)=>[260+x,124-y];
const blue='#145596', red='#af304b', green='#1b7058', ink='#193551';
const line=(x,y,u,v,color,w=2,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-dasharray="'+dash+'"/>';
const svgText=(x,y,s,c=ink,a='middle',size=20)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+a+'" font-family="system-ui,sans-serif" font-size="'+size+'" font-weight="700">'+s+'</text>';
function arrow(x,y,u,v,col){
 const a=Math.atan2(v-y,u-x), b=12;
 const p=[u-b*Math.cos(a+.52),v-b*Math.sin(a+.52)],q=[u-b*Math.cos(a-.52),v-b*Math.sin(a-.52)];
 return line(x,y,u,v,col,4)+'<path d="M '+p.join(' ')+' L '+u+' '+v+' L '+q.join(' ')+'" fill="none" stroke="'+col+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
}
function sketch(rows,opt={}){
 const top=opt.top, m=opt.mass;
 let s, foot, explain;
 if(top){
  s=line(80,124,440,124,'#8399ad',2,'6 5')+line(260,28,260,222,'#8399ad',2,'6 5')+svgText(460,130,'+x')+svgText(260,22,'+y');
  s+=svgText(260,323,'Normal: out of page · Weight: into page',ink,'middle',17);
  s+='<rect x="239" y="105" width="42" height="38" rx="6" fill="#d5e7fb" stroke="#557ca3" stroke-width="2"/>';
  const max=Math.max(1e-9,...rows.map(r=>r.f));
  rows.forEach(({f,t,label,col},i)=>{
   const [x,y]=components(Math.min(85,52+35*f/max),t),[u,v]=shift(x,y);
   if(f!==0)s+=arrow(260,124,u,v,col);
   s+=svgText(i===0?136:384,255,label,col)+svgText(i===0?136:384,279,fmt(f)+' N at '+t+'°',col,'middle',18);
  });
  if(opt.result){
   const [x,y]=opt.result, result=Math.hypot(x,y);
   if(result>1e-11){const length=99; const u=260+length*x/result,v=124-length*y/result;s+=arrow(260,124,u,v,green);}
  }
  foot='Top view of the isolated block. The normal force and weight act perpendicular to this view and balance. Angles are measured counterclockwise from +x. Arrows show direction and are not drawn to scale.'+(opt.result?' Green shows the net force.':'');
  explain=rows.map(r=>r.label+' is '+fmt(r.f)+' newtons at '+r.t+' degrees').join('; ')+'.';
 } else {
  s='<rect x="224" y="137" width="72" height="78" rx="8" fill="#dceeff" stroke="#557ca3" stroke-width="3"/>'+
  svgText(260,185,m==null?'Block':fmt(m)+' kg',ink,'middle',16)+
  svgText(81,35,'− Left',ink,'middle',19)+svgText(439,35,'+ Right',ink,'middle',19)+
  arrow(260,137,260,67,ink)+svgText(260,55,'Fₙ: normal',ink,'middle',19)+
  arrow(260,215,260,285,ink)+svgText(260,307,'F𝓰: weight',ink,'middle',19);
  const known=rows.filter(r=>r.f!=null);
  const max=Math.max(1e-9,...known.map(r=>Math.abs(r.f)));
  rows.forEach(({f,label,col},i)=>{
   const y=153+i*47, span=Math.abs(f||0),tx=f===null||f===0?(i===0?104:416):f>0?401:119;
   if(span){const x=f>0?296:224, length=60+104*span/max;s+=arrow(x,y,x+Math.sign(f)*length,y,col);}
   const labelY=f===0||f===null?320:y-10;
   s+=svgText(tx,labelY,label+(f==null?'?':': '+fmt(span)+' N'),col,'middle',18);
  });
  if(opt.result!=null){
   const x=Number(opt.result);
   if(x)s+=arrow(260,329,260+Math.sign(x)*126,329,green);
   s+=svgText(260,356,'Net: '+fmt(Math.abs(x))+' N'+(x===0?' (balanced)':x>0?' right':' left'),green,'middle',18);
  }
  foot='Free-body diagram of the isolated block. The normal force and weight balance vertically. Arrow lengths are schematic.';
  explain=rows.map(r=>r.label+': '+(r.f==null?'unknown':signed(r.f,'N'))).join('; ')+'.';
 }
 id('diagram').innerHTML=s;
 put('svg-desc',explain+' '+foot);put('caption',foot);
 put('visual-title',top?'Force diagram: top view':'Free-body diagram');
}
const row=(f,label,col=blue,t)=>({f,label,col,t});
function generate(kind) {
 const fUnit=sci()?pick([.0001,.001,.01,10,100,1000]):1;
 const mUnit=sci()?pick([.001,.01,1,10,100]):1;
 const m=rnd(2,26)*.5*mUnit;
 const a=rnd(1,44)*.25*(fUnit/mUnit)*sign();
 const total=m*a;
 const round=x=>Number(x.toPrecision(11));
 const f1=rnd(1,60)*.5*fUnit*sign();
 const f2=(rnd(1,7)===1?-f1:rnd(1,60)*.5*fUnit*sign());
 const prefix='A block is on a frictionless horizontal surface. ';
 let question='',steps=[],value,unit='N',rows=[],mass=m,top=false;
 switch(kind){
  case 'force':
   question=prefix+'Its mass is '+fmt(m)+' kg and its acceleration is '+signed(a,'m/s²')+'. What is its signed net force?';
   value=total;rows=[row(null,'Fₐ')];
   steps=['Use Newton’s second law: Fₙₑₜ = ma.', 'Substitute: Fₙₑₜ = '+fmt(m)+' kg × '+term(a)+' m/s².', 'The net force is '+signed(value,'N')+'.'];break;
  case 'mass':
   question=prefix+'Its single applied horizontal force is '+signed(total,'N')+' and its acceleration is '+signed(a,'m/s²')+'. What is its mass?';
   value=m;mass=null;unit='kg';rows=[row(total,'Fₐ')];
   steps=['Rearrange Fₙₑₜ = ma to get m = Fₙₑₜ ÷ a.', 'Substitute: m = '+term(total)+' N ÷ '+term(a)+' m/s².', 'The mass is '+fmt(value)+' kg. A mass is not a direction.'];break;
  case 'accel':
   question=prefix+'Its mass is '+fmt(m)+' kg and the single applied horizontal force is '+signed(total,'N')+'. What is its signed acceleration?';
   value=a;unit='m/s²';rows=[row(total,'Fₐ')];
   steps=['Rearrange Fₙₑₜ = ma to get a = Fₙₑₜ ÷ m.', 'Substitute: a = '+term(total)+' N ÷ '+fmt(m)+' kg.', 'The acceleration is '+signed(value,unit)+'.'];break;
  case 'sum':
   question=prefix+'Force 1 is '+signed(f1,'N')+' and force 2 is '+signed(f2,'N')+'. What is the signed net force?';
   value=f1+f2;mass=null;rows=[row(f1,'F₁'),row(f2,'F₂',red)];
   steps=['Choose right as positive and left as negative.', 'Add: Fₙₑₜ = '+term(f1)+' N + '+term(f2)+' N.', 'The net force is '+signed(value,'N')+'.'+(value===0?' The two forces are balanced.':'')];break;
  case 'balance':
   question=prefix+'Force 1 is '+signed(f1,'N')+'. What signed force must be added to keep the acceleration zero?';
   value=-f1;mass=null;rows=[row(f1,'F₁'),row(null,'F₂',red)];
   steps=['Zero acceleration requires zero net force.', 'Write '+term(f1)+' N + F₂ = 0 N and isolate F₂.', 'Force 2 must be '+signed(value,'N')+'.'];break;
  case 'vector':{
   const angles=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330];
   const t=pick(angles),w=pick(angles.filter(y=>y!==t&&(y+180)%360!==t));
   const g=Math.abs(f1),h=Math.abs(f2), what=pick(['x-component','y-component','magnitude']);
   const [x,y]=vectorSum(g,t,h,w), [gx,gy]=components(g,t), [hx,hy]=components(h,w);
   value=what==='magnitude'?Math.hypot(x,y):what==='x-component'?x:y;
   question='Viewed from above, two forces act on a block on a frictionless horizontal surface. Force 1 is '+fmt(g)+' N at '+t+'°, and force 2 is '+fmt(h)+' N at '+w+'°. Find the '+what+' of the net force.';
   rows=[row(g,'F₁',blue,t),row(h,'F₂',red,w)];mass=null;top=true;
   steps=['Resolve both forces along the axes: Fₓ = F cos θ and Fᵧ = F sin θ.', showComponents('Force 1',g,t,gx,gy),showComponents('Force 2',h,w,hx,hy),'Add signed components: Fₓ = '+term(gx)+' + '+term(hx)+' = '+fmt(x)+' N; Fᵧ = '+term(gy)+' + '+term(hy)+' = '+fmt(y)+' N.',what==='magnitude'?'Use √(Fₓ² + Fᵧ²). The magnitude is '+fmt(value)+' N.':'The '+what+' of the net force is '+fmt(value)+' N.'];break;
  }
 }
 if(advanced()&&!top&&kind!=='force'){
  const known=rows.filter(r=>r.f!=null).map(r=>showComponents(r.label,Math.abs(r.f),r.f<0?180:0,r.f,0));
  steps.splice(kind==='sum'?1:0,0,...known);
 } else if(advanced()&&kind==='force'){
  const angle=a<0?180:0, absA=Math.abs(a);
  steps.splice(1,0,'Resolve the acceleration: aₓ = '+fmt(absA)+' cos('+angle+'°) = '+fmt(a)+' m/s²; aᵧ = '+fmt(absA)+' sin('+angle+'°) = 0 m/s².');
 }
 return {kind,question,steps,value:zero(round(value)),unit,rows,mass,top};
}
function setMode(which){
 quiz=which==='quiz';
 id('explore').hidden=quiz;id('quiz').hidden=!quiz;
 id('explore-mode').setAttribute('aria-pressed',String(!quiz));id('quiz-mode').setAttribute('aria-pressed',String(quiz));
 if(quiz)newProblem();else explore();
}
function newProblem(){
 const selected=id('topic').value, pool=advanced()?[...base,'vector']:base;
 if(!bag.length)bag=pool.slice();
 let kind=selected;
 if(kind==='mixed'){
  const n=rnd(0,bag.length-1); kind=bag.splice(n,1)[0];
 }
 let candidate;
 do {candidate=generate(kind)} while(candidate.question===last);
 problem=candidate;last=candidate.question;
 put('kicker',advanced()?'4U · One and two dimensional forces':'3U · Forces in one dimension');
 put('panel-title',kinds[kind]);put('prompt',candidate.question);
 put('direction',candidate.top?'Take +x to the right and +y upward on the diagram. All angles start at +x. Round to at least 3 significant figures if needed.':kind==='mass'?'Enter a positive mass. Round to at least 3 significant figures if needed.':'Use a positive sign for right and a negative sign for left. Round to at least 3 significant figures if needed.');
 put('answer-label','Enter your answer ('+candidate.unit+')');
 id('answer').value='';put('feedback','');delete id('feedback').dataset.ok;
 id('worked').open=false;id('steps').replaceChildren(...candidate.steps.map(s=>{const li=document.createElement('li');li.textContent=s;return li}));
 sketch(candidate.rows,{mass:candidate.mass,top:candidate.top});
}
function parse(raw){
 const s=raw.trim().replace(/[−–]/g,'-').replace(/([⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,a=>'^'+Array.from(a,c=>'⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.includes(c)?'+-0123456789'['⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)]:c).join('')).replace(/\s*[×*x]\s*10\s*\^\s*/i,'e');
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)?Number(s):NaN;
}
function check(e){
 e.preventDefault();
 const n=parse(id('answer').value);
 if(!Number.isFinite(n)){put('feedback','Enter a number, for example −12 or −1.2e1. Leave the units out.');delete id('feedback').dataset.ok;return}
 const v=problem.value;
 const tol=v?0.50001*10**(Math.floor(Math.log10(Math.abs(v)))-2):1e-10;
 const ok=Math.abs(n-v)<=tol;
 id('feedback').dataset.ok=String(ok);
 if(ok)put('feedback','Correct: '+fmt(v)+' '+problem.unit+'.');
 else if(!problem.top&&problem.kind!=='mass'&&v&&Math.abs(n+v)<=tol)put('feedback','The magnitude is right. Check which direction is positive.');
 else put('feedback','Not quite. Check your calculation, or open the worked solution.');
}
function explore(){
 const m=Number(id('m').value), f=Number(id('f1').value),g=Number(id('f2').value), t=Number(id('a1').value), w=Number(id('a2').value);
 const v4=advanced();
 put('kicker',v4?'4U · One and two dimensional forces':'3U · Forces in one dimension');
 put('panel-title',v4?'How do angled forces add?':'Which way does the block accelerate?');
 put('m-read',fmt(m));put('f1-read',fmt(f));put('f2-read',fmt(g));put('a1-read',t+'°');put('a2-read',w+'°');
 if(v4){
  put('explore-intro','View a block from above on a frictionless surface. Change the two force magnitudes, their angles or the block’s mass.');
  const [x,y]=vectorSum(f,t,g,w), v=Math.hypot(x,y);
  put('net',fmt(v)+' N');put('acceleration',fmt(v/m)+' m/s²');
  put('explore-explain',showComponents('Force 1',f,t,...components(f,t))+' '+showComponents('Force 2',g,w,...components(g,w))+' Add the components: Fₓ = '+fmt(x)+' N and Fᵧ = '+fmt(y)+' N. Dividing each by the mass gives aₓ = '+fmt(x/m)+' m/s² and aᵧ = '+fmt(y/m)+' m/s².');
  sketch([row(f,'F₁',blue,t),row(g,'F₂',red,w)],{mass:m,top:true,result:[x,y]});
 }else{
  put('explore-intro','A block is on a horizontal, frictionless surface. Change the mass or either horizontal force. Positive values point right; negative values point left.');
  const total=f+g;
  put('net',signed(total,'N'));put('acceleration',signed(total/m,'m/s²'));
  put('explore-explain','Fₙₑₜ = '+term(f)+' N + '+term(g)+' N. Acceleration is the net force divided by '+fmt(m)+' kg.');
  sketch([row(f,'F₁'),row(g,'F₂',red)],{mass:m,result:total});
 }
}
id('course').addEventListener('change',()=>{
 const v4=advanced(),option=id('topic').querySelector('[value=vector]');
 option.hidden=option.disabled=!v4;
 if(!v4&&id('topic').value==='vector')id('topic').value='mixed';
 for(const name of ['a1','a2'])id(name+'-row').hidden=!v4;
 const forces=['f1','f2'].map(name=>id(name));
 const outgoing=forces.map(input=>Number(input.value));
 if(previous4U)forcePair4U=outgoing;else forcePair3U=outgoing;
 const incoming=v4?(forcePair4U??forcePair3U.map(Math.abs)):forcePair3U;
 forces.forEach((input,i)=>{input.min=v4?'0':'-50';input.value=String(incoming[i]);});
 previous4U=v4;
 bag=[];if(quiz)newProblem();else explore();
});
id('explore-mode').addEventListener('click',()=>{if(quiz)setMode('explore')});
id('quiz-mode').addEventListener('click',()=>{if(!quiz)setMode('quiz')});
for(const name of ['m','f1','f2','a1','a2'])id(name).addEventListener('input',explore);
id('scientific').addEventListener('change',()=>{if(quiz)newProblem();else explore()});
id('topic').addEventListener('change',()=>{bag=[];newProblem()});id('next').addEventListener('click',newProblem);
id('form').addEventListener('submit',check);
explore();
})();
