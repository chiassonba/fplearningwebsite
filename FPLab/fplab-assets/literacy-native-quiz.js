(() => {
'use strict';
const $=id=>document.getElementById(id);
function bind(toggle,onChange){
 const set=on=>{const b=$(toggle);b.setAttribute('aria-pressed',String(on));b.textContent=on?'Exit quiz mode':'Quiz mode';};
 $(toggle).addEventListener('click',()=>onChange($(toggle).getAttribute('aria-pressed')!=='true'));
 return set;
}
function picture(word){
 const art=globalThis.FPLLiteracyArt?.svg(word,{vectorOnly:true});
 if(!art||!globalThis.FPLCaptureReportFigure)return;
 const mount=document.createElement('div');
 mount.setAttribute('aria-hidden','true');
 Object.assign(mount.style,{position:'fixed',left:'-10000px',top:'0',width:'120px',pointerEvents:'none'});
 mount.innerHTML=art;
 const svg=mount.querySelector('svg');
 if(!svg)return;
 svg.id='fpl-literacy-report-art';
 document.body.append(mount);
 try{return globalThis.FPLCaptureReportFigure(svg.id,'figure',false);}finally{mount.remove();}
}
function boxes(items,active=-1){
 const paths=items.map((_,i)=>({points:[[i*62,0],[i*62+51,0],[i*62+51,48],[i*62,48]],closed:true,role:i===active?'accent':'outline'}));
 return {kind:'figure',paths,labels:items.map((text,i)=>({x:i*62+25.5,y:29,text:String(text)})).filter(x=>x.text)};
}
function pictures(words){
 const figures=words.map(picture);
 if(figures.some(f=>!f?.paths?.length))return boxes(words);
 // The receiver accepts at most 32 paths per figure. Keep each choice equally represented.
 const budget=Math.min(12,Math.floor(32/Math.max(1,figures.length)));
 const paths=figures.flatMap((f,i)=>f.paths.slice(0,budget).map(p=>({...p,points:p.points.map(([x,y])=>[x+i*152,y])})));
 return {kind:'figure',paths,labels:words.map((text,i)=>({x:60+i*152,y:118,text}))};
}
function shortRound(output,limit=5){
 let position=1,correct=0,counted=false,over=false;
 const render=()=>{output.textContent=over?('Round complete · '+correct+' of '+limit+' correct.'):('Question '+position+' of '+limit);};
 return Object.freeze({
  reset(){position=1;correct=0;counted=over=false;render();},
  mark(result){if(!counted&&result){counted=true;correct++;}},
  next(){if(over)return false;if(position===limit){over=true;render();return false;}position++;counted=false;render();return true;},
  get position(){return position;},get over(){return over;}
 });
}
function shuffled(a){const out=[...a];for(let i=out.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
globalThis.FPLLiteracyQuiz=Object.freeze({bind,picture,pictures,boxes,shortRound,shuffled});
})();
