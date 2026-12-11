'use strict';
(()=>{
const $=id=>document.getElementById(id), int=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[int(0,a.length-1)];
const ftypes=[['w','Weight','Fᵍ','#FFD08A'],['n','Normal force','Fₙ','#91E3D0'],['a','Applied force','Fₐ','#91B9FF'],['k','Friction','F𝒻','#F2A8DD'],['t','Tension','T','#BCADF9']];
const kinds=[['flat','Horizontal push or pull'],['static','Static friction'],['lift','Suspended load'],['ramp','Sliding block on an incline'],['tow','Incline and hanging block'],['angle','Angled pull on a table']];
const dirNames={0:'Right',90:'Up',180:'Left',270:'Down'};
let current, previous='', answer={}, shown=false;
function make(key){
 const e=int(0,1)?0:180, back=e===0?180:0;
 const m=int(2,18)+int(0,3)/4, a=int(16,36), mu=int(10,50)/100, g=9.81;
 const supplied=(n)=>$('sci').checked?n.toExponential(3).replace('e+','e').replace('e0',''):+n.toFixed(3);
 const towards=e===0?'right':'left', rad=a*Math.PI/180, w=m*g;
 const base={key,m,a,mu,dir:{w:270},why:['Gravity pulls vertically down, regardless of the direction of motion.'],extra:{}};
 if(key==='flat'||key==='static'){
  const q=key==='static'; const push=q?Math.floor(.65*mu*w):Math.ceil(.4*w);
  return {...base,title:q?'A crate that does not move':'A moving crate', object:'Crate', prompt:`A ${supplied(m)} kg crate is on a rough, horizontal floor. A worker pushes it horizontally to the ${towards} with ${supplied(push)} N. ${q?'It stays at rest. Its coefficient of static friction is '+mu+'.':'It is sliding to the '+towards+'.'} Draw the forces on the crate.`,dir:{...base.dir,n:90,a:e,k:back},why:[...base.why,'The normal force points straight up, perpendicular to the floor.',`The applied force points ${towards}.`,q?'Static friction opposes the direction the crate would begin to slide.':'Kinetic friction opposes the direction the crate is sliding.']};
 }
 if(key==='lift')return {...base,title:'A load on a rope',object:'Load',prompt:`A ${supplied(m)} kg load hangs freely from a vertical rope and is ${pick(['held at rest','rising at constant speed','accelerating downward','accelerating upward'])}. Ignore air resistance. Draw the forces on the load.`,dir:{...base.dir,t:90},why:[...base.why,'Tension pulls upward, along the taut rope. A suspended load has no supporting surface, so there is no normal force.']};
 if(key==='ramp'){
  const up=!!int(0,1);
  return {...base,title:'A sliding block on an incline',object:'Ramp block',prompt:`A ${supplied(m)} kg block is moving ${up?'up':'down'} a rough ramp that rises to the right at ${a}°. No rope or applied push acts on it. Draw the forces on the block.`,dir:{...base.dir,n:90+a,k:up?180+a:a},extra:{[90+a]:'Perpendicular out from ramp',[a]:'Up the ramp',[180+a]:'Down the ramp'},why:[...base.why,'The normal force points perpendicular out of the ramp.',`Kinetic friction points ${up?'down':'up'} the ramp, opposite the sliding motion.`],component:`Choose +∥ uphill and +⊥ out of the surface. Fᵍ∥ = −mg sin ${a}° ≈ −${supplied(w*Math.sin(rad))} N; Fᵍ⊥ = −mg cos ${a}° ≈ −${supplied(w*Math.cos(rad))} N.`};
 }
 if(key==='tow'){
  const up=!!int(0,1), hang=!!int(0,1), b=up?Math.ceil(m*Math.sin(rad)+.35*m):Math.max(.5,Math.floor(.45*m*Math.sin(rad)*2)/2);
  return {...base,title:'Two blocks and a pulley',object:hang?'Hanging block B':'Ramp block A',prompt:`Block A (${supplied(m)} kg) slides ${up?'up':'down'} a rough ramp that rises to the right at ${a}°. A taut rope runs uphill over a pulley to hanging block B (${supplied(b)} kg). Draw the forces on ${hang?'the hanging block B only':'the ramp block A only'}.`,dir:hang?{w:270,t:90}:{w:270,n:90+a,k:up?180+a:a,t:a},extra:hang?{}:{[90+a]:'Perpendicular out from ramp',[a]:'Up the ramp',[180+a]:'Down the ramp'},why:hang?[...base.why,'Tension points straight up along the rope. The normal force and ramp friction act on A, not B.']:[...base.why,'Normal force is perpendicular to the ramp. Tension pulls up the ramp, along the rope.',`Friction points ${up?'down':'up'} the ramp because it opposes the block’s sliding motion.`],component:hang?`Using x right and y up, Fᵍₓ = mg cos 270° = 0; Fᵍᵧ = mg sin 270° = −${supplied(b*g)} N. Tₓ = T cos 90° = 0 and Tᵧ = T sin 90° = +T.`:`On axes along and perpendicular to the ramp, Fᵍ∥ = −mg sin ${a}°, Fᵍ⊥ = −mg cos ${a}°. T∥ = +T cos 0° = +T; T⊥ = T sin 0° = 0.`};
 }
 const p=int(8,22);
 return {...base,title:'A pull at an angle',object:'Sled',prompt:`A ${supplied(m)} kg sled is moving right on a rough, level surface. A person pulls it with ${supplied(p)} N, ${a}° above the horizontal to the right. The sled stays in contact with the floor. Draw the forces on the sled.`,dir:{...base.dir,n:90,a,k:180},extra:{[a]:`Right and up (${a}°)`},why:[...base.why,'The normal force is perpendicular to the floor, so it points up. Friction points left because the sled slides right.','The applied pull follows the given angle; its components are not additional forces.'],component:`Fₐₓ = ${supplied(p)} cos ${a}° ≈ +${supplied(p*Math.cos(rad))} N; Fₐᵧ = ${supplied(p)} sin ${a}° ≈ +${supplied(p*Math.sin(rad))} N.`};
}
function setKinds(){
 $('kind').replaceChildren(new Option('Mixed practice','mixed'));
 for(const [k,desc] of kinds.slice(0,$('level').value==='4'?6:3))$('kind').append(new Option(desc,k));
}
function fresh(){
 const n=$('level').value==='4'?6:3, specified=$('kind').value;
 for(let i=0;i<20;i++){
  current=make(specified==='mixed'?pick(kinds.slice(0,n))[0]:specified);
  if(current.prompt!==previous)break;
 }
 previous=current.prompt;answer={};shown=false;$('solution').open=false;
 $('scenario').textContent=current.title;$('prompt').textContent=current.prompt;
 const opts={...dirNames,...current.extra};
 $('choices').replaceChildren();$('feedback').textContent='';
 for(const [id,name] of ftypes){
  const label=document.createElement('label'), s=document.createElement('select');
  s.id='pick-'+id;label.className='force';label.append(name,s);
  s.append(new Option('Not acting',''));for(const [angle,desc] of Object.entries(opts))s.append(new Option(desc,angle));
  s.addEventListener('change',()=>{if(s.value==='')delete answer[id];else answer[id]=Number(s.value);$('feedback').textContent='';draw();});
  $('choices').append(label);
 }
 const why=[...current.why];
 if($('level').value==='4'){
  why.push(current.component??'Using +x right and +y up, Fᵍₓ = mg cos 270° = 0 and Fᵍᵧ = mg sin 270° = −mg. A rightward force is at 0°; a leftward force is at 180°.');
 }
 $('reason').replaceChildren(...why.map(t=>{const l=document.createElement('li');l.textContent=t;return l;}));draw();
}
function el(tag,attrs,txt){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
 if(txt)n.textContent=txt;$('arrows').append(n);
}
function draw(){
 const selected=shown?current.dir:answer;
 $('fbdTitle').textContent=shown?'Worked free-body diagram':'Your free-body diagram';
 $('arrows').replaceChildren();
 const count={}, labels=[];
 for(const [id,name,symbol,colour] of ftypes){
  if(!Object.hasOwn(selected,id))continue;
  const deg=selected[id], a=deg*Math.PI/180, c=Math.cos(a), s=Math.sin(a), repeats=count[deg]??0;
  count[deg]=repeats+1;
  const radius=84+repeats*20,nudge=(repeats%2?1:-1)*7;
  const cx=240+nudge*s,cy=214+nudge*c,x=cx+radius*c,y=cy-radius*s;
  el('line',{x1:cx+13*c,y1:cy-13*s,x2:x,y2:y,stroke:colour,'stroke-width':4,'stroke-linecap':'round'});
  el('polygon',{points:`${x},${y} ${x-14*c+6*s},${y+14*s+6*c} ${x-14*c-6*s},${y+14*s-6*c}`,fill:colour});
  el('text',{x:x+15*c+nudge*s,y:y-14*s+7+nudge*c,fill:colour,'font-size':21,'font-weight':750,'text-anchor':c>.2?'start':c<-.2?'end':'middle','paint-order':'stroke',stroke:'#0d1a28','stroke-width':4},symbol);
  labels.push(name+': '+({...dirNames,...current.extra})[deg]);
 }
 el('circle',{cx:240,cy:214,r:11,fill:'#eef8ff'});
 el('text',{x:240,y:406,fill:'#d5e7fa','font-size':20,'text-anchor':'middle'},current.object);
 $('drawDesc').textContent=current.object+'. '+(labels.join('; ')||'No force arrows drawn yet.');
}
$('builder').addEventListener('submit',e=>{
 e.preventDefault();const wrong=ftypes.filter(([id])=>answer[id]!==current.dir[id]).length, out=$('feedback');
 out.textContent=wrong?`Check ${wrong} of your force choices. Look again at what contacts the isolated object and which way it is moving.`:'Correct: all forces and directions match.';
 out.className=wrong?'incorrect':'correct';
});
$('clear').onclick=()=>{answer={};for(const s of $('choices').querySelectorAll('select'))s.value='';$('feedback').textContent='';$('solution').open=false;shown=false;draw();};
$('solution').addEventListener('toggle',()=>{shown=$('solution').open;draw();});
$('level').onchange=()=>{setKinds();fresh();};
$('kind').onchange=$('sci').onchange=$('next').onclick=fresh;
setKinds();fresh();
})();
