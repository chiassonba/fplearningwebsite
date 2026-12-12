/* Flat nets corresponding to the actual pieces in the Composite Volume lab. */
(() => {
'use strict';
const $=id=>document.getElementById(id),ns='http://www.w3.org/2000/svg';
const mint='#82e8fa',gold='#ffc580',bg='#09192b';
const fmt=v=>String(Number(v.toFixed(3)));
const points=a=>a.map(([x,y])=>x+','+y).join(' ');
const face=(d,extra={})=>['path',{d,fill:'currentColor','fill-opacity':.25,stroke:'currentColor','stroke-width':1.6,'vector-effect':'non-scaling-stroke',...extra}];
const fold=(x1,y1,x2,y2)=>['line',{x1,y1,x2,y2,stroke:'#edf8ff','stroke-width':1.25,'stroke-dasharray':'4 3','vector-effect':'non-scaling-stroke'}];
const rectangle=(x,y,w,h)=>'M '+x+' '+y+' h '+w+' v '+h+' h '+(-w)+' Z';
const circle=(x,y,r)=>'M '+(x+r)+' '+y+' a '+r+' '+r+' 0 1 0 '+(-2*r)+' 0 a '+r+' '+r+' 0 1 0 '+(2*r)+' 0 Z';
function prism(W,D,H,notch=null,hole=0){
 const p=notch?[[0,0],[W,0],[W,D-notch.d],[W-notch.w,D-notch.d],[W-notch.w,D],[0,D]]:[[0,0],[W,0],[W,D],[0,D]];
 const widths=p.map(([x,y],i)=>{const [X,Y]=p[(i+1)%p.length];return Math.hypot(x-X,y-Y);});
 const perimeter=widths.reduce((a,b)=>a+b,0),paths=[];
 let x=0;
 for(const w of widths){paths.push(face(rectangle(x,0,w,H)));x+=w;}
 for(const [anchor,direction] of [[0,-1],[H,1]]){
  const cap='M '+points(p.map(([x,y])=>[x,anchor+direction*y])).replaceAll(' ',' L ')+' Z';
  const opening=hole?' '+circle(W/2,anchor+direction*D/2,hole):'';
  paths.push(face(cap+opening,{'fill-rule':'evenodd'}));
 }
 x=0;for(const w of widths.slice(0,-1)){x+=w;paths.push(fold(x,0,x,H));}
 paths.push(fold(0,0,W,0),fold(0,H,W,H));
 return {bounds:[0,-D,perimeter,H+2*D],paths};
}
function cylinder(r,H,wallOnly=false){
 const w=2*Math.PI*r,x=w/2,paths=[face(rectangle(0,0,w,H))];
 if(!wallOnly)paths.push(face(circle(x,-r,r)),face(circle(x,H+r,r)));
 return {bounds:[0,wallOnly?0:-2*r,w,H+(wallOnly?0:4*r)],paths};
}
function cone(r,h){
 const slant=Math.hypot(r,h),arc=Math.PI*2*r/slant,a=arc/2,dx=slant*Math.cos(a),dy=slant*Math.sin(a);
 const paths=[face('M 0 0 L '+dx+' '+(-dy)+' A '+slant+' '+slant+' 0 '+(arc>Math.PI?1:0)+' 1 '+dx+' '+dy+' Z'),face(circle(slant+r,0,r))];
 return {bounds:[-slant,-slant,2*slant+2*r,2*slant],paths};
}
const dims=(W,D,H)=>[W,D,H].map(fmt).join(' × ')+' cm';
const make=(key,title,text,figure,tone=mint)=>({key,title,text,figure,tone});
const block=(key,title,description,W,D,H,tone=mint)=>make(key,title,description+' Dimensions: '+dims(W,D,H)+'.',prism(W,D,H),tone);
const wrap=(key,title,description,r,H,tone=mint)=>make(key,title,description+' Radius '+fmt(r)+' cm; height '+fmt(H)+' cm. The rectangle wraps once around the circles.',cylinder(r,H),tone);
function parts(kind,d,method){
 const {W,D,H,w,h,r}=d;
 switch(kind){
 case 'stack':return [
  block('lower','Bottom prism','Six rectangles. The face touching the upper prism is part of this piece’s net.',W,D,H),
  block('upper','Top prism','Six rectangles. Its base touches the lower prism when assembled.',w,d.d,h,gold)
 ];
 case 'step':{
  const assembled=make('assembled','L-shaped solid','Two matching L-shaped ends and six side rectangles. The inner corner folds inward. Prism height '+fmt(H)+' cm.',prism(W,D,H,{w,d:d.d}));
  return method==='subtract'?[assembled,
   block('whole','Whole prism','The rectangular prism before the notch is cut out.',W,D,H),
   block('corner','Removed corner','This piece is subtracted from the whole prism.',w,d.d,H,gold)
  ]:[block('long','Full-width prism','This piece runs across the solid’s full width.',W,D-d.d,H),
   block('short','Short prism','This piece joins the full-width prism to form the inside corner.',W-w,d.d,H,gold),assembled];
 }
 case 'drill':return [
  make('shell','Block shell','The top and bottom each have a circular opening. The inside wall is shown separately.',prism(W,D,H,null,r)),
  make('bore','Hole wall','Unwrapped inside wall: its width is the circumference, 2πr, and its height is '+fmt(H)+' cm. It joins both circular openings.',cylinder(r,H,true)),
  wrap('removed','Removed cylinder','This was the plug. Its two circular ends are not faces of the remaining block.',r,H,gold)
 ];
 case 'cylinder':return [
  wrap('entire','Whole cylinder','Two circular ends and one rectangular wrap.',r,H),
  wrap('layer','One of four layers','A single layer has the same radius and one quarter of the height.',r,H/4,gold)
 ];
 case 'tower':return [
  wrap('base','Cylinder','The upper circular end touches the cone’s base.',r,H),
  make('cone','Cone','The sector becomes the curved side. Its straight sides meet; its arc wraps once around the circular base. Vertical height '+fmt(h)+' cm; radius '+fmt(r)+' cm.',cone(r,h),gold)
 ];
 default:return [];
 }
}
let activeKey='', currentKind='', stateSignature='', available=[];
function render(choice){
 const svg=$('volume-flat-net');if(!svg||!choice)return;
 const [x,y,w,h]=choice.figure.bounds;
 const pad=Math.max(w,h)*.085+.6;
 svg.setAttribute('viewBox',[x-pad,y-pad,w+2*pad,h+2*pad].join(' '));
 svg.setAttribute('aria-label',choice.title+' flat net. '+choice.text);
 svg.style.color=choice.tone;
 svg.replaceChildren(...choice.figure.paths.map(([tag,attrs])=>{
  const v=document.createElementNS(ns,tag);for(const [k,val] of Object.entries(attrs))v.setAttribute(k,val);
  return v;
 }));
 $('volume-net-caption').textContent=choice.text;
 for(const btn of $('volume-net-switch').children)btn.setAttribute('aria-pressed',String(btn.dataset.net===choice.key));
}
function sync(kind,d,method){
 const toolbar=$('volume-net-switch');
 if(!toolbar)return;
 const signature=JSON.stringify([kind,d,method]);
 if(signature===stateSignature)return;
 stateSignature=signature;
 available=parts(kind,d,method);
 if(!available.length)return;
 if(currentKind!==kind||!available.some(x=>x.key===activeKey))activeKey=available[0].key;
 currentKind=kind;
 const keys=available.map(x=>x.key).join(' ');
 if(toolbar.dataset.keys!==keys){
  toolbar.dataset.keys=keys;
  toolbar.replaceChildren(...available.map(choice=>{
   const btn=document.createElement('button');btn.type='button';btn.textContent=choice.title;btn.dataset.net=choice.key;
   btn.addEventListener('click',()=>{activeKey=choice.key;render(available.find(p=>p.key===activeKey));});
   return btn;
  }));
 }
 render(available.find(p=>p.key===activeKey));
}
window.FPLCompositeNets={sync};
})();
