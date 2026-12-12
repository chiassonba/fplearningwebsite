(() => {
 'use strict';
 // This is a disclosure record, not a grading rule. Nothing here changes a quiz answer.
 const lab=location.pathname.split('/').at(-1).replace(/\.html$/,'');
 const native={
  'angle-properties':'#solution','atwood-machine-lab':'#force-solution','circuit-lab':'#dc-work',
  'coordinate-geometry':'#cg-worked','cosine-law':'#solution','data-management':'#dm-quiz-work',
  'distance-time-lab':'#mt-worked','free-body-diagrams':'#solution','friction-lab':'#force-solution',
  'geometry-composite-area':'#area-solution','geometry-composite-volume':'#volume-solution',
  'geometry-nets':'#net-quiz-work','kinematics-lab':'#solution','linear-relations':'#solution',
  'net-force-lab':'#nf-worked','pythagorean-theorem':'#worked','seasonal-sunlight':'#ssq-solution',
  'similar-triangles':'#worked','simple-harmonic-oscillator':'#sh-solution','sine-law':'#worked',
  'slope-lab':'#sl-worked','sohcahtoa':'#work','solid-measurement':'#worked',
  'stoichiometry-lab':'#quiz-work','trophic-pyramids':'#trophic-solution','vector-cosine-law':'#worked',
  'vector-products':'#worked','power-words':'#choice-work'
 };
 const panelSelector=native[lab];
 const newLabel=/^(?:(?:new|next|another|generate|try another|start another) (?:problem|example|question|journey|reaction|round|sentence)|next setup)$/i;
 const prefix='[Worked solution revealed before submission] ';
 let bodyKey='',seen=false,capture=null,captureTimer=0,refreshTimer=0;
 function panel(){return panelSelector?document.querySelector(panelSelector):null;}
 function displayed(p){
  if(!p||!p.open||p.closest('[hidden],[inert],[aria-hidden="true"]')||!p.getClientRects().length)return false;
  return getComputedStyle(p).visibility==='visible';
 }
 function key(p){
  return p?[...p.children].filter(el=>el.tagName!=='SUMMARY').map(el=>el.textContent).join(' ').trim().replace(/\s+/g,' '):'';
 }
 function sample(){
  const p=panel(),k=key(p);
  if(k&&k!==bodyKey){bodyKey=k;seen=false;}
  if(k&&displayed(p))seen=true;
  return seen;
 }
 function schedule(){
  clearTimeout(refreshTimer);
  refreshTimer=setTimeout(sample,0);
 }
 function reset(){seen=false;bodyKey='';capture=null;schedule();}
 function startEvent(e){
  if(!panelSelector)return;
  const button=e.target instanceof Element?e.target.closest('button,[role=button]'):null;
  if(button&&e.type==='click'&&(newLabel.test(button.textContent.trim())||button.hasAttribute('data-fpl-new-problem'))){reset();return;}
  const previous=capture;capture={before:sample(),event:e};
  clearTimeout(captureTimer);captureTimer=setTimeout(()=>{capture=null;schedule();},0);
  // Enter on a submit button can cause both click and submit. Keep the earlier state.
  if(e.type==='submit'&&previous?.event.type==='click'&&previous.event.target instanceof Element&&previous.event.target.closest('form')===e.target)capture.before=previous.before;
 }
 if(panelSelector){
  for(const event of ['click','submit','change'])document.addEventListener(event,startEvent,true);
  document.addEventListener('toggle',e=>{if(e.target===panel())sample();},true);
  const observer=new MutationObserver(changes=>{
   const p=panel();if(!p)return;
   if(changes.some(({target})=>p.contains(target)||(target instanceof Element&&target.contains(p))))schedule();
  });
  observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','hidden','aria-hidden','class','style'],childList:true,characterData:true});
  sample();
 }
 function context(details){
  if(typeof details?.solutionRevealed==='boolean')return details.solutionRevealed;
  if(!panelSelector)return false;
  return capture?capture.before:sample();
 }
 globalThis.FPLSolutionHistory=Object.freeze({
  reset,
  forReport(details,answer){
   const revealed=context(details);
   // Current Render stores answer strings verbatim but discards unknown keys.
   // Preserve the flag on each attempt even on that compatible receiver.
   return {solution_revealed:revealed,answer:revealed?prefix+answer.slice(0,780-prefix.length):answer};
  }
 });
})();
