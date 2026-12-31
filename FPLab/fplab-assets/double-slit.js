(() => {
'use strict';
const $=id=>document.getElementById(id),N=id=>Number($(id).value);
const {mi,mn,mo,mt,sub,sup,frac,par,num,svgKit}=FPLChem;
const tau=Math.PI*2, rad2deg=180/Math.PI, pi=mi('π'), th=mi('θ'), lam=mi('λ'), L=mi('L'), d=mi('d'), y=mi('y'), K=mi('k');
const delta=mo('Δ'),eq=mo('='),ap=mo('≈'),div=mo('÷'),minus=mo('−'),times=mo('×');
const signed=(x,n=3)=>f(x,n).replace(/^-/, '−');
function f(x,n=3){return Number((Math.abs(x)<.5*10**-n?0:x).toFixed(n)).toLocaleString('en-CA',{maximumFractionDigits:n,useGrouping:false});}
const n=(v,p=8)=>num(Number(v.toPrecision(p)));
const rows=values=>values.map(([k,v])=>{const box=document.createElement('div'),a=document.createElement('dt'),b=document.createElement('dd');a.textContent=k;b.textContent=v;box.append(a,b);return box;});
const math=(...lines)=>lines.map(s=>'<div><math displaystyle="true"><mrow>'+s+'</mrow></math></div>').join('');
const named=(title,...lines)=>'<div class="ds-card"><h3>'+title+'</h3><div class="ds-math">'+math(...lines)+'</div></div>';
const fn=(name,expr)=>mi(name)+par(expr);
const bound=(x,a,b)=>Math.max(a,Math.min(b,x));
function canvas(id){
 const el=$(id),ctx=el.getContext('2d');
 const resize=()=>{
  const {width,height}=el.getBoundingClientRect();
  const ratio=Math.min(2,window.devicePixelRatio||1),w=Math.max(1,Math.round((width-2)*ratio)),h=Math.max(1,Math.round((height-2)*ratio));
  if(el.width!==w||el.height!==h){el.width=w;el.height=h;}
  return {el,ctx,w,h,ratio};
 };
 return {el,ctx,resize};
}
const wave=canvas('wave-canvas'),sumPlot=canvas('wave-sum'),screen=canvas('ds-screen');
let phase=0,frame=0,last=0,kWave=0,playing=false;
const X0=148,X1=461,Y0=161,WAVE=27.5,SEP=4*WAVE;
const upper=Y0-SEP/2,lower=Y0+SEP/2;
const ray=(a,y,b)=>(Math.hypot(a,y-b));
const waveDiff=y=>ray(X1-X0,y,lower)-ray(X1-X0,y,upper);
function wavePoint(){
 let lo=9,hi=Y0;
 const target=kWave*WAVE/2;
 if(kWave===0)return Y0;
 for(let i=0;i<45;i++){const mid=(lo+hi)/2;if(waveDiff(mid)>target)lo=mid;else hi=mid;}
 return (hi+lo)/2;
}
function stroke(ctx,points,c,width=1,dashes=[]){
 ctx.beginPath();ctx.setLineDash(dashes);ctx.strokeStyle=c;ctx.lineWidth=width;
 for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y);
 ctx.stroke();ctx.setLineDash([]);
}
function disk(ctx,x,y,r,fill,line,w=1){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);if(fill){ctx.fillStyle=fill;ctx.fill();}if(line){ctx.strokeStyle=line;ctx.lineWidth=w;ctx.stroke();}
}
function canvasText(ctx,t,x,y,color='#eaf4ff',size=16,align='left'){
 ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui';ctx.textAlign=align;ctx.fillText(t,x,y);
}
function drawWave(){
 const {ctx,w,h}=wave.resize();ctx.setTransform(w/560,0,0,h/320,0,0);
 ctx.fillStyle='#0c192a';ctx.fillRect(0,0,560,320);
 const spot=wavePoint(),ang=Math.atan2(Y0-spot,X1-X0);
 // One coherent plane wave arrives at both openings; these are the same phase fronts as the outgoing arcs.
 ctx.save();ctx.beginPath();ctx.rect(6,9,X0-6,280);ctx.clip();
 ctx.fillStyle='#162839';ctx.fillRect(6,9,X0-6,280);
 for(let j=-7;j<=0;j++)for(const type of [0,1]){
  const x=X0+(j+phase+type*.5)*WAVE;
  if(x<6||x>X0)continue;
  stroke(ctx,[[x,9],[x,289]],type?'#907b55':'#f6d27c',type?1.2:2.5,type?[4,5]:[]);
 }
 ctx.restore();
 stroke(ctx,[[26,42],[105,42]],'#ffe5a1',1.8);
 stroke(ctx,[[96,36],[105,42],[96,48]],'#ffe5a1',1.8);
 stroke(ctx,[[X0,Y0],[X1,Y0]],'#92a6bc',1.2,[4,4]);
 const shades=['#89e6d1','#dbb7ff'];
 ctx.save();ctx.beginPath();ctx.rect(X0,2,X1-X0,295);ctx.clip();
 for(const [i,sy] of [upper,lower].entries()){
  for(let j=-1;j<=16;j++)for(const type of [0,1]){
   const radius=(j+phase+type*.5)*WAVE;
   if(radius<=2)continue;
   ctx.strokeStyle=shades[i];ctx.globalAlpha=type?.54:.85;ctx.lineWidth=type?1.15:1.55;
   ctx.setLineDash(type?[4,5]:[]);
   ctx.beginPath();ctx.arc(X0,sy,radius,-Math.PI/2,Math.PI/2);ctx.stroke();
  }
 }
 ctx.restore();
 const hue=kWave%2?'#f8bf86':'#f9efad';
 // Draw the two selected paths and mark the angle from the centre line.
 stroke(ctx,[[X0,upper],[X1,spot]],'#c5fff0',1.6,[5,4]);
 stroke(ctx,[[X0,lower],[X1,spot]],'#f2d9ff',1.6,[5,4]);
 stroke(ctx,[[X0,Y0],[X1,spot]],hue,1.25,[3,5]);
 const ar=88;
 if(ang>.0001){ctx.beginPath();ctx.arc(X0,Y0,ar,-ang,0);ctx.strokeStyle=hue;ctx.lineWidth=2.7;ctx.stroke();}
 const tx=X0+ar+9,ty=Y0+24;
 ctx.fillStyle='#101f31';ctx.fillRect(tx-5,ty-19,ang>.0001?94:63,24);
 canvasText(ctx,ang>.0001?'θ = '+f(ang*rad2deg,1)+'°':'θ = 0°',tx,ty,hue,17);
 // Cross sections in the regions where the two waves arrive in or out of phase.
 stroke(ctx,[[X0,17],[X0,upper-9]],'#9fb7cb',5);
 stroke(ctx,[[X0,upper+9],[X0,lower-9]],'#9fb7cb',5);
 stroke(ctx,[[X0,lower+9],[X0,293]],'#9fb7cb',5);
 stroke(ctx,[[X1,7],[X1,292]],'#b4c6dc',3);
 for(let i=10;i<290;i+=2){
  const bright=Math.cos(Math.PI*waveDiff(i)/WAVE)**2;
  ctx.fillStyle='rgba(251,238,154,'+(.06+.9*bright)+')';ctx.fillRect(X1+1,i,9,2);
 }
 disk(ctx,X0,upper,5,shades[0]);disk(ctx,X0,lower,5,shades[1]);disk(ctx,X1,spot,7,'#0c192a',hue,2.5);
 const slitTag=(yy,number,colour)=>{
  ctx.fillStyle='#101e30';ctx.fillRect(X0-56,yy-13,49,23);
  canvasText(ctx,'Slit '+number,X0-51,yy+4,colour,14);
 };
 slitTag(upper,1,shades[0]);slitTag(lower,2,shades[1]);
 canvasText(ctx,kWave%2?'Dark fringe':'Bright fringe',X1+14,Math.max(23,spot+5),hue,14);
 canvasText(ctx,'Incoming plane wave',X0/2,312,'#ffe5a1',13,'center');
 canvasText(ctx,'Diffraction and interference',(X0+X1)/2,312,'#c8daee',14,'center');
 canvasText(ctx,'Screen',X1+18,312,'#c8daee',15,'center');
 drawSum();
}
function drawSum(){
 const {ctx,w,h}=sumPlot.resize();ctx.setTransform(w/560,0,0,h/194,0,0);
 ctx.fillStyle='#0c192a';ctx.fillRect(0,0,560,194);
 const spot=wavePoint(),phaseAtSpot=phase-ray(X1-X0,spot,upper)/WAVE;
 const secondPhase=kWave/2;
 const arr=[
  ['Slit 1','#89e6d1',v=>Math.cos(tau*v)],
  ['Slit 2','#dbb7ff',v=>Math.cos(tau*(v-secondPhase))],
  ['Sum','#ffe7a0',v=>Math.cos(tau*v)+Math.cos(tau*(v-secondPhase))]
 ];
 const from=96,to=534,here=(from+to)/2,amp=12;
 for(const [i,[name,col,amplitude]] of arr.entries()){
  const base=37+59*i;
  stroke(ctx,[[from,base],[to,base]],'#6d849a',1,[5,5]);
  const pts=Array.from({length:190},(_,j)=>{
   const x=j/189,t=1.5*(x-.5)+phaseAtSpot;
   return [from+(to-from)*x,base-amp*amplitude(t)];
  });
  stroke(ctx,pts,col,2);
  disk(ctx,here,base-amp*amplitude(phaseAtSpot),4,col,'#0c192a',1);
  canvasText(ctx,name,13,base+6,col,17);
 }
 stroke(ctx,[[here,12],[here,175]],'#d0dfed',1,[3,5]);
 canvasText(ctx,'Selected moment',here,189,'#c8daee',13,'center');
}

function aligned(){
 const a=ray(X1-X0,wavePoint(),upper)/WAVE;
 phase=(a%1+1)%1;
}
function updateWave(){
 kWave=N('wave-spot');aligned();drawWave();
 const spot=wavePoint(), rise=Y0-spot, run=X1-X0, r1=ray(run,spot,upper)/WAVE, r2=ray(run,spot,lower)/WAVE;
 const angle=Math.atan2(rise,run)*rad2deg;
 const trig=[
  [mi('tan')+th,eq+frac(y,L)],
  [th,eq+mi('arctan')+par(frac(n(rise,4),n(run)))],
  ['',ap+n(angle,4)+mo('°')]
 ];
 const halves=[
  [delta,eq+sub(mi('r'),mn(2))+minus+sub(mi('r'),mn(1))],
  ['',ap+par(n(r2,5)+minus+n(r1,5))+lam],
  ['',ap+mn(kWave)+mo('⋅')+frac(lam,mn(2))]
 ];
 const card=(title,steps,note)=>'<div class="ds-card"><h3>'+title+'</h3><math display="block" displaystyle="true"><mtable columnalign="right center left" columnspacing=".23em">'+steps.map(([l,r])=>{
  const split=r.indexOf('</mo>')+5;
  return '<mtr><mtd>'+l+'</mtd><mtd>'+r.slice(0,split)+'</mtd><mtd><mrow>'+r.slice(split)+'</mrow></mtd></mtr>';
 }).join('')+'</mtable></math><p class="ds-note">'+note+'</p></div>';
 $('wave-trig').innerHTML=card('Find angle θ',trig,'Measure θ from the dashed centreline. Both lengths are in diagram units.')+card('Count half-wavelengths',halves,kWave%2?'Odd number of half-wavelengths: dark fringe.':'Even number of half-wavelengths: bright fringe.');

 $('wave-values').replaceChildren(...rows([
  ['Path difference',f(kWave/2,1)+' λ'],
  ['Angle θ in close-up',f(Math.atan2(Y0-wavePoint(),X1-X0)*rad2deg,2)+'°'],
  ['Phase relationship',kWave%2?'Half a cycle apart':'In step']
 ]));
 $('wave-explain').textContent=kWave%2?'The waves are half a cycle out of step here. A crest from one meets a trough from the other and cancels it. Pause at any point: the opposition stays.':'The waves arrive in step here. Crests meet crests and troughs meet troughs. The two waves reinforce each other.';
}
function animate(t){
 frame=0;if(!playing)return;
 if(last)phase=(phase+Math.min(.07,(t-last)/1000)*.82)%1;
 last=t;drawWave();frame=requestAnimationFrame(animate);
}
function pause(play){
 playing=play;$('wave-toggle').textContent=playing?'Pause waves':'Play waves';$('wave-toggle').setAttribute('aria-pressed',String(playing));
 if(playing&&!frame){last=0;frame=requestAnimationFrame(animate);}
 if(!playing&&frame){cancelAnimationFrame(frame);frame=0;}
}
$('wave-toggle').addEventListener('click',()=>pause(!playing));
$('wave-step').addEventListener('click',()=>{pause(false);phase=(phase+.125)%1;drawWave();});
$('wave-spot').addEventListener('change',updateWave);
$('wave-align').addEventListener('click',()=>{pause(false);aligned();drawWave();});
updateWave();new ResizeObserver(drawWave).observe(wave.el);new ResizeObserver(drawSum).observe(sumPlot.el);
let selected=0, log=[],activeProbe=null;
const solution=$('ds-solution'),revealedProbes=new Set();
const probeKey=(q,c)=>[c.lambda,c.sep,c.L,q.y.toPrecision(13)].join('|');
function paintReveal(){
 const revealed=revealedProbes.has(activeProbe);
 $('ds-reveal-state').textContent=revealed?'Revealed':'Not Revealed';
 solution.dataset.solutionRevealed=String(revealed);
}
function rememberReveal(){
 if(solution.open&&activeProbe!==null)revealedProbes.add(activeProbe);
 paintReveal();
}
solution.addEventListener('toggle',rememberReveal);
function syncReveal(q,c){
 const key=probeKey(q,c);
 if(key!==activeProbe){
  if(solution.open&&activeProbe!==null)revealedProbes.add(activeProbe);
  solution.open=false;
  activeProbe=key;
 }
 paintReveal();
}
const cfg=()=>({lambda:N('ds-lambda')*1e-9,sep:N('ds-sep')/1000,L:N('ds-dist'),span:N('ds-zoom')/1000});
const theta=(y,c)=>Math.atan2(y,c.L);
const phaseK=(y,c)=>2*c.sep*Math.sin(theta(y,c))/c.lambda;
const fringeY=(k,c)=>c.L*Math.tan(Math.asin(k*c.lambda/(2*c.sep)));
const kMax=c=>Math.floor(phaseK(c.span,c)+1e-9);
const odd=k=>Math.abs(k)%2===1;
function read(yy,c){
 const angle=theta(yy,c),path=c.sep*Math.sin(angle),steps=2*path/c.lambda,k=Math.round(steps);
 const fringe=Math.abs(steps-k)<1e-6;
 return {y:yy,angle,path,steps,k,fringe,type:fringe?(odd(k)?'Dark minimum':k?'Bright maximum':'Central bright maximum'):'Between fringes',I:Math.cos(Math.PI*path/c.lambda)**2};
}
function xScale(w,r){const left=25*r,right=w-25*r;return {left,right,p:x=>left+(x+1)*(right-left)/2,invert:v=>2*(v-left)/(right-left)-1};}
function drawScreen(){
 const {ctx,w,h,ratio}=screen.resize(),c=cfg(),{left,right,p}=xScale(w,ratio),top=11*ratio,strip=51*ratio,chartTop=76*ratio,chartBottom=h-25*ratio;
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0c192a';ctx.fillRect(0,0,w,h);
 const sample=x=>Math.cos(Math.PI*phaseK(x*c.span,c)/2)**2;
 for(let i=Math.ceil(left);i<right;i++){
  const x=2*(i-left)/(right-left)-1,I=sample(x);
  ctx.fillStyle='rgb('+Math.round(12+238*I)+','+Math.round(20+214*I)+','+Math.round(30+133*I)+')';ctx.fillRect(i,top,1,strip);
 }
 for(const fraction of [0,.5,1]){
  const y=chartBottom-fraction*(chartBottom-chartTop);
  stroke(ctx,[[left,y],[right,y]],'#597086',Math.max(.5,ratio*.65));
 }
 const coords=[];for(let i=0;i<=Math.floor(right-left);i++){const z=2*i/(right-left)-1;coords.push([left+i,chartBottom-sample(z)*(chartBottom-chartTop)]);}
 stroke(ctx,coords,'#a0efda',1.6*ratio);
 const centre=p(0),sx=p(selected/c.span);
 stroke(ctx,[[centre,top],[centre,chartBottom]],'#e8f3fb',ratio,[3*ratio,5*ratio]);
 stroke(ctx,[[sx,top],[sx,chartBottom]],'#ffbd89',2*ratio);
 disk(ctx,sx,chartBottom-read(selected,c).I*(chartBottom-chartTop),3*ratio,'#ffbd89','#1a2532',ratio);
 for(const frac of [-1,-.5,0,.5,1])canvasText(ctx,signed(frac*c.span*1000,1),p(frac),h-8*ratio,'#d7e4f5',11*ratio,'center');
 canvasText(ctx,'1',left-7*ratio,chartTop+4*ratio,'#d7e4f5',10*ratio,'right');canvasText(ctx,'0',left-7*ratio,chartBottom+4*ratio,'#d7e4f5',10*ratio,'right');
}
function drawGeometry(q,c,{svg=$('ds-geometry'),showAngle=true,showY=true,showL=true}={}){
 const {add,line,label}=svgKit(svg);
 const ox=106,oy=113,sp=419,slit=30;
 const multiplier=10;
 const ang=q.angle===0?0:Math.sign(q.angle)*Math.atan(Math.abs(q.y)/c.L*multiplier+.19);
 const dy=bound(-Math.tan(ang)*(sp-ox),-84,84);const py=oy+dy;
 const sign=Math.sign(dy);
 line(ox,18,ox,70,'#a2b5ca',3);line(ox,80,ox,143,'#a2b5ca',3);line(ox,153,ox,205,'#a2b5ca',3);
 line(sp,18,sp,205,'#b9cee4',3);
 line(ox,oy,sp,oy,'#8ca9c2',1.4,'5 5');
 line(ox,oy-slit,sp,py,'#82f0d1',1.8);
 line(ox,oy+slit,sp,py,'#debaff',1.8);
 line(ox,oy,sp,py,'#ffe6a6',1.7,'5 4');
 const a=Math.atan2(dy,sp-ox),rr=72;
 if(sign){
  const xx=ox+rr*Math.cos(a),yy=oy+rr*Math.sin(a);
  add('path',{d:'M '+(ox+rr)+' '+oy+' A '+rr+' '+rr+' 0 0 '+(sign>0?1:0)+' '+xx+' '+yy,stroke:'#ffe6a6','stroke-width':2,fill:'none'});
 }
 label(203,sign<0?oy-16:oy+24,showAngle?'θ = '+signed(q.angle*rad2deg,5)+'°':'θ','start',{'font-size':17,fill:'#ffe6a6'});
 line(80,oy-slit,80,oy+slit,'#c8dbec',1.3);
 line(74,oy-slit,86,oy-slit,'#c8dbec');line(74,oy+slit,86,oy+slit,'#c8dbec');
 label(72,oy-5,'d','end',{'font-size':21});label(72,oy+15,f(c.sep*1000,2)+' mm','end',{'font-size':14});
 line(ox,218,sp,218,'#afc9de');line(ox,211,ox,225,'#afc9de');line(sp,211,sp,225,'#afc9de');label((ox+sp)/2,214,showL?'L = '+f(c.L,2)+' m':'L','middle',{'font-size':16});
 line(sp+24,oy,sp+24,py,'#ffbd89',1.3);if(sign){line(sp+18,oy,sp+30,oy,'#ffbd89');line(sp+18,py,sp+30,py,'#ffbd89');}
 label(sp+31,(py+oy)/2+4,'y','start',{'font-size':19,fill:'#ffbd89'});if(showY)label(sp+31,(py+oy)/2+22,signed(q.y*1000,3)+' mm','start',{'font-size':12,fill:'#ffbd89'});
 add('circle',{cx:sp,cy:py,r:5,fill:'#ffbd89'});
 svg.setAttribute('aria-label','Slit separation '+f(c.sep*1000,2)+ ' millimetres'+(showL?', screen distance '+f(c.L,2)+' metres':'')+(showY?', displacement '+signed(q.y*1000,3)+' millimetres':', screen displacement unknown')+(showAngle?', angle '+signed(q.angle*rad2deg,5)+' degrees.':', angle to the centre line marked theta.'));
}
function work(q,c){
 const ftheta=fn('arctan',frac(y,L)), fpath=d+fn('sin',th), inv=fn('arcsin',frac(K+lam,mn(2)+d));
 const geom=n(q.angle*rad2deg)+mo('°');
 const lambdaGuess=q.fringe&&q.k!==0?ap+n(Math.abs(2*q.path/q.k)*1e9)+mt(' nm'):'';
 $('ds-work').innerHTML=math(th+eq+ftheta,eq+fn('arctan',frac(n(q.y)+mt(' m'),n(c.L)+mt(' m'))),ap+geom,delta+eq+fpath,ap+n(q.path*1e9)+mt(' nm'),frac(delta,lam)+eq+n(q.steps/2),...(lambdaGuess?[lam+eq+frac(mn(2)+delta,K),lambdaGuess]:[]));
 const s=q.y/c.L,as=Math.abs(s-q.angle);
 const pitch=c.L*c.lambda/c.sep;
 $('ds-approx').textContent='Small-angle model: bright-to-bright spacing ≈ '+f(pitch*1000,4)+' mm; bright-to-adjacent-dark ≈ '+f(pitch*500,4)+' mm. At the probe, the small-angle estimate differs from the exact geometric angle by '+f(as*rad2deg,7)+'°.';
 const rp=Math.hypot(c.L,q.y+c.sep/2),rm=Math.hypot(c.L,q.y-c.sep/2);
 const exact=2*q.y*c.sep/(rp+rm);
 const rBottom=sub(mi('r'),mt('bottom')),rTop=sub(mi('r'),mt('top'));
 const square=t=>sup(t,mn(2)), offset=frac(d,mn(2));
 const distance=(op)=>'<msqrt><mrow>'+square(L)+mo('+')+square(par(y+op+offset))+'</mrow></msqrt>';
 $('ds-exact').innerHTML=math(rBottom+eq+distance(mo('+')),rTop+eq+distance(minus),
  delta+eq+rBottom+minus+rTop,eq+frac(mn(2)+y+d,rBottom+mo('+')+rTop),ap+n(exact*1e9)+mt(' nm'));
}
function setProbe(y,wantSnap=null){
 const c=cfg(),snap=wantSnap??($('ds-snap').value==='fringe');
 selected=bound(y,-c.span,c.span);
 if(snap)selected=fringeY(bound(Math.round(phaseK(selected,c)),-kMax(c),kMax(c)),c);
 display();
}
function goK(k){
 const c=cfg(),lim=kMax(c);
 if(!$('ds-snap').matches('select'))return;
 setProbe(fringeY(bound(k,-lim,lim),c),true);
}
function table(c){
 const lim=kMax(c),near=bound(Math.round(phaseK(selected,c)),-lim,lim);
 const first=Math.max(-lim,near-24),last=Math.min(lim,near+24);
 const tbody=$('ds-fringes');
 const tableKey=[c.lambda,c.sep,c.L,c.span,first,last].join('|');
 if(tbody.dataset.key!==tableKey){
  tbody.dataset.key=tableKey;tbody.replaceChildren();
  for(let k=first;k<=last;k++){
   const pos=fringeY(k,c),tr=document.createElement('tr'),head=document.createElement('td'),btn=document.createElement('button');
   btn.type='button';btn.textContent=signed(k,0);btn.dataset.order=k;
   btn.setAttribute('aria-label','Select '+(odd(k)?'dark':'bright')+' half step '+k);
   btn.addEventListener('click',()=>goK(k));head.append(btn);tr.append(head);tr.dataset.order=k;
   for(const value of [odd(k)?'Dark':k?'Bright':'Central bright',signed(pos*1000,4)]){
    const td=document.createElement('td');td.textContent=value;tr.append(td);
   }tbody.append(tr);
  }
 }
 for(const row of tbody.rows)row.setAttribute('aria-current',String(Number(row.dataset.order)===near&&Math.abs(phaseK(selected,c)-near)<1e-6));
}
function display(){
 const c=cfg(),q=read(selected,c),lim=kMax(c),near=Math.round(q.steps);syncReveal(q,c);
 $('ds-lambda-out').value=N('ds-lambda')+' nm';
 $('ds-sep-out').value=f(N('ds-sep'),2)+' mm';
 $('ds-dist-out').value=f(c.L,2)+' m';
 $('ds-readout').replaceChildren(...rows([
  ['Fringe',q.type],['Ruler y',signed(q.y*1000,4)+' mm'],['Relative intensity',f(q.I*100,2)+'%']
 ]));
 $('ds-prev').disabled=near<=-lim;$('ds-next').disabled=near>=lim;
 drawScreen();drawGeometry(q,c);work(q,c);table(c);
 $('ds-status').textContent=lim>115?'Too many fringes to resolve on this wide ruler. Zoom in to measure them.':lim===0?'Only the centre is inside this span. Zoom out to reach the next fringe.':'';
}
function moveProbe(step){
 const c=cfg(),near=phaseK(selected,c),round=Math.round(near),on=Math.abs(near-round)<1e-6;
 goK(on?round+step:step<0?Math.floor(near):Math.ceil(near));
}
for(const id of ['ds-lambda','ds-sep','ds-dist','ds-zoom','ds-snap'])$(id).addEventListener('input',()=>setProbe(selected));
$('ds-prev').addEventListener('click',()=>moveProbe(-1));$('ds-next').addEventListener('click',()=>moveProbe(1));
$('ds-centre').addEventListener('click',()=>setProbe(0));
screen.el.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;
 const {left,width}=screen.el.getBoundingClientRect(),{invert}=xScale(screen.el.width,Math.min(2,window.devicePixelRatio||1));
 const at=invert((e.clientX-left)/width*screen.el.width);
 setProbe(bound(at,-1,1)*cfg().span);
});
screen.el.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveProbe(e.key==='ArrowLeft'?-1:1);}
 if(e.key==='Home'){e.preventDefault();setProbe(0);}
});
function drawLog(){
 const t=$('ds-log');t.replaceChildren();
 log.forEach(({q,c,solution_revealed},i)=>{
  const row=document.createElement('tr');row.dataset.solutionRevealed=String(solution_revealed);
  for(const value of [i+1,q.type,signed(q.y*1000,4),solution_revealed?signed(q.angle*rad2deg,5):'Not shown',f(c.lambda*1e9,1),f(c.sep*1000,2),f(c.L,2),solution_revealed?'Revealed':'Not Revealed']){
   const el=document.createElement('td');el.textContent=value;row.append(el);
  }t.append(row);
 });
 const a=log.at(-2),b=log.at(-1);
 $('ds-pair').textContent=!a?'Record two readings to measure a spacing.':
 ['lambda','sep','L'].some(k=>a.c[k]!==b.c[k])?'The last two readings used different bench settings, so they are not a fringe spacing.':
 'Last two readings: '+f(Math.abs(a.q.y-b.q.y)*1000,4)+' mm apart.'+(a.solution_revealed&&b.solution_revealed?' Angular separation: '+f(Math.abs(a.q.angle-b.q.angle)*rad2deg,5)+'°.':'');
}
$('ds-save').addEventListener('click',()=>{
 const c=cfg(),q=read(selected,c),key=probeKey(q,c);rememberReveal();
 const exposed=revealedProbes.has(key);
 log.push({c,q,solution_revealed:exposed});if(log.length>80)log.shift();$('ds-log-detail').open=true;drawLog();
 const y=signed(q.y*1000,4)+' mm', angle=signed(q.angle*rad2deg,5)+'°', delta=signed(q.path*1e9,4)+' nm';
 globalThis.FPLTrackCheck?.('measurement',key,null,{
  prompt:'Double-slit screen reading: wavelength '+f(c.lambda*1e9,1)+' nm; slit separation '+f(c.sep*1000,2)+' mm; screen distance '+f(c.L,2)+' m.',
  answer:y+' from centre; '+q.type,correctAnswer:'',
  solution:['Angle from centre: '+angle,'Path difference: '+delta],
  solutionRevealed:exposed,figure:['ds-geometry','figure']
 });
});
$('ds-clear').addEventListener('click',()=>{log=[];drawLog();});
$('ds-reset').addEventListener('click',()=>{
 for(const [id,v] of Object.entries({'ds-lambda':633,'ds-sep':.25,'ds-dist':1.5,'ds-zoom':15,'ds-snap':'fringe'}))$(id).value=v;
 setProbe(0);
});
$('ds-formulas').innerHTML=[
 named('Bright: constructive',delta+eq+mi('m')+lam,mi('m')+eq+mt('… −2, −1, 0, 1, 2 …')),
 named('Dark: destructive',delta+eq+par(mi('m')+mo('+')+frac(mn(1),mn(2)))+lam,mi('m')+eq+mt('… −2, −1, 0, 1, 2 …')),
 named('Adjacent bright or dark points',delta+eq+frac(K+lam,mn(2)),delta+mi('φ')+eq+frac(mn(2)+pi+delta,lam)+eq+K+pi,mt('Even k: bright. Odd k: dark.')),
 named('Relative intensity',frac(mi('I'),sub(mi('I'),mt('max')))+eq+sup(mi('cos'),mn(2))+par(frac(pi+delta,lam)),mt('Equal-strength slits give zero at each dark minimum.')),
 named('Predict where a fringe lands',th+eq+fn('arcsin',frac(K+lam,mn(2)+d)),y+eq+L+fn('tan',th),sub(mi('s'),mt('bright to bright'))+ap+frac(lam+L,d))
].join('');
drawLog();setProbe(0);new ResizeObserver(drawScreen).observe(screen.el);
const conceptQuestions=[
 ['The two waves reach a spot in phase. What do the waves produce there?', ['A bright maximum','A dark minimum','No interference'],0,'The crests and troughs arrive together. Their amplitudes add, producing constructive interference.'],
 ['The path difference is half a wavelength. What appears at that spot?', ['A bright maximum','A dark minimum','The central bright maximum'],1,'Half a wavelength gives a phase difference of half a cycle. A crest meets a trough and the two equal waves cancel.'],
 ['What is the path difference at the central bright maximum?', ['One wavelength','Half a wavelength','Zero'],2,'The centre is equally far from both slits, so the two paths have the same length.'],
 ['Which pair are neighbours along the screen, moving away from the centre?', ['The centre and the first off-centre bright fringe','The first dark and first off-centre bright fringes','The first and second dark fringes'],1,'Bright and dark fringes alternate. The first dark fringe lies between the centre and the first off-centre bright fringe.'],
 ['If you increase the wavelength while keeping the slit separation and screen distance fixed, what happens to the fringe spacing near the centre?', ['It gets larger','It gets smaller','It stays the same'],0,'Close to the centre, the bright-to-bright spacing is approximately the wavelength times the screen distance divided by the slit separation.'],
 ['What is the path difference at the second dark fringe from the centre?', ['One half of a wavelength','One wavelength','One and a half wavelengths'],2,'The first dark fringe occurs at half a wavelength. The next dark fringe is one full wavelength farther in path difference, at one and a half wavelengths.'],
 ['Which change makes nearby fringes closer together, if the other settings stay fixed?', ['Use a shorter screen distance','Use a longer wavelength','Move the slits closer together'],0,'Near the centre, spacing is proportional to screen distance and wavelength, and inversely proportional to slit separation.']
];
const choose=xs=>xs[Math.floor(Math.random()*xs.length)];
const shuffled=input=>{
 const out=input.slice();
 for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
};
const ordinals=['','first','second','third','fourth','fifth'];
const phi=fn('arcsin',frac(delta,d)), screenY=L+fn('tan',th), m=mi('m');
const brightPath=m+lam,darkPath=par(m+mo('−')+frac(mn(1),mn(2)))+lam;
const references=math(delta+eq+brightPath,delta+eq+darkPath,th+eq+phi,y+eq+screenY);
const qWork=$('dsq-details'),qAngle=$('dsq-geometry');
const modes=['concept','angle','position','concept','angle','position'];
let quizDeck=[],quizProblem,quizChecked=false,quizExposed=false,lastConcept=-1,lastCalculation='';
const configForQuiz=(wave,separation,distance)=>({lambda:wave*1e-9,sep:separation/1000,L:distance});
function conceptProblem(){
 let idx=choose(conceptQuestions.map((_,i)=>i).filter(i=>i!==lastConcept));
 lastConcept=idx;
 const [prompt,choices,index,explanation]=conceptQuestions[idx];
 const context=configForQuiz(600,.24,1.5);
 const q=read(fringeY(3,context),context);
 return {prompt,choices:shuffled(choices),expected:choices[index],explanation,math:[],steps:[explanation],context,q,kind:'concept'};
}
function calculation(kind){
 let wave,separation,distance,order,bright,signature;
 do{
  wave=choose([450,500,540,600,650]);separation=choose([.05,.08,.10,.12,.16,.20,.24,.30]);distance=choose([1,1.2,1.5,1.75,2]);
  order=choose([1,2,3,4,5]);bright=choose([true,false]);signature=[kind,wave,separation,distance,order,bright].join(':');
 }while(lastCalculation===signature);
 lastCalculation=signature;
 const context=configForQuiz(wave,separation,distance);
 const multiple=bright?order:order-.5, k=2*multiple, q=read(fringeY(k,context),context);
 const angle=q.angle*rad2deg,angleMrad=q.angle*1000,mm=q.y*1000,sepNm=separation*1e6,pathNm=multiple*wave,isAngle=kind==='angle';
 const type=bright?'bright fringe':'dark fringe';
 const start='Light of wavelength '+wave+' nm passes through slits '+f(separation,2)+' mm apart. ';
 const question='Find '+(isAngle?'the angle from the centre line (milliradians)':'the distance from the central maximum on a screen '+f(distance,2)+' m away (mm)')+' for the '+ordinals[order]+' '+type+' on the positive side'+(bright?', not counting the central maximum':'')+'.';
 const prompt=start+question;
 const {format}=globalThis.FPLAnswerRounding;
 const angleText=format(angleMrad,1),posText=format(mm,2);
 const rule=bright?brightPath:darkPath;
 const mathSteps=[
  delta+eq+rule,
  eq+par(n(multiple))+par(n(wave)+mt(' nm')),
  eq+n(pathNm)+mt(' nm'),
  d+eq+n(separation)+mt(' mm'),
  eq+n(sepNm)+mt(' nm'),
  th+eq+phi,
  eq+fn('arcsin',frac(n(pathNm)+mt(' nm'),n(sepNm)+mt(' nm'))),
  ap+(isAngle?n(q.angle,8)+mt(' rad'):n(angle,8)+mo('°'))
 ];
 if(isAngle)mathSteps.push(eq+par(n(q.angle,8)+mt(' rad'))+times+frac(n(1000)+mt(' mrad'),mt('rad')),ap+mn(angleText)+mt(' mrad'));
 if(!isAngle)mathSteps.push(y+eq+screenY,eq+par(n(distance)+mt(' m'))+fn('tan',n(angle,8)+mo('°')),ap+mn(posText)+mt(' mm'));
 const steps=[
  'Δ = '+(bright?'mλ':'(m − 0.5)λ'),
  '= ('+multiple+')('+wave+' nm)',
  '= '+pathNm+' nm',
  'd = '+separation+' mm',
  '= '+sepNm+' nm',
  'θ = arcsin(Δ/d)',
  '= arcsin(('+pathNm+' nm)/('+sepNm+' nm))',
  isAngle?'≈ '+q.angle.toPrecision(8)+' rad':'≈ '+angle.toPrecision(8)+'°'
 ];
 if(isAngle)steps.push('Multiply the unrounded angle in radians by 1,000 to convert to milliradians.','≈ '+angleText+' mrad');
 if(!isAngle)steps.push('y = L tan(θ)','= ('+distance+' m) tan('+angle.toPrecision(8)+'°)','≈ '+posText+' mm');
 return {kind,prompt,context,q,expected:isAngle?angleMrad:mm,precision:isAngle?1:2,unit:isAngle?'mrad':'mm',
  expectedText:isAngle?angleText+' mrad':posText+' mm',math:mathSteps,steps,
  explanation:'This is '+multiple+' wavelength'+(multiple===1?'':'s')+' of path difference. '+(bright?'The waves reinforce.':'The waves cancel.')};
}
function newQuizProblem(focus=false){
 let kind=$('dsq-kind').value;
 if(kind==='mixed'){
  if(!quizDeck.length)quizDeck=shuffled(modes);
  kind=quizDeck.pop();
 }
 quizProblem=kind==='concept'?conceptProblem():calculation(kind);
 quizExposed=false;quizChecked=false;qWork.open=false;
 $('dsq-work').replaceChildren();$('dsq-explanation').textContent='';
 $('dsq-feedback').textContent='';
 const p=quizProblem;
 $('dsq-prompt').textContent=p.prompt;
 $('dsq-options').hidden=!p.choices;$('dsq-entry').hidden=!!p.choices;
 $('dsq-choices').replaceChildren(...(p.choices||[]).map((t,i)=>{
  const label=document.createElement('label'),input=document.createElement('input');
  input.type='radio';input.name='choice';input.value=String(i);label.append(input,t);return label;
 }));
 $('dsq-answer').value='';$('dsq-unit').textContent=p.unit?' '+p.unit:'';
 $('dsq-reference').replaceChildren();
 if(!p.choices){
  $('dsq-reference').innerHTML='<div class="ds-math">'+references+'</div><p class="ds-note">The first off-centre bright fringe or the first dark fringe uses <var>m</var> = 1, the second uses 2, and so on. '+(p.kind==='angle'?'Use radian mode, then multiply by 1,000 to get milliradians. Round only your final answer to one decimal place.':'Use degree mode. Round only your final answer to two decimal places.')+'</p>';
 }
 // For an angle problem, L and y are not part of the givens. For a position
 // problem L is shown, but y and θ remain unknown in both the figure and its label.
 drawGeometry(p.q,p.context,{svg:qAngle,showAngle:false,showY:false,showL:p.kind==='position'});
 $('dsq-caption').textContent=p.choices?'Schematic of two paths to the same point on the screen. The wave demonstration below shows how the paths interfere.':'Schematic, not to scale. θ is measured from the centre line and y is measured along the screen.';
 if(focus)(p.choices?$('dsq-choices').querySelector('input'):$('dsq-answer')).focus();
}
function switchMode(quiz){
 $('dsq-panel').hidden=!quiz;
 $('dsq-demo-note').hidden=!quiz;
 $('dse-bench').hidden=quiz;
 $('ds-solution').hidden=quiz;
 $('dsq-mode').setAttribute('aria-pressed',String(quiz));
 $('dse-mode').setAttribute('aria-pressed',String(!quiz));
 if(!quiz)drawScreen();
}
$('dsq-mode').addEventListener('click',()=>switchMode(true));
$('dse-mode').addEventListener('click',()=>switchMode(false));
$('dsq-kind').addEventListener('change',()=>{quizDeck=[];newQuizProblem();});
$('dsq-next').addEventListener('click',()=>newQuizProblem(true));
qWork.addEventListener('toggle',()=>{
 if(!qWork.open||$('dsq-panel').hidden)return;
 if(!quizChecked)quizExposed=true;
 $('dsq-work').innerHTML=math(...quizProblem.math);
 $('dsq-explanation').textContent=quizProblem.explanation;
});
$('dsq-form').addEventListener('submit',e=>{
 e.preventDefault();if($('dsq-panel').hidden)return;
 const p=quizProblem,feedback=$('dsq-feedback');
 let response,correct;
 if(p.choices){
  const index=new FormData(e.currentTarget).get('choice');
  if(index===null){feedback.textContent='Choose an answer first.';return;}
  response=p.choices[Number(index)];correct=response===p.expected;
 }else{
  const val=$('dsq-answer').value.trim().replace(/−/g,'-').replace(',','.');
  if(val.length>48||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(val)||!Number.isFinite(Number(val))){
   feedback.textContent='Enter a number without the unit.';return;
  }
  response=val+' '+p.unit;correct=globalThis.FPLAnswerRounding.matches(Number(val),p.expected,p.precision);
 }
 if(qWork.open&&!quizChecked)quizExposed=true;
 quizChecked=true;
 feedback.textContent=correct?'Correct.':p.choices?'Not quite. Try another choice, or compare your reasoning with the worked solution.':'Not quite. Check the fringe order, units and degree mode.';
 const prompt=p.prompt+(p.choices?'\nOptions: '+p.choices.join(' / '):'');
 globalThis.FPLTrackCheck?.('quiz',p,correct,{prompt,
  formula:p.choices?'':'Bright: Δ = mλ; Dark: Δ = (m − 0.5)λ; θ = arcsin(Δ/d); y = L tan(θ)',
  answer:response,correctAnswer:p.expectedText??p.expected,solution:p.steps,
  solutionRevealed:quizExposed,figure:['dsq-geometry','figure']});
});
newQuizProblem();switchMode(false);
})();
