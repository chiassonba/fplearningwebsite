
const G=9.81;
const between=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=(a)=>a[between(0,a.length-1)];
const round=(n,d=3)=>Number(n.toFixed(d));
const mu=()=>between(12,60)/100;
function solve(p){
 const angle=p.angle*Math.PI/180, normal=p.m*G*Math.cos(angle), parallel=p.m*G*Math.sin(angle);
 const normalB=(p.extra||0)*G, thresholdA=p.ms*normal, thresholdB=(p.msB||0)*normalB;
 const source=p.pull+p.h*G, drive=source-parallel, threshold=thresholdA+thresholdB;
 const moves=Math.abs(drive)>threshold+1e-9;
 const fB=moves?-Math.sign(drive)*(p.mkB||0)*normalB:0;
 const f=moves?-Math.sign(drive)*p.mk*normal:-drive;
 const net=drive+f+fB, mass=p.m+p.h+(p.extra||0), acceleration=moves?net/mass:0;
 return {normal,normalB,parallel,source,drive,thresholdA,thresholdB,threshold,moves,f,fB,acceleration,contact:(p.extra||0)*acceleration-fB,tension:p.h*(G-acceleration),net,mass};
}
function produce(kind){
 const p={kind,m:between(3,22),h:0,angle:0,pull:0,ms:mu()};
 p.mk=round(p.ms*between(42,86)/100,2);
 const roughContact=kind==='rough-contact';
 if(kind==='two-blocks'||roughContact)p.extra=between(2,12);
 if(roughContact){p.msB=mu();p.mkB=round(p.msB*between(42,86)/100,2);}
 const onRamp=kind==='incline'||kind==='ramp-pulley';
 const hanging=kind==='table-pulley'||kind==='ramp-pulley';
 const regime=onRamp?pick(['rest','positive','negative']):roughContact?'positive':pick(['rest','positive']);
 if(onRamp){
   // An incline steep enough to leave room for a positive hanging mass in a downhill case.
   p.angle=regime==='negative'?between(36,49):between(14,46);
   if(regime==='negative')p.ms=Math.min(p.ms,.44);
   p.mk=Math.min(p.mk,round(.88*p.ms,2));
 }
 const r=solve(p);
 const multiplier=regime==='rest'?pick([-.62,-.44,.34,.58,.72]):regime==='negative'?-pick([1.32,1.46,1.58]):pick([1.35,1.52,1.76,2.02]);
 const drive=!onRamp&&regime==='rest'?Math.abs(multiplier):multiplier;
 const source=Math.max(0,r.parallel+r.threshold*drive);
 if(hanging)p.h=Math.max(.1,round(source/G,1));
 else p.pull=round(source,1);
 return p;
}


const NS='http://www.w3.org/2000/svg';
function svgNode(root,tag,attrs={},text=''){
 const el=document.createElementNS(NS,tag);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
 if(text)el.textContent=text;root.appendChild(el);return el;
}
function setup(svg,p,fmt){
 svg.replaceChildren();
 svg.setAttribute('viewBox','0 0 530 315');
 svg.setAttribute('aria-label',p.h?(p.angle?'Block A on the ramp':'Block A on a table')+' connected by rope over a pulley to hanging block B.':p.extra?'Block A pushing block B on a level surface.':'Block A on '+(p.angle?'an incline.':'a level surface.'));
 const add=(t,a,s)=>svgNode(svg,t,a,s);
 const line=(x1,y1,x2,y2,extra={})=>add('line',{x1,y1,x2,y2,stroke:'#51677c','stroke-width':3,...extra});
 const label=(x,y,s,extra={})=>add('text',{x,y,'font-size':16,'text-anchor':'middle',fill:'#183447',...extra},s);
 const box=(x,y,w,h,s,transform='')=>{add('rect',{x,y,width:w,height:h,rx:5,fill:'#a2eacb',stroke:'#115754','stroke-width':2,transform});label(x+w/2,y+h/2+5,s,{'font-weight':700,transform});};
 const pulley=(x,y)=>{add('circle',{'data-pulley':'rim',cx:x,cy:y,r:17,fill:'#e8eff8',stroke:'#354f68','stroke-width':3});add('circle',{cx:x,cy:y,r:4,fill:'#354f68'});};
 const rope=mode==='friction'?{stroke:'#ffe1a0','stroke-width':3}:{stroke:'#27405b','stroke-width':2};
 const defs=add('defs',{}),marker=svgNode(defs,'marker',{id:'pull-tip',viewBox:'0 0 12 12',refX:10,refY:6,markerWidth:8,markerHeight:8,orient:'auto-start-reverse'});
 svgNode(marker,'path',{d:'M1 1L11 6L1 11Z',fill:'#175c9d'});
 const arrow=(x1,y1,x2,y2)=>line(x1,y1,x2,y2,{stroke:'#175c9d','stroke-width':3,'marker-end':'url(#pull-tip)'});
 const t=p.angle*Math.PI/180, c=Math.cos(t), s=Math.sin(t);
 const ox=66,oy=222, len=p.angle?232:300;
 const pos=(q,d=0)=>[ox+c*q-s*d,oy-s*q-c*d];
 const a=pos(0),b=pos(len);
 if(p.angle){add('path',{d:'M'+a+'L'+b+'L'+[b[0],oy]+'Z',fill:'#e2eaf0',stroke:'#51677c','stroke-width':3});}
 else {add('rect',{x:ox,y:oy,width:len,height:13,fill:'#e2eaf0'});line(...a,...b);}
 if(p.angle){
  line(ox,oy,ox+78,oy,{'stroke-width':1.5,'stroke-dasharray':'4 3'});
  add('path',{d:'M'+(ox+45)+' '+oy+' A45 45 0 0 0 '+pos(45).join(' '),fill:'none',stroke:'#91acc8','stroke-width':1.5});
  label(ox+52,oy+23,p.angle+'°',{'text-anchor':'start'});
 }
 const [bx,by]=pos(134);const transform='rotate('+(-p.angle)+' '+bx+' '+by+')';
 box(bx-37,by-44,74,44,'A',transform);
 if(p.extra){box(bx+37,by-36,74,36,'B');label(bx+74,by-61,fmt(p.extra)+' kg');}
 const [mx,my]=pos(134,74);label(mx,my,fmt(p.m)+' kg');
 if(p.h){
  const [px,py]=pos(len,22), hx=px+17, hy=244;
  const anchor=pos(171,39), tangent=pos(len,39);
  line(b[0],b[1],px,py);
  pulley(px,py);
  if(mode==='friction')label(px+27,py-17,'Pulley',{'text-anchor':'start',fill:'#ffe1a0'});
  add('path',{'data-rope':'continuous',d:'M'+anchor.join(' ')+' L'+tangent.join(' ')+' A17 17 0 0 1 '+hx+' '+py+' V'+hy,fill:'none',...rope});
  box(hx-32,hy,64,42,'B');
  label(hx,hy+64,fmt(p.h)+' kg');
  arrow(hx+46,hy-88,hx+46,hy-33);
  label(hx+63,hy-63,'+');
 } else if(p.pull){
  const [ax,ay]=pos(p.extra?26:175,25),[ex,ey]=pos(p.extra?95:len-9,25);
  arrow(ax,ay,ex,ey);const [tx,ty]=pos(p.extra?60:len-25,56);
  label(tx,ty,fmt(p.pull)+' N');
 }
 const [dx,dy]=pos(len-115,-32),[fx,fy]=pos(len-34,-32);
 arrow(dx,dy,fx,fy);
 label(fx+14,fy+5,'+');
}



function drawFreeBodies(root,p,r,reveal){
 root.replaceChildren();
 const angle=p.angle*Math.PI/180;
 const x=[Math.cos(angle),-Math.sin(angle)], y=[-Math.sin(angle),-Math.cos(angle)];
 const invert=vec=>vec.map(n=>-n);
 const a=[['F_g,A',[0,1],72,'#8c2740'],['N_A',y,83,'#146150']];
 // T, contact and friction are omitted from the unsolved diagram: they can be answer choices.
 if(reveal){
  if(p.h)a.push(['T',x,82,'#235f9c']);
  if(p.extra&&r.contact>0)a.push(['F_B on A',invert(x),89,'#643e94']);
  if(Math.abs(r.f)>1e-12)a.push([r.moves?'f_k,A':'f_s,A',r.f>0?x:invert(x),82,'#8c451d']);
 }
 if(p.pull)a.push(['F_applied',x,82,'#235f9c']);
 const weights=[['Block A',a]];
 if(p.h)weights.push(['Block B',[['F_g,B',[0,1],72,'#8c2740'],...(reveal?[['T',[0,-1],73,'#235f9c']]:[])]]);
 if(p.extra)weights.push(['Block B',[['F_g,B',[0,1],72,'#8c2740'],['N_B',[0,-1],73,'#146150'],
  ...(reveal&&r.contact>0?[['F_A on B',[1,0],73,'#643e94']]:[]),...(reveal&&r.fB<0?[['f_k,B',[-1,0],74,'#8c451d']]:[])]]);
 weights.forEach(([title,arrows],index)=>{
   const figure=document.createElement('figure'), svg=document.createElementNS(NS,'svg');
   svg.setAttribute('viewBox','0 0 360 260');svg.setAttribute('role','img');svg.setAttribute('aria-label',title+' free body diagram: '+arrows.map(k=>k[0].replaceAll('_',' ')).join(', '));
   figure.appendChild(svg);
   const add=(t,a,s)=>svgNode(svg,t,a,s);
   const defs=add('defs',{});
   const o=[180,124];
   const tags=[];
   for(const [indexWithin,arrow] of arrows.entries()){
    const [name,v,length,colour]=arrow;
    const parallelIndices=arrows.flatMap((a,i)=>a[1][0]*v[0]+a[1][1]*v[1]>.999 ? [i] : []);
    const offset=(parallelIndices.indexOf(indexWithin)-(parallelIndices.length-1)/2)*25;
    const origin=[o[0]-v[1]*offset,o[1]+v[0]*offset];
    const id='force-arrow-'+index+'-'+tags.length;
    const mark=svgNode(defs,'marker',{id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'});
    svgNode(mark,'path',{d:'M0 0L10 5L0 10Z',fill:colour});
    const end=[origin[0]+v[0]*length,origin[1]+v[1]*length];
    add('line',{x1:origin[0],y1:origin[1],x2:end[0],y2:end[1],stroke:colour,'stroke-width':3.4,'marker-end':'url(#'+id+')'});
    const labelX=end[0]+v[0]*10, labelY=end[1]+v[1]*15+5;
    tags.push([name,labelX,labelY,colour,v[0]]);
   }
   add('circle',{cx:o[0],cy:o[1],r:13,fill:'#f0f8fc',stroke:'#254255','stroke-width':2.3});
   add('text',{x:o[0],y:o[1]+5.5,'text-anchor':'middle','font-size':17,'font-weight':800,fill:'#254255'},index?'B':'A');
   for(const [name,xx,yy,colour,dx] of tags){
    const label=add('text',{x:xx,y:yy,'text-anchor':Math.abs(dx)<.25?'middle':dx>0?'start':'end','font-size':17,'font-weight':700,fill:colour,'paint-order':'stroke',stroke:'#f3f8fc','stroke-width':4,'stroke-linejoin':'round'});
    const separator=name.indexOf('_'), base=separator<0?name:name.slice(0,separator), sub=separator<0?'':name.slice(separator+1);label.appendChild(document.createTextNode(base));
    if(sub)svgNode(label,'tspan',{'baseline-shift':'sub','font-size':12},sub);
   }
   const caption=document.createElement('figcaption');caption.textContent=title;figure.appendChild(caption);root.appendChild(figure);
 });
}

const by=id=>document.getElementById(id), mode=document.body.dataset.lab;
const kinds={
 horizontal:'Horizontal push or pull',
 incline:'Single block on an incline',
 'table-pulley':'Horizontal block and hanging mass',
 'ramp-pulley':'Incline and hanging block (pulley)',
 'two-blocks':'Two blocks in contact (rough A, smooth B)',
 'rough-contact':'Two blocks in contact (both rough)',

};
const names={
 acceleration:['acceleration of the system','m/s²'],
 normal:['normal force on block A','N'],
 threshold:['maximum possible static friction on block A','N'],
 friction:['signed friction force on block A','N'],
 net:['signed net force on the system, using the chosen positive direction','N'],
 tension:['rope tension','N'],
 contact:['horizontal force that block A exerts on block B','N'],
 'kinetic-coeff':['coefficient of kinetic friction on block A','']
};
const setting=by('force-level'), pulleyOption=by('force-pulley'), focus=by('force-focus'), sci=by('force-sci');
const quizButton=by('force-quiz-toggle'), categoryControl=by('force-category'), choice=by('force-choice');
const categoryLabels={application:'Application',algebra:'Algebra',theory:'Theory'};
const propertyNames={application:'A concrete setting with physically sensible quantities',algebra:'Calculate or rearrange an equation',theory:'Reason about the forces before calculating'};
function shuffled(items){
 const a=[...items];
 for(let i=a.length-1;i>0;i--){const j=between(0,i);[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
let inQuiz=false, category, card=null, categoryBag=[], questionIds=new Set();
function chooseCategory(){
 if(categoryControl.value!=='mixed')return categoryControl.value;
 if(!categoryBag.length) categoryBag=shuffled(['application','application','application','application','application','algebra','algebra','algebra','theory','theory']);
 return categoryBag.pop();
}
function story(p){
 if(p.kind==='ramp-pulley')return pick([
   'In a workshop test, a crate sits on a loading ramp and a hanging counterweight is clipped to its rope.',
   'A stage crew tests a ramp and counterweight for rolling scenery into position.',
   'A classroom ramp has a rough surface; a hanging load pulls on the test block through a pulley.'
 ]);
 if(p.kind==='table-pulley')return pick([
   'A class tests a block on a lab bench by suspending a second mass over an edge pulley.',
   'During a bench test, a hanging counterweight pulls a load across a horizontal track.'
 ]);
 if(p.kind==='rough-contact')return pick([
   'Two shipping crates are pushed along a warehouse floor. Their bases are made from different materials.',
   'A lab group places two test blocks in contact and pushes the rear block. The bases have different friction coefficients on the same track.'
 ]);
 if(p.kind==='two-blocks')return pick([
   'A warehouse worker pushes two cartons along the floor; the leading carton sits on a low-friction pad.',
   'A technician pushes a test block into a second block on a straight track. The second block slides on a low-friction pad.'
 ]);
 if(p.kind==='incline')return pick([
   'A worker tests a crate on a dry loading ramp.',
   'A heavy stage prop is released on a rough rehearsal ramp.',
   'A lab group measures how a weighted block behaves on an inclined board.'
 ]);
 return pick([
   'A worker pulls a supply crate along a level floor.',
   'A custodian pushes an equipment box across a level corridor.',
   'A lab group drags a weighted block along a level test board.'
 ]);
}
function theoryCard(p,r){
 const direction=dir=>({label:dir[0],value:dir[1]});
 const make=(q,opts,answer,reason)=>({prompt:q,options:shuffled(opts.map(direction)),value:answer,reason});
 const t=pick(p.extra?['friction','direction','contact']:p.h?['friction','direction','rope']:['friction','direction','normal']);
 if(t==='friction')return make('Which friction model applies just after release?',[['Static friction','static'],['Kinetic friction','kinetic']],r.moves?'kinetic':'static',r.moves?'The drive exceeds the available static friction, so the blocks start sliding.':'Static friction can balance the candidate drive without exceeding its limit, so there is no sliding.');
 if(t==='direction'){
   const along=p.angle?'up the incline':'to the right', against=p.angle?'down the incline':'to the left';
   return make('Which way does block A first move?',[['It starts moving '+along,'positive'],['It starts moving '+against,'negative'],['It remains at rest','rest']],r.acceleration>0?'positive':r.acceleration<0?'negative':'rest',r.moves?'Once static friction is exceeded, the sign of the net force determines the direction.':'Static friction balances the driving force, so the block remains at rest.');
 }
 if(t==='contact')return make('How do the two contact forces between A and B compare?',[['Equal magnitudes, opposite directions','pair'],['A pushes harder because it is pushed from behind','a'],['B pushes harder because it is in front','b']],'pair','The two contact forces are a Newton’s third-law pair: equal magnitudes, opposite directions, different objects. They may both be zero.');
 if(t==='rope')return make('Which force exerted by the rope acts on block B?',[['Tension upward','up'],['Tension downward','down'],['No force from the rope','none']],'up','A taut rope pulls along its length. The rope segment supporting B extends upward from B to the pulley.');
 return make('If the surface gets rougher but the mass, angle and parallel pull stay the same, how does the normal force on A change?',[['It stays the same','same'],['It increases','increase'],['It decreases','decrease']],'same','With no other perpendicular force, N = mg cos θ (or mg on a horizontal surface). Changing the coefficient of friction changes the parallel force, not N.');
}
function targetsFor(p,r,style){
 if(style==='algebra')return ['normal','threshold','net',...(p.extra&&r.moves?['contact']:[]),...(p.h?['tension']:[]),...(r.moves?['kinetic-coeff']:[])];
 return ['acceleration','friction',...(p.h?['tension']:[]),...(p.extra?['contact']:[])];
}
function typeOptions(){
 if(setting.value==='3u')return mode==='advanced'?['two-blocks']:['horizontal'];
 if(mode==='friction')return pulleyOption.checked?['ramp-pulley','table-pulley']:['horizontal','incline','two-blocks','rough-contact'];
 return ['two-blocks','rough-contact',...(pulleyOption.checked?['table-pulley','ramp-pulley']:[])];
}
function refreshOptions(){
 const last=focus.value;focus.replaceChildren();
 const opt=(value,name)=>{const o=document.createElement('option');o.value=value;o.textContent=name;focus.appendChild(o);};
 opt('mixed','Mixed practice'); for(const k of typeOptions())opt(k,kinds[k]);
 if([...focus.options].some(o=>o.value===last))focus.value=last;
 by('force-pulley-label').hidden=setting.value!=='4u';
}
let problem, results, target, previous='';
const clean=(n,d=3)=>round(n,d).toString();
function fmt(n){
 if(!sci.checked||n===0)return Math.abs(n)<.01&&n!==0?Number(n.toPrecision(3)).toString():clean(n);
 const [m,e]=n.toExponential(3).split('e');
 return Number(m)+' × 10'+Number(e).toString().replace(/[-0-9]/g,char=>({'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'}[char]));
}
function formulaReference(p){
 const useComponents=setting.value==='4u', slope=useComponents&&p.angle, rope=!!p.h, contact=!!p.extra;
 const weight=useComponents?'F_g,‖ = −m_A g sin θ; F_g,⊥ = −m_A g cos θ. N_A = m_A g cos θ.'+(slope?'':' Here θ = 0° for the level surface.'):'F_g = mg downward. On a level surface with no other vertical force, N = mg.';
 const limit='For each rough contact, fₛ,max = μₛN and |fₖ| = μₖN. Compare |drive| with '+(p.msB?'the sum of both static limits':'the static limit on A')+' first.';
 const friction=limit+' Friction opposes slip or impending slip.';
 const each=card&&(rope||contact)?'Isolate each block before writing its own ΣF = ma. Compare the two equations only after choosing a positive direction for each.':rope?'A: T '+(slope?'− m_A g sin θ ':'')+'+ f_A = m_A a. B: m_B g − T = m_B a. Both have the same signed acceleration on their chosen axes; T cancels when the equations are added.':contact?'A: F_applied + f_A − C = m_A a. B: C '+(p.msB?'+ f_B ':'')+'= m_B a. C is A’s push on B. The contact pair cancels in the system equation.':null;
 return ['Newton’s second law: ΣF = ma along the chosen axis.',weight,friction,each].filter(Boolean);
}
function explanation(p,r){
 const rope=!!p.h, contact=!!p.extra, rough=!!p.msB, q=(x,u)=>fmt(x)+' '+u, a=q(r.acceleration,'m/s²');
 const text=[];
 if(setting.value==='4u'){
  text.push('Resolve A’s weight by components: F_g,‖ = −('+fmt(p.m)+')('+fmt(G)+') sin '+p.angle+'° = '+q(-r.parallel,'N')+' and F_g,⊥ = −('+fmt(p.m)+')('+fmt(G)+') cos '+p.angle+'° = '+q(-r.normal,'N')+'.');
 }else text.push('Gravity on A is m_Ag = ('+fmt(p.m)+')('+fmt(G)+') = '+q(r.normal,'N')+' downward.');
 text.push('There is no acceleration perpendicular to the surface, so N_A = '+q(r.normal,'N')+'.'+(rough?' For B on a level track, N_B = ('+fmt(p.extra)+')('+fmt(G)+') = '+q(r.normalB,'N')+'.':''));
 if(rope)text.push('Resolve B’s gravity along its downward axis: F_g,B,‖ = ('+fmt(p.h)+')('+fmt(G)+') cos 0° = '+q(r.source,'N')+'; its perpendicular component is m_Bg sin 0° = 0 N. Rope tension is an internal force in the combined system.');
 else if(setting.value==='4u'&&p.pull)text.push('The applied pull or push runs along A’s positive axis: F_applied,‖ = '+fmt(p.pull)+' cos 0° = '+q(p.pull,'N')+'; F_applied,⊥ = '+fmt(p.pull)+' sin 0° = 0 N.');
 text.push('Signed driving force before friction: '+(rope?'m_Bg':'F_applied')+(p.angle?' − m_Ag sin θ':'')+' = '+q(r.source,'N')+(p.angle?' − '+q(r.parallel,'N'):'')+' = '+q(r.drive,'N')+'.');
 text.push('Static test: compare |drive| = '+q(Math.abs(r.drive),'N')+' with '+(rough?'μ_s,A N_A + μ_s,B N_B = ':'μₛ N_A = ')+'('+fmt(p.ms)+')('+fmt(r.normal)+')'+(rough?' + ('+fmt(p.msB)+')('+fmt(r.normalB)+')':'')+' = '+q(r.threshold,'N')+'. '+(r.moves?'The drive is larger, so static friction cannot hold the system.':'Static friction can hold the system.'));
 text.push(r.moves?'Now use kinetic friction opposing the motion: f_A = '+(r.f<0?'−':'+')+'('+fmt(p.mk)+')('+fmt(r.normal)+') = '+q(r.f,'N')+(rough?'; f_B = −('+fmt(p.mkB)+')('+fmt(r.normalB)+') = '+q(r.fB,'N'):'')+'.':'Signed static friction on A exactly balances the drive: f_A = −drive = '+q(r.f,'N')+'.');
 if(target==='kinetic-coeff')text.push('Use the measured friction magnitude to get μₖ,A = |f_A|/N_A = '+fmt(Math.abs(r.f))+'/'+fmt(r.normal)+' = '+fmt(p.mk)+'.');
 if(rope){
  text.push('Separate FBDs: A has T − '+fmt(r.parallel)+' + ('+fmt(r.f)+') = '+fmt(p.m)+'a. B has '+fmt(r.source)+' − T = '+fmt(p.h)+'a. Add to cancel T.');
 }else if(contact){
  text.push('Separate FBDs: A has '+fmt(p.pull)+' + ('+fmt(r.f)+') − C = '+fmt(p.m)+'a. B has C'+(rough?' + ('+fmt(r.fB)+')':'')+' = '+fmt(p.extra)+'a. Add to cancel the equal and opposite contact forces C.');
 }
 text.push('System check: ΣF = '+q(r.drive,'N')+' + ('+q(r.f,'N')+')'+(rough?' + ('+q(r.fB,'N')+')':'')+' = '+q(r.net,'N')+'. Divide by total mass '+q(r.mass,'kg')+' to get a = '+a+'.');
 if(rope)text.push('Return to B: T = m_B(g − a) = ('+fmt(p.h)+')('+fmt(G)+' − ('+fmt(r.acceleration)+')) = '+q(r.tension,'N')+'.');
 if(contact)text.push('Return to B: C = m_Ba'+(rough?' − f_B':'')+' = ('+fmt(p.extra)+')('+fmt(r.acceleration)+')'+(rough?' − ('+fmt(r.fB)+')':'')+' = '+q(r.contact,'N')+'.');
 text.push(r.acceleration===0?'The system stays at rest.':r.acceleration>0?(p.angle?'A moves up the incline.':'A moves right.')+(rope?' B moves down.':''):(p.angle?'A moves down the incline.':'A moves left.')+(rope?' B moves up.':''));
 return text;
}
function render(){
 const p=problem,r=results,k=p.kind;
 by('force-kind').textContent=kinds[k];
 by('force-category-tag').textContent=categoryLabels[category];
 by('force-category-tag').title=propertyNames[category];
 by('force-story').textContent=category==='application'?p.story:'';
 by('force-story').hidden=category!=='application';
 const pieces=['Block A: '+fmt(p.m)+' kg'];
 if(p.h||p.extra)pieces.push('Block B: '+fmt(p.h||p.extra)+' kg');
 if(p.angle)pieces.push('Incline: '+fmt(p.angle)+'°');
 if(!p.h)pieces.push(p.pull?'Applied force on A: '+fmt(p.pull)+' N'+(p.angle?' up the incline':' to the right'):'No applied push or pull on A.');
 pieces.push('Static friction coefficient on A: μₛ = '+fmt(p.ms));
 pieces.push(target==='kinetic-coeff'?'Block A is sliding. Its measured kinetic friction magnitude is '+fmt(Math.abs(r.f))+' N.':'Kinetic friction coefficient on A: μₖ = '+fmt(p.mk));
 if(p.extra)pieces.push(p.msB?'A pushes B by contact. On B, μₛ = '+fmt(p.msB)+' and μₖ = '+fmt(p.mkB)+'.':'A pushes B by contact. B has negligible friction.');
 if(p.h){
  pieces.push(p.angle?'Block A is on the incline. Block B hangs from the other end of the rope.':'Block A is on the level surface. Block B hangs from the other end of the rope.');
  pieces.push('Use a massless rope and frictionless pulley.');
 }
 pieces.push('Released from rest. Use g = '+fmt(G)+' m/s².');
 const list=by('force-facts');list.replaceChildren();
 for(const p of pieces){const li=document.createElement('li');li.textContent=p;list.appendChild(li);}
 const direction=p.angle?'Take up the incline for A as positive.':'Take rightward for A as positive.';
 const positive=direction+(p.h?' This is downward for B.':'');
 by('force-direction').textContent=positive;
 const prompt=card?.prompt||'Find the '+names[target][0]+'.';
 by('force-task').textContent=prompt;
 by('force-unit').textContent=card?'':names[target][1];
 by('force-response').hidden=Boolean(card);
 by('force-rounding').hidden=Boolean(card)||!inQuiz;
 choice.hidden=!card;
 choice.replaceChildren();
 if(card){
  const placeholder=new Option('Choose an answer','');placeholder.disabled=true;choice.add(placeholder);
  for(const option of card.options)choice.add(new Option(option.label,option.value));
  choice.value='';
 }
 setup(by('force-diagram'),p,fmt);
 const reference=by('force-formulas');reference.replaceChildren();
 for(const line of formulaReference(p)){const li=document.createElement('li');li.textContent=line;reference.append(li);}
 drawFreeBodies(by('force-bodies'),p,r,false);
 const ol=by('force-work');ol.replaceChildren();
 const steps=card?[card.reason,...explanation(p,r)]:explanation(p,r);
 for(const text of steps){const li=document.createElement('li');li.textContent=text;ol.appendChild(li);}
 by('force-answer-display').textContent='Answer: '+answerDisplay()+'.';
 by('force-form').hidden=!inQuiz;
 by('force-solution').open=false;
 by('force-fbd-note').textContent='Start with these known forces. Open the worked solution to add friction and any rope or contact forces.';
}
function answerDisplay(){
 if(card)return card.options.find(o=>o.value===card.value).label;
 const unit=names[target][1];return fmt(expectedAnswer())+(unit?' '+unit:'');
}
function expectedAnswer(){
 if(target==='kinetic-coeff')return problem.mk;
 if(target==='threshold')return results.thresholdA;
 return target==='friction'?results.f:results[target];
}
function fresh(){
 const types=typeOptions();
 const priorType=problem?.kind;
 const pool=types.length>1&&priorType?types.filter(t=>t!==priorType):types;
 category=chooseCategory();
 const kind=focus.value==='mixed'?pick(pool):focus.value;
 for(let i=0;i<40;i++){
  problem=produce(kind);
  if(category==='application'&&kind==='horizontal'&&!problem.pull)continue;
  const stamp=JSON.stringify(problem);
  if(!questionIds.has(stamp)&&stamp!==previous){
   previous=stamp;questionIds.add(stamp);
   if(questionIds.size>60)questionIds.delete(questionIds.values().next().value);
   break;
  }
 }
 problem.story=story(problem);
 results=solve(problem);
 card=category==='theory'?theoryCard(problem,results):null;
 target=card?'theory':pick(targetsFor(problem,results,category));
 problem.category=category;
 problem.target=target;
 by('force-response').value='';
 by('force-feedback').textContent='';
 by('force-solution').open=false;
 render();
}
function parseAnswer(raw){
 const supers='⁰¹²³⁴⁵⁶⁷⁸⁹', norm=raw.trim().replace(/([×·*]\s*10)\s*([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,(_,base,exp)=>base+'^'+[...exp].map(d=>d==='⁻'?'-':d==='⁺'?'+':supers.indexOf(d)).join('')).replace(/−/g,'-').replace(/,/g,'').replace(/[×·*]\s*10\s*\^\s*/g,'e').replace(/[Ee]+/g,'e').replace(/\s+/g,'');
 return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(norm)?Number(norm):NaN;
}
by('force-form').addEventListener('submit',ev=>{
 ev.preventDefault();
 if(!inQuiz)return;
 const ans=card?choice.value:parseAnswer(by('force-response').value);
 const feedback=by('force-feedback');
 if(card?!ans:!Number.isFinite(ans)){feedback.textContent=card?'Choose an answer before checking.':'Enter a number. Scientific notation like 4.2e-3 also works.';feedback.dataset.state='wrong';return;}
 const expected=card?card.value:expectedAnswer();
 const tolerance=card?0:Math.max(.005+1e-10,Math.abs(expected)*.0015);
 const okay=card?ans===expected:Math.abs(ans-expected)<=tolerance;
 feedback.textContent=okay?'Correct. Open the worked solution to compare your steps.':card?'Not quite. Try again, or compare with the explanation.':'Not quite. Check your signs, givens and units; then try again.';
 feedback.dataset.state=okay?'right':'wrong';
 const prompt=[by('force-story').textContent,...[...by('force-facts').children].map(li=>li.textContent),by('force-direction').textContent,by('force-task').textContent].filter(Boolean).join(' ');
 globalThis.FPLTrackCheck?.('quiz',problem,okay,{
  prompt,
  formula:formulaReference(problem).join('\n'),
  answer:card?card.options.find(o=>o.value===ans).label:String(ans),
  correctAnswer:answerDisplay(),
  solution:[...by('force-work').children].map(li=>li.textContent).join('\n'),
  figure:['force-diagram','figure',true]
 });
});
by('force-solution').addEventListener('toggle',()=>{
 const open=by('force-solution').open;
 drawFreeBodies(by('force-bodies'),problem,results,open);
 by('force-fbd-note').textContent=open?'Arrows give direction, not magnitude. A and B are drawn separately when the setup has two blocks.':'Start with these known forces. Open the worked solution to add friction and any rope or contact forces.';
});
setting.addEventListener('change',()=>{if(setting.value==='3u')pulleyOption.checked=false;refreshOptions();fresh();});
pulleyOption.addEventListener('change',()=>{
 refreshOptions();
 if(mode==='friction'&&pulleyOption.checked)focus.value='ramp-pulley';
 fresh();
});
quizButton.addEventListener('click',()=>{
 inQuiz=!inQuiz;
 quizButton.setAttribute('aria-pressed',String(inQuiz));
 quizButton.textContent=inQuiz?'Exit quiz mode':'Quiz mode';
 by('force-new').textContent=inQuiz?'New problem':'New example';
 categoryBag=[];
 const chosen=focus.value;
 // Preserve the selected physical setup when moving between Explore and Quiz.
 focus.value=typeOptions().includes(chosen)?chosen:'mixed';categoryControl.value='mixed';
 fresh();
});
categoryControl.addEventListener('change',()=>{categoryBag=[];fresh();});
focus.addEventListener('change',fresh);sci.addEventListener('change',fresh);
by('force-new').addEventListener('click',fresh);
const requestedSetup=new URLSearchParams(location.search);
if(mode==='friction'&&requestedSetup.get('level')==='4u')setting.value='4u';
refreshOptions();
if(typeOptions().includes(requestedSetup.get('setup')))focus.value=requestedSetup.get('setup');
fresh();
