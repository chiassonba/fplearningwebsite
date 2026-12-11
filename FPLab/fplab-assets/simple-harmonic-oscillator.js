(() => {
'use strict';
const el = name => document.getElementById('sh-' + name);
const set = (key, value) => {el(key).textContent=value;};
const num = (v,n=6) => Math.abs(v)<1e-13 ? '0' : String(Number(v.toPrecision(n))).replace(/^-/, '−');
const show = (v,u) => {
 if(v===0 || !el('sci').checked) return num(v)+' '+u;
 const [c,e] = v.toExponential(3).split('e');
 const power=String(Number(e)).split('').map(x=>x==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(x)]).join('');
 return num(Number(c))+' × 10'+power+' '+u;
};
const rand = (min,max) => min+Math.floor(Math.random()*(max-min+1));
const pick = xs => xs[rand(0,xs.length-1)];
const state = (m,k,A,degrees,cycles) => {
 const w=Math.sqrt(k/m),T=2*Math.PI/w,p=degrees*Math.PI/180+cycles*2*Math.PI;
 const clamp=n=>Math.abs(n)<1e-13?0:n;
 const x=clamp(A*Math.cos(p)),v=clamp(-A*w*Math.sin(p));
 return {x,v,a:-w*w*x,F:-k*x,w,T,f:1/T,A};
};
const props={x:['Position','m','#1d4b91'],v:['Velocity','m/s','#0b754c'],a:['Acceleration','m/s²','#7c3aa1']};
let cycles=0,quantity='x',frame=0,stamp=null,problem,lastProblem;
const controls=['mass','spring','amplitude','phase'];
const read=()=>controls.map(key=>Number(el(key).value));
const xy=(x,y,value,align='middle',fontsize=13)=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="#243b54" font-family="system-ui,sans-serif" font-size="'+fontsize+'">'+value+'</text>';
function render() {
 if(el('simulation').hidden)return;
 const [m,k,A,phase]=read(), s=state(m,k,A,phase,cycles);
 ['kg','N/m','m','°'].forEach((u,i)=>set(controls[i]+'-out',num([m,k,A,phase][i])+' '+u));
 set('time-out',num(cycles*s.T,4)+' s');
 const W=Math.max(245,Math.floor(el('spring-svg').getBoundingClientRect().width)-2||640), hx=W/2;
 el('spring-svg').setAttribute('viewBox','0 0 '+W+' 145');
 const amplitudePx=(W-120)/2*(A/.4), centre=hx+s.x/A*amplitudePx, leftX=centre-21;
 const start=28,end=leftX-5,zig=[[start,70],[start+4,70]];
 for(let i=1;i<18;i++)zig.push([start+(end-start)*i/18,70+(i%2?10:-10)]);
 zig.push([end,70],[leftX,70]);
 let markup='<path d="M25 38v69 M25 44l-10 8 M25 58l-10 8 M25 72l-10 8 M25 86l-10 8 M25 100l-10 8" stroke="#56738e" fill="none" stroke-width="2"/><path d="M24 99H'+(W-20)+'" stroke="#a3b7cd" stroke-width="2"/><path d="M'+hx+' 23V109" stroke="#718ca7" stroke-dasharray="5 5"/>';
 markup+='<polyline fill="none" stroke="#345e86" stroke-width="2.5" points="'+zig.map(r=>r.join(',')).join(' ')+'"/><rect x="'+leftX+'" y="49" width="42" height="42" fill="#a9ebce" stroke="#345e86" stroke-width="2" rx="5"/>'+xy(centre,75,'m')+xy(hx,127,'Equilibrium');
 if(Math.abs(s.F)>1e-10){
   const tip=centre-Math.sign(s.x)*(24+Math.min(43,Math.abs(s.x/A)*43));
   const tail=centre-Math.sign(s.x)*23;
   markup+='<path d="M'+tail+' 36H'+tip+'m'+(Math.sign(s.x)*7)+' -5l'+(-Math.sign(s.x)*7)+' 5l'+(Math.sign(s.x)*7)+' 5" fill="none" stroke="#a6293d" stroke-width="2"/>'+xy((tail+tip)/2,22,'F');
 }
 el('spring-draw').innerHTML=markup;
 const G=Math.max(245,Math.floor(el('graph').getBoundingClientRect().width)-2||640),GH=G<500?246:300,l=65,r=G-20,t=29,b=GH-48;
 const axis=(tcycle)=>l+(r-l)*tcycle/2;
 const [label,u,colour]=props[quantity],max={x:A,v:A*s.w,a:A*s.w*s.w}[quantity];
 const y=(value)=> t+(b-t)/2*(1-value/max);
 el('graph').setAttribute('viewBox','0 0 '+G+' '+GH);
 set('graph-title',label+' versus time');
 const line=(a,c,d,e,style)=>'<line x1="'+a+'" y1="'+c+'" x2="'+d+'" y2="'+e+'" '+style+'/>';
 markup=xy(l,t-12,label+' ('+u+')','start');
 for(const val of [-max,0,max]){
   markup+=line(l,y(val),r,y(val),val===0?'stroke="#6a839e"':'stroke="#dae6f1"');
   markup+=xy(l-7,y(val)+4,num(val,3),'end',12);
 }
 for(const mark of (G<430?[0,1,2]:[0,.5,1,1.5,2])){
   markup+=line(axis(mark),t,axis(mark),b,'stroke="#dae6f1"');
   markup+=xy(axis(mark),b+20,num(mark*s.T,3),'middle',12);
 }
 markup+=line(l,t,l,b,'stroke="#59758e"')+line(l,b,r,b,'stroke="#59758e"')+xy((l+r)/2,GH-8,'Time (s)');
 const points=Array.from({length:241},(_,i)=>[axis(i/120),y(state(m,k,A,phase,i/120)[quantity])].join(','));
 markup+='<polyline points="'+points.join(' ')+'" fill="none" stroke="'+colour+'" stroke-width="3"/>';
 markup+=line(axis(cycles),t,axis(cycles),b,'stroke="#e27a25" stroke-width="2" stroke-dasharray="4 4"');
 markup+='<circle cx="'+axis(cycles)+'" cy="'+y(s[quantity])+'" r="5" fill="#ffa45d" stroke="'+colour+'" stroke-width="2"/>';
 el('graph-draw').innerHTML=markup;
 const stats=[['Period',s.T,'s'],['Frequency',s.f,'Hz'],['Position',s.x,'m'],['Velocity',s.v,'m/s'],['Acceleration',s.a,'m/s²']];
 el('readings').innerHTML=stats.map(([label,val,u])=>'<div class="sh-control"><strong>'+label+'</strong><br>'+num(val,4)+' '+u+'</div>').join('');
}
function stop(){cancelAnimationFrame(frame);frame=0;stamp=null;set('play','Play');}
function gen(topic,scientific){
 const scale=scientific?pick([.01,.1,10,100]):1;
 const m=rand(1,9)/2*scale,k=rand(2,40)*scale,A=rand(4,30)/100*(scientific?pick([.01,.1,1]):1);
 const phase=pick([0,90,180,270]),c=pick([0,1,2,3])/4;
 const s=state(m,k,A,phase,c), types={period:['T','f','w'],motion:['x','v','a'],force:['F']};
 const type=pick(topic==='mixed'?Object.values(types).flat():types[topic]);
 const descriptions={T:['the period','s'],f:['the frequency','Hz'],w:['the angular frequency','rad/s'],x:['the displacement','m'],v:['the velocity','m/s'],a:['the acceleration','m/s²'],F:['the signed spring force','N']};
 const [ask,u]=descriptions[type];
 const base='A mass of '+show(m,'kg')+' oscillates on a frictionless surface with a spring constant of '+show(k,'N/m')+'. ';
 const motion='The amplitude is '+show(A,'m')+' and the starting phase is '+num(phase)+'°. ';
 const forcePos= A*(pick([-1,1]))*rand(3,10)/10;
 const atTime=' Find '+ask+' at '+pickTime(c)+'. Use right as the positive direction.';
 const prompt=type==='F'?base+'The mass is at a displacement of '+show(forcePos,'m')+'. Find '+ask+'. Use right as the positive direction.':types.motion.includes(type)?base+motion+atTime:base+'Find '+ask+'.';
 const val=type==='F'? -k*forcePos:s[type];
 const omega='Angular frequency ω = √(k/m) = '+show(s.w,'rad/s')+'.';
 const angle='At '+pickTime(c)+', the phase angle is '+(phase+c*360)+'° (starting phase + '+c*360+'°).';
 const answers={
    T:[omega,'Period T = 2π/ω = '+show(val,'s')+'.'],
    f:[omega,'Frequency f = ω/(2π) = '+show(val,'Hz')+'.'],
    w:[omega],
    x:[angle,'Displacement x = A cos(phase angle) = '+show(val,'m')+'.'],
    v:[omega,angle,'Velocity v = −Aω sin(phase angle) = '+show(val,'m/s')+'.'],
    a:[omega,angle,'Displacement x = A cos(phase angle) = '+show(s.x,'m')+'.','Acceleration a = −ω²x = '+show(val,'m/s²')+'.'],
    F:['Hooke’s law gives F = −kx.','Multiply '+show(k,'N/m')+' by −('+show(forcePos,'m')+') to get '+show(val,'N')+'. The force points back towards equilibrium.']
 };
 return {prompt,val,u,steps:answers[type],type};
}
const pickTime = c => {const times={'0':'the start','0.25':'one quarter of a period','0.5':'half a period','0.75':'three quarters of a period'};return times[c];};
function fresh(){
 for(let attempt=0;attempt<15;attempt++){
   problem=gen(el('topic').value,el('sci').checked);
   if(problem.prompt!==lastProblem)break;
 }
 lastProblem=problem.prompt;set('problem',problem.prompt);set('units',problem.u);
 set('feedback','');el('answer').value='';el('solution').open=false;
 el('steps').replaceChildren(...problem.steps.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));
}
function mode(quiz){
 stop();
 el('simulation').hidden=quiz;el('practice').hidden=!quiz;
 el('quiz').setAttribute('aria-pressed',quiz);
 el('explore').setAttribute('aria-pressed',!quiz);
 if(quiz)fresh();else render();
}
const parse=str=>{
 const s=str.trim().replace(/[−⁻]/g,'-').replace(/⁺/g,'+').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).replace(/\s+/g,'').replace(/(?:[×x*])10\^?/i,'e');
 return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(s)?Number(s):NaN;
};
el('form').addEventListener('submit',evt=>{
 evt.preventDefault(); const n=parse(el('answer').value),valid=Number.isFinite(n),correct=valid&&Math.abs(n-problem.val)<=Math.max(1e-11,Math.abs(problem.val)*.005);
 el('feedback').className=correct?'sh-ok':'sh-error';
 set('feedback',correct?'Correct. '+show(problem.val,problem.u)+'.':valid?'Not quite. Check your units and the sign.':'Enter a number such as −0.35, or use scientific notation such as 4.2e-3.');
});
el('quiz').addEventListener('click',()=>mode(true));
el('explore').addEventListener('click',()=>mode(false));
controls.forEach(key=>el(key).addEventListener('input',render));
['sci','topic'].forEach(key=>el(key).addEventListener('change',fresh));
el('next').addEventListener('click',fresh);
el('time').addEventListener('input',()=>{stop();cycles=Number(el('time').value);render();});
el('reset').addEventListener('click',()=>{stop();cycles=0;el('time').value=0;render();});
el('play').addEventListener('click',()=>{
 if(frame){stop();return;}
 if(cycles>=2)cycles=0;
 set('play','Pause');
 const next=t=>{
   if(stamp!==null){
     const [m,k,A,p]=read(), s=state(m,k,A,p,0);
     cycles=Math.min(2,cycles+(t-stamp)/(1000*s.T));
   }
   stamp=t;el('time').value=cycles;render();
   if(cycles<2)frame=requestAnimationFrame(next);else stop();
 };
 frame=requestAnimationFrame(next);
});
document.querySelectorAll('[data-sh-quantity]').forEach(b=>b.addEventListener('click',()=>{
 quantity=b.dataset.shQuantity;
 document.querySelectorAll('[data-sh-quantity]').forEach(x=>x.setAttribute('aria-pressed',x===b));render();
}));
render();new ResizeObserver(render).observe(el('graph'));
})();
