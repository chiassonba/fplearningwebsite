(() => {
'use strict';
const $ = id => document.getElementById(id);
const PI = Math.PI;
const core = ['box','tri','pyramid','pyramid-rect','pyramid-tri','pyramid-reg','cylinder','cone'];
const advanced = ['cone-oblique','cone-ellipse'];
const extraPyramid = k=>k.startsWith('pyramid-');
const names = {box:'Rectangular prism',tri:'Right triangular prism',pyramid:'Square pyramid','pyramid-rect':'Rectangular pyramid','pyramid-tri':'Right triangular pyramid','pyramid-reg':'Regular polygon pyramid',cylinder:'Cylinder',cone:'Right circular cone','cone-oblique':'Oblique circular cone','cone-ellipse':'Elliptical cone',sphere:'Sphere'};
const polygons={3:'triangular',4:'square',5:'pentagonal',6:'hexagonal',7:'heptagonal',8:'octagonal',9:'nonagonal',10:'decagonal',11:'hendecagonal',12:'dodecagonal'};
const solidName=(k,d)=>k!=='pyramid-reg'?names[k]:polygons[d.n]?(d.n===4?'Square pyramid':'Regular '+polygons[d.n]+' pyramid'):'Regular pyramid with '+d.n+' base sides';
const specs = {
 box:[['a','Base length',8],['b','Base width',5],['h','Perpendicular height',6]],
 tri:[['a','First leg of the base',6],['b','Second leg of the base',8],['h','Prism length',7]],
 pyramid:[['a','Base side',10],['h','Perpendicular height',12]],
 'pyramid-rect':[['a','Base length',12],['b','Base width',8],['h','Perpendicular height',9]],
 'pyramid-tri':[['a','First base leg',9],['b','Second base leg',12],['h','Perpendicular height',8]],
 'pyramid-reg':[['n','Number of base sides',5],['a','Base side',6],['h','Perpendicular height',8]],
 cylinder:[['r','Radius',4],['h','Perpendicular height',9]],
 cone:[['r','Radius',5],['h','Perpendicular height',12]],
 'cone-oblique':[['r','Base radius',7],['h','Perpendicular height',10],['q','Apex offset from the base centre',4]],
 'cone-ellipse':[['r','Ellipse semi-axis a',8],['b','Ellipse semi-axis b',5],['h','Perpendicular height',10]],
 sphere:[['r','Radius',6]]
};
const defaults = Object.fromEntries(Object.entries(specs).map(([k,s])=>[k,Object.fromEntries(s.map(([id,,v])=>[id,v]))]));
const descriptions={
 box:'The two bases match. The four side rectangles wrap around them.',
 tri:'The bases are right triangles. Each side rectangle matches one edge of a triangular base.',
 pyramid:'Four triangular faces fold up around one square base. The slant height runs along a face, not through the centre.',
 'pyramid-rect':'Two pairs of triangles fold around the rectangle. Each pair has its own slant height.',
 'pyramid-tri':'Three triangular faces fold around a right-triangle base. The apex is above the centre of the base’s inscribed circle, giving the three faces equal slant heights.',
 'pyramid-reg':'One triangle folds up from each edge of the regular base. The faces all have the same slant height.',
 cylinder:'The curved side unrolls into a rectangle whose width is one trip around the circular base.',
 cone:'The curved side opens into a sector. Its arc wraps exactly once around the circular base.',
 'cone-oblique':'The tip is offset from the centre. Cut along one straight line from the tip to the rim and unroll the curved side. The base is shown separately at the same scale.',
 'cone-ellipse':'The base has two semi-axes. Cut along one straight line from the tip to the rim and unroll the curved side. The base is shown separately at the same scale.',
 sphere:'A sphere curves in every direction. Flat paper cannot fit it exactly without stretching, tearing or overlapping, even if you cut it into strips. The circle shows a slice through the centre, not an unfolded surface.'
};
const fmt = x => String(Number(x.toFixed(2)));
const product=(...xs)=>xs.map(v=>typeof v==='number'?fmt(v):v).join(' × ');
const eq=(label,x,u,quiz=false)=>{
 const displayed=quiz?globalThis.FPLAnswerRounding.format(x,2):fmt(x);
 return label+(Math.abs(x-Number(displayed))<1e-9?' = ':' ≈ ')+displayed+' '+u;
};
const entries = Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,{...v}]));
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const round4=x=>Number(x.toFixed(4));
const product4=(...xs)=>xs.map(round4).join(' × ');
function pyramidBase(k,{a,b,n}){
 if(k==='pyramid-rect')return {ps:[[0,0],[a,0],[a,b],[0,b]],c:[a/2,b/2]};
 if(k==='pyramid-tri'){
  const rho=(a+b-Math.hypot(a,b))/2;
  return {ps:[[0,0],[a,0],[0,b]],c:[rho,rho]};
 }
 const t=PI/n,radius=a/(2*Math.sin(t));
 return {ps:Array.from({length:n},(_,i)=>[radius*Math.cos(2*i*t-PI/2),radius*Math.sin(2*i*t-PI/2)]),c:[0,0]};
}
function coneDevelopment(k,{r,b,h,q},wantPath=false){
 const A=r,B=k==='cone-ellipse'?b:r,Q=k==='cone-oblique'?q:0;
 const count=720,step=2*PI/count;
 const radius=t=>Math.hypot(A*Math.cos(t)-Q,B*Math.sin(t),h);
 // Cross product of the tip-to-rim vector with its tangent.
 const cross=t=>Math.hypot(h*B*Math.cos(t), h*A*Math.sin(t), A*B-Q*B*Math.cos(t));
 let angle=0,lateral=0,profile=[];
 for(let i=0;i<=count;i++){
  if(wantPath)profile.push([radius(i*step),angle]);
  if(i===count)break;
  const t=(i+.5)*step,c=cross(t);
  angle+=step*c/(radius(t)**2);lateral+=step*c/2;
 }
 return {A,B,Q,lateral,curve:profile.map(([l,t])=>[l*Math.sin(t-angle/2),-l*Math.cos(t-angle/2)])};
}
function measure(k,D,quiz=false) {
 const {a,b,h,r,n}=D;
 const f=fmt;
 let area,volume,areaFormula,volumeFormula,areaWork,volumeWork,base,slant,side,faceHeights,apothem,lateral;
 if(k==='box'){
  base=a*b; area=2*base+2*(a+b)*h; volume=base*h;
  areaFormula='SA = 2(lw + lh + wh)'; volumeFormula='V = (lw)h';
  areaWork=['Add the two bases and the four side rectangles.', 'SA = 2('+product(a,b)+' + '+product(a,h)+' + '+product(b,h)+').'];
  volumeWork=['Multiply the base area by the perpendicular height.', 'V = '+f(base)+' × '+f(h)+'.'];
 } else if(k==='tri'){
  side=Math.hypot(a,b);base=a*b/2; area=2*base+(a+b+side)*h;volume=base*h;
  areaFormula='SA = 2B + (a + b + c)L'; volumeFormula='V = BL';
  areaWork=['The area B of one triangular base is ('+product(a,b)+') ÷ 2 = '+f(base)+'.', 'Add two bases and three rectangles: SA = '+product(2,base)+' + ('+f(a)+' + '+f(b)+' + '+f(side)+') × '+f(h)+'. Use the unrounded hypotenuse if needed.'];
  volumeWork=['Multiply the area of one triangular base by the prism length.', 'V = '+f(base)+' × '+f(h)+'.'];
 } else if(k==='pyramid'){
  base=a*a;slant=Math.hypot(h,a/2);area=base+2*a*slant;volume=base*h/3;
  areaFormula='SA = s² + 4(sℓ ÷ 2)'; volumeFormula='V = s²h ÷ 3';
  areaWork=['The square base contributes '+f(a)+'². Add four triangles, each with base '+f(a)+' and slant height '+f(slant)+'.','SA = '+f(a)+'² + 4('+product(a,slant)+' ÷ 2). Use the unrounded slant height if needed.'];
  volumeWork=['A pyramid has one third the volume of a prism with the same base and perpendicular height.', 'V = ('+product(base,h)+') ÷ 3.'];
 } else if(extraPyramid(k)){
  if(k==='pyramid-rect'){
   base=a*b;
   faceHeights=[Math.hypot(h,b/2),Math.hypot(h,a/2)].map(v=>quiz?round4(v):v);
   area=base+a*faceHeights[0]+b*faceHeights[1];
   areaFormula='SA = lw + lℓₗ + wℓw';
   areaWork=['Add the rectangular base, two triangles along the length, and two along the width.',
    'SA = '+product(a,b)+' + '+product4(a,faceHeights[0])+' + '+product4(b,faceHeights[1])+'.'];
  }else if(k==='pyramid-tri'){
   side=Math.hypot(a,b);base=a*b/2;
   slant=Math.hypot(h,(a+b-side)/2);
   if(quiz){side=round4(side);slant=round4(slant);}
   area=base+(a+b+side)*slant/2;
   areaFormula='SA = ab ÷ 2 + Pℓ ÷ 2';
   areaWork=['The right-triangle base has area ('+product(a,b)+') ÷ 2 = '+fmt(base)+'. Its perimeter P is the sum of its three sides.',
    'The three faces share slant height ℓ. Add their areas: SA = '+fmt(base)+' + ('+fmt(a)+' + '+fmt(b)+' + '+round4(side)+') × '+round4(slant)+' ÷ 2.'];
  }else{
   apothem=a/(2*Math.tan(PI/n));slant=Math.hypot(h,apothem);
   if(quiz){apothem=round4(apothem);slant=round4(slant);}
   const per=n*a;base=per*apothem/2;area=base+per*slant/2;
   areaFormula='SA = Pm ÷ 2 + Pℓ ÷ 2';
   areaWork=['The base splits into '+n+' equal triangles. Its perimeter P is '+product(n,a)+' = '+per+'. Its apothem m is the distance from the centre to the midpoint of an edge.',
    'Add base area and face area: SA = ('+product4(per,apothem)+') ÷ 2 + ('+product4(per,slant)+') ÷ 2.'];
  }
  volume=base*h/3;
  volumeFormula='V = Bh ÷ 3';
  const B=k==='pyramid-reg'?'('+[n*a,round4(apothem)].join(' × ')+') ÷ 2':fmt(base);
  volumeWork=['Multiply the area B of the base by the perpendicular height, then divide by 3.',
   'B = '+B+'. V = B × '+fmt(h)+' ÷ 3.'];
 } else if(k==='cylinder'){
  base=PI*r*r;area=2*base+2*PI*r*h;volume=base*h;
  areaFormula='SA = 2πr² + 2πrh'; volumeFormula='V = πr²h';
  areaWork=['Add two circles and a rectangle. The rectangle’s width is the circumference, 2πr.','SA = 2π('+f(r)+'²) + 2π('+product(r,h)+') = '+f(2*r*(r+h))+'π.'];
  volumeWork=['Multiply the circular base area by the perpendicular height.', 'V = π('+f(r)+'²)('+f(h)+') = '+f(r*r*h)+'π.'];
 } else if(k==='cone'){
  slant=Math.hypot(r,h);area=PI*r*(r+slant);volume=PI*r*r*h/3;
  areaFormula='SA = πr² + πrℓ'; volumeFormula='V = πr²h ÷ 3';
  areaWork=['The base is a circle. The curved side is a sector of radius ℓ with arc length 2πr. Its area is (2πr × ℓ) ÷ 2 = πrℓ.','SA = π('+f(r)+'²) + π('+product(r,slant)+'). Use the unrounded slant height if needed.'];
  volumeWork=['A cone has one third the volume of a cylinder with the same circular base and perpendicular height.', 'V = π('+f(r)+'²)('+f(h)+') ÷ 3.'];
 } else if(advanced.includes(k)){
  const develop=coneDevelopment(k,D), axes=product(develop.A,develop.B);
  base=PI*develop.A*develop.B;
  lateral=quiz?round4(develop.lateral):develop.lateral;
  area=base+lateral;volume=base*h/3;
  areaFormula='SA = base area + curved area';
  volumeFormula=k==='cone-ellipse'?'V = πabh ÷ 3':'V = πr²h ÷ 3';
  areaWork=['The curved side has different slant lengths around the rim. Use its numerically unfolded area, '+round4(lateral)+'.',
   'Add the base: SA = π('+axes+') + '+round4(lateral)+'.'];
  volumeWork=[k==='cone-ellipse'?'Multiply the area of the ellipse, πab, by the perpendicular height.':'The tip’s sideways offset does not change the area of any slice parallel to the base.',
   'V = π('+axes+') × '+fmt(h)+' ÷ 3.'];
 } else {
  area=4*PI*r*r;volume=4*PI*r**3/3;
  areaFormula='SA = 4πr²'; volumeFormula='V = 4πr³ ÷ 3';
  areaWork=['Use the radius, not the diameter.','SA = 4π('+f(r)+'²) = '+f(4*r*r)+'π.'];
  volumeWork=['Cube the radius before multiplying by 4π and dividing by 3.', 'V = 4π('+f(r)+'³) ÷ 3.'];
 }
 return {area,volume,areaFormula,volumeFormula,areaWork,volumeWork,slant,side,faceHeights,apothem,lateral};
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
const ring=(r,z,b=r)=>Array.from({length:64},(_,i)=>[r*Math.cos(i*PI/32),b*Math.sin(i*PI/32),z]);
const average=ps=>[ps.reduce((s,p)=>s+p[0],0)/ps.length,ps.reduce((s,p)=>s+p[1],0)/ps.length];
const centre=ps=>average(ps);
const ellipse=(p,a,b,fill)=>'<ellipse cx="'+coord(p[0])+'" cy="'+coord(p[1])+'" rx="'+coord(a)+'" ry="'+coord(b)+'" '+stroke+' fill="'+fill+'"/>';
function pyramidNet(k,D) {
 const {ps,c}=pyramidBase(k,D);
 return {ps,triangles:ps.map((A,i)=>{
  const B=ps[(i+1)%ps.length],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy);
  const ux=dx/l,uy=dy/l,nx=uy,ny=-ux;
  const along=(c[0]-A[0])*ux+(c[1]-A[1])*uy;
  const flat=Math.hypot(D.h,(c[0]-A[0])*nx+(c[1]-A[1])*ny);
  return [A,B,[A[0]+along*ux+flat*nx,A[1]+along*uy+flat*ny]];
 })};
}
const guide='stroke="#ffd487" stroke-width="2.5" stroke-dasharray="6 4"';
const normal='stroke="#ffd487" stroke-width="2.5"';
function guideLabel(p1,p2,label,off=[8,0],style=guide){
 const [x,y]=average([p1,p2]);
 return line(p1,p2,style)+text([x+off[0],y+off[1]],label,17,'#ffe2a4');
}
function drawNet(k,D,M,lit,joined) {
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
 } else if(extraPyramid(k)){
  const net=pyramidNet(k,D);
  polygon(net.ps,'B',true);
  net.triangles.forEach((t,i)=>polygon(t,net.triangles.length<=8?'S'+(i+1):''));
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
 } else if(advanced.includes(k)){
  const dev=coneDevelopment(k,D,true);
  const curve=[[0,0],...dev.curve];
  const right=Math.max(...curve.map(p=>p[0]));
  const mid=(Math.min(...curve.map(p=>p[1]))+Math.max(...curve.map(p=>p[1])))/2;
  const pos=[right+dev.A*1.45,mid];
  F.push({pts:curve,profile:curve,label:'Side'});
  F.push({pts:[[pos[0]-dev.A,pos[1]-dev.B],[pos[0]+dev.A,pos[1]+dev.B]],oval:[...pos,dev.A,dev.B],base:true,label:'B'});
 } else {
  circle(0,0,r,'',false);
 }
 const map=fit(F.flatMap(f=>f.pts),joined?34:28);
 return F.map(f=>{
  const body=f.circle?circ(map(f.circle),f.circle[2]*map.scale,faceColour(f.base,lit)):
   f.oval?ellipse(map(f.oval),f.oval[2]*map.scale,f.oval[3]*map.scale,faceColour(true,lit)):
   f.profile?'<path d="M '+f.profile.map(p=>coords(map(p))).join(' L ')+' Z" '+stroke+' fill="'+faceColour(false,lit)+'"/>':
   f.sector?'<path d="M '+coords(map([0,0]))+' L '+coords(map(f.sector[2]))+' A '+coord(f.sector[0]*map.scale)+' '+coord(f.sector[0]*map.scale)+' 0 '+(f.sector[1]>PI/2?1:0)+' 1 '+coords(map(f.sector[3]))+' Z" '+stroke+' fill="'+faceColour(false,lit)+'"/>':
   poly(f.pts.map(map),faceColour(f.base,lit));
  const middle=f.profile?f.profile[Math.floor(f.profile.length/2)]:null;
  let where=f.oval?map(f.oval):middle?map([middle[0]*.55,middle[1]*.55]):f.circle?map(f.circle):f.sector?map([0,-f.sector[0]*.56]):map(centre(f.pts));
  if(joined&&!f.base){
   const seam=map([0,joined[0]])[1];
   if(Math.abs(where[1]-seam)<15)where=[where[0],map([0,joined[0]>h/2?joined[0]/2:(joined[0]+h)/2])[1]];
  }
  return body+(f.label?text(where,f.label,16):'');
 }).join('')+(joined?line(map([0,joined[0]]),map([2*(a+b),joined[0]]),guide)+text([210,252],'Dashed seam: no extra face',15,'#ffe2a4'):'')+(k==='sphere'?guideLabel(map([0,0]),map([r,0]),'r',[0,-17],normal)+circ(map([0,0]),3,'#ffd487',''):'');
}
function drawSolid(k,D,M,lit,joined){
 const {a,b,h,r}=D;
 if(k==='sphere'){
  return circ([210,130],94,'#29495e')+
   '<ellipse cx="210" cy="130" rx="94" ry="26" fill="none" stroke="#8ab4cf" stroke-width="2" stroke-dasharray="5 4"/>'+
   guideLabel([210,130],[304,130],'r',[0,-17],normal)+circ([210,130],3,'#ffd487','');
 }
 const tapered=k==='cone'||advanced.includes(k);
 const tilt=tapered?Math.min(1,h/(.7*Math.max(r,k==='cone-ellipse'?b:r)+.45*Math.abs(D.q||0))):1;
 const proj=([x,y,z])=>[x*.83+y*.49,tilt*(x*.25-y*.35)-z];
 let out='',pts=[],edges=[],basePt,topPt,slantPt,radiusPt,joinPt,baseFill=faceColour(true,lit);
 if(k==='cylinder'||k==='cone'||advanced.includes(k)){
  const ellipseB=k==='cone-ellipse'?b:r,Q=k==='cone-oblique'?D.q:0;
  const lower=ring(r,0,ellipseB),upper=k==='cylinder'?ring(r,h):[], apex=[Q,0,h];
  pts=lower.concat(upper, [apex]);const map=fit(pts.map(proj),34);
  const P=(p)=>map(proj(p)), Lo=lower.map(P),Hi=upper.map(P),T=P(apex);
  const min=Lo.reduce((v,p,i)=>p[0]<Lo[v][0]?i:v,0),max=Lo.reduce((v,p,i)=>p[0]>Lo[v][0]?i:v,0);
  const half=(from,to)=>{const z=[];for(let i=from;;i=(i+1)%64){z.push(i);if(i===to)return z;}};
  const a1=half(min,max),a2=half(max,min);
  const front=(average(a1.map(i=>Lo[i]))[1]>average(a2.map(i=>Lo[i]))[1]?a1:a2);
  let body=front.map(i=>Lo[i]).concat(front.slice().reverse().map(i=>Hi[i])).filter(Boolean);
  if(k!=='cylinder'){
   // Projected rim is an affine image of the unit circle. Tangents in that
   // coordinate system give the two true outline generators of the cone.
   const O=P([0,0,0]),U=P([r,0,0]).map((v,i)=>v-O[i]),V=P([0,ellipseB,0]).map((v,i)=>v-O[i]);
   const [x,y]=T.map((v,i)=>v-O[i]),dd=U[0]*V[1]-U[1]*V[0];
   const [a,b]=[(x*V[1]-y*V[0])/dd,(U[0]*y-U[1]*x)/dd];
   const centreAngle=Math.atan2(b,a),halfAngle=Math.acos(1/Math.max(1,Math.hypot(a,b)));
   const start=centreAngle+halfAngle,end=centreAngle+2*PI-halfAngle;
   const farRim=Array.from({length:85},(_,i)=>{
    const t=start+(end-start)*i/84;return P([r*Math.cos(t),ellipseB*Math.sin(t),0]);
   });
   body=[T,...farRim];
  }
  out=poly(Lo,baseFill)+poly(body,faceColour(false,lit));
  if(k==='cylinder')out+=poly(Hi,baseFill);
  basePt=P([Q,0,0]);topPt=T;
  radiusPt=k==='cone'?Lo[front[Math.floor(front.length*.63)]]:Hi[front[Math.floor(front.length*.63)]];
  if(k==='cone'){
   const targetX=T[0]+.78*(Lo[max][0]-T[0]);
   slantPt=front.map(i=>Lo[i]).reduce((best,p)=>Math.abs(p[0]-targetX)<Math.abs(best[0]-targetX)?p:best);
   out+=guideLabel(basePt,radiusPt,'r',[10,-9],normal);
  } else if(k==='cylinder')out+=guideLabel(topPt,radiusPt,'r',[10,-13],normal);
  else if(k==='cone-oblique')out+=guideLabel(P([0,0,0]),P([r,0,0]),'r',[4,13],normal);
  else {
   const O=P([0,0,0]);
   out+=guideLabel(O,P([r,0,0]),'a',[10,-10],normal)+guideLabel(O,P([0,-ellipseB,0]),'b',[-10,-10],normal);
  }
 } else {
  const flat=extraPyramid(k)?pyramidBase(k,D):null, isPyramid=k==='pyramid'||!!flat;
  const bottom=flat?flat.ps:k==='tri'?[[0,0],[a,0],[0,b]]:[[0,0],[a,0],[a,k==='box'?b:a],[0,k==='box'?b:a]];
  const c=flat?flat.c:centre(bottom),B=bottom.map(p=>[...p,0]),T=isPyramid?[[...c,h]]:bottom.map(p=>[...p,h]);
  const map=fit(B.concat(T).map(proj),34),P=p=>map(proj(p));
  const depth=([x,y,z])=>x*.49-y*.83+z*.413;
  edges.push({ps:B,base:true});
  for(let i=0;i<B.length;i++){
   const j=(i+1)%B.length;
   edges.push({ps:isPyramid?[B[i],B[j],T[0]]:[B[i],B[j],T[j],T[i]]});
  }
  if(!isPyramid)edges.push({ps:T,base:true});
  edges.sort((f,g)=>f.ps.reduce((s,p)=>s+depth(p),0)/f.ps.length-g.ps.reduce((s,p)=>s+depth(p),0)/g.ps.length);
  out=edges.map((f,i)=>poly(f.ps.map(P),f.base?baseFill:(i%2?'#365b70':faceColour(false,lit)))).join('');
  basePt=P([...c,0]);topPt=P([...c,h]);
  if(joined){
   const J=bottom.map(p=>P([...p,joined[1]])),edge=J.reduce((right,p)=>p[0]>right[0]?p:right);
   joinPt=P([...c,joined[1]]);
   out+=poly(J,'#ffd48735',guide)+text([edge[0]+12,edge[1]],'J',15,'#ffe2a4')+
    text([210,251],'Hidden shared face J',15,'#ffe2a4');
  }
  if(k==='pyramid')slantPt=P([a,a/2,0]);
 }
 if(slantPt)out+=guideLabel(topPt,slantPt,'ℓ',[15,-8],normal);
 out+=joinPt?guideLabel(topPt,joinPt,'h₁',[-18,0])+guideLabel(joinPt,basePt,'h₂',[-18,0]):guideLabel(topPt,basePt,k==='tri'?'L':'h',[-16,0]);
 return out;
}

let atQuiz=false,exploreShape='box',quizShape='mix',problem=null,lastSignature='',seq=0,netOpen=true,bases=false,familyBag=[],previousFamily='';
const practiceFamilies=['direct','inverse','convert','decide','joined'];
const availableFamilies=()=>practiceFamilies.filter(key=>key!=='joined'||quizShape==='mix'||quizShape==='box');
const metres={mm:.001,cm:.01,m:1};
const precise=n=>String(Number(n.toFixed(8)));
const targets=['area','volume','both'];
const targetLabel={area:'total surface area',volume:'volume',both:'total surface area and volume'};
const choose=a=>a[Math.floor(Math.random()*a.length)];
const integer=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const triples=[[3,4],[5,12],[6,8],[8,15],[9,12],[12,16],[7,24],[10,24],[15,20],[20,21],[12,5],[15,8],[16,12],[21,20]];
function randomDims(k){
 if(k==='box')return {a:integer(4,18),b:integer(3,15),h:integer(3,19)};
 if(k==='cylinder')return {r:integer(3,12),h:integer(5,21)};
 if(k==='sphere')return {r:integer(3,16)};
 if(k==='pyramid-rect'){const a=integer(6,16);return {a,b:choose([4,6,8,10,12,14].filter(v=>v!==a)),h:integer(6,18)};}
 if(k==='pyramid-tri'){const [a,b]=choose(triples);return {a,b,h:integer(6,18)};}
 if(k==='pyramid-reg'){
  const selection=quizShape==='pyramid-reg'?$('sides-choice').value:'mix';
  return {n:selection==='mix'?integer(3,20):Number(selection),a:integer(3,12),h:integer(6,23)};
 }
 if(k==='cone-oblique')return {r:integer(4,11),h:integer(6,16),q:integer(2,9)};
 if(k==='cone-ellipse'){const r=integer(6,14);return {r,b:integer(3,r-1),h:integer(5,18)};}
 const [a,b]=choose(triples);
 if(k==='tri')return {a,b,h:integer(5,22)};
 if(k==='pyramid')return {a:2*a,h:b};
 return {r:a,h:b};
}
function newProblem() {
 const possible=availableFamilies(),selected=$('skill').value;
 let family=selected;
 if(family==='mix'||!possible.includes(family)){
  familyBag=familyBag.filter(k=>possible.includes(k));
  if(!familyBag.length)familyBag=possible.slice();
  const fresh=familyBag.filter(k=>k!==previousFamily);
  family=choose(fresh.length?fresh:familyBag);familyBag.splice(familyBag.indexOf(family),1);
 }
 previousFamily=family;
 let k,d,which,unit,signature,joined,source,converted,correct,context;
 do{
  k=family==='joined'?'box':quizShape==='mix'?choose([...core,...($('extra').checked?['sphere']:[]),...($('advanced').checked?advanced:[])]):quizShape;
  d=randomDims(k);
  const v=$('target').value;which=v==='mix'?choose(targets):v;
  unit=choose(['cm','cm','m','mm']);
  if(family==='inverse'){
   const measurable=['box','cylinder','sphere'].includes(k)?['area','volume']:['volume'];
   which=choose(measurable);if(which==='area'&&k==='cylinder')d.h=integer(4,19);
  }
  if(family==='convert'){
   converted=choose(specs[k].filter(([key])=>key!=='n'))[0];
   source=choose(Object.keys(metres).filter(u=>u!==unit));
  }
  if(family==='decide'){
   const options=[['area','A student wants to cover the entire outside with a thin coat of paint. Which measurement tells them how much outside surface to cover?'],['area','A designer is estimating how much thin wrapping material would cover the entire outside, with no overlap or waste. Which measurement is needed?'],['volume','A mould has this interior shape. Which measurement tells you how much casting material is needed to fill it completely?'],['volume','A model is made from a solid block of resin. Which measurement tells you how much space the resin in the model fills?']];
   [correct,context]=choose(options);
  }
  if(family==='joined'){joined=[integer(3,14),integer(3,14)];d.h=joined[0]+joined[1];which=choose(['area','both']);}
  signature=JSON.stringify([k,d,which,family,context,joined,source,converted]);
 }while(signature===lastSignature);
 lastSignature=signature;
 problem={k,d,which,unit,family,joined,source,converted,correct,context,id:++seq+':'+Date.now()};
 clearAnswers();
}
function active() {return atQuiz?problem:{k:exploreShape,d:entries[exploreShape],which:'both',unit:'cm'};}
function parts(k,d,m,which){
 const xs=specs[k].map(([key,label])=>[label+(key==='r'&&k!=='cone-ellipse'?' r':key==='h'?(k==='tri'?' L':' h'):''),d[key],key==='n'?'count':'length']);
 if(k==='tri'||k==='pyramid-tri')xs.push(['Hypotenuse of the base',m.side]);
 if(m.apothem!==undefined)xs.push(['Base apothem m',m.apothem]);
 if(m.slant!==undefined)xs.push(['Slant height ℓ',m.slant]);
 if(m.faceHeights)xs.push(['Slant height along the length',m.faceHeights[0]],['Slant height along the width',m.faceHeights[1]]);
 if(m.lateral!==undefined&&(!atQuiz||which!=='volume'))xs.push(['Curved side area (numerical)',m.lateral,'area']);
 return xs;
}
function dim(v,unit,type){
 if(type==='count')return String(v);
 const value=round4(v);
 return (Math.abs(v-value)<1e-9?'':'≈ ')+value+' '+unit+(type==='area'?'²':'');
}
const wanted=(part,which)=>which==='both'||part===which;
function study(item,m){
 const {k,d,which,unit,family,joined,converted,source,correct,context}=item,name=solidName(k,d),lu=unit+'²',vu=unit+'³';
 let givens=parts(k,d,m,which).map(([label,v,type])=>[label,dim(v,unit,type)]);
 const reference=['Surface area: '+m.areaFormula,'Volume: '+m.volumeFormula];
 const fields=['area','volume'].filter(key=>wanted(key,which)).map(key=>({
  key,label:key==='area'?'Surface area':'Volume',u:key==='area'?lu:vu,value:m[key],work:m[key+'Work']
 }));
 let prompt='Find the '+targetLabel[which]+' of this '+name.toLowerCase()+'.',formula=fields.map(f=>f.key==='area'?m.areaFormula:m.volumeFormula).join('; ');
 if(family==='convert'){
  const i=specs[k].findIndex(([key])=>key===converted),convertedValue=d[converted]*metres[unit]/metres[source];
  givens[i][1]=precise(convertedValue)+' '+source;
  const step=precise(convertedValue)+' '+source+' = '+precise(d[converted])+' '+unit+'. Convert to a common length unit before squaring or cubing.';
  fields.forEach(f=>{f.work=[step,...f.work];});
  prompt='Dimensions may use different units. Find the '+targetLabel[which]+' of this '+name.toLowerCase()+' in '+(which==='area'?lu:which==='volume'?vu:lu+' and '+vu)+'.';
 }
 if(family==='inverse'){
  const sphere=k==='sphere',area=which==='area',height=sphere?'radius':k==='tri'?'prism length L':'perpendicular height',U=area?lu:vu,val=m[which],part=area?'total surface area':'volume';
  const hasPi=sphere||k==='cylinder'||k.startsWith('cone');
  const accurate=(n,u)=>{
   const third=round4(3*n),delta=Math.abs(3*n-third);
   return Math.abs(n-round4(n))<1e-8?round4(n)+u:delta<1e-7?'('+third+' ÷ 3)'+u:'≈ '+precise(n)+u;
  };
  const exact=hasPi?accurate(val/PI,'π '+U):accurate(val,' '+U);
  const B=k==='tri'||k==='pyramid-tri'?d.a*d.b/2:k==='box'||k==='pyramid-rect'?d.a*d.b:k==='pyramid'?d.a**2:k==='pyramid-reg'?d.n*d.a*m.apothem/2:k==='cone-ellipse'?PI*d.r*d.b:PI*d.r**2;
  const cut=k.startsWith('pyramid')||k.startsWith('cone')?3:1;
  const areaRule=sphere?'r = √(SA ÷ (4π))':k==='box'?'h = (SA − 2lw) ÷ (2(l + w))':'h = (SA − 2πr²) ÷ (2πr)';
  const volRule=sphere?'r = ∛(3V ÷ (4π))':cut===3?'h = 3V ÷ B':(k==='tri'?'L':'h')+' = V ÷ B';
  formula=area?areaRule:volRule;
  givens=specs[k].flatMap(([key,label])=>key==='h'||sphere&&key==='r'?[]:[[label,dim(d[key],unit,key==='n'?'count':'length')]]);
  if(k==='pyramid-reg')givens.push(['Base apothem m',dim(m.apothem,unit,'length')]);
  givens.push([part[0].toUpperCase()+part.slice(1),exact]);
  const substHeight=k==='tri'?'L':'h';
  const substitution=area?sphere?'r = √(('+precise(val/PI)+'π) ÷ (4π)).':k==='box'?'h = ('+fmt(val)+' − 2 × '+product(d.a,d.b)+') ÷ (2 × ('+d.a+' + '+d.b+')).':'h = ('+precise(val/PI)+'π − 2π × '+d.r+'²) ÷ (2π × '+d.r+').':sphere?'r = ∛(3 × '+accurate(val/PI,'π')+' ÷ (4π)).':(cut===3?substHeight+' = 3 × ':substHeight+' = ')+exact+' ÷ '+(k==='pyramid-reg'?'the base area from the given apothem.':'the base area, '+(B%1===0?String(B):precise(B))+' '+lu+'.');
  fields.splice(0,fields.length,{key:'other',label:height[0].toUpperCase()+height.slice(1),u:unit,value:sphere?d.r:d.h,work:[
   'Start with '+m[which+'Formula']+'. Isolate '+(sphere?'r':k==='tri'?'L':'h')+' to get '+formula+'.',
   ...(k==='pyramid-reg'?['Base area B = ('+d.n+' × '+d.a+' × '+round4(m.apothem)+') ÷ 2.']:[]),substitution
  ]});
  prompt='The '+part+' of this '+name.toLowerCase()+' is '+exact.replace(/^≈ /,'approximately ')+'. Find its '+height+' in '+unit+'.';
 }
 if(family==='decide'){
  prompt=context;formula='Surface area measures the outside in square units. Volume measures space in cubic units.';
  fields.splice(0,fields.length,{key:'choice',label:'Measure',u:'',value:correct,work:[correct==='area'?'The material covers the outside, not the interior. Use surface area and report square units.':'The material fills a three-dimensional space. Use volume and report cubic units.']});
 }
 if(family==='joined'){
  const [h1,h2]=joined,shared=d.a*d.b,sa1=2*(shared+(d.a+d.b)*h1),sa2=2*(shared+(d.a+d.b)*h2);
  prompt='Two rectangular prisms are joined along their entire matching '+d.a+' '+unit+' by '+d.b+' '+unit+' faces. Find the exposed surface area'+(which==='both'?' and combined volume':'')+'. Do not count the faces hidden at the join.';
  givens=[['Shared face length',d.a+' '+unit],['Shared face width',d.b+' '+unit],['Upper prism height',h1+' '+unit],['Lower prism height',h2+' '+unit]];
  formula='Exposed SA = SA₁ + SA₂ − 2 × shared face area'+(which==='both'?'; V = V₁ + V₂':'');
  reference.splice(0,reference.length,'Each rectangular prism: '+m.areaFormula,'Joined prisms: '+formula);
  fields.find(f=>f.key==='area').work=['Each inside face has area '+d.a+' × '+d.b+' = '+shared+' '+lu+'. Both are hidden, so subtract two copies.','Exposed SA = '+sa1+' + '+sa2+' − 2('+shared+').'];
  if(which==='both')fields.find(f=>f.key==='volume').work=['Neither prism overlaps the other in volume. Add the two volumes.','V = '+shared+' × '+h1+' + '+shared+' × '+h2+'.'];
 }
 return {fields,prompt,formula,reference,givens};
}
const fieldResult=f=>f.key==='choice'?(f.value==='area'?'Surface area':'Volume'):f.label+(f.value===Number(globalThis.FPLAnswerRounding.format(f.value,2))?' = ':' ≈ ')+globalThis.FPLAnswerRounding.format(f.value,2)+' '+f.u;
function clearAnswers(){
 $('response').reset();$('feedback').replaceChildren();$('worked').open=false;
}
function sliderUI(){
 $('sliders').replaceChildren();
 for(const [key,label] of specs[exploreShape]){
  const el=document.createElement('label');
  const x=document.createElement('input');
  x.type='range';x.min=key==='n'?3:2;x.max=key==='n'?20:22;x.step=1;x.value=entries[exploreShape][key];
  el.append(label+': ');
  const output=document.createElement('output');const units=key==='n'?'':' cm';output.value=x.value+units;
  el.append(output,x);
  x.addEventListener('input',()=>{entries[exploreShape][key]=Number(x.value);output.value=x.value+units;render();});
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
 const item=active(),{k,d,unit,joined}=item,m=measure(k,d,atQuiz), {fields,prompt,reference,givens}=study(item,m);
 const name=solidName(k,d);
 $('solid-name').textContent=name;
 $('givens').innerHTML=givens.map(([label,v])=>'<li>'+escape(label)+': <strong>'+escape(v)+'</strong></li>').join('');
 $('solid-view').innerHTML=drawSolid(k,d,m,bases,joined);
 $('solid-view').setAttribute('aria-label',name+'. '+(joined?'Two rectangular prisms joined on a hidden face. ':'')+givens.map(([label,v])=>label+' '+v).join('. '));
 $('net-view').innerHTML=drawNet(k,d,m,bases,joined);
 $('net-view').setAttribute('aria-label',k==='sphere'?'A circular cross-section through the centre, with radius marked':name+' flat net. '+descriptions[k]);
 $('net-title').textContent=k==='sphere'?'Centre cross-section (not a net)':'Flat net (2D)';
 $('net-toggle').textContent=k==='sphere'?'Show cross-section':'Show flat net';
 $('net-toggle').setAttribute('aria-pressed',String(netOpen));$('net-panel').hidden=!netOpen;
 $('highlight').hidden=k==='sphere';
 $('highlight').setAttribute('aria-pressed',String(bases));
 const note=k==='sphere'?' Radius r runs from the centre to the surface.':
  k==='tri'?' B marks the two bases; S marks the side faces. L is the length between the triangular bases.':
  ['cone','pyramid'].includes(k)?' B marks the base. h is perpendicular height; ℓ is slant height.':
  extraPyramid(k)||advanced.includes(k)?' B marks the base. The dashed h is perpendicular to the base.':
  ' B marks the bases. h is perpendicular height.';
 $('diagram-note').textContent=descriptions[k]+note+(joined?' J marks the seam. h₁ and h₂ are the upper and lower prism heights. The two faces touching there are inside the joined solid, so neither is part of its surface area.':'')+(item.family==='inverse'?' Use the given measurements and formula, not the apparent size of the drawing.':'');
 $('extra-label').hidden=quizShape!=='mix';
 $('advanced-label').hidden=quizShape!=='mix';
 $('sides-label').hidden=quizShape!=='pyramid-reg';
 $('target-wrap').hidden=!['mix','direct','convert'].includes($('skill').value);
 $('skill').querySelector('[value="joined"]').disabled=!availableFamilies().includes('joined');
 $('area-unit').textContent='('+unit+'²)';$('volume-unit').textContent='('+unit+'³)';
 for(const id of ['area','volume','other','choice'])$(id+'-entry').hidden=!fields.some(f=>f.key===id);
 const other=fields.find(f=>f.key==='other');
 $('other-label').textContent=other?.label??'';$('other-unit').textContent=other?'('+other.u+')':'';
 $('prompt').textContent=prompt;
 $('answer-hint').textContent=item.family==='decide'?'Choose what you are measuring. No calculation is needed.':'Enter numbers only. Use the π key on your calculator and round to the nearest hundredth if needed.';
 $('formulae').replaceChildren(...reference.map(value=>Object.assign(document.createElement('li'),{textContent:value})));
 $('area-result').textContent=eq('Surface area',m.area,unit+'²',atQuiz);$('volume-result').textContent=eq('Volume',m.volume,unit+'³',atQuiz);
 $('steps').innerHTML=fields.map(f=>'<section><h3>'+escape(f.label)+'</h3><ol>'+
   [...f.work,fieldResult(f)].map(s=>'<li>'+escape(s)+'</li>').join('')+'</ol></section>').join('');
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
 if(atQuiz){quizShape=$('shape').value;if(!['mix',...availableFamilies()].includes($('skill').value))$('skill').value='mix';familyBag=[];newProblem();}
 else{exploreShape=$('shape').value;sliderUI();}
 render();
});
for(const id of ['skill','target','extra','advanced','sides-choice'])$(id).addEventListener('change',()=>{familyBag=[];newProblem();render();});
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
 const {k,d,id,family}=problem,m=measure(k,d,true),activity=study(problem,m);
 const feedback=$('feedback');feedback.replaceChildren();
 const fields=activity.fields.map(f=>{const input=$(f.key+'-answer'); return {...f,input,submitted:f.key==='choice'?input.value:numeric(input.value)};});
 const incomplete=fields.find(f=>f.key==='choice'?!f.submitted:!Number.isFinite(f.submitted));
 if(incomplete){
  feedback.textContent=incomplete.key==='choice'?'Choose surface area or volume first.':'Enter '+incomplete.label.toLowerCase()+' as a number without units.';
  incomplete.input.focus();return;
 }
 let all=true;
 for(const f of fields){
  const correct=f.key==='choice'?f.submitted===f.value:globalThis.FPLAnswerRounding.matches(f.submitted,f.value,2);
  all&&=correct;
  const row=document.createElement('p');
  row.className=correct?'ok':'retry';
  row.textContent=f.label+(correct?': correct.':': not quite. Try again or open the worked solution.');
  feedback.append(row);
 }
 const answers=fields.map(f=>f.key==='choice'?(f.submitted==='area'?'Surface area':'Volume'):f.label+': '+f.input.value.trim()+' '+f.u).join('; ');
 const correctAnswer=fields.map(fieldResult).join('; ');
 const solution=fields.flatMap(f=>[...f.work,fieldResult(f)]);
 globalThis.FPLTrackCheck?.(family,[id],all,{
  prompt:activity.prompt+' '+activity.givens.map(([label,v])=>label+': '+v).join('; '),
  formula:activity.formula,answer:answers,correctAnswer,solution,
  figure:netOpen?['net-view',k==='sphere'?'figure':'net']:['solid-view','figure']
 });
});
for(let i=3;i<=20;i++)$('sides-choice').add(new Option(String(i),String(i)));
$('shape').value=exploreShape;
sliderUI();render();
})();
