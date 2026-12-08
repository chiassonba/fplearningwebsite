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
return {parse,split,poly,qs,fmt,num,evalp,analyze,synth,gsynth,divide,derivativeData,directionalPole,infinity,isZ,z}
})();

const mountNode=document.getElementById('root'), assetBase=document.currentScript.src;
const panel=document.createElement('section'); panel.id='iroc-rational-analysis';panel.hidden=true;panel.setAttribute('aria-label','Rational function analysis');
const host=panel.attachShadow({mode:'open'});
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('iroc-unified.css',assetBase).href;
const ui=document.createElement('div');ui.className='body';
ui.innerHTML="<h2 class=\"head\">Rational function analysis</h2><p class=\"intro\">These results use the same function and graph above. Coordinates are approximate; division steps use exact coefficient arithmetic.</p><p id=\"analysis-error\" role=\"status\"></p><div class=\"key\"><span class=\"z\">● Real zero</span><span class=\"c\">◆ Critical point</span><span class=\"i\">▲ Inflection point</span><span class=\"q\">– – End behaviour</span></div><div id=\"details-body\"><section class=\"panel\"><h2>Check the features</h2><div class=\"facts\">\n<div class=\"fact\"><span>Original expression</span><output class=\"math\" id=\"original\"></output></div><div class=\"fact\"><span>Simplified rule</span><output class=\"math\" id=\"simplified\"></output></div><div class=\"fact\"><span>Domain exclusions</span><output class=\"math\" id=\"domain\"></output></div><div class=\"fact\"><span>All real zeros (x-intercepts)</span><output class=\"math\" id=\"zeros\"></output></div><div class=\"fact\"><span>Holes</span><output class=\"math\" id=\"holes\"></output></div><div class=\"fact\"><span>Vertical asymptotes</span><output class=\"math\" id=\"poles\"></output></div><div class=\"fact\"><span>End behaviour</span><output class=\"math\" id=\"end\"></output></div><div class=\"fact\"><span>Limits towards infinity</span><output class=\"math\" id=\"inf-limits\"></output></div><div class=\"fact\"><span>One-sided limits at vertical asymptotes</span><output class=\"math\" id=\"pole-limits\"></output></div>\n</div><p class=\"muted\">A canceled factor can leave a hole. A factor that remains in the denominator gives a pole. A hole is never an x-intercept, even when its missing y-coordinate is zero.</p></section><section class=\"panel\"><h2>Critical points and concavity</h2>\n<p class=\"muted\">For a rational function, a critical point must be in its domain. A candidate for inflection is counted only if concavity changes at a point on the graph. Holes and vertical asymptotes are never counted as either.</p>\n<div class=\"grid\"><div class=\"fact\"><h3>First derivative</h3><output class=\"math\" id=\"crit\"></output><p id=\"first-form\" class=\"math\"></p><p class=\"muted\" id=\"first-signs\"></p></div><div class=\"fact\"><h3>Second derivative</h3><output class=\"math\" id=\"infl\"></output><p id=\"second-form\" class=\"math\"></p><p class=\"muted\" id=\"second-signs\"></p></div></div>\n<p class=\"muted\">Derivative formulas use exact coefficient arithmetic. Coordinates and sign checks use numerical isolation; if nearby roots cannot be separated reliably, the app flags that analysis rather than guessing.</p></section><section class=\"panel\"><h2>Work through polynomial long division</h2><p class=\"summaryline math\" id=\"identity\"></p><p class=\"muted\" id=\"why\"></p><div class=\"scroll\" tabindex=\"0\" aria-label=\"Aligned polynomial long division\"><table class=\"division\" id=\"longTable\"></table></div><ol class=\"steps\" id=\"longSteps\"></ol></section><section class=\"panel\"><h2>Compare with synthetic division</h2><p id=\"synthWhy\" class=\"muted\"></p><div class=\"scroll\" tabindex=\"0\" aria-label=\"Synthetic division table\"><table class=\"division\" id=\"synthTable\"></table></div><ol class=\"steps\" id=\"synthSteps\"></ol><p class=\"math\" id=\"synthResult\"></p></section></div>";
host.append(css,ui);
const $=id=>ui.querySelector('#'+id);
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
set('why',exactPolynomial?'Remainder 0: the original graph equals the quotient everywhere it is defined. Keep all domain exclusions from the original denominator.':'f(x) = quotient + remainder ÷ denominator. The remainder has lower degree than the denominator, so that fraction tends to 0 as x goes to positive or negative infinity.');
const lt=$('longTable'),ls=$('longSteps');lt.replaceChildren();ls.replaceChildren();
const max=n.length-1;
function cells(p){return Array.from({length:max+1},(_,i)=>qs(p[max-i]||z))}
const thead=node('thead'),tr=node('tr');tr.append(node('th','Coefficient by power'),...Array.from({length:max+1},(_,i)=>node('th',max-i===0?'1':max-i===1?'x':'x^'+(max-i))));thead.append(tr);lt.append(thead);
const tb=node('tbody');lt.append(tb);row(tb,'Dividend',cells(n));
long.work.forEach(({before,term,product,after},i)=>{
 row(tb,'Step '+(i+1)+': subtract D × ('+poly(term)+')',cells(product));
 row(tb,'New remainder',cells(after),'subline');
 const pow=p=>{const i=p.length-1;return qs(p.at(-1))+(i===0?'':i===1?'x':'x^'+i)};
 const li=node('li');li.append(node('p','Divide the leading terms; add '+poly(term)+' to the quotient.'),
 Object.assign(node('span',pow(before)+' ÷ '+pow(d)+' = '+poly(term)),{className:'math'}),
 node('p','Multiply the whole divisor, then subtract that product:'),
 Object.assign(node('span','('+poly(before)+') − ('+poly(product)+') = '+poly(after)),{className:'math'}));ls.append(li);
});
if(!long.work.length)ls.append(node('li','The numerator degree is lower than the denominator degree (or the numerator is zero), so the quotient is 0 and the numerator is the remainder.'));
ls.append(node('li','Stop: the remainder is zero or its degree is smaller than the divisor’s. Quotient = '+poly(long.quot)+'. Remainder = '+poly(long.remainder)+'.'));
const s=synth(n,d),st=$('synthTable'),sl=$('synthSteps');st.replaceChildren();sl.replaceChildren();
if(!s){
 if(d.length===1){set('synthWhy','The divisor is constant. Divide each coefficient by that constant; synthetic division is not needed.');set('synthResult','');return}
 const g=R.gsynth(n,d), lead=qs(g.lead);
 set('synthWhy','This denominator has degree '+(d.length-1)+'. Generalized synthetic division uses the negatives of the monic divisor’s remaining coefficients: '+g.feedback.map(qs).join(', ')+'. The final '+(d.length-1)+' columns (or all columns if the numerator’s degree is lower) give the remainder.');
 const gh=node('thead'),gr=node('tr');gr.append(node('th','Coefficient by power'),...g.top.map((_,i)=>node('th','x^'+(g.top.length-i-1))));gh.append(gr);st.append(gh);
 const gb=node('tbody');st.append(gb);row(gb,'Write coefficients',g.top.map(qs));
 for(const {i,coefficient,values,newValues} of g.steps){
  const cells=Array(g.top.length).fill('—');values.forEach((x,j)=>{cells[i+1+j]=qs(x)});row(gb,'Column '+(i+1)+': add feedback products',cells);
  sl.append(node('li','Column '+(i+1)+': '+qs(coefficient)+' is the current quotient coefficient for the monic divisor. Multiply it by '+g.feedback.map(qs).join(', ')+' and add '+values.map(qs).join(', ')+' to the next columns. Their sums become '+newValues.map(qs).join(', ')+'.'));
 }
 row(gb,'Column totals',g.bottom.map(qs),'output');
 if(!g.count)sl.append(node('li','The numerator is lower degree than the divisor; no quotient columns are needed.'));
 if(lead!=='1')sl.append(node('li','Divide only the first '+g.count+' entries by '+lead+' to get the quotient for the original divisor. Keep the remainder as written.'));
 set('synthResult','Quotient = '+poly(g.quot)+'. Remainder = '+poly(g.remainder)+'.');return;
}
const m=qs(s.a),r=qs(s.r);set('synthWhy','Use synthetic number r = '+r+' for the monic divisor x − ('+r+'). '+(m==='1'?'This is the original divisor.':'The actual divisor is '+m+' times this monic divisor. Divide only the synthetic quotient by '+m+'; the remainder stays the same.')+' Include a zero for each missing power.');
const sth=node('thead'),str=node('tr');str.append(node('th','r = '+r),...s.top.map((_,i)=>node('th','x^'+(s.top.length-1-i))));sth.append(str);st.append(sth);
const sb=node('tbody');st.append(sb);row(sb,'Write coefficients',s.top.map(qs));row(sb,'Multiply by '+r,s.mult.map(c=>c?qs(c):'—'));row(sb,'Add down',s.bottom.map(qs),'output');
sl.append(node('li','Bring down the first coefficient: '+qs(s.top[0])+'.'));
for(let i=1;i<s.top.length;i++)sl.append(node('li','Multiply '+qs(s.bottom[i-1])+' × ('+r+') = '+qs(s.mult[i])+'. Add '+qs(s.top[i])+' to get '+qs(s.bottom[i])+'.'+(i===s.top.length-1?' This last number is the remainder.':'')));
if(m!=='1')sl.append(node('li','Scale only the synthetic quotient by 1/('+m+') to use the original divisor.'));
set('synthResult','Quotient = '+poly(s.quot)+'. Remainder = '+qs(s.remainder)+'.');
}
function calculus(a){
 const inf=R.infinity(a), asymptote=a.exactPolynomial?'':(()=>{
  const r=a.long.remainder, d=a.d, right=(r.at(-1)[0]>0n)===(d.at(-1)[0]>0n), left=(d.length-r.length)%2?!right:right;
  const side=b=>b?'above':'below';return ' Approaches the quotient from '+side(left)+' on the left and from '+side(right)+' on the right.';
 })();set('inf-limits','As x → −∞: '+inf.left+'; as x → +∞: '+inf.right+'.'+asymptote);
 const direction=s=>s===0?'undetermined':s<0?'−∞':'+∞';
 const sides=R.directionalPole(a);set('pole-limits',sides.length?sides.map(p=>'At x = '+fmt(p.x)+': left → '+direction(p.left)+', right → '+direction(p.right)).join('; '):'None');
 let data;try{data=R.derivativeData(a)}catch(e){data={first:{error:e.message},second:{error:e.message}}}
 a.critical=[];a.inflection=[];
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
function textPoly(a){return a.map((n,i)=>n===0?'':(n<0?'-':'+')+(i&&Math.abs(n)===1?'':decimal(n))+(i===1?'x':i?'x^'+i:'')).reverse().join('').replace(/^\+/,'')||'0'}
const same=(p,a)=>Array.from({length:Math.max(p.length,a.length)},(_,i)=>{const n=p[i]?R.num(p[i]):0,m=a[i]??0;return Math.abs(n-m)<=64*Number.EPSILON*Math.max(Math.abs(n),Math.abs(m),1e-20)}).every(Boolean);
function readPair(e,applied){
 const pair=coefficientPair(e);
 if(applied?.raw&&signature(e)===signature(applied.model)){
  try{const exact=split(applied.raw).map(parse);if(exact.every((p,i)=>same(p,pair[i])))return exact;}catch{}
 }
 return pair.map(p=>parse(textPoly(p)));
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
function update(){
 pending=false;
 const svg=mountNode.querySelector('.lab-graph[data-fpl-state]'),card=svg?.closest('.lab-graph-card');
 if(!card)return;
 const e=JSON.parse(svg.dataset.fplState);
 const graphRow=card.closest('.lab-investigation')??card;
 if(panel.previousElementSibling!==graphRow)graphRow.after(panel);
 if(!families.has(e.family)){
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
 renderGraph(svg,e);
}
function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
new MutationObserver(changes=>{if(changes.some(x=>!x.target.closest?.('[data-fpl-rational]')))queue()})
 .observe(mountNode,{childList:true,subtree:true,attributes:true,attributeFilter:['data-fpl-state','data-fpl-applied']});
queue();

})();
