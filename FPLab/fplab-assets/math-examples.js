(() => {
 'use strict';
 const prefix='fpl-math-examples-v1:';
 const memory=new Map();
 const encode=value=>JSON.stringify(value);
 function load(scope){
  if(memory.has(scope))return memory.get(scope);
  let result=[];
  try{const saved=JSON.parse(localStorage.getItem(prefix+scope));if(Array.isArray(saved))result=saved.filter(key=>typeof key==='string').slice(-24);}catch{}
  memory.set(scope,result);return result;
 }
 function remember(scope,value){
  const key=encode(value),list=load(scope).filter(item=>item!==key).concat(key).slice(-24);
  memory.set(scope,list);
  try{localStorage.setItem(prefix+scope,JSON.stringify(list));}catch{}
  return value;
 }
 const int=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
 function next(scope,make,current){
  const recent=load(scope), exclude=encode(current);
  let fallback;
  for(let attempt=0;attempt<100;attempt++){
   const value=make();if(value===undefined)continue;
   const key=encode(value);if(key===exclude)continue;
   if(!recent.includes(key))return remember(scope,value);
   if(fallback===undefined||recent.indexOf(key)<recent.indexOf(encode(fallback)))fallback=value;
  }
  if(fallback!==undefined)return remember(scope,fallback);
  return current;
 }
 function pick(scope,values,current){
  const recent=load(scope),valid=values.filter(value=>encode(value)!==encode(current));
  if(!valid.length)return values[0];
  const fresh=valid.filter(value=>!recent.includes(encode(value)));
  const oldest=valid.reduce((best,value)=>recent.indexOf(encode(value))<recent.indexOf(encode(best))?value:best,valid[0]);
  return remember(scope,fresh.length?fresh[int(0,fresh.length-1)]:oldest);
 }
 globalThis.FPLMathExample=Object.freeze({next,pick,int});
})();
