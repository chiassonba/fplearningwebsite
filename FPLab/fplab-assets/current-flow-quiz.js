(() => {
  'use strict';
  const rand=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
  const pick=a=>a[rand(0,a.length-1)];
  const fmt=x=>String(Number(x.toFixed(4)));
  const dirChoices=['Left','Right','No net drift'];
  const opposite=d=>d==='Left'?'Right':'Left';
  const qDirection=(carrier)=>{
    const high=pick(['Left','Right']),low=opposite(high);
    const medium=carrier==='electron'?'Metal wire':'Electrolyte';
    const answer=carrier==='positive ion'?low:high;
    const detail=carrier==='electron'?'Electrons have negative charge, so they drift toward the higher potential, opposite to conventional current.':carrier==='negative ion'?'Negative ions drift toward the higher-potential side. Their negative charge means they contribute conventional current in the opposite direction.':'Positive ions drift toward the lower potential, in the direction of conventional current.';
    return {prompt:'In which direction does the '+carrier+' drift on average?',givens:[medium+'.','Higher potential: '+high.toLowerCase()+' side.','Lower potential: '+low.toLowerCase()+' side.'],choices:dirChoices,answer,solution:[detail,'Result: '+answer+'.'],formula:'Electric field: higher to lower potential. Force on a charge: F = qE.',figure:{kind:'direction',medium,high,low,carrier,answer}};
  };
  function calculate(unknown){
    const current=rand(1,16)/4,dt=rand(2,12)*2,charge=current*dt;
    const items={I:{prompt:'Calculate the average current across the marked surface.',givens:['Charge transferred: '+fmt(charge)+' C.','Elapsed time: '+dt+' s.'],answer:current,unit:'A',solution:['I = ΔQ / Δt','I = '+fmt(charge)+' C / '+dt+' s','Result: '+fmt(current)+' A.']},Q:{prompt:'Calculate the charge transferred across the surface.',givens:['Average current: '+fmt(current)+' A.','Elapsed time: '+dt+' s.'],answer:charge,unit:'C',solution:['I = ΔQ / Δt','ΔQ = I Δt','ΔQ = '+fmt(current)+' A × '+dt+' s','Result: '+fmt(charge)+' C.']},t:{prompt:'Calculate the elapsed time for this charge transfer.',givens:['Average current: '+fmt(current)+' A.','Charge transferred: '+fmt(charge)+' C.'],answer:dt,unit:'s',solution:['I = ΔQ / Δt','Δt = ΔQ / I','Δt = '+fmt(charge)+' C / '+fmt(current)+' A','Result: '+dt+' s.']}}[unknown];
    return {...items,formula:'I = ΔQ / Δt',figure:{kind:'charge',unknown,current,dt,charge}};
  }
  const conceptual=[
    {id:'field-off',label:'Application: switch off the field',category:'application',make:()=>({prompt:'The applied field is switched off. What happens to the conduction electrons?',givens:['Metal wire; temperature remains unchanged.'],choices:['Random motion continues but net drift disappears','Every electron comes to a complete stop','All electrons move toward the same end','Metal ions flow out of the lattice'],answer:'Random motion continues but net drift disappears',solution:['Without the applied field there is no systematic drift. Microscopic motion and scattering continue.'],formula:'Conventional current depends on net charge transport.',figure:{kind:'metal'}})},
    {id:'medium',label:'Application: identify charge carriers',category:'application',make:()=>{const liquid=pick([true,false]),medium=liquid?'Electrolyte':'Metal wire',answer=liquid?'Mobile positive and negative ions':'Conduction electrons';return {prompt:'What primarily carries the current through this medium?',givens:[medium+'.'],choices:['Mobile positive and negative ions','Conduction electrons','Neutral water molecules','Fixed lattice ions'],answer,solution:[liquid?'Dissolved ions are mobile charge carriers. Positive and negative ions drift in opposite directions.':'In a metal, conduction electrons are mobile while the positively charged lattice ions remain at their sites.'],formula:'Charge transport depends on the conducting medium.',figure:{kind:liquid?'liquid':'metal'}};}},
    {id:'paths',label:'Theory: current pathways',category:'theory',make:()=>({prompt:'Why can current in an extended conductive material spread across multiple paths?',givens:['Compare a narrow metal wire with an extended conducting sample.'],choices:['The conducting region and electric field determine the distribution of current','Each electron always chooses only the shortest straight path','Current moves without an electric field','All current moves along the boundary only'],answer:'The conducting region and electric field determine the distribution of current',solution:['A wire confines conduction to its geometry. In an extended medium, a field can drive charge through many regions. Current need not follow one straight line.'],formula:'Current is distributed within a conductor.',figure:{kind:'paths'}})},
    {id:'signal',label:'Theory: field response and electron drift',category:'theory',make:()=>({prompt:'When a circuit is switched on, what explains the rapid electrical response along the wire?',givens:['Mobile electrons already exist throughout the metal.'],choices:['The electrical field disturbance travels much faster than the individual electron drift','One electron crosses the entire wire before the others begin moving','The positive metal lattice slides along the wire','Electrons stop scattering altogether'],answer:'The electrical field disturbance travels much faster than the individual electron drift',solution:['The field changes the collective motion of already-present mobile electrons. Their average drift is much slower than the propagation of an electrical disturbance.'],formula:'Collective field response is distinct from individual drift.',figure:{kind:'metal'}})},
    {id:'both-ions',label:'Theory: both ion species contribute to current',category:'theory',make:()=>({prompt:'Positive ions drift right and negative ions drift left. Which way is conventional current?',givens:['Both ion species transport charge.'],choices:['Right, because both contribute in the same conventional direction','Left, because negative ions always determine conventional current','Neither, because the two contributions cancel','The current has no direction'],answer:'Right, because both contribute in the same conventional direction',solution:['Conventional current is in the direction of positive charge motion. Negative charge moving left is equivalent to positive charge moving right. Both contributions point right.'],formula:'The direction of conventional current accounts for charge sign.',figure:{kind:'ions'}})},
    {id:'concentration',label:'Theory: dissolved ions and conductivity',category:'theory',make:()=>({prompt:'At the same temperature and comparable mobility, what generally happens to conductivity when the concentration of dissolved mobile ions increases?',givens:['The solution is an electrolyte.'],choices:['It increases','It decreases to zero','It stays exactly unchanged regardless of ion concentration','All charge carriers become neutral'],answer:'It increases',solution:['With more mobile charge carriers, a comparable applied field can transport more charge. This generally increases conductivity in comparable solutions.'],formula:'Conductivity depends on mobile charge-carrier concentration and mobility.',figure:{kind:'liquid'}})}
  ];
  const types=[
    {id:'electron-direction',label:'Application: electron drift',category:'application',make:()=>qDirection('electron')},
    {id:'cation-direction',label:'Application: positive ion drift',category:'application',make:()=>qDirection('positive ion')},
    {id:'anion-direction',label:'Application: negative ion drift',category:'application',make:()=>qDirection('negative ion')},
    ...['I','Q','t'].map(k=>({id:'find-'+k,label:'Calculation: find '+({I:'current',Q:'charge',t:'elapsed time'}[k]),category:'algebra',make:()=>calculate(k)})),
    ...conceptual
  ];
  const NS='http://www.w3.org/2000/svg';
  function draw(svg,q,reveal){
    const f=q.figure;svg.replaceChildren();
    const add=(tag,attrs,content)=>{const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));if(content!==undefined)n.textContent=content;svg.append(n);return n;};
    const label=(x,y,t,size=17,fill='#eaf5ff')=>add('text',{x,y,'font-size':size,fill,'font-family':'system-ui','text-anchor':'middle'},t);
    const line=(x1,y1,x2,y2,c='#b4c8db',width=2)=>add('line',{x1,y1,x2,y2,stroke:c,'stroke-width':width,'stroke-linecap':'round'});
    const rect=(x,y,w,h,fill='#17364b',stroke='#7094ae',rx=9)=>add('rect',{x,y,width:w,height:h,rx,fill,stroke,'stroke-width':2});
    function arrow(x,y,right){const e=x+(right?42:-42),d=right?-8:8;line(x,y,e,y,'#8be9cf',3);line(e,y,e+d,y-6,'#8be9cf',3);line(e,y,e+d,y+6,'#8be9cf',3);}
    function symbol(x,y,sign,fixed=false){if(sign==='+')rect(x-10,y-10,20,20,fixed?'#704a32':'#976432','#ffd083',3);else add('circle',{cx:x,cy:y,r:10,fill:'#2b6b9a',stroke:'#9bd5ff','stroke-width':2});label(x,y+6,sign,17);}
    if(f.kind==='charge'){
      label(230,34,'A surface in a conductor',20);
      rect(53,63,354,92,'#845f45','#d2a77f',21);
      add('line',{x1:230,y1:52,x2:230,y2:165,stroke:'#f3f7ff','stroke-width':3,'stroke-dasharray':'6 4'});
      for(let i=0;i<5;i++)arrow(82+i*64,109,true);
      label(230,185,'Charge crossing the marked surface',15);
      const v=(k,value)=>f.unknown===k&&!reveal?'?':value;
      label(230,211,'ΔQ = '+v('Q',fmt(f.charge)+' C'),17);
      label(230,233,'Δt = '+v('t',fmt(f.dt)+' s')+'     I = '+v('I',fmt(f.current)+' A'),17);
    }else if(f.kind==='direction'){
      label(230,33,f.medium,21);
      rect(53,68,354,118,f.medium==='Metal wire'?'#845f45':'#17364b',f.medium==='Metal wire'?'#d2a77f':'#7094ae');
      rect(35,96,40,59,'#20364b','#a1bed0');rect(385,96,40,59,'#20364b','#a1bed0');
      label(55,133,f.high==='Left'?'+':'−',26,'#ffd083');label(405,133,f.high==='Right'?'+':'−',26,'#ffd083');
      for(let i=0;i<7;i++)symbol(103+i*42,125,f.carrier==='positive ion'?'+':'−');
      label(230,208,f.carrier[0].toUpperCase()+f.carrier.slice(1),18);
      if(reveal){arrow(230,231,f.answer==='Right');label(230,258,'Net drift '+f.answer.toLowerCase(),16);}
      else label(230,241,'Which way is the net drift?',17);
    }else if(f.kind==='paths'){
      label(230,32,'Extended conducting region',20);
      rect(55,54,350,174,'#17364b','#7094ae');
      symbol(70,140,'+');symbol(390,140,'−');
      if(reveal)for(const offset of [-65,-32,0,32,65])add('path',{d:'M82,140 Q230,'+(140+offset*2)+' 378,140',fill:'none',stroke:'#8be9cf','stroke-width':2});
      label(230,252,reveal?'Several qualitative current paths':'Predict the distribution of current',16);
    }else{
      const metal=f.kind==='metal';label(230,32,metal?'Metal lattice':'Conducting liquid',20);
      rect(38,54,384,174,metal?'#273a4e':'#17364b');
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){const x=70+i*64,y=84+j*54;if(metal){symbol(x,y,'+',true);symbol(x+21,y+20,'−');}else symbol(x+(j%2)*10,y,(i+j)%2?'+':'−');}
      if(f.kind==='ions'){arrow(155,247,true);arrow(300,247,false);label(105,252,'+',18);label(350,252,'−',18);}
      else label(230,251,metal?'Fixed lattice sites and mobile charge':'Mobile charge in the liquid',16);
    }
    svg.setAttribute('aria-label','Assigned diagram: '+q.givens.join(' '));
  }
  globalThis.FPLabQuiz.mount({types,draw,exactAnswers:true});
})();
