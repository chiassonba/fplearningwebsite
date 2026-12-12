(() => {
 'use strict';
 const C=FPLChem,{mi,mn,mo,mt,sub,frac,par,num,fmt,rnd,pick,colour,svgKit}=C;
 const candidates=[
  {name:'Hydrochloric acid',formula:'HCl', acid:true},
  {name:'Acetic acid',formula:'CH₃COOH',acid:true,k:1.75e-5},
  {name:'Formic acid',formula:'HCOOH',acid:true,k:1.77e-4},
  {name:'Sodium hydroxide',formula:'NaOH',acid:false},
  {name:'Ammonia',formula:'NH₃',acid:false,k:1.8e-5}
 ];
 const eq=mo('='), plus=mo('+'), minus=mo('−'), log=sub(mi('log'),mn(10));
 const pH=mi('pH'), pOH=mi('pOH'), H=mo('[')+mi('H₃O⁺')+mo(']'), OH=mo('[')+mi('OH⁻')+mo(']');
 const cs=sub(mi('C'),mt('sample')),ct=sub(mi('C'),mt('titrant')),vs=sub(mi('V'),mt('sample')),ve=sub(mi('V'),mt('eq'));
 const concentrationUnit=mt(' mol/L');
 const round=(x,n=2)=>Number(x.toFixed(n));
 function create(candidate){
  const sample=pick([20,25,30]),titrant=rnd(8,15)/100,eq=round(rnd(130,310)/10,1);
  const conc=titrant*eq/sample;
  return {candidate,sample,titrant,eq,conc,titrantName:candidate.acid?'NaOH':'HCl',max:Math.ceil(eq*1.65/5)*5};
 }
 function calc(f,v){
  const total=f.sample+v, analytical=f.conc*f.sample/total, added=f.titrant*v/total;
  const kw=1e-14, k=f.candidate.k;
  let z;
  if(!k){
   const diff=analytical-added;
   z=diff>=0?(Math.hypot(diff,2e-7)+diff)/2:(2*kw)/(Math.hypot(diff,2e-7)-diff);
  }else{
   // Solve ideal electroneutrality in log-space. For a weak base the unknown is [OH⁻].
   let L=-16,R=1;
   for(let i=0;i<60;i++){
    const M=(L+R)/2, c=10**M;
    if(c+added-kw/c-analytical*k/(k+c)>0)R=M;else L=M;
   }
   z=10**((L+R)/2);
  }
  return f.candidate.acid?-Math.log10(z):14+Math.log10(z);
 }
 function virtual(q,redraw){
  const container=document.createElement('div'), row=document.createElement('div'), log=document.createElement('ol'), status=document.createElement('p');
  const label=document.createElement('label'), slider=document.createElement('input');
  const f=q.figure;
  row.className='template-row';slider.type='range';slider.id='titration-added';slider.min=0;slider.max=f.max;slider.step=.1;slider.value=0;
  label.htmlFor=slider.id;label.textContent='Added titrant (mL)';
  const button=(t,cb)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',cb);return b;};
  function update(v){q.added=round(Math.max(0,Math.min(f.max,v)),1);slider.value=q.added;status.textContent='Burette: '+q.added.toFixed(1)+' mL added · pH meter: '+calc(f,q.added).toFixed(2);redraw();}
  slider.addEventListener('input',()=>update(Number(slider.value)));
  row.append(label,slider,button('Add 1.0 mL',()=>update(q.added+1)),button('Add 0.1 mL',()=>update(q.added+.1)),button('Reset',()=>{q.points=[];log.replaceChildren();update(0);}));
  const record=button('Record reading',()=>{if(q.points.includes(q.added))return;q.points.push(q.added);const li=document.createElement('li');li.textContent=q.added.toFixed(1)+' mL: pH '+calc(f,q.added).toFixed(2);log.append(li);redraw();});
  container.append(row,status,record,log);q.added=0;q.points=[];status.textContent='Burette: 0.0 mL added · pH meter: '+calc(f,0).toFixed(2);return container;
 }
 function question(id){
  const f=create(id==='strongph'?pick(candidates.filter(a=>!a.k)):id==='half'?pick(candidates.filter(a=>a.k)):pick(candidates));
  const {candidate:c}=f, acid=c.acid, unknown=id==='identify'||id==='conc', midpoint=round(f.eq/2,2);
  const atEq=calc(f,f.eq), half=calc(f,midpoint);
  let prompt,answer,choices,work=[],unit='',targetVolume=null;
  const concentration={text:'At equivalence, moles of titrant equal moles of the monoprotic sample. The volume units cancel when both are in mL.',lines:[cs,frac(ct+ve,vs),frac(par(num(f.titrant)+concentrationUnit)+par(num(f.eq)+mt(' mL')),num(f.sample)+mt(' mL')),'~'+num(f.conc)+concentrationUnit]};
  if(id==='conc'){prompt='Find the concentration of the unknown sample from its equivalence volume.';answer=f.conc;unit='mol/L';work=[concentration];}
  if(id==='volume'){prompt='Find the titrant volume at equivalence.';answer=f.eq;unit='mL';work=[{text:'Set the reacting amounts equal, then isolate the titrant volume.',lines:[ve,frac(cs+vs,ct),frac(par(num(f.conc)+concentrationUnit)+par(num(f.sample)+mt(' mL')),num(f.titrant)+concentrationUnit),'~'+num(f.eq)+mt(' mL')]}];}
  if(id==='identify'){
   prompt='Which reference sample best matches the curve? This is identification within the reference set, not proof of a unique chemical identity.';
   choices=candidates.map(x=>x.name);answer=c.name;
   work=[{text:'The pH '+(acid?'rises':'falls')+' as titrant is added, indicating a '+(acid?'starting acid':'starting base')+'. At equivalence, the pH is about '+atEq.toFixed(2)+'. '+(c.k?'The buffer region and midpoint reading distinguish the weak sample within this reference set.':'An equivalence pH of 7.00 fits the strong sample in this reference set.')},
   ...(c.k?[{text:'At half-equivalence, the sample and its conjugate are nearly equal. Compare the relevant pH or pOH with the reference.',lines:[acid?sub(mi('pK'),mi('a')):sub(mi('pK'),mi('b')),acid?pH:pOH,'~'+num(round(acid?half:14-half,2))]}]:[]),{text:'Best match: '+c.name+' ('+c.formula+').'},concentration];
  }
  if(id==='strongph'){
   const v=round(f.eq*(rnd(0,1)?.65:1.35),1),before=v<f.eq,strongAcidExcess=before===acid;
   targetVolume=v;prompt='Calculate the pH after adding '+fmt(v)+' mL of titrant.';answer=calc(f,v);unit='pH';
   const x=Math.abs(f.conc*f.sample-f.titrant*v)/(f.sample+v);
   work=[{text:'After the 1:1 reaction, the excess is '+(strongAcidExcess?'hydronium':'hydroxide')+'. Divide its remaining amount by the total volume.',lines:[strongAcidExcess?H:OH,frac(mo('|')+par(num(f.conc))+par(num(f.sample))+minus+par(num(f.titrant))+par(num(v))+mo('|'),num(f.sample)+plus+num(v)),'~'+num(x)+concentrationUnit]},
   {text:strongAcidExcess?'Take the negative base-10 logarithm of the hydronium concentration.':'Find pOH from hydroxide, then subtract it from 14.00 at 25 °C.',lines:[strongAcidExcess?pH:pOH,minus+log+par(num(x)),'~'+num(round(strongAcidExcess?answer:14-answer,4))]},
   ...(!strongAcidExcess?[{text:'Convert pOH to pH.',lines:[pH,mn(14)+minus+pOH,num(14)+minus+num(round(14-answer,4)),'~'+num(round(answer,3))]}]:[])];
  }
  if(id==='half'){
   targetVolume=midpoint;prompt='Estimate '+(acid?'pKa':'pKb')+' from the half-equivalence pH reading.';answer=-Math.log10(c.k);
   work=[{text:'At half-equivalence, roughly half the original sample has been converted to its conjugate. With nearly equal concentrations, the logarithmic ratio is approximately zero.',lines:[acid?sub(mi('pK'),mi('a')):sub(mi('pK'),mi('b')),acid?pH:mn(14)+minus+pH,'~'+num(round(answer,3))]}];
  }
  if(id==='eqclass'){
   prompt='At equivalence, is the mixture acidic, basic, or neutral?';choices=['Acidic (pH below 7)','Neutral (pH 7)','Basic (pH above 7)'];answer=choices[c.k?(acid?2:0):1];
   work=[{text:c.k?'The remaining conjugate '+(acid?'base accepts protons from water, giving a basic solution.':'acid donates protons to water, giving an acidic solution.'):'The ions left from the strong acid and strong base do not appreciably react with water. The solution is neutral at 25 °C.'}];
  }
  if(id==='end'){
   prompt='What does the equivalence point mean?';choices=['Stoichiometrically equivalent amounts have reacted','The pH must be exactly 7','The first drop has been added','The indicator always changes at exactly that point'];answer=choices[0];
   work=[{text:'Equivalence is set by the balanced reaction. The indicator endpoint is an observation and may not be at precisely the same volume.'}];
  }
  const givens=['Sample: '+f.sample+' mL of '+(unknown?'an unknown monoprotic acid or base':c.name)+'. Titrant: '+fmt(f.titrant)+' mol/L '+f.titrantName+'. Model at 25 °C.',
   ...(['conc','half','identify'].includes(id)?['Equivalence volume: '+fmt(f.eq)+' mL.']:[]),
   ...(id==='volume'?['Sample concentration: '+fmt(f.conc)+' mol/L.']:[]),
   ...(['half','identify'].includes(id)?['Half-equivalence reading: pH '+half.toFixed(2)+'.']:[]),
   ...(id==='identify'?['Reference set: HCl (strong acid), acetic acid (pKa 4.76), formic acid (pKa 3.75), NaOH (strong base), ammonia (pKb 4.74).']:[])];
  return {id,prompt,answer,choices,givens,unit,work,targetVolume,figure:f,solution:[...work.map(s=>s.text),'Result: '+(choices?answer:fmt(answer)+' '+unit)],formula:'C(sample) × V(sample) = C(titrant) × V(eq) for 1:1 reactions; pH = −log₁₀[H₃O⁺].',tolerance:id==='half'?0.06:undefined};
 }
 const types=[
  ['conc','Find unknown concentration','application'],['identify','Identify the unknown sample','application'],['strongph','Find pH before or after equivalence','application'],
  ['volume','Calculate equivalence volume','algebra'],['half','Estimate pKa or pKb','algebra'],['eqclass','Classify pH at equivalence','theory'],['end','Equivalence versus endpoint','theory']
 ].map(([id,label,category])=>({id,label,category,make:()=>{const q=question(id);q.practice=redraw=>virtual(q,redraw);return q;}}));
 function draw(svg,q,reveal){
  const {add,line,label,path}=svgKit(svg),f=q.figure;
  const x=v=>55+377*v/f.max,y=p=>233-190*p/14;
  svg.setAttribute('aria-label','Titration curve: pH versus added titrant volume in millilitres.');
  label(53,26,'pH');line(55,233,433,233);line(55,233,55,42);label(243,272,'Titrant added (mL)','middle');
  for(let i=0;i<=14;i+=2){line(55,y(i),433,y(i),'#3b556a',1);label(47,y(i)+4,i,'end',{'font-size':14});}
  for(let i=0;i<=5;i++){const v=f.max*i/5;label(x(v),253,fmt(v),'middle',{'font-size':13});}
  const explored=Number.isFinite(q.added),end=explored&&!reveal?q.added:q.id==='volume'&&!reveal?0:f.max;
  const nodes=Array.from({length:141},(_,i)=>end*i/140);
  for(const v of [f.eq-.01,f.eq,f.eq+.01])if(v>0&&v<end)nodes.push(v);
  nodes.sort((a,b)=>a-b);
  path(nodes.map((v,i)=>(i?'L':'M')+x(v).toFixed(2)+','+y(calc(f,v)).toFixed(2)).join(' '),colour[0],3);
  if(reveal){line(x(f.eq),41,x(f.eq),233,'#ffd484',2,'4 5');label(x(f.eq)+6,48,'Equivalence','start',{'font-size':14});}
  const read=explored?q.added:q.targetVolume;
  if(Number.isFinite(read)){line(x(read),y(calc(f,read)),x(read),233,'#7c9bc4',1,'3 5');add('circle',{cx:x(read),cy:y(calc(f,read)),r:4,fill:'#ffd484'});}
  for(const v of q.points||[])add('circle',{cx:x(v),cy:y(calc(f,v)),r:4,fill:'#eaf5ff',stroke:'#162537'});
  return {labels:['pH curve'],note:explored?'Add titrant to trace the curve and record pH readings. The solution reveals the equivalence volume.':'The steep region helps locate equivalence. At 25 °C, equivalence is not necessarily at pH 7.'};
 }
 C.mount({types,draw,reference:[
  {title:'At 1:1 equivalence',lines:[cs+vs,ct+ve],note:'Both volumes must use the same units.'},
  {title:'pH and pOH',lines:[pH,minus+log+par(H)],note:'At 25 °C, pH + pOH is 14.00.'},
  {title:'Weak acid at half-equivalence',lines:[pH,'~'+sub(mi('pK'),mi('a'))],note:'For a weak base, use pOH and pKb instead.'}
 ]});
})();
