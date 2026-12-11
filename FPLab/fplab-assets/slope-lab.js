(() => {
'use strict';
const el=id=>document.getElementById('sl-'+id);
const set=(id,str)=>{el(id).textContent=str;};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=values=>values[rnd(0,values.length-1)];
const int=n=>String(n).replace(/^-/, '−');
const label=p=>'('+int(p.x)+', '+int(p.y)+')';
const diff=(A,B)=>({rise:B.y-A.y,run:B.x-A.x});
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fraction=(rise,run)=>{
 if(run===0)return 'undefined';
 if(rise===0)return '0';
 const scale=gcd(rise,run)*Math.sign(run),n=rise/scale,d=run/scale;
 return int(n)+(d===1?'':'/'+d);
};
let isQuiz=false, active='A', points, task, last='';
function generate(kind){
 const family=kind==='special'?pick(['zero','vertical']):kind==='missing'?pick(['negative','positive','zero']):pick(['negative','positive','zero','vertical','rational']);
 let run,rise,A,B;
 do {
  A={x:rnd(-7,7),y:rnd(-7,7)};
  const sign=pick([-1,1]);
  run= family==='vertical'?0:sign*rnd(2,9);
  rise= family==='zero'?0:family==='vertical'?sign*rnd(2,9):family==='positive'?sign*rnd(1,8):family==='negative'?-sign*rnd(1,8):pick([-1,1])*rnd(1,8);
  B={x:A.x+run,y:A.y+rise};
 } while(Math.abs(B.x)>8||Math.abs(B.y)>8||(family==='rational'&&(rise%run===0)));
 const missingCoordinate=kind==='missing'?(rise===0?'y':pick(['x','y'])):'';
 return {
  A,B,run,rise,missingCoordinate,
  answer:missingCoordinate?B[missingCoordinate]:run===0?null:rise===0?0:rise/run,
  prompt:missingCoordinate?('The line through A '+label(A)+' and B ('+(missingCoordinate==='x'?'?':int(B.x))+', '+(missingCoordinate==='y'?'?':int(B.y))+') has slope '+fraction(rise,run)+'. Find the '+missingCoordinate+'-coordinate of point B.'):('Find the slope of the line through A '+label(A)+' and B '+label(B)+'.')
 };
}
function worked(){
 const {A,B,rise,run,missingCoordinate}=task, m=fraction(rise,run);
 const deltaX=int(B.x)+' − ('+int(A.x)+') = '+int(run),deltaY=int(B.y)+' − ('+int(A.y)+') = '+int(rise);
 if(missingCoordinate==='y')return ['Subtract the x-coordinates to get run: '+deltaX+'.','Use rise = slope × run = ('+m+') × ('+int(run)+') = '+int(rise)+'.','Add rise to the y-coordinate of A: '+int(A.y)+' + ('+int(rise)+') = '+int(B.y)+'.'];
 if(missingCoordinate==='x')return ['Subtract the y-coordinates to get rise: '+deltaY+'.','Use run = rise ÷ slope = '+int(rise)+' ÷ ('+m+') = '+int(run)+'.','Add run to the x-coordinate of A: '+int(A.x)+' + ('+int(run)+') = '+int(B.x)+'.'];
 if(run===0)return ['Run = '+deltaX+'.','The line is vertical. Dividing the rise by zero is undefined.'];
 return ['Rise = '+deltaY+'.','Run = '+deltaX+'.','Slope = rise ÷ run = '+int(rise)+' ÷ ('+int(run)+') = '+m+'.'];
}
const lim=8.5;
const P=v=>35+(v+lim)*400/(2*lim);
const Q=v=>P(-v);
const l=(ax,ay,bx,by,attrs='')=>'<line x1="'+ax+'" y1="'+ay+'" x2="'+bx+'" y2="'+by+'" '+attrs+'/>';
const txt=(x,y,s,align='middle',colour='#243b54',font='15')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+colour+'" font-family="system-ui,sans-serif" font-size="'+font+'" style="paint-order:stroke;stroke:white;stroke-width:3.5px;stroke-linejoin:round">'+s+'</text>';
function clipped(A,B){
 const step={x:B.x-A.x,y:B.y-A.y};
 const vals=[];
 for(const k of ['x','y']){
  const j=k==='x'?'y':'x';
  if(step[k]===0)continue;
  for(const bound of [-lim,lim]){
   const t=(bound-A[k])/step[k],other=A[j]+t*step[j];
   if(Math.abs(other)<=lim+1e-8)vals.push({t,x:A.x+t*step.x,y:A.y+t*step.y});
  }
 }
 return vals.sort((a,b)=>a.t-b.t);
}
function draw(){
 let markup='';
 const origin=P(0),edge=P(lim);
 const more='stroke="#617b96" stroke-width="1.4"';
 markup+=l(35,origin,edge+7,origin,more)+l(origin,edge,origin,28,more);
 markup+='<path d="M'+(edge+2)+' '+(origin-5)+'l5 5-5 5 M'+(origin-5)+' 34l5-6 5 6" fill="none" '+more+'/>';
 markup+=txt(edge+14,origin-9,'x')+txt(origin+13,27,'y')+txt(origin-10,origin+17,'0','end');
 for(let t=-8;t<=8;t+=2)if(t!==0){
  markup+=l(P(t),origin-4,P(t),origin+4,more)+txt(P(t),origin+18,int(t));
  markup+=l(origin-4,Q(t),origin+4,Q(t),more)+txt(origin-8,Q(t)+5,int(t),'end');
 }
 const {A,B}=points,{rise,run}=diff(A,B),hideB=isQuiz&&task.missingCoordinate&&!el('worked').open;
 const point=(item,name,offset=1)=>{
  const x=P(item.x),y=Q(item.y),lx=Math.min(449,Math.max(20,x+15*offset)),ly=Math.min(449,Math.max(20,y-14));
  return '<circle cx="'+x+'" cy="'+y+'" r="5.2" fill="#204f84" stroke="#fff" stroke-width="1.7"/>'+txt(lx,ly,name,'middle','#143b64','19');
 };
 if(!hideB){
   const ends=clipped(A,B),first=ends[0],end=ends.at(-1);
   if(first&&end)markup+=l(P(first.x),Q(first.y),P(end.x),Q(end.y),'stroke="#326ca3" stroke-width="2.9"');
   if(run&&rise){
    markup+='<path d="M'+P(A.x)+' '+Q(A.y)+'H'+P(B.x)+'V'+Q(B.y)+'" fill="none" stroke="#99540e" stroke-width="2.5" stroke-dasharray="7 4"/>';
    const side=Math.sign(run),vertical=Math.sign(rise);
    markup+='<path d="M'+(P(B.x)-side*9)+' '+Q(A.y)+'v'+(-vertical*9)+'h'+(side*9)+'" fill="none" stroke="#99540e" stroke-width="1.5"/>';
    if(!isQuiz||el('worked').open){
     const runY=Q(A.y)+Math.sign(rise)*23,riseX=Math.max(25,Math.min(445,P(B.x)+side*30));
     markup+=txt((P(A.x)+P(B.x))/2,Math.max(15,Math.min(460,runY)),'run '+int(run),'middle','#834207','16');
     markup+=txt(riseX,(Q(A.y)+Q(B.y))/2,'rise '+int(rise),'middle','#834207','16');
    }
   }
   markup+=point(A,'A',-1)+point(B,'B',1);
 }else{
   markup+=point(A,'A');
 }
 el('draw').innerHTML=markup;
 set('svg-title',hideB?'Cartesian plane showing point A only':'Cartesian plane with line through A and B');
 set('svg-desc',hideB?'A '+label(A)+'. The missing point B is not plotted.':'A '+label(A)+', B '+label(B)+'.'+(!isQuiz?' Rise '+int(rise)+', run '+int(run)+'.':''));
 if(!isQuiz){
  set('prompt','A '+label(A)+' and B '+label(B)+'. Measure rise and run from A to B.');
  set('reading','Rise: '+int(rise)+' · Run: '+int(run)+' · Slope: '+fraction(rise,run));
 }
}
function fillCoords(){el('coord-x').value=points[active].x;el('coord-y').value=points[active].y;set('warning','');}
function refresh(){
 const kind=isQuiz?(el('topic').value==='mixed'?pick(['slope','slope','slope','missing','special']):el('topic').value):'slope';
 for(let i=0;i<20;i++){
  task=generate(kind);
  const fingerprint=JSON.stringify(task);
  if(fingerprint!==last){last=fingerprint;break;}
 }
 points={A:{...task.A},B:{...task.B}};
 fillCoords();
 if(isQuiz){
  set('prompt',task.prompt);set('feedback','');el('answer').value='';
  set('note',task.missingCoordinate?'Enter the missing coordinate.':'Enter an integer, an exact fraction such as −2/3, or “undefined”.');
  const details=el('worked');details.open=false;details.hidden=true;
  el('steps').replaceChildren(...worked().map(s=>{const li=document.createElement('li');li.textContent=s;return li;}));
 }
 draw();
}
function mode(q){
 isQuiz=q;el('quiz').setAttribute('aria-pressed',q);
 el('explore').setAttribute('aria-pressed',!q);el('topic').hidden=!q;el('topic-label').hidden=!q;
 el('controls').hidden=q;el('feedback-panel').hidden=!q;
 el('main').classList.toggle('sl-explore',!q);set('next',q?'New problem':'New example');refresh();
}
function setPoint(x,y){
 if(isQuiz)return;
 const other=points[active==='A'?'B':'A'];
 if(other.x===x&&other.y===y){set('warning','A and B must be different points.');return;}
 points[active]={x,y};fillCoords();draw();
}
el('svg').addEventListener('click',event=>{
 if(isQuiz)return;
 const svg=el('svg'),point=svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
 const p=point.matrixTransform(svg.getScreenCTM().inverse());
 const snap=v=>Math.min(8,Math.max(-8,Math.round(v)));
 const scaled=(p.x-35)*2*lim/400-lim,y=lim-(p.y-35)*2*lim/400;
 if(Math.abs(scaled)>lim||Math.abs(y)>lim)return;
 setPoint(snap(scaled),snap(y));
});
el('coordinates').addEventListener('submit',evt=>{evt.preventDefault();setPoint(Number(el('coord-x').value),Number(el('coord-y').value));});
['A','B'].forEach(key=>el('select-'+key.toLowerCase()).addEventListener('click',()=>{
 active=key;el('select-a').setAttribute('aria-pressed',key==='A');
 el('select-b').setAttribute('aria-pressed',key==='B');fillCoords();
}));
function parse(value){
 const s=value.trim().toLowerCase().replace(/−/g,'-').replace(/\s+/g,'');
 if(s==='undefined'||s==='undef')return null;
 const m=/^([+-]?\d+)\/([+-]?\d+)$/.exec(s);
 if(m)return Number(m[2])!==0?Number(m[1])/Number(m[2]):NaN;
 return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)?Number(s):NaN;
}
el('form').addEventListener('submit',evt=>{
 evt.preventDefault();
 const value=parse(el('answer').value),valid=value===null||Number.isFinite(value);
 const ok=valid&&(task.answer===null?value===null:value!==null&&Math.abs(value-task.answer)<=1e-10);
 if(valid)el('worked').hidden=false;
 el('feedback').className=ok?'sl-ok':'sl-error';
 set('feedback',ok?'Correct.':valid?'Not quite. Recheck the signs and the order of subtraction.':'Enter an integer, an exact fraction, or “undefined”.');
});
el('worked').addEventListener('toggle',()=>{if(isQuiz)draw();});
el('next').addEventListener('click',refresh);el('topic').addEventListener('change',refresh);
el('explore').addEventListener('click',()=>mode(false));el('quiz').addEventListener('click',()=>mode(true));
mode(false);
})();
