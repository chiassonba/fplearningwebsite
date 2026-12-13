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
 function mixture(reaction,inputs,target=2){
  // Compare both starting amounts after converting each to mol of the
  // same product. Comparing grams directly would select the wrong limiter.
  const possible=inputs.map(({amount,units},i)=>convert(reaction,i,target,amount,units,'mol').result);
  const tie=Math.abs(possible[0]-possible[1])<=1e-12*Math.max(...possible);
  const source=tie||possible[0]<possible[1]?0:1;
  const startMoles=inputs.map(({amount,units},i)=>convert(reaction,i,i,amount,units,'mol').result);
  const extent=Math.min(...startMoles.map((n,i)=>n/reaction[i][0]));
  const usedMoles=startMoles.map((n,i)=>Math.min(n,extent*reaction[i][0]));
  const leftMoles=startMoles.map((n,i)=>tie?0:Math.max(0,n-usedMoles[i]));
  return {possible,source,tie,zero:possible[source]===0,startMoles,usedMoles,leftMoles};
 }
 function showMixture(host,reaction,inputs,answerUnits,options={}){
  const ref=options.product??2,info=mixture(reaction,inputs,ref);
  const product=formula(reaction[ref][1]),limiter=formula(reaction[info.source][1]);
  const compare=html('div',null,'dim-compare grid');
  for(const [i,{amount,units}] of inputs.entries()){
   const box=html('div');
   display(box,'If '+formula(reaction[i][1])+' ran out first',reaction,i,ref,amount,units,'mol');
   compare.append(box);
  }
  const summary=info.zero?'No product can form. At least one reactant starts at zero.'
    :info.tie?'Both reactants run out together. Either starting amount gives the same yield.'
    :limiter+' is limiting: it could make less '+product+' and runs out first.';
  host.replaceChildren(html('h3','Compare the possible yields of '+product),compare,html('p',summary,'dim-limit'));
  const yields=html('div',null,'dim-yields');
  const outUnits=answerUnits==='both'?['mol','g']:[answerUnits];
  const {amount,units}=inputs[info.source];
  for(const target of options.product===undefined?[2,3]:[options.product]){
   const productBlock=html('section',null,'dim-product');
   productBlock.append(html('h4',formula(reaction[target][1])));
   for(const unit of outUnits)display(productBlock,'',reaction,info.source,target,amount,units,unit);
   yields.append(productBlock);
  }
  host.append(html('h3',options.product===undefined?'Theoretical yield of each product':'Theoretical yield'),yields);
  host.append(html('h3','Reactant left over'));
  if(info.tie){host.append(html('p','Neither reactant is left over.'));return;}
  const extra=1-info.source,name=reaction[extra][1],n0=info.startMoles[extra],used=info.usedMoles[extra],left=info.leftMoles[extra];
  const grams=convert(reaction,extra,extra,left,'mol','g').result;
  host.append(html('p',formula(name)+': '+fmt(left)+' mol left over (about '+fmt(grams)+' g).','dim-limit'));
  const steps=html('details',null,'dim-excess-work');
  steps.append(html('summary','Show how much was used and how much remains'));
  steps.open=options.product!==undefined;
  if(inputs[extra].units==='g')display(steps,'Convert the starting amount of '+formula(name)+' to moles',reaction,extra,extra,inputs[extra].amount,'g','mol');
  display(steps,'Find the moles of '+formula(name)+' that react',reaction,info.source,extra,amount,units,'mol');
  const diff=html('div',null,'dim-work');
  diff.append(html('h3','Starting moles minus moles used'));
  const lhs=()=>math('msub',math('mi','n'),math('mtext',formula(name)+' left'));
  const row=html('div',null,'dim-chain');
  row.append(line([lhs(),op('='),...qty(n0,'mol',name)],true),line([op('−'),...qty(used,'mol',name)]));
  const result=html('div',null,'dim-result');result.append(line([op('≈'),...qty(left,'mol',name)],true));
  diff.append(row,result);steps.append(diff);
  display(steps,'Convert what remains to grams',reaction,extra,extra,left,'mol','g');
  host.append(steps);
 }
 function trace(reaction,source,target,amount,from,to){
  const c=convert(reaction,source,target,amount,from,to);
  const term=([n,u,f])=>fmt(n)+' '+u+' '+formula(f);
  return term([amount,from,c.sa])+c.factors.map(([a,b])=>' × ('+term(a)+' / '+term(b)+')').join('')+' ≈ '+term([c.result,to,c.sb]);
 }
 globalThis.FPLStoichFactors=Object.freeze({convert,display,molarMass,quiz,mixture,showMixture,trace});
})();
