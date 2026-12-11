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
 $("plot-note").textContent=kind==="line"||kind==="vertical"?"Marked points are the intercepts when they are unique.":kind==="all"?"Every point satisfies this equation. There is no single line.":"No point satisfies this equation.";
 if(kind==="all"||kind==="none"){
  props([["Standard form",standard(std)],["Result",kind==="all"?"Every point on the plane":"No solutions"]]);
  $("convert").textContent=kind==="all"?"The equation says 0 = 0. No variable has been restricted.":"Both variable coefficients are zero, but the right side is not zero. A false equality cannot describe a line.";
 }else if(kind==="vertical"){
  props([["Standard form",standard(std)],["Equation","x = "+fmt(x)],["Slope","Undefined"],["x-intercept","("+fmt(x)+", 0)"],["y-intercept",x.n?"None":"Every point on the y-axis"]]);
  $("convert").textContent="There is no y term. Divide both sides by "+fmt(A)+" to get x = "+fmt(x)+". A vertical line does not have a finite slope or a slope-intercept form.";
 }else{
  props([["Standard form",standard(std)],["Slope-intercept",slope(m,b)],["Slope",fmt(m)],["x-intercept",A.n?"("+fmt(x)+", 0)":C.n?"None":"Every point on the x-axis"],["y-intercept","(0, "+fmt(b)+")"]]);
  $("convert").textContent=inputForm==="slope"?"Move the x term to the left. Clear denominators, divide the coefficients by their common factor if possible, and make the first nonzero left coefficient positive: "+standard(std)+".":"Isolate the y term, then divide both sides by "+fmt(B)+". The slope is −A/B = "+fmt(m)+" and the y-intercept is b = C/B = "+fmt(b)+". So "+slope(m,b)+".";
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
function graphLine(x1,y1,x2,y2,stroke,w=2){create("line",{x1,y1,x2,y2,stroke,"stroke-width":w});}
function graphText(x,y,text,anchor="start"){create("text",{x,y,fill:"#dcf0ff","text-anchor":anchor,"font-size":"17","font-family":"system-ui,sans-serif"},text);}
function draw(){
 const svg=$("graph");svg.replaceChildren();
 const M=quiz?($("solution").open?q.line:null):live;
 const visible=M&&(M.kind==="line"||M.kind==="vertical");
 const plot=visible?[M.x?num(M.x):0,M.b?num(M.b):0].map(Math.abs):[0,0];
 const minExtent=6;
 // Keep nearly horizontal/vertical lines legible without zooming so far out to meet a very distant intercept.
 const near=visible&&M.kind==="vertical"?plot[0]:visible?Math.abs(num(M.C))/Math.hypot(num(M.A),num(M.B)):0;
 const desired=Math.max(minExtent,near*1.4,Math.min(Math.max(...plot)*1.19,Math.max(12,near*4)));
 const big=10**Math.floor(Math.log10(desired)); const range=Math.ceil(desired/big)*big;
 const sx=x=>262.5+170*x/range,sy=y=>210-170*y/range;
 graphLine(sx(-range),sy(0),sx(range),sy(0),"#aec4e3");graphLine(sx(0),sy(-range),sx(0),sy(range),"#aec4e3");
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
  const a=num(M.A),b=num(M.B),c=num(M.C), edges=[];
  const addPoint=(x,y)=>{if(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=range+1e-8&&Math.abs(y)<=range+1e-8&&!edges.some(([u,v])=>Math.hypot(x-u,y-v)<1e-8))edges.push([x,y]);}
  for(const side of [-range,range]){
   if(b)addPoint(side,(c-a*side)/b);
   if(a)addPoint((c-b*side)/a,side);
  }
  if(edges.length>=2)graphLine(sx(edges[0][0]),sy(edges[0][1]),sx(edges[1][0]),sy(edges[1][1]),"#7bdeb9",4);
  const marks=[];
  if(M.x&&Math.abs(num(M.x))<=range)marks.push([num(M.x),0]);
  if(M.b&&Math.abs(num(M.b))<=range&&!(marks.length&&M.b.n===0n&&M.x.n===0n))marks.push([0,num(M.b)]);
  for(const [x,y] of marks)create("circle",{cx:sx(x),cy:sy(y),r:6,fill:"#ffe092",stroke:"#0b1828","stroke-width":2});
  svg.setAttribute("aria-label",standard(M.std)+". Marked points show unique intercepts in view.");
 }else{
  const caption=quiz?($('solution').hidden?"Try the question to unlock the graph.":"Open the worked solution to see the graph."):M&&M.kind==="all"?"Every point is a solution":M&&M.kind==="none"?"No solutions":"Enter a valid equation";
  graphText(262.5,406,caption,"middle");
  svg.setAttribute("aria-label",caption);
 }
 if($("viewer").open)copyGraphToViewer();
}
const types=["convert","back","intercepts","points","vertical"];
function generate(focus){
 for(let attempt=0;attempt<30;attempt++){
  const type=focus==="mixed"?types[rnd(0,types.length-1)]:focus;
  const nonzero=(a,b)=>{let x;do{x=rnd(a,b)}while(!x);return x};
  let line, prompt, labels, answers, steps;
  if(type==="points"){
   const x1=rnd(-8,5),x2=x1+rnd(1,6),y1=rnd(-9,9),y2=y1+nonzero(-12,12);
   const m=r(BigInt(y2-y1),BigInt(x2-x1)), b=add(ci(y1),neg(mul(m,ci(x1))));
   line=model(neg(m),O,b);prompt="A line passes through ("+fmt(ci(x1))+", "+fmt(ci(y1))+") and ("+fmt(ci(x2))+", "+fmt(ci(y2))+"). Find m and b in y = mx + b.";
   labels=["Slope m","Intercept b"];answers=[m,b];
   steps=["Let m represent the change in y divided by the change in x. Here m = ("+fmt(ci(y2))+" − ("+fmt(ci(y1))+")) / ("+fmt(ci(x2))+" − ("+fmt(ci(x1))+")) = "+fmt(m)+".","Substitute the first point into y = mx + b and isolate b. That gives b = "+fmt(b)+".",slope(m,b)];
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
    steps=["Move the x term to the right: "+term(b,"y")+" = "+terms(term(neg(a),"x"),fmt(c))+".","Divide each term by "+fmt(b)+": m = "+fmt(line.m)+" and b = "+fmt(line.b)+".",slope(line.m,line.b)];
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
  if(!recent.includes(key)||attempt===29){recent=[...recent.slice(-15),key];return {line,prompt,labels,answers,steps,type};}
 }
}
function newQuiz(){
 q=generate($("focus").value);
 $("prompt").textContent=q.prompt;$("feedback").textContent="";
 $("solution").open=false;$("solution").hidden=true;$("zoom").disabled=true;$("plot-note").textContent="Try the question to unlock the worked solution and its graph.";
 $("slots").replaceChildren();
 q.labels.forEach((name,i)=>{
  const label=document.createElement("label"),input=document.createElement("input");
  label.textContent=name;input.id="answer-"+i;input.required=true;input.autocomplete="off";label.append(input);$("slots").append(label);
 });
 $("steps").replaceChildren();
 for(const step of q.steps){const li=document.createElement("li");li.textContent=step;$("steps").append(li);}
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
 quiz=!quiz;$("mode").textContent=quiz?"Exit quiz mode":"Quiz mode";$("mode").setAttribute("aria-pressed",quiz);
 $("explore").hidden=quiz;$("quiz").hidden=!quiz;$("work-heading").textContent=quiz?"Practice":"Explore a relation";
 if(quiz)newQuiz();else{$("zoom").disabled=false;modify();}
});
$("focus").addEventListener("change",newQuiz);$("new").addEventListener("click",newQuiz);
$("solution").addEventListener("toggle",()=>{if(quiz){
 const solution=$("solution");
 $("zoom").disabled=!solution.open;
 $("plot-note").textContent=solution.open?"Marked points are the intercepts when they are unique.":solution.hidden?"Try the question to unlock the worked solution and its graph.":"Open the worked solution to see the graph.";
 draw();
}});
$("answers").addEventListener("submit",event=>{
 event.preventDefault();
 try{
  const entered=q.answers.map((_,i)=>parse($("answer-"+i).value));
  const missing=q.answers.map((value,i)=>equal(value,entered[i])?null:q.labels[i]).filter(Boolean);
  $("solution").hidden=false;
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
