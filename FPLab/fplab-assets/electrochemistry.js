(() => {
 'use strict';
 const C=FPLChem,{mi,mo,mt,sub,sup,par,num,fmt,rnd,pick,colour,dash,svgKit}=C;
 const E=name=>sup(sub(mi('E'),mt(name)),mo('°'));
 const minus=mo('−'), volts=mt(' V');
 const metals=[['Mg','Mg²⁺',-2.372],['Zn','Zn²⁺',-.763],['Fe','Fe²⁺',-.447],['Cu','Cu²⁺',.340],['Ag','Ag⁺',.800]];
 function model(){
  const left=pick(metals),right=pick(metals.filter(m=>m!==left));
  const an=left[2]<right[2]?left:right,cat=an===left?right:left;
  return {left,right,an,cat,V:cat[2]-an[2],aLeft:an===left};
 }
 function controls(q,redraw) {
  const p=document.createElement('div'),row=document.createElement('div'),state=document.createElement('p');
  row.className='template-row';state.setAttribute('role','status');
  const mk=(t,handler)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.addEventListener('click',handler);return b;};
  const bridge=mk('',()=>{q.bridge=!q.bridge;render();}), wire=mk('',()=>{q.wire=!q.wire;render();});
  const motion=mk('',()=>{q.animate=!q.animate;render();});
  q.animate=!(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  function render(){motion.textContent=q.animate?'Pause motion':'Play motion';motion.disabled=!(q.bridge&&q.wire);bridge.textContent=q.bridge?'Remove salt bridge':'Insert salt bridge';wire.textContent=q.wire?'Open wire circuit':'Close wire circuit';
   state.textContent=q.bridge&&q.wire?'The circuit is complete. Electrons flow through the wire and ions carry charge through the bridge.':!q.wire?'The wire is open. No sustained electron current.':'Without the bridge, charge builds up in the half-cells and sustained current stops.';redraw();}
  q.bridge=false;q.wire=true;row.append(bridge,wire,motion);p.append(row,state);render();return p;
 }
 function question(id){
  const f=model(),{an,cat}=f;
  const both=[f.left[0]+' half-cell: '+fmt(f.left[2])+' V.',f.right[0]+' half-cell: '+fmt(f.right[2])+' V.'];
  let prompt,answer,choices,work=[],unit='';
  const voltsWork={text:'Use reduction potentials from the table. Subtract the anode’s reduction potential from the cathode’s.',lines:[E('cell'),E('cathode')+minus+E('anode'),num(cat[2])+minus+par(num(an[2])),num(f.V)+volts]};
  if(id==='volts'){prompt='Calculate the standard cell voltage.';answer=f.V;unit='V';work=[voltsWork];}
  if(id==='ref'){prompt='The cell runs spontaneously. Find the anode’s standard reduction potential from the measured voltage.';answer=an[2];unit='V';work=[{text:'Rearrange the cell-voltage equation for the anode reduction potential.',lines:[E('anode'),E('cathode')+minus+E('cell'),num(cat[2])+minus+num(f.V),num(an[2])+volts]}];}
  if(id==='anode'){prompt='Which metal electrode is the anode?';answer=an[0];choices=[f.left[0],f.right[0]];work=[{text:an[0]+' has the lower reduction potential. Its metal is oxidised and releases electrons at the anode.'},voltsWork];}
  if(id==='wire'){prompt='In which direction do electrons travel through the external wire?';answer=an[0]+' to '+cat[0];choices=[f.left[0]+' to '+f.right[0],f.right[0]+' to '+f.left[0],'No sustained current'];work=[{text:'Electrons travel from the '+an[0]+' anode to the '+cat[0]+' cathode. Conventional current points in the opposite direction.'}];}
  if(id==='ions'){prompt='Which way do negative ions in the salt bridge move?';answer='Toward the '+an[0]+' half-cell';choices=['Toward the '+f.left[0]+' half-cell','Toward the '+f.right[0]+' half-cell','Through the wire'];work=[{text:'Oxidation produces positive metal ions at the anode. Negative bridge ions migrate toward that side; positive bridge ions migrate toward the cathode.'}];}
  if(id==='bridge'){prompt='The wire stays connected but the salt bridge is removed. What happens?';answer='Sustained current stops';choices=['Sustained current stops','Current continues unchanged','Electrons cross the air gap','The anode and cathode swap'];work=[{text:'The bridge supplies a path for ions to prevent charge buildup. Without it there is no closed path for sustained current. The bridge does not conduct electrons.'}];}
  if(id==='scale'){const n=rnd(2,5);prompt='The balanced reaction is multiplied by '+n+'. What is the standard cell voltage now?';answer=f.V;unit='V';work=[{text:'Voltage is energy per unit charge. Multiplying the reaction changes the total energy and charge by the same factor, not the voltage.'},voltsWork];}
  const q={id,prompt,answer,unit,choices,work,figure:f,givens:['Standard conditions. Half-cell values are standard reduction potentials.',...(id==='ref'?['Cathode: '+cat[0]+' at '+fmt(cat[2])+' V.','Standard cell voltage: '+fmt(f.V)+' V.']:both)],solution:[...work.map(s=>s.text),'Result: '+(choices?answer:fmt(answer)+' V')],formula:'Standard cell voltage = cathode reduction potential − anode reduction potential.'};
  q.practice=redraw=>controls(q,redraw);return q;
 }
 const types=[
  ['volts','Calculate standard cell voltage','application'],['anode','Identify the anode','application'],['wire','Trace electrons in the wire','application'],
  ['ref','Find an unknown reduction potential','algebra'],['scale','Scaling reaction and voltage','algebra'],['ions','Trace ions in the salt bridge','theory'],['bridge','Remove the salt bridge','theory']
 ].map(([id,label,category])=>({id,label,category,make:()=>question(id)}));
 function draw(svg,q,reveal){
  const {add,line,label,path}=svgKit(svg),f=q.figure;
  const bridge=q.bridge??true,wire=q.wire??true,live=wire&&bridge;
  const explored=q.bridge!==undefined, answer=reveal||explored;
  svg.setAttribute('aria-label',f.left[0]+' and '+f.right[0]+' half-cells with '+(bridge?'a connected':'no')+' salt bridge and '+(wire?'a closed':'an open')+' external wire.');
  const arrow=(x1,y1,x2,y2,c)=>{
   line(x1,y1,x2,y2,c,2.2);const a=Math.atan2(y2-y1,x2-x1);
   path('M'+(x2-7*Math.cos(a-.55))+','+(y2-7*Math.sin(a-.55))+' L'+x2+','+y2+' L'+(x2-7*Math.cos(a+.55))+','+(y2-7*Math.sin(a+.55)),c,2);
  };
  function cup(x,metal){
   add('rect',{x:x+3,y:161,width:122,height:73,rx:8,fill:'#1a5269'});
   path(`M${x},140 V223 Q${x},239 ${x+14},239 H${x+114} Q${x+128},239 ${x+128},223 V140`,'#a9c3df',2);
   add('rect',{x:x+51,y:87,width:24,height:108,rx:2,fill:'#d3a679',stroke:'#ffdbad'});
   label(x+63,221,metal[1]+'(aq)','middle',{'font-size':16});
   label(x+64,262,metal[0]+' electrode','middle');
  }
  cup(42,f.left);cup(290,f.right);
  path(wire?'M105,87 V55 H353 V87':'M105,87 V55 H214 M246,55 H353 V87','#a9c3df',2);
  if(!wire)line(214,55,242,38,'#a9c3df',2);
  if(bridge){path('M145,170 V141 Q145,122 164,122 H294 Q313,122 313,141 V170','#7097b4',12);path('M145,170 V141 Q145,122 164,122 H294 Q313,122 313,141 V170','#d5f0ff',3);}
  label(229,103,bridge?'Salt bridge':'No salt bridge','middle',{'font-size':16});
  if(live&&answer){
   arrow(f.aLeft?170:290,55,f.aLeft?289:171,55,colour[0]);label(230,44,'e⁻ through wire','middle',{'font-size':16});
   arrow(f.aLeft?213:245,122,f.aLeft?165:293,122,colour[1]);arrow(f.aLeft?245:213,122,f.aLeft?293:165,122,colour[1]);
   label(177,149,f.aLeft?'− ions':'+ ions','middle',{'font-size':14});label(282,149,f.aLeft?'+ ions':'− ions','middle',{'font-size':14});
  }
  if(live&&explored&&q.animate){
   const flow=(kind,symbol,route,fill,seconds,count)=>{
    for(let i=0;i<count;i++){
     const particle=add('g',{'data-charge-flow':kind,'aria-hidden':'true'});
     const dot=add('circle',{cx:0,cy:0,r:6,fill,stroke:'#0c1829','stroke-width':1.2});particle.append(dot);
     const charge=add('text',{x:0,y:3.4,fill:'#0c1829','font-family':'system-ui','font-size':10,'font-weight':800,'text-anchor':'middle'},symbol);
     particle.append(charge);
     const travel=add('animateMotion',{path:route,dur:seconds+'s',begin:(-i*seconds/count)+'s',repeatCount:'indefinite',calcMode:'paced'});
     particle.append(travel);
    }
   };
   // Electron motion is confined to the metal wire; the bridge carries ions in opposite directions.
   const wireLR='M105,87 V55 H353 V87',wireRL='M353,87 V55 H105 V87';
   const bridgeLR='M145,170 V141 Q145,120 164,120 H294 Q313,120 313,141 V170';
   const bridgeRL='M313,170 V141 Q313,124 294,124 H164 Q145,124 145,141 V170';
   flow('electron','−',f.aLeft?wireLR:wireRL,colour[0],2.8,4);
   flow('cation','+',f.aLeft?bridgeLR:bridgeRL,colour[1],4.3,2);
   flow('anion','−',f.aLeft?bridgeRL:bridgeLR,'#a6c9ff',4.9,2);
  }
  if(answer){label(72,137,f.aLeft?'Anode (−)':'Cathode (+)','middle',{'font-size':13});label(387,137,f.aLeft?'Cathode (+)':'Anode (−)','middle',{'font-size':13});}
  return {labels:answer&&live?['Electron flow','Ion migration']:[],note:answer?(live?'Wire: electrons. Bridge: ions. Both paths are needed for sustained current. Motion is schematic, not to scale.':'Open path: no sustained current.'):'Use the reduction potentials and the cell diagram. Open the worked solution to reveal the directions.'};
 }
 C.mount({places:()=>2,types,draw,reference:[
  {title:'Standard cell voltage',lines:[E('cell'),E('cathode')+minus+E('anode')],note:'Use reduction potentials for both values. A positive result favours the reaction as written.'},
  {title:'At the anode',lines:[mi('M')+mt('(s)')+mo('→')+sup(mi('M'),mt('n+'))+mt('(aq)')+mo('+')+mi('n')+sup(mi('e'),mo('−'))],note:'Oxidation releases electrons into the wire.'},
  {title:'At the cathode',lines:[sup(mi('M'),mt('n+'))+mt('(aq)')+mo('+')+mi('n')+sup(mi('e'),mo('−'))+mo('→')+mi('M')+mt('(s)')],note:'Reduction consumes electrons. Bridge ions maintain charge balance.'}
 ]});
})();
