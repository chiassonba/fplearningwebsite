(() => {
  'use strict';
  const rad=Math.PI/180, round=x=>x.toFixed(1), $=id=>document.getElementById(id);
  const amber='#ffe1a3', mint='#a5f4de', grey='#99abc5', pale='#dceaff';
  const point=(o,l,t)=>[o[0]+l*Math.cos(t),o[1]+l*Math.sin(t)];
  const pos=p=>p.map(round).join(' ');
  const line=(a,b,colour,w=2,dash='')=>'<path d="M '+pos(a)+' L '+pos(b)+'" fill="none" stroke="'+colour+'" stroke-width="'+w+'" stroke-linecap="round"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const label=(p,t,colour=pale)=>'<text x="'+round(p[0])+'" y="'+round(p[1])+'" text-anchor="middle" style="fill:'+colour+'">'+t+'</text>';
  function arc(o,l,a,b,c) {
    return Math.abs(a-b)<.001?'':'<path d="M '+pos(point(o,l,a))+' A '+l+' '+l+' 0 0 '+Number(b>a)+' '+pos(point(o,l,b))+'" fill="none" stroke="'+c+'" stroke-width="1.5"/>';
  }
  function arrow(a,b,c,f=.64){
    const p=a.map((v,k)=>v+(b[k]-v)*f),t=Math.atan2(b[1]-a[1],b[0]-a[0]);
    return line(point(p,9,t+2.5),p,c)+line(point(p,9,t-2.5),p,c);
  }
  function mirror(svg,i,show,surfaceGuide=false) {
    const o=[250,197],a=-Math.PI/2-i*rad,b=-Math.PI/2+i*rad;
    const incident=point(o,144,a),reflected=point(o,144,b);
    svg.setAttribute('viewBox','0 0 500 250');
    svg.innerHTML='<rect width="500" height="250" rx="10" fill="#0b1627"/><path d="M48 197H452V215H48Z" fill="#23465d" stroke="#8fbad2"/>'+
      line([250,32],o,grey,1.5,'5 5')+label([250,23],'Normal')+label([250,238],'Plane mirror')+
      line(incident,o,amber,4)+line(o,reflected,mint,i===0?1.7:4)+
      arrow(incident,o,amber)+arrow(o,reflected,mint,i===0?.8:.64)+
      arc(o,49,a,-Math.PI/2,amber)+arc(o,49,-Math.PI/2,b,mint)+
      label([116,49],'Incident',amber)+label([385,49],'Reflected',mint)+
      (show?label([174,132],round(i)+'°',amber)+label([326,132],round(i)+'°',mint):'')+
      (surfaceGuide?arc(o,89,-Math.PI,a,amber)+arc(o,89,b,0,mint)+label([129,181],round(90-i)+'°',amber)+label([371,181],round(90-i)+'°',mint):'');
  }
  function transmitted(svg,q,show){
    const {i,r,e}=q, x=500, y=265, a=[q.slab?180:250,166], b=[317,166-(317-a[0])*Math.tan(r)];
    // Equal horizontal and vertical scale, with a shorter ray where the slope is steep.
    const start=point(a,-Math.min(117,82/Math.max(Math.sin(i),.05)),-i);
    const end=q.slab?point(b,Math.min(100,Math.max(20,b[1]-32)/Math.max(Math.sin(e),.05)),-e)
      :point(a,Math.min(125,110/Math.max(Math.sin(r),.05)),-r);
    svg.setAttribute('viewBox','0 0 '+x+' '+y);
    svg.innerHTML='<rect width="500" height="265" rx="10" fill="#0b1627"/>'+
      '<rect x="'+a[0]+'" y="40" width="'+(q.slab?317-a[0]:500-a[0])+'" height="198" fill="#23465d"/>'+
      line([a[0],40],[a[0],238],grey)+line([a[0]-84,a[1]],[a[0]+84,a[1]],grey,1.4,'5 5')+
      label([97,25],q.first)+label([q.slab?248:380,25],q.second)+(q.slab?label([415,25],q.first):'')+
      line(start,a,amber,4)+arrow(start,a,amber)+line(a,q.slab?b:end,mint,4)+arrow(a,q.slab?b:end,mint)+
      (q.slab?line([317,40],[317,238],grey)+line([b[0]-66,b[1]],[b[0]+66,b[1]],grey,1.4,'5 5')+line(b,end,amber,4)+arrow(b,end,amber):'')+
      (show?label([a[0]-53,153],round(i/rad)+'°',amber)+label([a[0]+63,192],round(r/rad)+'°',mint):
      label([250,254],'Dashed horizontal lines are normals'));
  }
  const tabs=["reflection","refraction"].map(name=>$(name+"-tab"));
  function activateTab(name,focus=false){
    tabs.forEach(tab=>{
      const active=tab.id===name+'-tab';
      tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
      $(tab.getAttribute('aria-controls')).hidden=!active;
      if(active&&focus)tab.focus();
    });
  }
  for(let k=0;k<tabs.length;k++){
    const tab=tabs[k],name=tab.getAttribute('aria-controls');
    const select=()=>{activateTab(name,true);history.replaceState(null,'','#'+name);};
    tab.addEventListener('click',select);
    tab.addEventListener('keydown',event=>{
      const index=event.key==='Home'?0:event.key==='End'?tabs.length-1:
        ['ArrowLeft','ArrowRight'].includes(event.key)?(k+1)%tabs.length:null;
      if(index!==null){event.preventDefault();tabs[index].click();}
    });
  }
  function followHash(){activateTab(location.hash==='#refraction'?'refraction':'reflection');}
  window.addEventListener('hashchange',followHash);
  followHash();
  function updateMirror(){
    const i=Number($('mirror-angle').value),surface=$('mirror-surface').checked;
    $('mirror-angle-value').value=round(i)+'°';
    $('mirror-in').textContent=round(i)+'°';
    $('mirror-out').textContent=round(i)+'°';
    $('mirror-between').textContent=round(2*i)+'°';
    $('mirror-summary').textContent=i===0?'The outgoing beam retraces the incoming line.':surface?'The angles from the surface also match. Each is 90° minus the angle from the normal.':'Same angle, opposite sides of the normal.';
    $('mirror-diagram').setAttribute('aria-label','At a plane mirror, the incident and reflected angles are both '+round(i)+' degrees from the normal.');
    mirror($('mirror-diagram'),i,true,surface);
  }
  $('mirror-angle').addEventListener('input',updateMirror);
  $('mirror-surface').addEventListener('change',updateMirror);
  updateMirror();

  const {solve,materials}=globalThis.FPLRefractionModel;
  const ri=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
  const pick=values=>values[ri(0,values.length-1)];
  const shuffle=values=>{const a=[...values];for(let k=a.length-1;k>0;k--){const j=ri(0,k);[a[k],a[j]]=[a[j],a[k]];}return a;};
  const mirrorFormula='θ incident = θ reflected (both from the normal)';
  const snell='n₁ sin θ₁ = n₂ sin θ₂';
  const lineCase=(i,answer,prompt,givens,solution,choices)=>({answer,prompt,givens,solution,choices,unit:choices?'':'°',formula:mirrorFormula,figure:{kind:'mirror',i}});
  const cellData=(slab=false)=>{
    const [first,n1]=materials.air,[second,n2]=materials[pick(['water','acrylic','glass','dense'])];
    const i=ri(19,53),t=pick([3,4,5,6,7,8]),s=solve(i,t,n1,n2);
    return {...s,first,second,n1,n2,t,slab,kind:'cell'};
  };
  const cellCase=(data,answer,prompt,givens,solution,choices,unit='°')=>({answer,prompt,givens,solution,choices,unit:choices?'':unit,formula:snell,figure:data});
  const inputInfo=q=>[q.first+': n = '+q.n1.toFixed(2),q.second+': n = '+q.n2.toFixed(2),'Incident angle: '+round(q.i/rad)+'° from the normal.'];
  const types=[];
  const type=(topic,id,category,make)=>types.push({id:topic+'-'+id,label:id,topic,category,make});
  type('reflection','reflected-angle','application',()=>{
    const i=ri(12,75);
    return lineCase(i,i,'What is the angle of reflection from the normal?',['A ray strikes a plane mirror at '+round(i)+'° to the normal.'],['The law of reflection gives the same angle on the other side of the normal.']);
  });
  type('reflection','surface-angle','application',()=>{
    const surface=ri(15,78),i=90-surface;
    return lineCase(i,i,'Find the reflected angle measured from the normal.',['Incoming beam: '+round(surface)+'° to the mirror surface.'],['The normal is 90° from the surface.','Incident angle = 90° − '+round(surface)+'° = '+round(i)+'°.','The reflected angle equals the incident angle.']);
  });
  type('reflection','between-rays','algebra',()=>{
    const i=ri(16,70);
    return lineCase(i,2*i,'What is the angle between the incoming and reflected rays at the mirror?',['Incident angle: '+round(i)+'° from the normal.'],['The normal lies between the rays. Add the two equal angles: '+round(i)+'° + '+round(i)+'°.']);
  });
  type('reflection','half-angle','algebra',()=>{
    const i=ri(14,72);
    return lineCase(i,i,'Find the angle between the incoming ray and the normal.',['The incoming and reflected rays are '+round(2*i)+'° apart.'],['The normal bisects the angle between the rays, so divide '+round(2*i)+'° by 2.']);
  });
  type('reflection','reference-line','theory',()=>{
    const i=ri(20,65),a=['A line perpendicular to the mirror','The mirror surface','A line parallel to the mirror','The outgoing ray'];
    return lineCase(i,a[0],'Which line do you measure the angle of incidence from?',['A ray hits a plane mirror.'],['Measure the angle from the normal, which is perpendicular to the mirror.'],a);
  });
  type('reflection','straight-back','theory',()=>{
    const a=['It returns along the incoming line.','It runs along the mirror.','It leaves at 45° to the normal.','It passes through the mirror.'];
    return lineCase(0,a[0],'What happens to a ray that strikes a plane mirror along the normal?',['The incident angle is 0°.'],['The reflected angle is also 0°. The outgoing ray retraces the same line in the opposite direction.'],a);
  });
  type('refraction','inside-angle','application',()=>{
    const q=cellData();
    return cellCase(q,q.r/rad,'Find the refracted angle inside the material.',inputInfo(q),
      ['Apply Snell’s law at the boundary.','sin θ₂ = ('+q.n1.toFixed(2)+' / '+q.n2.toFixed(2)+') sin '+round(q.i/rad)+'°.','Use inverse sine in degree mode.']);
  });
  type('refraction','exit-angle','application',()=>{
    const q=cellData(true);
    return cellCase(q,q.e/rad,'Find the exit angle from the normal in the air.',[...inputInfo(q),'Parallel faces, with air on both sides.'],
      ['At entry, n₁ sin θᵢ = n₂ sin θinside.','At exit, n₂ sin θinside = n₁ sin θexit.','Equate the outside terms. Because the medium is the same, the incident and exit angles match.']);
  });
  type('refraction','unknown-index','algebra',()=>{
    const q=cellData(), angle=Number(round(q.r/rad)), index=q.n1*Math.sin(q.i)/Math.sin(angle*rad);
    return cellCase({...q,second:'Unknown material',r:angle*rad},index,'Calculate the refractive index of the unknown material.',
      ['Air: n = 1.00','Incident angle: '+round(q.i/rad)+'°','Refracted angle: '+round(angle)+'°'],
      ['Rearrange Snell’s law: n₂ = n₁ sin θ₁ / sin θ₂.','Use the given angles in degree mode.'],undefined,'');
  });
  type('refraction','reverse-angle','algebra',()=>{
    const q=cellData(), r=Number(round(q.r/rad))*rad, i=Math.asin(q.n2*Math.sin(r)/q.n1);
    return cellCase({...q,i,r},i/rad,'Calculate the angle of incidence in air.',
      [q.first+': n = '+q.n1.toFixed(2),q.second+': n = '+q.n2.toFixed(2),'Refracted angle: '+round(r/rad)+'° from the normal.'],
      ['Rearrange: sin θ₁ = (n₂ / n₁) sin θ₂.','Take the inverse sine in degree mode.']);
  });
  type('refraction','bend-direction','theory',()=>{
    const q=cellData(),a=['Toward the normal','Away from the normal','No change in direction','Back along the incoming path'];
    return cellCase(q,a[0],'Which way does the beam bend as it enters the higher-index material?',inputInfo(q),['A higher refractive index requires a smaller angle to the normal for the same value of n sin θ.'],a);
  });
  type('refraction','thickness','theory',()=>{
    const q=cellData(true),a=['The shift doubles; the exit angle stays the same.','The exit angle doubles; the shift stays the same.','Both the shift and the exit angle double.','Neither the shift nor the exit angle changes.'];
    return cellCase(q,a[0],'What happens if the cell thickness doubles?', [...inputInfo(q),'The faces stay parallel. The incident angle and materials do not change.'],['The two faces give the same bending angles as before.','The ray travels twice as far inside at the same slope, so the sideways shift doubles.'],a);
  });
  const filter=$('optics-topic'), decks=new Map(), categories=new Map();
  let previousTopic='';
  function choose(){
    const scope=filter.value;
    const topic=scope!=='both'?scope:previousTopic==='reflection'?'refraction':previousTopic==='refraction'?'reflection':pick(['reflection','refraction']);
    previousTopic=topic;
    if(!categories.get(topic)?.length)categories.set(topic,shuffle(['application','application','application','application','application','algebra','algebra','algebra','theory','theory']));
    const category=categories.get(topic).pop(), deck=topic+':'+category;
    if(!decks.get(deck)?.length)decks.set(deck,shuffle(types.filter(type=>type.topic===topic&&type.category===category)));
    return decks.get(deck).pop();
  }
  globalThis.FPLabQuiz.mount({
    types, mixedPick:choose, places:()=>1,
    draw:(svg,q,show)=>q.figure.kind==='mirror'?mirror(svg,q.figure.i,show):transmitted(svg,q.figure,show)
  });
  filter.addEventListener('change',()=>{previousTopic='';$('lab-next').click();});
})();
