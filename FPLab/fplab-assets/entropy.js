(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const modules=['heat','mix','reaction'];
  for(const name of modules)$('tab-'+name).addEventListener('click',()=>{
    for(const current of modules){
      $('tab-'+current).setAttribute('aria-pressed',String(current===name));
      $(current).hidden=current!==name;
    }
  });

  const signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n).toFixed(2);
  const units=n=>signed(n)+' J/K';
  const mn=x=>'<mn>'+x+'</mn>', mo=x=>'<mo>'+x+'</mo>', mt=x=>'<mtext>'+x+'</mtext>';
  const state=x=>'<msub><mi>ΔS</mi>'+mt(x)+'</msub>';
  const frac=(a,b)=>'<mfrac><mrow>'+a+'</mrow><mrow>'+b+'</mrow></mfrac>';
  const line=(label,work)=>'<math displaystyle="true" aria-label="'+label+'"><mrow>'+work+'</mrow></math>';
  const fractionLine=(label,n,t,result)=>line(label+' entropy change',state(label)+mo('=')+
    frac(mn(n)+mt(' J'),mn(t)+mt(' K'))+mo('≈')+mn(signed(result))+mt(' J/K'));
  const totalLine=(a,b,total)=>line('Total entropy change',state('total')+mo('≈')+
    mn(signed(a))+mo('+')+mo('(')+mn(signed(b))+mo(')')+mo('≈')+mn(signed(total))+mt(' J/K'));
  let forward=true;
  function heatRun(animate=false){
    const h=+$('hot').value,c=+$('cold').value,q=+$('heat-q').value;
    $('hot-out').value=h+' K';$('cold-out').value=c+' K';$('heat-q-out').value=q+' J';
    $('hot-visual').textContent=h+' K';$('cold-visual').textContent=c+' K';
    $('heat-symbol').textContent=forward?'→':'←';
    $('heat-label').textContent=q+' J '+(forward?'to the right':'to the left');
    $('heat-forward').setAttribute('aria-pressed',String(forward));
    $('heat-reverse').setAttribute('aria-pressed',String(!forward));
    const dHot=(forward?-q:q)/h,dCold=(forward?q:-q)/c;
    $('warm-ds').textContent=units(dHot);$('cool-ds').textContent=units(dCold);$('heat-total').textContent=units(dHot+dCold);
    $('heat-verdict').textContent=forward?'Positive total: this direction is spontaneous.':'Negative total: this direction cannot happen on its own in this isolated pair.';
    $('heat-math').innerHTML=fractionLine('warm',(forward?'−':'+')+q,h,dHot)+
      fractionLine('cool',(forward?'+':'−')+q,c,dCold)+totalLine(dHot,dCold,dHot+dCold);
    if(animate){
      const arrow=$('heat-arrow');arrow.dataset.motion='no';
      requestAnimationFrame(()=>requestAnimationFrame(()=>arrow.dataset.motion='yes'));
    }
  }
  for(const id of ['hot','cold','heat-q'])$(id).addEventListener('input',()=>heatRun());
  $('heat-forward').addEventListener('click',()=>{forward=true;heatRun(true);});
  $('heat-reverse').addEventListener('click',()=>{forward=false;heatRun(true);});

  const particles=['A₁','A₂','A₃','B₁','B₂','B₃'];
  const initialBits=56; // Last three particles begin on the right.
  const arrangements=2**particles.length;
  const isRight=(state,i)=>Boolean(state&(1<<i));
  const countRight=state=>particles.filter((_,i)=>isRight(state,i)).length;
  const balanced=Array.from({length:arrangements},(_,state)=>state).filter(state=>countRight(state)===3).length;
  for(const [kind,n] of [['start',1],['balanced',balanced]]){
    $('mix-'+kind+'-count').textContent=n+' / '+arrangements;
    $('mix-'+kind+'-progress').max=arrangements;
    $('mix-'+kind+'-progress').value=n;
  }
  let dividerOpen=false,mixState=initialBits;
  function mixRun(){
    const left=$('mix-left'),right=$('mix-right');
    left.dataset.open=right.dataset.open=String(dividerOpen);
    left.querySelectorAll('.particle').forEach(n=>n.remove());right.querySelectorAll('.particle').forEach(n=>n.remove());
    let leftA=0,leftB=0;
    particles.forEach((name,i)=>{
      const badge=document.createElement('span'),onRight=isRight(mixState,i);
      badge.className='particle kind-'+name[0].toLowerCase();badge.textContent=name;
      (onRight?right:left).append(badge);
      if(!onRight)(i<3?leftA++:leftB++);
    });
    $('mix-open').disabled=dividerOpen;$('mix-sample').disabled=!dividerOpen;
    $('mix-readout').textContent=dividerOpen?
      'Left: '+leftA+' A, '+leftB+' B. Right: '+(3-leftA)+' A, '+(3-leftB)+' B.'+(mixState===initialBits?' The starting split reappeared by chance.':''):
      'Divider closed. All A on the left; all B on the right.';
  }
  function sample(){mixState=Math.floor(Math.random()*arrangements);mixRun();}
  $('mix-open').addEventListener('click',()=>{dividerOpen=true;sample();});
  $('mix-sample').addEventListener('click',sample);
  $('mix-reset').addEventListener('click',()=>{dividerOpen=false;mixState=initialBits;mixRun();$('mix-open').focus();});

  function reactionRun(){
    const t=+$('reaction-t').value,surr=57200/t,total=-176+surr;
    $('t-out').value=t+' K';
    $('react-ds-surr').textContent=units(surr);$('react-ds-total').textContent=units(total);
    $('react-verdict').textContent=Math.abs(total)<.005?'Near zero: the rounded standard-state model is at the crossover.':total>0?
      'Positive total: the forward reaction is favoured under standard-state conditions.':
      'Negative total for the forward direction: the reverse is favoured under standard-state conditions.';
    $('reaction-math').innerHTML=fractionLine('surroundings','57,200',t,surr)+totalLine(-176,surr,total);
  }
  $('reaction-t').addEventListener('input',reactionRun);
  $('react-cool').addEventListener('click',()=>{$('reaction-t').value=298;reactionRun();});
  $('react-warm').addEventListener('click',()=>{$('reaction-t').value=380;reactionRun();});

  for(const form of document.querySelectorAll('.entropy-check')){
    const feedback=form.querySelector('.feedback');
    form.addEventListener('change',()=>{feedback.textContent='';delete feedback.dataset.result;});
    form.addEventListener('submit',e=>{
      e.preventDefault();
      const selected=form.querySelector('input:checked');
      if(!selected){feedback.textContent='Choose an answer first.';delete feedback.dataset.result;return;}
      const correct=selected.value===form.dataset.correct;
      feedback.dataset.result=correct?'correct':'incorrect';
      feedback.textContent=(correct?'Correct. ':'Not quite. ')+form.dataset.explain;
    });
  }
  heatRun();mixRun();reactionRun();
})();
