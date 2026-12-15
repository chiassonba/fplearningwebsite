/* Shared quiz shell. Different labs supply only content, question generators and drawing. */
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const shuffle=values=>{const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const numeric=value=>{
  const s=value.trim().replace(/−/g,'-');
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s)?Number(s):NaN;
 };
 function mount({types,draw,renderWork,mixedPick,places,exactAnswers=false}) {
  const buttons={explore:$('lab-explore-mode'),quiz:$('lab-quiz-mode')};
  const focus=$('lab-focus'),given=$('lab-givens'),choices=$('lab-choices'),entry=$('lab-response'),status=$('lab-result');
  const panel=$('lab-quiz-panel'),explore=$('lab-explore-panel'),work=$('lab-solution');
  const seenWork=new WeakSet();
  let question=null, deck=[], typeDecks=new Map(), lastPrompt='';
  const precision=q=>q.choices?null:places?.(q)??null;
  const answerText=q=>precision(q)===null?String(q.answer):FPLAnswerRounding.format(q.answer,precision(q));
  const questionText=q=>{
   const p=precision(q);
   if(p===null)return q.prompt;
   return q.prompt+(p===0?' Round the final answer to the nearest whole number.':p===1?' Round the final answer to one decimal place.':' Round the final answer to '+p+' decimal places.');
  };
  const resultText=q=>answerText(q)+(q.unit?' '+q.unit:'');
  const workText=q=>precision(q)===null?q.solution:[...q.solution.filter(line=>!line.startsWith('Result:')),'Final rounded answer: '+resultText(q)];
  const groups=['application','algebra','theory'];
  if(!groups.every(g=>types.filter(t=>t.category===g).length>=2))throw Error('Provide at least two distinct types in each quiz category.');
  if(types.some(t=>t.menu)){
   const labels=[...new Set(types.map(t=>t.menu||'Symbolic models'))];
   for(const label of labels){
    const group=document.createElement('optgroup');group.label=label;
    for(const t of types.filter(t=>(t.menu||'Symbolic models')===label))group.append(new Option(t.label,t.id));
    focus.append(group);
   }
  }else for(const t of types)focus.add(new Option(t.label,t.id));
  function generator() {
   if(focus.value!=='mixed')return types.find(t=>t.id===focus.value);
   if(mixedPick)return mixedPick();
   if(!deck.length)deck=shuffle([...Array(5).fill('application'),...Array(3).fill('algebra'),...Array(2).fill('theory')]);
   const cat=deck.pop();
   if(!typeDecks.get(cat)?.length)typeDecks.set(cat,shuffle(types.filter(t=>t.category===cat)));
   return typeDecks.get(cat).pop();
  }
  function generate() {
   const selected=generator();
   for(let i=0;i<30;i++){
    question={...selected.make(),type:selected.id,category:selected.category};
    if(question.prompt+' '+question.givens?.join(' ')!==lastPrompt)break;
   }
   lastPrompt=question.prompt+' '+question.givens?.join(' ');
   panel.dataset.type=question.type;panel.dataset.category=question.category;
   given.replaceChildren(...(question.givens||[]).map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
   $('lab-question').textContent=questionText(question);
   choices.replaceChildren();
   if(question.choices){
    choices.add(new Option('Choose an answer',''));
    for(const option of shuffle(question.choices))choices.add(new Option(option,option));
   }
   choices.hidden=!question.choices;choices.disabled=!question.choices;
   entry.hidden=!!question.choices;entry.disabled=!!question.choices;entry.value='';
   $('lab-unit').textContent=question.unit||'';
   $('lab-answer-label').htmlFor=question.choices?'lab-choices':'lab-response';
   work.hidden=true;work.open=false;status.textContent='';delete status.dataset.result;
   if(renderWork)renderWork($('lab-work'),question);
   else $('lab-work').replaceChildren(...question.solution.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
   if(precision(question)!==null){
    const result=document.createElement('li');
    result.textContent='Final rounded answer: '+resultText(question);
    $('lab-work').append(result);
   }
   draw?.($('lab-figure'),question,false);
  }
  function activate(quiz) {
   buttons.quiz.setAttribute('aria-pressed',String(quiz));buttons.explore.setAttribute('aria-pressed',String(!quiz));
   panel.hidden=!quiz;explore.hidden=quiz;
   if(quiz&&!question)generate();
  }
  buttons.quiz.addEventListener('click',()=>activate(true));
  buttons.explore.addEventListener('click',()=>activate(false));
  focus.addEventListener('change',()=>{deck=[];typeDecks.clear();generate();});
  $('lab-next').addEventListener('click',generate);
  $('lab-form').addEventListener('submit',e=>{
   e.preventDefault();if(panel.hidden||!question)return;
   const response=question.choices?choices.value:entry.value.trim();
   const value=question.choices?response:numeric(response);
   if(question.choices?!question.choices.includes(value):!Number.isFinite(value)){status.textContent=question.choices?'Choose an answer first.':'Enter a finite number without units.';return;}
   const correct=question.choices?value===question.answer:precision(question)!==null?FPLAnswerRounding.matches(value,question.answer,precision(question)):(exactAnswers||places)?value===question.answer:Math.abs(value-question.answer)<=(question.tolerance??Math.max(1e-7,Math.abs(question.answer)*.005));
   status.dataset.result=correct?'correct':'incorrect';
   status.textContent=correct?'Correct.':'Not quite. Check the worked solution or try again.';
   if(question.figure&&draw)draw($('lab-figure'),question,true);
   globalThis.FPLTrackCheck?.('quiz',question,correct,{
    prompt:[...(question.givens||[]),questionText(question)].join('\n'),
    formula:question.formula,answer:response,correctAnswer:resultText(question),
    solution:workText(question),solutionRevealed:seenWork.has(question)||(!work.hidden&&work.open),figure:question.figure?['lab-figure','figure',true]:undefined
   });
   if(question.figure&&draw)draw($('lab-figure'),question,false);
   work.hidden=false;work.open=correct&&!renderWork;
   if(correct&&!renderWork)draw?.($('lab-figure'),question,true);
  });
  work.addEventListener('toggle',()=>{if(question){if(work.open&&!work.hidden&&!panel.hidden)seenWork.add(question);draw?.($('lab-figure'),question,work.open);}});
  if(draw){
   const enlarge=$('lab-enlarge'),viewer=$('lab-viewer'),stage=$('lab-viewer-stage'),screen=$('lab-viewer-screen'),full=$('lab-fullscreen'),close=$('lab-viewer-close');
   enlarge.addEventListener('click',()=>{
    const figure=$('lab-figure').cloneNode(true);
    figure.removeAttribute('id');
    stage.replaceChildren(figure);
    viewer.showModal();
    close.focus();
   });
   full.hidden=typeof screen.requestFullscreen!=='function';
   full.addEventListener('click',async()=>{
    try{
     if(document.fullscreenElement===screen)await document.exitFullscreen();
     else await screen.requestFullscreen();
    }catch{full.textContent='Full screen unavailable';}
   });
   document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement===screen?'Exit full screen':'Full screen';});
   close.addEventListener('click',async()=>{
    if(document.fullscreenElement===screen)await document.exitFullscreen().catch(()=>{});
    viewer.close();
   });
   viewer.addEventListener('close',()=>{stage.replaceChildren();enlarge.focus();});
  }else $('lab-enlarge').hidden=true;
  activate(false);
 }
 globalThis.FPLabQuiz=Object.freeze({mount});
})();
