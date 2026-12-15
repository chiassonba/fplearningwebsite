'use strict';
(() => {
const id=x=>document.getElementById('nf-'+x), put=(x,s)=>{id(x).textContent=s};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[rnd(0,a.length-1)], sign=()=>pick([-1,1]);
const zero=(n,scale=1)=>Math.abs(n)<1e-12*Math.max(1,Math.abs(scale))?0:n;
const families={
 application:['cargo','tug','bicycle','sled'],
 algebra:['force','mass','accel','sum','balance','scale'],
 theory:['moving','balanced','heavier','misdrawn-motion','contact-pair']
};
const grade4={application:['ice-cart'],algebra:['vector','cancel-component'],theory:['component-concept']};
const topics=()=>Object.fromEntries(Object.keys(families).map(c=>[c,[...families[c],...(advanced()?grade4[c]:[])]]));
const categoryOf=kind=>Object.keys(families).find(c=>[...families[c],...grade4[c]].includes(kind));
const shuffle=items=>{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=rnd(0,i);[a[i],a[j]]=[a[j],a[i]];}return a};
const mixedCategories=()=>shuffle(['application','application','application','application','application','algebra','algebra','algebra','theory','theory']);
const choiceSet=(choices)=>shuffle(choices);

const kinds={force:'Find net force',mass:'Find mass',accel:'Find acceleration',sum:'Add two horizontal forces',balance:'Find a balancing force',vector:'Add two angled forces',
 cargo:'Warehouse cart',tug:'Two workers moving a crate',bicycle:'Stopping a bicycle',sled:'Rescue sled',scale:'Compare accelerations',
 moving:'Velocity versus acceleration',balanced:'Balanced forces and motion',heavier:'Same force, different mass',
 'ice-cart':'Planar forces on an ice cart','component-concept':'Opposing components', 'cancel-component':'Cancel one component',
 'misdrawn-motion':'Spot a fictitious motion force','contact-pair':'Keep forces on the selected object'};
let quiz=false, problem=null, last='', bag=[], queue={};
let forcePair3U=[18,-10], forcePair4U=null, previous4U=false;
const advanced=()=>id('course').value==='4u', sci=()=>id('scientific').checked;
function reference(){
 const v4=advanced();
 id('reference-3').hidden=v4;id('reference-4').hidden=!v4;
}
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
const components=(f,t)=>[zero(f*Math.cos(t*Math.PI/180),f),zero(f*Math.sin(t*Math.PI/180),f)];
const showComponents=(label,m,angle,cx,cy)=>label+': Fₓ = '+fmt(m)+' cos('+angle+'°) = '+fmt(cx)+' N; Fᵧ = '+fmt(m)+' sin('+angle+'°) = '+fmt(cy)+' N.';
const vectorSum=(f,a,g,b)=>{const [x,y]=components(f,a),[u,v]=components(g,b);return [zero(x+u,Math.max(f,g)),zero(y+v,Math.max(f,g))]};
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
  s+=svgText(260,323,'Normal: out of page · Gravity: into page',ink,'middle',17);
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
   s+=svgText(260,353,'Net: ('+fmt(x)+', '+fmt(y)+') N',green,'middle',18);
  }
  foot='Top view of the isolated block. The normal force and weight act perpendicular to this view and balance. Angles are measured counterclockwise from +x. Arrows show direction and are not drawn to scale.'+(opt.result?' The net components are written below the diagram.':'');
  explain=rows.map(r=>r.label+' is '+fmt(r.f)+' newtons at '+r.t+' degrees').join('; ')+'.';
 } else {
  s='<rect x="224" y="137" width="72" height="78" rx="8" fill="#dceeff" stroke="#557ca3" stroke-width="3"/>'+
  svgText(260,185,m==null?'Block':fmt(m)+' kg',ink,'middle',16)+
  svgText(81,35,'− Left',ink,'middle',19)+svgText(439,35,'+ Right',ink,'middle',19)+
  arrow(260,137,260,67,ink)+svgText(260,55,'Fₙ: normal',ink,'middle',19)+
  arrow(260,215,260,285,ink)+svgText(260,307,'F𝓰: gravity',ink,'middle',19);
  const known=rows.filter(r=>r.f!=null);
  const max=Math.max(1e-9,...known.map(r=>Math.abs(r.f)));
  rows.forEach(({f,label,col},i)=>{
   const y=153+i*47, span=Math.abs(f||0),tx=f===null||f===0?(i===0?104:416):f>0?401:119;
   if(span){const x=f>0?296:224, length=60+104*span/max;s+=arrow(x,y,x+Math.sign(f)*length,y,col);}
   const labelY=f===0||f===null?320:y-10;
   s+=svgText(tx,labelY,label+(opt.draft?'':f==null?'?':': '+fmt(span)+' N'),col,'middle',18);
  });
  if(opt.result!=null){
   const x=Number(opt.result);
   if(x)s+=arrow(260,329,260+Math.sign(x)*126,329,green);
   s+=svgText(260,356,'Net: '+fmt(Math.abs(x))+' N'+(x===0?' (balanced)':x>0?' right':' left'),green,'middle',18);
  }
  foot=opt.draft?'This is the student’s proposed diagram, not an answer key.':'Free-body diagram of the isolated body. The normal force and gravity balance vertically. Arrow lengths are schematic.';
  if(rows.some(r=>r.label==='Fₙₑₜ'))foot+=' The net arrow is the combined effect, not an extra force.';
  explain=rows.map(r=>r.label+': '+(r.f==null?'unknown':signed(r.f,'N'))).join('; ')+'.';
 }
 id('diagram').innerHTML=s;
 put('svg-desc',explain+' '+foot);put('caption',foot);
 put('visual-title',top?'Force diagram: top view':'Free-body diagram');
}
const row=(f,label,col=blue,t)=>({f,label,col,t});
function generate(kind) {
 const fUnit=sci()?pick([.0001,.001,.01,10,100,1000]):1;
 const mUnit=fUnit;
 const m=rnd(2,26)*.5*mUnit;
 const a=rnd(1,44)*.25*(fUnit/mUnit)*sign();
 const total=m*a;
 const f1=rnd(1,60)*.5*fUnit*sign();
 const f2=(rnd(1,7)===1?-f1:rnd(1,60)*.5*fUnit*sign());
 const prefix='A block is on a frictionless horizontal surface. ';
 let trigResult=false,question='',steps=[],value,unit='N',rows=[],mass=m,top=false,choices=null,hint='',result=null,workedRows=null,draft=false;
 switch(kind){
  case 'force':
   question=prefix+'Its mass is '+fmt(m)+' kg and its acceleration is '+signed(a,'m/s²')+'. What is its signed net force?';
   value=total;rows=[row(null,'Fₐ')];workedRows=[row(total,'Fₐ')];result=total;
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
   value=f1+f2;mass=null;rows=[row(f1,'F₁'),row(f2,'F₂',red)];result=value;
   steps=['Choose right as positive and left as negative.', 'Add: Fₙₑₜ = '+term(f1)+' N + '+term(f2)+' N.', 'The net force is '+signed(value,'N')+'.'+(value===0?' The two forces are balanced.':'')];break;
  case 'balance':
   question=prefix+'Force 1 is '+signed(f1,'N')+'. What signed force must be added to keep the acceleration zero?';
   value=-f1;mass=null;rows=[row(f1,'F₁'),row(null,'F₂',red)];workedRows=[row(f1,'F₁'),row(value,'F₂',red)];result=0;
   steps=['Zero acceleration requires zero net force.', 'Write '+term(f1)+' N + F₂ = 0 N and isolate F₂.', 'Force 2 must be '+signed(value,'N')+'.'];break;
  case 'cargo':{
   const kg=rnd(16,44),push=rnd(55,135), drag=rnd(8,38);
   question='A worker pushes a loaded '+kg+' kg cart right with '+push+' N. Rolling resistance provides '+drag+' N left. What is the cart’s signed horizontal acceleration?';
   unit='m/s²';value=(push-drag)/kg;mass=kg;rows=[row(push,'F₁'),row(-drag,'F₂',red)];result=push-drag;
   steps=['Right is positive, so Fₙₑₜ = '+push+' − '+drag+' = '+(push-drag)+' N.', 'a = Fₙₑₜ ÷ m = '+fmt(value)+' m/s².'];break;
  }
  case 'tug':{
   const kg=rnd(25,60),p=rnd(38,140),q=rnd(38,140);
   question='Two people slide a '+kg+' kg crate on a low-friction dolly. One pushes with '+p+' N right and the other with '+q+' N left. Ignoring rolling resistance, what is the signed horizontal acceleration?';
   unit='m/s²';value=(p-q)/kg;mass=kg;rows=[row(p,'F₁'),row(-q,'F₂',red)];result=p-q;
   steps=['Opposing forces subtract: Fₙₑₜ = '+p+' − '+q+' = '+(p-q)+' N.', 'a = '+(p-q)+' ÷ '+kg+' = '+fmt(value)+' m/s².'];break;
  }
  case 'bicycle':{
   const kg=rnd(58,91), speed=rnd(6,12), time=rnd(3,7);
   question='Treat a bicycle and its rider as one '+kg+' kg body. On a level road, it brakes uniformly from '+speed+' m/s to the right to rest in '+time+' s. Find its signed average horizontal net force.';
   value=-kg*speed/time;mass=kg;rows=[row(null,'Fₙₑₜ')];workedRows=[row(value,'Fₙₑₜ')];result=value;
   steps=['Take right as positive. The signed change in velocity is 0 − '+speed+' = −'+speed+' m/s.', 'a = Δv ÷ Δt = '+fmt(-speed/time)+' m/s².', 'Fₙₑₜ = ma = '+fmt(value)+' N.'];break;
  }
  case 'sled':{
   const kg=rnd(25,75), a0=rnd(3,13)/10,res=rnd(12,45);
   question='A team pulls a '+kg+' kg rescue sled right on level snow. The sled accelerates at '+a0+' m/s² right; friction acts left with '+res+' N. What is the signed pull exerted by the team?';
   value=kg*a0+res;mass=kg;rows=[row(-res,'F₂',red),row(null,'F₁')];workedRows=[row(-res,'F₂',red),row(value,'F₁')];result=kg*a0;
   steps=['Fₙₑₜ = ma = '+kg+' × '+a0+' = '+fmt(kg*a0)+' N.', 'Write F₁ − '+res+' = '+fmt(kg*a0)+', then solve for F₁ = '+fmt(value)+' N.'];break;
  }
  case 'scale':{
   const mA=rnd(1,9),factor=pick([2,3,4,5]),mB=mA*factor;
   question='Two bodies experience the same nonzero net force. Body A has mass '+mA+' kg and body B has mass '+mB+' kg. How many times greater is the magnitude of A’s acceleration than B’s?';
   hint='Enter a positive, unitless ratio.';unit='';value=factor;mass=null;
   steps=['a = Fₙₑₜ/m, so the ratio aₐ/aᵦ = mᵦ/mₐ when the force is the same.', 'aₐ/aᵦ = '+mB+' ÷ '+mA+' = '+factor+'.'];break;
  }
  case 'moving':{
   const net=sign(), speed=sign(), f=rnd(2,50);
   question='A block is already moving '+(speed>0?'right':'left')+' when a net horizontal force of '+signed(net*f,'N')+' acts on it. Which way does it accelerate at that instant?';
   value=net>0?'Right':'Left';unit='';mass=null;rows=[row(net*f,'Fₙₑₜ')];
   choices=choiceSet(['Right','Left','There is no acceleration']);
   steps=['Velocity says which way the block is moving; acceleration says which way that velocity is changing.', 'Acceleration points the same way as the net force: '+value.toLowerCase()+'.'];break;
  }
  case 'balanced':{
   const v=rnd(2,15), d=sign();
   question='A package on a level, smooth track is moving '+v+' m/s '+(d>0?'right':'left')+'. Two workers each push with '+fmt(Math.abs(f1))+' N in opposite directions. What happens to the package’s velocity while these constant forces persist?';
   value='It stays constant';unit='';mass=null;rows=[row(f1,'F₁'),row(-f1,'F₂',red)];result=0;
   choices=choiceSet(['It stays constant','It becomes zero immediately','Its speed must increase']);
   steps=['The vector sum of the forces is zero.', 'Zero net force gives zero acceleration, so the existing velocity stays constant.'];break;
  }
  case 'heavier':{
   const lighter=rnd(2,8), heavier=lighter+rnd(2,10), heavy=sign()>0?'A':'B';
   question='The same nonzero horizontal net force is applied separately to object A ('+(heavy==='A'?heavier:lighter)+' kg) and object B ('+(heavy==='B'?heavier:lighter)+' kg). Which object has the larger acceleration magnitude?';
   value=heavy==='A'?'Object B':'Object A';unit='';mass=null;
   choices=choiceSet(['Object A','Object B','They have the same acceleration magnitude']);
   steps=['With equal force magnitudes, |a| = |Fₙₑₜ|/m.', 'The smaller mass has the larger acceleration magnitude: '+value+'.'];break;
  }
  case 'misdrawn-motion':{
   const dir=sign(), direction=dir>0?'right':'left', rate=rnd(2,15);
   question='A puck slides '+rate+' m/s '+direction+' on a level, frictionless surface after a hand lets go. Air resistance is negligible. A sketch shows gravity, normal force, and a “force of motion” to the '+direction+'. Which labelled arrow does not belong?';
   value='The force of motion';unit='';rows=[row(dir*rnd(4,12),'“Motion”',red)];workedRows=[];mass=null;result=0;draft=true;
   choices=choiceSet([value,'Gravity','The normal force']);
   steps=['Velocity is not an interaction and does not create a force. The hand is no longer touching.', 'Gravity and the normal force balance, so the puck keeps its original velocity.'];break;
  }
  case 'contact-pair':{
   const force=rnd(15,60), direction=sign(), directionText=direction>0?'right':'left';
   question='A person pushes a box with '+force+' N to the '+directionText+' on a level, frictionless surface. A student puts the box’s push on the person into the box’s force sum. Why is that incorrect?';
   value='The box’s push acts on the person';unit='';mass=null;rows=[row(direction*force,'Fₐ')];result=direction*force;
   choices=choiceSet([value,'Both pushes act on the box and cancel','Newton’s third law does not apply to contact forces']);
   steps=['Only forces acting on the isolated box go into its sum. The reaction acts on the person, not on the box.', 'The box’s net horizontal force is '+signed(result,'N')+'.'];break;
  }
  case 'cancel-component':{
   const size=rnd(3,17)*fUnit, direction=sign(), h=4*size;
   const first=direction>0?0:180, second=direction>0?120:60;
   // The two unequal forces share the required opposing x-projection:
   // choose a 60° projected larger force and one horizontal smaller force.
   const f=2*h;
   const [x,y]=vectorSum(h,first,f,second);
   top=true;mass=null;value=x;result=[x,y];
   rows=[row(h,'F₁',blue,first),row(f,'F₂',red,second)];
   question='Two forces act on one block in top view. Force 1 is '+fmt(h)+' N at '+first+'°, and force 2 is '+fmt(f)+' N at '+second+'°. What is the signed x-component of the net force?';
   steps=[showComponents('Force 1',h,first,...components(h,first)),showComponents('Force 2',f,second,...components(f,second)),
    'The equal and opposite x-components sum to '+fmt(x)+' N. The unequal forces still produce a y-component of '+fmt(y)+' N.'];break;
  }
  case 'component-concept':{
   const ang=pick([30,45,60]),size=rnd(5,40), up=sign()>0, start=up?ang:360-ang, end=up?180-ang:180+ang;
   question='From above, two horizontal forces each have magnitude '+size+' N. Their directions are '+start+'° and '+end+'°, measured counterclockwise from +x. Which components cancel?';
   value='The x-components only';unit='';mass=null;top=true;rows=[row(size,'F₁',blue,start),row(size,'F₂',red,end)];result=vectorSum(size,start,size,end);
   choices=choiceSet(['The x-components only','The y-components only','Both axes','Neither axis']);
   steps=[showComponents('Force 1',size,start,...components(size,start)),showComponents('Force 2',size,end,...components(size,end)),'The forces are mirror images across the y-axis. Their x-components are equal and opposite, while their y-components point the same way.'];break;
  }
  case 'ice-cart':{
   const kg=rnd(25,65),f0=rnd(35,90),f9=rnd(35,90),t=pick([25,35,55,65]),w=pick([115,145,210,315]);
   const [x,y]=vectorSum(f0,t,f9,w);
   question='Two ropes pull an equipment cart of mass '+kg+' kg over smooth ice. In the overhead view, one pulls with '+f0+' N at '+t+'° and the other '+f9+' N at '+w+'°. What is the magnitude of the cart’s acceleration? Neglect friction.';
   unit='m/s²';value=Math.hypot(x,y)/kg;mass=kg;top=true;result=[x,y];hint='Take angles counterclockwise from +x. Enter a nonnegative magnitude to at least three significant figures.';
   rows=[row(f0,'F₁',blue,t),row(f9,'F₂',red,w)];
   steps=[showComponents('Force 1',f0,t,...components(f0,t)),showComponents('Force 2',f9,w,...components(f9,w)),'Add components to get ('+fmt(x)+', '+fmt(y)+') N.','|a| = √(Fₓ² + Fᵧ²) ÷ '+kg+' kg = '+fmt(value)+' m/s².'];break;
  }
  case 'vector':{
   const angles=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330];
   const t=pick(angles),w=pick(angles.filter(y=>y!==t&&(y+180)%360!==t));
   const g=Math.abs(f1),h=Math.abs(f2), what=pick(['x-component','y-component','magnitude']);
   const [x,y]=vectorSum(g,t,h,w), [gx,gy]=components(g,t), [hx,hy]=components(h,w);
   trigResult=what!=='magnitude';
   value=what==='magnitude'?Math.hypot(x,y):what==='x-component'?x:y;
   question='Viewed from above, two forces act on a block on a frictionless horizontal surface. Force 1 is '+fmt(g)+' N at '+t+'°, and force 2 is '+fmt(h)+' N at '+w+'°. Find the '+what+' of the net force.';
   rows=[row(g,'F₁',blue,t),row(h,'F₂',red,w)];mass=null;top=true;result=[x,y];
   steps=['Resolve both forces along the axes: Fₓ = F cos θ and Fᵧ = F sin θ.', showComponents('Force 1',g,t,gx,gy),showComponents('Force 2',h,w,hx,hy),'Add signed components: Fₓ = '+term(gx)+' + '+term(hx)+' = '+fmt(x)+' N; Fᵧ = '+term(gy)+' + '+term(hy)+' = '+fmt(y)+' N.',what==='magnitude'?'Use √(Fₓ² + Fᵧ²). The magnitude is '+fmt(value)+' N.':'The '+what+' of the net force is '+FPLAnswerRounding.format(value,1)+' N.'];break;
  }
 }
 if(advanced()&&!top&&kind!=='force'&&rows.length){
  const known=rows.filter(r=>r.f!=null).map(r=>showComponents(r.label,Math.abs(r.f),r.f<0?180:0,r.f,0));
  steps.splice(kind==='sum'?1:0,0,...known);
 } else if(advanced()&&kind==='force'){
  const angle=a<0?180:0, absA=Math.abs(a);
  steps.splice(1,0,'Resolve the acceleration: aₓ = '+fmt(absA)+' cos('+angle+'°) = '+fmt(a)+' m/s²; aᵧ = '+fmt(absA)+' sin('+angle+'°) = 0 m/s².');
 }
 return {kind,category:categoryOf(kind),question,steps,trigResult,value:choices?value:zero(value),unit,rows,mass,top,choices,hint,result,workedRows,draft};
}
function setMode(which){
 quiz=which==='quiz';
 id('explore').hidden=quiz;id('quiz').hidden=!quiz;
 id('explore-mode').setAttribute('aria-pressed',String(!quiz));id('quiz-mode').setAttribute('aria-pressed',String(quiz));
 if(quiz)newProblem();else explore();
}
function newProblem(){
 const selected=id('topic').value;
 let kind=selected;
 if(kind==='mixed'){
  if(!bag.length)bag=mixedCategories();
  const category=bag.pop();
  if(!queue[category]?.length)queue[category]=shuffle(topics()[category]);
  kind=queue[category].pop();
 }
 let candidate;
 for(let tries=0;tries<20;tries++){
  candidate=generate(kind);
  if(candidate.question!==last)break;
 }
 problem=candidate;last=candidate.question;
 put('kicker',advanced()?'4U · One and two dimensional forces':'3U · Forces in one dimension');
 put('panel-title',kinds[kind]);put('prompt',candidate.question);
 put('direction',candidate.trigResult?'Take +x to the right and +y upward. Round your final answer to one decimal place.':candidate.hint|| (candidate.choices?'Select the best explanation.':candidate.top?'Take +x to the right and +y upward on the diagram. All angles start at +x. Round to at least 3 significant figures if needed.':kind==='mass'?'Enter a positive mass. Round to at least 3 significant figures if needed.':'Use a positive sign for right and a negative sign for left. Round to at least 3 significant figures if needed.'));
 put('answer-label',candidate.choices?'Choose your answer':candidate.unit?'Enter your answer ('+candidate.unit+')':'Enter your answer');
 id('answer-number').hidden=!!candidate.choices;id('answer').disabled=!!candidate.choices;
 const select=id('answer-choice');
 select.hidden=select.disabled=!candidate.choices;
 select.replaceChildren(new Option('Choose one',''),...(candidate.choices||[]).map(x=>new Option(x,x)));
 id('answer-label').htmlFor=candidate.choices?'nf-answer-choice':'nf-answer';
 id('answer').value='';put('feedback','');delete id('feedback').dataset.ok;
 if(!candidate.choices)candidate.steps.push('Final answer: '+(candidate.trigResult?FPLAnswerRounding.format(candidate.value,1):FPLAnswerRounding.formatSignificant(candidate.value,3))+' '+candidate.unit+'.');
 id('worked').open=false;id('steps').replaceChildren(...candidate.steps.map(s=>{const li=document.createElement('li');li.textContent=s;return li}));
 drawProblem();
}
function drawProblem(){
 if(!quiz||!problem)return;
 const worked=id('worked').open;
 sketch(worked&&problem.workedRows?problem.workedRows:problem.rows,{
  mass:problem.mass,top:problem.top,result:worked?problem.result:null,draft:!worked&&problem.draft
 });
}
id('worked').addEventListener('toggle',drawProblem);
function parse(raw){
 const s=raw.trim().replace(/[−–]/g,'-').replace(/([⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,a=>'^'+Array.from(a,c=>'⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.includes(c)?'+-0123456789'['⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)]:c).join('')).replace(/\s*[×*x]\s*10\s*\^\s*/i,'e');
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)?Number(s):NaN;
}
function check(e){
 e.preventDefault();
 if(!quiz || !problem)return;
 const response=problem.choices?id('answer-choice').value:id('answer').value.trim();
 const n=problem.choices?response:parse(response);
 if(problem.choices?!response:!Number.isFinite(n)){put('feedback',problem.choices?'Choose an answer first.':'Enter a number, for example −12 or −1.2e1. Leave the units out.');delete id('feedback').dataset.ok;return}
 const v=problem.value;
 const ok=problem.choices?n===v:problem.trigResult?FPLAnswerRounding.matches(n,v,1):FPLAnswerRounding.matchesSignificant(n,v,3);
 if(globalThis.FPLTrackCheck){
  // Store the question diagram, not solution-only arrows from an open disclosure.
  sketch(problem.rows,{mass:problem.mass,top:problem.top,draft:problem.draft});
  try{globalThis.FPLTrackCheck('quiz',problem,ok,{prompt:problem.question,answer:response,correctAnswer:problem.choices?v:[(problem.trigResult?FPLAnswerRounding.format(v,1):FPLAnswerRounding.formatSignificant(v,3)),problem.unit].filter(Boolean).join(' '),solution:problem.steps.join(' '),figure:['nf-figure','figure',true]});}
  finally{drawProblem();}
 }
 id('feedback').dataset.ok=String(ok);
 if(ok)put('feedback','Correct.');
 else if(!problem.choices&&!problem.top&&problem.kind!=='mass'&&v&&FPLAnswerRounding.matchesSignificant(n,-v,3))put('feedback','The magnitude is right. Check which direction is positive.');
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
 const v4=advanced();reference();setTopics();
 for(const name of ['a1','a2'])id(name+'-row').hidden=!v4;
 const forces=['f1','f2'].map(name=>id(name));
 const outgoing=forces.map(input=>Number(input.value));
 if(previous4U)forcePair4U=outgoing;else forcePair3U=outgoing;
 const incoming=v4?(forcePair4U??forcePair3U.map(Math.abs)):forcePair3U;
 forces.forEach((input,i)=>{input.min=v4?'0':'-50';input.value=String(incoming[i]);});
 previous4U=v4;
 bag=[];queue={};if(quiz)newProblem();else explore();
});
id('explore-mode').addEventListener('click',()=>{if(quiz)setMode('explore')});
id('quiz-mode').addEventListener('click',()=>{if(!quiz)setMode('quiz')});
for(const name of ['m','f1','f2','a1','a2'])id(name).addEventListener('input',explore);
id('scientific').addEventListener('change',()=>{if(quiz)newProblem();else explore()});
id('topic').addEventListener('change',()=>{bag=[];queue={};newProblem()});id('next').addEventListener('click',newProblem);
id('form').addEventListener('submit',check);
function setTopics(){
 const select=id('topic'), prev=select.value;
 select.replaceChildren(new Option('Mixed practice','mixed'));
 for(const [c,keys] of Object.entries(topics())){
  const group=document.createElement('optgroup');
  group.label={application:'Application',algebra:'Algebra',theory:'Theory'}[c];
  for(const k of keys)group.append(new Option(kinds[k],k));
  select.append(group);
 }
 select.value=[...select.options].some(o=>o.value===prev)?prev:'mixed';
}
reference();setTopics();explore();
})();
