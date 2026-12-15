'use strict';
(()=>{
const R=(()=>{
const A=(n)=>n<0n?-n:n,gcd=(a,b)=>{a=A(a);b=A(b);while(b)[a,b]=[b,a%b];return a};
const q=(n,d=1n)=>{if(!d)throw Error('Division by zero.');if(d<0n){n=-n;d=-d}const g=gcd(n,d);n/=g;d/=g;if(A(n).toString().length+d.toString().length>500)throw Error('Exact coefficients grew too large. Try smaller numbers.');return [n,d]};
const z=q(0n),o=q(1n),plus=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],sub=(a,b)=>plus(a,neg(b)),mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]),div=(a,b)=>q(a[0]*b[1],a[1]*b[0]);
const num=a=>{if(!a[0])return 0;const n=A(a[0]).toString(),d=a[1].toString(),nn=n.slice(0,16),dd=d.slice(0,16);return (a[0]<0n?-1:1)*(Number(nn)/Number(dd))*10**(n.length-nn.length-d.length+dd.length)},qs=([n,d])=>d===1n?String(n):n+'/'+d,iszero=a=>a[0]===0n;
const trim=p=>{while(p.length>1&&iszero(p.at(-1)))p.pop();return p}, isZ=p=>p.length===1&&iszero(p[0]);
const add=(a,b,sign=1)=>trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>sign===1?plus(a[i]||z,b[i]||z):sub(a[i]||z,b[i]||z)));
const scale=(p,t)=>trim(p.map(c=>mul(c,t)));
const multiply=(a,b)=>{if(a.length+b.length>20)throw Error('Intermediate degree is too large.');let p=Array(a.length+b.length-1).fill(z);a.forEach((x,i)=>b.forEach((y,j)=>p[i+j]=plus(p[i+j],mul(x,y))));return trim(p)};
const deriv=p=>p.length===1?[z]:p.slice(1).map((x,i)=>mul(x,q(BigInt(i+1))));
const evalp=(p,x)=>p.reduceRight((v,c)=>v*x+num(c),0);
const absEval=(p,x)=>p.reduceRight((v,c)=>v*Math.abs(x)+Math.abs(num(c)),0);
const fmt=x=>Object.is(x,-0)||x===0?'0':Number.isFinite(x)?Number(x.toPrecision(9)).toString():'undefined';
const supers='⁰¹²³⁴⁵⁶⁷⁸⁹';
function poly(p){
const chunks=[];for(let i=p.length-1;i>=0;i--){const [a,b]=p[i];if(!a)continue;const abs=qs([A(a),b]);const term=(abs==='1'&&i?'':abs)+(i?'x'+(i>1?String(i).replace(/\d/g,k=>supers[k]):''):'');chunks.push((chunks.length?(a<0n?' − ':' + '):(a<0n?'−':''))+term)}return chunks.join('')||'0'
}
function normalize(s){return s.toLowerCase().replace(/[−–]/g,'-').replace(/[·×]/g,'*').replace(/÷/g,'/').replace(/\[|\{/g,'(').replace(/\]|\}/g,')').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^'+[...m].map(c=>supers.indexOf(c)).join(''))}
function parse(raw){
const s=normalize(raw.trim());if(!s||s.length>150)throw Error('Enter a polynomial using 1 to 150 characters.');
let tokens=s.match(/\d+(?:\.\d*)?|\.\d+|[x()+*/^-]|[^\s]/g)||[], i=0;
if(tokens.length>100)throw Error('Try a shorter polynomial.');
function peek(){return tokens[i]}
function atom(){const t=tokens[i++];if(t==='('){const p=expr();if(tokens[i++]!==')')throw Error('Check parentheses.');return p}
if(t==='x')return [z,o];
if(t&&/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(t)){const [a,b='']=t.split('.');if(a.length+b.length>14)throw Error('Use at most 14 digits per number.');return [q(BigInt((a||'0')+b),10n**BigInt(b.length))]}
throw Error('Expected a number, x or parentheses near '+(t||'the end')+'.')}
function power(){let p=atom();if(peek()==='^'){i++;const t=tokens[i++];if(!/^[0-9]+$/.test(t||'')||+t>8)throw Error('Use whole-number powers from 0 to 8.');let b=[o];for(let j=0;j<+t;j++)b=multiply(b,p);p=b}return p}
function unary(){if(peek()==='+'||peek()==='-'){let n=tokens[i++];return n==='-'?scale(unary(),q(-1n)):unary()}return power()}
function product(){let p=unary();for(;;){const t=peek();if(t==='*'||t==='/')i++;else if(!(t==='('||t==='x'||t&&/^[.\d]/.test(t)))return p;const b=unary();if(t==='/'){if(b.length!==1)throw Error('A polynomial cannot have x in its denominator. Use separate input boxes.');p=scale(p,div(o,b[0]))}else p=multiply(p,b)}}
function expr(){let p=product();while(peek()==='+'||peek()==='-'){const t=tokens[i++];p=add(p,product(),t==='+'?1:-1)}return p}
const p=trim(expr());if(i!==tokens.length)throw Error('Unexpected input near '+peek()+'.');
if(p.length>7||p.some(v=>!Number.isFinite(num(v))||Math.abs(num(v))>1e6||(v[0]&&Math.abs(num(v))<1e-10)))throw Error('Use degree 6 or lower, with nonzero expanded coefficients between 0.0000000001 and 1,000,000 in magnitude.');
return p;
}
function split(raw){let s=normalize(raw.trim()).replace(/^(?:y|[fgh]\s*\(\s*x\s*\))\s*=\s*/,''), depth=0, at=-1;for(let i=0;i<s.length;i++){if(s[i]==='(')depth++;if(s[i]===')')depth--;if(s[i]==='/'&&depth===0){if(at>=0)throw Error('Use one main fraction slash. Put fractions within the numerator or denominator in parentheses.');at=i}}if(depth!==0||at<0)throw Error('Paste a quotient such as (x^2−1)/(x−1).');return [s.slice(0,at).trim(),s.slice(at+1).trim()]}
function divide(p,d,steps=false){
if(isZ(d))throw Error('Denominator cannot be the zero polynomial.');
let r=p.slice(),quot=Array(Math.max(1,p.length-d.length+1)).fill(z),work=[];
while(!isZ(r)&&r.length>=d.length){const i=r.length-d.length,t=div(r.at(-1),d.at(-1));quot[i]=t;const m=Array(i).fill(z).concat(scale(d,t));const next=add(r,m,-1);if(steps)work.push({before:r,term:Array(i).fill(z).concat([t]),product:m,after:next});r=next}
return {quot:trim(quot),remainder:r,work};
}
function monic(a){return isZ(a)?a:scale(a,div(o,a.at(-1)))}
function pgcd(a,b){
 function primitive(xs){
   while(xs.length>1&&!xs.at(-1))xs.pop();
   let content=0n;for(const k of xs)content=gcd(content,k);
   if(!content)return [0n];
   if(xs.at(-1)<0n)content=-content;
   const clean=xs.map(k=>k/content);
   if(clean.some(k=>A(k).toString().length>1800))throw Error('Exact root arithmetic grew too large. Try rescaling or simplifying.');
   return clean;
 }
 function integral(p){
   let den=1n;for(const x of p)den=den/gcd(den,x[1])*x[1];
   return primitive(p.map(v=>v[0]*(den/v[1])));
 }
 let x=integral(a),y=integral(b),loops=0,nonzero=t=>t.length>1||t[0]!==0n;
 while(nonzero(y)){
   let r=x;
   while(nonzero(r)&&r.length>=y.length){
    const k=r.length-y.length,c=r.at(-1),l=y.at(-1);
    r=primitive(r.map((v,i)=>v*l-(i>=k&&i-k<y.length?c*y[i-k]:0n)));
    if(++loops>170)throw Error('Could not simplify these polynomials.');
   }
   x=y;y=r;
 }
 return nonzero(x)?x.map(t=>q(t,x.at(-1))):[z];
}
function sqfree(a){const g=pgcd(a,deriv(a));return divide(a,g).quot}
function realSimple(a){
if(a.length<2)return [];
if(a.length===2){const x=num(div(neg(a[0]),a[1]));if(!Number.isFinite(x)||Math.abs(x)>1e15)throw Error('The real-root search exceeds its supported range.');return [x]}
const d=deriv(a),crit=realSimple(sqfree(d));
const lim=2+Math.max(...a.slice(0,-1).map(c=>Math.abs(num(div(c,a.at(-1))))));
if(!Number.isFinite(lim)||lim>1e15)throw Error('The real-root search exceeds its supported range. Rescale the variable or use smaller coefficient ratios.');
const bounds=[-lim,...crit.filter(x=>x>-lim&&x<lim),lim], roots=[];
for(let i=0;i<bounds.length;i++){const x=bounds[i],v=evalp(a,x),err=128*Number.EPSILON*Math.max(Number.MIN_VALUE,absEval(a,x));
if(Math.abs(v)<=err)throw Error('Some real roots are too close to distinguish reliably. Try rescaling the variable.')}
for(let i=0;i<bounds.length-1;i++){let lo=bounds[i],hi=bounds[i+1],vl=evalp(a,lo);if(Math.sign(vl)===Math.sign(evalp(a,hi)))continue;
for(let j=0;j<125;j++){const m=lo+(hi-lo)/2,v=evalp(a,m);if(m===lo||m===hi){lo=hi=m;break}if(!v){lo=hi=m;break}if(Math.sign(vl)===Math.sign(v)){lo=m;vl=v}else hi=m}
roots.push(lo+(hi-lo)/2)}
return roots;
}
function realRoots(poly){
if(poly.length<=1)return [];
let g=pgcd(poly,deriv(poly)), w=divide(poly,g).quot, results=[];
for(let m=1;w.length>1&&m<poly.length;m++){
 const y=pgcd(w,g), f=divide(w,y).quot; if(f.length>1)for(const x of realSimple(f))results.push({x,m});w=y;g=divide(g,y).quot;
}
return results.sort((a,b)=>a.x-b.x);
}
function analyze(n,d){
if(isZ(d))throw Error('Denominator cannot be the zero polynomial.');
const g=pgcd(n,d), rn=divide(n,g).quot,rd=divide(d,g).quot;
const poles=realRoots(rd), gh=sqfree(g), holePoly=divide(gh,pgcd(gh,rd)).quot;
const holes=realRoots(holePoly).map(h=>({...h,y:evalp(rn,h.x)/evalp(rd,h.x)}));
let zeroPoly=rn;
if(!isZ(zeroPoly))for(let i=0;i<6;i++){const overlap=pgcd(zeroPoly,holePoly);if(overlap.length<=1)break;zeroPoly=divide(zeroPoly,overlap).quot}
const zeros=realRoots(zeroPoly);
const long=divide(n,d,true);
const deg=long.quot.length-1, exactPolynomial=isZ(long.remainder);
let type=exactPolynomial?'Exact polynomial after simplification':deg===0?'Horizontal asymptote':deg===1?'Oblique asymptote':'Polynomial asymptote';
return {n,d,rn,rd,poles,holes,zeros,long,type,exactPolynomial,zeroEverywhere:isZ(n)};
}
function synth(n,d){
if(d.length!==2)return null;
const a=d[1], r=div(neg(d[0]),a), top=n.slice().reverse(), mult=[null], bottom=[top[0]];
for(let i=1;i<top.length;i++){mult[i]=mul(bottom[i-1],r);bottom[i]=plus(top[i],mult[i])}
return {a,r,top,mult,bottom,quot:trim((bottom.slice(0,-1).reverse().map(t=>div(t,a))).length?bottom.slice(0,-1).reverse().map(t=>div(t,a)):[z]),remainder:bottom.at(-1)};
}
function gsynth(n,d){
const degree=d.length-1,lead=d.at(-1),feedback=d.slice(0,-1).reverse().map(x=>div(neg(x),lead));
const top=n.slice().reverse(), bottom=top.slice(), count=Math.max(0,n.length-d.length+1), steps=[];
for(let i=0;i<count;i++){
 const coefficient=bottom[i],values=feedback.map(c=>mul(c,coefficient)),newValues=[];
 for(let j=0;j<values.length;j++){bottom[i+j+1]=plus(bottom[i+j+1],values[j]);newValues.push(bottom[i+j+1])}
 steps.push({i,coefficient,values,newValues})
}
return {lead,feedback,top,bottom,count,steps,quot:count?trim(bottom.slice(0,count).reverse().map(c=>div(c,lead))):[z],remainder:trim(bottom.slice(count).reverse())};
}
function signAt(p,x){
 const y=evalp(p,x), guard=128*Number.EPSILON*absEval(p,x);
 return Number.isFinite(y)&&Number.isFinite(guard)&&Math.abs(y)>guard?Math.sign(y):0;
}
function midpoint(lo,hi){return lo===-Infinity?hi===Infinity?0:hi-Math.max(1,Math.abs(hi)*.2):hi===Infinity?lo+Math.max(1,Math.abs(lo)*.2):lo+(hi-lo)/2}
function checkSeparations(sorted){
 for(let i=1;i<sorted.length;i++)if(sorted[i]-sorted[i-1]<=128*Number.EPSILON*Math.max(1,Math.abs(sorted[i])))
 throw Error('Some boundary and derivative roots are too close to separate reliably.');
}
function directionalPole(a){
 const all=[...a.poles,...a.holes,...a.zeros].map(t=>t.x).sort((x,y)=>x-y);
 return a.poles.map(p=>{
  if(a.zeroEverywhere)return null;
  const i=all.indexOf(p.x), pm=x=>signAt(a.rn,x)*signAt(a.rd,x);
  return {...p,left:pm(midpoint(all[i-1]??-Infinity,p.x)),right:pm(midpoint(p.x,all[i+1]??Infinity))}
 }).filter(Boolean);
}
function derivativeData(a){
 const {rn,rd,d}=a, rem1=add(multiply(deriv(rn),rd),multiply(rn,deriv(rd)),-1);
 const rem2=add(multiply(deriv(rem1),rd),scale(multiply(rem1,deriv(rd)),q(2n)),-1);
 const excluded=[...a.holes,...a.poles].map(x=>x.x);
 function drop(p){if(isZ(p))return p;const forbidden=sqfree(d);for(let i=0;i<20&&p.length>1;i++){
  const common=pgcd(p,forbidden);if(common.length===1)break;p=divide(p,common).quot;
 }return p}
 function diagnostics(n,second=false){
  if(isZ(n))return {identically:true,roots:[],intervals:[],numerator:n};
  const roots=realRoots(drop(n)), split=[...excluded,...roots.map(x=>x.x)].sort((x,y)=>x-y);
  checkSeparations(split);const bound=[-Infinity,...split,Infinity];
  const intervals=bound.slice(0,-1).map((lo,i)=>{const hi=bound[i+1],at=midpoint(lo,hi);return {lo,hi,sign:signAt(n,at)*(second?signAt(rd,at):1)}});
  return {numerator:n,intervals,roots:roots.map(p=>{const i=split.indexOf(p.x),left=intervals[i].sign,right=intervals[i+1].sign;return {...p,y:evalp(rn,p.x)/evalp(rd,p.x),left,right}})};
 }
 function attempt(fn){try{return fn()}catch(e){return {error:e.message}}}
 return {first:attempt(()=>diagnostics(rem1)),second:attempt(()=>diagnostics(rem2,true))};
}
function infinity(a){
 const q0=a.long.quot,degree=q0.length-1;
 if(!degree)return {left:fmt(num(q0[0])),right:fmt(num(q0[0]))};
 const r=q0.at(-1)[0]>0n?1:-1,l=degree%2?-r:r;
 return {left:l<0?'−∞':'+∞',right:r<0?'−∞':'+∞'};
}
return {parse,split,poly,qs,fmt,num,evalp,analyze,synth,gsynth,divide,derivativeData,directionalPole,infinity,isZ,z,q,add,scale,multiply,deriv,realRoots,plus,mul,div,checkSeparations,signAt,midpoint}
})();

const script=document.currentScript, assetBase=script.src;
const divisionOnly=document.getElementById(script.dataset.divisionMount||'');
const mountNode=document.getElementById('root');
const panel=document.createElement('section'); panel.id='iroc-rational-analysis';panel.hidden=true;panel.setAttribute('aria-label','Rational function analysis');
const host=panel.attachShadow({mode:'open'});
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('iroc-unified-chalkboard.css',assetBase).href;
const ui=document.createElement('div');ui.className='body';
ui.innerHTML="<h2 class=\"head\">Rational function analysis</h2><p class=\"intro\">These results use the same function and graph above. Coordinates are approximate; division steps use exact coefficient arithmetic.</p><p id=\"analysis-error\" role=\"status\"></p><div class=\"key\"><span class=\"z\">● Real zero</span><span class=\"c\">◆ Critical point</span><span class=\"i\">▲ Inflection point</span><span class=\"q\">– – End behaviour</span></div><div id=\"details-body\"><section class=\"panel\"><h2>Check the features</h2><div class=\"facts\">\n<div class=\"fact\"><span>Original expression</span><output class=\"math\" id=\"original\"></output></div><div class=\"fact\"><span>Simplified rule</span><output class=\"math\" id=\"simplified\"></output></div><div class=\"fact\"><span>Domain exclusions</span><output class=\"math\" id=\"domain\"></output></div><div class=\"fact\"><span>All real zeros (x-intercepts)</span><output class=\"math\" id=\"zeros\"></output></div><div class=\"fact\"><span>Holes</span><output class=\"math\" id=\"holes\"></output></div><div class=\"fact\"><span>Vertical asymptotes</span><output class=\"math\" id=\"poles\"></output></div><div class=\"fact\"><span>End behaviour</span><output class=\"math\" id=\"end\"></output></div><div class=\"fact\"><span>Limits towards infinity</span><output class=\"math\" id=\"inf-limits\"></output></div><div class=\"fact\"><span>One-sided limits at vertical asymptotes</span><output class=\"math\" id=\"pole-limits\"></output></div>\n</div><p class=\"muted\">A canceled factor can leave a hole. A factor that remains in the denominator gives a pole. A hole is never an x-intercept, even when its missing y-coordinate is zero.</p></section><section class=\"panel\"><h2>Critical points and concavity</h2>\n<p class=\"muted\">For a rational function, a critical point must be in its domain. A candidate for inflection is counted only if concavity changes at a point on the graph. Holes and vertical asymptotes are never counted as either.</p>\n<div class=\"grid\"><div class=\"fact\"><h3>First derivative</h3><output class=\"math\" id=\"crit\"></output><p id=\"first-form\" class=\"math\"></p><p class=\"muted\" id=\"first-signs\"></p></div><div class=\"fact\"><h3>Second derivative</h3><output class=\"math\" id=\"infl\"></output><p id=\"second-form\" class=\"math\"></p><p class=\"muted\" id=\"second-signs\"></p></div></div>\n<p class=\"muted\">Derivative formulas use exact coefficient arithmetic. Coordinates and sign checks use numerical isolation; if nearby roots cannot be separated reliably, the app flags that analysis rather than guessing.</p></section><section class=\"panel\"><h2>Work through polynomial long division</h2><p class=\"summaryline math\" id=\"identity\"></p><p class=\"muted\" id=\"why\"></p><div class=\"scroll\" tabindex=\"0\" aria-label=\"Aligned polynomial long division\"><table class=\"division\" id=\"longTable\"></table></div><ol class=\"steps\" id=\"longSteps\"></ol></section><section class=\"panel\"><h2>Compare with synthetic division</h2><p id=\"synthWhy\" class=\"muted\"></p><div class=\"scroll\" tabindex=\"0\" aria-label=\"Synthetic division table\"><table class=\"division\" id=\"synthTable\"></table></div><ol class=\"steps\" id=\"synthSteps\"></ol><p class=\"math\" id=\"synthResult\"></p></section></div>";
host.append(css,ui);
const sides=node('div');sides.className='nb-methods';
const longPanel=ui.querySelector('#longTable').closest('section'),synPanel=ui.querySelector('#synthTable').closest('section');
longPanel.before(sides);sides.append(longPanel,synPanel);
longPanel.querySelector('h2').textContent='Long division';synPanel.querySelector('h2').textContent='Synthetic division';
const $=id=>host.querySelector('#'+id);
const {parse,split,poly,qs,fmt,evalp,analyze,synth,isZ,z}=R;
function set(id,t){$(id).textContent=t}
function node(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n}
function row(table,label,data,cls=''){const tr=node('tr');tr.className=cls;const h=node('th',label);h.scope='row';tr.append(h,...data.map(x=>node('td',x)));table.append(tr)}
function algebra(a){
const {n,d,rn,rd,zeros,holes,poles,long,type,exactPolynomial,zeroEverywhere}=a;
const input=(p,q)=>'('+poly(p)+') / ('+poly(q)+')';
set('original','f(x) = '+input(n,d));
set('simplified','f(x) = '+(rd.length===1&&qs(rd[0])==='1'?poly(rn):input(rn,rd)));
const exclusions=[...holes,...poles].sort((a,b)=>a.x-b.x);
set('domain',exclusions.length?'x ≠ '+exclusions.map(t=>fmt(t.x)).join(', '):'All real numbers');
set('zeros',zeroEverywhere?'Every x in the domain':zeros.length?zeros.map(({x,m})=>'x = '+fmt(x)+(m>1?' (multiplicity '+m+')':'')).join('; '):'None');
set('holes',holes.length?holes.map(({x,y})=>'('+fmt(x)+', '+fmt(y)+')').join('; '):'None');
set('poles',poles.length?poles.map(({x,m})=>'x = '+fmt(x)+' (order '+m+')').join('; '):'None');
set('end',(exactPolynomial?'Exact on the domain: y = ':type+': y = ')+poly(long.quot));
set('identity','P(x) = ('+poly(d)+')('+poly(long.quot)+') + ('+poly(long.remainder)+')');
notebookLong(a);notebookSynthetic(a);
}

function nbAt(o,step){o.dataset.nbStep=String(step);return o}
function notebookPager(table,lastStep,onStep){
 const scroller=table.parentElement;
 if(scroller.previousElementSibling?.classList.contains('nb-controls'))scroller.previousElementSibling.remove();
 if(!lastStep){onStep?.(0);return}
 const control=node('div');control.className='nb-controls';control.setAttribute('role','group');
 control.setAttribute('aria-label',table.id==='longTable'?'Long division steps':'Synthetic division steps');
 const button=(label)=>{const v=node('button',label);v.type='button';v.setAttribute('aria-controls',table.id);control.append(v);return v};
 const back=button('Previous'),next=button('Next step'),all=button('Show all');
 const count=node('output');count.setAttribute('aria-live','polite');control.append(count);
 scroller.before(control);
 const items=[...table.querySelectorAll('[data-nb-step]')];
 let step=0;const show=target=>{
  step=Math.min(lastStep,Math.max(0,target));
  for(const item of items){
   const i=+item.dataset.nbStep;
   item.classList.toggle('nb-pending',i>step);
   item.classList.toggle('nb-current',i===step&&step>0);
   item.setAttribute('aria-hidden',String(i>step));
  }
  back.disabled=step===0;next.disabled=step===lastStep;
  all.textContent=step===lastStep?'Start over':'Show all';
  count.textContent=step?'Step '+step+' of '+lastStep:'Setup';
  onStep?.(step);
 };
 back.addEventListener('click',()=>show(step-1));
 next.addEventListener('click',()=>show(step+1));
 all.addEventListener('click',()=>show(step===lastStep?0:lastStep));show(lastStep);
}
const nbDigits='⁰¹²³⁴⁵⁶⁷⁸⁹';
function nbPower(k){return k===0?'':k===1?'x':'x'+String(k).replace(/\d/g,ch=>nbDigits[Number(ch)])}
function nbTerm(td,c,k,first,zero=false){
 const value=qs(c),sign=value.startsWith('-'),abs=sign?value.slice(1):value;
 if(value==='0'&&!zero)return false;
 const span=node('span');span.className='nb-math-token';
 const glyph=sign?'−':first?'':'+';
 if(glyph)span.append(Object.assign(node('span',glyph),{className:'nb-sign'}));
 if(k===0||abs!=='1'){
  if(abs.includes('/')){
   const [n,d]=abs.split('/'),fraction=node('span');fraction.className='nb-fraction';fraction.setAttribute('aria-label',n+' over '+d);
   fraction.append(node('span',n),node('span',d));span.append(fraction);
  }else span.append(document.createTextNode(abs));
 }
 if(k)span.append(document.createTextNode(nbPower(k)));
 td.dataset.nbValue=value;td.append(span);return true;
}
function notebookLong(a){
 const t=$('longTable'),out=$('identity');
 t.replaceChildren();t.classList.add('nb-grid','nb-long');t.setAttribute('aria-label','Aligned polynomial long division');
 const scroller=t.parentElement;scroller.after(out);
 $('longSteps').replaceChildren();$('longSteps').hidden=true;
 $('why').textContent='';$('why').hidden=true;
 const {n,d,long}=a, work=long.work, high=n.length-1, cols=Array.from({length:high+1},(_,i)=>high-i);
 const body=node('tbody');t.append(body);
 function add(kind,name){
  const tr=node('tr');tr.className=kind;tr.setAttribute('aria-label',name);const divisor=node('td'),operator=node('td');
  divisor.className='nb-gutter';operator.className='nb-op';tr.append(divisor,operator);
  const cells=cols.map(k=>{const td=node('td');td.dataset.power=String(k);tr.append(td);return td;});
  body.append(tr);return {tr,divisor,operator,cells};
 }
 function setRow(row,p,test,showZeros=false){
  let first=true;
  cols.forEach((k,i)=>{if(test(k)&&nbTerm(row.cells[i],p[k]??z,k,first,showZeros))first=false;});
 }
 const quotient=add('nb-quotient','Quotient');quotient.divisor.textContent='';
 if(!work.length){nbTerm(quotient.cells.at(-1),z,0,true,true);}
 work.forEach((s,i)=>{
  const pow=s.term.length-1, td=quotient.cells[high-pow];
  nbTerm(td,s.term[pow],pow,i===0);nbAt(td,4*i+1);
 });
 const dividend=add('nb-dividend','Dividend');dividend.divisor.classList.add('nb-divisor');dividend.divisor.textContent=poly(d);
 setRow(dividend,n,()=>true,true);
 if(!work.length){const rem=add('nb-total','Remainder');rem.divisor.textContent='Remainder';setRow(rem,n,()=>true);if(isZ(n))nbTerm(rem.cells.at(-1),z,0,true,true);}
 let last=0;
 work.forEach((s,i)=>{
   const base=4*i, lo=s.term.length-1, hi=s.product.length-1, nextLow=i+1<work.length?work[i+1].term.length-1:0;
   const isLast=i+1===work.length;
   const mul=add('nb-subtract','Product to subtract, step '+(i+1));nbAt(mul.tr,base+2);
   setRow(mul,s.product,k=>lo<=k&&k<=hi);

   const rem=add('nb-total','Difference, then bring down, step '+(i+1));nbAt(rem.tr,base+3);

   let first=true,brought=false;
   cols.forEach((k,j)=>{
     const td=rem.cells[j];if(k>=lo&&k<=hi)td.classList.add('nb-line');
     if(k>=lo&&k<=hi){
       if(nbTerm(td,s.after[k]??z,k,first))first=false;
     }else if(k>=nextLow&&k<lo){
       const val=s.after[k]??z;
       if(isLast&&val[0]===0n&&!first)return;
       if(isLast&&val[0]===0n&&k!==0)return;
       if(nbTerm(td,val,k,first,true)){first=false;brought=true;td.classList.add('nb-brought');nbAt(td,base+4);}
     }
   });
   if(first&&isLast){const td=rem.cells.at(-1);nbTerm(td,z,0,true,true);}
   if(isLast){const at=rem.cells.findIndex(td=>td.dataset.nbValue!==undefined),target=at>0?rem.cells[at-1]:rem.divisor;target.append(Object.assign(node('span','Remainder'),{className:'nb-remainder-label'}));}
   last=base+(brought?4:3);
 });
 notebookPager(t,last,step=>out.hidden=step<last);
}

function notebookSynthetic(a){
 const {n,d}=a,st=$('synthTable'),why=$('synthWhy'),oldSteps=$('synthSteps'),result=$('synthResult');
 st.replaceChildren();oldSteps.replaceChildren();oldSteps.hidden=true;result.textContent='';why.textContent='';
 st.classList.add('nb-grid','nb-synthetic');st.classList.remove('nb-classic');why.hidden=false;
 let lastStep=0;
 function el(tag,text,classes){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(classes)e.className=classes;return e}
 function group(...items){lastStep++;items.forEach(item=>item.dataset.nbStep=String(lastStep))}
 function cell(tr,text,classes='',progressive=false,tag='td'){
   const c=el(tag,undefined,classes);
   if(tag==='th')c.scope=tr.parentElement?.tagName==='THEAD'?'col':'row';
   if(classes.includes('nb-syn-first'))c.classList.add('nb-syn-bracket');
   let value=c;
   if(progressive){
     const w=el('span',undefined,'nb-syn-wrap'),ghost=el('span',text,'nb-syn-ghost');ghost.setAttribute('aria-hidden','true');
     value=el('span',text,'nb-syn-value');w.append(ghost,value);c.append(w);
   }else c.textContent=text;
   tr.append(c);return value
 }
 function heading(top,count){
   const head=el('thead'),tr=el('tr');head.append(tr);st.append(head);
   cell(tr,'Power','nb-syn-root',false,'th');
   for(let j=0;j<top.length;j++){const k=top.length-1-j;cell(tr,k===0?'1':k===1?'x':'x'+String(k).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]),'nb-syn-power '+(j===count?'nb-syn-divider':''),false,'th')}
   return el('tbody');
 }
 function label(tr,s,progressive=false){return cell(tr,s,'nb-syn-root',progressive,'th')}
 function leftBorder(j){return j===0?' nb-syn-first':''}
 function output(j,count){return (j<count?'nb-syn-quot':'nb-syn-rem')+(j===count?' nb-syn-divider':'')}
 function bind(){
   if(lastStep)st.parentElement.after(result);notebookPager(st,lastStep,step=>result.hidden=step<lastStep);
 }
 if(d.length===1){
  const exact=R.divide(n,d);why.textContent='Constant divisor: divide every coefficient by '+qs(d[0])+'.';
  result.textContent='Quotient = '+poly(exact.quot)+'. Remainder = 0.';bind();return;
 }
 const std=synth(n,d);
 if(std){
   st.classList.add('nb-classic');
   const {a:lead,r,top,mult,bottom,quot,remainder}=std, count=top.length-1, leadText=qs(lead), rText=qs(r);
   const body=heading(top,count), input=el('tr'), products=el('tr',undefined,'nb-syn-feed'), total=el('tr',undefined,'nb-syn-total');body.append(input,products,total);st.append(body);
   const monic='x '+(r[0]<0n?'+ '+qs([-r[0],r[1]]):'− '+rText);
   why.textContent='Divisor '+poly(d)+'  =  '+(leadText==='1'?monic:leadText+'('+monic+')')+'   |   Synthetic number: '+rText;
   why.hidden=leadText==='1';label(input,rText);label(products,'');label(total,'');
   const mulCells=[],sumCells=[];
   for(let i=0;i<top.length;i++){
     cell(input,qs(top[i]),'nb-syn-coeff'+leftBorder(i));
     mulCells.push(cell(products,i?qs(mult[i]):'','nb-syn-product'+leftBorder(i),i>0));
     sumCells.push(cell(total,qs(bottom[i]),output(i,count)+leftBorder(i),true));
   }
   group(sumCells[0]);for(let i=1;i<top.length;i++){group(mulCells[i]);group(sumCells[i])}
   if(leadText!=='1'&&count){
     const norm=el('tr',undefined,'nb-syn-normalize');body.append(norm);const lbl=label(norm,'Quotient ÷ '+leadText,true);
     const vals=[lbl];
     for(let j=0;j<top.length;j++)vals.push(cell(norm,qs(j<count?(quot[count-1-j]??R.z):remainder),output(j,count)+leftBorder(j),true));
     group(...vals);
   }
   const footer=el('tr',undefined,'nb-syn-remainder-label');body.append(footer);label(footer,'');
   for(let j=0;j<top.length;j++){const v=cell(footer,j===top.length-1?'Remainder':'',j===top.length-1?'nb-remainder-label':'',j===top.length-1);if(j===top.length-1)v.dataset.nbStep=String(lastStep);}
   result.textContent='Quotient = '+poly(quot)+'. Remainder = '+qs(remainder)+'.';
   bind();return;
 }
 const g=R.gsynth(n,d),count=g.count,leadText=qs(g.lead),body=heading(g.top,count);
 const coeff=el('tr');body.append(coeff);st.append(body);
 why.textContent='Divisor: '+poly(d)+'   |   '+(leadText==='1'?'Monic feedback':'After normalizing leading coefficient '+leadText+', feedback')+': ['+g.feedback.map(qs).join(', ')+']';
 label(coeff,'Dividend');
 g.top.forEach((c,i)=>cell(coeff,qs(c),'nb-syn-coeff'+leftBorder(i)));
 const feeds=[];
 for(const step of g.steps){
   const tr=el('tr',undefined,'nb-syn-feed');body.append(tr);const row=[label(tr,qs(step.coefficient)+' × feedback',true)];
   for(let j=0;j<g.top.length;j++){const i=j-step.i-1,active=i>=0&&i<step.values.length,v=cell(tr,active?qs(step.values[i]):'','nb-syn-product'+leftBorder(j),active);if(active)row.push(v)}
   feeds.push(row)
 }
 const total=el('tr',undefined,'nb-syn-total');body.append(total);label(total,'Add ↓');
 const values=g.bottom.map((c,j)=>cell(total,qs(c),output(j,count)+leftBorder(j),true));
 if(count){for(let i=0;i<count;i++){group(values[i]);group(...feeds[i])}group(...values.slice(count))}
 else group(...values);
 if(leadText!=='1'&&count){
   const norm=el('tr',undefined,'nb-syn-normalize');body.append(norm);const lbl=label(norm,'Quotient ÷ '+leadText,true);
   const vals=g.bottom.map((c,j)=>cell(norm,qs(j<count?(g.quot[count-1-j]??R.z):c),output(j,count)+leftBorder(j),true));group(lbl,...vals);
 }
 result.textContent='Quotient = '+poly(g.quot)+'. Remainder = '+poly(g.remainder)+'.';bind();
}
function calculus(a){
 const inf=R.infinity(a), asymptote=a.exactPolynomial?'':(()=>{
  const r=a.long.remainder, d=a.d, right=(r.at(-1)[0]>0n)===(d.at(-1)[0]>0n), left=(d.length-r.length)%2?!right:right;
  const side=b=>b?'above':'below';return ' Approaches the quotient from '+side(left)+' on the left and from '+side(right)+' on the right.';
 })();set('inf-limits','As x → −∞: '+inf.left+'; as x → +∞: '+inf.right+'.'+asymptote);
 const direction=s=>s===0?'undetermined':s<0?'−∞':'+∞';
 const sides=R.directionalPole(a);set('pole-limits',sides.length?sides.map(p=>'At x = '+fmt(p.x)+': left → '+direction(p.left)+', right → '+direction(p.right)).join('; '):'None');
 let data;try{data=R.derivativeData(a)}catch(e){data={first:{error:e.message},second:{error:e.message}}}
 a.critical=[];a.inflection=[];a.derivatives=data;
 const ss=x=>x===-Infinity?'−∞':x===Infinity?'+∞':fmt(x), xy=p=>'('+fmt(p.x)+', '+fmt(p.y)+')';
 for(const second of [false,true]){
  const info=second?data.second:data.first,out=second?'infl':'crit',pre=second?'second':'first';
  set(pre+'-form',info.error?'':(second?'f″(x)':'f′(x)')+' = ('+poly(info.numerator)+') / ('+poly(a.rd)+')'+(second?'³':'²')+' on the original domain.');
  if(info.error){set(out,'Could not resolve reliably. '+info.error);set(pre+'-signs','');continue}
  if(info.identically){set(out,second?'None; concavity does not change.':'Derivative is zero throughout the domain; no isolated critical points.');set(pre+'-signs',second?'Second derivative is zero throughout the domain.':'Constant on the domain.');continue}
  if(second){
   a.inflection=info.roots.filter(p=>p.left*p.right===-1);
   const uncertain=info.roots.filter(p=>!p.left||!p.right);
   set(out,(a.inflection.length?a.inflection.map(xy).join('; '):uncertain.length?'No inflection points confirmed.':'No inflection points.')+(uncertain.length?' Could not classify '+uncertain.map(xy).join('; ')+'.':''));
  }else{
   a.critical=info.roots;
   const type=p=>!p.left||!p.right?'classification uncertain':p.left===p.right?'stationary; not an extremum':p.left<0?'local minimum':'local maximum';
   set(out,a.critical.length?a.critical.map(p=>xy(p)+' '+type(p)).join('; '):'No critical points in the domain.');
  }
  const keys=second?['Concave down','Sign unresolved','Concave up']:['Decreasing','Sign unresolved','Increasing'];
  set(pre+'-signs',[-1,1,0].map(s=>{const group=info.intervals.filter(v=>v.sign===s);return group.length?keys[s+1]+': '+group.map(v=>'('+ss(v.lo)+', '+ss(v.hi)+')').join(' ∪ ')+'.':''}).filter(Boolean).join(' '));
 }
}

// Function Explorer supplies the exact coefficients of the currently applied fraction.
if(divisionOnly){
 const strip=node('div');strip.className='body';
 const context=node('p');context.className='intro';
 const error=node('p');error.setAttribute('role','status');
 strip.append(context,error,sides);
 host.replaceChildren(css,strip);
 panel.id='function-division-notebook';panel.setAttribute('aria-label','Polynomial division notebook');
 divisionOnly.append(panel);panel.hidden=false;
 const disclosure=divisionOnly.closest('details');
 let last='';
 divisionOnly.addEventListener('fpl-division-source',({detail})=>{
  const pair=detail?.pair;
  if(!pair||!pair.every(Boolean)||pair[1].c.length<2){
   disclosure.hidden=true;last='';return;
  }
  disclosure.hidden=false;
  // Skip reprojection on graph, table, and quiz redraws when the fraction has not changed.
  const n=pair[0].c.map(v=>R.q(v,pair[0].d)),d=pair[1].c.map(v=>R.q(v,pair[1].d));
  const key=poly(n)+' / '+poly(d);
  if(last===key)return;
  last=key;error.textContent='';
  try{
   const long=R.divide(n,d,true);
   const explanation=R.isZ(long.remainder)?' The division is exact; the original denominator still determines any excluded inputs.':
    long.quot.length===2?' The oblique asymptote is y = '+poly(long.quot)+': the remainder divided by the original denominator tends to zero.':
    long.quot.length===1?' The horizontal asymptote is y = '+poly(long.quot)+'.':
    ' The polynomial y = '+poly(long.quot)+' gives the end behaviour.';
   context.textContent='Applied fraction: ('+poly(n)+') / ('+poly(d)+'). Both methods use exact coefficients.'+explanation;
   synPanel.querySelector('h2').textContent=d.length===2?'Synthetic division':'Generalized synthetic division';
   // The existing notebook renderers provide identical alignment and step controls to IROC.
   longPanel.querySelector('h2').after($('identity'));
   set('identity','P(x) = ('+poly(d)+')('+poly(long.quot)+') + ('+poly(long.remainder)+')');
   notebookLong({n,d,long});notebookSynthetic({n,d});sides.hidden=false;
  }catch(err){sides.hidden=true;error.textContent=err.message;}
 });
 return;
}

const families=new Set(['rationalQuotient','reciprocal','reciprocalSquared','rationalHole']);
const signature=e=>JSON.stringify([e.family,e.ratioP,e.ratioQ,e.a,e.k,e.h,e.b]);
function coefficientPair(e){
 if(e.family==='rationalQuotient')return [e.ratioP,e.ratioQ];
 const {a,k,h,b}=e,c=-k*h;
 if(e.family==='reciprocal')return [[a+b*c,b*k],[c,k]];
 if(e.family==='reciprocalSquared'){const d=[c*c,2*c*k,k*k];return [[a+b*d[0],b*d[1],b*d[2]],d]}
 return [[a*(c*c-1)+b*(c-1),2*a*c*k+b*k,a*k*k],[c-1,k]];
}
function decimal(n){
 if(!Number.isFinite(n))throw Error('The equation has a non-finite coefficient.');
 const s=String(Math.abs(n));if(!s.includes('e'))return s;
 const [d,e]=s.split('e'),digits=d.replace('.',''),dot=(d.includes('.')?d.indexOf('.'):d.length)+Number(e);
 if(dot<=0)return '0.'+'0'.repeat(-dot)+digits;
 if(dot>=digits.length)return digits+'0'.repeat(dot-digits.length);
 return digits.slice(0,dot)+'.'+digits.slice(dot);
}
const same=(p,a)=>Array.from({length:Math.max(p.length,a.length)},(_,i)=>{const n=p[i]?R.num(p[i]):0,m=a[i]??0;return Math.abs(n-m)<=64*Number.EPSILON*Math.max(Math.abs(n),Math.abs(m),1e-20)}).every(Boolean);
function readPair(e,applied){
 const pair=coefficientPair(e);
 if(applied?.raw&&signature(e)===signature(applied.model)){
  try{const exact=split(applied.raw).map(parse);if(exact.every((p,i)=>same(p,pair[i])))return exact;}catch{}
 }
 return pair.map(p=>R.add(p.map(pq),[R.z]));
}
const NS='http://www.w3.org/2000/svg';
const svgNode=(tag,attrs)=>{const o=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>o.setAttribute(k,String(v)));return o};
let observedSvg,layer,drawKey='',stateKey='',data=null,pending=false;
function attachLayer(svg){const layer=svgNode('g',{'data-fpl-rational':'','aria-hidden':'true','pointer-events':'none'});const clip=svg.querySelector('clipPath');if(clip)layer.setAttribute('clip-path','url(#'+clip.id+')');svg.append(layer);return layer}
function renderGraph(svg,e){
 if(svg!==observedSvg||!layer?.isConnected){observedSvg=svg;layer=attachLayer(svg);drawKey=''}
 const b=e.viewport,key=JSON.stringify([stateKey,b]);if(key===drawKey)return;
 drawKey=key;layer.replaceChildren();if(!data)return;
 const X=x=>48+(x-b.xMin)/(b.xMax-b.xMin)*560,Y=y=>340-(y-b.yMin)/(b.yMax-b.yMin)*308;
 const visible=(x,y)=>Number.isFinite(y)&&x>=b.xMin&&x<=b.xMax&&y>=b.yMin&&y<=b.yMax;
 if(!data.exactPolynomial){
  let d='',last=false;
  for(let i=0;i<=200;i++){
   const x=b.xMin+(b.xMax-b.xMin)*i/200,y=evalp(data.long.quot,x);
   if(!Number.isFinite(y)||Math.abs(Y(y))>1e5){last=false;continue}
   d+=(last?'L':'M')+X(x)+','+Y(y);last=true;
  }
  layer.append(svgNode('path',{'data-rational-mark':'end-behaviour',class:'iroc-rational-asymptote',d,fill:'none'}));
 }
 for(const {x} of data.zeros){if(visible(x,0))layer.append(svgNode('circle',{'data-rational-mark':'zero',class:'iroc-rational-zero',cx:X(x),cy:Y(0),r:3.5}))}
 for(const [name,points] of [['critical',data.critical],['inflection',data.inflection]])for(const {x,y} of points??[]){
  if(!visible(x,y))continue;const a=X(x),b=Y(y),r=5;
  const d=name==='critical'?'M'+a+','+(b-r)+'L'+(a+r)+','+b+'L'+a+','+(b+r)+'L'+(a-r)+','+b+'Z':'M'+a+','+(b-r)+'L'+(a+r)+','+(b+r)+'L'+(a-r)+','+(b+r)+'Z';
  layer.append(svgNode('path',{'data-rational-mark':name,class:'iroc-rational-'+name,d}));
 }
}
const polynomialFamilies={linear:[0,1],quadratic:[0,0,1],cubic:[0,0,0,1],quartic:[0,0,0,0,1]};
const trigFamilies={sine:'sin',cosine:'cos',tangent:'tan'};
const guide=node('section');guide.id='iroc-feature-guide';guide.hidden=true;guide.setAttribute('aria-labelledby','iroc-feature-title');
const styleGuide=node('link');styleGuide.rel='stylesheet';styleGuide.href=new URL('iroc-feature-guide.css?v=2',assetBase).href;
document.head.append(styleGuide);
const M='http://www.w3.org/1998/Math/MathML';
function mn(tag,...kids){const n=document.createElementNS(M,tag);for(const k of kids)n.append(k);return n}
const mval=(v)=>mn('mn',String(v).replaceAll('-','−'));
const mrow=(...v)=>mn('mrow',...v);
const frac=(n,d)=>d===1n?n:mn('mfrac',n,mval(d));
function term(v,symbol){
 const [n,d]=v, ab=n<0n?-n:n;
 if(!n)return mval(0);
 const top=symbol?mrow(...(ab===1n?[]:[mval(ab)]),symbol):mval(ab);
 const value=frac(top,d);
 return n<0n?mrow(mn('mo','−'),value):value;
}
function math(...parts){return mn('math',mrow(...parts))}
function pq(n){
 const [whole,frac='']=decimal(n).split('.');
 return R.q((n<0?-1n:1n)*BigInt(whole+frac),10n**BigInt(frac.length));
}
const Q0=R.z,Q1=R.q(1n);
function sumTerms(a,b,sign=1){
 if(!b)return a;
 if(!a)return sign===1?b:mrow(mn('mo','−'),b);
 return mrow(a,mn('mo',sign===1?'+':'−'),b);
}
const absq=([n,d])=>R.q(n<0n?-n:n,d);
function scalarPlusSymbol(base,coef,symbol){
 return sumTerms(base[0]?term(base):null,coef[0]?term(absq(coef),symbol):null,coef[0]<0n?-1:1)??mval(0);
}
function tableFor(title,heads,rows){
 const sc=node('div');sc.className='iroc-guide-scroll';sc.tabIndex=0;sc.setAttribute('role','region');sc.setAttribute('aria-label',title);
 const t=node('table');const cap=node('caption',title);const thead=node('thead'), tbody=node('tbody');
 function cells(target,array,head){
  const tr=node('tr');
  for(let i=0;i<array.length;i++){const c=node(head||!i?'th':'td');if(head||!i)c.scope=head?'col':'row';c.append(array[i]);tr.append(c)}
  target.append(tr);
 }
 cells(thead,heads,true);rows.forEach(r=>cells(tbody,r,false));t.append(cap,thead,tbody);sc.append(t);return sc;
}
// Standard angles encoded in units of π/12 (15 degrees).
const angleTicks=[0,2,3,4,6,8,9,10,12,14,15,16,18,20,21,22,24];
const firstQuadrant=[[0,1,0],[1,2,0],[1,2,2],[1,2,3],[1,1,0]];
function sineInfo(t){
 t=(t%24+24)%24;const sign=t>12?-1:1;if(t>12)t-=12;if(t>6)t=12-t;
 const [n,d,r]=firstQuadrant[[0,2,3,4,6].indexOf(t)];return [R.q(BigInt(n*sign),BigInt(d)),r];
}
function trigAt(kind,t){
 const [a,p]=sineInfo(t),[b,r]=sineInfo(t+6);
 if(kind==='sin')return [a,p];if(kind==='cos')return [b,r];
 if(!b[0])return null;if(!a[0])return [Q0,0];
 const c=R.div(a,b);
 if(p===r)return [c,0];if(!p)return [R.div(c,R.q(BigInt(r))),r];if(!r)return [c,p];
 return [R.div(c,R.q(BigInt(r))),p*r];
}
const radical=x=>mn('msqrt',mval(x));
const exactTrig=(v)=>v?math(term(v[0],v[1]?radical(v[1]):null)):'Undefined';
function drawTrig(e){
 const a=pq(e.a), b=pq(e.b), h=pq(e.h), k=pq(e.k), isDeg=e.angleUnit==='degrees', name=trigFamilies[e.family];
 const transform=e.a!==1||e.b!==0||e.k!==1||e.h!==0;
 guide.append(node('p',transform?'Exact reference values for the input angle θ, with the corresponding x and transformed output below.':'Exact values at the standard angles, from 0 to one full turn.'));
 for(const [label,ticks] of [['First half turn',angleTicks.slice(0,9)],['Second half turn',angleTicks.slice(9)]]){
  const theta=t=>isDeg?R.q(BigInt(t*15)):R.q(BigInt(t),12n);
  const pi=()=>isDeg?null:mn('mi','π');
  const heads=['θ',...ticks.map(t=>math(term(theta(t),pi()),...(isDeg?[mn('mo','°')]:[])))];
  const rows=[];
  if(transform&&k[0])rows.push(['x',...ticks.map(t=>{const d=R.div(theta(t),k);return math(isDeg?term(R.plus(h,d)):scalarPlusSymbol(h,d,pi()))})]);
  for(const f of ['sin','cos',...(name==='tan'?['tan']:[])])rows.push([f+' θ',...ticks.map(t=>exactTrig(trigAt(f,t)))]);
  if(transform)rows.push(['f(x)',...ticks.map(t=>{
   const v=trigAt(name,k[0]?t:0);if(!v)return 'Undefined';
   const coef=R.mul(a,v[0]);
   return math(v[1]?scalarPlusSymbol(b,coef,radical(v[1])):term(R.plus(b,coef)));
  })]);
  guide.append(tableFor(label,heads,rows));
 }
 if(!k[0])guide.append(node('p','The input angle is fixed at zero for this graph, so there is no x row for the reference angles.'));
}
function polynomialExact(e){
 const base=e.family==='polynomial'?e.coefficients:polynomialFamilies[e.family];
 // Compose the displayed transformation in exact decimal arithmetic, not floats.
 const ax=[R.mul(pq(-e.h),pq(e.k)),pq(e.k)];
 let p=[Q0];
 for(const v of [...base].reverse())p=R.add(R.multiply(p,ax),[pq(v)]);
 p=R.add(R.scale(p,pq(e.a)),[pq(e.b)]);
 let applied=null;try{applied=JSON.parse(mountNode.querySelector('#function-line')?.form?.dataset.fplApplied||'null')}catch{}
 if(applied?.model&&polyKey(e)===polyKey(applied.model)){
  try{
   const input=applied.raw.replace(/^\s*(?:y|f\s*\(\s*x\s*\))\s*=\s*/i,'');
   const exact=parse(input);
   if(same(exact,p.map(R.num)))return exact;
  }catch{}
 }
 return p;
}
const polyKey=e=>JSON.stringify([e.family,e.a,e.k,e.h,e.b,e.coefficients]);
const round=x=>fmt(x).replaceAll('-','−');
function mathPolynomial(p){
 let expr=null;
 for(let i=p.length-1;i>=0;i--){
  const v=p[i];if(!v[0])continue;
  const x=i===0?null:i===1?mn('mi','x'):mn('msup',mn('mi','x'),mval(i));
  expr=sumTerms(expr,term(absq(v),x),v[0]<0n?-1:1);
 }
 return expr??mval(0);
}
function rootLabels(p,roots){
 return roots.map(r=>{
  for(let den=1;den<=128;den++){
   const n=Math.round(r.x*den);if(!Number.isSafeInteger(n)||Math.abs(n/den-r.x)>1e-8*Math.max(1,Math.abs(r.x)))continue;
   const a=R.q(BigInt(n),BigInt(den));
   if(p.reduceRight((b,c)=>R.plus(R.mul(b,a),c),Q0)[0]===0n)return {...r,exact:a,display:()=>term(a),text:qs(a).replaceAll('-','−')};
  }
  return {...r,display:()=>mval(round(r.x)),text:'≈ '+round(r.x),approximate:true};
 });
}
const signLabel=v=>v===null?'?':v<0?'−':v>0?'+':'0';
const boundWord=v=>v<0?'−∞':'+∞';
function intervalTable(title,rowLabels,roots,rows){
 const heads=['Interval'];
 for(let i=0;i<=roots.length;i++){
  const left=roots[i-1],right=roots[i];
  heads.push(math(mn('mo','('),left?left.display():mn('mi','−∞'),mn('mo',','),right?right.display():mn('mi','+∞'),mn('mo',')')));
 }
 return tableFor(title,heads,rows.map((row,i)=>[rowLabels[i],...row]));
}
function torpedo(p,zeros,signs,end,rational=false){
 const fig=node('figure');fig.className='iroc-torpedo';const cap=node('figcaption','Torpedo');
 const span=rational?100:89, wing=rational?Math.max(110,53+8*Math.max(end.left.length,end.right.length)):106;
 const width=2*wing+Math.max(0,zeros.length-1)*span, mid=42, first=wing;
 const svg=svgNode('svg',{viewBox:'0 0 '+width+' 77',width,height:77,role:'img','aria-label':'Torpedo. Left end '+end.left+'; '+(zeros.length?zeros.map((z,i)=>z.kind==='hole'?'hole at '+z.text:z.kind==='pole'?'vertical asymptote at '+z.text+', pole order '+z.m:'zero '+z.text+', multiplicity '+z.m+', '+(signs[i]===signs[i+1]?'touches the axis':'crosses the axis')).join('; '):'no isolated zeros')+'; right end '+end.right});
 const text=(x,y,v,anchor='middle',cls='')=>{const t=svgNode('text',{x,y,'text-anchor':anchor,class:cls});t.textContent=v;svg.append(t)};
 const line=(d,cls)=>svg.append(svgNode('path',{d,class:cls}));
 line('M 18 20 H '+(width-18)+' L '+(width-2)+' '+mid+' L '+(width-18)+' 64 H 18 L 2 '+mid+' Z','torpedo-shell');
 text((wing-17)/2,mid+5,end.left);text(width-(wing-17)/2,mid+5,end.right);
 function arrow(x1,y1,x2,y2){
  const a=Math.atan2(y2-y1,x2-x1),c=7,k=.54;
  line('M '+x1+' '+y1+' L '+x2+' '+y2+' M '+(x2-c*Math.cos(a-k))+' '+(y2-c*Math.sin(a-k))+' L '+x2+' '+y2+' L '+(x2-c*Math.cos(a+k))+' '+(y2-c*Math.sin(a+k)),'torpedo-arrow');
 }
 if(!zeros.length)text(width/2,mid+5,isZ(p)?'= 0':signLabel(signs[0]));
 for(let i=0;i<zeros.length;i++){
  const r=zeros[i],cx=first+i*span,left=signs[i],right=signs[i+1];
  text(cx,14,r.text,'middle','torpedo-root');
  if(r.kind==='hole'){
   svg.append(svgNode('circle',{cx,cy:mid,r:6,class:'torpedo-hole'}));
   text(cx-21,mid+5,signLabel(left));text(cx+21,mid+5,signLabel(right));
   continue;
  }
  if(r.kind==='pole'){
   line('M '+cx+' 24 V 60','torpedo-pole');
   if(left!==null)arrow(cx-34,mid,cx-9,mid-14*left);else text(cx-21,mid+5,'?');
   if(right!==null)arrow(cx+34,mid,cx+9,mid-14*right);else text(cx+21,mid+5,'?');
   continue;
  }
  for(let j=0;j<r.m;j++){const x=cx+4*(j-(r.m-1)/2);line('M '+x+' 27 V 57','torpedo-bar');}
  const pad=8+2*(r.m-1);
  if(left!==null)arrow(cx-pad,mid,cx-34,mid-13*left);else text(cx-26,mid+5,'?');
  if(right!==null)arrow(cx+pad,mid,cx+34,mid-13*right);else text(cx+26,mid+5,'?');
 }
 const sc=node('div');sc.className='iroc-guide-scroll';sc.tabIndex=0;sc.setAttribute('role','region');sc.setAttribute('aria-label','Torpedo diagram');sc.append(svg);
 fig.append(cap,sc,node('p',rational?'Solid bars are zeros (one per multiplicity). A hollow circle is a hole; a dashed bar is a vertical asymptote. Arrows at asymptotes show the one-sided limits. Tip labels give end behaviour.':'Bars count multiplicity. Odd crosses; even touches. Arrows show the sides of the axis near each zero, and the labels at the tips show end behaviour. Use the derivative chart below for increasing and decreasing intervals.'));
 return fig;
}
function drawPoly(e){
 const p=polynomialExact(e), dp=R.deriv(p), zeros=rootLabels(p,R.realRoots(p)), crit=rootLabels(dp,R.realRoots(dp));
 const leading=p.at(-1)[0];
 const right=leading>0n?1:leading<0n?-1:0;
 const signs=rs=>{let s=rs===zeros?right:dp.at(-1)[0]>0n?1:dp.at(-1)[0]<0n?-1:0;
  const v=[s];for(let i=rs.length-1;i>=0;i--){if(rs[i].m%2)s=-s;v.unshift(s)}return v;};
 const f=signs(zeros),d=signs(crit);
 const end=p.length===1?{left:round(R.num(p[0])),right:round(R.num(p[0]))}:{left:boundWord(f[0]),right:boundWord(f.at(-1))};
 guide.append(torpedo(p,zeros,f,end));
 guide.append(intervalTable('Function sign', ['Sign of f(x)','Graph'],zeros,[f.map(signLabel),f.map(s=>s>0?'Above the x-axis':s<0?'Below the x-axis':'On the x-axis')]));
 const equation=node('p');equation.className='iroc-guide-derivative';
 equation.append(math(mn('mi','f'),mn('mo','′'),mn('mo','('),mn('mi','x'),mn('mo',')'),mn('mo','='),mathPolynomial(dp)));
 guide.append(equation);
 guide.append(intervalTable('First derivative sign', ['Sign of f′(x)','Behaviour of f'],crit,[d.map(signLabel),d.map(s=>s>0?'Increasing ↗':s<0?'Decreasing ↘':'Constant')]));
 const explain=isZ(p)?'Every x is a zero; the function is constant.':isZ(dp)?'The derivative is zero everywhere; the function is constant.':crit.length?'A turning point changes direction. A stationary point can flatten without turning.':'No critical points: the derivative does not vanish.';
 guide.append(node('p',explain));
 if(crit.length)guide.append(tableFor('Critical points', ['x','f(x)','f′ sign, left → right','What happens'],crit.map((r,i)=>[math(r.display()),r.exact?math(term(p.reduceRight((v,c)=>R.plus(R.mul(v,r.exact),c),Q0))):'≈ '+round(R.evalp(p,r.x)),signLabel(d[i])+' → '+signLabel(d[i+1]),d[i]===d[i+1]?'Flattens; no turn':d[i]>0?'Local maximum; turns down':'Local minimum; turns up'])));
 if(zeros.length)guide.append(tableFor('Real zeros', ['x','Multiplicity','At the axis'],zeros.map(r=>[math(...(r.approximate?[mn('mo','≈')]:[]),r.display()),String(r.m),r.m%2?(r.m>1?'Crosses and flattens':'Crosses'):'Touches and turns'])));
 guide.append(tableFor('End behaviour',['As x approaches','−∞','+∞'],[['f(x) approaches',end.left,end.right]]));
 if([...zeros,...crit].some(r=>r.approximate))guide.append(node('p','Approximate boundaries are shown rounded; the intervals use the unrounded roots.'));
}
function drawRational(a){
 const {rn,rd,zeros,holes,poles,long}=a;
 const boundaries=[
  ...rootLabels(rn,zeros).map(z=>({...z,kind:'zero'})),
  ...rootLabels(a.d,holes).map(z=>({...z,kind:'hole'})),
  ...rootLabels(rd,poles).map(z=>({...z,kind:'pole'}))
 ].sort((u,v)=>u.x-v.x);
 R.checkSeparations(boundaries.map(z=>z.x));
 const all=[-Infinity,...boundaries.map(z=>z.x),Infinity];
 const signs=all.slice(0,-1).map((lo,i)=>{
  if(isZ(rn))return 0;
  const x=R.midpoint(lo,all[i+1]),s=R.signAt(rn,x)*R.signAt(rd,x);
  return s||null;
 });
 const horizontal=long.quot.length===1?long.quot[0]:null;
 const end=horizontal?{left:qs(horizontal).replaceAll('-','−'),right:qs(horizontal).replaceAll('-','−')}:R.infinity(a);
 guide.append(torpedo(rn,boundaries,signs,end,true));
 guide.append(intervalTable('Rational function sign',['Sign of f(x)','Graph'],boundaries,[
  signs.map(signLabel),
  signs.map(s=>s===null?'Unresolved':s>0?'Above the x-axis':s<0?'Below the x-axis':'On the x-axis')
 ]));
 const calc=a.derivatives??R.derivativeData(a);
 for(const second of [false,true]){
  const info=second?calc.second:calc.first, symbol=second?'″':'′', name=second?'Second derivative sign':'First derivative sign';
  if(info.error){guide.append(node('h3',name),node('p','Could not resolve reliably. '+info.error));continue}
  const equation=node('p');equation.className='iroc-guide-derivative';
  const top=mathPolynomial(info.numerator),bottom=mn('msup',mrow(mn('mo','('),mathPolynomial(rd),mn('mo',')')),mval(second?3:2));
  equation.append(math(mn('mi','f'),mn('mo',symbol),mn('mo','('),mn('mi','x'),mn('mo',')'),mn('mo','='),isZ(info.numerator)||rd.length===1&&qs(rd[0])==='1'?top:mn('mfrac',top,bottom)));
  guide.append(equation);
  const points=rootLabels(info.numerator,info.roots);
  const split=[...boundaries.filter(r=>r.kind!=='zero'),...points].sort((u,v)=>u.x-v.x);
  const trend=s=>s===null?'Unresolved':second?(s>0?'Concave up':s<0?'Concave down':'Zero concavity'):(s>0?'Increasing ↗':s<0?'Decreasing ↘':'Constant');
  const list=info.identically?Array(split.length+1).fill(0):info.intervals.map(t=>t.sign||null);
  guide.append(intervalTable(name,['Sign of f'+symbol+'(x)',second?'Concavity':'Behaviour of f'],split,[list.map(signLabel),list.map(trend)]));
  if(!second){
   if(points.length)guide.append(tableFor('Critical points',['x','f(x)','f′ sign, left → right','What happens'],points.map(r=>[math(...(r.approximate?[mn('mo','≈')]:[]),r.display()),'≈ '+round(r.y),signLabel(r.left||null)+' → '+signLabel(r.right||null),!r.left||!r.right?'Unresolved':r.left===r.right?'Flattens; no turn':r.left<0?'Local minimum; turns up':'Local maximum; turns down'])));
   else guide.append(node('p',info.identically?'The derivative is zero throughout the domain; there are no isolated critical points.':'No critical points in the domain.'));
  }
 }
 if(boundaries.some(r=>r.kind!=='zero'))guide.append(node('p','Holes and vertical asymptotes split the intervals, but are not critical points because they are outside the domain.'));
 const endValue=(side)=>horizontal?math(term(horizontal)):end[side];
 guide.append(tableFor('End behaviour',['As x approaches','−∞','+∞'],[['f(x) approaches',endValue('left'),endValue('right')]]));
}

let guideKey='';
function updateGuide(e, graphRow, rationalData=null){
 const trig=Object.hasOwn(trigFamilies,e.family), polyMode=e.family==='polynomial'||Object.hasOwn(polynomialFamilies,e.family);
 // Keep graph in quiz; these completed answer tables are for Explore only.
 const explore=document.documentElement.dataset.fplQuizAnswers==='explore';
 const rational=families.has(e.family);
 guide.hidden=!(explore&&(trig||polyMode||rational&&rationalData));
 if(guide.hidden)return;
 if(guide.previousElementSibling!==graphRow)graphRow.after(guide);
 const key=(rational?signature(e):polyKey(e))+'|'+e.angleUnit+'|'+(mountNode.querySelector('#function-line')?.form?.dataset.fplApplied||'');
 if(guideKey===key)return;
 guideKey=key;const h=node('h2',trig?'Exact trig values':rational?'Rational torpedo and derivative tables':'Polynomial signs and turning points');h.id='iroc-feature-title';guide.replaceChildren(h);
 try{trig?drawTrig(e):rational?drawRational(rationalData):drawPoly(e)}catch(err){guide.replaceChildren(h,node('p','The function is still on the graph. These tables could not be completed: '+err.message))}
}

function update(){
 pending=false;
 const svg=mountNode.querySelector('.lab-graph[data-fpl-state]'),card=svg?.closest('.lab-graph-card');
 if(!card)return;
 const e=JSON.parse(svg.dataset.fplState);
 const graphRow=card.closest('.lab-investigation')??card;
 if(!families.has(e.family)){
  updateGuide(e,graphRow);
  panel.hidden=true;data=null;stateKey='';layer?.remove();layer=null;drawKey='';return;
 }
 const entry=mountNode.querySelector('#function-line')?.form;
 let applied=null;try{applied=JSON.parse(entry?.dataset.fplApplied||'null')}catch{}
 const raw=applied?.model&&signature(e)===signature(applied.model)?applied.raw:'';
 const key=signature(e)+'\n'+raw;
 panel.hidden=false;
 if(key!==stateKey){
  stateKey=key;drawKey='';data=null;
  try{
    data=analyze(...readPair(e,applied));algebra(data);calculus(data);
    set('analysis-error','');$('details-body').hidden=false;
  }catch(err){
    data=null;$('details-body').hidden=true;
    set('analysis-error','The function is still on the graph. Its detailed rational analysis could not be resolved: '+err.message);
  }
 }
 updateGuide(e,graphRow,data);
 const anchor=guide.hidden?graphRow:guide;
 if(panel.previousElementSibling!==anchor)anchor.after(panel);
 renderGraph(svg,e);
}
function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
new MutationObserver(changes=>{if(changes.some(x=>!x.target.closest?.('[data-fpl-rational]')))queue()})
 .observe(mountNode,{childList:true,subtree:true,attributes:true,attributeFilter:['data-fpl-state','data-fpl-applied']});
document.addEventListener('fpl-quiz-answer-visibility',()=>{
 if(document.documentElement.dataset.fplQuizAnswers!=='explore')guide.hidden=true;
 queue();
});
queue();

})();
