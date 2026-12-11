/* Sample content only. Replace this module, not the shared shell, for a new lab. */
(() => {
 'use strict';
 const rand=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
 const pick=a=>a[rand(0,a.length-1)];
 const fmt=n=>String(Number(n.toPrecision(7)));
 const scenarios=[['A student walks',1,1.8],['A cyclist rides',3,7],['A runner jogs',2,4.5],['A groundskeeper drives a cart',2,5],['A baggage belt steadily moves a bag',.4,1.2]];
 const model=(contextual=false)=>{
  const [subject,lo,hi]=contextual?pick(scenarios):['An object moves',.5,10];
  const speed=rand(Math.round(10*lo),Math.round(10*hi))/10,time=rand(10,60);
  return {subject,speed,time,distance:Number((speed*time).toFixed(2))};
 };
 const question=(key,applied)=>{
  const m=model(applied), {subject,speed,time,distance}=m;
  const q={
   speed:['Find the speed.',distance,time,'m/s',speed,'Speed = distance ÷ time = '+distance+' ÷ '+time+' = '+speed+' m/s.'],
   time:['Find the elapsed time.',distance,speed,'s',time,'Time = distance ÷ speed = '+distance+' ÷ '+speed+' = '+time+' s.'],
   distance:['Find the distance travelled.',speed,time,'m',distance,'Distance = speed × time = '+speed+' × '+time+' = '+distance+' m.']
  }[key];
  const givens=[subject+' at a constant speed.',...(key==='speed'?['Distance: '+q[1]+' m.','Time: '+q[2]+' s.']:key==='time'?['Distance: '+q[1]+' m.','Speed: '+q[2]+' m/s.']:['Speed: '+q[1]+' m/s.','Time: '+q[2]+' s.'])];
  return {prompt:q[0],givens,unit:q[3],answer:q[4],solution:[q[5]],figure:m,unknown:key};
 };
 const theory=(kind)=>{
  const m=model();
  return kind==='slope'?{
   prompt:'What does the slope of a distance–time graph represent?',givens:['The object moves at constant speed for '+m.time+' s.'],
   answer:'Speed',choices:['Speed','Acceleration','Elapsed time','Total distance'],solution:['Slope = change in distance ÷ change in time. That is speed.'],figure:m,unknown:'speed'
  }:{
   prompt:'What happens to the distance if the travel time doubles and speed stays the same?',givens:['The initial travel time is '+m.time+' s.'],
   answer:'It doubles',choices:['It doubles','It is halved','It stays the same','It quadruples'],solution:['Distance = speed × time. With the speed fixed, doubling the time doubles the distance.'],figure:m,unknown:'distance'
  };
 };
 const types=[
  ...['speed','time','distance'].map(k=>({id:'apply-'+k,label:'Application: find '+k,category:'application',make:()=>question(k,true)})),
  ...['speed','time','distance'].map(k=>({id:'algebra-'+k,label:'Calculation: find '+k,category:'algebra',make:()=>question(k,false)})),
  {id:'theory-slope',label:'Theory: meaning of slope',category:'theory',make:()=>theory('slope')},
  {id:'theory-scale',label:'Theory: doubling travel time',category:'theory',make:()=>theory('scale')}
 ];
 function draw(svg,q,reveal){
  const {distance,time}=q.figure,ns='http://www.w3.org/2000/svg';
  svg.replaceChildren();
  const add=(tag,attrs,content)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(content)n.textContent=content;svg.append(n);};
  const line=(x,y,x2,y2,stroke='#a9c3df',width=2)=>add('line',{x1:x,y1:y,x2,y2,stroke,'stroke-width':width});
  const label=(x,y,v)=>add('text',{x,y,fill:'#eaf5ff','font-size':18,'font-family':'system-ui'},v);
  line(75,229,420,229);line(75,229,75,31);line(75,229,349,64,'#8be9cf',4);
  line(349,64,349,229,'#466484');line(75,64,349,64,'#466484');
  add('circle',{cx:349,cy:64,r:6,fill:'#ffd484'});
  label(84,40,'Distance (m)');label(355,254,'Time (s)');label(52,250,'0');
  label(340,215,q.unknown==='time'&&!reveal?'?':fmt(time));
  label(349,60,q.unknown==='distance'&&!reveal?'?':fmt(distance));
 }
 globalThis.FPLabQuiz.mount({types,draw});
})();
