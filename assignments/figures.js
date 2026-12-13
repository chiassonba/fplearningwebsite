'use strict';
// Parse the limited graph notation emitted by FPLab, never executable expressions.
function graphFunction(source){
 const [lhs,rhs]=source.replaceAll('−','-').replaceAll('²','^2').replace(/\s/g,'').split('=');
 if(lhs==='x')return {vertical:Number(rhs)};
 const coef=v=>v==='-'?-1:!v||v==='+'?1:Number(v);
 const standard=lhs.match(/^([+-]?\d*)x([+-]\d*)y$/);
 if(standard)return x=>(Number(rhs)-coef(standard[1])*x)/coef(standard[2]);
 if(lhs!=='y'&&lhs!=='f(x)')throw Error();
 let i=0;
 function atom(){
  const c=rhs[i];
  if(c==='x'){i++;return x=>x;}
  if(c==='('||c==='|'){
   i++;
   const f=sum();
   if(rhs[i++]!==(c==='('?')':'|'))throw Error();
   return c==='('?f:x=>Math.abs(f(x));
  }
  if(rhs.startsWith('sqrt',i)){i+=4;const f=atom();return x=>Math.sqrt(f(x));}
  const num=rhs.slice(i).match(/^\d+(?:\.\d+)?/);
  if(!num)throw Error();
  i+=num[0].length;return ()=>Number(num[0]);
 }
 function power(){
  const f=atom();
  if(rhs[i]!=='^')return f;
  i++;const g=atom();return x=>f(x)**g(x);
 }
 function sum(){
  const terms=[];
  do{
   const sign=rhs[i]==='-'?-1:1;
   if(/[+-]/.test(rhs[i]))i++;
   let f=power();
   while(i<rhs.length&&('x(/*'.includes(rhs[i])||(rhs[i]==='|'&&rhs.indexOf('|',i+1)>i))){
    const divide=rhs[i]==='/';
    if(divide||rhs[i]==='*')i++;
    const a=f,b=power();f=divide?x=>a(x)/b(x):x=>a(x)*b(x);
   }
   terms.push(x=>sign*f(x));
  }while(i<rhs.length&&/[+-]/.test(rhs[i]));
  return x=>terms.reduce((n,f)=>n+f(x),0);
 }
 const fn=sum();if(i!==rhs.length)throw Error();return fn;
}
function graphChart(graph){
 const paths=[],labels=[];
 const path=(points,role)=>paths.push({points,role});
 for(let i=-10;i<=10;i+=2){
  path([[i*14,-140],[i*14,140]],i?'guide':'outline');
  path([[-140,i*14],[140,i*14]],i?'guide':'outline');
  if(i&&i%4===0)labels.push({x:i*14,y:15,text:i},{x:-12,y:-14*i,text:i});
 }
 graph.forEach((eq,j)=>{
  const f=graphFunction(eq),role=j?'second':'accent';
  if(f.vertical!=null)return path([[14*f.vertical,-140],[14*f.vertical,140]],role);
  let pts=[];
  for(let n=-500;n<=500;n++){
   const x=n/50,y=f(x);
   if(Math.abs(y)<=10)pts.push([14*x,-14*y]);
   else if(pts.length){path(pts,role);pts=[];}
  }
  if(pts.length)path(pts,role);
 });
 return {paths,labels};
}
const diagrams={
 orbit:'M70 85a90 70 0 1 0 180 0a90 70 0 1 0 -180 0 M115 85a45 36 0 1 0 90 0a45 36 0 1 0 -90 0 M155 85h10m-5 -5v10',
 drift:'M22 40L78 16L125 35L104 62L133 78L86 152L68 111L84 86L29 67Z M220 20L284 27L300 82L246 152L211 119L231 87L193 70Z M130 52H190M145 93H205',
 division:'M15 85a42 42 0 1 0 84 0a42 42 0 1 0 -84 0 M110 85H180l-12 -8m12 8l-12 8 M205 44a32 32 0 1 0 64 0a32 32 0 1 0 -64 0 M205 130a32 32 0 1 0 64 0a32 32 0 1 0 -64 0',
 parallel:'M45 77V28H135l7 -8 14 16 14 -16 14 16 7 -8H275V145H45V99 M25 77H65 M33 99H57 M90 28V93H135l7 -8 14 16 14 -16 14 16 7 -8H235V28',
 spiral:'M160 85h22v-22h-44v44h66v-66h-88v88h110v-110H94v132h154',
 series:'M45 77V28H80l7 -8 14 16 14 -16 7 8H149l7 -8 14 16 14 -16 7 8H210l7 -8 14 16 14 -16 7 8H275V145H45V99 M25 77H65 M33 99H57',
 angle:'M25 125H295 M150 125L210 30',pulley:'M112 130V50 A48 40 0 1 1 208 50V90 M88 130h48v25H88z M184 90h48v25h-48z',
 heat:'M110 30V140H210V30 M110 80H210 M130 110h60 M140 55l10 -15 10 15 10 -15 10 15',
 triangle:'M45 140L125 30L275 140Z',vectors:'M45 140L125 30l-3 16m3 -16l-16 7 M45 140H245l-13 -7m13 7l-13 7 M125 30H305L245 140',
 dot:'M50 90L210 25l-16 -2m16 2l-9 14 M50 90L260 150l-11 -12m11 12l-16 4',
 line:'M40 20V150H290 M65 125L245 37 M61 125h8 M241 37h8',
 slits:'M94 14V55M94 65V105M94 115V155 M94 60L267 33L94 110 M267 15V155',
 normal:'M127 68h66v44h-66z M160 68V12l-8 12m8 -12l8 12 M160 112v50l-8 -12m8 12l8 -12',
 forces:'M125 60h70v55h-70z M125 87H50l12 -8m-12 8l12 8 M195 87H285l-12 -8m12 8l-12 8',
 motion:'M60 85h60v30H60z M140 100H270l-13 -8m13 8l-13 8 M30 125H290',
 right:'M50 140H265V28Z M246 140v-19h19',sun:'M30 140H290 M160 140V25 M160 140L255 45 M240 45H255V60',
 similar:'M20 130H110L60 70Z M140 130H300L211 23Z',
 spring:'M30 40V140 M30 90H60l10 -25 20 50 20 -50 20 50 20 -50 20 50 10 -25H220 M220 60h60v60h-60z',
 sine:'M30 140H280L200 25Z',box:'M55 60H215V145H55Z M55 60L110 25H270V110L215 145 M215 60L270 25',
 exchange:'M60 72H260l-14 -9 M260 108H60l14 9',pyramid:'M40 150H280L160 16Z M80 105H240 M120 60H200',
 lens:'M20 90H300 M160 14Q120 90 160 166Q200 90 160 14 M52 90V36l-7 10m7 -10l7 10 M52 36H149',
 circuit:'M48 80V35H120l8 -10 16 20 16 -20 16 20 16 -20 8 10H272V145H48V100 M28 80H68 M36 100H60',
 net:'M100 15h45v135h-45z M55 60h180v45H55z M190 60v45',
 cut:'M65 25H190V65H255V145H65Z',dome:'M75 140V100A85 85 0 0 1 245 100V140Z M75 100H245',
 fault:'M10 70H110L245 150 M125 70H310 M170 70L200 25L230 70 M75 90L140 130',
 cell:'M40 85a120 70 0 1 0 240 0a120 70 0 1 0 -240 0 M115 85a30 30 0 1 0 60 0a30 30 0 1 0 -60 0 M75 60q20 -30 25 0t-25 0 M210 88q30 -20 20 10t-20 -10',
 reaction:'M20 145V20 M20 145H300 M25 102H85C120 102 128 20 165 20S200 120 245 120H290',
 cylinder:'M80 44a80 25 0 1 0 160 0a80 25 0 1 0 -160 0 M80 44V130a80 25 0 0 0 160 0V44',
 chain:'M35 125L95 55L155 125L215 55L275 125',
 rational:'M10 85H310 M160 10V160 M15 100Q130 100 142 160 M178 10Q190 70 305 70'
};
function assignmentFigure(t){
 const fig=document.createElement('figure');
 if(t.lattice){
  const {basis,atoms}=t.lattice;
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=580;
  canvas.style.cssText='width:100%;touch-action:pan-y;cursor:grab';
  canvas.setAttribute('aria-label','Rotatable unit cell of the mystery mineral');
  const ctx=canvas.getContext('2d');
  let angle=.55;
  const corners=Array.from({length:8},(_,i)=>[i&1,(i>>1)&1,(i>>2)&1]);
  function draw(){
   const project=point=>{
    const [x,y,z]=[0,1,2].map(i=>basis.reduce((sum,b,j)=>sum+b[i]*(point[j]-.5),0));
    const c=Math.cos(angle),s=Math.sin(angle);
    return [x*c-y*s,.4*(x*s+y*c)-.9165*z,x*s+y*c];
   };
   const pts=corners.map(project);
   const scale=245/Math.max(...pts.map(([x,y])=>Math.max(Math.abs(x),Math.abs(y))));
   ctx.setTransform(1,0,0,1,360,290);ctx.clearRect(-360,-290,720,580);
   ctx.strokeStyle='#99b4d4';ctx.lineWidth=3;
   pts.forEach(([x,y],i)=>{
    for(const bit of [1,2,4])if(!(i&bit)){
     const [a,b]=pts[i|bit];ctx.beginPath();ctx.moveTo(x*scale,y*scale);ctx.lineTo(a*scale,b*scale);ctx.stroke();
    }
   });
   for(const [x,y,z] of atoms.map(project).sort((a,b)=>a[2]-b[2])){
    ctx.beginPath();ctx.fillStyle='#8be9cf';ctx.arc(x*scale,y*scale,12,0,2*Math.PI);ctx.fill();
   }
  }
  draw();
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle+=e.movementX*.015;draw();}};
  const rotate=document.createElement('button');rotate.textContent='Rotate unit cell';
  rotate.onclick=()=>{angle+=Math.PI/6;draw();};
  fig.append(canvas,rotate);return fig;
 }
 if(t.art){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 460 285');svg.setAttribute('role','img');svg.setAttribute('aria-label',t.art.desc);
  for(const {tag,attrs,textContent} of t.art.nodes){
   if(!['line','path','text','rect','circle','polygon','ellipse'].includes(tag))continue;
   const el=document.createElementNS(svg.namespaceURI,tag);
   for(const [k,v] of Object.entries(attrs)){
    if(/^(x|y|x1|y1|x2|y2|fill|stroke|font-family|font-size|text-anchor|stroke-width|stroke-dasharray|d|stroke-linejoin|height|width|cx|cy|rx|ry|r|opacity|points)$/.test(k)&&!String(v).includes('url('))el.setAttribute(k,v);
   }
   if(textContent!=null)el.textContent=textContent;
   svg.append(el);
  }
  const cap=document.createElement('figcaption');
  cap.textContent=[...t.art.labels,t.art.note].filter(Boolean).join(' · ');fig.append(svg,cap);return fig;
 }
 if(t.diagram||t.graph){
  const d=t.diagram||graphChart(t.graph);
  const f=globalThis.FPLAssignmentChart(d,t.graph?.join('   •   ')||t.title);
  for(const [i,p] of d.paths.entries()){
   const el=f.querySelector('svg').children[i];
   if(p.role==='second')el.setAttribute('stroke','#f2ca7c');
   if(p.role==='guide'&&!t.diagram)el.setAttribute('opacity','.18');
  }
  return f;
 }
 const kind=t.visual||({
  'circuit-lab':t.prompt.includes('parallel')?'parallel':t.prompt.includes('series')?'series':'circuit',
  'electron-cloud':'orbit','molecule-builder':'orbit','continental-drift-lab':'drift','ulam-spiral':'spiral','ray-optics-bench':'lens','geometry-composite-area':t.prompt.includes('semicircle')?'dome':'cut',
  'geometry-composite-volume':t.prompt.includes('cylinder')?'dome':'box','geometry-nets':t.prompt.includes('cylinder')?'cylinder':'net',
  'perfect-cuboid':'box','plate-interactions-lab':'fault','cellular-model':'cell','mitosis-lab':'division',
  'voltaic-pile':'circuit','electrochemistry':'exchange','activation-energy':'reaction','acid-base-titration':'heat',
  'organic-namer':'chain','stoichiometry-lab':'exchange','equation-balancer':'exchange','rational-functions':'rational'
 })[t.lab];
 if(diagrams[kind]){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 320 175');svg.setAttribute('role','img');svg.setAttribute('aria-label',t.title+' schematic');
  const path=document.createElementNS(svg.namespaceURI,'path');
  let shape=diagrams[kind];
  if(kind==='chain'){
   const count=Number(t.prompt.match(/\d+/)?.[0])||4;
   shape=Array.from({length:count},(_,i)=>(i?'L':'M')+(30+i*260/Math.max(1,count-1))+' '+(i%2?60:110)).join(' ');
  }
  if(kind==='lens'&&t.prompt.includes('diverging'))shape='M20 90H300 M130 14Q175 90 130 166H190Q145 90 190 14Z M52 90V36l-7 10m7 -10l7 10';
  path.setAttribute('d',shape);path.setAttribute('stroke','#8be9cf');path.setAttribute('fill','none');path.setAttribute('stroke-width','2.5');svg.append(path);
  fig.append(svg);
  const cap=document.createElement('figcaption');
  cap.textContent='Schematic · not to scale'+(t.labels?' · '+t.labels.join('    /    '):'');
  fig.append(cap);
 }else{
  const cue=document.createElement('div');cue.className='cue';
  let parts=t.prompt.match(/[−-]?\d+(?:\.\d+)?(?:\/\d+)?/g)||[];
  if(t.lab==='letter-blends')parts=[t.prompt.split(': ')[1]?.split('.')[0]||t.prompt.split(' ').at(-1).replace('?','')];
  if(t.lab==='power-words')parts=t.prompt.match(/“[^”]+”/g)||[t.prompt.split('.')[0]];
  if(t.lab==='collatz')parts=[parts[0],'→','?'];
  if(t.lab==='goldbach-conjecture'&&parts.length===2)parts=[parts[0],'+',parts[1],'=','?'];
  if(t.lab==='twin-prime-gaps'&&parts.length===2)parts=[parts[0],'↔',parts[1]];
  if(t.lab==='divisor-sums')parts=['Factors of',...parts];
  if(t.lab==='data-management'&&parts.length===2)parts=['Q₁',parts[0],'Q₃',parts[1]];
  for(const text of parts.length?parts:[t.title]){
   const tile=document.createElement('span');tile.textContent=text;cue.append(tile);
  }
  fig.append(cue);
 }
 return fig;
}
