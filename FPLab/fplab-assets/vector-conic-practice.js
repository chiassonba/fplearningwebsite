(() => {
  'use strict';
  const lab=document.currentScript.dataset.lab, bank=globalThis.FPLQuizBank;
  if (!bank?.[lab]) return;
  const rand=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
  const pick=xs=>xs[rand(0,xs.length-1)];
  const svgNS='http://www.w3.org/2000/svg';
  const mint='#8be9cf', blue='#9dc7ff', gold='#fbd279', axis='#839bb8';
  const fmt=n=>String(n).replace('-','−');
  const trigPlaces=1;
  const pair=p=>'('+p.map(fmt).join(', ')+')';
  const paths=(points,role='outline',closed=false)=>({points,role,closed});
  const label=(x,y,text,role='outline')=>({x,y,text,role});
  const MC=(prompt,answer,choices,explanation,formula,model)=>{
    const options=choices.slice();
    for(let i=options.length-1;i>0;i--){const j=rand(0,i);[options[i],options[j]]=[options[j],options[i]]}
    return {prompt,answer:options.indexOf(answer),choices:options,explanation,formula,model};
  };
  const shift=(variable,n)=>n===0?variable:'('+variable+(n<0?' + ':' − ')+Math.abs(n)+')';
  const conicFormula='A circle has equal squared-term coefficients; an ellipse adds positive squared terms, and a hyperbola subtracts them.';
  const signNames=['Negative','Zero','Positive'];
  const polar=(a,r=95)=>[r*Math.cos(a*Math.PI/180),-r*Math.sin(a*Math.PI/180)];
  const turns=(start,end)=>{const n=Math.max(2,Math.ceil(Math.abs(end-start)/4));return Array.from({length:n+1},(_,i)=>polar(start+(end-start)*i/n));};

  const add={
    'complex-unit-circle':[
      ()=>{const parts=['1','i','−1','−i'],start=rand(0,3),count=rand(1,18),dir=pick([-1,1]),end=start+dir*count,landing=(end%4+4)%4;
        return MC('Start at '+parts[start]+'. Where do you land after '+count+' '+(dir>0?'counterclockwise':'clockwise')+' quarter '+(count===1?'turn':'turns')+'?',parts[landing],parts,'Each quarter turn changes the angle by '+fmt(90*dir)+'°. Every four turns returns you to the same point. The terminal point is '+parts[landing]+'.','Quarter turns = 90°; real = cos θ and imaginary = sin θ.',{kind:'complex',start:start*90,angle:end*90});},
      ()=>{const a=pick([0,30,60,90,120,150,180,210,240,270,300,330]),angle=a+360*pick([-2,-1,0,1,2]),imag=!!rand(0,1),v=imag?Math.sin(a*Math.PI/180):Math.cos(a*Math.PI/180),answer=Math.abs(v)<1e-10?0:v;
        return {prompt:'At '+fmt(angle)+'°, find the '+(imag?'imaginary':'real')+' component of the point. Round to one decimal place.',answer,decimalPlaces:trigPlaces,formula:'Real component = cos θ. Imaginary component = sin θ.',explanation:'Remove any full turns to land at '+a+'°. Read the '+(imag?'vertical':'horizontal')+' component of the endpoint: '+fmt(FPLAnswerRounding.format(answer,trigPlaces))+'.',model:{kind:'complex',start:0,angle,showEndpoint:true}};},
      ()=>{const start=pick([15,30,60,120,150,210,240,300,330]),dir=pick([-1,1]),steps=rand(1,3),angle=start+dir*90*steps,imag=!!rand(0,1),val=imag?Math.sin(angle*Math.PI/180):Math.cos(angle*Math.PI/180),ans=Math.abs(val)<1e-9?'Zero':val>0?'Positive':'Negative';
        return MC('Start at '+start+'° and turn '+(dir>0?'counterclockwise':'clockwise')+' by '+steps+' quarter '+(steps===1?'turn':'turns')+'. What is the sign of the '+(imag?'imaginary':'real')+' component?',ans,signNames,'The terminal angle is '+fmt(angle)+'°, equivalent to '+((angle%360+360)%360)+'°. Read the '+(imag?'vertical':'horizontal')+' projection of that same endpoint.','Real component = cos θ. Imaginary component = sin θ.',{kind:'complex',start,angle});},
      ()=>{const a=pick([30,45,60,120,135,150,210,225,240,300,315,330]),whole=pick([-2,-1,1,2]),angle=a+360*whole,imag=!!rand(0,1),v=imag?Math.sin(a*Math.PI/180):Math.cos(a*Math.PI/180),ab=Math.abs(v),term=ab<.6?'1/2':ab<.8?'√2/2':'√3/2',opposites=['1/2','√2/2','√3/2'].filter(s=>s!==term),ans=(v<0?'−':'')+term;
        return MC('At '+fmt(angle)+'°, what is the exact '+(imag?'imaginary':'real')+' component of the complex point?',ans,[ans,(v<0?'':'−')+term,...opposites.map(s=>(v<0?'−':'')+s)],'Remove the full turns to find the same endpoint at '+a+'°. The '+(imag?'vertical':'horizontal')+' projection has value '+ans+'.','Real component = cos θ. Imaginary component = sin θ.',{kind:'complex',start:0,angle,showEndpoint:true});}
    ],
    'conic-sections':[
      ()=>{const h=rand(-9,9),k=rand(-9,9),r=rand(2,8);
        return {prompt:'Find the radius of the circle '+shift('x',h)+'² + '+shift('y',k)+'² = '+r*r+'.',answer:r,tolerance:0,formula:'(x − h)² + (y − k)² = r².',explanation:'Subtracting the centre coordinates does not change the radius. The positive square root of '+r*r+' is '+r+'.',model:{kind:'conic',type:'circle',h,k,a:r,b:r}};},
      ()=>{const h=rand(-9,9),k=rand(-9,9),r=rand(2,8),ans=pair([h,k]);
        return MC('Where is the centre of the circle '+shift('x',h)+'² + '+shift('y',k)+'² = '+r*r+'?',ans,[ans,pair([h+1,k]),pair([h,k-1]),pair([h-1,k+1])],'The centre is where both squared expressions vanish. Set x = '+fmt(h)+' and y = '+fmt(k)+'.','(x − h)² + (y − k)² = r² has centre (h, k).',{kind:'conic',type:'circle',h,k,a:r,b:r});},
      ()=>{const h=rand(-8,8),k=rand(-8,8),a=rand(3,8),b=rand(2,a-1),vertical=!!rand(0,1),den=vertical?[b,a]:[a,b],ans=vertical?'Vertical':'Horizontal';
        return MC('Which direction is the major axis of '+shift('x',h)+'²/'+den[0]**2+' + '+shift('y',k)+'²/'+den[1]**2+' = 1?',ans,['Horizontal','Vertical','Neither: it is a circle'],'The larger denominator is '+a*a+', under the '+(vertical?'y':'x')+' term. That makes the corresponding semi-axis longer.','The positive square roots of the denominators are the semi-axis lengths.',{kind:'conic',type:'ellipse',h,k,a:den[0],b:den[1]});},
      ()=>{const h=rand(-8,8),k=rand(-8,8),a=rand(2,7),b=rand(2,7),hyper=!!rand(0,1),ans=hyper?'Hyperbola':'Ellipse';
        return MC('Which conic does the diagram show?',ans,['Parabola','Circle','Ellipse','Hyperbola'],hyper?'Two branches, with asymptote lines, indicate a hyperbola.':'This is one closed curve and its two semi-axes have different lengths.',conicFormula,{kind:'conic',type:hyper?'hyperbola':'ellipse',h,k,a,b:hyper||b!==a?b:b+1,guides:hyper});},
      ()=>{const h=rand(-8,8),k=rand(-8,8),p=rand(1,5),dir=pick([-1,1]),ans=pair([h+dir*p,k]);
        return MC('Find the focus of '+shift('y',k)+'² = '+fmt(dir*4*p)+shift('x',h)+'.',ans,[ans,pair([h-dir*p,k]),pair([h,k+p]),pair([h,k-p])],'The vertex is '+pair([h,k])+'. The signed focal distance is '+fmt(dir*p)+', so the focus is '+ans+'.','(y − k)² = 4p(x − h) has focus (h + p, k).',{kind:'conic',type:'parabola',h,k,p:p*dir});}
    ],
    'vector-basics':[
      ()=>{const [a,b,c]=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),k=rand(1,5),x=a*k*pick([-1,1]),y=b*k*pick([-1,1]);
        return {prompt:'Find the magnitude of vector u = '+pair([x,y])+'.',answer:c*k,tolerance:0,formula:'|u| = √(x² + y²).',explanation:'The length is √('+x*x+' + '+y*y+') = '+c*k+'.',model:{kind:'vector',arrows:[[[0,0],[x,y],'u']]}};},
      ()=>{const a=[rand(1,8),rand(-8,8)],b=[rand(-8,-1),rand(-8,8)],d=a.map((x,i)=>x-b[i]),ans=pair(d);
        return MC('Find u − v, where u = '+pair(a)+' and v = '+pair(b)+'.',ans,[ans,pair([-d[0],-d[1]]),pair([d[0]-1,d[1]]),pair([d[0],d[1]+1])],'With a common tail, u − v points from the tip of v to the tip of u. Subtract the x and y components in that order.','(a, b) − (c, d) = (a − c, b − d).',{kind:'vector',arrows:[[[0,0],a,'u'],[[0,0],b,'v']]});},
      ()=>{const a=[rand(-7,7),rand(-7,7)],b=[a[0]+pick([-5,-4,-2,2,3,5]),a[1]+pick([-5,-3,-2,2,4,5])],d=b.map((v,i)=>v-a[i]), ans=pair(d);
        return MC('What is the displacement from tail A '+pair(a)+' to tip B '+pair(b)+'?',ans,[ans,pair(d.map(x=>-x)),pair([d[0],-d[1]]),pair([-d[0],d[1]])],'Subtract tail coordinates from tip coordinates: '+pair(b)+' − '+pair(a)+' = '+ans+'.','Displacement = (x_tip − x_tail, y_tip − y_tail).',{kind:'vector',arrows:[[a,b,'A → B']]});},
      ()=>{const a=[rand(2,7)*pick([-1,1]),rand(2,7)*pick([-1,1])],v=-a[1],ans=v>0?'Positive':'Negative';
        return MC('Vector u is shown. What is the sign of the y component of −u?',ans,signNames,'Negating u reverses the vertical component from '+fmt(a[1])+' to '+fmt(v)+'.','−(x, y) = (−x, −y).',{kind:'vector',arrows:[[[0,0],a,'u']]});},
      ()=>{const a=[rand(1,6),rand(-5,5)],b=[-rand(1,6),rand(-5,5)],d=b.map((v,i)=>v+a[i]),ans=pair(d);
        return MC('Find the resultant u + v, where u = '+pair(a)+' and v = '+pair(b)+'.',ans,[ans,pair([d[0]+1,d[1]]),pair([d[0],d[1]-1]),pair([d[0]-1,d[1]+1])],'Place the tail of v at the tip of u without rotating v. Add the x and y components to reach '+ans+'.','(a, b) + (c, d) = (a + c, b + d).',{kind:'vector',arrows:[[[0,0],a,'u'],[[0,0],b,'v']]});},
      ()=>{const [x,y,m]=pick([[3,4,5],[5,12,13],[8,15,17]]),sx=x*pick([-1,1]),sy=y*pick([-1,1]),k=rand(1,4),u=[sx*k,sy*k],p=(a,b)=>'('+fmt(a)+'/'+m+', '+fmt(b)+'/'+m+')',ans=p(sx,sy);
        return MC('Which unit vector points in the same direction as u = '+pair(u)+'?',ans,[ans,p(-sx,-sy),p(-sx,sy),p(sx,-sy)],'Its length is '+m*k+'. Divide each component by '+m*k+' to obtain '+ans+' with length 1.','Unit vector = u / |u|, where |u| = √(x² + y²).',{kind:'vector',arrows:[[[0,0],u,'u']]});}
    ]
  };
  const decorate=(make)=>()=>{
    const {model,...task}=make(), diagram=makeDiagram(model,true);
    return {...task,diagram:{kind:'chart',paths:diagram.paths.map(({points,role,closed})=>({points,role,closed})),labels:diagram.labels.map(({x,y,text})=>({x,y,text}))},
      renderFigure:reveal=>draw(model,reveal)};
  };
  bank[lab]=add[lab].map(decorate);

  function makeDiagram(m,reveal){
    const line=(points,ink=axis,role='outline',closed=false)=>({...paths(points,role,closed),ink});
    const word=(x,y,text,ink='#f4f8ff')=>({...label(x,y,text),ink});
    const data={paths:[line([[-148,0],[148,0]]),line([[0,-108],[0,108]])],labels:[word(138,-6,m.kind==='complex'?'Re':'x'),word(5,-99,m.kind==='complex'?'Im':'y')]};
    const mark=(p,text,ink,dx=6,dy=-8)=>{
      data.paths.push(line(Array.from({length:16},(_,i)=>[p[0]+3.8*Math.cos(i*Math.PI/8),p[1]+3.8*Math.sin(i*Math.PI/8)]),ink,'accent',true));
      if(text)data.labels.push(word(p[0]+dx,p[1]+dy,text,ink));
    };
    const arrow=(a,b,name,ink)=>{
      const d=Math.hypot(b[0]-a[0],b[1]-a[1]),u=d?[(b[0]-a[0])/d,(b[1]-a[1])/d]:[1,0];
      const l=Math.min(10,d/2),w=l/2, [x,y]=b;
      data.paths.push(line([a,b],ink,'accent'),line([[x-u[0]*l-u[1]*w,y-u[1]*l+u[0]*w],b,[x-u[0]*l+u[1]*w,y-u[1]*l-u[0]*w]],ink,'accent'));
      mark(a,'',ink);
      if(name)data.labels.push(word(x+(x>95?-36:7),y+(y<-80?17:-7),name,ink));
    };
    if(m.kind==='complex'){
      const circle=Array.from({length:96},(_,i)=>polar(i*3.75));
      data.paths.push(line(circle,axis,'outline',true));
      const a=polar(m.start), b=polar(m.angle);
      if(!m.showEndpoint)mark(a,'Start',gold,a[0]>65?-36:7,a[1]<-70?17:-8);
      if(reveal||m.showEndpoint){
        if(reveal&&!m.showEndpoint){
          const delta=m.angle-m.start, visible=delta<0?-Math.min(-delta,360+(-delta)%360):Math.min(delta,360+delta%360),points=turns(m.start,m.start+visible);
          data.paths.push(line(points,gold,'accent'));
          arrow(points.at(-2),points.at(-1),'',gold);
        }
        data.paths.push(line([[0,0],b],mint,'accent'));
        mark(b,'P',mint,b[0]>75?-20:6,b[1]<-78?16:-6);
        data.paths.push(line([[b[0],0],b,[0,b[1]]],blue));
        if(reveal){
          const component=x=>fmt(FPLAnswerRounding.format(x,trigPlaces));
          data.labels.push(word(54,83,'Re(P) ≈ '+component(b[0]/95),blue),word(54,101,'Im(P) ≈ '+component(-b[1]/95),blue));
        }
      }else data.labels.push(word(90,92,m.angle>m.start?'↺ CCW':'↻ CW',gold));
    }
    if(m.kind==='vector'){
      const all=m.arrows.flatMap(a=>a.slice(0,2)), maxX=Math.max(4,...all.map(a=>Math.abs(a[0]))),maxY=Math.max(4,...all.map(a=>Math.abs(a[1]))),k=Math.min(110/maxX,78/maxY);
      const project=([x,y])=>[x*k,-y*k];
      const tick=Math.max(1,Math.ceil(28/k));
      for(let i=-Math.floor(105/k/tick)*tick;i<=105/k;i+=tick)if(i){const x=k*i;data.paths.push(line([[x,-3],[x,3]]));data.labels.push(word(x-5,17,fmt(i),axis));}
      for(let i=-Math.floor(77/k/tick)*tick;i<=77/k;i+=tick)if(i){const y=-k*i;data.paths.push(line([[-3,y],[3,y]]));data.labels.push(word(7,y+4,fmt(i),axis));}
      m.arrows.forEach(([a,b,name],i)=>{
        arrow(project(a),project(b),name==='A → B'?'B':name,i?blue:mint);
        if(i)data.paths.at(-3).dash=true;
        if(name==='A → B')mark(project(a),'A',mint,a[0]>0?-16:6,a[1]<0?15:-8);
      });
    }
    if(m.kind==='conic'){
      const {h,k,a=0,b=0,p=0,type}=m, span=Math.max(5,Math.abs(h)+a+2,Math.abs(k)+b+2,Math.abs(h)+2*Math.abs(p)+2), zoom=86/span;
      const at=([x,y])=>[x*zoom,-y*zoom], local=(u,v)=>at([h+u,k+v]);
      for(const i of [-1,1])for(let t=5;t<span;t+=5){
        const [x,y]=at([i*t,i*t]);
        data.paths.push(line([[x,-3],[x,3]]),line([[-3,y],[3,y]]));
        data.labels.push(word(x-4,15,fmt(i*t),axis),word(6,y+4,fmt(i*t),axis));
      }
      const sample=(fn,lo,hi)=>Array.from({length:121},(_,i)=>fn(lo+(hi-lo)*i/120));
      if(type==='circle'||type==='ellipse')data.paths.push(line(sample(t=>local(a*Math.cos(t),b*Math.sin(t)),0,Math.PI*2),mint,'accent',true));
      if(type==='parabola')data.paths.push(line(sample(y=>local(y*y/(4*p),y),-span,span).filter(([x,y])=>Math.abs(x)<140&&Math.abs(y)<103),mint,'accent'));
      if(type==='hyperbola'){
        for(const dir of [-1,1]){
          data.paths.push(line(sample(t=>local(dir*a*Math.cosh(t),b*Math.sinh(t)),-3,3).filter(([x,y])=>Math.abs(x)<140&&Math.abs(y)<103),mint,'accent'));
          if(m.guides)data.paths.push({...line(sample(t=>local(t,dir*t*b/a),-span*2,span*2).filter(([x,y])=>Math.abs(x)<140&&Math.abs(y)<103),blue),dash:true});
        }
      }
      if(reveal){
        mark(local(0,0),type==='parabola'?'V':'C',gold);
        if(type==='parabola')mark(local(p,0),'F',gold,p<0?-13:7,15);
        if(type==='ellipse'){
          const c=Math.sqrt(Math.abs(a*a-b*b)), horizontal=a>b;
          for(const d of [-1,1])mark(local(horizontal?d*c:0,horizontal?0:d*c),'F'+(d<0?'₁':'₂'),gold,d<0?-23:7,horizontal?-9:d<0?15:-9);
        }
      }
    }
    return data;
  }

  function element(tag,attrs,value){
    const n=document.createElementNS(svgNS,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    if(value)n.textContent=value;
    return n;
  }
  function draw(model,reveal){
    const svg=element('svg',{viewBox:'-156 -112 312 224',role:'img',style:'border:1px solid #465e7c;border-radius:.55rem'});
    svg.setAttribute('aria-label',model.kind==='complex'?'Unit circle and component directions':model.kind==='conic'?'Conic on equal x and y scale':'Vector diagram with marked directions');
    if(lab==='vector-basics'){
      svg.setAttribute('data-vector-zoom-box','-156 -112 312 224');
      const desc=element('desc',{},'Scroll over the graph to zoom. Double-click to reset.');
      svg.append(desc);
    }
    const data=makeDiagram(model,reveal);
    for(const [i,item] of data.paths.entries())svg.append(element(item.closed?'polygon':'polyline',{points:item.points.map(p=>p.join(',')).join(' '),stroke:item.ink,'stroke-width':item.role==='accent'?2.3:1.25,fill:'none',...(lab==='vector-basics'?{'vector-effect':'non-scaling-stroke'}:{}),...(i<2?{'data-graph-arrow':'both'}:{}),...(item.dash?{'stroke-dasharray':'4 4'}:{})}));
    for(const l of data.labels)svg.append(element('text',{x:l.x,y:l.y,fill:l.ink,'font-size':13,'paint-order':'stroke',stroke:'#152437','stroke-width':2.4},l.text));
    return svg;
  }
})();
