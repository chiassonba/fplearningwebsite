/* Fixed classroom cases in Explore; fresh numerical variants in Quiz. */
(() => {
'use strict';
const C=FPLChem,{mi,mn,mo,mt,sub,sup,frac,root,par,num,fmt,pick}=C;
const K=sub(mi('K'),mi('c')),Q=sub(mi('Q'),mi('c')),X=mi('x'),unit=mt(' mol/L');
const s=(name,v,phase='g')=>({name,v,phase});
const reactions={
 hi:[s('HI',-2),s('H₂',1),s('I₂',1)],
 no2:[s('NO₂',-2),s('NO',2),s('O₂',1)],
 haber:[s('N₂',-1),s('H₂',-3),s('NH₃',2)],
 halogen:[s('Cl₂',-1),s('Br₂',-1),s('BrCl',2)],
 no:[s('N₂',-1),s('O₂',-1),s('NO',2)],
 hf:[s('H₂',-1),s('F₂',-1),s('HF',2)],
 iodine:[s('I₂',-1),s('I',2)],
 shift:[s('CO',-1),s('H₂O',-1),s('CO₂',1),s('H₂',1)],
 hbr:[s('H₂',-1),s('Br₂',-1),s('HBr',2)],
 nocl:[s('NO',-2),s('Cl₂',-1),s('NOCl',2)],
 n2o4:[s('N₂O₄',-1),s('NO₂',2)],
 pcl5:[s('PCl₅',-1),s('PCl₃',1),s('Cl₂',1)],
 acetate:[s('CH₃COOH',-1,'aq'),s('H₃O⁺',1,'aq'),s('CH₃COO⁻',1,'aq')],
 iron:[s('Fe³⁺',-1,'aq'),s('SCN⁻',-1,'aq'),s('FeSCN²⁺',1,'aq')],
 calcium:[s('CaCO₃',-1,'s'),s('CaO',1,'s'),s('CO₂',1)],
};

const reverse=r=>[...r.filter(a=>a.v>0),...r.filter(a=>a.v<0)].map(a=>({...a,v:-a.v}));
Object.assign(reactions,{
 hiMake:reverse(reactions.hi),habBreak:reverse(reactions.haber),shiftRev:reverse(reactions.shift),
 n2o4Make:reverse(reactions.n2o4),pclMake:reverse(reactions.pcl5),noclBreak:reverse(reactions.nocl),
 nitroMake:reverse(reactions.no2),
 reform:[s('CH₄',-1),s('H₂O',-1),s('CO',1),s('H₂',3)],
 bari:[s('BaSO₄',-1,'s'),s('Ba²⁺',1,'aq'),s('SO₄²⁻',1,'aq')],
 mercury:[s('Hg',-2,'s'),s('O₂',-1),s('HgO',2,'s')],
 bicarb:[s('NaHCO₃',-2,'s'),s('Na₂CO₃',1,'s'),s('CO₂',1),s('H₂O',1)],
 calcAcid:[s('CaCO₃',-1,'s'),s('HCl',-2,'aq'),s('CaCl₂',1,'aq'),s('CO₂',1),s('H₂O',1,'l')],
 ostwald:[s('NH₃',-4),s('O₂',-5),s('NO',4),s('H₂O',6)],
 oxAm:[s('NH₃',-4),s('O₂',-7),s('NO₂',4),s('H₂O',6)],
 hydration:[s('SO₃',-1),s('H₂O',-1),s('H₂SO₄',1,'l')],
 phosphorus:[s('PCl₅',-1,'s'),s('H₂O',-1),s('HCl',2),s('POCl₃',1)],
 sulfur:[s('SO₂',-2),s('O₂',-1),s('SO₃',2)],
 iFluor:[s('I₂',-3),s('F₂',-6),s('IF₅',2),s('I₄F₂',1)],
 ethanol:[s('C₂H₅OH',-1,'aq'),s('O₂',-1,'aq'),s('CH₃COOH',1,'aq'),s('H₂O',1,'l')],
});
const cases=[
 {id:'real-hi',r:'hi',label:'Hydrogen iodide at 448 °C · find K',initial:[.001,0,0],measured:[0,.000078],temp:'448 °C',kind:'measured-k',mm:true},
 {id:'real-no2',r:'no2',label:'Nitrogen dioxide · use equilibrium values directly',eq:[.20,1,null],k:.40,target:2,kind:'direct'},
 {id:'real-haber',r:'haber',label:'Ammonia synthesis · moles and a 1:3:2 ICE table',moles:[20,75,0],volume:5,measured:[2,33,'mol'],k:.469,target:1,kind:'measured-x'},
 {id:'real-halogen',r:'halogen',label:'Bromine monochloride · moles to concentrations',moles:[4,3,0],volume:5,k:.0047,target:2,kind:'solve'},
 {id:'real-no',r:'no',label:'Nitrogen monoxide · solve for all concentrations',initial:[.20,.15,0],k:.000410,target:2,kind:'solve'},
 {id:'real-hf',r:'hf',label:'Hydrogen fluoride at 25 °C · reverse shift',moles:[.05,.05,.60],volume:1,k:115,target:2,temp:'25 °C',kind:'solve'},
 {id:'real-i600',r:'iodine',label:'Iodine dissociation · 600 K',moles:[.50,0],volume:2.5,k:2.94e-10,target:1,temp:'600 K',kind:'solve'},
 {id:'real-i2000',r:'iodine',label:'Iodine dissociation · 2000 K',moles:[.50,0],volume:2.5,k:.209,target:1,temp:'2000 K',kind:'solve'},
 {id:'real-shift',r:'shift',label:'Water–gas shift · measure CO₂ to find K',moles:[.60,.75,0,0],volume:3,measured:[2,.30,'mol'],kind:'measured-k'},
 {id:'real-hbr',r:'hbr',label:'Hydrogen bromide · measured product and K',moles:[.25,.25,0],volume:.5,measured:[2,.78],k:50,target:1,kind:'measured-x'},
 {id:'real-nocl',r:'nocl',label:'Nitrosyl chloride · coefficients in an ICE table',moles:[5,5,0],volume:2,measured:[2,.96],kind:'measured-k'},
 {id:'real-n2o4',r:'n2o4',label:'Dinitrogen tetroxide · exact quadratic',initial:[.160,0],k:.025,target:1,kind:'solve'},
 {id:'real-pcl5',r:'pcl5',label:'Phosphorus pentachloride · product already present',initial:[.25,.06,0],k:.055,target:0,kind:'solve'},
 {id:'real-acetate',r:'acetate',label:'Acetic acid · exact weak acid equilibrium',initial:[.025,0,0],k:1.8e-5,target:1,kind:'solve'},
 {id:'real-iron',r:'iron',label:'Iron(III) thiocyanate · colour measurement',initial:[.002,.0015,0],measured:[2,.0006],kind:'measured-k'},
 {id:'real-direction',r:'n2o4',label:'Dinitrogen tetroxide · predict the shift',initial:[.04,.12],k:.025,kind:'direction'},
 {id:'real-solids',r:'calcium',label:'Calcium carbonate · omit pure solids',eq:[null,null,null],k:.065,target:2,kind:'direct'},
 {id:'real-exhaust',r:'no',label:'Engine exhaust · compare a small-change shortcut',moles:[.17,.076,0],volume:2,k:4.2e-8,target:2,kind:'solve',approx:true},
 {id:'real-am-mass',r:'haber',label:'Ammonia · equilibrium masses and moles',eq:[48/28/2,10/2/2,4],kMass:[48,10,8],molarMass:[28,2,null],volume:2,kind:'direct-k'},
 {id:'real-am-dec',r:'habBreak',label:'Ammonia decomposition · calculate K from H₂',moles:[20,0,0],volume:1,measured:[2,12,'mol'],kind:'measured-k'},
 {id:'real-hi-back',r:'hiMake',label:'Hydrogen iodide · equilibrium shifts backward',moles:[0,0,.5],volume:1,k:50.5,target:0,temp:'448 °C',kind:'solve'},
 {id:'real-am-kp',r:'habBreak',label:'Ammonia decomposition · find Kₚ from pressure',initial:[1.12,0,0],measured:[2,.86],pressure:true,temp:'448 °C',kind:'measured-k'},
 {id:'real-hi-kp',r:'hiMake',label:'Hydrogen iodide · solve for equilibrium pressures',initial:[.924,.771,0],k:2.05,target:2,pressure:true,temp:'320 °C',kind:'solve'},
 ...[
 ['pclMake','Phosphorus pentachloride formation'],['reform','Steam reforming (heat is not a species)'],
 ['nitroMake','Nitrogen dioxide formation'],['bari','Barium sulfate solubility'],
 ['mercury','Mercury oxide formation (pure solids)'],['bicarb','Sodium bicarbonate decomposition'],
 ['calcAcid','Calcium carbonate and acid'],['ostwald','Ammonia oxidation to nitrogen monoxide'],
 ['calcium','Calcium carbonate decomposition'],['oxAm','Ammonia oxidation to nitrogen dioxide'],
 ].map(([r,label])=>({id:'real-expr-'+r,r,label:'Write K · '+label,kind:'expression'})),
 {id:'real-sulf-acid',r:'hydration',label:'Sulfuric acid · omit a pure liquid',eq:[.4,.48,null],kind:'direct-k'},
 {id:'real-pcl-hydro',r:'phosphorus',label:'Phosphorus pentachloride · omit a pure solid',eqMoles:[.075,.05,.75,.50],volume:2,temp:'100 °C',kind:'direct-k'},
 {id:'real-no2-dimer',r:'n2o4Make',label:'Nitrogen dioxide dimerization · equilibrium moles',eqMoles:[2,1.6],volume:4,kind:'direct-k'},
 {id:'real-hi-direct',r:'hiMake',label:'Hydrogen iodide · find the missing concentration',eq:[.2,.2,null],k:55.6,target:2,temp:'250 °C',kind:'direct'},
 {id:'real-shift-direct',r:'shift',label:'Water–gas shift · all amounts at equilibrium',eqMoles:[1.6,1.6,4,4],volume:8,temp:'690 °C',kind:'direct-k'},
 {id:'real-sulfur-direct',r:'sulfur',label:'Sulfur trioxide · solve for oxygen directly',eq:[4.2,null,11],k:798,target:1,kind:'direct'},
 {id:'real-shift-back',r:'shiftRev',label:'Reverse water–gas shift · products initially present',initial:[0,0,1.95,1.25],measured:[0,.85],kind:'measured-k'},
 {id:'real-sulfur-meas',r:'sulfur',label:'Sulfur trioxide · find K from a measured product',moles:[1,1,0],volume:2,measured:[2,.15],kind:'measured-k'},
 {id:'real-nocl-back',r:'noclBreak',label:'Nitrosyl chloride decomposition · measure chlorine',moles:[.5,0,0],volume:1,measured:[2,.1,'mol'],kind:'measured-k'},
 {id:'real-if-low',r:'iFluor',label:'Worksheet iodine–fluorine model · first temperature',moles:[2,3,0,0],volume:10,measured:[3,.02],kind:'measured-k',modelNote:true},
 {id:'real-if-high',r:'iFluor',label:'Worksheet iodine–fluorine model · higher temperature',moles:[0,0,6,8],volume:5,measured:[3,6,'mol'],kind:'measured-k',modelNote:true},
 {id:'real-if-temp',r:'iFluor',label:'Worksheet iodine–fluorine model · infer the heat change',kind:'heat',modelNote:true},
 {id:'real-hab-pair-a',r:'haber',label:'Ammonia, vessel A · find K from decomposition',moles:[0,0,2],volume:4,measured:[2,.10],kind:'measured-k'},
 {id:'real-hab-pair-b',r:'haber',label:'Ammonia, vessel B · apply the same K',eq:[.45,null,.010],pair:true,target:1,kind:'direct'},
 {id:'real-reform',r:'reform',label:'Steam reforming · find steam concentration directly',eq:[.4,null,.3,.8],k:5.67,target:1,temp:'1500 °C',kind:'direct'},
 {id:'real-shift-solve',r:'shift',label:'Water–gas shift · starting with equal amounts',moles:[1,1,0,0],volume:1,k:5.10,target:2,kind:'solve'},
 {id:'real-hf-equal',r:'hf',label:'Hydrogen fluoride · equal starting moles',moles:[3,3,0],volume:1.5,k:115,target:2,kind:'solve'},
 {id:'real-hi-all',r:'hiMake',label:'Hydrogen iodide · all three species present',moles:[.2,.2,.2],volume:1,k:49.5,target:2,kind:'solve'},
 {id:'real-hf-unequal',r:'hf',label:'Hydrogen fluoride · unequal starting moles',moles:[3,6,0],volume:3,k:115,target:2,kind:'solve'},
 {id:'real-hi-1000',r:'hiMake',label:'Hydrogen iodide at 1000 K · find K from iodine',moles:[0,0,.00930],volume:2,measured:[1,.000629],temp:'1000 K',kind:'measured-k'},
 {id:'real-ethanol',r:'ethanol',label:'Wine oxidation · interpret a very large K',k:1.2e82,temp:'25 °C',kind:'large-k'},
 {id:'real-sulfur-equal',r:'sulfur',label:'Sulfur trioxide · equal concentrations cancel',eq:[1,null,1],equalKnown:true,k:270,target:1,kind:'direct'},
 {id:'real-hi-500',r:'hiMake',label:'Hydrogen iodide at 500 K · determine shift and equilibrium',moles:[1,1,2.5],volume:5,k:129,target:2,temp:'500 K',kind:'solve'},
 {id:'real-n2o4-25',r:'n2o4',label:'Dinitrogen tetroxide at 25 °C · exact result',initial:[.0367,0],k:.00464,target:1,temp:'25 °C',kind:'solve'},
 {id:'real-no2-5per',r:'n2o4Make',label:'Nitrogen dioxide · check the 5% rule',initial:[3,0],k:9.3e-7,target:1,kind:'solve',approx:true},

];
const nice=(x)=>Number(x.toPrecision(5));
const group=(r,positive)=>r.map((a,i)=>({a,i})).filter(({a})=>a.phase!=='s'&&a.phase!=='l'&&(a.v>0)===positive);
const dot=mo('·'), plus=mo('+'), minus=mo('−');
const bracket=n=>mo('[')+mt(n)+mo(']');
const coeff=(value)=>Math.abs(value)===1?'':num(Math.abs(value));
const signed=(v)=> (v<0?minus:plus)+coeff(v)+X;
const expr=(a,v)=>a===0?(v<0?minus:'')+coeff(v)+X:num(a)+signed(v);
const compound=(base,e)=>e===1?base:sup(base,mn(e));
function displayFraction(r,base,asProduct=false){
 const side=p=>group(r,p).map(({a,i})=>compound(base(i),Math.abs(a.v))).join(asProduct?dot:'');
 const top=side(true)||mn(1),bottom=side(false);
 return bottom?frac(top,bottom):top;
}
function plainFormula(r,pressure=false,filter=true,squared=true){
 const side=p=>(filter?group(r,p).map(x=>x.a):r.filter(a=>(a.v>0)===p)).map(a=>(pressure?'P('+a.name+')':'['+a.name+']')+(squared&&Math.abs(a.v)>1?'^'+Math.abs(a.v):'')).join(' ');
 const top=side(true)||'1',bottom=side(false);
 return (pressure?'Kp':'Kc')+' = '+top+(bottom?' / ('+bottom+')':'');
}
function equation(r){
 const side=p=>r.filter(a=>(a.v>0)===p).map(a=>(Math.abs(a.v)===1?'':Math.abs(a.v)+' ')+a.name+'('+a.phase+')').join(' + ');
 return side(false)+(r===reactions.acetate?' + H₂O(l)':'')+' ⇌ '+side(true);
}
function logSide(r,con,p){
 return group(r,p).reduce((v,{a,i})=>v+Math.abs(a.v)*Math.log(con[i]),0);
}
function quotient(r,con){return Math.exp(logSide(r,con,true)-logSide(r,con,false));}
const endAt=(r,initial,x)=>r.map((a,i)=>initial[i]+a.v*x);
function bounds(r,initial){
 return [Math.max(...r.map((a,i)=>a.v>0?-initial[i]/a.v:-Infinity)),Math.min(...r.map((a,i)=>a.v<0?-initial[i]/a.v:Infinity))];
}
function solve(r,initial,k){
 let [lo,hi]=bounds(r,initial);
 for(let j=0;j<100;j++){
  const x=lo+(hi-lo)/2, cs=endAt(r,initial,x);
  if(logSide(r,cs,true)-logSide(r,cs,false)<Math.log(k))lo=x;else hi=x;
 }
 return lo+(hi-lo)/2;
}
function polyMultiply(a,b){
 const p=Array(a.length+b.length-1).fill(0);
 a.forEach((v,i)=>b.forEach((w,j)=>p[i+j]+=v*w));
 return p;
}
function polySide(r,initial,p){
 let v=[1];
 for(const {i,a} of group(r,p))for(let k=0;k<Math.abs(a.v);k++)v=polyMultiply(v,[initial[i],a.v]);
 return v;
}
function polynomial(r,initial,k){
 const p=polySide(r,initial,true),q=polySide(r,initial,false);
 return Array.from({length:Math.max(p.length,q.length)},(_,i)=>(p[i]||0)-k*(q[i]||0));
}
function mathRow(list){
 let out='';
 for(let i=list.length-1;i>=0;i--){
  const c=list[i];if(c===0)continue;
  const term=i===0?num(Math.abs(c)):(Math.abs(c)===1?'':num(Math.abs(c)))+(i===1?X:sup(X,mn(i)));
  out+=(c<0?minus:out?plus:'')+term;
 }
 return out||mn(0);
}
function answerRow(a,v,pressure){return {text:'Report the equilibrium '+(pressure?'partial pressure':'concentration')+' of '+a.name+'.',lines:[pressure?sub(mi('P'),mt(a.name)):bracket(a.name),'~'+num(v)+mt(pressure?' atm':' mol/L')]};}
function dataTable(r,ini,end,scale=1,pressure=false){
 const box=document.createElement('div');box.className='ice-work-viewport';
 const table=document.createElement('table');table.className='chem-table'+(r.length===4?' ice-four-species':'');
 const cap=table.createCaption(); cap.textContent=pressure?'ICE table · partial pressures in atm':'ICE table · concentrations in '+(scale===1?'mol/L':'mmol/L');
 const head=table.createTHead().insertRow();
 for(const name of ['Row',...r.map(a=>a.name+'('+a.phase+')')]){const th=document.createElement('th');th.scope='col';th.textContent=name;head.append(th);}
 const body=table.createTBody(),vals=[
  ['Initial',ini.map(n=>num(n*scale))],
  ['Change',r.map(a=>signed(a.v))],
  ['E · expression',r.map((a,i)=>expr(ini[i]*scale,a.v))],
  ...(end?[['E · value',end.map(n=>num(n*scale))]]:[])
 ];
 for(const [name,cells] of vals){
  const row=body.insertRow(),th=document.createElement('th');th.scope='row';th.textContent=name;row.append(th);
  for(const m of cells){const td=row.insertCell();td.className='chem-cell-math';td.innerHTML='<math>'+m+'</math>';}
 }
 box.append(table);return box;
}
function prep(spec,isExample){
 const k=spec.pair?quotient(reactions.haber,[.2,.6,.10]):spec.k;
 const title=spec.modelNote?'Use the balanced equation and species labels as given in this worksheet model.':isExample&&spec.temp?'At '+spec.temp+'.':'Use the stated values for this classroom model.';
 const pressure=!!spec.pressure, K=pressure?sub(mi('K'),mi('p')):sub(mi('K'),mi('c'));
 const kText=pressure?'Kp':'Kc', Q=pressure?sub(mi('Q'),mi('p')):sub(mi('Q'),mi('c'));
 const bracket=n=>pressure?sub(mi('P'),mt(n)):mo('[')+mt(n)+mo(']');
 const quantity=pressure?'partial pressure':'concentration', unit=mt(pressure?' atm':' mol/L');
 const scale=isExample?1:pick([.60,.70,.80,.90,1.10,1.20,1.30,1.40,1.50]);
 const r=reactions[spec.r], target=spec.target;
 const fmtList=(vals)=>vals.map((n,i)=>'['+r[i].name+'] = '+fmt(n)).join('; ');
 const initial=spec.moles?spec.moles.map(n=>nice(n*scale/spec.volume)):spec.initial?.map(n=>nice(n*scale));
 const eqdata=(spec.eqMoles?.map(n=>n/spec.volume)??spec.eq)?.map(n=>n===null?null:nice(n*scale));
 const mindex=spec.measured?.[0], measSource=spec.measured?nice(spec.measured[1]*scale):null;
 const meas=spec.measured?(spec.measured[2]==='mol'?measSource/spec.volume:measSource):null;
 const labScale=spec.mm?1000:1;
 const concentrationUnit=pressure?'atm':spec.mm?'mmol/L':'mol/L';
 const givens=['Balanced reaction: '+equation(r),title];
 const work=[];
 const equilibriumSymbol=(idx)=>sub(bracket(r[idx].name),mt('eq'));
 let answer, prompt, end, choices, direct=false, actualX=0, unitName=pressure?'atm':'mol/L';
 if(spec.kind==='expression'){
  direct=true;unitName='';
  const form=(rr,filter=true,squared=true)=>plainFormula(rr,false,filter,squared);
  answer=form(r);prompt='Choose the equilibrium constant expression for the reaction as written.';
  const options=[form(reverse(r)),form(r,false),form(r,true,false),'Kc = 1','Kc = '+group(r,true).map(({a})=>'['+a.name+']').join(' ')];
  choices=[answer,...new Set(options.filter(x=>x!==answer))].slice(0,4);
  work.push({text:'Use products over reactants. Coefficients give the exponents. Omit pure solids, pure liquids and any heat term.',lines:[K,displayFraction(r,i=>bracket(r[i].name))]});
 }else if(spec.kind==='large-k'){
  direct=true;unitName='';givens.push(kText+' = '+fmt(k)+'.');
  prompt='What does this very large equilibrium constant suggest about ethanol if oxygen is available?';
  answer='Products are strongly favoured; little ethanol remains if oxygen is available.';
  choices=[answer,'Reactants are strongly favoured.','The reaction stops because K is large.','Both sides must have equal concentrations.'];
  work.push({text:'A very large K favours products at equilibrium. It does not indicate the rate or guarantee conversion if oxygen is limiting. Omit pure liquid water from the equilibrium expression.',lines:[K,displayFraction(r,i=>bracket(r[i].name))]});
 }else if(spec.kind==='heat'){
  direct=true;unitName='';
  const low=prep(cases.find(c=>c.id==='real-if-low'),true).answer;
  const high=prep(cases.find(c=>c.id==='real-if-high'),true).answer;
  givens.push('Kc at the lower temperature: '+fmt(low)+'.','Kc at the higher temperature: '+fmt(high)+'.');
  prompt='Is the forward reaction endothermic or exothermic?';
  answer=high>low?'Endothermic':'Exothermic';choices=['Endothermic','Exothermic','The change in K cannot distinguish them.'];
  work.push({text:high>low?'K increases as temperature rises, so heating favours products. The forward reaction absorbs heat.':'K decreases as temperature rises, so heating favours reactants. The forward reaction releases heat.'});
 }else if(spec.kind==='direct-k'){
  direct=true;unitName='';
  prompt='Calculate the equilibrium constant from the values measured at equilibrium.';
  if(spec.eqMoles||spec.kMass){
   givens.push('Vessel volume: '+fmt(spec.volume)+' L.');
   const amounts=spec.kMass??spec.eqMoles;
   givens.push('Equilibrium amounts: '+amounts.map((n,i)=>r[i].name+' '+fmt(nice(n*scale))+' '+(spec.molarMass?.[i]?'g':'mol')).join('; ')+'.');
   if(spec.molarMass)givens.push('Use the worksheet molar masses: '+r.flatMap((a,i)=>spec.molarMass[i]?[a.name+' '+spec.molarMass[i]+' g/mol']:[]).join('; ')+'.');
   r.forEach((a,i)=>{
    if(a.phase==='s'||a.phase==='l')return;
    const m=spec.molarMass?.[i], amount=num(nice(amounts[i]*scale));
    work.push({text:'Convert the given '+a.name+' to an equilibrium concentration.',lines:[bracket(a.name),m?frac(frac(amount+mt(' g'),num(m)+mt(' g/mol')),num(spec.volume)+mt(' L')):frac(amount+mt(' mol'),num(spec.volume)+mt(' L')),'~'+num(eqdata[i])+unit]});
   });
  }else givens.push('Already at equilibrium (mol/L): '+eqdata.flatMap((n,i)=>n===null?[]:[r[i].name+': '+fmt(n)]).join('; ')+'.');
  answer=quotient(r,eqdata);
  work.push({text:'No ICE table is needed. Use values measured at equilibrium, excluding pure solids and liquids.',lines:[K,displayFraction(r,i=>bracket(r[i].name)),displayFraction(r,i=>par(num(eqdata[i])),true),'~'+num(answer)]});
 }else if(spec.kind==='direct'){
  direct=true;
  givens.push(kText+' = '+fmt(k)+'.');
  const known=eqdata.flatMap((n,i)=>n===null?[]:['['+r[i].name+'] = '+fmt(n)+' mol/L']);
  if(spec.pair)givens.push('Use the equilibrium constant from vessel A at the same temperature.');
  if(spec.equalKnown)givens.push('At equilibrium, [SO₂] and [SO₃] are equal.');
  else if(known.length)givens.push('Already at equilibrium: '+known.join('; ')+'.');
  prompt='Find the equilibrium concentration of '+r[target].name+'.';
  const asOne=eqdata.map(n=>n??1),conPower=Math.abs(r[target].v),prod=r[target].v>0;
  const product=(p,number=false)=>group(r,p).filter(({i})=>i!==target).map(({a,i})=>compound(number?par(num(eqdata[i])):bracket(a.name),Math.abs(a.v))).join(number?dot:'')||mn(1);
  const solveTerm=(value,number)=>prod? (group(r,true).length===1? value+group(r,false).map(({a,i})=>compound(number?par(num(eqdata[i])):bracket(a.name),Math.abs(a.v))).join(dot):frac(value+dot+product(false,number),product(true,number))):frac(product(true,number),value+dot+product(false,number));
  const atOne=quotient(r,asOne);
  answer=prod?Math.pow(k/atOne,1/conPower):Math.pow(atOne/k,1/conPower);
  work.push({text:spec.r==='calcium'?'Leave pure calcium carbonate and calcium oxide out of the equilibrium expression. No ICE table is needed.':'The concentrations provided are already equilibrium values, so substitute directly. No ICE table is needed.',lines:[K,displayFraction(r,i=>bracket(r[i].name))]});
  work.push({text:spec.equalKnown?'The equal SO₂ and SO₃ concentrations cancel.':'Rearrange for the missing concentration and substitute.',lines:[compound(bracket(r[target].name),conPower),solveTerm(K,false),...(spec.equalKnown?[]:[solveTerm(num(k),true)]),'~'+num(conPower>1?answer**conPower:answer)+(conPower>1?'':unit)],});
  if(conPower>1)work.push({text:'Take the positive root; a concentration cannot be negative.',lines:[bracket(r[target].name),'~'+num(answer)+unit]});
 }else{
  if(spec.moles){
   givens.push('Vessel volume: '+fmt(spec.volume)+' L. Initial amounts: '+spec.moles.map((n,i)=>r[i].name+' '+fmt(nice(n*scale))+' mol').join('; ')+'.');
   spec.moles.forEach((n,i)=>{if(n>0)work.push({text:'Convert '+r[i].name+' from moles to moles per litre before filling in the ICE table.',lines:[sub(bracket(r[i].name),mt('initial')),frac(sub(mi('n'),mt(r[i].name)),mi('V')),frac(num(nice(n*scale))+mt(' mol'),num(spec.volume)+mt(' L')),'~'+num(initial[i])+unit]});});
  }else givens.push('Initial '+(pressure?'partial pressures':'concentrations')+' ('+concentrationUnit+'): '+(pressure?initial.map((n,i)=>'P('+r[i].name+') = '+fmt(n)).join('; '):fmtList(initial.map(n=>n*labScale)))+'.');
  if(k!==undefined&&(spec.kind==='solve'||spec.kind==='direction'||isExample&&spec.kind==='measured-x'))givens.push(kText+' = '+fmt(k)+'.');
  if(spec.measured)givens.push('Measured at equilibrium: '+(pressure?'P('+r[mindex].name+')':spec.measured[2]==='mol'?'n('+r[mindex].name+')':'['+r[mindex].name+']')+' = '+fmt(spec.measured[2]==='mol'?measSource:meas*labScale)+' '+(spec.measured[2]==='mol'?'mol':concentrationUnit)+'.');
  if(spec.measured){
   if(spec.measured[2]==='mol')work.push({text:'Convert the measured amount to a concentration.',lines:[equilibriumSymbol(mindex),frac(num(measSource)+mt(' mol'),num(spec.volume)+mt(' L')),'~'+num(meas)+unit]});
   actualX=(meas-initial[mindex])/r[mindex].v;
   end=endAt(r,initial,actualX).map(n=>Math.max(0,n));
   work.push({text:'Use the measured species to find x. Divide its signed '+quantity+' change by its signed coefficient.'+(actualX<0?' A negative x means the system shifted left as written.':''),lines:[X,frac(equilibriumSymbol(mindex)+minus+sub(bracket(r[mindex].name),mt('initial')),num(r[mindex].v)),frac(num(meas*labScale)+minus+num(initial[mindex]*labScale),num(r[mindex].v)),'~'+num(actualX*labScale)+mt(' '+concentrationUnit)]});
   if(spec.kind==='measured-k'){
    unitName='';answer=quotient(r,end);prompt='Use the measured equilibrium value for '+r[mindex].name+' to complete the ICE table and calculate '+kText+'.';
    work.push({text:'Use the same x with every signed coefficient in the balanced equation.',table:()=>dataTable(r,initial,end,labScale,pressure)});
    work.push({text:spec.mm?'The concentration conversion factor cancels here: the numerator and denominator each have total exponent two.':'Insert the equilibrium '+(pressure?'partial pressures':'concentrations')+'. Use each stoichiometric coefficient as an exponent.',lines:[K,displayFraction(r,i=>bracket(r[i].name)),displayFraction(r,i=>par(expr(initial[i]*labScale,r[i].v)),true),displayFraction(r,i=>par(num(end[i]*labScale)),true),'~'+num(answer)]});
   }else{
    answer=end[target];prompt='Use the measured equilibrium value for '+r[mindex].name+' to find the equilibrium '+quantity+' of '+r[target].name+'.';
    work.push({text:'Use x to complete the ICE table. The measured value fixes x, so K is not needed to find the requested concentration.',table:()=>dataTable(r,initial,end,1,pressure)});
    work.push(answerRow(r[target],answer,pressure));
   }
  }else{
   actualX=solve(r,initial,k);end=endAt(r,initial,actualX);
   const q0=quotient(r,initial);
   let direction=!Number.isFinite(q0)||q0>k?'Reverse, toward reactants':q0<k?'Forward, toward products':'No net change';
   if(spec.kind==='direction'){
    choices=['Forward, toward products','Reverse, toward reactants','No net change'];answer=direction;unitName='';
    prompt='Compare the initial reaction quotient with Kc. Which way does the reaction shift?';
    work.push({text:'Use the starting concentrations for Q. Compare with the supplied equilibrium constant.',lines:[Q,displayFraction(r,i=>par(num(initial[i])),true),'~'+num(q0)]});
    work.push({text:'The equilibrium constant is '+fmt(k)+'. '+direction+'.'});
   }else{
    answer=end[target];prompt=isExample?'Calculate all equilibrium '+quantity+'s using the exact value of x.':'Calculate the equilibrium '+quantity+' of '+r[target].name+'. Use the exact value of x.';
    const [lo,hi]=bounds(r,initial),poly=polynomial(r,initial,k);
    work.push({text:(q0===0?'With no products initially, Q = 0.':Number.isFinite(q0)?'The initial reaction quotient is Q = '+fmt(q0)+'.':'There is no initial reactant in the denominator of Q.')+' '+direction+'. Here x is signed: a negative x means a reverse shift.',table:()=>dataTable(r,initial,null,1,pressure)});
    work.push({text:'Substitute the ICE expressions into the equilibrium constant and clear the denominator.',lines:[K,displayFraction(r,i=>bracket(r[i].name)),displayFraction(r,i=>par(expr(initial[i],r[i].v)),true)]});
    work.push({text:'Insert the stated K, then expand and collect terms. A physical solution must keep concentrations nonnegative and the equilibrium quotient defined.',lines:[mn(0),mathRow(poly)]});
    const [cc,bb,aa]=poly;
    if(poly.length===3&&aa!==0){
     const disc=bb*bb-4*aa*cc, d=Math.sqrt(disc), z=-.5*(bb+(bb<0?-d:d));
     const roots=[z/aa,cc/z], other=roots.reduce((u,v)=>Math.abs(u-actualX)>Math.abs(v-actualX)?u:v);
     work.push({text:'Apply the quadratic formula. Test the roots in the ICE table.'+(other<lo||other>hi?' The other root, '+fmt(other)+', would make a concentration negative.':''),lines:[X,frac(mo('−')+mi('b')+mo('±')+root(sup(mi('b'),mn(2))+minus+mn(4)+mi('a')+mi('c')),mn(2)+mi('a')),frac(par(num(-bb))+mo('±')+root(num(disc)),num(2*aa)),'~'+num(actualX)+unit]});
    }else{
     work.push({text:'Solve the collected equation within the physical interval '+fmt(lo)+' to '+fmt(hi)+' '+concentrationUnit+'. Substitute the root back into the reaction quotient to verify it.',lines:[X,'~'+num(actualX)+unit]});
    }
    work.push({text:'Substitute x into each equilibrium expression.',table:()=>dataTable(r,initial,end,1,pressure)});
    if(spec.approx){
     const power=group(r,true).reduce((n,x)=>n+x.a.v,0);
     const production=group(r,true).reduce((n,x)=>n*x.a.v**x.a.v,1);
     const x0=(k*Math.exp(logSide(r,initial,false))/production)**(1/power);
     const change=Math.max(...group(r,false).map(({a,i})=>100*Math.abs(a.v*x0)/initial[i]));
     work.push({text:'Shortcut check: set each reactant equilibrium concentration approximately equal to its initial value, then estimate x. The largest estimated reactant change is '+fmt(change)+'%. '+(change<=5?'That is below 5%, so the shortcut passes the check.':'That exceeds 5%, so keep the exact result.'),lines:[X,'~'+num(x0)+unit]});
    }
    if(!isExample)work.push(answerRow(r[target],answer,pressure));
   }
  }
 }
 const formula=plainFormula(r,pressure);
 const result=typeof answer==='number'?'Result: '+(isExample&&spec.kind==='solve'?(pressure?end.map((n,i)=>'P('+r[i].name+') = '+fmt(n)).join('; '):fmtList(end))+' '+concentrationUnit:fmt(answer)+(unitName?' '+unitName:'')):'Result: '+answer;
 return {id:spec.id,prompt,givens,work,solution:[...work.map(x=>x.text),result],formula,answer,choices,unit:unitName,
  tolerance:typeof answer==='number'?Math.abs(answer)*.015:undefined,
  revealOnly:true,figure:{rx:equation(r),names:r.map(a=>a.name),ini:initial,end,direct,pressure,directLabel:['expression','large-k','heat'].includes(spec.kind)?'Use the balanced reaction':null},real:true,
  practice:isExample&&initial?()=>dataTable(r,initial,null,labScale,pressure):null};
}
const types=cases.map(c=>({id:c.id,real:true,label:c.label,
 menu:c.pressure?'Partial pressures and Kₚ':c.kind==='expression'?'Write the equilibrium expression':
 c.kind==='solve'?'ICE tables: solve for equilibrium':c.kind.startsWith('measured')?'ICE tables: use a measurement':
 c.kind.startsWith('direct')?'Substitute directly: no ICE table':'Interpret equilibrium and temperature',
 category:['direction','expression','large-k','heat'].includes(c.kind)?'theory':c.kind==='solve'?'algebra':'application',example:()=>prep(c,true),make:()=>prep(c,false)}));
globalThis.FPLEquilibriumReactions={types};
})();
