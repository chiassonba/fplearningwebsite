/* Open a native lab's existing quiz. Never submits an answer. */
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
  if(!alreadyTwo){
   const explore=document.createElement('button');
   explore.type='button';explore.className='fpl-native-quiz';
   explore.id='fpl-explore-start';explore.textContent='Explore';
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
  if(inQuiz())return;
  const active=document.activeElement, x=window.scrollX,y=window.scrollY;
  quiz.click();
  // Native buttons may focus a question when clicked by hand. Don't jump on load.
  if(document.activeElement!==active){
   if(active instanceof HTMLElement&&active!==document.body)active.focus({preventScroll:true});
   else if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  if(!location.hash&&(window.scrollX!==x||window.scrollY!==y))window.scrollTo({left:x,top:y,behavior:'instant'});
 }
 if(document.readyState==='complete')ready();
 else document.addEventListener('DOMContentLoaded',ready,{once:true});
})();
