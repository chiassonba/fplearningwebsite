(() => {
'use strict';
const all=window.FPLMinerals,$=id=>document.getElementById(id),root=document.querySelector('.mineral-lab'),canvas=$('min-model'),ctx=canvas.getContext('2d');
const palette={Ca:'#93d5aa',C:'#b6c8df',O:'#ff958c',Si:'#ffbe79',Na:'#b39df5',Cl:'#a9e47c',F:'#5be1d7',Fe:'#e88969',S:'#f5d66a',K:'#e7cd71',Al:'#90bfff',H:'#fafafa',Pb:'#b4b1d9',T:'#dcadff'};
const elementNames={Ca:'Calcium',C:'Carbon',O:'Oxygen',Si:'Silicon',Na:'Sodium',Cl:'Chloride',F:'Fluoride',Fe:'Iron',S:'Sulphur',K:'Potassium',Al:'Aluminium',H:'Hydrogen',Pb:'Lead',T:'Mixed aluminium / silicon site'};
const cube=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
const cubeFaces=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,3,7,4]];
const oct=[[1.48,0,0],[-1.48,0,0],[0,1.48,0],[0,-1.48,0],[0,0,1.48],[0,0,-1.48]];
const octFaces=[];for(const x of [0,1])for(const y of [2,3])for(const z of [4,5])octFaces.push([x,y,z]);
const prism=[];for(const y of [-1,1])for(let i=0;i<6;i++)prism.push([.8*Math.cos(i*Math.PI/3),y,.8*Math.sin(i*Math.PI/3)]);
prism.push([0,-1.6,0],[0,1.6,0]);
const prismFaces=[];for(let i=0;i<6;i++){const j=(i+1)%6;prismFaces.push([i,j,6+j,6+i],[12,i,j],[13,6+i,6+j]);}
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>Math.hypot(...a),unit=a=>mul(a,1/norm(a));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const axes=[[1,0,0],[0,1,0],[0,0,1]], diagonals=[[1,1,1],[-1,1,1],[1,-1,1],[1,1,-1]];
const rhombAxes=[[1,0,0],[.259,.966,0],[.259,.199,.945]];
const makeRhomb=point=>rhombAxes.reduce((p,a,i)=>add(p,mul(a,point[i])),[0,0,0]);
const rhombNormals=rhombAxes.map((_,i)=>cross(rhombAxes[(i+1)%3],rhombAxes[(i+2)%3]));
const formulaText=d=>d.formula.map(([symbol,n])=>symbol+(n===1?'':n)).join('');
const feldAxes=d=>[[1,0,0],[0,1,0],[-.35,d.system==='Triclinic'?.075:0,1]];
let m=all[0],quiz=false,view='habit',selected=0,deck=[],turned=false,checked=false,revealedEarly=false,chemTest=false,tests=new Map(),attempt={};
let photoIndex=0;
let ry=-.58,rx=.37,zoom=1,split=0,breakFrame=0,drag=null,lattice=null;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function el(tag,text){const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;}
function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function hardText(d){return d.hard[0]===d.hard[1]?String(d.hard[0]):d.hard.join('–');}
function mathFormula(d){
 const ns='http://www.w3.org/1998/Math/MathML', n=(tag,t)=>{const e=document.createElementNS(ns,tag);if(t)e.textContent=t;return e;},math=n('math'),row=n('mrow');
 for(const [symbol,count] of d.formula){if(symbol==='·'||/^\d+$/.test(symbol)){row.append(n(symbol==='·'?'mo':'mn',symbol));continue;}const atom=n('mi',symbol);atom.setAttribute('mathvariant','normal');if(count===1)row.append(atom);else{const s=n('msub');s.append(atom,n('mn',String(count)));row.append(s);}}
 math.append(row);return math;
}
function changeTurn(to){
 turned=to;
 if(breakFrame)cancelAnimationFrame(breakFrame);breakFrame=0;
 $('min-break').setAttribute('aria-pressed',String(to));$('min-break').textContent=to?'Rejoin the pieces':'Separate the pieces';
 const src=split,dest=to?1:0;
 if(motion.matches){split=dest;paint();return;}
 let start;
 const tick=t=>{start??=t;const p=Math.min(1,(t-start)/380);split=src+(dest-src)*p*p*(3-2*p);paint();if(p<1)breakFrame=requestAnimationFrame(tick);else breakFrame=0;};
 breakFrame=requestAnimationFrame(tick);
}
function normals(){
 if(m.kind==='basal')return [axes[1]];
 if(m.kind==='feldspar'){const [a,b,c]=feldAxes(m);return [cross(c,a),cross(a,b)];}
 return m.kind==='octa'?diagonals:m.kind==='rhombo'?rhombNormals:m.kind==='cubic'?axes:[[.42,.7,1]];
}
function geom(){
 let vertices=cube,faces=cubeFaces;
 if(m.id==='quartz'){vertices=prism;faces=prismFaces;}
 if(m.id==='diamond'||m.shape==='oct'){vertices=oct;faces=octFaces;}
 if(m.id==='calcite')vertices=cube.map(makeRhomb);
 if(m.shape==='plate'){vertices=prism.slice(0,12).map(([x,y,z])=>[x*1.6,y*.35,z*1.6]);faces=[[0,1,2,3,4,5],[6,7,8,9,10,11],...prismFaces.filter(f=>f.length===4)];}
 if(m.shape==='blade')vertices=cube.map(([x,y,z])=>[x*.76+z*.32,y*.35,z*1.37]);
 if(m.shape==='feldspar')vertices=cube.map(p=>feldAxes(m).reduce((v,a,i)=>add(v,mul(a,p[i])),[0,0,0]));
 return faces.map(ix=>ix.map(i=>vertices[i]));
}
function cleavagePieces(faces,normal){
 const centre=[0,0,0], d=p=>dot(sub(p,centre),normal);
 const clip=(side)=>{
  const ring=[],out=[];
  const save=v=>{if(!ring.some(p=>norm(sub(v,p))<1e-6))ring.push(v);};
  for(const face of faces){const points=[];for(let i=0;i<face.length;i++){
   const a=face[i],b=face[(i+1)%face.length],p=d(a)*side,q=d(b)*side;
   if(p>=-1e-7)points.push(a);
   if(Math.abs(p)<1e-7)save(a);
   if(p*q<-1e-12){const c=add(a,mul(sub(b,a),p/(p-q)));points.push(c);save(c);}
  }if(points.length>=3)out.push({points,face:false});}
  if(ring.length<3)return out;
  const mid=mul(ring.reduce(add),1/ring.length),u=unit(cross(normal,Math.abs(normal[1])>.9?[1,0,0]:[0,1,0])),v=cross(normal,u),angle=p=>Math.atan2(dot(sub(p,mid),v),dot(sub(p,mid),u));
  ring.sort((a,b)=>angle(a)-angle(b));
  if(m.kind==='fracture'){
   const bend=add(mid,mul(normal,.29));
   for(let j=0;j<ring.length;j++)out.push({points:[ring[j],ring[(j+1)%ring.length],bend],face:true});
  }else out.push({points:ring,face:true});
  return out;
 };
 return [-1,1].flatMap(s=>clip(s).map(f=>({...f,points:f.points.map(p=>add(p,mul(normal,s*split*.57)))})));
}
function fractional(p){return m.basis.reduce((a,b,i)=>add(a,mul(b,p[i])),[0,0,0]);}
function buildLattice(){
 const counts=$('min-repeat').checked?(m.atoms.length>=48?[2,1,1]:m.id==='calcite'?[2,2,1]:[2,2,2]):[1,1,1],centre=fractional(mul(counts,.5));
 const origin=p=>sub(fractional(p),centre),pts=[];
 for(let i=0;i<counts[0];i++)for(let j=0;j<counts[1];j++)for(let k=0;k<counts[2];k++)for(const [symbol,x,y,z] of m.atoms)pts.push({symbol,pos:origin([x+i,y+j,z+k])});
 const connections=[];
 for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
  const a=pts[i],b=pts[j],limit=m.bonds[[a.symbol,b.symbol].sort().join('-')];
  if(limit&&norm(sub(a.pos,b.pos))<=limit)connections.push([i,j]);
 }
 const box=cube.map(p=>origin(p.map((a,i)=>(a+1)*counts[i]/2)));
 const first=cube.map(p=>origin(p.map(a=>(a+1)/2)));
 lattice={pts,connections,box,first,scale:1.8/Math.max(...box.map(norm))};
}
function project(p,width,height,scale){
 const c=Math.cos(ry),s=Math.sin(ry),u=Math.cos(rx),v=Math.sin(rx);
 const x=c*p[0]+s*p[2],z=-s*p[0]+c*p[2],y=u*p[1]-v*z,depth=v*p[1]+u*z;
 const magnification=4.8/(4.8-depth*scale*.58),size=Math.min(width,height)*.237*zoom;
 return [width/2+x*scale*size*magnification,height/2-y*scale*size*magnification,depth,magnification];
}
function line(a,b,c,w=1){ctx.beginPath();ctx.moveTo(...a.slice(0,2));ctx.lineTo(...b.slice(0,2));ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
function polygon(ps,fill,stroke){ctx.beginPath();for(let i=0;i<ps.length;i++)i?ctx.lineTo(ps[i][0],ps[i][1]):ctx.moveTo(ps[i][0],ps[i][1]);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle=stroke;ctx.stroke();}
function paint(){
 const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
 const dpr=Math.min(2,devicePixelRatio||1),w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
 const P=(p,s=1)=>project(p,width,height,s);
 if(view==='lattice'){
  if(!lattice)buildLattice();const {pts,connections,box,first,scale}=lattice,coords=pts.map(x=>P(x.pos,scale)),items=[];
  function frame(arr,colour){const projected=arr.map(p=>P(p,scale));for(let i=0;i<cube.length;i++)for(let j=i+1;j<cube.length;j++){
   if(cube[i].filter((k,index)=>k!==cube[j][index]).length===1){const a=projected[i],b=projected[j];items.push({z:(a[2]+b[2])/2,fn:()=>line(a,b,colour,1.3)});}
  }}
  if($('min-repeat').checked)frame(box,'#6489b5ad');frame(first,'#a2ebd2d9');
  if($('min-links').checked)for(const [i,j] of connections){const a=coords[i],b=coords[j];items.push({z:(a[2]+b[2])/2,fn:()=>line(a,b,'#a1b8d088',2.0)});}
  for(let i=0;i<pts.length;i++){
   const [x,y,z,k]=coords[i],symbol=pts[i].symbol,c=palette[symbol],r=(pts.length>100?4.2:pts.length>34?5.8:8.1)*k*zoom;
   items.push({z,fn:()=>{const glow=ctx.createRadialGradient(x-r*.32,y-r*.36,r*.06,x,y,r);glow.addColorStop(0,'#fff');glow.addColorStop(.32,c);glow.addColorStop(1,'#334765');ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=glow;ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=.75;ctx.stroke();}});
  }
  items.sort((a,b)=>a.z-b.z).forEach(item=>item.fn());return;
 }
 const faces=geom(),normal=unit(normals()[selected]??normals()[0]);
 const surfaces=view==='break'&&split>.004?cleavagePieces(faces,normal):faces.map(points=>({points,face:false}));
 const projected=surfaces.map(f=>{const ps=f.points.map(p=>P(p,.88));return {...f,ps,z:ps.reduce((s,p)=>s+p[2],0)/ps.length};}).sort((a,b)=>a.z-b.z);
 for(const {ps,z,face} of projected){const shade=Math.min(.85,Math.max(.3,.59+z*.21));
  polygon(ps,face?'#dfa464':m.colour+Math.round(shade*255).toString(16).padStart(2,'0'),face?'#ffdfa4':'#cbeaffaf');}
 if(view==='break'&&split<.02&&m.kind!=='fracture'){
  const f=cleavagePieces(faces,normal).filter(p=>p.face)[0];
  if(f)polygon(f.points.map(p=>P(p,.88)),'#ffc66b55','#ffca74');
 }
}
function fact(name,value){const d=el('div'),dd=el('dd');d.append(el('dt',name),dd);dd.append(value);return d;}
function inspect(){
 const isLattice=view==='lattice',isBreak=view==='break';
 $('min-lattice-controls').hidden=!isLattice;$('min-break-controls').hidden=!isBreak;
 $('min-plane-label').hidden=m.kind==='fracture';
 $('min-stage-tag').textContent=isLattice?'ATOMIC MODEL':isBreak?'BREAK PATTERN':'IDEALIZED GROWTH SHAPE';
 const legend=$('min-atoms');legend.replaceChildren();legend.hidden=!isLattice||quiz;
 if(isLattice&&!quiz)for(const atom of new Set(m.atoms.map(a=>a[0]))){const li=el('li'),swatch=el('span');swatch.style.setProperty('--swatch',palette[atom]);li.append(swatch,document.createTextNode(elementNames[atom]+(atom==='T'?'':' ('+atom+')')));legend.append(li);}
 $('min-view-note').textContent=isLattice?(quiz?'The outline shows a repeating unit cell. Compare the pattern without relying on element names.':m.atomic+' One unit cell: '+m.space+'; '+m.cell.slice(0,3).join(' × ')+' Å.'):
 isBreak?(m.kind==='basal'?'The amber surface shows the dominant cleavage plane, where layers separate.':m.kind==='fracture'?'This schematic split is uneven rather than following a flat cleavage plane.':'The amber surface is a model cleavage plane. Choose another direction and rotate the pieces.'):
 quiz?'Rotate the idealized crystal to study its growth shape. Growth faces are not automatically cleavage planes.':m.habit+'. A mineral may grow in more than one shape; the photograph is one real example.';
 canvas.setAttribute('aria-label',view==='lattice'?'Rotatable atomic structure':view==='break'?'Rotatable cleavage or fracture model':'Rotatable model of a crystal');
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
 paint();
}
function clearTests(){
 tests.clear();chemTest=false;$('min-chem-result').textContent='';$('min-log').replaceChildren();$('min-result').textContent='No test yet.';$('min-scratch-stage').dataset.result='none';
}
function photosFor(d){
 return [{...d.photo,file:d.id+'.webp'},...(globalThis.FPLMineralGallery?.[d.id]??[])];
}
function photoCredit(parent,photo){
 parent.append(document.createTextNode('Photo: '+photo.Artist+' · '),link('Source',photo.source),document.createTextNode(' · '),photo.LicenseUrl?link(photo.LicenseShortName,photo.LicenseUrl):document.createTextNode(photo.LicenseShortName));
}
function showPhoto(){
 const photos=photosFor(m),p=photos[photoIndex],img=$('min-photo');
 img.alt=quiz?'Mystery specimen photograph '+(photoIndex+1):m.name+' specimen'+(p.caption?': '+p.caption:'');
 img.src='./fplab-assets/mineral-photos/'+p.file;
 $('min-photo-count').textContent='Photo '+(photoIndex+1)+' of '+photos.length;
 $('min-photo-prev').hidden=photos.length<2;$('min-photo-next').hidden=photos.length<2;
 const credit=$('min-photo-credit');credit.replaceChildren();
 if(quiz){credit.textContent='Different examples of the same mystery mineral.';return;}
 if(p.caption){const note=el('span',p.caption);note.className='min-photo-note';credit.append(note);}
 photoCredit(credit,p);
}
function shiftPhoto(delta){
 const total=photosFor(m).length;
 if(total<2)return;
 photoIndex=(photoIndex+delta+total)%total;showPhoto();
}
function showSpecimen(d){
 m=d;selected=0;lattice=null;checked=false;revealedEarly=false;attempt={};
 changeTurn(false);split=0;clearTests();
 $('min-sample-title').textContent=quiz?'Mystery specimen':d.name;
 const titleFormula=$('min-title-formula');titleFormula.replaceChildren();titleFormula.hidden=quiz;
 if(!quiz)titleFormula.append(mathFormula(d));
 $('min-chemistry').hidden=!d.clue;
 $('min-sample-context').textContent=quiz?'Try the scratch test and inspect the break pattern before naming this mineral.':d.lustre+'.';
 photoIndex=0;showPhoto();
 const facts=$('min-facts');facts.hidden=quiz;facts.replaceChildren();
 if(!quiz)facts.append(fact('Chemical formula',mathFormula(d)),fact('Crystal system',d.system),fact('Mohs hardness',hardText(d)),fact('Cleavage / fracture',d.cleavage));
 $('min-plane').replaceChildren(...normals().map((_,i)=>new Option('Direction '+(i+1),String(i))));
 $('min-feedback').textContent='';$('min-answer').value='';$('min-solution').open=false;
 $('min-worked-formula').replaceChildren(document.createTextNode('Chemical formula: '),mathFormula(d));
 $('min-worked').textContent=d.name+' is the match. '+d.worked+' Mohs hardness: '+hardText(d)+'.';
 inspect();
}
function next(focus=true){
 if(!deck.length){deck=[...all];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}if(deck.at(-1)===m)[deck[0],deck[deck.length-1]]=[deck.at(-1),deck[0]];}
 showSpecimen(deck.pop());if(focus)$('min-answer').focus({preventScroll:true});
}
function mode(on,focus=true){
 quiz=on;root.dataset.mode=quiz?'quiz':'explore';$('min-explore').setAttribute('aria-pressed',String(!quiz));$('min-quiz').setAttribute('aria-pressed',String(quiz));
 for(const id of ['min-quiz-card','min-new'])$(id).hidden=!quiz;
 $('min-picker').hidden=quiz;
 if(quiz){deck=[];$('min-table').open=false;next(focus);}else showSpecimen(all.find(x=>x.id===$('min-mineral').value)||all[0]);
}
for(const d of all){
 $('min-mineral').add(new Option(d.name,d.id));$('min-answer').add(new Option(d.name,d.id));
 const tr=el('tr'), formula=el('td');formula.append(mathFormula(d));tr.append(el('td',d.name),formula,el('td',hardText(d)),el('td',d.cleavage));$('min-table-body').append(tr);
 const li=el('li',d.name+' · ');li.append(link('COD '+d.cod,'https://www.crystallography.net/cod/'+d.cod+'.html'),document.createTextNode(' · '+d.author));if(d.properties)li.append(document.createTextNode(' · '),link('Identification reference',d.properties));
 const credits=el('ul');for(const [i,photo] of photosFor(d).entries()){const row=el('li','Photo '+(i+1)+' · ');photoCredit(row,photo);credits.append(row);}li.append(credits);$('min-credits').append(li);
}
$('min-photo-prev').addEventListener('click',()=>shiftPhoto(-1));
$('min-photo-next').addEventListener('click',()=>shiftPhoto(1));
$('min-photo-gallery').addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();shiftPhoto(e.key==='ArrowLeft'?-1:1);
});
$('min-explore').addEventListener('click',()=>mode(false));$('min-quiz').addEventListener('click',()=>mode(true));
for(const id of ['min-new','min-next'])$(id).addEventListener('click',next);
$('min-mineral').addEventListener('change',e=>showSpecimen(all.find(d=>d.id===e.target.value)));
$('min-chem-test').addEventListener('click',()=>{if(!m.clue)return;chemTest=true;$('min-chem-result').textContent='Simulated result: '+m.clue;});
$('min-clear').addEventListener('click',clearTests);
$('min-scratch').addEventListener('click',()=>{
 const tool=$('min-tool'),value=Number(tool.value),[low,high]=m.hard;
 const code=value>high?'yes':value<low?'no':'maybe',obs=code==='yes'?'Scratch visible.':code==='no'?'No scratch.':'Similar hardness. Inconclusive; try a different tool.';
 $('min-scratch-stage').dataset.result=code;$('min-result').textContent=obs;
 tests.set(value,tool.selectedOptions[0].textContent+': '+obs);
 $('min-log').replaceChildren(...[...tests.values()].map(x=>el('li',x)));
});
$('min-answer-form').addEventListener('submit',e=>{
 e.preventDefault();const a=$('min-answer').value;if(!a)return;
 if($('min-solution').open)revealedEarly=true;
 globalThis.FPLTrackCheck?.('quiz',attempt,a===m.id,{prompt:'Identify the mystery mineral.'+ (tests.size?' Scratch tests: '+[...tests.values()].join('; '):'')+(chemTest?' Composition test: '+m.clue:''),answer:$('min-answer').selectedOptions[0].textContent,correctAnswer:m.name,formula:formulaText(m),solution:[$('min-worked').textContent],solutionRevealed:revealedEarly});
 checked=true;$('min-feedback').textContent=revealedEarly?'Practice: you viewed the solution before checking. '+(a===m.id?'That is the right mineral.':'That is not the right mineral.'):
 a===m.id?'Correct. Compare your reasoning with the worked solution.':'Not quite. Try another scratch test or compare cleavage.';
});
$('min-solution').addEventListener('toggle',()=>{
 if(quiz&&$('min-solution').open){
  revealedEarly=true;if(checked)return;$('min-feedback').textContent='Solution revealed before checking. This attempt is for practice.';
 }
});
for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>{view=b.dataset.view;inspect();});
$('min-repeat').addEventListener('change',()=>{lattice=null;paint();});$('min-links').addEventListener('change',paint);
$('min-break').addEventListener('click',()=>changeTurn(!turned));$('min-plane').addEventListener('change',()=>{selected=+$('min-plane').value;paint();});
const pan=(x,y)=>{ry+=x;rx=Math.max(-1.5,Math.min(1.5,rx+y));paint();};
const resize=z=>{zoom=Math.max(.62,Math.min(1.8,z));paint();};
for(const button of document.querySelectorAll('[data-orbit]'))button.addEventListener('click',()=>{
 const verb=button.dataset.orbit;
 if(verb==='reset'){rx=.37;ry=-.58;resize(1);}
 else if(verb==='in'||verb==='out')resize(zoom*(verb==='in'?1.15:1/1.15));
 else pan(verb==='left'?-.24:verb==='right'?.24:0,verb==='up'?.24:verb==='down'?-.24:0);
});
canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag)return;pan((e.clientX-drag[0])*.009,(e.clientY-drag[1])*.009);drag=[e.clientX,e.clientY];});
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>{drag=null;});
new ResizeObserver(paint).observe(canvas);
mode(false,false);
})();
