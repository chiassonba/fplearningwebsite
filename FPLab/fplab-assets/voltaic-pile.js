(() => {
 'use strict';
 const C=FPLChem,{mi,mo,mn,mt,sub,frac,par,num,fmt,rnd,colour,svgKit}=C;
 const N=mi('n'), E=mi('ℰ'), e=sub(E,mt('cell')), stack=sub(E,mt('stack')), I=mi('I'), R=mi('R'), r=mi('r'), V=sub(mi('V'),mt('load')), plus=mo('+'), minus=mo('−');
 const voltage=mt(' V'), current=mt(' A'), ohm=mt(' Ω');
 function calc(f){const emf=(f.n-(f.flip?2:0))*f.e,internal=f.n*f.r,amps=f.wet&&f.closed?emf/(f.load+internal):0;return {emf,internal,amps,volts:amps*f.load};}
 function controls(q,redraw){
  const f=q.sandbox, row=document.createElement('div'), host=document.createElement('div'), readings=document.createElement('p');
  row.className='template-row';readings.setAttribute('role','status');
  const mk=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b;};
  function control(label,id,min,max,step,value,callback){
   const l=document.createElement('label'),i=document.createElement('input');l.htmlFor=id;l.textContent=label;i.id=id;i.type='range';i.min=min;i.max=max;i.step=step;i.value=value;i.addEventListener('input',()=>{callback(Number(i.value));update();});row.append(l,i);return i;
  }
  control('Cells in stack','pile-cells',1,8,1,f.n,v=>{f.n=v;if(v<3)f.flip=false;});
  control('Load resistance (Ω)','pile-load',10,220,1,f.load,v=>f.load=v);
  const wet=mk('',()=>{f.wet=!f.wet;update();}), closed=mk('',()=>{f.closed=!f.closed;update();}), flip=mk('',()=>{f.flip=!f.flip;update();});
  q.animate=false;
  const motion=mk('',()=>{q.animate=!q.animate;update();});
  function update(){
   if(!f.wet||!f.closed)q.animate=false;
   motion.textContent=q.animate?'Stop animation':'Play animation';motion.disabled=!(f.wet&&f.closed);
   wet.textContent=f.wet?'Dry one separator':'Wet all separators';closed.textContent=f.closed?'Disconnect load':'Connect load';flip.textContent=f.flip?'Align all cells':'Reverse one cell';flip.disabled=f.n<3;
   const {emf,amps,volts}=calc(f);
   readings.textContent=f.n+' cells · '+f.load+' Ω load · '+(!f.wet?'Dry separator: no sustained current.':!f.closed?'Open circuit: '+emf.toFixed(2)+' V, no current.':(amps*1000).toFixed(1)+' mA · '+volts.toFixed(2)+' V across the load. Open-circuit voltage: '+emf.toFixed(2)+' V.');
   redraw();
  }
  q.explore=true;row.append(wet,closed,flip,motion);const note=document.createElement('p');note.textContent='The controls change your test stack. Play or stop the animation without changing the current. The worked solution uses the original problem givens.';host.append(note,row,readings);update();return host;
 }
 function question(id){
  const f={n:rnd(3,8),e:rnd(65,105)/100,r:rnd(3,15),load:rnd(3,20)*5,flip:id==='reversed',wet:id!=='dry',closed:true};
  const {emf,internal,amps,volts}=calc(f);
  const emfLines=[stack, N+e,mn(f.n)+par(num(f.e)+voltage),num(emf)+voltage];
  const iLines=[I,frac(stack,R+N+r),frac(num(emf)+voltage,num(f.load)+ohm+plus+num(f.n)+par(num(f.r)+ohm)),'~'+num(amps)+current];
  let prompt,answer,choices,work,unit='';
  if(id==='emf'){prompt='Calculate the open-circuit voltage.';answer=emf;unit='V';work=[{text:'The cells are aligned in series, so their voltages add.',lines:emfLines}];}
  if(id==='loaded'){prompt='Calculate the current when the load is connected.';answer=amps;unit='A';work=[{text:'First add the cell voltages.',lines:emfLines},{text:'The external load and all the cells’ internal resistances are in series.',lines:iLines}];}
  if(id==='terminal'){prompt='Calculate the voltage measured across the connected load.';answer=volts;unit='V';work=[{text:'Calculate the current using the total series resistance.',lines:iLines},{text:'Multiply the current by the external load resistance only.',lines:[V,I+R,par(num(amps)+current)+par(num(f.load)+ohm),'~'+num(volts)+voltage]}];}
  if(id==='reversed'){prompt='One cell is reversed. Calculate the net open-circuit voltage across the pile.';answer=emf;unit='V';work=[{text:'The reversed cell contributes the opposite voltage. The remaining cells still add in the original direction.',lines:[stack,par(N+minus+mn(1))+e+minus+e,par(mn(f.n)+minus+mn(2))+par(num(f.e)+voltage),num(emf)+voltage]}];}
  if(id==='count'){prompt='How many aligned cells did the experimenter stack?';answer=f.n;unit='cells';work=[{text:'Divide the open-circuit voltage by the measured voltage per cell.',lines:[N,frac(stack,e),frac(num(emf)+voltage,num(f.e)+voltage),num(f.n)]}];}
  if(id==='dry'){prompt='Why does the pile stop supplying sustained current if a wet separator dries out?';answer='The ionic path through that cell is interrupted';choices=[answer,'Copper can no longer conduct electrons','The load resistance becomes zero','The cells automatically reverse'];work=[{text:'The damp separator carries ions within a cell and keeps its metal discs from touching. A dry separator interrupts the ionic path, stopping sustained current in the series stack.'}];}
  if(id==='sag'){prompt='Why is the measured voltage across the load lower than the open-circuit voltage?';answer='Some voltage drops across the pile’s internal resistance';choices=[answer,'Some cells change polarity when the wire is attached','The load uses up all the electrons','Voltmeters only read half of the true voltage'];work=[{text:'Current causes a voltage drop inside the pile. The larger the current, the larger the reduction in terminal voltage.',lines:[V,stack+minus+I+N+r,num(emf)+voltage+minus+par(num(amps)+current)+par(num(internal)+ohm),'~'+num(volts)+voltage]}];}
  const givens=['Idealised zinc–copper pile. Each wet cell has a measured open-circuit voltage of '+fmt(f.e)+' V and internal resistance of '+f.r+' Ω.',...(id==='count'?['Measured open-circuit voltage: '+fmt(emf)+' V.']:['Cells in the stack: '+f.n+'.']),...(['loaded','terminal','sag','dry'].includes(id)?['Connected load: '+f.load+' Ω.']:[])];
  const q={id,prompt,answer,choices,givens,unit,work,formula:'Aligned cells: stack emf = n × cell emf. Current = stack emf / (load resistance + total internal resistance).',solution:[...work.map(w=>w.text),'Result: '+(choices?answer:fmt(answer)+' '+unit)],figure:f};
  return q;
 }
 const types=[
  ['emf','Measure the open-circuit voltage','application'],['loaded','Calculate current through the load','application'],['terminal','Calculate voltage across the load','application'],
  ['reversed','Solve for a reversed cell','algebra'],['count','Find the number of cells','algebra'],
  ['dry','Explain a dry separator','theory'],['sag','Explain voltage drop under load','theory']
 ].map(([id,label,category])=>({id,label,category,make:()=>{
  const q=question(id);
  q.practice=redraw=>{q.sandbox={...q.figure};return controls(q,redraw);};
  return q;
 }}));
 function draw(svg,q,reveal){
  const {add,line,label,path}=svgKit(svg),f=q.explore&&!reveal?q.sandbox:q.figure,ops=calc(f);
  const hidden=q.id==='count'&&!reveal&&!q.explore, showReading=reveal||q.explore;
  const isClosed=q.explore&&!reveal?f.closed:['loaded','terminal','dry','sag'].includes(q.id);
  const n=hidden?1:f.n,wetColour='#93d9e4',copper='#eeb588',zinc='#b3c6e1',y0=66,h=Math.min(36,156/n),bottom=y0+h*n;
  const showFlow=!hidden&&isClosed&&f.wet&&showReading;
  const moving=showFlow&&q.explore&&!reveal&&q.animate;
  const duration=Math.min(7,Math.max(2.8,5.4-1.4*Math.log10(Math.max(1,ops.amps*1000)/10)));
  const ionColours=[colour[1],colour[2]];
  function charge(kind,symbol,route,fill,dur,phases,r=5){
   for(const phase of phases){
    const g=add('g',{'data-pile-charge':kind,'aria-hidden':'true'});
    g.append(add('circle',{cx:0,cy:0,r,fill,stroke:'#0c1829','stroke-width':1}));
    if(r>=4)g.append(add('text',{x:0,y:2.8,fill:'#0c1829','font-family':'system-ui','font-size':8,'font-weight':800,'text-anchor':'middle'},symbol));
    g.append(add('animateMotion',{path:route,dur:dur+'s',begin:(-phase*dur)+'s',calcMode:'paced',repeatCount:'indefinite'}));
   }
  }
  svg.setAttribute('aria-label',hidden?'A voltaic pile with the number of cells hidden.':f.n+' stacked cells with zinc and copper discs and '+(f.wet?'wet separators.':'one dry separator.'));
  label(30,28,hidden?'Cells: ?':'Cells: '+f.n);label(410,28,isClosed?'Load connected':'Open circuit','end');
  if(hidden){
   add('rect',{x:77,y:68,width:135,height:147,rx:12,fill:'#20344d',stroke:'#8ca9c5'});
   label(145,151,'?','middle',{'font-size':49});
  }else{
   for(let i=0;i<n;i++){
    const y=y0+i*h,flipped=f.flip&&i===1,dry=!f.wet&&i===Math.floor(n/2);
    [[flipped?zinc:copper,.29],[dry?'#aa824f':wetColour,.42],[flipped?copper:zinc,.29]].reduce((yy,[fill,fraction])=>{
     add('rect',{x:77,y:yy,width:135,height:h*fraction,rx:2,fill,stroke:'#0c1829','stroke-width':.8});return yy+h*fraction;
    },y);
    if(showFlow){
     const high=y+h*.29+1.6,low=y+h*.71-1.6,mid=(high+low)/2;
     if(moving){
      charge('cation','+',`M94,${low} L140,${high}`,ionColours[0],duration*.48,[i*.08,.5+i*.08],2.9);
      charge('anion','−',`M152,${high} L198,${low}`,ionColours[1],duration*.55,[i*.1,.52+i*.1],2.9);
     }else{
      path(`M110,${mid+1.5} H134 l-4,-2 M134,${mid+1.5} l-4,1`,'#735909',1.5);
      path(`M185,${mid-1.5} H161 l4,-1 M161,${mid-1.5} l4,2`,'#173966',1.5);
     }
    }
    if(flipped||dry){const c=dry?'#ffd484':'#ffbbb9';line(64,y+h/2,77,y+h/2,c,1.5);label(63,y+h/2+4,dry?'Dry':'Flipped','end',{'font-size':12,fill:c});}
   }
   line(145,y0,145,49);line(145,49,350,49);line(145,bottom,145,236);line(145,236,350,236);
   label(132,54,'+','end');label(132,240,'−','end');
   path(isClosed?'M350,49 V115 M350,183 V236':'M350,49 V107 M350,179 V236','#a9c3df',2);
   if(moving)charge('electron','−',`M145,${bottom} V236 H350 V49 H145 V${y0}`,colour[0],duration,[0,.2,.4,.6,.8]);
   add('rect',{x:310,y:115,width:80,height:67,rx:8,fill:'#1b2e44',stroke:'#83a0bc','stroke-width':2});
   label(350,141,isClosed?'Load':'Open','middle');label(350,164,isClosed?f.load+' Ω':'switch','middle',{'font-size':14});
   if(showFlow){line(220,49,272,49,colour[0],3);path('M227,44 L220,49 L227,54',colour[0],2);label(249,69,'e⁻','middle',{'font-size':14});}
   else if(!isClosed)path('M350,103 L372,112','#83a0bc',2);
  }
  const note=hidden?'Use the measured voltage from the givens.':showReading?(f.wet?(isClosed?'Load: '+fmt(ops.volts)+' V at '+fmt(ops.amps*1000)+' mA.':'Model open-circuit voltage: '+fmt(ops.emf)+' V.'):'A dry separator interrupts the ionic path. No sustained current.'):(isClosed?'Use the loaded circuit in the diagram.':'Use the open-circuit pile in the diagram.');
  const key=[['Copper',copper],['Wet separator',wetColour],['Zinc',zinc]];
  key.forEach(([name,fill],i)=>{const x=[64,175,344][i];add('rect',{x,y:253,width:15,height:13,rx:2,fill});label(x+21,265,name,'start',{'font-size':14});});
  return {labels:showFlow?['Electrons in external wire','Positive ions','Negative ions']:[],note:note+(showFlow?' Electrons travel from − to + through the load. In each wet separator, positive ions move toward the top of the stack and negative ions toward the bottom. Motion is schematic.':'')};
 }
 C.mount({places:q=>q.id==='count'?null:({emf:2,reversed:2,loaded:6,terminal:3})[q.id],types,draw,reference:[
  {title:'Aligned cells in series',lines:[stack,N+e],note:'Reverse one cell and its voltage subtracts instead of adds.'},
  {title:'Current through a load',lines:[I,frac(stack,R+N+r)],note:'R is the external load; r is the internal resistance of one cell.'},
  {title:'Voltage across the load',lines:[V,I+R],note:'A real zinc–copper pile’s voltage and resistance depend on its electrolyte, construction, and condition. The model uses fixed measured values.'}
 ]});
})();
