(() => {
  'use strict';
  const ri=(lo,hi)=>Math.floor(Math.random()*(hi-lo+1))+lo;
  const pick=a=>a[ri(0,a.length-1)];
  function shuffle(a){
    a=[...a];
    for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]];}
    return a;
  }
  const fmt=n=>String(Number(globalThis.FPLAnswerRounding.format(n,2))).replace('-','−');
  const signed=n=>(n>0?'+':'')+fmt(n);
  const box=n=>n<0?'('+fmt(n)+')':fmt(n);
  const reference='1/f = 1/dₒ + 1/dᵢ; m = −dᵢ/dₒ = hᵢ/hₒ. For mirrors, R = 2|f|.';

  function model(kind,regime){
    const converges=!['convex','diverging'].includes(regime);
    const abs=ri(3,9)*4;
    const f=converges?abs:-abs;
    const d=regime==='inside'?abs*pick([.5,.75]):regime==='at'?abs:
      regime==='middle'?abs*pick([1.5,1.75]):regime==='centre'?2*abs:abs*pick([2.25,2.5,2.75,3,3.25,3.5]);
    const h=ri(2,4),type=kind==='mirror'?(converges?'concave mirror':'convex mirror'):(converges?'converging lens':'diverging lens');
    const infinite=d===f;
    const di=infinite?null:f*d/(d-f),m=infinite?null:-di/d,hi=infinite?null:m*h;
    return {kind,regime,d,h,f,di,m,hi,type,infinite};
  }
  const setup=['beyond','inside','middle','centre','convex','at'];
  const mirror=()=>model('mirror',pick(setup));
  const lens=()=>model('lens',pick(['beyond','inside','middle','centre','diverging','at']));
  const intro=q=>'A real object is '+fmt(q.d)+' cm from a '+q.type+' with f = '+signed(q.f)+' cm.';
  function calc(q){
    const {f,d,di,m}=q;
    return '1. Rearrange: 1/dᵢ = 1/f − 1/dₒ.\n2. Substitute: 1/dᵢ = 1/'+box(f)+' − 1/'+box(d)+'.\n'+
      (q.infinite?'3. The result is zero, so the outgoing rays are parallel. No finite image forms.':
        '3. Invert: dᵢ = '+box(f)+' × '+fmt(d)+' / ('+fmt(d)+' − '+box(f)+') = '+signed(di)+' cm.\n4. m = −dᵢ/dₒ = −'+box(di)+' / '+fmt(d)+' ≈ '+signed(m)+'. Keep unrounded values until the final answer.');
  }
  const fields=q=>({optics:q,formula:reference});
  function numeric(q,prompt,answer,explanation){
    return {...fields(q),prompt,answer,explanation,decimalPlaces:2};
  }
  function choice(q,prompt,answer,distractors,explanation){
    const choices=shuffle([answer,...shuffle(distractors.filter(x=>x!==answer)).slice(0,3)]);
    return {...fields(q),prompt,answer:choices.indexOf(answer),choices,explanation};
  }
  const classes=['Real, inverted, reduced','Real, inverted, same size','Real, inverted, enlarged','Virtual, upright, enlarged','Virtual, upright, reduced','No finite image'];
  function classification(q){
    const c=q.infinite?5:q.di>0?(Math.abs(q.m)===1?1:Math.abs(q.m)>1?2:0):q.m>1?3:4;
    const site=q.infinite?'':q.kind==='mirror'?(q.di>0?'in front of the mirror':'behind the mirror'):(q.di>0?'on the outgoing side':'on the object side');
    return choice(q,intro(q)+' Which description fits the image?',classes[c],classes,
      calc(q)+(q.infinite?'':'\n5. The image is '+site+'. The signs and |m| give '+classes[c].toLowerCase()+'.'));
  }
  function distance(q,context){
    return numeric(q,(context?context+' ':'')+intro(q)+' Calculate the signed image distance in centimetres. Round to two decimal places if needed.',q.di,calc(q));
  }
  function height(q,context){
    return numeric(q,(context?context+' ':'')+intro(q)+' The object is '+q.h+' cm tall. Calculate signed image height in centimetres. Round to two decimal places if needed.',
      q.hi,calc(q)+'\n5. hᵢ = m hₒ ≈ '+box(q.m)+' × '+q.h+' = '+signed(q.hi)+' cm. The sign gives the orientation.');
  }
  const templates=[
    ()=>distance(model('mirror','beyond'),'A demonstration uses a concave reflector and a screen.'),
    ()=>distance(model('mirror','convex'),'A shop uses a convex security mirror.'),
    ()=>height(model('mirror','inside'),'A student holds a model in front of a curved makeup mirror.'),
    ()=>height(model('mirror','middle'),'A science display uses a concave mirror to project a bright marker.'),
    ()=>distance(model('lens','beyond'),'A classroom bench uses a lens to project an object onto a screen.'),
    ()=>{const q=model('mirror',pick(['centre','beyond','inside','convex']));return numeric(q,intro(q)+' Calculate the signed magnification. Round to two decimal places if needed.',q.m,calc(q));},
    ()=>{const q=model('mirror',pick(['beyond','convex']));return numeric(q,intro(q)+' Give the radius of curvature as a positive length in centimetres.',2*Math.abs(q.f),'1. The magnitude of the focal length is half of the radius of curvature.\n2. R = 2|f| = 2 × '+fmt(Math.abs(q.f))+' = '+fmt(2*Math.abs(q.f))+' cm.');},
    ()=>{const q=model('lens',pick(['beyond','diverging','inside','middle']));return numeric(q,intro(q)+' Calculate the signed magnification. Round to two decimal places if needed.',q.m,calc(q));},
    ()=>classification(pick([mirror,lens])()),
    ()=>{const q=model('mirror',pick(['beyond','convex','at','inside'])),convex=q.f<0;
      return choice(q,intro(q)+' A ray from the tip travels parallel to the principal axis before hitting the mirror. How does it leave?',
        convex?'It reflects as if it came from F behind the mirror.':'It reflects through F in front of the mirror.',
        ['It reflects as if it came from F behind the mirror.','It reflects through F in front of the mirror.','It continues straight through the mirror.','It always returns along the incoming line.'],
        convex?'1. A convex mirror spreads parallel rays apart.\n2. Trace the reflected ray backward: its extension passes through F behind the mirror.':
          '1. A concave mirror reflects paraxial rays toward the axis.\n2. The outgoing ray itself passes through F in front of the mirror.');}
  ];
  globalThis.FPLQuizBank ||= {};
  // Each mixed block contains five applications, three calculations and two concepts.
  // Build the whole block together so the question styles do not cluster by default.
  let pending=[];
  globalThis.FPLQuizBank['ray-optics-bench']=[()=>{
    if(!pending.length)pending=shuffle(templates);
    return pending.pop()();
  }];

  // The report gets the assigned geometry, not the editable bench state.
  globalThis.FPLQuizReportDiagram=task=>{
    const q=task?.optics;
    if(!q)return;
    const {kind,d,h,f,di,hi,infinite}=q,sgn=kind==='mirror'?-1:1;
    const imageX=infinite?null:sgn*di;
    const foci=kind==='mirror'?[[-f,'F'],[-2*f,'C']]:[[-Math.abs(f),'F'],[Math.abs(f),'F']];
    const xs=[0,-d,...foci.map(([x])=>x),...(infinite?[]:[imageX])];
    const lo=Math.min(...xs),hiX=Math.max(...xs),ext=Math.max(6,(hiX-lo)*.19);
    const xMin=lo-ext,xMax=hiX+ext,W=450,H=205,Y0=104;
    const S=Math.min((W-36)/(xMax-xMin),57/Math.max(h,Math.abs(hi??0),1));
    const X=x=>W/2+(x-(xMin+xMax)/2)*S,Y=y=>Y0-y*S;
    const drawing=[],labels=[];
    const path=(pts,role)=>drawing.push({points:pts.map(([x,y])=>[X(x),Y(y)]),role,closed:false});
    const label=(x,y,text)=>labels.push({x,y,text});
    path([[xMin,0],[xMax,0]],'outline');
    path([[0,-64/S],[0,64/S]],'outline');
    label(X(0),21,kind==='mirror'?'Mirror':'Lens');
    for(const [x,name] of foci){path([[x,-3/S],[x,3/S]],'outline');label(X(x),Y0+16,name);}
    const arrowAt=(x,y,role)=>{
      path([[x,0],[x,y]],role);
      path([[x-3.5/S,y-Math.sign(y)*7/S],[x,y],[x+3.5/S,y-Math.sign(y)*7/S]],role);
    };
    arrowAt(-d,h,'outline');
    label(X(-d),Y(h)-9,'Object');
    if(!infinite){
      arrowAt(imageX,hi,'accent');
      label(X(imageX),Y(hi)+(hi<0?15:-8),di>0?'Real image':'Virtual image');
    }
    const limit=sgn>0?xMax:-xMin;
    const bound=(height,slope)=>Math.min(limit, Math.abs(slope)<1e-10?limit:Math.max(0,((slope>0?88/S:-82/S)-height)/slope));
    for(const [height,slope,role] of [[h,-h/f,'accent'],[0,-h/d,'outline']]){
      const u=bound(height,slope);
      path([[-d,h],[0,height],[sgn*u,height+slope*u]],role);
      if(!infinite&&di<0)path([[0,height],[imageX,height+slope*di]],'guide');
    }
    if(infinite)label(225,H-6,'Parallel outgoing rays; no finite image');
    return {kind:'chart',paths:drawing,labels};
  };
})();
