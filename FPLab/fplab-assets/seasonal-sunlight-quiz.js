(() => {
"use strict";
const el=id=>document.getElementById(id), R0=6371, eps=23.44, radians=Math.PI/180;
const mode=el("sunlight-quiz-mode"), level=el("ssq-level"), topic=el("ssq-topic"), form=el("ssq-form");
const kinds={angle:"Dates and Sun angle",area:"Ground footprint",air:"Air-path distance",intensity:"Light intensity"};
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[rand(0,a.length-1)];
const {format,matches}=globalThis.FPLAnswerRounding;
const fixed=(x,n=2)=>format(x,n);
const sine=x=>Math.sin(x*radians);
const stamp=d=>new Intl.DateTimeFormat("en-CA",{month:"short",day:"numeric",timeZone:"UTC"}).format(new Date(Date.UTC(2025,0,d+1)));
const dateText=d=>stamp(d)+" (day "+(d+1)+")";
const latitude=lat=>Math.abs(lat)+"° "+(lat<0?"S":"N");
const seasonal=(d,lat,h)=>({ ...model(d,lat,h),day:d,h });
const explanation=(x,lat,label)=>label+": δ = −23.44° cos[360° × ("+(x.day+1)+" − 355)/365] ≈ "+fixed(x.decl,3)+"°. Then θ = 90° − |"+lat+"° − ("+fixed(x.decl,3)+"°)| ≈ "+fixed(x.elevation,3)+"°.";
const formulas={
 "3U":"Compare without calculating: A higher noon Sun means a shorter ray through the same shell, a smaller ground footprint, and more energy per square metre. Direct light is absent below the geometric horizon. Seasons come from Earth’s tilt, not changing distance in this model.",
 "4U":"Use degree mode. Let n = day of the year (Jan 1 = 1; non-leap year), φ = latitude (north positive), δ = solar declination, and θ = noon Sun elevation.\nδ = −23.44° cos[360°(n − 355)/365];  θ = 90° − |φ − δ|.\nFor θ > 0: A = A₀/sin θ; I/I⊥ = A₀/A = sin θ. Here I⊥ = 1 relative unit per m² on a surface perpendicular to the beam.\nAir path: L = q ÷ [√((R sin θ)² + q) + R sin θ], where q = h(2R + h), R = 6371 km, and h is the chosen shell thickness.\nBelow the horizon: no direct sunlight. At the geometric horizon: the idealized horizontal intensity is zero and the flat-ground footprint has no finite area."
};
let deck=[],current=null;
const signature=q=>q.givens+" "+q.question;
const shuffled=arr=>{
 const a=Array.from(arr);
 for(let i=a.length-1;i>0;i--){const j=rand(0,i);[a[i],a[j]]=[a[j],a[i]];}
 return a;
};
function selectKind(){
 if(topic.value!=="mixed")return topic.value;
 if(!deck.length)deck=shuffled(Object.keys(kinds));
 return deck.pop();
}
function conceptual(kind){
 const lat=pick([rand(35,57),-rand(35,57)]), a=rand(159,182), b=rand(342,364);
 const d1=seasonal(a,lat,40),d2=seasonal(b,lat,40);
 const high=d1.elevation>d2.elevation?"A":"B", low=high==="A"?"B":"A";
 const dates="At latitude "+latitude(lat)+", compare A: "+stamp(a)+" with B: "+stamp(b)+" at local solar noon. Assume the same beam and air shell.";
 const side=pick(["A","B"]), opposite=side==="A"?"B":"A";
 const pair=(ask,good,why)=>({givens:dates,question:ask,answer:"Date "+good,choices:["Date A","Date B","Both dates give the same result","Neither date receives direct sunlight"],steps:[why],a:d1,b:d2,lat});
 const banks={
 angle:[
  ()=>pair("On which date is the noon Sun higher?",high,"At this latitude, the Sun reaches a higher noon elevation on Date "+high+", when this hemisphere tilts more toward the Sun."),
  ()=>({givens:"Two towns have the same latitude but different longitudes. Compare the same date at each town’s own solar noon.",question:"What does the longitude difference change in this model?",answer:"When local solar noon happens",choices:["When local solar noon happens","The noon Sun elevation","The air-path length at noon","The noon ground footprint"],steps:["Longitude changes when the Sun reaches the local meridian. At equal latitude and on the same date, the model gives the same noon elevation and geometric air path."],lat})
 ],
 area:[
  ()=>pair("On which date does the same beam cover a larger area of level ground?",low,"Date "+low+" has the lower noon Sun. The shallower beam spreads across a larger ground footprint."),
  ()=>({givens:"The same beam strikes a level surface twice. At "+side+" the Sun is lower than at "+opposite+".",question:"What happens to the footprint at "+side+"?",answer:"It gets larger",choices:["It gets larger","It gets smaller","It stays the same","It becomes a point"],steps:["As the Sun gets lower, the same beam energy spreads across a larger surface. The shallower angle stretches the footprint."],lat})
 ],
 air:[
  ()=>pair("On which date does the ray travel farther through the same modeled shell of air?",low,"The lower Sun on Date "+low+" gives the ray a more slanted and longer trip through the same shell."),
  ()=>({givens:"Keep the date, latitude and Sun angle fixed. Increase the thickness of the model’s spherical air shell.",question:"What happens to the distance a direct ray travels through the shell?",answer:"It increases",choices:["It increases","It decreases","It stays fixed","It becomes zero"],steps:["The outer boundary moves farther away along the same ray, so the path within the model shell increases."],lat})
 ],
 intensity:[
  ()=>pair("On which date is the direct energy per square metre of level ground greater, ignoring all air effects?",high,"The higher Sun on Date "+high+" sends the same beam energy onto a smaller footprint. Less area sharing the same energy means greater intensity."),
  ()=>{const factor=rand(2,5);return {givens:"Two level patches receive the same total beam energy. Patch B has "+factor+" times the footprint area of patch A.",question:"How does the energy per square metre at B compare with A?",answer:"It is 1/"+factor+" as large",choices:["It is 1/"+factor+" as large","It is "+factor+" times as large","It is unchanged","It drops to zero"],steps:["Energy per square metre means total energy divided by area. Multiplying the area by "+factor+" gives only 1/"+factor+" of the original intensity."],lat};}
 ]};
 return pick(banks[kind])();
}
function numerical(kind){
 const lat=pick([rand(33,55),-rand(33,55)]), h=rand(24,95), area=rand(12,45)/10;
 const nearJune=rand(143,198),nearDecember=rand(323,364),dayA=pick([nearJune,nearDecember]),dayB=dayA===nearJune?nearDecember:nearJune;
 const a=seasonal(dayA,lat,h),b=seasonal(dayB,lat,h);
 const sa=sine(a.elevation),sb=sine(b.elevation);
 const given="At latitude "+latitude(lat)+" (φ = "+lat+"°), compare local solar noon on A: "+dateText(dayA)+" and B: "+dateText(dayB)+".";
 const setup=(spec)=>({givens:given+(spec.extra?" "+spec.extra:""),a,b,lat,...spec});
 const explain=[explanation(a,lat,"A"),explanation(b,lat,"B")];
 const lstep=(x,tag)=>{
  const q=h*(2*R0+h), rs=R0*sine(x.elevation);
  return tag+": R sin θ ≈ "+fixed(rs,3)+" km, so L = "+q+" ÷ [√("+fixed(rs,3)+"² + "+q+") + "+fixed(rs,3)+"] ≈ "+fixed(x.length,3)+" km.";
 };
 const ratios=(x,A,B)=>fixed(A,5)+" ÷ "+fixed(B,5)+" ≈ "+fixed(x,1);
 const banks={
 angle:[
  ()=>setup({question:"By how many degrees does the noon Sun rise or fall from Date A to Date B? Give B − A, with its sign.",unit:"°",answer:b.elevation-a.elevation,steps:[...explain,"Subtract A from B: "+fixed(b.elevation,3)+"° − "+fixed(a.elevation,3)+"° = "+fixed(b.elevation-a.elevation,1)+"°."]}),
  ()=>setup({question:"What is the Sun’s elevation above the horizon at local solar noon on Date B?",unit:"°",answer:b.elevation,steps:[explain[1],"The noon elevation is "+fixed(b.elevation,1)+"° above the horizon."]}),
  ()=>{const day=rand(338,364),phi=rand(69,82),p=seasonal(day,phi,h);return {givens:"At latitude "+latitude(phi)+", use "+dateText(day)+" at local solar noon.",question:"Find the signed noon Sun elevation. A negative answer means below the horizon.",unit:"°",answer:p.elevation,steps:[explanation(p,phi,"Date"),"A negative θ means no direct sunlight reaches level ground. Don’t use the footprint division with a negative elevation."],a:p,lat:phi};}
 ],
 area:[
  ()=>setup({extra:"The beam has a cross-sectional area A₀ of "+area+" m² measured perpendicular to the rays.",question:"What is the ground footprint on Date B?",unit:"m²",answer:area/sb,steps:[explain[1],"Use A = A₀/sin θ = "+area+" ÷ sin("+fixed(b.elevation,3)+"°) ≈ "+fixed(area/sb,1)+" m²."]}),
  ()=>setup({extra:"Both dates use a beam with the same perpendicular cross section.",question:"Find the ground footprint ratio Aᴮ/Aᴬ (Date B divided by Date A).",unit:"ratio",answer:sa/sb,steps:[...explain,"Aᴮ/Aᴬ = (A₀/sin θᴮ)/(A₀/sin θᴬ) = sin θᴬ ÷ sin θᴮ = "+ratios(sa/sb,sa,sb)+"."]})
 ],
 air:[
  ()=>setup({extra:"Model the atmosphere as a shell "+h+" km thick.",question:"Find the ray distance through the curved shell on Date A.",unit:"km",answer:a.length,steps:[explain[0],"q = h(2R + h) = "+h+" × (2 × 6371 + "+h+") = "+h*(2*R0+h)+" km².",lstep(a,"A")]}),
  ()=>setup({extra:"Model the atmosphere as a shell "+h+" km thick.",question:"Find the factor Lᴮ/Lᴬ by which the air path on Date B differs from Date A.",unit:"ratio",answer:b.length/a.length,steps:[...explain,"q = "+h*(2*R0+h)+" km² for both rays.",lstep(a,"A"),lstep(b,"B"),"Lᴮ ÷ Lᴬ ≈ "+fixed(b.length/a.length,4)+"."]})
 ],
 intensity:[
  ()=>setup({extra:"For both dates, intensity perpendicular to the beam is 1 relative unit per m². Ignore absorption and scattering.",question:"What percentage of the perpendicular intensity reaches each square metre of level ground on Date A?",unit:"%",answer:100*sa,steps:[explain[0],"The same energy is spread over A₀/sin θᴬ. Divide one by the area-stretch factor: Iᴬ/I⊥ = sin θᴬ ≈ "+fixed(sa,5)+".","Convert the fraction to a percentage: "+fixed(100*sa,1)+"%."]}),
  ()=>setup({extra:"For both dates, intensity perpendicular to the beam is 1 relative unit per m². Ignore absorption and scattering.",question:"Find the signed percentage change in geometric intensity from A to B, using Date A as the baseline.",unit:"%",answer:100*(sb/sa-1),steps:[...explain,"Iᴬ/I⊥ = sin θᴬ ≈ "+fixed(sa,5)+"; Iᴮ/I⊥ = sin θᴮ ≈ "+fixed(sb,5)+".","100 × (Iᴮ − Iᴬ)/Iᴬ ≈ "+fixed(100*(sb/sa-1),1)+"%. A negative result means a decrease."]}),
  ()=>{const f=rand(125,425)/100;return {givens:"A sunlight beam has perpendicular intensity 1 relative unit per m². Its level ground footprint is "+f+" times its perpendicular cross-sectional area.",question:"What is the relative intensity per square metre of level ground?",unit:"relative units/m²",answer:1/f,steps:["A/A₀ = "+f+". Only geometric spreading changes the energy per square metre.","I/I⊥ = A₀/A = 1 ÷ "+f+" ≈ "+fixed(1/f,4)+"."],lat};}
 ]};
 return pick(banks[kind])();
}
function diagram(q){
 const svg=el("ssq-diagram"),ns="http://www.w3.org/2000/svg";
 svg.replaceChildren();
 const add=(tag,attr,value)=>{
  const x=document.createElementNS(ns,tag);Object.entries(attr).forEach(([key,val])=>x.setAttribute(key,val));
  if(value!==undefined)x.textContent=value;
  svg.append(x);return x;
 };
 const label=(x,y,value,size=17)=>add("text",{x,y,fill:"#eaf2ff","font-family":"system-ui", "font-size":size},value);
 const path=(d,stroke,size)=>add("path",{d,stroke,"stroke-width":size,fill:"none"});
 label(23,30,q.a?(q.b?"Assigned dates at "+latitude(q.lat):"Assigned date at "+latitude(q.lat)):"Sunlight at a level surface",18);
 if(q.a)label(23,56,q.b?"A: "+stamp(q.a.day)+"     B: "+stamp(q.b.day):stamp(q.a.day));
 else label(23,56,"Reference sketch, not a measurement");
 path("M44 141H451","#a6cae3",2);
 path("M151 80L274 141M183 80L306 141M215 80L338 141","#ffd37a",3);
 path("M274 151V160H338V151","#8be5cf",3);
 path("M250 141A24 24 0 0 1 252.5 130.2","#a6cae3",1.5);
 label(234,134,"θ",16);
 label(34,169,"Level surface");
 label(353,167,"Footprint A",16);
 svg.setAttribute("aria-label",q.a?"Schematic for "+(q.b?"dates A "+stamp(q.a.day)+" and B "+stamp(q.b.day):stamp(q.a.day))+" at latitude "+latitude(q.lat)+". The beam angle is not drawn to scale.":"Schematic sunlight beam and ground footprint. Angle not drawn to scale.");
}
function render(){
 const kind=selectKind(), create=level.value==="3U"?conceptual:numerical;
 let q=create(kind);
 for(let i=0;current&&signature(q)===signature(current)&&i<6;i++)q=create(kind);
 if(!q.choices){
  q.precision=(kind==='angle'||kind==='area'||(kind==='intensity'&&q.a))?1:q.unit==='km'?3:4;
  q.final=format(q.answer,q.precision)+(q.unit==='ratio'?'':' '+q.unit);
  q.question+=' Round only the final answer to '+q.precision+' decimal place'+(q.precision===1?'':'s')+'.';
  q.steps.push('Final answer: '+q.final+'.');
 }
 current=q;
 el("ssq-kind").textContent=level.value+" · "+kinds[kind];
 el("ssq-formulas").textContent=formulas[level.value];
 el("ssq-givens").textContent=q.givens;el("ssq-question").textContent=q.question;
 el("ssq-feedback").textContent="";
 el("ssq-solution").open=false;
 el("ssq-steps").replaceChildren(...q.steps.map(step=>{const li=document.createElement("li");li.textContent=step;return li;}));
 el("ssq-answer").value="";
 el("ssq-answer").hidden=el("ssq-number-label").hidden=!!q.choices;
 el("ssq-unit").textContent=q.unit||"";
 el("ssq-choices").replaceChildren(...(q.choices?shuffled(q.choices).map(choice=>{
  const label=document.createElement("label"), field=document.createElement("input");
  field.type="radio";field.name="ssq-choice";field.value=choice;label.append(field,document.createTextNode(choice));return label;
 }):[]));
 diagram(q);
}
mode.addEventListener("click",()=>{
 const active=mode.getAttribute("aria-pressed")!=="true";
 mode.setAttribute("aria-pressed",String(active));mode.textContent=active?"Exit quiz mode":"Quiz mode";
 el("sunlight-quiz").hidden=!active;el("sunlight-explore").hidden=active;
 if(active&&!current)render();
});
for(const item of [level,topic])item.addEventListener("change",()=>{deck=[];render();});
el("ssq-new").addEventListener("click",render);
form.addEventListener("submit",event=>{
 event.preventDefault();
 if(!current||el("sunlight-quiz").hidden)return;
 const q=current, feedback=el("ssq-feedback");
 let raw=q.choices?form.querySelector('input:checked')?.value:el("ssq-answer").value.trim().replace(/−/g,"-");
 const val=q.choices?raw:/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)?Number(raw):NaN;
 if(q.choices?!val:!Number.isFinite(val)){feedback.textContent=q.choices?"Choose an answer first.":"Enter a number without units.";return;}
 const correct=q.choices?val===q.answer:matches(val,q.answer,q.precision);
 feedback.textContent=correct?"Correct.":"Not quite. Check the signs, ratio order and rounding, or open the worked solution.";
 globalThis.FPLTrackCheck?.("quiz",q,correct,{prompt:q.givens+"\n"+q.question,formula:formulas[level.value],answer:raw,correctAnswer:q.choices?q.answer:q.final,solution:q.steps,figure:["ssq-diagram","figure",true]});
});
})();
