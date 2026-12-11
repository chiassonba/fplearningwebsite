(() => {
'use strict';
const $ = id => document.getElementById(id);
const PI = Math.PI;
const core = ['box','tri','pyramid','cylinder','cone'];
const names = {box:'Rectangular prism',tri:'Right triangular prism',pyramid:'Square pyramid',cylinder:'Cylinder',cone:'Cone',sphere:'Sphere'};
const specs = {
 box:[['a','Base length',8],['b','Base width',5],['h','Perpendicular height',6]],
 tri:[['a','First leg of the base',6],['b','Second leg of the base',8],['h','Prism length',7]],
 pyramid:[['a','Base side',10],['h','Perpendicular height',12]],
 cylinder:[['r','Radius',4],['h','Perpendicular height',9]],
 cone:[['r','Radius',5],['h','Perpendicular height',12]],
 sphere:[['r','Radius',6]]
};
const defaults = Object.fromEntries(Object.entries(specs).map(([k,s])=>[k,Object.fromEntries(s.map(([id,,v])=>[id,v]))]));
const descriptions={
 box:'The two bases match. The four side rectangles wrap around them.',
 tri:'The bases are right triangles. Each side rectangle matches one edge of a triangular base.',
 pyramid:'Four triangular faces fold up around one square base. The slant height runs along a face, not through the centre.',
 cylinder:'The curved side unrolls into a rectangle whose width is one trip around the circular base.',
 cone:'The curved side opens into a sector. Its arc wraps exactly once around the circular base.',
 sphere:'A sphere has no exact flat net. The second diagram shows a slice through the centre, not an unfolded surface.'
};
const fmt = x => String(Number(x.toFixed(2)));
const product=(...xs)=>xs.map(v=>typeof v==='number'?fmt(v):v).join(' × ');
const eq=(label,x,u)=>label+(Math.abs(x-Number(fmt(x)))<1e-9?' = ':' ≈ ')+fmt(x)+' '+u;
const entries = Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,{...v}]));
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function measure(k,{a,b,h,r}) {
 const n=(x)=>fmt(x);
 let area,volume,areaFormula,volumeFormula,areaWork,volumeWork,base,slant,side;
 if(k==='box'){
  base=a*b; area=2*base+2*(a+b)*h; volume=base*h;
  areaFormula='SA = 2(lw + lh + wh)'; volumeFormula='V = (lw)h';
  areaWork=['Add the two bases and the four side rectangles.', 'SA = 2('+product(a,b)+' + '+product(a,h)+' + '+product(b,h)+').'];
  volumeWork=['Multiply the base area by the perpendicular height.', 'V = '+n(base)+' × '+n(h)+'.'];
 } else if(k==='tri'){
  side=Math.hypot(a,b);base=a*b/2; area=2*base+(a+b+side)*h;volume=base*h;
  areaFormula='SA = 2B + (a + b + c)L'; volumeFormula='V = BL';
  areaWork=['The area B of one triangular base is ('+product(a,b)+') ÷ 2 = '+n(base)+'.', 'Add two bases and three rectangles: SA = '+product(2,base)+' + ('+n(a)+' + '+n(b)+' + '+n(side)+') × '+n(h)+'. Use the unrounded hypotenuse if needed.'];
  volumeWork=['Multiply the area of one triangular base by the prism length.', 'V = '+n(base)+' × '+n(h)+'.'];
 } else if(k==='pyramid'){
  base=a*a;slant=Math.hypot(h,a/2);area=base+2*a*slant;volume=base*h/3;
  areaFormula='SA = s² + 4(sℓ ÷ 2)'; volumeFormula='V = s²h ÷ 3';
  areaWork=['The square base contributes '+n(a)+'². Add four triangles, each with base '+n(a)+' and slant height '+n(slant)+'.','SA = '+n(a)+'² + 4('+product(a,slant)+' ÷ 2). Use the unrounded slant height if needed.'];
  volumeWork=['A pyramid has one third the volume of a prism with the same base and perpendicular height.', 'V = ('+product(base,h)+') ÷ 3.'];
 } else if(k==='cylinder'){
  base=PI*r*r;area=2*base+2*PI*r*h;volume=base*h;
  areaFormula='SA = 2πr² + 2πrh'; volumeFormula='V = πr²h';
  areaWork=['Add two circles and a rectangle. The rectangle’s width is the circumference, 2πr.','SA = 2π('+n(r)+'²) + 2π('+product(r,h)+') = '+n(2*r*(r+h))+'π.'];
  volumeWork=['Multiply the circular base area by the perpendicular height.', 'V = π('+n(r)+'²)('+n(h)+') = '+n(r*r*h)+'π.'];
 } else if(k==='cone'){
  slant=Math.hypot(r,h);area=PI*r*(r+slant);volume=PI*r*r*h/3;
  areaFormula='SA = πr² + πrℓ'; volumeFormula='V = πr²h ÷ 3';
  areaWork=['The base is a circle. The curved side is a sector of radius ℓ with arc length 2πr. Its area is (2πr × ℓ) ÷ 2 = πrℓ.','SA = π('+n(r)+'²) + π('+product(r,slant)+'). Use the unrounded slant height if needed.'];
  volumeWork=['A cone has one third the volume of a cylinder with the same circular base and perpendicular height.', 'V = π('+n(r)+'²)('+n(h)+') ÷ 3.'];
 } else {
  area=4*PI*r*r;volume=4*PI*r**3/3;
  areaFormula='SA = 4πr²'; volumeFormula='V = 4πr³ ÷ 3';
  areaWork=['Use the radius, not the diameter.','SA = 4π('+n(r)+'²) = '+n(4*r*r)+'π.'];
  volumeWork=['Cube the radius before multiplying by 4π and dividing by 3.', 'V = 4π('+n(r)+'³) ÷ 3.'];
 }
 return {area,volume,areaFormula,volumeFormula,areaWork,volumeWork,slant,side};
}

// Fit in drawing coordinates, preserving scale. Every side of the net is drawn to the same scale.
function fit(pts,margin=28){
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),[a,b,c,d]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
 const s=Math.min((420-2*margin)/Math.max(.001,b-a),(270-2*margin)/Math.max(.001,d-c));
 const map=([x,y])=>[210+(x-(a+b)/2)*s,135+(y-(c+d)/2)*s];
 map.scale=s;return map;
}
const box=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const circleBox=([x,y],r)=>[[x-r,y-r],[x+r,y+r]];
const coord=x=>Number(x.toFixed(3));
const coords=p=>p.map(coord).join(',');
const faceColour=(base,lit)=>base?(lit?'#936024':'#254b66'):(lit?'#20394f':'#29495e');
const stroke='stroke="#bae1fb" stroke-width="2" stroke-linejoin="round"';
const poly=(ps,fill,style=stroke)=>'<polygon points="'+ps.map(coords).join(' ')+'" '+style+' fill="'+fill+'"/>';
const line=([x,y],[z,w],style=stroke)=>'<line x1="'+coord(x)+'" y1="'+coord(y)+'" x2="'+coord(z)+'" y2="'+coord(w)+'" '+style+'/>';
const circ=([x,y],r,fill,style=stroke)=>'<circle cx="'+coord(x)+'" cy="'+coord(y)+'" r="'+coord(r)+'" fill="'+fill+'" '+style+'/>';
const text=([x,y],s,size=18,colour='#effaff')=>'<text x="'+coord(x)+'" y="'+coord(y)+'" text-anchor="middle" dominant-baseline="middle" fill="'+colour+'" stroke="#0e1c2f" stroke-width="3" paint-order="stroke" font-family="system-ui,sans-serif" font-size="'+size+'" font-weight="700">'+escape(s)+'</text>';
const ring=(r,z)=>Array.from({length:64},(_,i)=>[r*Math.cos(i*PI/32),r*Math.sin(i*PI/32),z]);
const average=ps=>[ps.reduce((s,p)=>s+p[0],0)/ps.length,ps.reduce((s,p)=>s+p[1],0)/ps.length];
const centre=ps=>average(ps);
const guide='stroke="#ffd487" stroke-width="2.5" stroke-dasharray="6 4"';
const normal='stroke="#ffd487" stroke-width="2.5"';
function guideLabel(p1,p2,label,off=[8,0],style=guide){
 const [x,y]=average([p1,p2]);
 return line(p1,p2,style)+text([x+off[0],y+off[1]],label,17,'#ffe2a4');
}
function drawNet(k,D,M,lit) {
 const {a,b,h,r}=D, F=[];
 const polygon=(pts,label,base=false,tag)=>F.push({pts,label,base,tag});
 const circle=(x,y,rad,label,base)=>F.push({pts:circleBox([x,y],rad),circle:[x,y,rad],label,base});
 const strip=(widths,height)=>{let x=0;widths.forEach((w,i)=>{polygon(box(x,0,w,height),'S'+(i+1));x+=w;});};
 if(k==='box'){
  strip([a,b,a,b],h);
  polygon(box(0,-b,a,b),'B1',true);
  polygon(box(0,h,a,b),'B2',true);
 } else if(k==='tri'){
  strip([a,M.side,b],h);
  polygon([[0,0],[a,0],[0,-b]],'B1',true);
  polygon([[0,h],[a,h],[0,h+b]],'B2',true);
 } else if(k==='pyramid'){
  const l=M.slant;
  polygon(box(0,0,a,a),'B',true);
  polygon([[0,0],[a,0],[a/2,-l]],'S1');
  polygon([[a,0],[a,a],[a+l,a/2]],'S2');
  polygon([[a,a],[0,a],[a/2,a+l]],'S3');
  polygon([[0,a],[0,0],[-l,a/2]],'S4');
 } else if(k==='cylinder'){
  const w=2*PI*r;
  polygon(box(0,0,w,h),'Side');
  circle(w/2,-r,r,'B1',true);
  circle(w/2,h+r,r,'B2',true);
 } else if(k==='cone'){
  const l=M.slant, half=PI*r/l;
  const pt=(t)=>[l*Math.sin(t),-l*Math.cos(t)];
  const arc=Array.from({length:81},(_,i)=>pt(-half+2*half*i/80));
  F.push({pts:[[0,0],...arc],label:'Side',sector:[l,half,arc[0],arc.at(-1)]});
  circle(0,-l-r,r,'B',true);
 } else {
  circle(0,0,r,'',false);
 }
 const map=fit(F.flatMap(f=>f.pts));
 return F.map(f=>{
  const body=f.circle?circ(map(f.circle),f.circle[2]*map.scale,faceColour(f.base,lit)):
   f.sector?'<path d="M '+coords(map([0,0]))+' L '+coords(map(f.sector[2]))+' A '+coord(f.sector[0]*map.scale)+' '+coord(f.sector[0]*map.scale)+' 0 '+(f.sector[1]>PI/2?1:0)+' 1 '+coords(map(f.sector[3]))+' Z" '+stroke+' fill="'+faceColour(false,lit)+'"/>':
   poly(f.pts.map(map),faceColour(f.base,lit));
  const where=f.circle?map(f.circle):f.sector?map([0,-f.sector[0]*.56]):map(centre(f.pts));
  return body+(f.label?text(where,f.label,16):'');
 }).join('')+(k==='sphere'?guideLabel(map([0,0]),map([r,0]),'r',[0,-17],normal)+circ(map([0,0]),3,'#ffd487',''):'');
}
function drawSolid(k,D,M,lit){
 const {a,b,h,r}=D;
 if(k==='sphere'){
  return circ([210,130],94,'#29495e')+
   '<ellipse cx="210" cy="130" rx="94" ry="26" fill="none" stroke="#8ab4cf" stroke-width="2" stroke-dasharray="5 4"/>'+
   guideLabel([210,130],[304,130],'r',[0,-17],normal)+circ([210,130],3,'#ffd487','');
 }
 const proj=([x,y,z])=>[x*.83+y*.49,x*.25-y*.35-z];
 let out='',pts=[],edges=[],basePt,topPt,slantPt,radiusPt,baseFill=faceColour(true,lit);
 if(k==='cylinder'||k==='cone'){
  const lower=ring(r,0),upper=k==='cylinder'?ring(r,h):[], apex=[0,0,h];
  pts=lower.concat(upper, [apex]);const map=fit(pts.map(proj),34);
  const P=(p)=>map(proj(p)), Lo=lower.map(P),Hi=upper.map(P),T=P(apex);
  const min=Lo.reduce((v,p,i)=>p[0]<Lo[v][0]?i:v,0),max=Lo.reduce((v,p,i)=>p[0]>Lo[v][0]?i:v,0);
  const half=(from,to)=>{const z=[];for(let i=from;;i=(i+1)%64){z.push(i);if(i===to)return z;}};
  const a1=half(min,max),a2=half(max,min);
  const front=(average(a1.map(i=>Lo[i]))[1]>average(a2.map(i=>Lo[i]))[1]?a1:a2);
  out=poly(Lo,baseFill)+poly(front.map(i=>Lo[i]).concat(k==='cone'?[T]:front.slice().reverse().map(i=>Hi[i])),faceColour(false,lit));
  if(k==='cylinder')out+=poly(Hi,baseFill);
  basePt=P([0,0,0]);topPt=T;
  radiusPt=k==='cone'?Lo[front[Math.floor(front.length*.63)]]:Hi[front[Math.floor(front.length*.63)]];
  if(k==='cone'){
   const targetX=T[0]+.78*(Lo[max][0]-T[0]);
   slantPt=front.map(i=>Lo[i]).reduce((best,p)=>Math.abs(p[0]-targetX)<Math.abs(best[0]-targetX)?p:best);
   out+=guideLabel(basePt,radiusPt,'r',[10,-9],normal);
  } else out+=guideLabel(topPt,radiusPt,'r',[10,-13],normal);
 } else {
  const bottom=k==='tri'?[[0,0],[a,0],[0,b]]:[[0,0],[a,0],[a,k==='box'?b:a],[0,k==='box'?b:a]];
  const c=centre(bottom),B=bottom.map(p=>[...p,0]),T=k==='pyramid'?[[...c,h]]:bottom.map(p=>[...p,h]);
  const map=fit(B.concat(T).map(proj),34),P=p=>map(proj(p));
  const depth=([x,y,z])=>x*.49-y*.83+z*.413;
  edges.push({ps:B,base:true});
  for(let i=0;i<B.length;i++){
   const j=(i+1)%B.length;
   edges.push({ps:k==='pyramid'?[B[i],B[j],T[0]]:[B[i],B[j],T[j],T[i]]});
  }
  if(k!=='pyramid')edges.push({ps:T,base:true});
  edges.sort((f,g)=>f.ps.reduce((s,p)=>s+depth(p),0)/f.ps.length-g.ps.reduce((s,p)=>s+depth(p),0)/g.ps.length);
  out=edges.map((f,i)=>poly(f.ps.map(P),f.base?baseFill:(i%2?'#365b70':faceColour(false,lit)))).join('');
  basePt=P([...c,0]);topPt=P([...c,h]);
  if(k==='pyramid')slantPt=P([a,a/2,0]);
 }
 if(slantPt)out+=guideLabel(topPt,slantPt,'ℓ',[15,-8],normal);
 out+=guideLabel(topPt,basePt,k==='tri'?'L':'h',[-16,0]);
 return out;
}

let atQuiz=false,exploreShape='box',quizShape='mix',problem=null,lastSignature='',seq=0,netOpen=true,bases=false;
const targets=['area','volume','both'];
const targetLabel={area:'total surface area',volume:'volume',both:'total surface area and volume'};
const choose=a=>a[Math.floor(Math.random()*a.length)];
const integer=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const triples=[[3,4],[5,12],[6,8],[8,15],[9,12],[12,16],[7,24],[10,24],[15,20],[20,21],[12,5],[15,8],[16,12],[21,20]];
function randomDims(k){
 if(k==='box')return {a:integer(4,18),b:integer(3,15),h:integer(3,19)};
 if(k==='cylinder')return {r:integer(3,12),h:integer(5,21)};
 if(k==='sphere')return {r:integer(3,16)};
 const [a,b]=choose(triples);
 if(k==='tri')return {a,b,h:integer(5,22)};
 if(k==='pyramid')return {a:2*a,h:b};
 return {r:a,h:b};
}
function newProblem() {
 let k,d,which,unit,signature;
 do{
  k=quizShape==='mix'?choose($('extra').checked?[...core,'sphere']:core):quizShape;
  d=randomDims(k);
  const v=$('target').value;which=v==='mix'?choose(targets):v;
  unit=choose(['cm','cm','m','mm']);
  signature=JSON.stringify([k,d,which]);
 }while(signature===lastSignature);
 lastSignature=signature;
 problem={k,d,which,unit,id:++seq+':'+Date.now()};
 clearAnswers();
}
function active() {return atQuiz?problem:{k:exploreShape,d:entries[exploreShape],which:'both',unit:'cm'};}
function parts(k,d,m){
 const xs=specs[k].map(([key,label])=>[label+(key==='r'?' r':key==='h'?(k==='tri'?' L':' h'):''),d[key]]);
 if(k==='tri')xs.push(['Hypotenuse of the base',m.side]);
 if(m.slant!==undefined)xs.push(['Slant height ℓ',m.slant]);
 return xs;
}
const dim=(v,unit)=> (Math.abs(v-Number(fmt(v)))<1e-9?'':'≈ ')+fmt(v)+' '+unit;
const wanted=(part,which)=>which==='both'||part===which;
function clearAnswers(){
 $('response').reset();$('feedback').replaceChildren();$('worked').open=false;
}
function sliderUI(){
 $('sliders').replaceChildren();
 for(const [key,label] of specs[exploreShape]){
  const el=document.createElement('label');
  const x=document.createElement('input');
  x.type='range';x.min=2;x.max=22;x.step=1;x.value=entries[exploreShape][key];
  el.append(label+': ');
  const output=document.createElement('output');output.value=x.value+' cm';
  el.append(output,x);
  x.addEventListener('input',()=>{entries[exploreShape][key]=Number(x.value);output.value=x.value+' cm';render();});
  $('sliders').append(el);
 }
}
function updateZoom(){
 if(!$('zoom').open)return;
 const copy=$('drawings').cloneNode(true);copy.removeAttribute('id');
 for(const el of copy.querySelectorAll('[id]'))el.removeAttribute('id');
 $('zoom-drawings').replaceChildren(copy);
}
function render(){
 const {k,d,which,unit}=active(),m=measure(k,d), p=parts(k,d,m);
 $('solid-name').textContent=names[k];
 $('givens').innerHTML=p.map(([label,v])=>'<li>'+escape(label)+': <strong>'+dim(v,unit)+'</strong></li>').join('');
 $('solid-view').innerHTML=drawSolid(k,d,m,bases);
 $('solid-view').setAttribute('aria-label',names[k]+'. '+p.map(([label,v])=>label+' '+dim(v,unit)).join('. '));
 $('net-view').innerHTML=drawNet(k,d,m,bases);
 $('net-view').setAttribute('aria-label',k==='sphere'?'A circular cross-section through the centre, with radius marked':names[k]+' flat net. '+descriptions[k]);
 $('net-title').textContent=k==='sphere'?'Centre cross-section (not a net)':'Flat net (2D)';
 $('net-toggle').textContent=k==='sphere'?'Show cross-section':'Show flat net';
 $('net-toggle').setAttribute('aria-pressed',String(netOpen));$('net-panel').hidden=!netOpen;
 $('highlight').hidden=k==='sphere';
 $('highlight').setAttribute('aria-pressed',String(bases));
 const note=k==='sphere'?' Radius r runs from the centre to the surface.':
  k==='tri'?' B marks the two bases; S marks the side faces. L is the length between the triangular bases.':
  ['cone','pyramid'].includes(k)?' B marks the base. h is perpendicular height; ℓ is slant height.':
  ' B marks the bases. h is perpendicular height.';
 $('diagram-note').textContent=descriptions[k]+note;
 $('extra-label').hidden=quizShape!=='mix';
 $('area-unit').textContent='('+unit+'²)';$('volume-unit').textContent='('+unit+'³)';
 $('area-entry').hidden=!wanted('area',which);$('volume-entry').hidden=!wanted('volume',which);
 $('prompt').textContent='Find the '+targetLabel[which]+' of this '+names[k].toLowerCase()+'.';
 $('area-result').textContent=eq('Surface area',m.area,unit+'²');$('volume-result').textContent=eq('Volume',m.volume,unit+'³');
 $('steps').innerHTML=['area','volume'].filter(key=>wanted(key,which)).map(key=>{
  const label=key==='area'?'Surface area':'Volume',u=unit+(key==='area'?'²':'³');
  return '<section><h3>'+label+'</h3><p><strong>'+escape(m[key+'Formula'])+'</strong></p><ol>'+
   [...m[key+'Work'],eq(label,m[key],u)].map(s=>'<li>'+escape(s)+'</li>').join('')+'</ol></section>';
 }).join('');
 updateZoom();
}
function mode(value){
 if(atQuiz===value)return;
 atQuiz=value;
 $('explore').setAttribute('aria-pressed',String(!atQuiz));$('quiz').setAttribute('aria-pressed',String(atQuiz));
 $('shape').options[0].hidden=!atQuiz;
 $('shape').value=atQuiz?quizShape:exploreShape;
 $('explore-controls').hidden=atQuiz;$('results').hidden=atQuiz;$('quiz-options').hidden=!atQuiz;$('practice').hidden=!atQuiz;
 clearAnswers();
 if(atQuiz&&!problem)newProblem();
 if(!atQuiz)sliderUI();
 render();
}
$('explore').addEventListener('click',()=>mode(false));
$('quiz').addEventListener('click',()=>mode(!atQuiz));
$('shape').addEventListener('change',()=>{
 if(atQuiz){quizShape=$('shape').value;newProblem();}
 else{exploreShape=$('shape').value;sliderUI();}
 render();
});
for(const id of ['target','extra'])$(id).addEventListener('change',()=>{newProblem();render();});
$('next').addEventListener('click',()=>{newProblem();render();});
$('net-toggle').addEventListener('click',()=>{netOpen=!netOpen;render();});
$('highlight').addEventListener('click',()=>{bases=!bases;render();});
$('enlarge').addEventListener('click',()=>{$('zoom').showModal();updateZoom();});
function numeric(input){
 const v=input.trim();
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v)?Number(v):NaN;
}
$('response').addEventListener('submit',ev=>{
 ev.preventDefault();
 if(!atQuiz)return;
 const {k,d,which,unit,id}=problem,m=measure(k,d);
 const keys=['area','volume'].filter(key=>wanted(key,which));
 const feedback=$('feedback');feedback.replaceChildren();
 const fields=keys.map(key=>{const input=$(key+'-answer');return {key,input,value:numeric(input.value),label:key==='area'?'Surface area':'Volume',u:unit+(key==='area'?'²':'³')};});
 const incomplete=fields.find(f=>!Number.isFinite(f.value));
 if(incomplete){
  feedback.textContent='Enter '+incomplete.label.toLowerCase()+' as a number without units.';
  incomplete.input.focus();return;
 }
 let all=true;
 for(const f of fields){
  const correct=Math.abs(f.value-m[f.key])<=.005000001;
  all&&=correct;
  const row=document.createElement('p');
  row.className=correct?'ok':'retry';
  row.textContent=f.label+(correct?': correct.':': not quite. Try again or open the worked solution.');
  feedback.append(row);
 }
 const givens=parts(k,d,m).map(([label,v])=>label+': '+dim(v,unit)).join('; ');
 const answers=fields.map(f=>f.label+': '+f.input.value.trim()+' '+f.u).join('; ');
 const correctAnswer=fields.map(f=>eq(f.label,m[f.key],f.u)).join('; ');
 const solution=fields.flatMap(f=>[...m[f.key+'Work'],eq(f.label,m[f.key],f.u)]);
 globalThis.FPLTrackCheck?.('solid-measurement',[id,k,d,which,unit],all,{
  prompt:$('prompt').textContent+' '+givens,
  formula:keys.map(key=>m[key+'Formula']).join('; '),answer:answers,correctAnswer,solution,
  figure:netOpen?['net-view',k==='sphere'?'figure':'net']:['solid-view','figure']
 });
});
$('shape').value=exploreShape;
sliderUI();render();
})();
