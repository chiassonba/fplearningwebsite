/* Keep the native lab's default Explore mode and two-button controls. Never submits an answer. */
(() => {
 'use strict';
 const options=document.currentScript?.dataset;
 if(!options?.quizStart)return;
 function ready(){
  const quiz=document.getElementById(options.quizStart);
  if(!quiz||quiz.disabled)return;
  const stateAttr=quiz.hasAttribute('aria-expanded')?'aria-expanded':'aria-pressed';
  const inQuiz=()=>quiz.getAttribute(stateAttr)==='true';
  const alreadyTwo=options.exploreStart&&document.getElementById(options.exploreStart);
  let exploreButton=alreadyTwo;
  if(!alreadyTwo){
   const explore=document.createElement('button');
   explore.type='button';explore.className='fpl-native-quiz';
   explore.id='fpl-explore-start';explore.textContent='Explore';exploreButton=explore;
   let invokingToggle=false;
   const sync=()=>{
    const active=inQuiz();
    explore.setAttribute('aria-pressed',String(!active));
    if(quiz.textContent.trim()!=='Quiz mode')quiz.textContent='Quiz mode';
    if(quiz.getAttribute('aria-label')&&/exit|hide/i.test(quiz.getAttribute('aria-label')))quiz.setAttribute('aria-label','Quiz mode');
   };
   quiz.before(explore);
   quiz.addEventListener('click',event=>{
    if(!invokingToggle&&inQuiz()){event.preventDefault();event.stopImmediatePropagation();}
   },true);
   explore.addEventListener('click',()=>{
    if(!inQuiz())return;
    const close=options.quizClose&&document.getElementById(options.quizClose);
    invokingToggle=true;
    try{(close||quiz).click();}finally{invokingToggle=false;}
    explore.focus({preventScroll:true});sync();
   });
   new MutationObserver(sync).observe(quiz,{attributes:true,attributeFilter:[stateAttr],childList:true,characterData:true,subtree:true});
   sync();
  }
  if(inQuiz()&&exploreButton)exploreButton.click();
 }
 if(document.readyState==='complete')ready();
 else document.addEventListener('DOMContentLoaded',ready,{once:true});
})();
