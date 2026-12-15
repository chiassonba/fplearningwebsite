(() => {
 'use strict';
 const C=FPLChem,{mi,mo,mt,sub,num,rnd,colour,dash,svgKit}=C;
 const Ea=sub(mi('E'),mi('a')), Er=sub(mi('E'),mt('reactants')), Ep=sub(mi('E'),mt('products')), Et=sub(mi('E'),mo('‡')), Ec=sub(mi('E'),mt('cat. peak')), H=mo('Δ')+mi('H'), minus=mo('−'), unit=mt(' kJ/mol');
 function question(id){
  const react=rnd(8,18)*5, delta=rnd(3,10)*5*(rnd(0,1)?1:-1), prod=react+delta;
  const peak=Math.max(react,prod)+rnd(8,18)*5, cat=peak-rnd(3,6)*5;
  const f={react,prod,peak,cat,delta};
  let prompt,answer,choices,work,measured=true;
  const difference=(title,s1,s2,n1,n2)=>[title,s1+minus+s2,num(n1)+minus+num(n2),num(n1-n2)+unit];
  if(id==='forward'){prompt='Using the uncatalysed profile, calculate the activation energy for the forward reaction.';answer=peak-react;work=[{text:'Measure the energy difference from the reactant level to the peak.',lines:difference(Ea,Et,Er,peak,react)}];}
  if(id==='reverse'){prompt='Using the uncatalysed profile, calculate the activation energy for the reverse reaction.';answer=peak-prod;work=[{text:'For the reverse reaction, the original products are the starting level.',lines:difference(Ea,Et,Ep,peak,prod)}];}
  if(id==='enthalpy'){prompt='Calculate the signed enthalpy change for the forward reaction.';answer=delta;work=[{text:'Subtract reactant energy from product energy. The sign tells whether the reaction is exothermic or endothermic.',lines:difference(H,Ep,Er,prod,react)}];}
  if(id==='catalyst'){prompt='By how much does the catalyst lower the activation energy?';answer=peak-cat;work=[{text:'Both forward pathways start at the same reactant energy. Subtract the lower barrier from the higher one.',lines:difference(sub(mi('E'),mt('barrier reduction')),Et,Ec,peak,cat)}];}
  if(id==='relation'){prompt='Use the forward and reverse activation energies for the uncatalysed reaction to find the signed enthalpy change.';answer=delta;
   work=[{text:'Both barriers are measured to the same peak, so subtracting them cancels the peak energy.',lines:difference(H,sub(mi('E'),mt('a, forward')),sub(mi('E'),mt('a, reverse')),peak-react,peak-prod)}];}
  if(id==='thermal'){prompt='Is the forward reaction exothermic or endothermic?';answer=delta>0?'Endothermic':'Exothermic';choices=['Endothermic','Exothermic','Neither'];work=[{text:delta>0?'Products are higher in energy than reactants, so the reaction absorbs heat.':'Products are lower in energy than reactants, so the reaction releases heat.',lines:difference(H,Ep,Er,prod,react)}];}
  if(id==='equilibrium'){prompt='What does adding a catalyst change at the same temperature?';answer='Time to reach equilibrium, not K';choices=['Time to reach equilibrium, not K','K, but not time to reach equilibrium','Both the time and K','Neither the rates nor K'];work=[{text:'A catalyst lowers the barriers to both forward and reverse reactions. Equilibrium is reached sooner, but the equilibrium constant and equilibrium composition do not change.'}];}
  const givens=['A model reaction at fixed temperature. Read the energy levels from the profile.',...(id==='relation'?['Uncatalysed forward barrier: '+(peak-react)+' kJ/mol. Uncatalysed reverse barrier: '+(peak-prod)+' kJ/mol.']:[])];
  return {prompt,givens,answer,choices,unit:choices?'':'kJ/mol',work,solution:[...work.map(s=>s.text),'Result: '+answer+(choices?'':' kJ/mol')],formula:'Ea = peak energy − starting energy; ΔH = product energy − reactant energy.',figure:f,id};
 }
 const types=[
  ['forward','Find the forward activation energy','application'],['reverse','Find the reverse activation energy','application'],['catalyst','Compare catalysed and uncatalysed pathways','application'],
  ['enthalpy','Calculate the enthalpy change','algebra'],['relation','Find enthalpy from both barriers','algebra'],
  ['thermal','Identify exothermic or endothermic','theory'],['equilibrium','Explain what a catalyst changes','theory']
 ].map(([id,label,category])=>({id,label,category,make:()=>question(id)}));
 function draw(svg,q,reveal){
  const {line,label,path}=svgKit(svg), {react,prod,peak,cat}=q.figure,compare=['catalyst','equilibrium'].includes(q.id);
  svg.setAttribute('aria-label',`Reaction energy profile. Reactants ${react}, products ${prod}, uncatalysed peak ${peak}${compare?', catalysed peak '+cat:''}, all in kilojoules per mole.`);
  const low=Math.min(0,prod),hi=peak+18, y=e=>230-175*(e-low)/(hi-low);
  const xa=70, xb=105, xm=250, xc=391, xd=433;
  label(65,29,'Energy (kJ/mol)');line(60,229,440,229).setAttribute('data-graph-arrow','end');line(60,229,60,38).setAttribute('data-graph-arrow','end');label(252,272,'Reaction progress (not time)','middle');
  const level=(e,x1,x2)=>line(x1,y(e),x2,y(e),'#56718e',1,'3 5');
  level(peak,60,xm);level(react,60,xb);level(prod,60,xd);if(compare)level(cat,xm,438);
  const edge=(a,b,x1,x2)=>a===b?`L${x2},${y(b)}`:`C${(x1+x2)/2},${y(a)} ${(x1+x2)/2},${y(b)} ${x2},${y(b)}`;
  const curve=(p,c,d)=>path(`M${xa},${y(react)} L${xb},${y(react)} `+edge(react,p,xb,xm)+edge(p,prod,xm,xc)+`L${xd},${y(prod)}`,c,3,d);
  curve(peak,colour[0],'');if(compare)curve(cat,colour[1],dash[1]);
  label(55,y(peak)+4,peak,'end',{'font-size':14});label(xm,y(peak)-9,'Peak','middle',{'font-size':15});
  label(xa+4,y(react)+19,'Reactants: '+react,'start',{'font-size':15});
  label(xd-2,y(prod)+19,'Products: '+prod,'end',{'font-size':15});
  if(compare)label(xm+8,y(cat)+17,'Catalysed peak: '+cat,'start',{'font-size':14});
  if(reveal&&['forward','reverse','enthalpy','catalyst'].includes(q.id)){
   const a=q.id==='forward'?react:q.id==='reverse'?prod:q.id==='enthalpy'?react:cat;
   const b=q.id==='enthalpy'?prod:peak;
   const x=q.id==='forward'?118:q.id==='catalyst'?368:350;
   const top=Math.min(y(a),y(b)),bottom=Math.max(y(a),y(b)), c='#f5e9ff';
   line(x,top,x,bottom,c,2);path(`M${x-4},${top+5} L${x},${top} L${x+4},${top+5} M${x-4},${bottom-5} L${x},${bottom} L${x+4},${bottom-5}`,c,2);
   line(x,top,x+20,top,c,1,'2 3');line(x,bottom,x+20,bottom,c,1,'2 3');
  }
  return {labels:compare?['Uncatalysed','Catalysed']:['Uncatalysed'],note:'The vertical differences are energies. The horizontal axis shows progress along a reaction pathway, not elapsed time.'};
 }
 C.mount({exactAnswers:true,types,draw,reference:[
  {title:'Forward barrier',lines:[sub(mi('E'),mt('a, forward')),Et+minus+Er]},
  {title:'Reverse barrier',lines:[sub(mi('E'),mt('a, reverse')),Et+minus+Ep]},
  {title:'Enthalpy change',lines:[H,Ep+minus+Er],note:'Negative: exothermic. Positive: endothermic.'}
 ]});
})();
