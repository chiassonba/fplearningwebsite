/* Endpoint arrowheads are opt-in. Data traces, guides and grid lines are not axes. */
(() => {
 'use strict';
 const ns='http://www.w3.org/2000/svg', marked='[data-graph-arrow]', heads='[data-graph-arrowhead]';
 const iroc=document.body.dataset.applet==='iroc'||/\/iroc-first-principles\.html$/.test(location.pathname);
 const special=iroc?'.lab-axis,.lab-curve,.lab-tangent':'';
 const selector=special?marked+','+special:marked;
 const generated=new WeakMap();
 const point=(p,q,len=9)=>{
  const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(!Number.isFinite(d)||d<.01)return null;
  const dx=(p[0]-q[0])/d,dy=(p[1]-q[1])/d, w=len*.48;
  return [[p[0]-dx*len-dy*w,p[1]-dy*len+dx*w],p,[p[0]-dx*len+dy*w,p[1]-dy*len-dx*w]];
 };
 function clip(a,b,r){
  const dx=b[0]-a[0],dy=b[1]-a[1];let t0=0,t1=1;
  for(const [p,q] of [[-dx,a[0]-r.x],[dx,r.x+r.width-a[0]],[-dy,a[1]-r.y],[dy,r.y+r.height-a[1]]]){
   if(!p){if(q<0)return null;continue;}
   if(p<0)t0=Math.max(t0,q/p);else t1=Math.min(t1,q/p);
   if(t0>=t1)return null;
  }
  return [[a[0]+dx*t0,a[1]+dy*t0],[a[0]+dx*t1,a[1]+dy*t1]];
 }
 const boundary=(p,r)=>Math.min(Math.abs(p[0]-r.x),Math.abs(p[0]-r.x-r.width),Math.abs(p[1]-r.y),Math.abs(p[1]-r.y-r.height))<1.3;
 function ends(points,r){
  const visible=[];let run=null;
  const same=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.001;
  for(let i=1;i<points.length;i++){
   const p=clip(points[i-1],points[i],r);
   if(!p){if(!same(points[i-1],points[i]))run=null;continue;}
   if(!run||!same(run.at(-1),p[0])){run=p;visible.push(run);}else run.push(p[1]);
  }
  return visible.flatMap(v=>[
   ...(boundary(v[0],r)?[[v[0],v[1]]]:[]),
   ...(boundary(v.at(-1),r)?[[v.at(-1),v.at(-2)]]:[])
  ]);
 }
 function pathParts(d){
  // These applets emit absolute M/L strokes. Maintain disjoint subpaths.
  const tokens=d.match(/[ML]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:e[-+]?\d+)?/gi)||[],out=[];
  if(/[ACHQSTVZ]/i.test(d))return out;
  let run=null;
  for(let i=0;i<tokens.length;){
   const k=tokens[i];
   if(k==='M'){run=[];out.push(run);i++;}else if(k==='L')i++;
   if(i+1>=tokens.length||!run)break;
   const x=Number(tokens[i++]),y=Number(tokens[i++]);if(!Number.isFinite(x)||!Number.isFinite(y))break;
   run.push([x,y]);
  }
  return out;
 }
 function parts(el){
  if(el.localName==='line')return [[[+el.getAttribute('x1'),+el.getAttribute('y1')],[+el.getAttribute('x2'),+el.getAttribute('y2')]]];
  if(el.localName==='polyline')return [Array.from(el.points,p=>[p.x,p.y])];
  if(el.localName==='path')return pathParts(el.getAttribute('d')||'');
  return [];
 }
 const rectBox=rect=>({x:+rect.getAttribute('x'),y:+rect.getAttribute('y'),width:+rect.getAttribute('width'),height:+rect.getAttribute('height')});
 function clipBox(el){
  const target=el.closest('[clip-path]')?.getAttribute('clip-path');
  const id=target?.match(/^url\(#([\w-]+)\)$/)?.[1];
  const local=el.ownerSVGElement;
  const rect=id&&local.querySelector('clipPath[id="'+id+'"] rect');
  return rect?rectBox(rect):iroc&&el.closest('.lab-graph')?{x:48,y:32,width:560,height:308}:local.viewBox.baseVal;
 }
 function decorate(el){
  const mode=el.getAttribute('data-graph-arrow')||(el.classList.contains('lab-axis')?'both':'edge');
  const runs=parts(el).filter(p=>p.length>1);
  const style=getComputedStyle(el), stroke=style.stroke;
  const width=Math.min(3,Math.max(1.5,parseFloat(style.strokeWidth)||1.5));
  const count=+(el.getAttribute('data-graph-arrow-size')||9);
  const view=mode==='edge'?clipBox(el):null;
  const segments=runs.flatMap(p=>mode==='edge'&&view?ends(p,view):[
   ...(['both','start'].includes(mode)?[[p[0],p[1]]]:[]),
   ...(['both','end'].includes(mode)?[[p.at(-1),p.at(-2)]]:[])
  ]).map(([p,q])=>point(p,q,count)).filter(Boolean);
  const sig=JSON.stringify([segments,stroke,width,style.opacity,el.getAttribute('transform')]);
  const old=generated.get(el);
  if(old?.sig===sig&&old.nodes.every(n=>n.isConnected))return;
  old?.nodes.forEach(n=>n.remove());
  // Expanded views clone the graph together with its decorations.
  while(el.nextElementSibling?.matches(heads))el.nextElementSibling.remove();
  const nodes=segments.map(ps=>{
   const n=document.createElementNS(ns,'polyline');
   for(const [k,v] of Object.entries({'data-graph-arrowhead':'','aria-hidden':'true','pointer-events':'none',points:ps.map(p=>p.map(x=>x.toFixed(3)).join(',')).join(' '),fill:'none',stroke,'stroke-width':width,'stroke-dasharray':'none','stroke-linecap':'round','stroke-linejoin':'round',opacity:style.opacity}))n.setAttribute(k,v);
   if(el.hasAttribute('transform'))n.setAttribute('transform',el.getAttribute('transform'));
   return n;
  });
  el.after(...nodes);generated.set(el,{sig,nodes});
 }
 const dirty=new Set();let queued=false;
 function schedule(el){
  if(el?.localName!=='svg')return;
  dirty.add(el);if(queued)return;queued=true;
  queueMicrotask(()=>{
   queued=false;
   for(const svg of dirty){
    if(!svg.isConnected)continue;
    svg.querySelectorAll(heads).forEach(h=>{if(!h.previousElementSibling?.matches(selector+','+heads))h.remove();});
    svg.querySelectorAll(selector).forEach(el=>{if(el.ownerSVGElement===svg)decorate(el);});
   }
   dirty.clear();
  });
 }
 function collect(n){
  if(n.nodeType!==1||n.matches(heads))return;
  if(n.matches('svg'))schedule(n);
  else schedule(n.closest('svg'));
  n.querySelectorAll('svg').forEach(schedule);
 }
 new MutationObserver(records=>{
  for(const rec of records){
   if(rec.type==='attributes'){collect(rec.target);continue;}
   const nodes=[...rec.addedNodes,...rec.removedNodes];
   if(!nodes.some(n=>n.nodeType===1&&!n.matches(heads)))continue;
   const parent=rec.target.closest?.('svg');
   if(parent)schedule(parent);
   rec.addedNodes.forEach(n=>{
    if(n.nodeType===1&&!n.matches(heads)){
     if(n.matches('svg'))schedule(n);
     n.querySelectorAll('svg').forEach(schedule);
    }
   });
  }
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['d','points','x1','x2','y1','y2','data-graph-arrow','stroke','viewBox']});
 document.querySelectorAll('svg').forEach(schedule);
 globalThis.FPLGraphArrows=Object.freeze({
  canvas(ctx,p,q,stroke,length=9){
   const ps=point(p,q,length);if(!ps)return;
   ctx.save();ctx.strokeStyle=stroke;ctx.lineWidth=1.7;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash([]);
   ctx.beginPath();ctx.moveTo(...ps[0]);ctx.lineTo(...ps[1]);ctx.lineTo(...ps[2]);ctx.stroke();ctx.restore();
  },
  canvasCurve(ctx,ps,rect,stroke){for(const [p,q] of ends(ps,rect))this.canvas(ctx,p,q,stroke,10);}
 });
 document.dispatchEvent(new Event('fpl-graph-arrows-ready'));
})();
