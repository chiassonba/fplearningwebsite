(() => {
"use strict";
const $=id=>document.getElementById(id), abs=x=>x<0n?-x:x;
function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b]}return a;}
function r(n,d=1n){
 if(d===0n)throw Error("The denominator cannot be zero.");
 if(d<0n){n=-n;d=-d}
 const k=gcd(n,d);
 return {n:n/k,d:d/k};
}
const Z=r(0n), O=r(1n);
const neg=a=>r(-a.n,a.d), add=(a,b)=>r(a.n*b.d+b.n*a.d,a.d*b.d), mul=(a,b)=>r(a.n*b.n,a.d*b.d);
const div=(a,b)=>r(a.n*b.d,a.d*b.n), fmt=a=>String(a.n).replace("-","−")+(a.d===1n?"":"/"+a.d), plain=a=>fmt(a).replace("−","-"), num=a=>Number(a.n)/Number(a.d);
const equal=(a,b)=>a.n===b.n&&a.d===b.d;
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), rr=(a,b)=>r(BigInt(rnd(a,b)));
const lcm=(a,b)=>a/gcd(a,b)*b, ci=a=>r(BigInt(a));
function parse(raw){
 const s=String(raw).trim().replace(/[−–]/g,"-");
 if(/^[+-]?\d{1,7}\s*\/\s*[+-]?\d{1,7}$/.test(s)){
  const [n,d]=s.split("/").map(x=>BigInt(x.trim()));return r(n,d);
 }
 if(!/^[+-]?(?:\d{1,7}(?:\.\d{0,7})?|\.\d{1,7})$/.test(s))throw Error("Enter a whole number, a fraction, or a decimal.");
 const [whole,tail=""]=s.replace(/^[+-]/,"").split(".");
 return r(BigInt((whole||"0")+tail)*(s[0]==="-"?-1n:1n),10n**BigInt(tail.length));
}
function model(A,B,C){
 const den=lcm(lcm(A.d,B.d),C.d);
 let ns=[A,B,C].map(x=>x.n*den/x.d), common=gcd(gcd(ns[0],ns[1]),ns[2])||1n;
 if((ns.find(x=>x!==0n)||1n)<0n)common=-common;
 ns=ns.map(x=>r(x/common));
 return {A,B,C,std:ns,kind:!A.n&&!B.n?(C.n?"none":"all"):!B.n?"vertical":"line",
   m:B.n?div(neg(A),B):null,b:B.n?div(C,B):null,x:A.n?div(C,A):null};
}
function term(c,variable){
 if(!c.n)return "";
 const v=r(abs(c.n),c.d);
 return (c.n<0n?"−":"")+(equal(v,O)?"":v.d===1n?fmt(v):"("+fmt(v)+")")+variable;
}
function terms(a,b){
 if(!a)return b||"0";
 if(!b)return a;
 return a+(b[0]==="−"?" − "+b.slice(1):" + "+b);
}
function standard([a,b,c]){return terms(term(a,"x"),term(b,"y"))+" = "+fmt(c);}
function slope(m,b){return "y = "+terms(term(m,"x"),b.n?fmt(b):"");}
const sv="http://www.w3.org/2000/svg";
const {fraction,exact,reference,fromPoints,render,plain:printSlope,arrows}=globalThis.FPLSlopeMath;
$("slope-reference").append(render({lines:reference}));
$("standard-reference").append(render({lines:["m",[fraction("−A","B")]]}),render({lines:["b",[fraction("C","B")]]}));
function coefficientSteps(symbol,numerator,denominator,n,d,value){
 return {lines:[symbol,[fraction(numerator,denominator)],[fraction(fmt(n),fmt(d))],[exact(fmt(value))]]};
}
let quiz=false, q=null, live=null, inputForm="standard", recent=[];
function props(entries){
 const list=$("properties");
 list.replaceChildren();
 for(const [key,val] of entries){
  const dt=document.createElement("dt"),dd=document.createElement("dd");
  dt.textContent=key;dd.textContent=val;list.append(dt,dd);
 }
}
function modify(){
 try {
  live=inputForm==="standard"?model(...["A","B","C"].map(id=>parse($(id).value))):model(neg(parse($("m").value)),O,parse($("b").value));
  $("input-note").textContent="";
 } catch(e){
  live=null;$("input-note").textContent=e.message;$("plot-note").textContent="Enter a valid equation to see the graph.";props([]);$("explore-steps").hidden=true;draw();return;
 }
 const {A,B,C,std,kind,m,b,x}=live;
 $("explore-steps").hidden=false;
 $("plot-note").textContent=kind==="line"||kind==="vertical"?"Arrows show that the line continues in both directions. Marked points are the intercepts when they are unique.":kind==="all"?"Every point satisfies this equation. There is no single line.":"No point satisfies this equation.";
 if(kind==="all"||kind==="none"){
  props([["Standard form",standard(std)],["Result",kind==="all"?"Every point on the plane":"No solutions"]]);
  $("convert").textContent=kind==="all"?"The equation says 0 = 0. No variable has been restricted.":"Both variable coefficients are zero, but the right side is not zero. A false equality cannot describe a line.";
 }else if(kind==="vertical"){
  props([["Standard form",standard(std)],["Equation","x = "+fmt(x)],["Slope","Undefined"],["x-intercept","("+fmt(x)+", 0)"],["y-intercept",x.n?"None":"Every point on the y-axis"]]);
  $("convert").textContent="There is no y term. Divide both sides by "+fmt(A)+" to get x = "+fmt(x)+". A vertical line does not have a finite slope or a slope-intercept form.";
 }else{
  props([["Standard form",standard(std)],["Slope-intercept",slope(m,b)],["Slope",fmt(m)],["x-intercept",A.n?"("+fmt(x)+", 0)":C.n?"None":"Every point on the x-axis"],["y-intercept","(0, "+fmt(b)+")"]]);
  const convert=$("convert");
  if(inputForm==="slope")convert.textContent="Move the x term to the left. Clear denominators, divide the coefficients by their common factor if possible, and make the first nonzero left coefficient positive: "+standard(std)+".";
  else convert.replaceChildren("Isolate the y term, then divide both sides by "+fmt(B)+".",
    render(coefficientSteps("m","−A","B",neg(A),B,m)),
    render(coefficientSteps("b","C","B",C,B,b)),
    "So "+slope(m,b)+".");
 }
 draw();
}
function create(tag,attrs,content){
 const n=document.createElementNS(sv,tag);
 for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
 if(content!==undefined)n.textContent=content;
 $("graph").append(n);
 return n;
}
function graphLine(x1,y1,x2,y2,stroke,w=2,ends){create("line",{x1,y1,x2,y2,stroke,"stroke-width":w,...(ends?{"data-graph-arrow":ends}:{})});}
function extendingLine(x1,y1,x2,y2,stroke,width,dashes){
 if(Math.hypot(x2-x1,y2-y1)<1)return;
 create("line",{x1,y1,x2,y2,stroke,"stroke-width":width,...(dashes?{"stroke-dasharray":dashes}:{})});
 for(const points of arrows(x1,y1,x2,y2))create("polyline",{points,stroke,fill:"none","stroke-width":width,"stroke-linejoin":"round","stroke-linecap":"round","data-line-end":""});
}
function graphText(x,y,text,anchor="start"){create("text",{x,y,fill:"#dcf0ff","text-anchor":anchor,"font-size":"17","font-family":"system-ui,sans-serif"},text);}
const emptyPlot="Open the worked solution to see the graph.";
const formula="Standard form: Ax + By = C. For B ≠ 0, y = mx + b with m = −A/B and b = C/B. For B = 0 and A ≠ 0, x = C/A. Set the other variable to zero to find an intercept.";
const graphValue=n=>String(Number(n.toFixed(3))).replace(/^-/, "−");
function drawContext(M, chart) {
 const {xlabel,ylabel,last,samples=[]}=chart;
 const m=num(M.m), b=num(M.b), end=m*last+b;
 const rawMax=Math.max(1,b,end), rawMin=Math.min(0,b,end);
 const roundedStep=value=>{const mag=10**Math.floor(Math.log10(value));const ratio=value/mag;return mag*(ratio<=1?1:ratio<=2?2:ratio<=5?5:10);};
 const step=roundedStep((rawMax-rawMin)/5), lower=Math.floor(rawMin/step)*step, upper=Math.ceil(rawMax/step)*step;
 const x=x=>76+400*x/last, y=v=>340-284*(v-lower)/(upper-lower);
 const axis="#aec4e3", grid="#334d67";
 for(let t=lower;t<=upper;t+=step){
  graphLine(76,y(t),476,y(t),t===0?axis:grid,1.25,t===0?"end":null);
  graphText(65,y(t)+5,graphValue(t),"end");
 }
 graphLine(76,y(lower),76,y(upper),axis,2,"end");
 graphText(76,32,ylabel,"start");
 const interval=Math.max(1,Math.ceil(last/5));
 const keyTicks=[...new Set([0,...samples,last])].sort((a,b)=>a-b);
 const tickValues=keyTicks.filter((t,i)=>i===keyTicks.length-1||keyTicks[i+1]-t>=last/13);
 for(let t=interval;t<last;t+=interval)if(keyTicks.every(key=>Math.abs(key-t)>=Math.max(1,last/11)))tickValues.push(t);
 for(const t of tickValues){
  graphLine(x(t),y(lower),x(t),y(upper),t===0?axis:grid,1);
  graphText(x(t),y(lower)+24,graphValue(t),"middle");
 }
 graphText(276,399,xlabel,"middle");
 graphLine(x(0),y(b),x(last),y(end),"#7bdeb9",3.5);
 const markers=new Map([[0,b]]);
 for(const t of samples)markers.set(t,t*m+b);
 for(const [h,v] of markers)create("circle",{cx:x(h),cy:y(v),r:5.5,fill:"#ffe092",stroke:"#0b1828","stroke-width":2});
 $("graph").setAttribute("aria-label",ylabel+" against "+xlabel+". Marked points: "+Array.from(markers,([h,v])=>"("+graphValue(h)+", "+graphValue(v)+")").join("; ")+".");
}
function draw(report=false){
 const svg=$("graph");svg.replaceChildren();
 const M=quiz?($("solution").open||report===true?q.line:null):live;
 if(M&&quiz&&q.chart){
  drawContext(M,q.chart);
  if($("viewer").open)copyGraphToViewer();
  return;
 }
 const visible=M&&(M.kind==="line"||M.kind==="vertical");
 const plot=visible?[M.x?num(M.x):0,M.b?num(M.b):0].map(Math.abs):[0,0];
 const minExtent=6;
 // Keep nearly horizontal/vertical lines legible without zooming so far out to meet a very distant intercept.
 const near=visible&&M.kind==="vertical"?plot[0]:visible?Math.abs(num(M.C))/Math.hypot(num(M.A),num(M.B)):0;
 const desired=Math.max(quiz&&q?.other?Math.max(minExtent,Math.abs(num(q.other.b))*1.1):minExtent,near*1.4,Math.min(Math.max(...plot)*1.19,Math.max(12,near*4)));
 const big=10**Math.floor(Math.log10(desired)); const range=Math.ceil(desired/big)*big;
 const sx=x=>262.5+170*x/range,sy=y=>210-170*y/range;
 graphLine(sx(-range),sy(0),sx(range),sy(0),"#aec4e3",2,"both");graphLine(sx(0),sy(-range),sx(0),sy(range),"#aec4e3",2,"both");
 graphText(sx(range)+13,sy(0)+5,"x");graphText(sx(0)+12,sy(range)+1,"y");graphText(sx(0)+8,sy(0)+23,"0");
 for(const s of [-1,1]){
  for(const k of [1,2]){
   const value=s*k*range/2;
   const x=sx(value), y=sy(value);
   graphLine(x,sy(0)-4,x,sy(0)+4,"#aec4e3",1);
   graphLine(sx(0)-4,y,sx(0)+4,y,"#aec4e3",1);
   graphText(x,sy(0)+23,String(value),"middle");
   graphText(sx(0)-9,y+6,String(value),"end");
  }
 }
 if(visible){
  const plotLine=(model,colour,width,dashes)=>{
   const a=num(model.A),b=num(model.B),c=num(model.C),edges=[];
   const addPoint=(x,y)=>{
    if(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=range+1e-8&&Math.abs(y)<=range+1e-8&&!edges.some(([u,v])=>Math.hypot(x-u,y-v)<1e-8))edges.push([x,y]);
   };
   for(const side of [-range,range]){
    if(b)addPoint(side,(c-a*side)/b);
    if(a)addPoint((c-b*side)/a,side);
   }
   if(edges.length>=2)extendingLine(sx(edges[0][0]),sy(edges[0][1]),sx(edges[1][0]),sy(edges[1][1]),colour,width,dashes);
  };
  plotLine(M,"#7bdeb9",4);
  if(quiz&&q.other)plotLine(q.other,"#d5baff",3,"8 6");
 const marks=[];
  if(M.x&&Math.abs(num(M.x))<=range)marks.push([num(M.x),0]);
  if(M.b&&Math.abs(num(M.b))<=range&&!(marks.length&&M.b.n===0n&&M.x.n===0n))marks.push([0,num(M.b)]);
  for(const [x,y] of marks)create("circle",{cx:sx(x),cy:sy(y),r:6,fill:"#ffe092",stroke:"#0b1828","stroke-width":2});
  svg.setAttribute("aria-label",standard(M.std)+(quiz&&q.other?". Second line: "+standard(q.other.std):"")+". Arrows show that each line continues in both directions. Marked points show unique intercepts in view.");
 }else{
  const caption=quiz?emptyPlot:M&&M.kind==="all"?"Every point is a solution":M&&M.kind==="none"?"No solutions":"Enter a valid equation";
  graphText(262.5,406,caption,"middle");
  svg.setAttribute("aria-label",caption);
 }
 if($("viewer").open)copyGraphToViewer();
}
const pick=values=>values[rnd(0,values.length-1)];
const pools={
 application:["rental","reservoir","work","break-even"],
 algebra:["convert","back","intercepts","points","vertical"],
 theory:["comparison","interpret","equivalent"]
};
let bag=[],deck={};
function mixedType(){
 if(!bag.length)bag=["application","application","application","application","application","algebra","algebra","algebra","theory","theory"];
 const bucket=bag.splice(rnd(0,bag.length-1),1)[0];
 if(!deck[bucket]?.length)deck[bucket]=[...pools[bucket]];
 return deck[bucket].splice(rnd(0,deck[bucket].length-1),1)[0];
}
function application(type){
 const make=(m,b)=>model(ci(-m),O,ci(b));
 if(type==="rental"){
  const fee=rnd(8,24), rate=rnd(4,12), h=rnd(2,7);
  return {line:make(rate,fee),prompt:"A bike rental costs $"+fee+" to start and $"+rate+" per hour. Find the total cost after "+h+" hours.",chart:{xlabel:"Rental time (h)",ylabel:"Total cost ($)",last:h+2,samples:[h]},labels:["Total cost ($)"],answers:[ci(fee+rate*h)],steps:["The hourly rate is the slope: "+rate+" dollars per hour. The starting charge is the intercept: $"+fee+".","Use C = "+rate+"h + "+fee+" at h = "+h+". The total is $"+(fee+rate*h)+"."]};
 }
 if(type==="reservoir"){
  const rate=rnd(4,12), time=rnd(5,20), start=rate*time;
  return {line:make(-rate,start),prompt:"A rain barrel contains "+start+" L and drains at a constant rate of "+rate+" L/min. How many minutes pass before it empties?",chart:{xlabel:"Time (min)",ylabel:"Water remaining (L)",last:time,samples:[time]},labels:["Time (min)"],answers:[ci(time)],steps:["At time t minutes, the volume is V = "+start+" − "+rate+"t.","The barrel is empty when V = 0, so t = "+start+" ÷ "+rate+" = "+time+" min. This is the t-intercept."]};
 }
 if(type==="work"){
  const b=rnd(20,80), rate=rnd(18,27), h1=rnd(1,4),h2=h1+rnd(2,6);
  return {line:make(rate,b),prompt:"A student starts with some savings and earns the same amount every hour. Their savings total $"+(b+rate*h1)+" after "+h1+" hours of work and $"+(b+rate*h2)+" after "+h2+" hours. Find their hourly pay and starting savings.",chart:{xlabel:"Hours worked (h)",ylabel:"Savings ($)",last:h2+2,samples:[h1,h2]},labels:["Hourly pay ($/h)","Starting savings ($)"],answers:[ci(rate),ci(b)],steps:[{lines:["m",[fraction("change in savings","change in hours")],[fraction("$"+(b+rate*h2)+" − $"+(b+rate*h1),h2+" h − "+h1+" h")],[fraction("$"+rate*(h2-h1),(h2-h1)+" h")],["$"+rate+" per hour"]]},"Subtract the pay for the first "+h1+" hours from the first total. Starting savings = $"+b+"."]};
 }
 const cost=rnd(3,9),price=cost+rnd(2,8), n=rnd(12,34), fixed=n*(price-cost);
 return {line:make(price-cost,-fixed),prompt:"A school club pays $"+fixed+" for its booth, spends $"+cost+" per item, and sells each item for $"+price+". How many items must it sell to break even?",chart:{xlabel:"Items sold (whole items)",ylabel:"Profit ($)",last:n+5,samples:[n]},labels:["Items sold"],answers:[ci(n)],steps:["Each item contributes $"+(price-cost)+" after its per-item cost. The profit equation is P = "+(price-cost)+"x − "+fixed+".","Profit is zero at break-even: x = "+fixed+" ÷ "+(price-cost)+" = "+n+" items."]};
}
function theory(type){
 const m=pick([-1,1])*rnd(2,8),b=rnd(-12,12), line=model(ci(-m),O,ci(b));
 if(type==="comparison"){
  const which=rnd(0,2), other=which===0?ci(m):which===1?r(-1n,BigInt(m)):ci(1-m), b2=ci(b+rnd(1,7));
  return {line,other:model(neg(other),O,b2),prompt:"Compare "+slope(ci(m),ci(b))+" and "+slope(other,b2)+". How are the two lines related?",labels:["Relationship"],answers:[ci(which+1)],options:["Parallel","Perpendicular","Neither"],steps:[which===0?"The two slopes are equal and the intercepts are different, so these lines are parallel.":which===1?"The slopes are negative reciprocals: their product is −1. The lines are perpendicular.":"The slopes are neither equal nor negative reciprocals, so neither relationship applies."]};
 }
 if(type==="interpret"){
  const rate=rnd(2,12), base=rnd(15,40);
  return {line:model(ci(-rate),O,ci(base)),prompt:"A delivery charge in dollars follows C = "+rate+"d + "+base+", where d is distance in kilometres. What does "+base+" represent?",chart:{xlabel:"Distance (km)",ylabel:"Total charge ($)",last:10},labels:["Meaning of the constant"],answers:[O],options:["The charge at 0 km","The charge per kilometre","Distance for a free trip"],steps:["The constant is the vertical intercept. With d = 0, the charge is $"+base+". The coefficient of d is the charge per kilometre."]};
 }
 const c=rnd(-24,24),k=pick([-4,-3,2,3,4]),same=rnd(0,1)===1, A=ci(m),B=ci(b===0?1:b),C=ci(c);
 const second=[ci(m*k),ci(num(B)*k),ci(c*k+(same?0:k*Math.abs(num(B))*rnd(2,4)))];
 return {line:model(A,B,C),other:model(...second),coincident:same,prompt:"Do "+standard([A,B,C])+" and "+standard(second)+" describe the same line?",labels:["Equivalence"],answers:[same?O:ci(2)],options:["Yes, the same line","No, different lines"],steps:[same?"Every coefficient and the constant were multiplied by "+k+". Scaling both sides by a nonzero value preserves every solution.":"The coefficients share a scale factor of "+k+", but the right-hand constant does not. The equations cannot describe the same line."]};
}

function generate(focus){
 const type=focus==="mixed"?mixedType():focus;
 const bucket=Object.keys(pools).find(key=>pools[key].includes(type))||"algebra";
 for(let attempt=0;attempt<30;attempt++){
  const nonzero=(a,b)=>{let x;do{x=rnd(a,b)}while(!x);return x};
  let line, prompt, labels, answers, steps, options,other,chart,coincident;
  if(bucket==="application")({line,prompt,labels,answers,steps,chart}=application(type));
  else if(bucket==="theory")({line,prompt,labels,answers,steps,options,other,chart,coincident}=theory(type));
  else if(type==="points"){
   const x1=rnd(-8,5),x2=x1+rnd(1,6),y1=rnd(-9,9),y2=y1+nonzero(-12,12);
   const m=r(BigInt(y2-y1),BigInt(x2-x1)), b=add(ci(y1),neg(mul(m,ci(x1))));
   line=model(neg(m),O,b);prompt="A line passes through ("+fmt(ci(x1))+", "+fmt(ci(y1))+") and ("+fmt(ci(x2))+", "+fmt(ci(y2))+"). Find m and b in y = mx + b.";
   labels=["Slope m","Intercept b"];answers=[m,b];
   steps=[fromPoints(x1,y1,x2,y2,fmt(m)),"Substitute the first point into y = mx + b and isolate b. That gives b = "+fmt(b)+".",slope(m,b)];
  }else if(type==="vertical"){
   const a=ci(nonzero(-7,7)), c=rr(-25,25);line=model(a,Z,c);
   prompt="Write "+standard([a,Z,c])+" in the form x = k. Enter k.";
   labels=["Value of k"];answers=[line.x];
   steps=["The equation has no y term.","Divide both sides by "+fmt(a)+" to get x = "+fmt(line.x)+".","The line is vertical. Its slope is undefined because the change in x is zero."];
  }else{
   const a=ci(nonzero(-9,9)),b=ci(nonzero(-9,9)),c=ci(nonzero(-29,29));
   line=model(a,b,c);
   if(type==="convert"){
    prompt="Rewrite "+standard([a,b,c])+" as y = mx + b. Find m and b.";
    labels=["Slope m","Intercept b"];answers=[line.m,line.b];
    steps=["Move the x term to the right: "+term(b,"y")+" = "+terms(term(neg(a),"x"),fmt(c))+".","Divide each term by "+fmt(b)+".",coefficientSteps("m","−A","B",neg(a),b,line.m),coefficientSteps("b","C","B",c,b,line.b),slope(line.m,line.b)];
   }else if(type==="back"){
    prompt="Rewrite "+slope(line.m,line.b)+" as Ax + By = C. Use integer coefficients with no common factor greater than 1 and A positive.";
    labels=["Coefficient A","Coefficient B","Constant C"];answers=line.std;
    steps=["Move the x term to the left, then clear the denominators.","Reduce the three coefficients by any common factor and multiply both sides by −1 if A is negative.",standard(line.std)];
   }else{
    prompt="Find both intercepts of "+standard([a,b,c])+". Enter the x-coordinate where the line crosses the x-axis and the y-coordinate where it crosses the y-axis.";
    labels=["x-intercept: x","y-intercept: y"];answers=[line.x,line.b];
    steps=["On the x-axis, y = 0. Solve "+term(a,"x")+" = "+fmt(c)+" to get x = "+fmt(line.x)+".","On the y-axis, x = 0. Solve "+term(b,"y")+" = "+fmt(c)+" to get y = "+fmt(line.b)+".","The intercepts are ("+fmt(line.x)+", 0) and (0, "+fmt(line.b)+")."];
   }
  }
  const key=type+":"+prompt;
  if(!recent.includes(key)||attempt===29){recent=[...recent.slice(-15),key];return {line,prompt,labels,answers,steps,type,bucket,options,other,chart,coincident};}
 }
}
function newQuiz(){
 q=generate($("focus").value);
 $("quiz").dataset.questionFamily=q.bucket;$("quiz").dataset.questionType=q.type;
 $("prompt").textContent=q.prompt;$("feedback").textContent="";
 $("solution").open=false;$("zoom").disabled=true;$("plot-note").textContent=emptyPlot;
 $("slots").replaceChildren();
 q.labels.forEach((name,i)=>{
  const label=document.createElement("label"),input=document.createElement(q.options?"select":"input");
  if(q.options)input.replaceChildren(new Option("Choose an answer",""),...q.options.map((x,j)=>new Option(x,j+1)));
  label.textContent=name;input.id="answer-"+i;input.required=true;input.autocomplete="off";label.append(input);$("slots").append(label);
 });
 $("steps").replaceChildren();
 for(const step of q.steps){const li=document.createElement("li");li.append(typeof step==="string"?step:render(step));$("steps").append(li);}
 draw();
}
$("form").addEventListener("change",()=>{
 if(!live||($("form").value==="slope"&&live.kind!=="line")){
  $("form").value=inputForm;$("input-note").textContent=live?"Only nonvertical lines have slope-intercept form.":"Complete the equation first.";return;
 }
 const next=$("form").value;
 if(next==="slope"){$("m").value=plain(live.m);$("b").value=plain(live.b);}
 else live.std.forEach((v,i)=>$(["A","B","C"][i]).value=plain(v));
 inputForm=next;$("stdFields").hidden=next!=="standard";$("slopeFields").hidden=next!=="slope";modify();
});
for(const id of ["A","B","C","m","b"])$(id).addEventListener("input",modify);
$("mode").addEventListener("click",()=>{
 quiz=!quiz;if(quiz){bag=[];deck={};}$("mode").textContent=quiz?"Exit quiz mode":"Quiz mode";$("mode").setAttribute("aria-pressed",quiz);
 $("explore").hidden=quiz;$("quiz").hidden=!quiz;$("work-heading").textContent=quiz?"Practice":"Explore a relation";
 if(quiz)newQuiz();else{$("zoom").disabled=false;modify();}
});
$("focus").addEventListener("change",newQuiz);$("new").addEventListener("click",newQuiz);
$("solution").addEventListener("toggle",()=>{if(quiz){
 const solution=$("solution");
 $("zoom").disabled=!solution.open;
 $("plot-note").textContent=solution.open?(q.chart?"The graph uses the problem’s quantities and units. Markers show values used in the solution.":q.coincident?"The solid and dashed lines lie exactly on top of each other.":q.other?"The first line is solid; the second line is dashed.":"Arrows show that the line continues in both directions. Marked points are the intercepts when they are unique."):emptyPlot;
 draw();
}});
$("answers").addEventListener("submit",event=>{
 event.preventDefault();
 try{
  const entered=q.answers.map((_,i)=>parse($("answer-"+i).value));
  const missing=q.answers.map((value,i)=>equal(value,entered[i])?null:q.labels[i]).filter(Boolean);
  const display=(value,i)=>q.options?q.options[num(value)-1]:q.labels[i]+": "+fmt(value);
  if(globalThis.FPLTrackCheck){
   const needsDraw=!$("solution").open;
   if(needsDraw)draw(true);
   try{globalThis.FPLTrackCheck("quiz",q,!missing.length,{prompt:q.prompt,answer:entered.map(display).join("; "),correctAnswer:q.answers.map(display).join("; "),solution:q.steps.map(printSlope),formula,figure:["graph","figure",true]});}
   finally{if(needsDraw)draw();}
  }
  $("feedback").textContent=missing.length?"Check "+missing.join(", ")+". Use exact values rather than rounded decimals.":"Correct.";
 }catch(e){$("feedback").textContent=e.message;}
});
function copyGraphToViewer(){
 const graph=$("graph").cloneNode(true);
 graph.removeAttribute("id");
 $("enlarged").replaceChildren(graph);
}
$("zoom").addEventListener("click",()=>{copyGraphToViewer();$("viewer").showModal();});
$("close").addEventListener("click",()=>$("viewer").close());
modify();
})();
