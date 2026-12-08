
'use strict';
(()=>{
  const root=document.getElementById('root');
  const markup=document.getElementById('iroc-rational-markup');
  if(!root||!markup)return;
  const local=window.location.protocol==='file:';
  const origin=local?'null':window.location.origin;
  const frameName=local&&!/\/iroc-first-principles\.html$/i.test(location.pathname)
    ? 'FPLaboratory - Rational Function Explorer.html' : 'rational-functions.html';
  const frameUrl=new URL('./'+frameName+'?embed=iroc',window.location.href).href;
  const resolve=(selector,container=document)=>container.querySelector(selector);
  let pane, shortcut, frame, note, sendButton, ready=false;
  let active=null,lastKey='',lastSent='',pending=false,fromWorkbench=false;
  let mounted=false;
  const signature=pair=>pair?JSON.stringify(pair):'';
  const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
  const report=(message,ok=true)=>{
    if(!note)return;
    if(note.textContent!==message)note.textContent=message;
    note.dataset.kind=ok?'normal':'error';
  };
  const statusToChild=(ok,message)=>{
    frame?.contentWindow?.postMessage({type:'fpl-rational-status',ok,message},local?'*':origin);
  };
  function positiveDecimal(value){
    const str=String(value);
    if(!/e/i.test(str))return str;
    const [decimal,exp]=str.toLowerCase().split('e');
    const digits=decimal.replace('.','');
    const point=(decimal.includes('.')?decimal.indexOf('.'):decimal.length)+Number(exp);
    if(point<=0)return '0.'+'0'.repeat(-point)+digits;
    if(point>=digits.length)return digits+'0'.repeat(point-digits.length);
    return digits.slice(0,point)+'.'+digits.slice(point);
  }
  function polynomial(values){
    return values.map((value,power)=>({value,power})).reverse()
      .filter(({value})=>value!==0)
      .map(({value,power})=>(value<0?'-':'+')+
        (power&&Math.abs(value)===1?'':positiveDecimal(Math.abs(value)))+
        (power?power===1?'x':'x^'+power:''))
      .join('').replace(/^\+/,'')||'0';
  }
  function bare(text){
    text=text.trim();
    if(text[0]!=='('||text.at(-1)!==')')return text;
    let depth=0;
    for(let i=0;i<text.length-1;i++){
      if(text[i]==='(')depth++;
      else if(text[i]===')')depth--;
      if(!depth)return text;
    }
    return text.slice(1,-1);
  }
  function splitTopQuotient(value){
    let depth=0,at=-1;
    value=value.trim().replace(/^(?:f\(x\)|y)\s*=\s*/i,'');
    for(let i=0;i<value.length;i++){
      const c=value[i];
      if(c==='(')depth++;
      else if(c===')')depth--;
      else if(c==='/'&&!depth){if(at!==-1)return null;at=i;}
    }
    return at>0&&!depth?{numerator:bare(value.slice(0,at)),denominator:bare(value.slice(at+1))}:null;
  }
  function expandExponentText(expr){
    return expr.replace(/\d+(?:\.\d*)?e[+-]?\d+/gi,match=>{
      const n=Number(match);return Number.isFinite(n)?positiveDecimal(n):match;
    });
  }
  function trimPair(pair){
    if(!pair)return null;
    const numerator=expandExponentText(pair.numerator),denominator=expandExponentText(pair.denominator);
    if(!numerator||!denominator||numerator.length>150||denominator.length>150)return null;
    return {numerator,denominator};
  }
  function readCurrent(mode,field){
    if(mode==='rationalQuotient')return trimPair(splitTopQuotient(field.value));
    if(!['reciprocal','reciprocalSquared','rationalHole'].includes(mode))return null;
    const area=resolve('#function-explorer .lab-controls');
    const controls=area?[...area.querySelectorAll('input[type="number"]')].slice(0,4):[];
    if(controls.length!==4||controls.some(e=>e.getAttribute('aria-invalid')==='true'))return null;
    const [a,k,h,b]=controls.map(e=>e.valueAsNumber);
    if(![a,k,h,b].every(Number.isFinite)||!k)return null;
    const c=-k*h;
    let numerator,denominator;
    if(mode==='reciprocal'){
      denominator=[c,k];numerator=[a+b*c,b*k];
    }else if(mode==='reciprocalSquared'){
      denominator=[c*c,2*c*k,k*k];numerator=[a+b*denominator[0],b*denominator[1],b*denominator[2]];
    }else{
      denominator=[c-1,k];numerator=[a*(c*c-1)+b*(c-1),2*a*c*k+b*k,a*k*k];
    }
    return trimPair({numerator:polynomial(numerator),denominator:polynomial(denominator)});
  }
  function capture(force=false){
    const field=resolve('#function-line'),mode=resolve('#function-explorer .lab-controls select')?.value;
    const equation=resolve('#function-explorer [data-testid="equation"] .katex-mathml annotation')?.textContent;
    if(!field||!mode||!equation)return;
    const key=mode+'\n'+equation;
    if(key===lastKey&&!force)return;
    if(field.getAttribute('aria-invalid')==='true')return;
    lastKey=key;
    active=readCurrent(mode,field);
    if(sendButton)sendButton.disabled=!active;
    if(fromWorkbench)return;
    if(pane?.open){if(active)sendCurrent();else report('The IROC graph is not showing a compatible rational function. You can still explore a rational function below.');}
  }
  function queueCapture(){
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{pending=false;capture();}));
  }
  function sendCurrent(force=false){
    if(!ready||!active)return;
    const sig=signature(active);
    if(!force&&sig===lastSent)return;
    lastSent=sig;
    frame.contentWindow.postMessage({type:'fpl-rational-load',...active},local?'*':origin);
  }
  function openFrame(){
    if(!frame.getAttribute('src')){
      report('Loading the Rational Workbench…');
      frame.src=frameUrl;
    }else if(ready&&active)sendCurrent();
  }
  function applyInIroc(pair){
    const numerator=pair.numerator,denominator=pair.denominator;
    if(typeof numerator!=='string'||typeof denominator!=='string'||
      !numerator.trim()||!denominator.trim()||numerator.length>150||denominator.length>150)return;
    const field=resolve('#function-line');
    if(!field||field.disabled||fromWorkbench){
      const msg='Return to live exploration in IROC before sending a function from the Workbench.';
      report(msg,false);statusToChild(false,msg);return;
    }
    fromWorkbench=true;
    const clean=s=>s.trim().replace(/[\[\{]/g,'(').replace(/[\]\}]/g,')');
    const f='('+clean(numerator)+')/('+clean(denominator)+')';
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,f);
    field.dispatchEvent(new Event('input',{bubbles:true}));
    requestAnimationFrame(()=>{
      const form=field.closest('form');
      if(form)form.requestSubmit();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        capture(true);
        const error=resolve('#function-input-error')?.textContent?.trim()||'';
        if(error){
          const msg=error;
          report(msg,false);statusToChild(false,msg);
        }else{
          lastSent=signature(active);
          const msg=active?'The IROC graph and secant / tangent now use the Workbench function.':'The Workbench function is now an equivalent polynomial in the IROC graph.';
          report(msg);statusToChild(true,msg);
        }
        fromWorkbench=false;
      }));
    });
  }
  window.addEventListener('message',event=>{
    if(!frame||event.source!==frame.contentWindow||event.origin!==origin||
      !event.data||typeof event.data!=='object')return;
    const data=event.data;
    if(data.type==='fpl-rational-ready'){
      ready=true;lastSent='';
      if(active)sendCurrent();
      else report('Try a rational function here, then send it to the IROC graph.');
    }else if(data.type==='fpl-rational-resize'&&typeof data.height==='number'&&Number.isFinite(data.height)&&data.height>0&&data.height<15000){
      frame.style.height=clamp(Math.ceil(data.height),500,6000)+'px';
    }else if(data.type==='fpl-rational-send'){
      applyInIroc(data);
    }else if(data.type==='fpl-rational-status'&&typeof data.ok==='boolean'&&typeof data.message==='string'){
      report(data.ok?'The Workbench now shows the rational function from IROC.':data.message.slice(0,230),data.ok);
    }
  });
  function mount(){
    if(mounted)return;
    const layout=resolve('#function-explorer .lab-layout');
    const entry=resolve('#function-line')?.closest('form');
    if(!layout||!entry)return;
    mounted=true;
    const body=markup.content.cloneNode(true);
    pane=resolve('#iroc-rational-workbench',body);
    shortcut=resolve('#iroc-rational-open',body);
    frame=resolve('iframe',pane);
    note=resolve('#iroc-rational-status',pane);
    sendButton=resolve('#iroc-rational-sync',pane);
    entry.after(shortcut);
    layout.after(pane);
    pane.addEventListener('toggle',()=>{if(pane.open)openFrame()});
    shortcut.addEventListener('click',()=>{
      pane.open=true;
      const summary=resolve('summary',pane);summary?.focus({preventScroll:true});
      pane.scrollIntoView({behavior:'instant',block:'start'});
    });
    sendButton.addEventListener('click',()=>{if(active){openFrame();sendCurrent(true);}});
    root.addEventListener('submit',event=>{
      if(event.target.contains(resolve('#function-line')))queueCapture();
    },true);
    capture();
  }
  new MutationObserver(changes=>{
    mount();
    if(!pane||changes.some(change=>!pane.contains(change.target)))queueCapture();
  }).observe(root,{childList:true,subtree:true,characterData:true});
  mount();
})();
