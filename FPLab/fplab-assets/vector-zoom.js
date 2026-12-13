(() => {
 'use strict';
 function mount(svg,controls,{dragging=()=>false,onChange=()=>{}}={}){
  const base=svg.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
  const [left,top,wide,tall]=base;
  const increase=controls.querySelector('[data-zoom-in]'),decrease=controls.querySelector('[data-zoom-out]'),restore=controls.querySelector('[data-zoom-reset]');
  const ratio=()=>wide/svg.viewBox.baseVal.width;
  const update=()=>{
   const z=ratio();
   increase.disabled=z>=5.999;decrease.disabled=restore.disabled=z<=1.001;
   onChange(z);
  };
  const put=values=>{svg.setAttribute('viewBox',values.join(' '));update();};
  const reset=()=>put(base);
  function zoom(multiplier,point){
   const {x,y,width,height}=svg.viewBox.baseVal, z=ratio();
   const next=Math.max(1,Math.min(6,z*multiplier));
   if(Math.abs(next-z)<.0001)return;
   const matrix=point&&svg.getScreenCTM();
   const focus=matrix?point.matrixTransform(matrix.inverse()):new DOMPoint(x+width/2,y+height/2);
   const w=wide/next,h=tall/next, clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
   put([clamp(focus.x-(focus.x-x)*w/width,left,left+wide-w),
    clamp(focus.y-(focus.y-y)*h/height,top,top+tall-h),w,h]);
  }
  svg.addEventListener('wheel',e=>{
   if(dragging()||e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
   e.preventDefault();
   const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?220:1);
   zoom(Math.exp(-Math.max(-240,Math.min(240,pixels))*.0028),new DOMPoint(e.clientX,e.clientY));
  },{passive:false});
  increase.addEventListener('click',()=>zoom(1.3));
  decrease.addEventListener('click',()=>zoom(1/1.3));
  restore.addEventListener('click',reset);
  update();
  const capture=()=>{
   const view=svg.getAttribute('viewBox');
   return ()=>{svg.setAttribute('viewBox',view);update();};
  };
  return {reset,ratio,capture};
 }
 globalThis.FPLVectorZoom=Object.freeze({mount});
})();
