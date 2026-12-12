(() => {
 'use strict';
 // Reuse the page's generator. A New Problem button must never submit an answer.
 const lab=location.pathname.split('/').pop().replace(/\.html$/,'');
 const slots={
 "acid-base-titration": [
  [
   "#lab-next",
   "#lab-form button[type=submit]"
  ]
 ],
 "activation-energy": [
  [
   "#lab-next",
   "#lab-form button[type=submit]"
  ]
 ],
 "angle-properties": [
  [
   "#next",
   "#check button[type=submit]"
  ]
 ],
 "atwood-machine-lab": [
  [
   "#force-new",
   "#force-form button[type=submit]"
  ]
 ],
 "calorimetry": [
  [
   "#problem-new",
   "#problem-form button[type=submit]"
  ]
 ],
 "circuit-lab": [
  [
   "#dc-next",
   "#dc-answer button[type=submit]"
  ]
 ],
 "coordinate-geometry": [
  [
   "#cg-next",
   "#cg-form button[type=submit]"
  ]
 ],
 "cosine-law": [
  [
   "#new-problem",
   "#quiz button[type=submit]"
  ]
 ],
 "data-management": [
  [
   "#dm-quiz-new",
   "#dm-quiz-form button[type=submit]"
  ]
 ],
 "distance-time-lab": [
  [
   "#mt-new",
   "#mt-form button[type=submit]"
  ]
 ],
 "electrochemistry": [
  [
   "#lab-next",
   "#lab-form button[type=submit]"
  ]
 ],
 "fplab-template": [
  [
   "#lab-next",
   "#lab-form button[type=submit]"
  ]
 ],
 "free-body-diagrams": [
  [
   "#next",
   "#builder button[type=submit]"
  ]
 ],
 "friction-lab": [
  [
   "#force-new",
   "#force-form button[type=submit]"
  ]
 ],
 "geometry-composite-area": [
  [
   "#newProblem",
   "#check button:not([type]), #check button[type=submit]"
  ]
 ],
 "geometry-composite-volume": [
  [
   "#newProblem",
   "#check button:not([type]), #check button[type=submit]"
  ]
 ],
 "ideal-gas-law": [
  [
   "#problem-new",
   "#problem-form button[type=submit]"
  ]
 ],
 "kinematics-lab": [
  [
   "#fresh",
   "#answer button[type=submit]"
  ]
 ],
 "letter-blends": [
  [
   "#next",
   "#blend-quiz-choices"
  ]
 ],
 "letter-sounds": [
  [
   "#next",
   "#choices"
  ]
 ],
 "linear-relations": [
  [
   "#new",
   "#answers button[type=submit]"
  ]
 ],
 "net-force-lab": [
  [
   "#nf-next",
   "#nf-form button[type=submit]"
  ]
 ],
 "perfect-cuboid": [
  [
   "#new-example",
   "#edge-form button[type=submit]"
  ]
 ],
 "power-words": [
  [
   "#next",
   "#submit"
  ]
 ],
 "pythagorean-theorem": [
  [
   "#next",
   "#answer-form button[type=submit]"
  ]
 ],
 "seasonal-sunlight": [
  [
   "#ssq-new",
   "#ssq-form button[type=submit]"
  ]
 ],
 "similar-triangles": [
  [
   "#next",
   "#submit button[type=submit]"
  ]
 ],
 "simple-harmonic-oscillator": [
  [
   "#sh-next",
   "#sh-form button[type=submit]"
  ]
 ],
 "sine-law": [
  [
   "#generate",
   "#answer-form button[type=submit]"
  ]
 ],
 "slope-lab": [
  [
   "#sl-next",
   "#sl-form button[type=submit]"
  ]
 ],
 "sohcahtoa": [
  [
   "#next",
   "#entry button[type=submit]"
  ]
 ],
 "solid-measurement": [
  [
   "#next",
   "#response button[type=submit]"
  ]
 ],
 "solution-equilibrium": [
  [
   "#lab-next",
   "#lab-form button[type=submit]"
  ],
  [
   "#lab-next",
   "form.chem-ice-practice button[type=submit]"
  ]
 ],
 "stoichiometry-lab": [
  [
   "#new-problem",
   "#quiz-check button[type=submit]"
  ]
 ],
 "vector-cosine-law": [
  [
   "#new-problem",
   "#practice button[type=submit]"
  ]
 ],
 "vector-products": [
  [
   "#newProblem",
   "#practice button[type=submit]"
  ]
 ],
 "voltaic-pile": [
  [
   "#lab-next",
   "#lab-form button[type=submit]"
  ]
 ],
 "word-builder": [
  [
   "#next",
   "#check-word"
  ]
 ]
}[lab];
 if(!slots)return;
 const nodeTag='data-fpl-next-by-answer';
 function render(){
  for(const [index,[source,targets]] of slots.entries()){
   const original=document.querySelector(source);if(!original)continue;
   original.setAttribute('data-fpl-original-new','');
   for(const target of document.querySelectorAll(targets)){
    if(target===original||original===target.nextElementSibling||original===target.previousElementSibling)continue;
    let twin=target.nextElementSibling;
    if(!twin?.hasAttribute(nodeTag)){
     twin=document.createElement('button');twin.type='button';twin.textContent='New problem';
     twin.className='fpl-next-by-answer';twin.setAttribute(nodeTag,String(index));twin.dataset.generator=source;
     twin.addEventListener('click',()=>{const trigger=document.querySelector(source);if(trigger&&!trigger.disabled&&!trigger.closest('[hidden]'))trigger.click();});
     if(target.matches('button,input[type=submit]')){
      const actions=document.createElement('span');actions.className='fpl-native-answer-actions';
      target.before(actions);actions.append(target,twin);
     }else target.after(twin);
    }
    const hide=!!target.closest('[hidden]')||!!original.closest('[hidden]');
    if(twin.hidden!==hide)twin.hidden=hide;
    if(twin.disabled!==original.disabled)twin.disabled=original.disabled;
   }
  }
 }
 const style=document.createElement('style');
 style.textContent='.fpl-native-answer-actions{display:inline-flex;gap:.42rem;flex-wrap:wrap;align-items:center;max-width:100%;vertical-align:middle}.fpl-native-answer-actions>.fpl-next-by-answer{margin-inline-start:0}.fpl-next-by-answer{margin-inline-start:.35rem;white-space:normal;max-width:100%}.fpl-next-by-answer[hidden]{display:none!important}#choices+.fpl-next-by-answer,#blend-quiz-choices+.fpl-next-by-answer{margin:.45rem 0}';
 document.head.append(style);render();
 // A few labs rebuild their answer forms when the student changes problem type.
 let queued=false;
 new MutationObserver(()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;render()});}}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','disabled']});
})();
