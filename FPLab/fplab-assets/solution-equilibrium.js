(() => {
 'use strict';
 const C=FPLChem,{mi,mn,mo,mt,frac,sup,sub,root,par,num,fmt,rnd,pick,colour,dash,svgKit}=C;
 const eq=mo('='), plus=mo('+'), minus=mo('−'), X=mi('x'), K=sub(mi('K'),mi('c')), Q=sub(mi('Q'),mi('c'));
 const unit=mt(' mol/L'), sq=v=>sup(v,mn(2)), bracket=s=>mo('[')+mi(s)+mo(']');
 const acid=['HA','H⁺','A⁻'], binding=['A','B','AB'], dimer=['A','A₂'], exchange=['C','D','A','B'];
 const positive=(lo,hi)=>rnd(lo,hi)/1000;
 function model(kind,reverse=false){
  const x=kind==='acid'?positive(5,32):positive(20,70);
  const slope=kind==='exchange'?[-1,-1,1,1]:kind==='acid'?[-1,1,1]:kind==='dimer'?[-2,1]:[-1,-1,1];
  const names=kind==='exchange'?exchange:kind==='acid'?acid:kind==='dimer'?dimer:binding;
  const ini=kind==='exchange'?[x+positive(35,125),x+positive(35,170),positive(0,15),positive(16,30)]:kind==='acid'?[x+positive(30,200),0,0]:kind==='dimer'?[2*x+positive(40,200),positive(0,15)]:reverse?[positive(5,22),positive(35,90),x+positive(30,140)]:[x+positive(30,140),x+positive(40,200),positive(0,17)];
  const signed=reverse?-x:x;
  const end=ini.map((v,i)=>v+slope[i]*signed);
  const quotient=v=>kind==='exchange'?v[2]*v[3]/(v[0]*v[1]):kind==='acid'?v[1]*v[2]/v[0]:kind==='dimer'?v[1]/(v[0]*v[0]):v[2]/(v[0]*v[1]);
  const symbol=names.map(bracket);
  const expr=kind==='exchange'?frac(symbol[2]+symbol[3],symbol[0]+symbol[1]):kind==='acid'?frac(symbol[1]+symbol[2],symbol[0]):kind==='dimer'?frac(symbol[1],sq(symbol[0])):frac(symbol[2],symbol[0]+symbol[1]);
  const calc=a=>kind==='exchange'?frac(par(a[2])+par(a[3]),par(a[0])+par(a[1])):kind==='acid'?frac(a[1]+mo('×')+a[2],a[0]):kind==='dimer'?frac(a[1],sq(par(a[0]))):frac(a[2],par(a[0])+par(a[1]));
  const rx=kind==='exchange'?'C(aq) + D(aq) ⇌ A(aq) + B(aq)':kind==='acid'?'HA(aq) ⇌ H⁺(aq) + A⁻(aq)':kind==='dimer'?'2 A(aq) ⇌ A₂(aq)':'A(aq) + B(aq) ⇌ AB(aq)';
  return {kind,names,slope,ini,end,x,signed,expr,calc,rx,k:quotient(end),q:quotient(ini)};
 }
 const signedNumber=d=>(d<0?minus:plus)+num(Math.abs(d));
 const displacement=(f,i)=>f.slope[i]*f.signed;
 const numericUpdate=(f,i,v)=>v+signedNumber(displacement(f,i));
 function table(f,numeric,signed=false,measured=false){
  const t=document.createElement('table');t.className='chem-table'+(f.names.length>3?' ice-four-species':'');
  t.createCaption().textContent='ICE table (mol/L)'+(measured?' · x is the initial value in each column':'');
  const math=v=>'<div class="chem-cell-math"><math><mrow>'+v.replaceAll('<mo>','<mo lspace="0em" rspace="0em">')+'</mrow></math></div>';
  function row(title,cells,head=false){
   const tr=t.insertRow();
   [title,...cells].forEach((v,i)=>{
    const cell=document.createElement(i===0||head?'th':'td');
    if(i===0||head){cell.scope=head?'col':'row';cell.textContent=v;}
    else cell.innerHTML=math(v);
    tr.append(cell);
   });
  }
  const coeff=n=>(n<0?minus:plus)+(Math.abs(n)===1?'':mn(Math.abs(n)))+X;
  const change=f.slope.map(v=>v*(signed?1:Math.sign(f.signed)));
  const symbolic=f.ini.map((v,i)=>v===0&&change[i]>0?(change[i]===1?X:mn(change[i])+X):num(v)+coeff(change[i]));
  row('Stage',f.names,true);
  row('Initial',f.ini.map(num));
  row('Change',numeric?f.ini.map((v,i)=>par(numericUpdate(f,i,measured?X:num(v)))):change.map(coeff));
  row('Equilibrium',numeric?f.end.map(num):symbolic);
  const viewport=document.createElement('div');viewport.className='ice-work-viewport';viewport.append(t);return viewport;
 }
 function practiceTable(f,measured=false){
  // Parse only the linear expressions allowed in this ICE table, without evaluating code.
  function linear(input){
   const str=input.toLowerCase().replace(/−/g,'-').replace(/\s+/g,'').replace(/\*/g,'').replace(/^\(([^()]*)\)$/,'$1');
   if(!str)return null;
   const terms=str.match(/[+-]?[^+-]+/g);
   if(!terms||terms.join('')!==str||terms.slice(1).some(t=>!/^[-+]/.test(t)))return null;
   let c=0,b=0;
   for(const t of terms){
    if(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)?x$/.test(t)){const v=t.slice(0,-1);b+=v==='-'?-1:v==='+'||v===''?1:Number(v);}
    else if(/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(t))c+=Number(t);
    else return null;
   }
   return [c,b];
  }
  const form=document.createElement('form'), copy=document.createElement('p'), grid=document.createElement('table'), check=document.createElement('button'), status=document.createElement('p');
  form.className='chem-ice-practice';grid.className='chem-table';grid.createCaption().textContent='Build the ICE table (mol/L)';
  copy.textContent=measured?'Let x be the initial concentration in each column. In the Change row enter the update, such as (x − 0.02), x − 0.02, or −0.02. In Equilibrium, enter the calculated concentration.':'Let x be the signed forward change. Fill the Change and Equilibrium rows with expressions, such as −x or 0.20 − x.';
  const inputs=[];
  for(const [j,title] of ['Stage','Initial','Change','Equilibrium'].entries()){
   const tr=grid.insertRow();
   for(let i=-1;i<f.names.length;i++){
    const c=document.createElement(i===-1||j===0?'th':'td');
    if(i===-1||j===0)c.scope=j===0?'col':'row';
    if(i===-1)c.textContent=title;
    else if(j===0)c.textContent=f.names[i];
    else if(j===1)c.innerHTML='<math>'+num(f.ini[i])+'</math>';
    else {
     const entry=document.createElement('input');
     entry.type='text';entry.autocomplete='off';entry.spellcheck=false;entry.maxLength=28;entry.setAttribute('aria-label',title+' for '+f.names[i]);
     entry.addEventListener('input',()=>{entry.removeAttribute('aria-invalid');status.textContent='';delete status.dataset.result;});
     c.append(entry);inputs.push({entry,j,i,constant:measured?(j===2?displacement(f,i):f.end[i]):(j===2?0:f.ini[i]),slope:measured?(j===2?1:0):f.slope[i]});
    }
    tr.append(c);
   }
  }
  check.type='submit';check.textContent='Check ICE table';status.setAttribute('role','status');
  form.addEventListener('submit',e=>{
   e.preventDefault();const misses=inputs.filter(({entry,j,constant,slope})=>{const a=linear(entry.value),ok=!!a&&Math.abs(constant-a[0])<1e-8&&(Math.abs(slope-a[1])<1e-8||(measured&&j===2&&Math.abs(a[1])<1e-8));entry.setAttribute('aria-invalid',String(!ok));return !ok;});
   status.dataset.result=misses.length?'incorrect':'correct';
   status.textContent=misses.length?(misses.some(z=>z.j===2)?(measured?'Check each signed change. Use the correct sign whether you enter the number alone or write an expression with x.':'Check the Change row: reactants have negative coefficients, products positive ones. Use the coefficients from the balanced equation.'):'Check the Equilibrium row: add each initial concentration to its change.'):'All six cells match the balanced equation and starting concentrations.'.replace('six',String(inputs.length));
  });
  form.append(copy,grid,check,status);return form;
 }
 function rootWork(f){
  const [a,b,c]=f.ini, [u,v,w]=f.end;
  // All concentration-change polynomials use a signed forward extent.
  const A=f.kind==='acid'?1:f.kind==='dimer'?4*f.k:f.k;
  const B=f.kind==='acid'?f.k:f.kind==='dimer'?-4*f.k*a-1:-f.k*(a+b)-1;
  const D=f.kind==='acid'?-f.k*a:f.kind==='dimer'?f.k*a*a-b:f.k*a*b-c;
  const disc=B*B-4*A*D, r1=(-B+Math.sqrt(disc))/(2*A), r2=(-B-Math.sqrt(disc))/(2*A);
  const rejected=Math.abs(r1-f.signed)<1e-9?r2:r1;
  const expr=v=>num(v[0])+mo('−')+X;
  const terms=f.kind==='acid'?[num(a)+minus+X,X,X]:f.kind==='dimer'?[num(a)+minus+mn(2)+X,num(b)+plus+X]:[expr([a]),expr([b]),num(c)+plus+X];
  const cleared=f.kind==='acid'?num(f.k)+par(terms[0])+eq+sq(X):f.kind==='dimer'?num(f.k)+sq(par(terms[0]))+eq+terms[1]:num(f.k)+par(terms[0])+par(terms[1])+eq+terms[2];
  const poly=num(A)+sq(X)+(B<0?minus:plus)+num(Math.abs(B))+X+(D<0?minus:plus)+num(Math.abs(D))+eq+mn(0);
  const general=frac(mo('−')+mi('b')+mo('±')+root(sq(mi('b'))+minus+mn(4)+mi('a')+mi('c')),mn(2)+mi('a'));
  const substituted=frac(num(-B)+mo('±')+root(sq(par(num(B)))+minus+mn(4)+par(num(A))+par(num(D))),mn(2)+par(num(A)));
  return [
   {text:'Let x be the signed forward change in mol/L. A negative x means the net reaction goes in reverse.',table:()=>table(f,false,true)},
   {text:'Substitute the binomials from the ICE table into the equilibrium expression.',lines:[K,f.expr,f.calc(terms)]},
   {text:'Set that expression equal to the stated K.',lines:[num(f.k),f.calc(terms)]},
   {text:'Clear the denominator. Displayed coefficients are rounded.',lines:[cleared]},{text:'Expand the brackets and move all terms to one side.',lines:[poly]},
   {text:'Apply the quadratic formula to find both candidate roots.',lines:[X,general,substituted, '~'+num(r1)+mt(' or ')+num(r2)]},
   {text:'Reject '+fmt(rejected)+' mol/L: it puts at least one concentration outside the physically allowed range. Use the other root in the ICE table.',lines:[X,num(f.signed)+unit],table:()=>table(f,true,true)},
   {text:'Substitute the accepted root to find the requested product concentration.',lines:[bracket(f.names.at(-1)),terms.at(-1),f.kind==='acid'?num(f.signed):num(f.ini.at(-1))+plus+par(num(f.signed)),num(f.end.at(-1))+unit]},
   {text:'Check that the calculated concentrations reproduce the given constant.',lines:[K,f.expr,f.calc(f.end.map(num)),'~'+num(f.k)]}
  ];
 }
 function question(id){
  let kind=pick(['binding','dimer','acid']),rev=false;
  if(id==='acid')kind='acid';
  if(id==='ice-k')kind='exchange';
  if(id==='reverse'){kind='binding';rev=true;}
  if(id==='coefficient')kind='dimer';
  if(id==='quadratic')kind=pick(['binding','dimer']);
  if(id==='graph')kind='binding';
  if(id==='direction'){kind='binding';rev=!!rnd(0,1);}
  if(id==='constant'&&kind==='binding')rev=!!rnd(0,1);
  const f=model(kind,rev);
  const given=(v)=>v.map((n,i)=>'['+f.names[i]+']: '+fmt(n)+' mol/L').join('; ')+'.';
  const initial='Initial concentrations: '+given(f.ini);
  const kc='Given Kc = '+fmt(f.k)+' (fixed temperature).';
  let prompt,answer,choices,unitName='',work,revealOnly=true;
  const kStep={text:'Use equilibrium concentrations. The coefficients in the balanced equation become exponents.',lines:[K,f.expr,f.calc(f.end.map(num)),'~'+num(f.k)]};
  if(id==='constant'){prompt='Calculate the equilibrium constant, Kc.';answer=f.k;work=[kStep];}
  const measuredK={text:'Put the parenthesised expressions into K. The subscripts on x identify the starting concentration of each species.',lines:[K,f.expr,f.calc(f.ini.map((_,i)=>numericUpdate(f,i,sub(X,mt(f.names[i]))))),f.calc(f.ini.map((n,i)=>numericUpdate(f,i,num(n)))),f.calc(f.end.map(num)),'~'+num(f.k)]};
  if(id==='ice-k'){
   prompt='Use the measured equilibrium concentration of '+f.names[0]+' to complete the ICE table and calculate Kc.';
   answer=f.k;
   work=[
    {text:'Find the signed change in the measured concentration. The coefficients are all one, so the changes have the same magnitude, and reactants and products have opposite signs.',lines:[mo('Δ')+bracket(f.names[0]),sub(bracket(f.names[0]),mt('eq'))+minus+sub(bracket(f.names[0]),mt('initial')),num(f.end[0])+minus+num(f.ini[0]),num(displacement(f,0))+unit]},
    {text:'In each column, x is that substance’s initial concentration. Evaluate the Change expression to get the equilibrium concentration.',table:()=>table(f,true,false,true)},
    measuredK
   ];
  }
  if(id==='ice'){prompt='A sample gives the equilibrium '+f.names[0]+' concentration. Find the equilibrium concentration of '+f.names.at(-1)+'.';answer=f.end.at(-1);unitName='mol/L';work=[{text:'Subtract the initial amount from the measured equilibrium amount. Use the balanced equation to scale the change in every column.',lines:[mo('Δ')+bracket(f.names[0]),num(f.end[0])+minus+num(f.ini[0]),num(f.end[0]-f.ini[0])+unit],table:()=>table(f,true,false,true)},measuredK];}
  if(['acid','reverse','quadratic'].includes(id)){prompt='Calculate the equilibrium concentration of '+f.names.at(-1)+' without assuming x is small.';answer=f.end.at(-1);unitName='mol/L';work=rootWork(f);}
  if(id==='coefficient'){prompt='Write the change in [A] if [A₂] increases by x mol/L.';answer='−2x';choices=['−2x','−x','+x','+2x'];work=[{text:'Two units of A are consumed for each unit of A₂ produced.',lines:[mo('Δ')+bracket('A'),minus+mn(2)+X],table:()=>table(f,false)}];}
  if(id==='direction'){
   const start=f.ini;prompt='Which direction is favoured from this starting mixture?';answer=f.q<f.k?'Forward, toward products':'Reverse, toward reactants';choices=['Forward, toward products','Reverse, toward reactants','No net change'];
   work=[{text:'Compare the initial reaction quotient with the equilibrium constant.',lines:[Q,f.expr,f.calc(start.map(num)),'~'+num(f.q)]},{text:f.q<f.k?'Q is smaller than K, so the net change is forward.':'Q is larger than K, so the net change is reverse.'}];
  }
  if(id==='graph'){
   prompt='At the plateau, what is true about the forward and reverse reaction rates?';answer='They are equal and nonzero';choices=['They are equal and nonzero','Both rates are zero','The forward rate is larger','The reverse rate is larger'];revealOnly=false;
   work=[{text:'The concentrations are constant because the forward and reverse rates are equal. The reaction has not stopped and the concentrations need not be equal.'}];
  }
  const givens=['Model reaction: '+f.rx,...(id==='constant'?[initial,'Measured equilibrium concentrations: '+given(f.end)]:[initial,...(['ice','ice-k'].includes(id)?['Measured equilibrium ['+f.names[0]+'] = '+fmt(f.end[0])+' mol/L.']:['coefficient','graph'].includes(id)?[]:[kc])])];
  if(!['ice','ice-k','acid','reverse','quadratic'].includes(id)){
   const note={
    constant:'Compare the two sets of measurements. The change for each species is its equilibrium concentration minus its initial concentration.',
    coefficient:'The symbolic row shows the two-to-one ratio. Here it is with the actual changes and final concentrations from this model example.',
    direction:'The completed table shows the predicted outcome after the shift. Opposite signs on opposite sides of the reaction show which direction the mixture moved.',
    graph:'Compare the initial and plateau values in the completed table. The concentrations do not have to be equal for the rates to be equal.'
   }[id];
   work.push({text:note,table:()=>table(f,true)});
  }
  const formula=f.kind==='exchange'?'Kc = [A][B]/([C][D])':f.kind==='acid'?'Kc = [H⁺][A⁻]/[HA]':f.kind==='dimer'?'Kc = [A₂]/[A]²':'Kc = [AB]/([A][B])';
  const solution=[...work.map(s=>s.text), ...(typeof answer==='number'?['Result: '+fmt(answer)+(unitName?' '+unitName:'')]:['Result: '+answer])];
  return {prompt,answer,choices,unit:unitName,givens,work,solution,formula,figure:f,revealOnly,id,practice:['ice','ice-k','acid','reverse','quadratic','coefficient'].includes(id)?()=>practiceTable(f,['ice','ice-k'].includes(id)):null};
 }
 const abstractTypes=[
  ['ice-k','Find K from a measured change','application'],['ice','Complete an ICE table from a measurement','application'],['constant','Calculate K from measurements','application'],['acid','Weak acid: exact equilibrium concentrations','application'],
  ['quadratic','Solve an equilibrium quadratic','algebra'],['reverse','Reverse shift: solve for concentration','algebra'],['coefficient','Stoichiometry in the ICE change row','algebra'],
  ['direction','Compare Q and K','theory'],['graph','Interpret an equilibrium plateau','theory']
 ].map(([id,label,category])=>({id,label,category,make:()=>question(id)}));
 const realTypes=globalThis.FPLEquilibriumReactions.types;
 const types=[...realTypes,...abstractTypes.map(t=>({...t,label:'Symbolic · '+t.label}))];
 const shuffle=items=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=rnd(0,i);[out[i],out[j]]=[out[j],out[i]];}return out;};
 let slots=[],realQueue=[];
 function mixedPick(){
  if(!slots.length)slots=shuffle([...Array(9).fill(true),false]);
  if(!slots.pop())return pick(abstractTypes);
  if(!realQueue.length)realQueue=shuffle(realTypes);
  return realQueue.pop();
 }
 function formatK(element){
  if(!element||element.querySelector('sub'))return;
  const match=/\bK([cp])\b/.exec(element.textContent);
  if(!match)return;
  const raw=element.textContent,c=document.createElement('sub');c.textContent=match[1];
  element.replaceChildren(raw.slice(0,match.index+1),c,raw.slice(match.index+2));
 }
 function draw(svg,q,reveal){
  const isQuiz=svg.id==='lab-figure';
  if(q.id==='ice-k'||q.real){
   const heading=isQuiz?document.getElementById('lab-question'):document.querySelector('#chem-example-copy > h3');
   formatK(heading);
   if(q.real){
    const given=isQuiz?'#lab-givens > li':'#chem-example-copy > p';
    document.querySelectorAll(given).forEach(formatK);
   }
  }
  const {add,line,label,path}=svgKit(svg),f=q.figure,show=reveal||!q.revealOnly||q.id==='constant';
  if(f.direct){
   svg.setAttribute('aria-label','No time-series data are given.');
   label(230,119,f.directLabel||'Already at equilibrium','middle',{'font-size':24});
   label(230,158,f.directLabel?'No concentration or pressure curve is needed.':'Substitute directly into the equilibrium expression.','middle',{'font-size':15});
   return {labels:[],note:'No time-series data are given. You do not need an ICE table for this problem.'};
  }
  svg.setAttribute('aria-label',show?(f.pressure?'Partial pressures':'Concentrations')+' rise or fall and plateau over model time':'Starting values; the equilibrium curves appear in the worked solution');
  const cap=Math.ceil(Math.max(...f.ini,...(show?f.end:[]))*100)/100 || .01;
  const x=t=>68+365*t, y=v=>226-176*v/cap;
  for(let i=0;i<=4;i++){const v=cap*i/4,yy=y(v);line(68,yy,433,yy,'#426079',1);label(61,yy+5,fmt(v),'end',{'font-size':13});}
  line(68,226,433,226).setAttribute('data-graph-arrow','end');line(68,226,68,44).setAttribute('data-graph-arrow','end');label(70,28,f.pressure?'Partial pressure (atm)':'Concentration (mol/L)');label(250,264,'Time (illustrative)','middle');
  if(show){line(x(.83),45,x(.83),226,'#7993a9',1,'4 5');label(x(.81),48,'Plateau','end',{'font-size':14});}
  f.names.forEach((_,i)=>{
   if(show){const p=Array.from({length:65},(_,j)=>{const t=j/64,p=1-Math.pow(1-Math.min(1,t/.84),4);return (j?'L':'M')+x(t).toFixed(2)+','+y(f.ini[i]+p*(f.end[i]-f.ini[i])).toFixed(2);});path(p.join(' '),colour[i],3,dash[i]);}
   else add(i===1?'rect':'circle',i===1?{x:64,y:y(f.ini[i])-4,width:8,height:8,fill:colour[i]}:{cx:68,cy:y(f.ini[i]),r:i===2?3:5,fill:colour[i],stroke:'#0c1829'});
  });
  return {labels:f.names,note:show?(f.pressure?'The plateaus show constant partial pressures, not necessarily equal ones.':'The plateaus show constant concentrations, not necessarily equal ones.')+' The timing is illustrative, not a fitted rate law.':'The graph shows only the starting values. Open the worked solution to reveal the curves.'};
 }
 C.mount({places:q=>q.unit==='mol/L'?3:Math.max(0,5-Math.floor(Math.log10(Math.abs(q.answer)||1))),types,draw,mixedPick,reference:[
  {title:'Equilibrium constant',lines:[K,frac(sup(bracket('C'),mi('c'))+sup(bracket('D'),mi('d')),sup(bracket('A'),mi('a'))+sup(bracket('B'),mi('b')))],note:'For aA + bB ⇌ cC + dD. Use equilibrium concentrations for K, current concentrations for Q. Omit pure solids and liquids.'},
  {title:'Partial pressures',lines:[sub(mi('K'),mi('p')),frac(sup(sub(mi('P'),mt('C')),mi('c'))+sup(sub(mi('P'),mt('D')),mi('d')),sup(sub(mi('P'),mt('A')),mi('a'))+sup(sub(mi('P'),mt('B')),mi('b')))],note:'For gas partial pressures, use K with subscript p and an ICE table in pressure units. Do not mix pressure with concentration.'},
  {title:'ICE table',lines:[sub(bracket('X'),mt('eq')),sub(bracket('X'),mt('initial'))+plus+mo('Δ')+bracket('X')],note:'Multiply x by each stoichiometric coefficient. The signs depend on the direction.'},
  {title:'Quadratic formula',lines:[X,frac(mo('−')+mi('b')+mo('±')+root(sq(mi('b'))+minus+mn(4)+mi('a')+mi('c')),mn(2)+mi('a'))],note:'Use the root that gives physically possible concentrations.'}
 ]});
})();
