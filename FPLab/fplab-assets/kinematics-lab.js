(() => {
"use strict";
const g=9.81, $=id=>document.getElementById(id), sv="http://www.w3.org/2000/svg";
const modes=["horizontal","vertical","angled"], advanced=["catch","down","below"], labels={horizontal:"Horizontal launch",vertical:"Straight up",angled:"Angled toss",catch:"Elevated catch",down:"Downward toss",below:"Catch below release"};
let quiz=false, fraction=0, flight, question, frame=0, seen=[];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const choose=a=>a[rnd(0,a.length-1)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function model(h,s,a,land=0,vComponents=null) {
 const theta=a*Math.PI/180, vx=vComponents?vComponents[0]:a===90?0:s*Math.cos(theta), vy=vComponents?vComponents[1]:a===0?0:s*Math.sin(theta);
 const peakTime=Math.max(0,vy/g), peak=h+Math.max(0,vy)**2/(2*g);
 const t=Math.max(0,(vy+Math.sqrt(Math.max(0,vy*vy+2*g*(h-land))))/g);
 return {h,s,a,vx,vy,t,peakTime,peak,land,range:vx*t,impactVy:vy-g*t,
   xAt:u=>vx*u,yAt:u=>Math.max(0,h+vy*u-g*u*u/2)};
}
function format(n,d=3){
 if(!$("sci").checked || n===0) return Number(n.toFixed(d)).toString();
 const [m,e]=n.toExponential(d-1).split("e");
 const superDigits="⁰¹²³⁴⁵⁶⁷⁸⁹";
 return m+" × 10"+String(Number(e)).replace(/-/g,"⁻").replace(/\d/g,x=>superDigits[x]);
}
function stop(){
 if(frame)cancelAnimationFrame(frame);
 frame=0;$("play").textContent="Play flight";
}
function nval(id,def,lo,hi){const raw=$(id).value;return raw!==""&&Number.isFinite(+raw)?clamp(+raw,lo,hi):def}
function explore(){
 stop();fraction=0;
 const a=nval("angle",35,$("level").value==="4U"?-75:0,90), s=nval("speed",12,1,30);
 const h=nval("height",1.5,0,20);
 const peak=model(h,s,a).peak;
 const maximumCatch=Math.max(0,Math.min(20,Math.floor((peak-.1)*10)/10));
 $("land").max=String(maximumCatch);
 const land=$("level").value==="4U"?nval("land",Math.min(1,maximumCatch),0,maximumCatch):0;
 // Keep the numeric field aligned with the illustrated catch height after other controls lower the peak.
 if($("level").value==="4U"&&$("land").value!==""&&Number($("land").value)!==land)$("land").value=String(land);
 flight=model(h,s,a,land);
 draw();
}
function makeQuestion() {
 const setup=$("setup").value, is4=$("level").value==="4U";
 let f,type,fp;
 for(let attempt=0;attempt<25;attempt++){
  type=setup==="mixed"?choose(is4?advanced:modes):setup;
  const a=type==="horizontal"?0:type==="vertical"?90:type==="down"?-rnd(15,55):rnd(22,65);
  const s=advanced.includes(type)?rnd(85,180)/10:rnd(40,180)/10;
  const h=type==="horizontal"?rnd(5,35)/10:type==="catch"?rnd(8,20)/10:["down","below"].includes(type)?rnd(30,75)/10:choose([0,rnd(6,25)/10,0]);
  const peak=model(h,s,a).peak;
  const upperRange=Math.max(1,Math.floor((peak-h)*7));
  const land=type==="catch"?h+rnd(1,upperRange)/10:type==="below"?rnd(6,Math.floor(h*10-5))/10:0;
  f=model(h,s,a,land,!is4&&type==="angled"?[rnd(4,14),rnd(4,14)]:null);
  const targets=advanced.includes(type)?["time","range","impact","speed","direction"]:type==="horizontal"?["time","range","impact"]:type==="vertical"?["time","peak","rising","impact"]:["time","range","peak","rising","impact"];
  const target=choose(targets);
  fp=[type,f.h,f.vx,f.vy,f.land,target].join("|");
  if(!seen.includes(fp)||attempt===24){
   const event=f.land>0?"is caught":"hits the ground";
   const q={
    time:["How long is the ball in the air before it "+event+"?","s",f.t],
    range:["How far horizontally does the ball travel before it "+event+"?","m",f.range],
    peak:["What is the ball’s maximum height above the ground?","m",f.peak],
    rising:["How long does the ball take to reach its highest point?","s",f.peakTime],
    vx:["Find the horizontal component of the ball’s initial velocity.","m/s",f.vx],
    impact:["Find the ball’s vertical velocity just before it "+event+". Use a negative sign for downward motion.","m/s",f.impactVy],
    speed:["Find the ball’s speed just before it "+event+".","m/s",Math.hypot(f.vx,f.impactVy)],
    direction:["Find the angle the ball’s velocity makes below the horizontal just before it "+event+". Give a positive angle.","°",Math.atan2(-f.impactVy,f.vx)*180/Math.PI]
   }[target];
   seen=[...seen.slice(-15),fp];
   return {f,type,target,text:q[0],unit:q[1],ans:q[2]};
  }
 }
}
function quizText(){
 const {f,type,target,unit,ans}=question, fmt=n=>format(n);
 const {h,s,a,vx,vy,t,peakTime,land}=f;
 const motion={horizontal:"rolls horizontally off a ledge",vertical:"is thrown straight up",angled:"is tossed at "+fmt(a)+"° above the horizontal",catch:"is tossed at "+fmt(a)+"° above the horizontal",below:"is tossed at "+fmt(a)+"° above the horizontal",down:"is tossed at "+fmt(Math.abs(a))+"° below the horizontal"}[type];
 const is4=$("level").value==="4U";
 const launch=!is4&&type==="angled"?"is tossed with an initial horizontal velocity of "+fmt(vx)+" m/s to the right and an initial vertical velocity of "+fmt(vy)+" m/s upward":motion+" at "+fmt(s)+" m/s";
 $("story").textContent=labels[type]+": A ball "+launch+" from a height of "+fmt(h)+" m. "+(land>0?"The ball is caught on its way down at a height of "+fmt(land)+" m. ":"")+"Use g = "+fmt(g)+" m/s².";
 $("question").textContent=question.text;
 $("unit").textContent=unit;
 const components=is4?"Take right and up as positive, so θ = "+fmt(a)+"°. Resolve the initial velocity: vₓ = v₀ cos θ = "+fmt(s)+" cos("+fmt(a)+"°) = "+fmt(vx)+" m/s; vᵧ₀ = v₀ sin θ = "+fmt(s)+" sin("+fmt(a)+"°) = "+fmt(vy)+" m/s. ":"Take right and up as positive. Start with vₓ = "+fmt(vx)+" m/s and vᵧ₀ = "+fmt(vy)+" m/s. ";
 const landing="Set the final height y_f = "+fmt(land)+" m. Solve y_f = y₀ + vᵧ₀t − ½gt². Use the later root for the descending crossing: t = (vᵧ₀ + √(vᵧ₀² + 2g(y₀ − y_f)))/g = "+fmt(t)+" s. ";
 const solution={
   time:landing,range:landing+"Then Δx = vₓt = "+fmt(ans)+" m.",
   peak:"At the highest point vᵧ = 0, so t = vᵧ₀/g = "+fmt(peakTime)+" s. Then yₘₐₓ = y₀ + vᵧ₀²/(2g) = "+fmt(ans)+" m.",
   rising:"Set vᵧ = vᵧ₀ − gt = 0. Thus t = vᵧ₀/g = "+fmt(ans)+" s.",
   vx:"The horizontal component stays constant throughout the flight.",
   impact:landing+"Then vᵧ = vᵧ₀ − gt = "+fmt(ans)+" m/s.",
   speed:landing+"The components at that time are vₓ = "+fmt(vx)+" m/s and vᵧ = vᵧ₀ − gt = "+fmt(f.impactVy)+" m/s. Speed = √(vₓ² + vᵧ²) = "+fmt(ans)+" m/s.",
   direction:landing+"Then vᵧ = vᵧ₀ − gt = "+fmt(f.impactVy)+" m/s. The downward angle is arctan(|vᵧ|/vₓ) = "+fmt(ans)+"°."
 }[target];
 $("work").textContent=components+solution;
}
function regenerate(){
 stop();question=makeQuestion();flight=question.f;fraction=0;
 $("feedback").textContent="";$("entry").value="";$("solution").open=false;
 quizText();draw();
}
function element(tag,attrs,txt){
 const node=document.createElementNS(sv,tag);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
 if(txt!==undefined)node.textContent=txt;
 $("plot").append(node);return node;
}
function line(x1,y1,x2,y2,colour,width=2,dash=""){element("line",{x1,y1,x2,y2,stroke:colour,"stroke-width":width,"stroke-dasharray":dash})}
function label(x,y,s,anchor="start"){element("text",{x,y,fill:"#dbeaff","font-size":21,"font-family":"system-ui,sans-serif","text-anchor":anchor},s)}
function draw(){
 const f=flight,plot=$("plot"),ground=285,top=55,axis=60;
 const maxX=f.range?f.range*1.15:1,maxY=Math.max(0.5,f.peak*1.17);
 const scale=Math.min((545-axis)/maxX,(ground-top)/maxY);
 const lone=f.vx===0&&f.t>0;
 const X=v=>lone?300:axis+v*scale;
 const Y=v=>ground-v*scale;
 plot.replaceChildren();
 const title=quiz?"Schematic path of the ball. Numerical results are hidden.":"Animated side view of the ball’s flight.";
 plot.setAttribute("aria-label",title);
 element("title",{},title);
 line(axis,ground,554,ground,"#91acc8");
 line(axis,ground,axis,40,"#91acc8");
 label(axis,30,"height y");
 if(!lone)label(554,322,"distance x","end");
 label(20,304,"0");
 if(quiz)label(555,28,"Schematic","end");
 if(f.land>0){line(axis,Y(f.land),X(f.range),Y(f.land),"#a9f3d7",2,"5 5");label(555,48,"Dashed: catch height","end")}
 const coords=Array.from({length:81},(_,i)=>{const u=f.t*i/80;return X(f.xAt(u))+","+Y(f.yAt(u))}).join(" ");
 element("polyline",{points:coords,fill:"none",stroke:"#63c8ed","stroke-width":4,"stroke-linecap":"round","stroke-linejoin":"round"});
 const t=quiz?0:f.t*fraction, px=X(f.xAt(t)), py=Y(f.yAt(t));
 element("circle",{cx:px,cy:py,r:9,fill:"#ffdd7c",stroke:"#fff4cf","stroke-width":2});
 if(!quiz){
  const yEnd=Y(f.peak);
  if(f.peak>0)line(axis,yEnd,Math.max(axis+10,X(f.xAt(f.peakTime))),yEnd,"#88b1b9",1.5,"5 5");
  $("scrub").value=String(Math.round(1000*fraction));
  $("time-label").textContent=format(t)+" s";
  $("measure").innerHTML="";
  const values=[["Time",t,"s"],["Horizontal displacement",f.xAt(t),"m"],["Height",f.yAt(t),"m"],["Horizontal velocity",f.vx,"m/s"],["Vertical velocity",f.vy-g*t,"m/s"],["Speed",Math.hypot(f.vx,f.vy-g*t),"m/s"]];
  for(const [name,num,unit] of values){
   const term=document.createElement("dt"), data=document.createElement("dd");
   term.textContent=name;data.textContent=format(num)+" "+unit;
   $("measure").append(term,data);
  }
 }
}
$("mode").addEventListener("click",()=>{
 quiz=!quiz;
 $("mode").setAttribute("aria-pressed",quiz);
 $("mode").textContent=quiz?"Exit quiz mode":"Quiz mode";
 $("quiz").hidden=!quiz;$("setup-label").hidden=!quiz;
 $("explore").hidden=quiz;$("animation").hidden=quiz;
 $("work-title").textContent=quiz?"Practice":"Explore the motion";
 $("catch-height").hidden=quiz||$("level").value!=="4U";
 if(quiz)regenerate();else explore();
});
$("level").addEventListener("change",()=>{
 const is4=$("level").value==="4U";
 $("angle").min=is4?"-75":"0";if(!is4&&+$("angle").value<0)$("angle").value="0";
 $("catch-height").hidden=quiz||!is4;
 for(const option of $("setup").options){option.hidden=option.value!=="mixed"&&(is4!==advanced.includes(option.value));option.disabled=option.hidden}
 if($("setup").selectedOptions[0]?.disabled)$("setup").value="mixed";
 if(quiz)regenerate();else explore();
});
for(const option of $("setup").options) if(advanced.includes(option.value)) option.disabled=true;
$("sci").addEventListener("change",()=>{if(quiz)quizText();draw()});
$("setup").addEventListener("change",()=>{if(quiz)regenerate()});
$("fresh").addEventListener("click",regenerate);
for(const id of ["height","angle","speed","land"]) $(id).addEventListener("input",explore);
$("scrub").addEventListener("input",()=>{stop();fraction=Number($("scrub").value)/1000;draw()});
$("play").addEventListener("click",()=>{
 if(frame){stop();return}
 if(fraction>=1)fraction=0;
 if(flight.t<=0){draw();return}
 const start=performance.now(),initial=fraction, duration=clamp(flight.t*1000,1800,5200);
 $("play").textContent="Pause";
 function step(now){
  fraction=clamp(initial+(now-start)/duration,0,1);draw();
  if(fraction<1)frame=requestAnimationFrame(step);else stop();
 }
 frame=requestAnimationFrame(step);
});
$("answer").addEventListener("submit",e=>{
 e.preventDefault();
 const digits="⁰¹²³⁴⁵⁶⁷⁸⁹";
 const raw=$("entry").value.trim().replace(/[−⁻]/g,"-").replace(/⁺/g,"+").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>digits.indexOf(c)).replace(/\s+/g,"").replace(/(?:[×x*])10\^?/i,"e");
 const val=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)?Number(raw):NaN;
 if(!Number.isFinite(val)){$("feedback").textContent="Enter a number, without units.";return}
 const {ans}=question, correct=Math.abs(val-ans)<=Math.max(0.005,Math.abs(ans)*0.008);
 $("feedback").textContent=correct?"Correct.":"Not quite. Check your sign, units and rounding, then try again.";
});
$("setup-label").hidden=true;
explore();
})();
