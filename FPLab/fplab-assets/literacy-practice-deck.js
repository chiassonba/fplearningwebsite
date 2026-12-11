(() => {
 'use strict';
 const memory=new Map(), namespace='fplab:literacy-deck:v1:';
 function shuffle(items){
  const deck=[...items];
  for(let i=deck.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return deck;
 }
 function read(id){
  try{
   const raw=localStorage.getItem(namespace+id);
   if(raw){
    const saved=JSON.parse(raw);
    if(Array.isArray(saved.remaining)&&typeof saved.last==='string')return saved;
   }
  }catch{}
  return memory.get(id)||{remaining:[],last:''};
 }
 function write(id,state){
  memory.set(id,state);
  try{localStorage.setItem(namespace+id,JSON.stringify(state));}catch{}
 }
 function available(state,pool){return [...new Set(state.remaining)].filter(word=>pool.includes(word));}
 function draw(id,values,group){
  const pool=[...new Set(values)];
  if(!pool.length)return;
  const state=read(id);
  let remaining=available(state,pool);
  if(!remaining.length)remaining=shuffle(pool);
  let index=group&&state.last?remaining.findIndex(word=>word!==state.last&&group(word)!==group(state.last)):-1;
  if(index<0)index=remaining.findIndex(word=>word!==state.last);
  if(index<0)index=0;
  const [last]=remaining.splice(index,1);
  write(id,{remaining,last});
  return last;
 }
 function note(id,values,word){
  if(!values.includes(word))return;
  const state=read(id);
  const remaining=available(state,values);
  write(id,{last:word,remaining:(remaining.length?remaining:shuffle(values)).filter(item=>item!==word)});
 }
 globalThis.FPLLiteracyDeck=Object.freeze({shuffle,draw,note});
})();
