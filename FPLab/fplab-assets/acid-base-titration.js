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
  return {candidate,sample,titrant,eq,conc,titrantName:candidate.acid?'NaOH':'HCl',max:Math.min(50,Math.ceil(eq*1.65/5)*5)};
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
 const indicators={
  none:{name:'No indicator',colours:['#bedce4'],words:['Clear (no indicator)']},
  btb:{name:'Bromothymol blue',low:6.0,high:7.6,colours:['#ffe36a','#5bd293','#3895f4'],words:['Yellow','Green','Blue']},
  phenol:{name:'Phenolphthalein',low:8.3,high:10.0,colours:['#bedce4','#f8a8d1','#e83288'],words:['Colourless','Pale pink','Pink']},
  orange:{name:'Methyl orange',low:3.1,high:4.4,colours:['#f04f67','#ff9d45','#ffe56a'],words:['Red','Orange','Yellow']},
  red:{name:'Methyl red',low:4.4,high:6.2,colours:['#ee4061','#ff9449','#ffe56b'],words:['Red','Orange','Yellow']}
 };
 function mix(a,b,t){
  const aa=Number.parseInt(a.slice(1),16),bb=Number.parseInt(b.slice(1),16);
  return '#'+[16,8,0].map(n=>Math.round(((aa>>n)&255)*(1-t)+((bb>>n)&255)*t).toString(16).padStart(2,'0')).join('');
 }
 function indicatorState(id,pH){
  const d=indicators[id]??indicators.none;
  if(id==='none'||d.low==null)return {colour:d.colours[0],word:d.words[0],phase:'none'};
  if(pH<=d.low)return {colour:d.colours[0],word:d.words[0],phase:'low'};
  if(pH>=d.high)return {colour:d.colours[2],word:d.words[2],phase:'high'};
  const t=(pH-d.low)/(d.high-d.low);
  return {colour:t<.5?mix(d.colours[0],d.colours[1],2*t):mix(d.colours[1],d.colours[2],2*t-1),word:d.words[1]+' (transition)',phase:'transition'};
 }
 function virtual(q,redraw){
  const make=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
  const container=make('div'), row=make('div'), selector=make('div'), readings=make('div'), log=make('ol');
  const status=make('p'),colourStatus=make('p'),band=make('p'),readingLabel=make('h4','Recorded readings');
  const rangeLabel=make('label','Set volume directly (mL)'), slider=make('input');
  const indicatorLabel=make('label','Indicator'), choose=make('select');
  const f=q.figure;
  container.className='titration-bench';row.className='template-row';selector.className='template-row';
  status.id='titration-reading';status.setAttribute('aria-live','polite');
  colourStatus.id='titration-colour';band.className='muted';
  slider.type='range';slider.id='titration-added';slider.min=0;slider.max=f.max;slider.step=.1;
  rangeLabel.htmlFor=slider.id;choose.id='titration-indicator';indicatorLabel.htmlFor=choose.id;
  for(const [k,d] of Object.entries(indicators))choose.add(new Option(d.name,k));
  choose.value='btb';q.indicator=choose.value;
  const figure=make('figure');
  const bench=document.createElementNS('http://www.w3.org/2000/svg','svg');bench.setAttribute('viewBox','0 0 350 350');
  bench.setAttribute('class','chem-diagram titration-apparatus');bench.setAttribute('role','img');
  bench.innerHTML=
   '<title>Virtual burette and Erlenmeyer flask</title>'+
   '<defs><clipPath id="titration-flask-mask"><path d="M130 223H164V245L211 318Q217 333 201 336H94Q78 333 84 318L130 245Z"/></clipPath>'+
   '<linearGradient id="titration-glass-glow" x1="0" x2="1"><stop stop-color="#5fb7d7" stop-opacity=".21"/><stop offset=".5" stop-color="#5fb7d7" stop-opacity=".04"/><stop offset="1" stop-color="#aee4f8" stop-opacity=".18"/></linearGradient></defs>'+
   '<path d="M43 324 H234 M61 323 V27 M61 95 H132" stroke="#6a849c" stroke-width="5" fill="none" stroke-linecap="round"/>'+
   '<path d="M136 21H158V149L153 164V185L147 199L141 185V164L136 149Z" fill="url(#titration-glass-glow)" stroke="#b9d6e9" stroke-width="2"/>'+
   '<rect id="titration-burette-liquid" x="140" y="30" width="14" height="116" fill="#7ee7fa" opacity=".66"/>'+
   '<ellipse id="titration-meniscus" cx="147" cy="30" rx="7" ry="2.1" fill="#d7f8ff"/>'+
   '<path d="M135 22H160 M135 167H171" stroke="#cae5f3" stroke-width="2.5" fill="none" stroke-linecap="round"/>'+
   '<rect x="157" y="162" width="16" height="10" rx="3" fill="#7ee0d1" stroke="#dbf8f1"/>'+
   '<path d="M128 220H166M130 221V245L84 318Q78 333 94 336H201Q217 333 211 318L164 245V221" fill="url(#titration-glass-glow)" stroke="#b9d6e9" stroke-width="2.4" stroke-linejoin="round"/>'+
   '<g clip-path="url(#titration-flask-mask)"><rect id="titration-flask-liquid" x="79" y="306" width="138" height="33" fill="#bedce4" opacity=".91"/>'+
   '<ellipse id="titration-surface" cx="147" cy="306" rx="60" ry="2" fill="#eaf8ff" opacity=".65"/></g>'+
   '<path d="M136 239V248L105 294" fill="none" stroke="#e1f5ff" opacity=".5" stroke-width="2" stroke-linecap="round"/>'+
   '<g stroke="#a5bfd2" stroke-width="1" opacity=".75"><path d="M191 301h9 M182 287h8 M174 272h8" fill="none"/></g>'+
   '<path id="titration-drop" d="M0 -8 C2 -3 5 0 5 4 C5 10 -5 10 -5 4 C-5 0 -2 -3 0 -8Z" fill="#95edff" stroke="#defaff" stroke-width="1" visibility="hidden"/>'+
   '<g fill="#e8f5ff" font-family="system-ui,sans-serif"><text x="187" y="44" font-size="17">Burette</text><text x="108" y="19" font-size="10" fill="#a9cddd">mL</text><text id="titration-svg-titrant" x="187" y="65" font-size="14" fill="#a9cddd"></text>'+
   '<text x="200" y="241" font-size="16">Erlenmeyer flask</text><text id="titration-svg-volume" x="200" y="263" font-size="14" fill="#a9cddd"></text></g>';
  const svgq=id=>bench.querySelector('#'+id);
  svgq('titration-svg-titrant').textContent=f.titrantName+' titrant';
  for(let i=0;i<=25;i++){
   const y=30+i*4.64,major=i%5===0;
   const tick=document.createElementNS(bench.namespaceURI,'line');
   for(const [k,v] of Object.entries({x1:major?120:126,y1:y,x2:135,y2:y,stroke:'#aec9dd','stroke-width':major?1.4:1}))tick.setAttribute(k,v);
   bench.append(tick);
   if(major){const t=document.createElementNS(bench.namespaceURI,'text');t.setAttribute('x','114');t.setAttribute('y',String(y+4));t.setAttribute('text-anchor','end');t.setAttribute('font-size','10');t.setAttribute('fill','#c0d8e8');t.textContent=i*2;bench.append(t);}
  }
  figure.append(bench,make('figcaption','The burette scale increases as titrant is delivered. Glassware and drop sizes are schematic.'));
  const fluidY=v=>319-(f.sample+v)*.64;
  function update(v){
   q.added=round(Math.max(0,Math.min(f.max,v)),1);slider.value=q.added;
   const ph=calc(f,q.added), chosen=indicators[q.indicator], tint=indicatorState(q.indicator,ph);
   const y=fluidY(q.added),level=30+116*q.added/50;
   svgq('titration-flask-liquid').setAttribute('y',String(y));svgq('titration-flask-liquid').setAttribute('height',String(340-y));
   svgq('titration-flask-liquid').setAttribute('fill',tint.colour);svgq('titration-surface').setAttribute('cy',String(y));
   svgq('titration-burette-liquid').setAttribute('y',String(level));svgq('titration-burette-liquid').setAttribute('height',String(146-level));
   svgq('titration-meniscus').setAttribute('cy',String(level));
   svgq('titration-svg-volume').textContent=(f.sample+q.added).toFixed(1)+' mL in flask';
   bench.dataset.indicatorPhase=tint.phase;
   bench.setAttribute('aria-label','Burette: '+q.added.toFixed(1)+' mL delivered. Flask pH '+ph.toFixed(2)+'. Indicator: '+tint.word+'.');
   status.textContent=q.added.toFixed(1)+' mL delivered · pH '+ph.toFixed(2);
   colourStatus.textContent='Flask: '+tint.word;
   colourStatus.style.setProperty('--indicator-swatch',tint.colour);
   band.textContent=chosen.low==null?'No indicator is added. The pH meter still reads the solution.':'Transition: pH '+chosen.low.toFixed(1)+' to '+chosen.high.toFixed(1)+'. An indicator’s colour change is not always at equivalence.';
   redraw();
  }
  const button=(text,fn)=>{const b=make('button',text);b.type='button';b.addEventListener('click',fn);return b;};
  let generation=0;
  const drop=svgq('titration-drop'),single=button('Add 0.1 mL',()=>dose(1)),bulk=button('Add 1.0 mL',()=>dose(10));
  const record=button('Record reading',()=>{
   if(q.points.includes(q.added))return;q.points.push(q.added);
   log.append(make('li',q.added.toFixed(1)+' mL: pH '+calc(f,q.added).toFixed(2)+' · '+indicatorState(q.indicator,calc(f,q.added)).word));redraw();
  });
  function waiting(on){single.disabled=bulk.disabled=record.disabled=on;container.toggleAttribute('data-dosing',on);}
  function cancel(){generation++;drop.setAttribute('visibility','hidden');waiting(false);}
  function dose(n){
   const start=Math.round(q.added*10),end=Math.min(Math.round(f.max*10),start+n);
   if(end<=start)return;
   const token=++generation;
   if(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches){update(end/10);return;}
   waiting(true);
   let delivered=start;
   function fall(){
    const starting=performance.now(),surface=fluidY(delivered/10);
    drop.setAttribute('visibility','visible');drop.setAttribute('transform','translate(147 200)');
    function frame(time){
     if(token!==generation)return;
     if(!container.isConnected||document.getElementById('lab-explore-panel')?.hidden){drop.setAttribute('visibility','hidden');waiting(false);return;}
     const t=Math.min(1,(time-starting)/(n===1?310:125));
     drop.setAttribute('transform','translate(147 '+(200+(surface-200)*t*t)+')');
     if(t<1){requestAnimationFrame(frame);return;}
     drop.setAttribute('visibility','hidden');update(++delivered/10);
     if(delivered<end)requestAnimationFrame(fall);else waiting(false);
    }
    requestAnimationFrame(frame);
   }
   fall();
  }
  slider.addEventListener('input',()=>{cancel();update(Number(slider.value));});
  choose.addEventListener('change',()=>{q.indicator=choose.value;update(q.added);});
  row.append(single,bulk,button('Reset',()=>{cancel();q.points=[];log.replaceChildren();update(0);}));
  selector.append(indicatorLabel,choose);readings.append(status,colourStatus,band,record,readingLabel,log);
  container.append(figure,row,rangeLabel,slider,selector,readings);q.points=[];update(0);return container;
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
   targetVolume=midpoint;prompt='Estimate '+(acid?'pKa':'pKb')+' from the half-equivalence pH reading.';const reading=Number(half.toFixed(2));answer=acid?reading:14-reading;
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
   ...(id==='volume'?['Sample concentration: '+f.conc.toFixed(8)+' mol/L.']:[]),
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
  label(53,26,'pH');line(55,233,433,233).setAttribute('data-graph-arrow','end');line(55,233,55,42).setAttribute('data-graph-arrow','end');label(243,272,'Titrant added (mL)','middle');
  const chosen=indicators[q.indicator];
  if(chosen?.low!=null)add('rect',{x:55,y:y(chosen.high),width:378,height:y(chosen.low)-y(chosen.high),fill:chosen.colours[1],opacity:.14});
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
  return {labels:['pH curve'],note:explored?'Add titrant to trace the curve. The shaded band, when shown, is the indicator transition range. The worked solution reveals equivalence.':'The steep region helps locate equivalence. At 25 °C, equivalence is not necessarily at pH 7.'};
 }
 C.mount({places:q=>({conc:6,volume:1,strongph:2,half:2})[q.id]??2,types,draw,reference:[
  {title:'At 1:1 equivalence',lines:[cs+vs,ct+ve],note:'Both volumes must use the same units.'},
  {title:'pH and pOH',lines:[pH,minus+log+par(H)],note:'At 25 °C, pH + pOH is 14.00.'},
  {title:'Weak acid at half-equivalence',lines:[pH,'~'+sub(mi('pK'),mi('a'))],note:'For a weak base, use pOH and pKb instead.'}
 ]});
})();
