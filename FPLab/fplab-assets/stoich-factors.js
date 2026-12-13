(() => {
 'use strict';
 // CIAAW abridged standard atomic weights, used as classroom molar masses.
 const masses={H:1.008,Li:6.94,C:12.011,O:15.999,F:18.998,Na:22.990,Mg:24.305,S:32.06,Cl:35.45,K:39.098,Ca:40.078,Br:79.904,Sr:87.62,I:126.90,Ba:137.33};
 const subs='₀₁₂₃₄₅₆₇₈₉',ns='http://www.w3.org/1998/Math/MathML';
 const formula=f=>f.replace(/[0-9]/g,n=>subs[Number(n)]);
 const formatter=new Intl.NumberFormat('en-CA',{maximumFractionDigits:6});
 const fmt=n=>n!==0&&(Math.abs(n)<1e-5||Math.abs(n)>=1e9)?n.toExponential(5):formatter.format(n);
 function molarMass(f){
  const tokens=f.match(/[A-Z][a-z]?|\d+|[()]/g)||[];
  if(tokens.join('')!==f||!tokens.length)throw Error('Invalid chemical formula');
  let at=0;
  function read(nested){
   let total=0;
   while(at<tokens.length&&tokens[at]!==')'){
    const token=tokens[at++];
    let mass;
    if(token==='('){
     mass=read(true);
     if(tokens[at++]!==')')throw Error('Unclosed formula group');
    }else {
     if(!Object.hasOwn(masses,token))throw Error('Unsupported element in formula');
     mass=masses[token];
    }
    const count=/^\d+$/.test(tokens[at]||'')?Number(tokens[at++]):1;
    if(!count)throw Error('An atom count must be positive');
    total+=mass*count;
   }
   if(!total||(!nested&&at!==tokens.length))throw Error('Invalid formula group');
   return total;
  }
  return Number(read(false).toFixed(4));
 }
 function math(tag,...parts){
  const n=document.createElementNS(ns,tag);n.append(...parts);return n;
 }
 function html(tag,text,cl){
  const e=document.createElement(tag);if(text)e.textContent=text;if(cl)e.className=cl;return e;
 }
 const op=x=>math('mo',x);
 const qty=(n,unit,f,cancel=false)=>{
  const u=math('mtext',unit+' '+formula(f));if(cancel)u.setAttribute('class','dim-cancel');
  return [math('mn',fmt(n)),math('mspace'),u].map((node,i)=>{if(i===1)node.setAttribute('width','.19em');return node;});
 };
 const massOrMoles=(u,f)=>math('msub',math('mi',u==='g'?'m':'n'),math('mtext',formula(f)));
 function convert(reaction,source,target,amount,from,to){
  const [a,sa]=reaction[source], [b,sb]=reaction[target];
  const ma=molarMass(sa),mb=molarMass(sb);
  const factors=[];
  if(from==='g'&&(source!==target||to!=='g'))factors.push([[1,'mol',sa],[ma,'g',sa]]);
  if(source!==target)factors.push([[b,'mol',sb],[a,'mol',sa]]);
  if(to==='g'&&(source!==target||from!=='g'))factors.push([[mb,'g',sb],[1,'mol',sb]]);
  const result=amount*factors.reduce((v,[up,down])=>v*up[0]/down[0],1);
  return {amount,from,to,sa,sb,factors,result};
 }
 function line(parts,first){
  const n=math('math',math('mrow',...parts));n.setAttribute('displaystyle','true');
  if(!first)n.setAttribute('class','dim-factor');
  return n;
 }
 function display(host,label,reaction,source,target,amount,from,to){
  const c=convert(reaction,source,target,amount,from,to);
  const box=html('div',null,'dim-work');
  if(label)box.append(html('h3',label));
  const row=html('div',null,'dim-chain');
  row.append(line([massOrMoles(c.to,c.sb),op('='),...qty(amount,from,c.sa,!!c.factors.length)],true));
  c.factors.forEach(([up,down],i)=>{
   const fraction=math('mfrac',math('mrow',...qty(...up,i<c.factors.length-1)),math('mrow',...qty(...down,true)));
   row.append(line([op('×'),fraction]));
  });
  box.append(row);
  if(c.factors.length){
   const output=html('div',null,'dim-result');
   const shown=fmt(c.result);
   const exact=Math.abs(Number(shown.replace(/,/g,''))-c.result)<=8*Number.EPSILON*Math.abs(c.result);
   output.append(line([op(exact?'=':'≈'),...qty(c.result,to,c.sb)],true));
   box.append(output);
  }
  host.append(box);
  return c.result;
 }
 function quiz(host,reaction,source,target,amount,tie){
  const heading=html('h3','Dimensional analysis');
  const lead=html('p',(tie?'Both reactants run out together, so either gives the same yield. Showing ':'Start with the limiting reactant, ')+formula(reaction[source][1])+'.','note');
  host.replaceChildren(heading,lead);
  display(host,'Find the theoretical yield in moles',reaction,source,target,amount,'mol','mol');
  const equivalent=amount*molarMass(reaction[source][1]);
  const mass=html('details',null,'dim-mass-option');mass.append(html('summary','If the question asks for mass'));
  mass.append(html('p','The same starting amount is '+fmt(equivalent)+' g '+formula(reaction[source][1])+'. Start there to see every factor in the mass-to-mass conversion.','note'));
  display(mass,'Find the theoretical yield in grams',reaction,source,target,equivalent,'g','g');
  host.append(mass);
 }
 globalThis.FPLStoichFactors=Object.freeze({convert,display,molarMass,quiz});
})();
