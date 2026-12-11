
const G=9.81;
const atwoodKinds=['atwood','atwood-balanced','atwood-unknown','atwood-tension','atwood-motion'];
const isAtwoodKind=kind=>atwoodKinds.includes(kind);
const between=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=(a)=>a[between(0,a.length-1)];
const round=(n,d=3)=>Number(n.toFixed(d));
const mu=()=>between(12,60)/100;
function solve(p){
 const angle=p.angle*Math.PI/180, normal=p.m*G*Math.cos(angle), parallel=p.m*G*Math.sin(angle);
 const source=p.pull+p.h*G, drive=source-parallel, threshold=p.ms*normal;
 const moves=Math.abs(drive)>threshold+1e-9;
 const f=moves?-Math.sign(drive)*p.mk*normal:-drive;
 const acceleration=moves?(drive+f)/(p.m+p.h+(p.extra||0)):0;
 return {normal,parallel,source,drive,threshold,moves,f,acceleration,contact:(p.extra||0)*acceleration,tension:p.h*(G-acceleration),net:drive+f};
}
function produce(kind,sci){
 const scale=sci?pick([.001,.01,10,100]):1;
 const base={kind,m:between(3,22)*scale,h:0,angle:0,pull:0,ms:0,mk:0};
 if(kind==='two-blocks')base.extra=between(2,12)*scale;
 if(isAtwoodKind(kind)){
   base.angle=90;
   const hanging=Math.round(base.m/scale)+pick([-1,1])*between(2,10);
   base.h=kind==='atwood-balanced'?base.m:(hanging>0?hanging:Math.round(base.m/scale)+2)*scale;
   if(kind==='atwood-unknown'||kind==='atwood-tension')base.unknown=pick(['A','B']);
   if(kind==='atwood-motion')base.elapsed=between(6,22)/10;
   return base;
 }
 base.ms=mu();base.mk=round(base.ms*between(42,86)/100,2);
 if(kind==='incline'||kind==='ramp-pulley')base.angle=between(14,46);
 const parallel=base.m*G*Math.sin(base.angle*Math.PI/180), limit=base.ms*base.m*G*Math.cos(base.angle*Math.PI/180);
 if(kind.endsWith('pulley')){
   const factor=pick([.38,.66,1.45,1.8,2.1]);
   let hanging=Math.max(.5,round((parallel+limit*factor*(kind==='ramp-pulley'&&between(1,3)===1?-1:1))/G/scale,1));
   if(hanging===base.m/scale || Math.abs(hanging*scale-base.m)<scale*.01)hanging=round(hanging+.1,1);
   base.h=hanging*scale;
 }else if(kind==='incline'&&between(1,3)===1){base.pull=0;}
 else {base.pull=Math.max(0,round((parallel+limit*pick([-1.65,-.65,.45,.72,1.35,1.8,2.1]))/scale,1)*scale);}
 return base;
}


const NS='http://www.w3.org/2000/svg';
function svgNode(root,tag,attrs={},text=''){
 const el=document.createElementNS(NS,tag);
 for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
 if(text)el.textContent=text;root.appendChild(el);return el;
}
function setup(svg,p,fmt){
 svg.replaceChildren();
 svg.setAttribute('viewBox',isAtwoodKind(p.kind)?'118 0 360 290':'0 0 530 315');
 const add=(t,a,s)=>svgNode(svg,t,a,s);
 const line=(x1,y1,x2,y2,extra={})=>add('line',{x1,y1,x2,y2,stroke:'#51677c','stroke-width':3,...extra});
 const label=(x,y,s,extra={})=>add('text',{x,y,'font-size':16,'text-anchor':'middle',fill:'#183447',...extra},s);
 const box=(x,y,w,h,s,transform='')=>{add('rect',{x,y,width:w,height:h,rx:5,fill:'#a2eacb',stroke:'#115754','stroke-width':2,transform});label(x+w/2,y+h/2+5,s,{'font-weight':700,transform});};
 const pulley=(x,y)=>{add('circle',{'data-pulley':'rim',cx:x,cy:y,r:17,fill:'#e8eff8',stroke:'#354f68','stroke-width':3});add('circle',{cx:x,cy:y,r:4,fill:'#354f68'});};
 const rope={stroke:'#27405b','stroke-width':2};
 const defs=add('defs',{}),marker=svgNode(defs,'marker',{id:'pull-tip',viewBox:'0 0 12 12',refX:10,refY:6,markerWidth:8,markerHeight:8,orient:'auto-start-reverse'});
 svgNode(marker,'path',{d:'M1 1L11 6L1 11Z',fill:'#175c9d'});
 const arrow=(x1,y1,x2,y2)=>line(x1,y1,x2,y2,{stroke:'#175c9d','stroke-width':3,'marker-end':'url(#pull-tip)'});
 if(isAtwoodKind(p.kind)){
  line(300,33,300,72);line(263,34,337,34);
  line(269,72,269,163,rope);line(331,72,331,218,rope);
  add('circle',{cx:300,cy:72,r:31,fill:'#e8eff8',stroke:'#354f68','stroke-width':3});
  add('circle',{cx:300,cy:72,r:5,fill:'#354f68'});
  add('path',{d:'M269 72a31 31 0 0 1 62 0',fill:'none',...rope});
  box(241,163,56,42,'A');box(303,218,56,42,'B');
  label(187,189,p.unknown==='A'?'? kg':fmt(p.m)+' kg');label(417,244,p.unknown==='B'?'? kg':fmt(p.h)+' kg');
  arrow(220,151,220,100);label(198,127,'+');
  arrow(384,134,384,190);label(412,152,'+');
  return;
 }
 const t=p.angle*Math.PI/180, c=Math.cos(t), s=Math.sin(t);
 const ox=66,oy=222, len=300;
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
  add('path',{'data-rope':'continuous',d:'M'+anchor.join(' ')+' L'+tangent.join(' ')+' A17 17 0 0 1 '+hx+' '+py+' V'+hy,fill:'none',...rope});
  box(hx-32,hy,64,42,'B');
  label(hx,hy+64,fmt(p.h)+' kg');
  arrow(hx+46,hy-88,hx+46,hy-33);
  label(hx+63,hy-63,'+');
 } else if(p.pull){
  const [ax,ay]=pos(p.extra?26:175,25),[ex,ey]=pos(p.extra?95:256,25);
  arrow(ax,ay,ex,ey);const [tx,ty]=pos(p.extra?60:236,56);
  label(tx,ty,fmt(p.pull)+' N');
 }
 const [dx,dy]=pos(177,-32),[fx,fy]=pos(259,-32);
 arrow(dx,dy,fx,fy);
 label(fx+14,fy+5,'+');
}



function drawFreeBodies(root,p,r){
 root.replaceChildren();
 const isAtwood=isAtwoodKind(p.kind);
 const angle=isAtwood?0:p.angle*Math.PI/180;
 const x=[Math.cos(angle),-Math.sin(angle)], y=[-Math.sin(angle),-Math.cos(angle)];
 const invert=vec=>vec.map(n=>-n);
 let a=[['W_A',[0,1],72,'#8c2740']];
 if(isAtwood)a.push(['T',[0,-1],73,'#235f9c']);
 else{
  a.push(['N',y,83,'#146150']);
  if(p.h)a.push(['T',x,82,'#235f9c']);
  if(p.pull)a.push(['F_applied',x,82,'#235f9c']);
  if(p.extra&&r.moves)a.push(['F_B on A',invert(x),89,'#643e94']);
  if(Math.abs(r.f)>1e-12){
    const fDir=r.f>0?x:invert(x);
    a.push([r.moves?'f_k':'f_s',fDir,82,'#8c451d']);
  }
 }
 const weights=[['Block A',a]];
 if(p.h)weights.push(['Block B',[['W_B',[0,1],72,'#8c2740'],['T',[0,-1],73,'#235f9c']]]);
 if(p.extra)weights.push(['Block B',[['W_B',[0,1],72,'#8c2740'],['N',[0,-1],73,'#146150'],...(r.moves?[['F_A on B',[1,0],73,'#643e94']]:[])]]);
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
    const [base,sub]=name.split('_');label.appendChild(document.createTextNode(base));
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
 'two-blocks':'Two blocks pushing against each other',
 atwood:'Unequal masses: find the forces or acceleration',
 'atwood-balanced':'Balanced masses: equilibrium',
 'atwood-unknown':'Unknown mass from measured acceleration',
 'atwood-tension':'Unknown mass from measured tension',
 'atwood-motion':'Motion after release: speed or displacement'
};
const names={
 acceleration:['acceleration of the system','m/s²'],
 normal:['normal force on block A','N'],
 threshold:['maximum possible static friction on block A','N'],
 friction:['signed friction force on block A','N'],
 net:['signed net force on the system, using the chosen positive direction','N'],
 tension:['rope tension','N'],
 contact:['horizontal force that block A exerts on block B','N'],
 mass:['unknown block’s mass','kg'],
 speed:['speed of block B at the stated time','m/s'],
 displacement:['signed displacement of block B from its starting point','m']
};
const setting=by('force-level'), pulleyOption=by('force-pulley'), focus=by('force-focus'), sci=by('force-sci');
function typeOptions(){
 if(mode==='atwood')return atwoodKinds;
 if(setting.value==='3u')return mode==='advanced'?['two-blocks']:['horizontal'];
 const options=mode==='advanced'?['two-blocks','incline']:['horizontal','incline'];
 if(pulleyOption.checked)options.push(...(mode==='advanced'?['table-pulley','ramp-pulley','atwood']:['ramp-pulley']));
 return options;
}
function refreshOptions(){
 const last=focus.value;focus.replaceChildren();
 const opt=(value,name)=>{const o=document.createElement('option');o.value=value;o.textContent=name;focus.appendChild(o);};
 opt('mixed','Mixed practice'); for(const k of typeOptions())opt(k,kinds[k]);
 if([...focus.options].some(o=>o.value===last))focus.value=last;
 by('force-pulley-label').hidden=mode==='atwood'||setting.value!=='4u';
}
let problem, results, target, previous='';
const clean=(n,d=3)=>round(n,d).toString();
function fmt(n){
 if(!sci.checked||n===0)return Math.abs(n)<.01&&n!==0?Number(n.toPrecision(3)).toString():clean(n);
 const [m,e]=n.toExponential(3).split('e');
 return Number(m)+' × 10'+Number(e).toString().replace(/[-0-9]/g,char=>({'-':'⁻',0:'⁰',1:'¹',2:'²',3:'³',4:'⁴',5:'⁵',6:'⁶',7:'⁷',8:'⁸',9:'⁹'}[char]));
}
function explanation(p,r){
 const over=isAtwoodKind(p.kind), rope=p.h>0, roundValue=(x,u)=>fmt(x)+' '+u;
 const text=[];
 if(p.unknown){
  const a=p.unknown==='A', known=a?'B':'A';
  text.push('Take upward for A and downward for B as positive. Both blocks have the same signed acceleration on these axes.');
  text.push('By components along the rope: T + mᴬg cos 180° = mᴬa and mᴮg cos 0° − T = mᴮa. Thus T = mᴬ(g + a) = mᴮ(g − a).');
  if(p.kind==='atwood-tension')text.push('Use the measured tension and known block '+known+': '+(a?'a = g − T/mᴮ':'a = T/mᴬ − g')+' = '+roundValue(r.acceleration,'m/s²')+'.');
  else text.push('The signed acceleration is given: a = '+roundValue(r.acceleration,'m/s²')+'.');
  text.push(p.kind==='atwood-tension'?(a?'mᴬ = T/(g + a)':'mᴮ = T/(g − a)')+' = '+roundValue(a?p.m:p.h,'kg')+'.':(a?'mᴬ = mᴮ(g − a)/(g + a)':'mᴮ = mᴬ(g + a)/(g − a)')+' = '+roundValue(a?p.m:p.h,'kg')+'.');
  return text;
 }
 if(over){
  text.push('Project each weight onto the positive direction for its own block before combining the equations. For B, Wᴮ‖ = +mᴮg cos 0°; for A, Wᴬ‖ = mᴬg cos 180° = −mᴬg. Each perpendicular weight component has magnitude mg sin 0° = 0 N.');
  text.push('Use downward for B and upward for A as positive. The driving force is (mᴮ − mᴬ)g = '+roundValue(r.drive,'N')+'.');
 }else{
  if(setting.value==='4u'){
    const theta=p.angle+'°';
    text.push('Resolve A’s weight first with + along the surface and + away from it: Wᴬ‖ = −mᴬg sin '+theta+' = '+roundValue(-r.parallel,'N')+'; Wᴬ⊥ = −mᴬg cos '+theta+' = '+roundValue(-r.normal,'N')+'.');
    text.push(rope?'B hangs vertically. Its weight projects as Wᴮ‖ = +mᴮg cos 0°; perpendicular to the rope, Wᴮ⊥ = mᴮg sin 0° = 0 N. Rope tension on A points along the surface; on B it points upward.':'The pull is parallel to the surface: F‖ = +F cos 0°; F⊥ = F sin 0° = 0 N.');
  }
  text.push('Normal force on block A: N = '+(p.angle?'mᴬg cos θ':'mᴬg')+' = '+roundValue(r.normal,'N')+'.');
  text.push('Before friction, the signed driving force is '+(rope?'mᴮg':'F applied')+(p.angle?' − mᴬg sin θ':'')+' = '+roundValue(r.drive,'N')+'.');
  text.push('Maximum static friction is μₛN = '+roundValue(r.threshold,'N')+'. '+(!r.moves?'The block stays at rest. Static friction exactly balances the driving force.':'The system moves. Kinetic friction opposes that motion with magnitude μₖN.'));
  text.push('Signed friction force on A: '+roundValue(r.f,'N')+'.');
 }
 text.push('Signed net force: '+roundValue(r.net,'N')+'. Divide this by the total mass '+roundValue(p.m+p.h+(p.extra||0),'kg')+' to get a = '+roundValue(r.acceleration,'m/s²')+'.');
 if(rope)text.push('For B, mᴮg − T = mᴮa, so T = mᴮ(g − a) = '+roundValue(r.tension,'N')+'.');
 if(p.extra)text.push('Block B has negligible friction. The push from A is the only horizontal force on B: F = mᴮa = '+roundValue(r.contact,'N')+'.');
 if(p.elapsed)text.push('Released from rest. At t = '+roundValue(p.elapsed,'s')+', '+(target==='speed'?'speed = |at| = '+roundValue(Math.abs(r.acceleration*p.elapsed),'m/s'):'B’s signed displacement is ½at² = '+roundValue(.5*r.acceleration*p.elapsed**2,'m'))+'.');
 const dir=r.acceleration===0?'The system stays at rest.':r.acceleration>0?(over?'B moves down and A moves up.':p.angle?'A moves up the incline.':'A moves right.'):(over?'A moves down and B moves up.':p.angle?'A moves down the incline.':'A moves left.');
 text.push(dir+(rope&&!over&&r.acceleration!==0?(r.acceleration>0?' B moves down.':' B moves up.') : ''));
 return text;
}
function render(){
 const p=problem,r=results,k=p.kind;
 by('force-kind').textContent=kinds[k];
 const pieces=['Block A: '+(p.unknown==='A'?'unknown mass':fmt(p.m)+' kg')];
 if(p.h||p.extra)pieces.push('Block B: '+(p.unknown==='B'?'unknown mass':fmt(p.h||p.extra)+' kg'));
 if(k==='atwood-unknown')pieces.push('Measured acceleration of B: '+fmt(Math.abs(r.acceleration))+' m/s² '+(r.acceleration>0?'downward':'upward')+'.');
 if(k==='atwood-tension')pieces.push('Measured rope tension: '+fmt(r.tension)+' N.');
 if(p.elapsed)pieces.push('Time since release: '+fmt(p.elapsed)+' s. Assume neither block has reached a stop.');
 if(p.angle&&!isAtwoodKind(k))pieces.push('Incline: '+fmt(p.angle)+'°');
 if(!p.h)pieces.push(p.pull?'Applied force on A: '+fmt(p.pull)+' N'+(p.angle?' up the incline':' to the right'):'No applied push or pull on A.');
 if(!isAtwoodKind(k))pieces.push('Static friction coefficient μₛ = '+fmt(p.ms),'Kinetic friction coefficient μₖ = '+fmt(p.mk));
 if(p.extra)pieces.push('A pushes B by contact. B has negligible friction.');
 if(p.h){
  if(k==='ramp-pulley')pieces.push('Block A rests on the incline. Block B hangs from the other end of the rope.');
  pieces.push('Use a massless rope and frictionless pulley.');
 }
 pieces.push('Released from rest. Use g = '+fmt(G)+' m/s².');
 const list=by('force-facts');list.replaceChildren();
 for(const p of pieces){const li=document.createElement('li');li.textContent=p;list.appendChild(li);}
 const direction=isAtwoodKind(k)?'Take downward for B and upward for A as positive.': p.angle?'Take up the incline for A as positive.':'Take rightward for A as positive.';
 const positive=direction+(p.h&&!isAtwoodKind(k)?' This is downward for B.':'');
 by('force-direction').textContent=positive;
 by('force-question').textContent='Find the '+(target==='mass'?'mass of block '+p.unknown:names[target][0])+'.';
 by('force-unit').textContent=names[target][1];
 setup(by('force-diagram'),p,fmt);
 drawFreeBodies(by('force-bodies'),p,r);
 const ol=by('force-work');ol.replaceChildren();
 for(const text of explanation(p,r)){const li=document.createElement('li');li.textContent=text;ol.appendChild(li);}
 by('force-answer-display').textContent='Answer: '+fmt(expectedAnswer())+' '+names[target][1]+'.';
}
function expectedAnswer(){
 if(target==='mass')return problem.unknown==='A'?problem.m:problem.h;
 if(target==='speed')return Math.abs(results.acceleration*problem.elapsed);
 if(target==='displacement')return .5*results.acceleration*problem.elapsed**2;
 return target==='friction'?results.f:results[target];
}
function fresh(){
 const types=typeOptions();
 const priorType=problem?.kind;
 const pool=types.length>1&&priorType?types.filter(t=>t!==priorType):types;
 const kind=focus.value==='mixed'?pick(pool):focus.value;
 for(let i=0;i<20;i++){problem=produce(kind,sci.checked);if(JSON.stringify(problem)!==previous)break;}
 previous=JSON.stringify(problem);results=solve(problem);
 const targets=problem.unknown?['mass']:problem.elapsed?['speed','displacement']:isAtwoodKind(kind)?['acceleration','tension','net']:['acceleration','normal','friction','net','threshold',...(problem.h?['tension']:[]),...(problem.extra?['contact']:[])];
 target=pick(targets);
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
 const ans=parseAnswer(by('force-response').value);
 const feedback=by('force-feedback');
 if(!Number.isFinite(ans)){feedback.textContent='Enter a number. Scientific notation like 4.2e-3 also works.';feedback.dataset.state='wrong';return;}
 const expected=expectedAnswer();
 const tolerance=Math.max(Math.abs(expected)*.012, Math.abs(expected)<.005?.000001:.004);
 const okay=Math.abs(ans-expected)<=tolerance;
 feedback.textContent=okay?'Correct. The worked solution is below.':'Not quite. Check the direction, your units and whether static friction can hold the system.';
 feedback.dataset.state=okay?'right':'wrong';
 if(okay)by('force-solution').open=true;
});
setting.addEventListener('change',()=>{if(setting.value==='3u')pulleyOption.checked=false;refreshOptions();fresh();});
pulleyOption.addEventListener('change',()=>{
 refreshOptions();
 if(mode==='friction'&&pulleyOption.checked)focus.value='ramp-pulley';
 fresh();
});
focus.addEventListener('change',fresh);sci.addEventListener('change',fresh);
by('force-new').addEventListener('click',fresh);
refreshOptions();fresh();
