(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const el=(tag,t)=>{const n=document.createElement(tag);if(t!=null)n.textContent=t;return n;};
 const m=(tag,t)=>'<'+tag+'>'+t+'</'+tag+'>';
 const mi=t=>m('mi',t), mn=t=>m('mn',String(t).replace(/^-/, '−')), mo=t=>m('mo',t), mt=t=>m('mtext',t.replace(/^ /,'&#160;').replace(/ $/,'&#160;'));
 const seq=(...x)=>m('mrow',x.join('')), frac=(a,b)=>m('mfrac',seq(a)+seq(b)), sup=(a,b)=>m('msup',seq(a)+seq(b)), sub=(a,b)=>m('msub',seq(a)+seq(b)), root=a=>m('msqrt',a), par=a=>mo('(')+a+mo(')');
 const fmt=n=>String(Number(n.toPrecision(6)));
 const num=n=>{const [a,b]=fmt(n).split('e');return b===undefined?mn(a):mn(a)+mo('×')+sup(mn(10),mn(Number(b)));};
 const block=(lines)=>{
  const anchor=lines.length>1?lines[0]:'';
  return (anchor?lines.slice(1):lines).map((t,i)=>{
   const left=anchor?(i?m('mphantom',seq(anchor)):anchor):'';
   const symbol=anchor?mo(t.startsWith('~')?'≈':'='):'';
   return '<div class="chem-equation-line"><math displaystyle="true">'+seq(left+symbol+t.replace(/^~/,''))+'</math></div>';
  }).join('');
 };
 const wrap=(html,cls)=>{const n=el('div');if(cls)n.className=cls;n.innerHTML=html;return n;};
 const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const pick=a=>a[rnd(0,a.length-1)];
 const colour=['#8be9cf','#ffd484','#a6c9ff','#edadd9'];
 const dash=['','9 5','3 5','12 5 2 5'];
 function svgKit(svg){
  svg.replaceChildren(); const add=(tag,attrs,t)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(t!=null)n.textContent=t;svg.append(n);return n;};
  const line=(x1,y1,x2,y2,s='#a9c3df',w=1.5,d='')=>add('line',{x1,y1,x2,y2,stroke:s,'stroke-width':w,'stroke-dasharray':d});
  const label=(x,y,t,a='start',extra={})=>add('text',{x,y,fill:'#eaf5ff','font-family':'system-ui','font-size':17,'text-anchor':a,...extra},t);
  const path=(d,s,w=3,ds='')=>add('path',{d,fill:'none',stroke:s,'stroke-width':w,'stroke-dasharray':ds,'stroke-linejoin':'round'});
  return {add,line,label,path};
 }
 function renderWork(container,q){container.replaceChildren(...q.work.map(step=>{const li=el('li');li.append(el('p',step.text));if(step.lines)li.append(wrap(block(step.lines),'chem-math'));if(step.table)li.append(step.table());return li;}));}
 function mount({types,draw,reference,mixedPick,places,exactAnswers}){
  for(const r of reference){const card=el('section');card.append(el('h3',r.title),wrap(block(r.lines),'chem-math'));if(r.note)card.append(el('p',r.note));$('chem-reference').append(card);}
  const select=$('chem-example'),details=$('chem-example-details'),svg=$('chem-example-svg');
  if(types.some(t=>t.menu)){
   const labels=[...new Set(types.map(t=>t.menu||'Symbolic models'))];
   for(const label of labels){
    const group=document.createElement('optgroup');group.label=label;
    for(const t of types.filter(t=>(t.menu||'Symbolic models')===label))group.append(new Option(t.label,t.id));
    select.append(group);
   }
  }else types.forEach(t=>select.add(new Option(t.label,t.id)));
  let q;
  function generate(){const t=types.find(t=>t.id===select.value);q=(t.example||t.make)();$('chem-example-copy').replaceChildren(el('h3',q.prompt),...q.givens.map(g=>el('p',g)));if(q.practice)$('chem-example-copy').append(q.practice(()=>draw(svg,q,details.open)));details.open=false;renderWork($('chem-example-work'),q);draw(svg,q,false);}
  select.addEventListener('change',generate);$('chem-next').addEventListener('click',()=>{
   const selected=types.find(t=>t.id===select.value), examples=types.filter(t=>t.example);
   if(selected?.example&&examples.length>1)select.value=examples[(examples.indexOf(selected)+1)%examples.length].id;
   generate();
  });details.addEventListener('toggle',()=>draw(svg,q,details.open));
  function legend(target,labels,note){target.replaceChildren();const key=el('div');key.className='chem-legend';labels.forEach((l,i)=>{const n=el('span');n.className='chem-key';const sw=el('i');sw.style.color=colour[i];sw.ariaHidden='true';n.append(sw,el('span',l));key.append(n);});if(labels.length)target.append(key);target.append(el('p',note));}
  const plot=draw;
  draw=(fig,q,reveal)=>{const {labels,note}=plot(fig,q,reveal);legend($(fig===svg?'chem-example-caption':'chem-quiz-caption'),labels,note);};
  globalThis.FPLabQuiz.mount({types,draw,renderWork,mixedPick,places,exactAnswers});
  $('chem-enlarge').addEventListener('click',()=>{
   const viewer=$('lab-viewer'),clone=svg.cloneNode(true);clone.removeAttribute('id');$('lab-viewer-stage').replaceChildren(clone);viewer.showModal();$('lab-viewer-close').focus();
   viewer.addEventListener('close',()=>$('chem-enlarge').focus(),{once:true});
  });
  generate();
 }
 globalThis.FPLChem={m,mi,mn,mo,mt,seq,frac,sup,sub,root,par,num,fmt,rnd,pick,colour,dash,svgKit,mount};
})();
