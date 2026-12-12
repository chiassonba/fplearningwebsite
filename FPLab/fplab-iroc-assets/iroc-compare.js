
(() => {
'use strict';
const ns='http://www.w3.org/2000/svg', $=(s,root=document)=>root.querySelector(s);
const el=(t,cls,text)=>{const n=document.createElement(t);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
const svgEl=(t,attrs)=>{const n=document.createElementNS(ns,t);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;};
const fmt=n=>(Object.is(n,-0)?0:Number(n.toPrecision(9))).toString().replaceAll('-','−');
const rangeLabel=v=>'['+fmt(v.xMin)+', '+fmt(v.xMax)+']';
const trig=new Set(['sine','cosine','tangent']), maxHits=125;
let ui,enabled=false,applied='2x-1',parsed=null,parsedAngle,graph,lastKey='',queued=false;

function stateSignature(s){
 if(s.family==='rationalQuotient')return JSON.stringify([s.family,s.ratioP,s.ratioQ]);
 const special=s.family==='polynomial'?s.coefficients:trig.has(s.family)?s.angleUnit:['exponential','logarithm'].includes(s.family)?s.base:null;
 return JSON.stringify([s.family,s.a,s.k,s.h,s.b,special]);
}
function choose(n,k){let r=1;for(let j=0;j<k;j++)r=r*(n-j)/(j+1);return r;}
function coefficients(s){
 const degree={linear:1,quadratic:2,cubic:3,quartic:4}[s.family];
 const base=s.family==='polynomial'?s.coefficients:degree!==undefined?Array.from({length:degree+1},(_,k)=>Number(k===degree)):null;
 if(!base)return null;
 const c=[s.b,0,0,0,0,0,0];
 base.forEach((coef,j)=>{for(let i=0;i<=j;i++)c[i]+=s.a*coef*s.k**j*choose(j,i)*(-s.h)**(j-i);});
 return c.every(Number.isFinite)?c:null;
}
function identical(a,b){
 if(stateSignature(a)===stateSignature(b))return true;
 const p=coefficients(a),q=coefficients(b);
 return !!(p&&q&&p.every((n,i)=>n===q[i]));
}
function parse(text,state,api){
 const t=text.trim().replaceAll('−','-');
 const vertical=t.match(/^x\s*=\s*(.+)$/i)||t.match(/^(.+?)\s*=\s*x$/i);
 if(vertical){
  const hold=api.parse(vertical[1].trim(),state);
  if(hold.family!=='linear'||hold.a!==0)throw Error('A vertical line needs a constant, for example x = 2.');
  const x=api.value(hold,0);
  if(!Number.isFinite(x))throw Error('Use a finite constant for the vertical line.');
  return {vertical:true,x};
 }
 return api.parse(t.replace(/^\s*g\s*\(\s*x\s*\)\s*=/i,'f(x) ='),state);
}
function frequency(s,v){
 if(!trig.has(s.family))return 0;
 const full=(s.angleUnit==='degrees'?360:2*Math.PI)/(s.family==='tangent'?2:1);
 return Math.abs(s.k)*(v.xMax-v.xMin)/full;
}
const signDiff=(a,b)=>a!==0&&b!==0&&Math.sign(a)!==Math.sign(b);
function bracket(fn,lo,hi,flo,fhi){
 let best=Math.abs(flo)<Math.abs(fhi)?lo:hi,err=Math.min(Math.abs(flo),Math.abs(fhi));
 for(let k=0;k<60;k++){
  const m=lo+(hi-lo)/2;
  if(m===lo||m===hi)break;
  const f=fn(m);
  if(f===null)return null;
  if(f===0)return m;
  if(Math.abs(f)<err){best=m;err=Math.abs(f);}
  if(signDiff(flo,f)){hi=m;fhi=f;}else{lo=m;flo=f;}
 }
 return best;
}
function intersections(a,b,v,api){
 if(b.vertical){
  if(b.x<v.xMin||b.x>v.xMax)return {kind:'off',hits:[]};
  const y=api.value(a,b.x);
  return {kind:y===null?'excluded':'scan',hits:Number.isFinite(y)?[[b.x,y]]:[]};
 }
 const span=v.xMax-v.xMin,waves=Math.max(frequency(a,v),frequency(b,v));
 if(waves>96||[a,b].some(s=>frequency(s,v)/(s.family==='tangent'?2:1)>64))return {kind:'dense',hits:[]};
 const cuts=[...api.breaks(a),...api.breaks(b)].filter(n=>Number.isFinite(n)&&n>=v.xMin&&n<=v.xMax);
 const kinks=[a,b].filter(s=>['squareRoot','absolute'].includes(s.family)).map(s=>s.h).filter(n=>n>=v.xMin&&n<=v.xMax);
 const edges=[...new Set([v.xMin,...cuts,...kinks,v.xMax])].sort((x,y)=>x-y);
 const holes=new Set(cuts),hits=[];
 const cache=new Map(), slopeCache=new Map();
 function at(x){
  if(cache.has(x))return cache.get(x);
  const A=api.value(a,x),B=api.value(b,x);
  const n=Number.isFinite(A)&&Number.isFinite(B)?{A,B,d:A-B}:null;
  cache.set(x,n);return n;
 }
 const diff=x=>at(x)?.d??null;
 function slope(x){
  if(slopeCache.has(x))return slopeCache.get(x);
  const A=api.slope(a,x),B=api.slope(b,x);
  const d=Number.isFinite(A)&&Number.isFinite(B)?A-B:null;
  slopeCache.set(x,d);return d;
 }
 if(identical(a,b)){
  const candidates=[v.xMin,v.xMax,...edges.slice(0,-1).map((x,i)=>(x+edges[i+1])/2)];
  return {kind:candidates.some(x=>at(x)!==null)?'same':'no-domain',hits:[]};
 }
 function insert(x,allowTolerance=false,bracketed=false){
  if(x===null||!Number.isFinite(x)||holes.has(x))return;
  const n=at(x);
  if(!n)return;
  const permitted=8*Number.EPSILON*Math.max(Math.abs(n.A),Math.abs(n.B),Number.MIN_VALUE);
  // A genuine sign change inside one continuous interval certifies a crossing.
  // Otherwise, only consider roundoff near a located extremum or exact sample equality.
  if(!bracketed&&n.d!==0&&(!allowTolerance||Math.abs(n.d)>permitted))return;
  const tol=Math.max(span*1e-11,Math.abs(x)*Number.EPSILON*16);
  const hit=hits.findIndex(p=>Math.abs(p[0]-x)<=tol);
    let ordinate=n.A+(n.B-n.A)/2;
  const slopeA=api.slope(a,x),slopeB=api.slope(b,x);
  if(Number.isFinite(slopeA)&&Number.isFinite(slopeB)){
   if(Math.abs(slopeA)<Math.abs(slopeB))ordinate=n.A;
   else if(Math.abs(slopeB)<Math.abs(slopeA))ordinate=n.B;
  }
  if(!Number.isFinite(ordinate))return;
  const next=[x,ordinate,Math.abs(n.d)];
  if(hit<0)hits.push(next);
  else if(next[2]<hits[hit][2])hits[hit]=next;
 }
 let shared=0;
  for(const edge of edges){
  insert(edge);
  if(edge!==v.xMin&&edge!==v.xMax||holes.has(edge))continue;
  const n=at(edge),d=slope(edge);
  // Numerical trig at a window endpoint can miss an otherwise exact zero.
  // Accept only when the estimated horizontal correction is a few ULPs.
  if(n&&n.d!==0&&Number.isFinite(d)&&d!==0&&Math.abs(n.d/d)<=Math.max(1,Math.abs(edge),span)*Number.EPSILON*8)insert(edge,false,true);
 }
 for(let i=0;i<edges.length-1;i++){
  const L=edges[i],R=edges[i+1],width=R-L;
  const gap=x=>Math.min(width/4096,Math.max(span*1e-13,Number.EPSILON*Math.max(1,Math.abs(x))*32));
  const lo=holes.has(L)?L+gap(L):L,hi=holes.has(R)?R-gap(R):R;
  if(!(hi>lo))continue;
  const n=Math.max(8,Math.ceil(width/span*Math.max(1300,waves*56)));
  const candidates=[],flat=new Set();
  let last=null;
  for(let j=0;j<=n;j++){
   const x=j===n?hi:lo+(hi-lo)*j/n;
   const y=diff(x),d=slope(x),sample={x,y,d};
   if(last&&last.d!==null&&d!==null&&signDiff(last.d,d)){
    const root=bracket(slope,last.x,x,last.d,d);
    if(root!==null){candidates.push({x:root,y:diff(root),stationary:true});insert(root,true);}
   }
   if(last&&last.y===0&&y===0&&last.d===0&&d===0){
    const middle=(last.x+x)/2;
    if(diff(middle)===0&&slope(middle)===0){flat.add(last.x);flat.add(x);shared++;}
   }
   candidates.push(sample);last=sample;
  }
  candidates.sort((s,t)=>s.x-t.x);
  let previous=null;
  for(const c of candidates){
   if(c.y===null){previous=null;continue;}
   if(!flat.has(c.x)){
    if(c.y===0)insert(c.x);
    else if(c.d===0)insert(c.x,true);
   }
   if(previous&&signDiff(previous.y,c.y)){
    const root=bracket(diff,previous.x,c.x,previous.y,c.y);
    insert(root,false,true);
   }
   previous=c;
  }
 }
 for(let i=hits.length-1;shared&&i>=0;i--){
  // A candidate on a stretch of equality is not an isolated intersection.
  const dx=span*1e-7,x=hits[i][0];
  if((x-dx>=v.xMin&&diff(x-dx)===0&&slope(x-dx)===0)||(x+dx<=v.xMax&&diff(x+dx)===0&&slope(x+dx)===0))hits.splice(i,1);
 }
 hits.sort((p,q)=>p[0]-q[0]);
 return {kind:shared?'overlap':'scan',hits:hits.slice(0,maxHits).map(row=>row.slice(0,2)),limited:hits.length>maxHits};
}
function stateOf(svg){try{return JSON.parse(svg.getAttribute('data-fpl-state'));}catch{return null;}}
function current(){return $('#function-explorer .lab-graph[data-fpl-state]')||$('.lab-graph[data-fpl-state]');}
function makeUI(){
 const panel=el('div','iroc-compare');
 const label=el('label','iroc-compare-toggle');
 const toggle=el('input');toggle.type='checkbox';toggle.id='iroc-compare-enabled';toggle.checked=enabled;
 toggle.setAttribute('aria-controls','iroc-compare-controls');
 label.append(toggle,el('span',null,'Compare a second equation'));panel.append(label);
 const controls=el('div','iroc-compare-controls');controls.id='iroc-compare-controls';controls.hidden=!enabled;
 const form=el('form','iroc-compare-form'), title=el('label',null,'Curve B, g(x) =');
 const field=el('input');field.type='text';field.id='iroc-compare-expression';field.value=applied;
 field.maxLength=500;field.spellcheck=false;field.autocomplete='off';field.setAttribute('aria-describedby','iroc-compare-help iroc-compare-error');title.htmlFor=field.id;
 const row=el('div','iroc-compare-row'),apply=el('button',null,'Plot B');apply.type='submit';row.append(field,apply);form.append(title,row);
 const help=el('p','iroc-compare-help','Use any supported function or a vertical line such as x = 2. Both curves share the graph window and angle unit.');help.id='iroc-compare-help';
 const error=el('p','iroc-compare-error');error.id='iroc-compare-error';error.setAttribute('role','alert');error.hidden=true;
 const legend=el('p','iroc-compare-legend');legend.append(el('span','iroc-compare-a-key','Curve A'),el('span','iroc-compare-b-key','Curve B (dashed)'),el('span','iroc-compare-point-key','Intersections'));
 const status=el('p','iroc-compare-status');status.id='iroc-compare-results';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const resultList=el('ul','iroc-compare-list');resultList.id='iroc-compare-points';resultList.setAttribute('aria-label','Computed intersection coordinates');
 controls.append(form,help,error,legend,status,resultList);panel.append(controls);
 toggle.addEventListener('change',()=>{enabled=toggle.checked;controls.hidden=!enabled;lastKey='';schedule();});
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const svg=current(), s=svg&&stateOf(svg), api=window.FPLIROC;
  if(!s||!api){status.textContent='Curve A is not ready yet. Plot Curve A, then try Plot B again.';return;}
  try{
   const candidate=parse(field.value,s,api);
   parsed=candidate;parsedAngle=s.angleUnit;
   applied=field.value.trim();error.hidden=true;field.removeAttribute('aria-invalid');lastKey='';schedule();
  }catch(err){error.textContent=(err?.message||'Check the second equation.')+' The last valid Curve B is unchanged.';error.hidden=false;field.setAttribute('aria-invalid','true');}
 });
 return {panel,toggle,controls,field,error,status,resultList};
}
function report(result,v){
 let main;
 const {kind,hits,limited}=result;
 const known={
  same:'The curves coincide where both are defined in the displayed x-range.',
  dense:'This x-range contains too many oscillations for a reliable comparison. Zoom in.',
  off:'The vertical line is outside the displayed x-range.',
  excluded:'Curve A is undefined at the vertical line.',
  'no-domain':'No shared defined points were found in the displayed x-range.',
  overlap:'Parts of the curves overlap at sampled points; isolated intersections are listed separately.'
 };
 const xs='x '+rangeLabel(v)+'.';
 if(!hits.length)main=known[kind]||('No intersections detected for '+xs);
 else {
  const outside=hits.filter(([,y])=>y<v.yMin||y>v.yMax).length;
  main=(known[kind]?known[kind]+' ':'')+(limited?'At least ':'')+hits.length+' approximate intersection'+(hits.length===1?'':'s')+' for '+xs;
  if(outside)main+=' '+outside+' outside the visible y-range. Zoom out to reveal them.';
 }
 if(kind==='scan'||kind==='overlap')main+=' A numerical search can miss closely spaced intersections.';
 ui.status.textContent=main;
 ui.resultList.replaceChildren(...hits.map(([x,y])=>el('li',null,'('+fmt(x)+', '+fmt(y)+')')));
 ui.resultList.hidden=!hits.length;
}
function present(svg,a,b,api){
 const v=a.viewport, X=x=>48+(x-v.xMin)*560/(v.xMax-v.xMin),Y=y=>340-(y-v.yMin)*308/(v.yMax-v.yMin);
 const g=svgEl('g',{'data-fpl-compare':'','aria-hidden':'true'});
 const clip=$('defs clipPath',svg)?.id;if(clip)g.setAttribute('clip-path','url(#'+clip+')');
 const pos=n=>n.toFixed(4);
 if(b.vertical){
  if(b.x>=v.xMin&&b.x<=v.xMax){const x=pos(X(b.x));g.append(svgEl('line',{class:'iroc-compare-curve',x1:x,x2:x,y1:32,y2:340,'data-graph-arrow':'both'}));}
 }else{
  const seg=api.segments(b), path=[];let last='';
  for(const [p,q] of seg){
   if(!p||!q||![p.x,p.y,q.x,q.y].every(Number.isFinite))continue;
   const start=pos(X(p.x))+' '+pos(Y(p.y)),end=pos(X(q.x))+' '+pos(Y(q.y));
   if(last!==start)path.push('M'+start);
   path.push('L'+end);last=end;
  }
  if(path.length)g.append(svgEl('path',{class:'iroc-compare-curve','data-graph-arrow':'edge',d:path.join(' ')}));
  const features=b.family==='rationalHole'?[{x:b.h+1/b.k,y:2*b.a+b.b}]:api.features(b);
  for(const f of features){
   if(!Number.isFinite(f.x)||!Number.isFinite(f.y)||f.x<v.xMin||f.x>v.xMax||f.y<v.yMin||f.y>v.yMax)continue;
   g.append(svgEl('circle',{class:'iroc-compare-hole',cx:X(f.x),cy:Y(f.y),r:4}));
  }
 }
 const result=intersections(a,b,v,api);
 for(const [x,y] of result.hits){
  if(y<v.yMin||y>v.yMax)continue;
  const xx=X(x),yy=Y(y),r=5;
  g.append(svgEl('path',{class:'iroc-compare-point',d:'M'+xx+' '+(yy-r)+' l'+r+' '+r+' -'+r+' '+r+' -'+r+' -'+r+' Z'}));
 }
 return {g,result};
}
function repaint(){
 queued=false;
 const field=$('#function-line'), form=field?.closest('form'), svg=current(), api=window.FPLIROC;
 if(!form||!svg||!api)return;
 if(!ui)ui=makeUI();
 if(form.nextElementSibling!==ui.panel)form.after(ui.panel);
 // Tag the single-equation reference controls without changing their saved state.
 const explorer=svg.closest("#function-explorer");
 for(const item of explorer?.querySelectorAll("label.lab-check, .lab-legend > span")??[]){
  if(["Show parent function","Dashed: parent function"].includes(item.textContent.trim())) item.classList.add("iroc-parent-reference");
 }
 const previousGraph=graph;graph=svg;
 if(!enabled){$('[data-fpl-compare]',svg)?.remove();return;}
 const a=stateOf(svg);
 if(!a?.viewport)return;
 const key=JSON.stringify([stateSignature(a),a.viewport,a.angleUnit,applied]);
 if(key===lastKey&&svg===previousGraph&&$('[data-fpl-compare]',svg))return;
 lastKey=key;
 try{
  if(!parsed||parsedAngle!==a.angleUnit){parsed=parse(applied,a,api);parsedAngle=a.angleUnit;}
  const b=parsed.vertical?parsed:{...parsed,viewport:a.viewport,angleUnit:a.angleUnit};
  const {g,result}=present(svg,a,b,api);
  const old=$('[data-fpl-compare]',svg);
  if(old)old.replaceWith(g);else svg.append(g);
  report(result,a.viewport);
 }catch(err){
  ui.status.textContent='The second equation could not be drawn in this graph window.';
  ui.resultList.replaceChildren();
  $('[data-fpl-compare]',svg)?.remove();
 }
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(repaint);}}
 const root=$('#root')||document.body;
 new MutationObserver(records=>{
  if(records.some(r=>!(r.target instanceof Element&&r.target.closest('.iroc-compare,[data-fpl-compare]'))))schedule();
 }).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['data-fpl-state']});
 schedule();
})();
