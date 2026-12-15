'use strict';
(()=>{
const $=id=>document.getElementById(id), int=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pick=a=>a[int(0,a.length-1)];
const ftypes=[['w','Gravity','Fᵍ','#FFD08A'],['n','Normal force','Fₙ','#91E3D0'],['a','Applied force','Fₐ','#91B9FF'],['k','Friction','F𝒻','#F2A8DD'],['t','Tension','T','#BCADF9']];
const families={
 application:[['flat','Moving crate'],['static','Static friction'],['lift','Suspended equipment'],['glide','Gliding without a push'],['brake','Braking on a level floor']],
 algebra:[['infer','Find an unknown pull'],['accelerate','Acceleration with rolling resistance'],['lift-calc','Find a hoist tension'],['scale','Apparent weight on a scale']],
 theory:[['smooth','No friction on a smooth surface'],['air','Object in free fall'],['contact','An object in contact'],['reaction','Newton’s third-law pair']]
};
const grade4={
 application:[['ramp','Sliding block on an incline'],['tow','Incline and hanging block'],['angle','Angled pull on a table']],
 algebra:[['ramp-calc','Find the normal force on an incline'],['pull-calc','Find the normal force with an upward pull']],
 theory:[['components','Components do not count as extra forces'],['ramp-rest','Static friction on an incline']]
};
const kindNames=Object.fromEntries(Object.values(families).flat().concat(Object.values(grade4).flat()));
let current, previous='', answer={}, shown=false, quiz=false, bag=[], queues={};
const dirNames={0:'Right',90:'Up',180:'Left',270:'Down'};
function reference(){
 const v4=$('level').value==='4';
 $('fbd-ref-3').hidden=v4;$('fbd-ref-4').hidden=!v4;
}
const available=c=>[...families[c],...($('level').value==='4'?grade4[c]:[])];
const categoryOf=key=>Object.keys(families).find(c=>available(c).some(([k])=>k===key));
const shuffle=items=>{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=int(0,i);[a[i],a[j]]=[a[j],a[i]];}return a};
function mixed(){
 if(!bag.length)bag=shuffle(['application','application','application','application','application','algebra','algebra','algebra','theory','theory']);
 const c=bag.pop();if(!queues[c]?.length)queues[c]=shuffle(available(c));
 return queues[c].pop()[0];
}
const format=(n)=>$('sci').checked?n.toExponential(3).replace('e+','e').replace('e0',''):+n.toFixed(3);
const checkNumber=raw=>{
 const normalized=raw.trim().replace(/[−–]/g,'-').replace(/\s*[×*x]\s*10\s*\^\s*/i,'e');
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized)?Number(normalized):NaN;
};
function make(key){
 const e=int(0,1)?0:180, back=e===0?180:0;
 const m=int(2,18)+int(0,3)/4, a=int(16,36), mu=int(10,50)/100, g=9.81;
 const supplied=format;
 const towards=e===0?'right':'left', rad=a*Math.PI/180, w=m*g;
 const base={key,m,a,mu,dir:{w:270},why:['Gravity pulls vertically down, regardless of the direction of motion.'],extra:{}};
 if(key==='glide'||key==='brake'){
  const speed=int(2,8),glides=key==='glide';
  return {...base,title:glides?'An object continues moving':'A cart slows on a rough floor',object:'Cart',prompt:`A ${supplied(m)} kg cart coasts at ${speed} m/s to the ${towards} across a ${glides?'smooth, level track':'rough, level floor'}. No one pushes or pulls it. ${glides?'Neglect friction.':'Rolling resistance opposes the motion.'} Draw only the forces on the cart.`,dir:{...base.dir,n:90,...(glides?{}:{k:back})},why:[...base.why,'The surface exerts a normal force upward.',glides?'The cart’s velocity is not a force, and the track is idealized as frictionless.':'Resistance points opposite the motion; continuing to move does not require a forward force.']};
 }
 if(key==='infer'||key==='accelerate'){
  const infer=key==='infer', drag=int(4,15), a0=int(2,12)/10, pull=infer?m*a0+drag:int(18,44);
  return {...base,title:infer?'An unknown pull':'Acceleration from two opposing forces',object:'Cart',prompt:`An equipment cart of mass ${supplied(m)} kg rolls to the ${towards} under a horizontal pull in that same direction. Rolling resistance is ${supplied(drag)} N. ${infer?'The acceleration is '+supplied(a0)+' m/s² to the '+towards+'.':'The pull is '+supplied(pull)+' N.'} Draw the forces on the cart.`,dir:{...base.dir,n:90,a:e,k:back},
   question:infer?'What is the magnitude of the applied pull (N)?':'What is the magnitude of the cart’s acceleration (m/s²)?',unit:infer?'N':'m/s²',number:infer?pull:(pull-drag)/m,
   why:[...base.why,'The normal force is upward. The pull is forward and rolling resistance is backward.',infer?`Taking the motion as positive, Fₐ = ma + Fᵣ = ${supplied(pull)} N.`:`Taking the motion as positive, a = (Fₐ − Fᵣ)/m = ${supplied((pull-drag)/m)} m/s².`]};
 }
 if(key==='lift-calc'){
  const accel=int(2,18)/10,up=!!int(0,1), signed=up?accel:-accel;
  return {...base,title:'Tension in a hoist',object:'Suspended motor',prompt:`A ${supplied(m)} kg motor hangs freely from a vertical hoist rope. Its acceleration is ${supplied(accel)} m/s² ${up?'upward':'downward'}. Ignore air resistance. Draw the forces on the motor.`,dir:{...base.dir,t:90},
   question:'What is the rope tension (N)? Use g = 9.81 m/s².',unit:'N',number:m*(g+signed),
   why:[...base.why,'The taut rope pulls vertically up. There is no supporting surface.',`Taking up as positive, T − mg = ma. So T = m(g + a) ≈ ${supplied(m*(g+signed))} N.`]};
 }
 if(key==='scale'){
  const accel=int(2,16)/10, up=!!int(0,1), signed=up?accel:-accel;
  const normal=m*(g+signed);
  return {...base,title:'Apparent weight on a scale',object:'Practice ball',
   prompt:`A ${supplied(m)} kg practice ball stays on a force scale on a vertical lift. The lift accelerates at ${supplied(accel)} m/s² ${up?'upward':'downward'}. Ignore air resistance. Draw the forces on the ball.`,
   dir:{...base.dir,n:90},question:'What is the scale reading (the magnitude of the normal force, in N)? Use g = 9.81 m/s².',
   unit:'N',number:normal,why:[...base.why,'The scale pushes upward while it touches the ball. The scale measures that normal force, not gravity directly.',
   `Take up as positive: N − mg = ma. Substitute N = ${supplied(m)} × (9.81 + (${supplied(signed)})) ≈ ${supplied(normal)} N. A released ball in free fall has no scale contact and no normal force.`]};
 }
 if(key==='contact'){
  const motion=pick(['upward','downward']);
  return {...base,title:'Moving while still in contact',object:'Practice ball',
   prompt:`A ${supplied(m)} kg practice ball rests on a flat tray as a lift moves ${motion} at constant speed. The ball stays in contact. Ignore air resistance. Draw the forces on the ball, not on the tray.`,
   dir:{...base.dir,n:90},why:[...base.why,'The tray pushes up because the ball stays in contact. A ball moving through air after release would have no such support.',
   'Constant velocity means zero acceleration, so the upward normal force balances downward gravity regardless of the lift’s direction.']};
 }
 if(key==='smooth'||key==='air'||key==='reaction'){
  const inAir=key==='air', reaction=key==='reaction', speed=int(2,8);
  const description=inAir?`After release, a ${supplied(m)} kg practice ball moves ${pick(['upward','downward','through its highest point'])} in the air. Ignore air resistance.`:reaction?`A ${supplied(m)} kg handbook rests on a level table. The handbook pushes down on the table. Isolate the handbook rather than the table.`:`A ${supplied(m)} kg puck moves ${speed} m/s to the ${towards} across a level air table. No one is touching it. Neglect drag and friction.`;
  return {...base,title:inAir?'Free fall after release':reaction?'Isolate only one side of a contact pair':'A moving object on a smooth surface',object:inAir?'Practice ball':reaction?'Handbook':'Puck',
   prompt:description+' Draw only the forces acting on the named object.',dir:inAir?base.dir:{...base.dir,n:90},
   why:[...base.why,inAir?'Once released, the ball has no push or support force. Gravity still accelerates it downward. Its apparent weight is zero because there is no support force.':reaction?'Show the table’s upward force on the handbook. The handbook’s downward contact force acts on the table and belongs in the table’s diagram.':'The upward normal force balances gravity. There is no horizontal force in this model.']};
 }
 if(key==='ramp-calc'||key==='ramp-rest'){
  const calc=key==='ramp-calc';
  const angle=calc?a:int(10,22),r=angle*Math.PI/180, staticMu=+(Math.tan(r)+.11).toFixed(2);
  return {...base,title:calc?'Normal force on an incline':'A block at rest on a rough incline',object:'Ramp block',
   prompt:`A ${supplied(m)} kg block ${calc?'slides down':'remains at rest on'} a ${calc?'smooth':'rough'} ramp that rises to the right at ${angle}°. No rope or applied push acts on it. ${calc?'Ignore friction.':'The coefficient of static friction is '+staticMu+'.'} Draw the forces on the block.`,
   dir:{...base.dir,n:90+angle,...(calc?{}:{k:angle})},
   extra:{[90+angle]:'Perpendicular out from ramp',[angle]:'Up the ramp',[180+angle]:'Down the ramp'},
   ...(calc?{question:'What is the normal force (N)? Use g = 9.81 m/s².',unit:'N',number:w*Math.cos(r),trigResult:true}:{}),
   why:[...base.why,'The normal force points perpendicular out of the ramp.',calc?'The block has no acceleration normal to the ramp, so N = mg cos θ.':'Without static friction the block would slide down. Static friction points uphill and balances the downslope component of the gravitational force.'],
   component:`Take +∥ uphill and +⊥ away from the ramp. W∥ = −mg sin ${angle}° ≈ −${supplied(w*Math.sin(r))} N; W⊥ = −mg cos ${angle}° ≈ −${supplied(w*Math.cos(r))} N.`};
 }
 if(key==='pull-calc'||key==='components'){
  const calc=key==='pull-calc', p=int(8,16);
  return {...base,title:calc?'A pull modifies the normal force':'One angled force, not three',object:'Equipment case',
   prompt:`A ${supplied(m)} kg equipment case is pulled directly by hand with ${supplied(p)} N at ${a}° above the horizontal to the right. It stays on a smooth, level surface. Neglect friction. Draw the actual forces, not a force and its components together.`,
   dir:{...base.dir,n:90,a},extra:{[a]:`Right and up (${a}°)`},
   ...(calc?{question:'What is the normal force (N)? Use g = 9.81 m/s².',unit:'N',number:w-p*Math.sin(rad)}:{}),
   why:[...base.why,'The support force points up; the applied pull follows its actual angle. Components are representations of the same force.',`Vertical acceleration is zero: N + Fₐ sin ${a}° − mg = 0, so N ≈ ${supplied(w-p*Math.sin(rad))} N.`],
   component:`Fₐₓ = Fₐ cos ${a}° ≈ ${supplied(p*Math.cos(rad))} N; Fₐᵧ = Fₐ sin ${a}° ≈ ${supplied(p*Math.sin(rad))} N.`};
 }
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
 const select=$('kind'), prev=select.value;
 select.replaceChildren(new Option('Mixed practice','mixed'));
 for(const c of Object.keys(families)){
  const group=document.createElement('optgroup'); group.label={application:'Application',algebra:'Algebra',theory:'Theory'}[c];
  for(const [k,desc] of available(c))group.append(new Option(desc,k));
  select.append(group);
 }
 select.value=[...select.options].some(o=>o.value===prev)?prev:'mixed';
}
function fresh(){
 const specified=$('kind').value,key=specified==='mixed'?mixed():specified;
 for(let i=0;i<20;i++){
  current=make(key);
  if(current.prompt!==previous)break;
 }
 previous=current.prompt;answer={};shown=false;
 $('solution').open=false;
 $('numeric-row').hidden=current.number==null;
 $('fbd-number-answer').disabled=current.number==null;
 $('fbd-number-answer').value='';$('fbd-number-prompt').textContent=current.question?(current.question+(quiz?(current.trigResult?' Round to one decimal place.':' Round to 3 significant figures if needed.'):'')):'';
 $('scenario').textContent=current.title;$('prompt').textContent=current.prompt;
 const opts={...dirNames,...current.extra};
 $('choices').replaceChildren();$('feedback').textContent='';
 for(const [id,name] of ftypes){
  const label=document.createElement('label'), s=document.createElement('select');
  s.id='pick-'+id;label.className='force';label.append(name,s);
  s.append(new Option('Not acting',''));for(const [angle,desc] of Object.entries(opts))s.append(new Option(desc,angle));
  s.addEventListener('change',()=>{if(s.value==='')delete answer[id];else answer[id]=Number(s.value);$('feedback').textContent='';shown=false;if($('solution').open)$('solution').open=false;draw();});
  $('choices').append(label);
 }
 const why=[...current.why];
 if($('level').value==='4'){
  why.push(current.component??'Using +x right and +y up, Fᵍₓ = mg cos 270° = 0 and Fᵍᵧ = mg sin 270° = −mg. A rightward force is at 0°; a leftward force is at 180°.');
 }
 if(quiz&&current.number!=null)why.push('Final answer: '+(current.trigResult?FPLAnswerRounding.format(current.number,1):FPLAnswerRounding.formatSignificant(current.number,3))+' '+current.unit+'.');
 current.solution=why; $('reason').replaceChildren(...why.map(t=>{const l=document.createElement('li');l.textContent=t;return l;}));draw();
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
 e.preventDefault();
 const wrong=ftypes.filter(([id])=>answer[id]!==current.dir[id]).length,out=$('feedback'), raw=$('fbd-number-answer').value.trim();
 const n=current.number==null?null:checkNumber(raw);
 if(current.number!=null&&!Number.isFinite(n)){out.textContent='Enter a number without units before checking.';out.className='incorrect';return;}
 const tolerance=current.number==null?0:.5001*10**(Math.floor(Math.log10(Math.abs(current.number)))-2);
 const numericWrong=current.number!=null&&(quiz?!(current.trigResult?FPLAnswerRounding.matches(n,current.number,1):FPLAnswerRounding.matchesSignificant(n,current.number,3)):Math.abs(n-current.number)>tolerance);
 const correct=!wrong&&!numericWrong;
 out.textContent=correct?'Correct: all answers match.':[wrong?`Check ${wrong} of your force choices.`:'',numericWrong?'Recheck the numerical answer.':'','Look at what acts on the isolated object and the directions involved.'].filter(Boolean).join(' ');
 out.className=correct?'correct':'incorrect';
 if(quiz){
  const summary=dirs=>ftypes.map(([id,label])=>label+': '+(current.extra[dirs[id]]||dirNames[dirs[id]]||'Not acting')).join('; ');
  const answerText=summary(answer)+(current.number==null?'':'; '+raw+' '+current.unit);
  const expected=summary(current.dir)+(current.number==null?'':'; '+(current.trigResult?FPLAnswerRounding.format(current.number,1):FPLAnswerRounding.formatSignificant(current.number,3))+' '+current.unit);
  if(globalThis.FPLTrackCheck){
   const before=shown;shown=true;draw();
   try{globalThis.FPLTrackCheck('quiz',current,correct,{prompt:[current.prompt,current.question].filter(Boolean).join(' '),answer:answerText,correctAnswer:expected,solution:current.solution,figure:['drawing','vector',true]});}
   finally{shown=before;draw();}
  }
 }
});
$('clear').onclick=()=>{answer={};for(const s of $('choices').querySelectorAll('select'))s.value='';$('feedback').textContent='';$('solution').open=false;shown=false;draw();};
$('solution').addEventListener('toggle',()=>{shown=$('solution').open;draw();});
function mode(value){
 quiz=value;reference();
 $('fbd-quiz-mode').setAttribute('aria-pressed',String(value));
 $('fbd-explore-mode').setAttribute('aria-pressed',String(!value));
 $('next').textContent=value?'New problem':'New example';bag=[];queues={};fresh();
}
$('fbd-explore-mode').onclick=()=>{if(quiz)mode(false);};
$('fbd-quiz-mode').onclick=()=>{if(!quiz)mode(true);};
$('level').onchange=()=>{bag=[];queues={};reference();setKinds();fresh();};
$('kind').onchange=$('sci').onchange=$('next').onclick=fresh;
reference();setKinds();fresh();
})();
