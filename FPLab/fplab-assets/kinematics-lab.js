(() => {
"use strict";
const g=9.81, $=id=>document.getElementById(id), sv="http://www.w3.org/2000/svg";
const modes=["horizontal","vertical","angled","level"], advanced=["catch","down","below","clearance"], labels={horizontal:"Horizontal launch",vertical:"Straight up",angled:"Angled toss",catch:"Elevated catch",down:"Downward toss",below:"Catch below release",level:"Same-height catch",clearance:"Clear a practice tape"};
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
const trigResult=q=>q.unit==="°"||q.target==="vx";
const gradeText=(n,q)=>trigResult(q)?FPLAnswerRounding.format(n,1):FPLAnswerRounding.formatSignificant(n,3);
const gradeHint=(q,choice)=>{$("rounding-help").hidden=!!choice;$("rounding-help").textContent=trigResult(q)?"Round your final answer to one decimal place.":"Use at least 3 significant figures. You can type scientific notation as 4.2e-3.";};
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
 const is4=$("level").value==="4U";
 flight=is4?model(h,s,a,land):model(h,0,0,0,[nval("vx0",10,0,30),nval("vy0",7,-25,30)]);
 draw();
}
// Each shuffled mixed block has five applications, three calculations and two concepts.
let mixBag=[];
const practiceMix=topic=>{
 if(topic!=="mixed")return topic;
 if(!mixBag.length){
  mixBag=["application","application","application","application","application","algebra","algebra","algebra","theory","theory"];
  for(let i=mixBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[mixBag[i],mixBag[j]]=[mixBag[j],mixBag[i]];}
 }
 return mixBag.pop();
};
const contexts={
 horizontal:[["A wheeled toy","rolls horizontally off a bench"],["A marble","rolls horizontally off the edge of a worktable"]],
 vertical:[["A tennis ball","is thrown straight up during a warm-up"],["A juggling ball","is tossed straight up from a performer’s hand"]],
 angled:[["A basketball","is lofted towards a teammate"],["A volleyball","is lobbed over a practice net"]],
 catch:[["A basketball","is passed up to a player on a raised platform"],["A soft practice ball","is tossed up to a friend on a low platform"]],
 down:[["A foam ball","is tossed down from a low viewing deck"],["A practice ball","is thrown towards the ground from a low platform"]],
 level:[["A volleyball","is lobbed to a teammate whose hands are at the same height"],["A soft practice ball","is tossed to a friend waiting at the same height"]],
 clearance:[["A foam ball","is tossed towards a ribbon suspended across a gym lane"]],
 below:[["A softball","is lobbed to a waiting teammate below"],["A juggling ball","is tossed towards a friend on the floor below"]]
};
// 3U uses scalar constant-acceleration problems, not launch-vector decomposition.
const basicSetups=["drop","vertical","horizontal"], fourOnly=["angled","level",...advanced];
const basicFormulas="v_f = v_i + at; Δd = v_i t + ½at²; v_f² = v_i² + 2aΔd; Δd = ½(v_i + v_f)t; Δd = v_f t − ½at².";
function makeBasicQuestion(category=practiceMix($("focus").value)){
 const selected=$("setup").value, type=selected==="mixed"?choose(basicSetups):selected;
 const n=value=>Number(value.toFixed(3)).toString();
 const time=rnd(8,22)/10, initial=rnd(65,145)/10, vx=rnd(15,65)/10;
 const drop=g*time*time/2, fallSpeed=g*time;
 const f=type==="vertical"?model(0,0,0,0,[0,initial]):model(drop,0,0,0,[type==="horizontal"?vx:0,0]);
 const sign="Take up as positive and use a = −9.81 m/s².";
 const eq=type==="horizontal"?"Horizontal acceleration is zero. Gravity acts vertically.":sign;
 const who=type==="horizontal"?choose(["A marble","A toy car"]):type==="vertical"?choose(["A tennis ball","A juggling ball"]):choose(["A small beanbag","A rubber ball"]);
 const number=(story,text,unit,ans,work)=>({story:category==="application"?story.replace(/^(?:An object|A ball)/,who):story,text,unit,ans,work});
 const options=type==="drop"?[
  number("An object falls from rest for "+n(time)+" s. "+sign,"Find its vertical displacement.","m",-drop,["Start with Δd = v_i t + ½at².","Δd = 0 × "+n(time)+" + ½(−9.81)("+n(time)+")² = "+n(-drop)+" m."]),
  number("An object falls from rest and reaches a vertical velocity of "+n(-fallSpeed)+" m/s. "+sign,"How long has it been falling?","s",time,["Start with v_f = v_i + at.","t = (v_f − v_i)/a = ("+n(-fallSpeed)+" − 0)/(−9.81) = "+n(time)+" s."]),
  number("An object falls "+n(drop)+" m from rest. "+sign,"Find its signed vertical velocity at the end of the fall.","m/s",-fallSpeed,["Start with v_f² = v_i² + 2aΔd.","v_f² = 0² + 2(−9.81)("+n(-drop)+"). Choose the negative root because it is falling: "+n(-fallSpeed)+" m/s."])
 ]:type==="vertical"?[
  number("A ball rises for "+n(initial/g)+" s before reaching its highest point. "+sign,"Find its initial vertical velocity.","m/s",initial,["At the highest point v_f = 0. Start with v_f = v_i + at.","v_i = v_f − at = 0 − (−9.81)("+n(initial/g)+") ≈ "+n(initial)+" m/s."]),
  number("A ball returns to its release height after "+n(2*initial/g)+" s. "+sign,"Find its initial vertical velocity.","m/s",initial,["The vertical displacement is zero. Use Δd = v_i t + ½at².","For the nonzero time, v_i = −½at = −½(−9.81)("+n(2*initial/g)+") ≈ "+n(initial)+" m/s."]),
  number("A ball leaves a hand moving upward at "+n(initial)+" m/s. "+sign,"How far above the release point does the ball rise?","m",f.peak,["At the top v_f = 0. Start with v_f² = v_i² + 2aΔd.","Δd = (0² − "+n(initial)+"²)/(2 × (−9.81)) = "+n(f.peak)+" m."])
 ]:[
  number("An object leaves a ledge horizontally. It lands "+n(f.range)+" m from the base after "+n(time)+" s. "+eq,"Find its initial horizontal velocity.","m/s",vx,["Horizontal velocity does not change. Use Δx = v_i t horizontally.","v_i = Δx/t = "+n(f.range)+"/"+n(time)+" = "+n(vx)+" m/s."]),
  number("An object leaves a ledge horizontally and takes "+n(time)+" s to reach the floor. "+sign,"Find the height of the ledge.","m",drop,["A horizontal launch starts with zero vertical velocity. Use Δd = v_i t + ½at² vertically.","The vertical displacement is ½(−9.81)("+n(time)+")² = "+n(-drop)+" m, so the height is "+n(drop)+" m."]),
  number("An object leaves a ledge horizontally. It lands with a vertical velocity of "+n(-fallSpeed)+" m/s. "+sign,"How long was it in the air?","s",time,["Use v_f = v_i + at vertically. The initial vertical velocity is zero.","t = (v_f − v_i)/a = ("+n(-fallSpeed)+" − 0)/(−9.81) = "+n(time)+" s."])
 ];
 if(category==="theory"){
  const [prompt,choices,ans,reason]=choose([
   ["Which variable is absent from v_f² = v_i² + 2aΔd?",["Time","Acceleration","Displacement"],0,"Time does not appear in this equation."],
   ["At the highest point of a throw, what is the vertical acceleration?",["Zero","9.81 m/s² upward","9.81 m/s² downward"],2,"Gravity still acts downward even when the ball stops rising."],
   ["A marble rolls off a bench horizontally. What is its initial vertical velocity?",["Zero","9.81 m/s downward","Equal to its horizontal velocity"],0,"Immediately after release, the marble is still moving horizontally."]
  ]);
  return {f,type,basic:true,category,story:"Choose the best answer.",text:prompt,unit:"",ans,choice:[prompt,choices,ans,reason],work:[reason]};
 }
 return {f,type,basic:true,category,...choose(options)};
}
function showBasicQuestion(){
 const {story,text,unit,choice,work}=question;
 const display=s=>$("sci").checked?s.replace(/\d+(?:\.\d+)?(?=\s(?:m\/s²|m\/s|m\b|s\b))/g,x=>format(Number(x))):s;
 $("story").textContent=display(story);
 $("question").textContent=text;
 $("unit").textContent=unit;gradeHint(question,choice);
 $("unit-wrap").hidden=!unit;
 $("entry").hidden=!!choice;
 $("entry").required=!choice;
 $("entry-choice").hidden=!choice;
 $("entry-choice").replaceChildren(new Option("Choose an answer",""),...(choice?choice[1].map((item,i)=>new Option(item,String(i))):[]));
 renderWork($("work"),[...work.map(display),...(choice?[]:["Final answer: "+gradeText(question.ans,question)+" "+unit+"."])]);
}

function makeQuestion() {

 const setup=$("setup").value, is4=$("level").value==="4U", category=practiceMix($("focus").value);
 let f,type,fp;
 for(let attempt=0;attempt<25;attempt++){
  type=setup==="mixed"?choose(is4?[...modes,...advanced]:modes):setup;
  const a=type==="horizontal"?0:type==="vertical"?90:type==="down"?-rnd(15,55):rnd(22,65);
  const s=type==="horizontal"?rnd(12,65)/10:advanced.includes(type)?rnd(85,160)/10:rnd(40,135)/10;
  const h=type==="horizontal"?rnd(5,35)/10:type==="catch"?rnd(8,20)/10:["down","below"].includes(type)?rnd(30,75)/10:type==="angled"?rnd(12,24)/10:rnd(8,20)/10;
  const peak=model(h,s,a).peak;
  const upperRange=Math.max(1,Math.floor((peak-h)*7));
  const land=type==="level"?h:type==="catch"?h+rnd(1,upperRange)/10:type==="below"?rnd(6,Math.floor(h*10-5))/10:0;
  f=model(h,s,a,land,!is4&&["angled","level"].includes(type)?[rnd(4,14),rnd(4,14)]:null);
  const targetTime=type==="clearance"?f.t*(.4+rnd(2,24)/100):0;
  const targetX=type==="clearance"?Number((f.vx*targetTime).toFixed(1)):0;
  const clearance=type==="clearance"?f.yAt(targetX/f.vx):0;
  const delta=rnd(5,12)/10;
  const targetY=type==="clearance"?Number((clearance+(clearance>delta+.15?choose([-1,1]):1)*delta).toFixed(1)):0;
  const targets=type==="clearance"?["clearance"]:advanced.includes(type)?["time","range","impact","speed","direction"]:type==="horizontal"?["time","range","impact"]:type==="vertical"?["time","peak","rising","impact"]:type==="level"?["time","range","impact","symmetry"]:["time","range","peak","rising","impact"];
  const target=choose(targets);
  fp=[type,f.h,f.vx,f.vy,f.land,target].join("|");
  const sample=Math.floor(f.t*choose([.36,.48,.62])*100)/100, scene=choose(contexts[type]);
  const theory=[
   ["Ignoring drag, what is the direction of acceleration throughout this flight?",["Upwards","Downwards","In the direction of velocity"],1,"Gravity points down throughout the flight, even when the ball is moving up."],
   ["What is the horizontal acceleration in this model?",["Zero","Positive and constant","Negative and constant"],0,"Gravity acts vertically, so the horizontal acceleration is zero."],
   ["Which operation gives the horizontal displacement before the ball reaches its destination?",["Subtract the launch and landing heights","Multiply horizontal velocity by flight time","Multiply gravity by flight time"],1,"With no horizontal acceleration, Δx = vₓt."]
  ];
  if(type==="level")theory.push(["At the catch, how does the vertical velocity compare with its starting value?",["Same magnitude, opposite direction","Same magnitude, same direction","Zero"],0,"At the starting height again, the vertical component has its original magnitude but points down."]);
  if(f.vy>0)theory.push(["At the highest point, which statement is always true?",["Vertical velocity is zero","Acceleration is zero","Both velocity components are zero"],0,"Only the vertical velocity must be zero at the top. Gravity is still accelerating the ball downwards."]);
  const algebra=type==="clearance"?["clearance","xSample","ySample","vySample","vx"]:type==="vertical"?["ySample","vySample"]:["xSample","ySample","vySample",...(is4&&f.vx>0&&a!==0?["vx"]:[])];
  const choice=category==="theory"?choose(theory):null;
  const selected=choice?"concept":category==="algebra"?choose(algebra):target;
  fp=[type,f.h,f.vx,f.vy,f.land,selected,sample,targetX,targetY,choice?.[0]].join("|");
  if(!seen.includes(fp)||attempt===24){
   const event=f.land>0?"is caught":"hits the ground";
   const q={
    xSample:["Calculate the horizontal displacement at t = "+format(sample)+" s.","m",f.xAt(sample)],
    ySample:["Calculate the height above the ground at t = "+format(sample)+" s.","m",f.yAt(sample)],
    vySample:["Calculate the signed vertical velocity at t = "+format(sample)+" s. Take upwards as positive.","m/s",f.vy-g*sample],
    clearance:["How far above or below the tape is the ball when it reaches the tape’s horizontal position? Report a positive difference if it clears; otherwise use a negative difference.","m",f.yAt(targetX/f.vx)-targetY],
    symmetry:["Take up as positive. Find the signed vertical velocity just before the same-height catch.","m/s",-f.vy],
    time:["How long is the ball in the air before it "+event+"?","s",f.t],
    range:["How far horizontally does the ball travel before it "+event+"?","m",f.range],
    peak:["What is the ball’s maximum height above the ground?","m",f.peak],
    rising:["How long does the ball take to reach its highest point?","s",f.peakTime],
    vx:["Find the horizontal component of the ball’s initial velocity. Round to one decimal place.","m/s",f.vx],
    impact:["Find the ball’s vertical velocity just before it "+event+". Use a negative sign for downward motion.","m/s",f.impactVy],
    speed:["Find the ball’s speed just before it "+event+".","m/s",Math.hypot(f.vx,f.impactVy)],
    direction:["Find the angle the ball’s velocity makes below the horizontal just before it "+event+". Give a positive angle rounded to one decimal place.","°",Math.atan2(-f.impactVy,f.vx)*180/Math.PI]
   }[selected];
   seen=[...seen.slice(-15),fp];
   return {f,type,target:selected,targetX,targetY,category,scene,sample,choice,text:choice?choice[0]:q[0],unit:choice?"":q[1],ans:choice?choice[2]:q[2]};
  }
 }
}
function quizText(){
 if(question.basic){showBasicQuestion();return}
 const {f,type,target,targetX,targetY,unit,ans,category,scene,sample,choice}=question, fmt=n=>format(n);
 const {h,s,a,vx,vy,t,peakTime,land}=f;
 const motion={horizontal:"rolls horizontally off a ledge",vertical:"is thrown straight up",angled:"is tossed at "+fmt(a)+"° above the horizontal",catch:"is tossed at "+fmt(a)+"° above the horizontal",below:"is tossed at "+fmt(a)+"° above the horizontal",level:"is tossed at "+fmt(a)+"° above the horizontal",clearance:"is tossed at "+fmt(a)+"° above the horizontal",down:"is tossed at "+fmt(Math.abs(a))+"° below the horizontal"}[type];
 const is4=$("level").value==="4U";
 const componentsGiven=!is4&&["angled","level"].includes(type);
 const launch=componentsGiven?"is tossed with an initial horizontal velocity of "+fmt(vx)+" m/s to the right and an initial vertical velocity of "+fmt(vy)+" m/s upward":motion+" at "+fmt(s)+" m/s";
 const ordinary=category==="application"&&scene;
 const practical=ordinary&&!componentsGiven?scene[0]+" "+scene[1]+" at "+fmt(s)+" m/s"+(a===0||a===90?"":" at "+fmt(Math.abs(a))+"° "+(a<0?"below":"above")+" the horizontal"):((ordinary?scene[0]:"A ball")+" "+launch);
 $("story").textContent=(category==="application"?"Application · "+practical:""+labels[type]+": "+practical)+" from "+fmt(h)+" m above the ground. "+(type==="level"?"It is caught on the way down at the release height. ":land>0?"It is caught on the way down at "+fmt(land)+" m. ":"")+(target==="clearance"?"The practice tape is "+fmt(targetX)+" m from the launch point and "+fmt(targetY)+" m above the floor. ":"")+"Use g = "+fmt(g)+" m/s².";
 $("entry").hidden=!!choice;
 $("entry").required=!choice;
 $("entry-choice").hidden=!choice;
 $("entry-choice").replaceChildren(new Option("Choose an answer",""),...(choice?choice[1].map((item,i)=>new Option(item,String(i))):[]));
 $("question").textContent=question.text;
 $("unit").textContent=unit;gradeHint(question,choice);
 $("unit-wrap").hidden=!unit;
 const components=is4?"Take right and up as positive, so θ = "+fmt(a)+"°. Resolve the initial velocity: vₓ = v₀ cos θ = "+fmt(s)+" cos("+fmt(a)+"°) = "+fmt(vx)+" m/s; vᵧ₀ = v₀ sin θ = "+fmt(s)+" sin("+fmt(a)+"°) = "+fmt(vy)+" m/s. ":"Take right and up as positive. Start with vₓ = "+fmt(vx)+" m/s and vᵧ₀ = "+fmt(vy)+" m/s. ";
 const landing="Set the final height y_f = "+fmt(land)+" m. Solve y_f = y₀ + vᵧ₀t − ½gt². Use the later root for the descending crossing: t = (vᵧ₀ + √(vᵧ₀² + 2g(y₀ − y_f)))/g = ("+fmt(vy)+" + √(("+fmt(vy)+")² + 2("+fmt(g)+")("+fmt(h)+" − "+fmt(land)+")))/"+fmt(g)+" = "+fmt(t)+" s.";
 const solution={
   xSample:"Horizontal displacement Δx = vₓt = "+fmt(vx)+" × "+fmt(sample)+" = "+fmt(ans)+" m.",
   ySample:"Height y = y₀ + vᵧ₀t − ½gt² = "+fmt(h)+" + ("+fmt(vy)+")("+fmt(sample)+") − ½("+fmt(g)+")("+fmt(sample)+")² = "+fmt(ans)+" m.",
   vySample:"Apply vᵧ = vᵧ₀ − gt = "+fmt(vy)+" − ("+fmt(g)+")("+fmt(sample)+") = "+fmt(ans)+" m/s.",
   clearance:"The ball reaches the tape’s horizontal position at t = Δx/vₓ₀ = "+fmt(targetX)+"/"+fmt(vx)+" = "+fmt(targetX/vx)+" s. At that point y = y₀ + vᵧ₀t − ½gt² = "+fmt(f.yAt(targetX/vx))+" m. Subtract the tape height "+fmt(targetY)+" m to obtain "+fmt(ans)+" m"+(ans>0?"; the ball clears the tape.":"; the ball passes below the tape."),
   symmetry:"At the release height again, the vertical velocity has the same magnitude but opposite direction. Thus vᵧ = −vᵧ₀ = "+fmt(ans)+" m/s.",
   time:"",range:"Then Δx = vₓt = ("+fmt(vx)+")("+fmt(t)+") = "+fmt(ans)+" m.",
   peak:"At the highest point vᵧ = 0, so t = vᵧ₀/g = "+fmt(vy)+"/"+fmt(g)+" = "+fmt(peakTime)+" s. Then yₘₐₓ = y₀ + vᵧ₀²/(2g) = "+fmt(h)+" + ("+fmt(vy)+")²/(2 × "+fmt(g)+") = "+fmt(ans)+" m.",
   rising:"Set vᵧ = vᵧ₀ − gt = 0. Thus t = vᵧ₀/g = "+fmt(vy)+"/"+fmt(g)+" = "+fmt(ans)+" s.",
   vx:"The horizontal component stays constant throughout the flight.",
   impact:"Then vᵧ = vᵧ₀ − gt = "+fmt(vy)+" − ("+fmt(g)+")("+fmt(t)+") = "+fmt(ans)+" m/s.",
   speed:"The components at that time are vₓ = "+fmt(vx)+" m/s and vᵧ = vᵧ₀ − gt = "+fmt(f.impactVy)+" m/s. Speed = √(vₓ² + vᵧ²) = "+fmt(ans)+" m/s.",
   direction:"Then vᵧ = vᵧ₀ − gt = "+fmt(f.impactVy)+" m/s. The downward angle is arctan(|vᵧ|/vₓ) = "+gradeText(ans,question)+"°."
 }[target];
 const usesLanding=["time","range","impact","speed","direction"].includes(target);
 question.work=choice?[choice[3]]:[components,...(usesLanding?[landing]:[]),...(solution?[solution]:[]),"Final answer: "+gradeText(ans,question)+" "+unit+"."];
 renderWork($("work"),question.work);
}
function regenerate(){
 stop();
 const basic=$("level").value==="3U";
 const last=question?.basic?question.story+" "+question.text:"";
 question=basic?makeBasicQuestion():makeQuestion();
 if(basic)for(let tries=0;tries<8&&question.story+" "+question.text===last;tries++)question=makeBasicQuestion(question.category);
 flight=question.f;fraction=0;
 $("feedback").textContent="";$("entry").value="";$("solution").open=false;
 quizText();draw();
}
const palette={x:"#8cdcff",y:"#a1f1aa",v:"#ffe08f",g:"#ffb0ba"};
let drawing;
function element(tag,attrs,txt){
 const node=document.createElementNS(sv,tag);
 for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));
 if(txt!==undefined)node.textContent=txt;
 drawing.append(node);return node;
}
function line(x1,y1,x2,y2,colour,width=2,dash="",ends){element("line",{x1,y1,x2,y2,stroke:colour,"stroke-width":width,"stroke-dasharray":dash,...(ends?{"data-graph-arrow":ends}:{})})}
function label(x,y,s,anchor="start",size=19,fill="#dbeaff"){element("text",{x,y,fill,"font-size":size,"font-family":"system-ui,sans-serif","text-anchor":anchor},s)}
function arrow(x,y,dx,dy,colour,width=2.8,dash=""){
 const len=Math.hypot(dx,dy);if(len<4)return;
 const ux=dx/len,uy=dy/len,tipX=x+dx,tipY=y+dy,a=Math.min(8,len*.43),b=a*.55;
 line(x,y,tipX-ux*a*.35,tipY-uy*a*.35,colour,width,dash);
 element("polygon",{points:`${tipX},${tipY} ${tipX-ux*a-uy*b},${tipY-uy*a+ux*b} ${tipX-ux*a+uy*b},${tipY-uy*a-ux*b}`,fill:colour});
}
function draw(){
 const f=flight,plot=$("plot"),ground=278,axis=83,t=quiz?0:f.t*fraction;
 const maxX=Math.max(0.5,f.range),maxY=Math.max(0.5,f.peak);
 const scale=Math.min((488-axis)/maxX,(ground-90)/maxY);
 const lone=f.vx===0;
 const X=v=>lone?300:axis+v*scale;
 const Y=v=>ground-v*scale;
 drawing=plot;plot.replaceChildren();
 const title=quiz?"Schematic path of the ball. Numerical results are hidden.":"Side view of the ball’s flight, with equal-time dots and velocity arrows.";
 plot.setAttribute("aria-label",title);
 element("title",{},title);
 line(axis,ground,568,ground,"#91acc8",2,"","end");
 line(axis,ground,axis,53,"#91acc8",2,"","end");
 label(axis,36,"Height y (m)");
 label(565,322,"Horizontal displacement Δx (m)","end",17);
 label(axis-13,299,"0","end",17);
 if(quiz) {
  label(567,33,"Schematic","end",17);
  // The initial arrow shows direction only. Do not put calculated components on a 4U diagram.
  const theta=Math.atan2(f.vy,f.vx);
  const x0=X(0),y0=Y(f.h);
  arrow(x0,y0,41*Math.cos(theta),-41*Math.sin(theta),palette.v,2.5);
  if(!question?.basic){
   label(axis+3,66,"v₀ = "+format(f.s)+" m/s at "+format(f.a)+"°","start",15,palette.v);
   label(axis+3,85,"Release height y₀ = "+format(f.h)+" m","start",15,palette.y);
  }
 }
 if(f.land>0){
  line(axis,Y(f.land),Math.max(axis+8,X(f.range)),Y(f.land),"#a9f3d7",1.6,"5 5");
  label(567,54,"Dashed: catch height = "+format(f.land)+" m","end",16);
 }
 // Keep the tape and flight separate in the quiz sketch so the numerical outcome cannot be read off it.
 if(quiz&&question?.target==="clearance"){
  label(567,108,"Tape at Δx = "+format(question.targetX)+" m","end",15,palette.x);
  label(567,130,"Tape height "+format(question.targetY)+" m","end",15,palette.y);
 }
 const coords=Array.from({length:81},(_,i)=>{const u=f.t*i/80;return X(f.xAt(u))+","+Y(f.yAt(u))}).join(" ");
 element("polyline",{points:coords,fill:"none",stroke:"#63c8ed","stroke-width":3,"stroke-linecap":"round","stroke-linejoin":"round"});
 if(!quiz&&f.t>0){
  const dots=lone?Array.from({length:7},(_,i)=>f.t*i/6):Array.from({length:9},(_,i)=>f.t*i/8);
  for(const u of dots)element("circle",{cx:X(f.xAt(u)),cy:Y(f.yAt(u)),r:3.5,fill:"#b5e3fa",stroke:"#0c192c","stroke-width":1});
 }
 const px=X(f.xAt(t)),py=Y(f.yAt(t)),vy=f.vy-g*t;
 if(!quiz&&f.t>0){
  const velocityScale=64/Math.max(1,Math.hypot(f.vx,f.vy),Math.hypot(f.vx,f.impactVy));
  const dx=f.vx*velocityScale,dy=-vy*velocityScale;
  if(Math.abs(dx)>4&&Math.abs(dy)>4){
   arrow(px,py,dx,0,palette.x,2.5);
   arrow(px,py,0,dy,palette.y,2.5);
   line(px+dx,py,px+dx,py+dy,palette.y,1.15,"4 4");
   line(px,py+dy,px+dx,py+dy,palette.x,1.15,"4 4");
   arrow(px,py,dx,dy,palette.v,3.3);
  }else if(Math.abs(dx)>4)arrow(px,py,dx,0,palette.x,3.2);
  else arrow(px,py,0,dy,palette.y,3.2);
  arrow(541,108,0,35,palette.g,3);
  label(554,135,"aᵧ","start",17,palette.g);
 }
 element("circle",{cx:px,cy:py,r:7,fill:"#ffdd7c",stroke:"#fff4cf","stroke-width":2});
 if(!quiz){
  $("scrub").value=String(Math.round(1000*fraction));
  $("time-label").textContent=format(t)+" s";
  const hasApex=f.peakTime>0&&f.peakTime<f.t;
  $("apex").disabled=!hasApex;
  $("end").disabled=$("play").disabled=$("scrub").disabled=f.t<=0;
  $("phase").textContent=f.t===0?"No airborne interval at these starting settings. Raise the starting height or give the ball an upward velocity."
   : fraction===0?"Launch: compare the starting horizontal and vertical velocities."
   : fraction>=1?"End of flight: just before contact, gravity is still acting downward."
   : Math.abs(vy)<.035?"Highest point: vertical velocity is zero; gravity still acts downward."
   : vy>0?"Rising: gravity is reducing the upward velocity."
   :"Falling: the vertical velocity becomes more negative, so the ball speeds up downward.";
  const values=[["Horizontal displacement",f.xAt(t),"m"],["Height",f.yAt(t),"m"],["Horizontal velocity",f.vx,"m/s"],["Vertical velocity",vy,"m/s"],["Speed",Math.hypot(f.vx,vy),"m/s"],["Vertical acceleration",-g,"m/s²"]];
  $("measure").replaceChildren();
  for(const [name,num,unit] of values){
   const term=document.createElement("dt"), data=document.createElement("dd");
   term.textContent=name;data.textContent=format(num)+" "+unit;
   $("measure").append(term,data);
  }
  if($("explore-solution").open)exploreWork(t);
  drawMotion(t);
 }
}
function drawMotion(t){
 const f=flight,mode=$("graph-kind").value,safeTime=f.t||1;
 const data={
  position:[["Δx (m)",f.xAt],["y (m)",f.yAt],"Horizontal position changes at a constant rate. Vertical position curves because gravity changes vᵧ."],
  velocity:[["vₓ (m/s)",()=>f.vx],["vᵧ (m/s)",u=>f.vy-g*u],"The horizontal line is flat. The vertical line has slope −g and crosses zero at an interior highest point."],
  acceleration:[["aₓ (m/s²)",()=>0],["aᵧ (m/s²)",()=>-g],"Horizontal acceleration stays zero. Vertical acceleration stays −9.81 m/s², even at the highest point."]
 }[mode];
 const plot=$("motion-graph");drawing=plot;plot.replaceChildren();
 plot.setAttribute("aria-label",mode+" against time; horizontal above vertical, cursor at "+format(t)+" seconds");
 element("title",{},plot.getAttribute("aria-label"));
 const x0=102,x1=515,X=u=>x0+(x1-x0)*u/safeTime;
 for(let i=0;i<2;i++){
  const [name,at]=data[i],c=i?palette.y:palette.x, top=12+i*92, bot=top+71;
  const pts=Array.from({length:41},(_,j)=>[f.t*j/40,at(f.t*j/40)]);
  const vals=pts.map(p=>p[1]),lo=Math.min(...vals,0),hi=Math.max(...vals,0);
  const pad=Math.max(.25,(hi-lo)*.16),Y=v=>bot-(v-lo+pad)*(bot-top)/(hi-lo+2*pad);
  line(x0,top,x0,bot,"#7894ad",1.1,"","start");line(x0,Y(0),x1,Y(0),"#7894ad",1.1,"4 4","end");
  label(x0-7,top+14,name,"end",16,c);
  const tick=v=>String(Number(v.toFixed(1)));
  label(x1+6,Y(0)+5,"0","start",15,c);
  for(const mark of [lo,hi])if(mark!==0&&Math.abs(Y(mark)-Y(0))>13){
   line(x0,Y(mark),x1,Y(mark),"#344c65",1,"3 5");
   label(x1+6,Y(mark)+5,tick(mark),"start",15,c);
  }
  element("polyline",{points:pts.map(([u,v])=>X(u)+","+Y(v)).join(" "),fill:"none",stroke:c,"stroke-width":3});
  line(X(t),top,X(t),bot,"#ffe08f",1.25,"3 4");
  element("circle",{cx:X(t),cy:Y(at(t)),r:4.6,fill:"#ffe08f",stroke:"#0c192c","stroke-width":1.5});
 }
 label(x0,208,"0","middle",16);
 if(f.t>0)label(x1,208,format(f.t)+" s","end",16);
 label((x0+x1)/2,226,"Time after release","middle",16);
 $("graph-note").textContent=f.t>0?data[2]:"Choose settings with an airborne interval to see how the motion changes over time.";
}
function renderWork(el,steps){
 el.replaceChildren(...steps.map((text,i)=>{const p=document.createElement("p");p.textContent=(i+1)+". "+text;return p;}));
}
function exploreWork(t){
 const f=flight,n=format,v=f.vy-g*t;
 const steps=[];
 if($("level").value==="4U")steps.push("Resolve the starting velocity. vₓ₀ = "+n(f.s)+" cos("+n(f.a)+"°) = "+n(f.vx)+" m/s; vᵧ₀ = "+n(f.s)+" sin("+n(f.a)+"°) = "+n(f.vy)+" m/s.");
 steps.push("Horizontal: Δx = vₓ₀t = ("+n(f.vx)+")("+n(t)+") = "+n(f.xAt(t))+" m. With aₓ = 0, vₓ is still "+n(f.vx)+" m/s.");
 steps.push("Vertical position: y = y₀ + vᵧ₀t − ½gt² = "+n(f.h)+" + ("+n(f.vy)+")("+n(t)+") − ½("+n(g)+")("+n(t)+")² = "+n(f.yAt(t))+" m.");
 steps.push("Vertical velocity: vᵧ = vᵧ₀ − gt = "+n(f.vy)+" − ("+n(g)+")("+n(t)+") = "+n(v)+" m/s.");
 renderWork($("explore-work"),steps);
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
function showCourse(){
 const is4=$("level").value==="4U";
 $("basic-equations").hidden=is4;
 $("component-equations").hidden=!is4;
 $("demo-note").hidden=is4;
 $("components").hidden=$("derived-formulas").hidden=!is4;
 $("component-note").hidden=is4;
 $("given-vx").hidden=$("given-vy").hidden=is4;
 $("given-speed").hidden=$("given-angle").hidden=!is4;
 $("angle").min=is4?"-75":"0";if(!is4&&+$("angle").value<0)$("angle").value="0";
 $("catch-height").hidden=quiz||!is4;
 for(const option of $("setup").options){
  option.hidden=is4?option.value==="drop":fourOnly.includes(option.value);
  option.disabled=option.hidden;
 }
 if($("setup").selectedOptions[0]?.disabled)$("setup").value="mixed";
}
$("level").addEventListener("change",()=>{
 showCourse();
 if(quiz)regenerate();else explore();
});
showCourse();
$("sci").addEventListener("change",()=>{if(quiz)quizText();draw()});
$("setup").addEventListener("change",()=>{if(quiz)regenerate()});
$("focus").addEventListener("change",()=>{if(quiz)regenerate()});
$("fresh").addEventListener("click",regenerate);
for(const id of ["height","angle","speed","land","vx0","vy0"]) $(id).addEventListener("input",explore);
function jump(next){stop();fraction=next;draw();}
$("start").addEventListener("click",()=>jump(0));
$("apex").addEventListener("click",()=>{if(flight.t>0)jump(clamp(flight.peakTime/flight.t,0,1));});
$("end").addEventListener("click",()=>jump(1));
$("graph-kind").addEventListener("change",()=>drawMotion(flight.t*fraction));
$("explore-solution").addEventListener("toggle",()=>{if(!quiz&&$("explore-solution").open)exploreWork(flight.t*fraction);});
$("enlarge").addEventListener("click",()=>{
 stop();const copy=$("plot").cloneNode(true);copy.removeAttribute("id");
 $("viewer-stage").replaceChildren(copy);$("kin-viewer").showModal();$("close-viewer").focus();
});
$("close-viewer").addEventListener("click",()=>$("kin-viewer").close());
$("kin-viewer").addEventListener("close",()=>{$("viewer-stage").replaceChildren();$("enlarge").focus();});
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
 if(!quiz||!question)return;
 const digits="⁰¹²³⁴⁵⁶⁷⁸⁹";
 const raw=$("entry").value.trim().replace(/[−⁻]/g,"-").replace(/⁺/g,"+").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>digits.indexOf(c)).replace(/\s+/g,"").replace(/(?:[×x*])10\^?/i,"e");
 const val=question.choice?($("entry-choice").value===""?NaN:Number($("entry-choice").value)):/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)?Number(raw):NaN;
 if(!Number.isFinite(val)){$("feedback").textContent=question.choice?"Choose an answer.":"Enter a number, without units.";return}
 const {ans}=question, correct=question.choice?val===ans:(trigResult(question)?FPLAnswerRounding.matches(val,ans,1):FPLAnswerRounding.matchesSignificant(val,ans,3));
 const choice=question.choice;
 globalThis.FPLTrackCheck?.("quiz",question,correct,{prompt:$("story").textContent+" "+question.text,formula:question.basic?basicFormulas:"vₓ₀ = v₀ cos θ; vᵧ₀ = v₀ sin θ. Δx = vₓ₀t; y = y₀ + vᵧ₀t − ½gt²; vᵧ = vᵧ₀ − gt.",answer:choice?choice[1][val]:$("entry").value,correctAnswer:choice?choice[1][ans]:gradeText(ans,question)+" "+question.unit,solution:question.work.join("\n"),figure:["plot","figure",true]});
 $("feedback").textContent=correct?"Correct.":choice?"Not quite. Try another answer.":"Not quite. Check your sign, units and rounding, then try again.";
});
$("setup-label").hidden=true;
explore();
})();
