/* Exact, local-only binomial calculator. No evaluation of input as code. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const LIMIT=16, LETTER=/^[a-z]$/i;
const digits='⁰¹²³⁴⁵⁶⁷⁸⁹';
const normal=s=>s.replace(/[^\S\r\n]+/g,'').replace(/[−–]/g,'-').replace(/[×·]/g,'*').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,t=>'^'+[...t].map(ch=>digits.indexOf(ch)).join(''));
const abs=n=>n<0n?-n:n;
function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a||1n;}
function rational(a,b=1n){if(b===0n)throw Error('A fraction cannot have a zero denominator.');if(b<0n){a=-a;b=-b;}const g=gcd(a,b);return {a:a/g,b:b/g};}
const mulR=(u,v)=>rational(u.a*v.a,u.b*v.b);
const addR=(u,v)=>rational(u.a*v.b+v.a*u.b,u.b*v.b);
const powR=(u,p)=>rational(u.a**BigInt(p),u.b**BigInt(p));
function numeric(str){
 if(str.includes('/')){const [a,b]=str.split('/');return rational(BigInt(a),BigInt(b));}
 if(str.includes('.')){const [a,b]=str.split('.');return rational(BigInt((a||'0')+b),10n**BigInt(b.length));}
 return rational(BigInt(str));
}
const message='Use two terms, such as 2x − 3 or x² + ½y. For a fraction, type 1/2.';
function mono(raw){
 const neg=raw.startsWith('-');let src=raw.replace(/^[+-]/,'');
 src=src.replace(/^\((\d{1,8}\/\d{1,8})\)(?=[a-z*]|$)/i,'$1');
 const match=/^(\d{1,8}\/\d{1,8}|\d{1,8}(?:\.\d{1,6})?|\.\d{1,6})/.exec(src);
 let num=match?numeric(match[0]):rational(1n);
 if(match)src=src.slice(match[0].length);
 if(!match&&!src)throw Error(message);
 const vars=new Map();let needVar=false;
 while(src){
  if(vars.size&&!needVar&&/^\/\d{1,8}$/.test(src)){
   num=mulR(num,rational(1n,BigInt(src.slice(1))));src='';break;
  }
  if(src[0]==='*'&&(match||vars.size)&&!needVar){needVar=true;src=src.slice(1);continue;}
  if(!LETTER.test(src[0]))throw Error(message);
  const name=src[0];src=src.slice(1);needVar=false;
  const p=/^\^(\d{1,2})/.exec(src);const exp=p?Number(p[1]):1;
  if(p)src=src.slice(p[0].length);
  const joined=exp+(vars.get(name)||0);
  if(joined>16)throw Error('Use variable powers from 0 to 16 in each entered term.');
  if(joined)vars.set(name,joined);
  if(vars.size>6)throw Error('Use at most six variables in each term.');
 }
 if(needVar)throw Error(message);
 return {q:rational(neg?-num.a:num.a,num.b),vars};
}
function parse(raw,raised){
 if(raw.length>100)throw Error('Keep the input under 100 characters.');
 raw=normal(raw).replace(/½/g,'1/2').replace(/¼/g,'1/4').replace(/¾/g,'3/4');
 const exponent=/^\((.+)\)\^(\d{1,2})$/.exec(raw);
 if(exponent){raw=exponent[1];raised=exponent[2];}
 else if(raw.startsWith('(')&&raw.endsWith(')')&&!raw.includes(')('))raw=raw.slice(1,-1);
 const split=/^([+-]?[^+-]+)([+-])([^+-]+)$/.exec(raw);
 if(!split)throw Error(message);
 if(!/^\d{1,2}$/.test(String(raised)))throw Error('Enter a whole-number power from 0 to '+LIMIT+'.');
 const n=Number(raised);
 if(n<0||n>LIMIT)throw Error('Choose a power from 0 to '+LIMIT+'.');
 const a=mono(split[1]),b=mono(split[2]+split[3]);
 if(n===0&&((a.q.a===0n&&b.q.a===0n)||(variableKey(a.vars)===variableKey(b.vars)&&addR(a.q,b.q).a===0n)))throw Error('The binomial is identically zero, so its zeroth power is not defined here.');
 return {a,b,n};
}
const variableKey=vars=>[...vars].sort(([a],[b])=>a.localeCompare(b)).map(([l,p])=>l+'^'+p).join('');
function combineVars(a,pa,b,pb){
 const vars=new Map();for(const [side,exp] of [[a,pa],[b,pb]])for(const [l,p] of side)if(p*exp)vars.set(l,(vars.get(l)||0)+p*exp);
 return vars;
}
function expansion(a,b,n){
 const collected=new Map(),rows=[];
 for(let k=0,c=1n;k<=n;k++){
  const vars=combineVars(a.vars,n-k,b.vars,k),q=mulR(rational(c),mulR(powR(a.q,n-k),powR(b.q,k)));
  rows.push({k,c,vars,q});
  if(q.a!==0n){
   const key=variableKey(vars), prior=collected.get(key);
   collected.set(key,{q:prior?addR(prior.q,q):q,vars});
  }
  if(k<n)c=c*BigInt(n-k)/BigInt(k+1);
 }
 return {rows,terms:[...collected.values()].filter(t=>t.q.a!==0n),joined:collected.size<rows.filter(r=>r.q.a!==0n).length};
}
const el=(tag,txt,attrs={})=>{const node=document.createElement(tag);if(txt!=null)node.textContent=txt;for(const [key,v] of Object.entries(attrs))node.setAttribute(key,v);return node;};
const esc=x=>String(x).replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[x]));
const mathTag=(tag,c)=>'<'+tag+'>'+c+'</'+tag+'>';
const mn=n=>mathTag('mn',esc(n)),mo=n=>mathTag('mo',esc(n)),mi=n=>mathTag('mi',esc(n)),grp=x=>mathTag('mrow',x);
const frac=(a,b)=>mathTag('mfrac',grp(a)+grp(b)),sup=(x,p)=>mathTag('msup',grp(x)+mn(p));
const par=x=>mo('(')+x+mo(')'), plus=mo('+'),minus=mo('−'),times=mo('×'),eq=mo('=');
const mm=x=>'<math displaystyle="true">'+grp(x)+'</math>';
function term(t,showSign=true){
 const {q,vars}=t;if(q.a===0n)return mn(0);
 const a=abs(q.a),size=q.b===1n?(a===1n&&vars.size?'':mn(a)):frac(mn(a),mn(q.b));
 const chars=[...vars].map(([ch,p])=>p===1?mi(ch):sup(mi(ch),p)).join('');
 return (showSign&&q.a<0n?minus:'')+size+chars;
}
const sumSign=t=>t.q.a<0n?minus:plus;
const base=(a,b)=>par(term(a)+sumSign(b)+term(b,false));
function render(input,result){
 const {a,b,n}=input,{rows,terms,joined}=result;
 const out=$('be-result');out.hidden=false;
 const heading=el('h3','Expanded result');
 const final=el('div',null,{class:'be-final','aria-label':'Expanded polynomial'});
 const lhs=sup(base(a,b),n)+eq;
 const parts=terms.length?terms:[{q:rational(0n),vars:new Map()}];
 final.innerHTML=parts.map((t,i)=>mm(i?sumSign(t)+term(t,false):lhs+term(t))).join('');
 const line=el('p',null,{class:'be-row'});
 line.append(el('strong','Pascal row '+n+': '),document.createTextNode(rows.map(t=>t.c).join(', ')));
 const showRow=el('button','Show row '+n+' in the triangle',{type:'button'});
 showRow.addEventListener('click',()=>{
  const row=$('row');if(!row)return;
  row.value=n;row.dispatchEvent(new Event('input',{bubbles:true}));
  $('be-message').textContent='Pascal row '+n+' selected in the triangle.';
 });
 const guide=el('p','Choose how many times to use the second term: k runs from 0 to '+n+'. The first term takes the remaining factors. Multiply by the matching number in Pascal’s row.');
 const rule=el('div',null,{class:'be-term'});
 rule.innerHTML=mm(mi('T')+eq+mi('C')+par(mi('n')+mo(',')+mi('k'))+times+mathTag('msup',mi('A')+grp(mi('n')+minus+mi('k')))+times+mathTag('msup',mi('B')+mi('k')));
 const list=el('ol',null,{class:'be-steps'});
 for(const r of rows){
  const li=el('li'),caption=el('strong','k = '+r.k+' · Pascal coefficient '+r.c);
  const work=el('div',null,{class:'be-term'});
  const factor=(t,p)=>p?sup(par(term(t)),p):mn(1);
  const evaluated=(t,p)=>p?par(term({q:powR(t.q,p),vars:combineVars(t.vars,p,new Map(),0)})):mn(1);
  const lhs=mathTag('msub',mi('T')+mn(r.k)),padding=mathTag('mphantom',grp(lhs));
  work.innerHTML=[
   lhs+eq+mn(r.c)+times+factor(a,n-r.k)+times+factor(b,r.k),
   padding+eq+mn(r.c)+times+evaluated(a,n-r.k)+times+evaluated(b,r.k),
   padding+eq+term(r)
  ].map(steps=>'<div>'+mm(steps)+'</div>').join('');
  li.append(caption,work);list.append(li);
 }
 const detail=el('details');detail.open=true;
 detail.append(el('summary','Worked expansion, term by term'),guide,rule,list);
 if(joined)detail.append(el('p','Combine terms with the same variable powers, then omit any zero terms.'));
 else if(rows.some(r=>r.q.a===0n))detail.append(el('p','Omit the terms that multiply to zero.'));
 out.replaceChildren(heading,final,line,showRow,detail);
}
$('be-form').addEventListener('submit',e=>{
 e.preventDefault();
 const status=$('be-message');
 try{
  const x=parse($('be-input').value,$('be-power').value);
  $('be-power').value=x.n;
  render(x,expansion(x.a,x.b,x.n));
  status.textContent='Expansion ready. See the result and the worked steps below.';
 }catch(error){
  status.textContent=error.message;
  $('be-result').replaceChildren();$('be-result').hidden=true;
 }
});
})();
