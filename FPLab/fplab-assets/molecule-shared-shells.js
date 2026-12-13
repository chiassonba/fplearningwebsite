(() => {
 'use strict';
 const NS='http://www.w3.org/2000/svg',valenceRadius=73,coreRadius=29;
 function svg(parent,tag,attrs={},text){
  const node=document.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  if(text!==undefined)node.textContent=text;
  parent.append(node);return node;
 }
 function circle(parent,c,r,attrs={}){
  return svg(parent,'circle',{cx:c.x,cy:c.y,r,...attrs});
 }
 function dot(parent,x,y,fill,kind){
  svg(parent,'circle',{cx:x,cy:y,r:3.7,fill,class:kind,stroke:'#101b29','stroke-width':.85});
 }
 const gap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 function layout(atoms,bonds,initial){
  const pts=atoms.map(a=>{
   const [x,y]=initial.get(a.id);return {id:a.id,x,y,ox:x,oy:y,r:valenceRadius};
  });
  const edges=new Set(bonds.map(b=>[Math.min(b.a,b.b),Math.max(b.a,b.b)].join(':')));
  // Fit the whole connectivity graph on one sheet, holding the approximate
  // direction of the builder's bonds rather than using these as 3D coordinates.
  for(let pass=0;pass<125;pass++){
   for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){
    const a=pts[i],b=pts[j],bonded=edges.has([Math.min(a.id,b.id),Math.max(a.id,b.id)].join(':'));
    let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d<.001){dx=Math.cos(j*2.4);dy=Math.sin(j*2.4);d=1;}
    const target=bonded?117:158;
    if(!bonded&&d>=target)continue;
    const pull=(d-target)*(bonded?.20:.09)/d;
    a.x+=dx*pull;a.y+=dy*pull;b.x-=dx*pull;b.y-=dy*pull;
   }
   for(const p of pts){p.x+=(p.ox-p.x)*.013;p.y+=(p.oy-p.y)*.013;}
  }
  const points=new Map(pts.map(p=>[p.id,p]));
  // Custom graphs can be densely connected. Widen a shell when needed so
  // every bond still has a lens wide enough to contain its shared dots.
  for(const b of bonds){
   const a=points.get(b.a),c=points.get(b.b),d=Math.hypot(a.x-c.x,a.y-c.y);
   a.r=Math.max(a.r,d*.5+14);c.r=Math.max(c.r,d*.5+14);
  }
  return points;
 }
 function directions(blocked,count){
  const used=[...blocked],out=[];
  const angles=Array.from({length:72},(_,i)=>(i*5-90)*Math.PI/180);
  for(let n=0;n<count;n++){
   const room=angle=>used.length?Math.min(...used.map(a=>gap(a,angle))):1;
   const best=angles.reduce((a,b)=>room(b)>room(a)+1e-9?b:a,angles[0]);
   out.push(best);used.push(best);
  }
  return out;
 }
 function render(root,caption,{atoms,bonds,initial,elements}){
  root.replaceChildren();
  if(!atoms.length){
   root.setAttribute('viewBox','0 0 600 300');
   root.setAttribute('aria-label','No atoms in the shell diagram');
   svg(root,'text',{x:300,y:150,fill:'#ecf4fc','font-size':18,'text-anchor':'middle'},'Build a molecule in Lewis structure first.');
   caption.textContent='Shared shells will appear here when atoms are added.';
   return;
  }
  const points=layout(atoms,bonds,initial),pts=[...points.values()];
  const left=Math.min(...pts.map(p=>p.x-p.r))-22,right=Math.max(...pts.map(p=>p.x+p.r))+22;
  const top=Math.min(...pts.map(p=>p.y-p.r))-22,bottom=Math.max(...pts.map(p=>p.y+p.r))+22;
  root.setAttribute('viewBox',[left,top,right-left,bottom-top].join(' '));
  const defs=svg(root,'defs'),map=new Map(atoms.map(a=>[a.id,a]));
  for(const [i,b] of bonds.entries()){
   const a=points.get(b.a),c=points.get(b.b),id='mol-shell-lens-'+i;
   const clip=svg(defs,'clipPath',{id});circle(clip,a,a.r);
   circle(root,c,c.r,{fill:'#ffd385','fill-opacity':.30,'clip-path':'url(#'+id+')',class:'molecular-bond-overlap','data-bond':b.a+'-'+b.b});
  }
  for(const a of atoms){
   const p=points.get(a.id),hasCore=elements[a.symbol].shells.length>1;
   circle(root,p,p.r,{fill:'none',stroke:elements[a.symbol].color,'stroke-opacity':.77,'stroke-width':2,class:'molecular-valence-shell','data-shell-atom':a.id});
   if(hasCore){
    circle(root,p,coreRadius,{fill:'none',stroke:'#67829f','stroke-width':1.25,class:'molecular-core-shell'});
    for(const sign of [-1,1])dot(root,p.x+sign*coreRadius,p.y,'#aabacf','molecular-core-electron');
   }
   const neighbours=bonds.filter(b=>b.a===a.id||b.b===a.id).map(b=>points.get(b.a===a.id?b.b:b.a));
   const blocked=neighbours.map(b=>Math.atan2(b.y-p.y,b.x-p.x));
   for(const angle of directions(blocked,a.pairs)){
    const dx=Math.cos(angle),dy=Math.sin(angle);
    for(const offset of [-5,5])dot(root,p.x+(p.r-5)*dx-offset*dy,p.y+(p.r-5)*dy+offset*dx,'#b4f5ed','molecular-lone-electron');
   }
   circle(root,p,15,{fill:'#101b29'});
   svg(root,'text',{x:p.x,y:p.y,fill:'#ecf4fc','font-size':20,'font-weight':700,'text-anchor':'middle','dominant-baseline':'central',class:'molecular-atom-symbol'},a.symbol);
  }
  for(const b of bonds){
   const a=points.get(b.a),c=points.get(b.b),d=Math.hypot(c.x-a.x,c.y-a.y)||1,dx=(c.x-a.x)/d,dy=(c.y-a.y)/d;
   const mid={x:(a.x+c.x)/2,y:(a.y+c.y)/2};
   const group=svg(root,'g',{class:'molecular-shared-pairs','data-bond':b.a+'-'+b.b});
   svg(group,'title',{},map.get(b.a).symbol+'–'+map.get(b.b).symbol+': '+b.order+' shared electron '+(b.order===1?'pair':'pairs'));
   for(let i=0;i<b.order;i++){
    const offset=(i-(b.order-1)/2)*11;
    for(const along of [-4.3,4.3])dot(group,mid.x+dx*along-dy*offset,mid.y+dy*along+dx*offset,'#ffd385','molecular-shared-electron');
   }
  }
  const shared=bonds.reduce((n,b)=>n+b.order,0),lone=atoms.reduce((n,a)=>n+a.pairs,0);
  const details=atoms.length+' '+(atoms.length===1?'atom':'atoms')+' · '+shared+' shared '+(shared===1?'pair':'pairs')+' · '+lone+' lone '+(lone===1?'pair':'pairs');
  caption.textContent=details+(bonds.length?' drawn.':' drawn. No bonds are drawn yet.');
  root.setAttribute('aria-label','Overlapping electron shells for the current molecule. '+details+'. Gold dots are shared; pale teal dots mark lone pairs.');
 }
 globalThis.FPLMoleculeShells=Object.freeze({render});
})();
