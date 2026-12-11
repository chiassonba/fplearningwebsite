(() => {
 'use strict';
 const get=id=>document.getElementById(id);
 const section=get('abc-games'), open=get('abc-games-open'), practice=get('abc-letter-practice');
 if(!section||!open||!practice)return;
 const voice=globalThis.FPLLiteracyVoice;
 const count=5, positions=['Beginning','Middle','End'], spotCues=['begin','middle','end'];
 const groups={f:['fan','fish','fox','fork','foot','flower','frog'],p:['pan','panda','pizza','pig','pear','pen','penguin'],n:['nest','nose','noodles','net','nail','notebook']};
 // These are transparent CVC spellings, with one printed letter for each sound.
 const cvc=['map','mat','mop','nap','fan','fin','pan','pen','pin','tap','top','pot','sun','sad','sit','tip','pig','pet','net'].filter(word=>voice?.has(word));
 const pairs=[['fan','pan'],['pan','fan'],['map','mat'],['map','nap'],['nap','map'],['mop','map'],['top','tap'],['fin','pin'],['pin','fin'],['net','pet'],['pen','pan'],['pen','pet'],['pot','pop'],['map','tap'],['hip','sip'],['hot','pot'],['mad','mat']].filter(pair=>pair.every(word=>voice?.has(word)));
 const variants=new Set(['fox','fan','fish','panda','pan','pizza','nest','nose','noodles']);
 const kinds=[
  {id:'find',icon:'🔎',title:'Find the sound',hint:'Beginning, middle, or end?'},
  {id:'match',icon:'🖼️',title:'Match the picture',hint:'Which picture starts with that sound?'},
  {id:'change',icon:'🔄',title:'Change a letter',hint:'Turn one word into another.'}
 ];
 // Keep the two listening games in source; they need a trustworthy isolated sound.
 const playable=kinds.filter(({id})=>id==='change'||voice?.isolatedSounds);
 const menuTitle=playable.length>1?'Five-word games':'Five-word game';
 if(playable.length>1){
  open.textContent='▶ '+menuTitle;
  get('abc-games-caption').textContent='Three ways to play';
 }
 const shuffle=items=>{
  const copy=[...items];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
 };
 const sound=letter=>'ph-'+letter;
 const artwork=word=>variants.has(word)?'<span class="abc-new-art abc-new-art--'+word+'" aria-hidden="true"></span>':
  globalThis.FPLLiteracyArt?.svg(word,{decorative:true})||'<span class="abc-fallback">'+word+'</span>';
 const titleCase=word=>word[0].toUpperCase()+word.slice(1);
 const recent={};
 let game,deck=[],step=0,solved=false,session=0;
 const current=()=>deck[step];
 const rate=()=>Number(get('abc-game-speed').value);
 const byId=id=>section.querySelector('#'+id);
 const msg=message=>{byId('abc-game-feedback').textContent=message;};
 async function say(cues){
  if(!voice?.available)return;
  const ticket=session;
  try{await voice.playGame(cues,rate());}
  catch{if(ticket===session&&!section.hidden)byId('abc-game-audio-status').textContent='Sound didn’t play. Tap Listen to try again.';}
 }
 function makeDeck(id){
  let pool=id==='find'?cvc:id==='change'?pairs:Object.values(groups).flat();
  const wordOf=item=>id==='change'?item[1]:item;
  const other=pool.filter(item=>!recent[id]?.includes(wordOf(item)));
  if(other.length>=count)pool=other;
  let picked=[];
  if(id==='match'){
   picked=shuffle(Object.keys(groups)).map(letter=>shuffle(pool.filter(word=>word[0]===letter))[0]).filter(Boolean);
  }
  for(const entry of shuffle(pool)){
   if(picked.length===count)break;
   if(!picked.some(other=>wordOf(other)===wordOf(entry)))picked.push(entry);
  }
  picked=shuffle(picked);
  recent[id]=picked.map(wordOf);
  if(id==='find'){
   const locations=shuffle([0,1,2,Math.floor(Math.random()*3),Math.floor(Math.random()*3)]);
   return picked.map((word,i)=>({word,correct:locations[i],letter:word[locations[i]]}));
  }
  if(id==='change')return picked.map(([before,word])=>({before,word,correct:[...word].findIndex((letter,i)=>before[i]!==letter)}));
  return picked.map(word=>{
   const options=shuffle([word,...Object.entries(groups).filter(([letter])=>letter!==word[0]).map(([,list])=>shuffle(list)[0])]);
   return {word,letter:word[0],options,correct:options.indexOf(word)};
  });
 }
 section.innerHTML=`
  <div class="abc-games-bar"><button type="button" id="abc-game-back">← Letter practice</button><label>Voice speed <select id="abc-game-speed"><option value="1">Steady</option><option value=".86">Slow</option><option value=".72">Slower</option></select></label></div>
  <h2 id="abc-game-title" tabindex="-1">${menuTitle}</h2>
  <div id="abc-game-body"></div>
  <p id="abc-game-feedback" class="abc-feedback" role="status"></p>
  <p id="abc-game-audio-status" class="abc-audio-status" role="status"></p>`;
 const body=byId('abc-game-body'), heading=byId('abc-game-title');
 function cancel(){session++;voice?.stop();}
 function menu(){
  cancel();
  heading.textContent=menuTitle;
  body.innerHTML='<p>'+(playable.length>1?'Pick a game. ':'')+'Listen as many times as you like.</p><div class="abc-game-menu">'+playable.map(g=>'<button type="button" data-game="'+g.id+'"><span aria-hidden="true">'+g.icon+'</span><strong>'+g.title+'</strong><small>'+g.hint+'</small></button>').join('')+'</div>';
  msg('');byId('abc-game-audio-status').textContent='';
  for(const button of body.querySelectorAll('[data-game]'))button.onclick=()=>start(button.dataset.game);
  heading.focus();
 }
 function start(id){
  if(!playable.some(entry=>entry.id===id))return;
  game=id;deck=makeDeck(id);step=0;
  if(deck.length!==count){msg('This game is unavailable. Try another one.');return;}
  draw();
  listen();
 }
 function listen(){
  const item=current();
  byId('abc-game-audio-status').textContent=voice?.available?'':'Sound is unavailable. Ask a grown-up to read the cue.';
  if(game==='find')say(['find',item.word,sound(item.letter)]);
  if(game==='match')say(['match',sound(item.letter)]);
  if(game==='change')say(['change',item.word]);
 }
 const letters=(word,active=-1)=>[...word].map((l,i)=>'<span class="abc-letter'+(i===active?' abc-letter-highlight':'')+'">'+l.toUpperCase()+'</span>').join('');
 function draw(){
  cancel();solved=false;
  const item=current();
  heading.textContent=kinds.find(g=>g.id===game).title;
  let content='';
  if(game==='find'){
   content='<div class="abc-game-picture" role="img" aria-label="'+item.word+'">'+artwork(item.word)+'</div><p>Where do you hear the <strong>'+item.letter.toUpperCase()+'</strong> sound?</p><div class="abc-options abc-spots">'+positions.map((label,i)=>'<button type="button" data-choice="'+i+'"><span class="abc-position" aria-hidden="true">'+positions.map((_,j)=>'<i'+(i===j?' class="abc-dot-on"':'')+'></i>').join('')+'</span>'+label+'</button>').join('')+'</div>';
  }else if(game==='match'){
   content='<p>Find a picture that starts with the <strong>'+item.letter.toUpperCase()+'</strong> sound.</p><div class="abc-options abc-match">'+item.options.map((word,i)=>'<div><button class="abc-picture-choice" type="button" data-choice="'+i+'" aria-label="Choose '+word+'">'+artwork(word)+'</button><button type="button" data-hear="'+word+'" aria-label="Hear '+word+'">🔊 <span>Hear</span></button></div>').join('')+'</div>';
  }else{
   content='<p>Which letter changes? Listen for the new word.</p><div class="abc-options abc-swap">'+[...item.before].map((l,i)=>'<button type="button" data-choice="'+i+'" aria-label="Change '+l.toUpperCase()+', '+positions[i].toLowerCase()+'">'+l.toUpperCase()+'</button>').join('')+'</div>';
  }
  body.innerHTML='<div class="abc-game-counter" aria-label="Word '+(step+1)+' of '+count+'"><span aria-hidden="true">'+Array.from({length:count},(_,i)=>i<step?'★':i===step?'◉':'○').join(' ')+'</span> <strong>Word '+(step+1)+' of '+count+'</strong></div><button id="abc-game-listen" type="button">🔊 Listen</button>'+content+'<div id="abc-game-reveal" class="abc-reveal"></div><button id="abc-game-next" class="abc-next" type="button" hidden>'+(step===count-1?'Finish':'Next word →')+'</button>';
  msg('');byId('abc-game-audio-status').textContent='';
  byId('abc-game-listen').onclick=listen;
  byId('abc-game-next').onclick=()=>{
   if(!solved)return;
   if(step+1===count){complete();return;}
   step++;draw();listen();
  };
  for(const button of body.querySelectorAll('[data-choice]'))button.onclick=()=>choose(Number(button.dataset.choice),button);
  for(const button of body.querySelectorAll('[data-hear]'))button.onclick=()=>say([button.dataset.hear]);
  byId('abc-game-listen').focus();
 }
 function choose(i,button){
  if(solved)return;
  const item=current();
  if(i!==item.correct){
   msg('Take another listen and try again.');
   say(['retry']);
   return;
  }
  solved=true;
  for(const choice of body.querySelectorAll('[data-choice]'))choice.disabled=true;
  button.classList.add('abc-correct');
  const reveal=byId('abc-game-reveal');
  if(game==='find'){
   reveal.innerHTML='<div class="abc-reveal-letters" aria-label="'+item.word+'">'+letters(item.word,i)+'</div>';
   msg('Yes! '+item.letter.toUpperCase()+' is at the '+positions[i].toLowerCase()+' of '+item.word+'.');
   say(['correct',item.word,sound(item.letter),spotCues[i]]);
  }else if(game==='match'){
   reveal.innerHTML='<div class="abc-reveal-label abc-match-label">'+titleCase(item.word)+'</div>';
   msg(titleCase(item.word)+' starts with '+item.letter.toUpperCase()+'!');
   say(['correct',item.word,sound(item.letter)]);
  }else{
   reveal.innerHTML='<div class="abc-reveal-letters" aria-label="'+item.word+'">'+letters(item.word,i)+'</div><div class="abc-game-picture" role="img" aria-label="'+item.word+'">'+artwork(item.word)+'</div>';
   msg('You changed '+item.before.toUpperCase()+' to '+item.word.toUpperCase()+'!');
   say(['correct',item.word]);
  }
  const next=byId('abc-game-next');next.hidden=false;next.focus();
 }
 function complete(){
  cancel();
  heading.textContent='You finished all five words!';
  body.innerHTML='<div class="abc-stars" aria-hidden="true">★ ★ ★ ★ ★</div><div class="abc-game-finish"><button type="button" class="abc-next" id="abc-game-again">↻ Play again</button><button type="button" id="abc-game-menu">Pick a different game</button></div>';
  msg('');byId('abc-game-audio-status').textContent='';
  byId('abc-game-again').onclick=()=>start(game);
  byId('abc-game-menu').hidden=playable.length<2;
  byId('abc-game-menu').onclick=menu;
  byId('abc-game-again').focus();
  say(['complete']);
 }
 open.onclick=()=>{
  section.hidden=false;practice.hidden=true;get('abc-games-intro').hidden=true;
  byId('abc-game-speed').value=get('speed').value;menu();
 };
 byId('abc-game-back').onclick=()=>{
  cancel();section.hidden=true;practice.hidden=false;get('abc-games-intro').hidden=false;
  get('speed').value=byId('abc-game-speed').value;open.focus();
 };
 if(location.hash==='#five-word-games')open.click();
})();
