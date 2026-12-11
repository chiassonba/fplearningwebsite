(() => {
'use strict';
const buttons=[...document.querySelectorAll('[data-bench-view]')];
if(!buttons.length)return;
const viewer=document.createElement('dialog');
viewer.className='fpl-bench-viewer';
viewer.setAttribute('aria-labelledby','fpl-bench-viewer-title');
viewer.innerHTML='<div class="fpl-bench-screen"><header><h2 id="fpl-bench-viewer-title"></h2><div><button type="button" data-full>Full screen</button> <button type="button" data-close>Close</button></div></header><p class="fpl-bench-scroll-hint">Swipe sideways to see the whole diagram.</p><div class="fpl-bench-stage"></div><p class="fpl-bench-notice" role="status"></p></div>';
document.body.append(viewer);
const screen=viewer.firstElementChild,stage=viewer.querySelector('.fpl-bench-stage'),heading=viewer.querySelector('h2'),close=viewer.querySelector('[data-close]'),full=viewer.querySelector('[data-full]'),notice=viewer.querySelector('.fpl-bench-notice');
let active=null;
full.hidden=!screen.requestFullscreen;
for(const button of buttons)button.addEventListener('click',()=>{
 const source=document.getElementById(button.dataset.benchView);
 if(!source||active)return;
 const origin=document.createComment('diagram home');
 source.before(origin);stage.append(source);
 active={source,origin,button};
 heading.textContent=button.dataset.benchTitle;
 button.setAttribute('aria-expanded','true');
 notice.textContent='';
 viewer.showModal();stage.scrollLeft=0;close.focus();
});
full.addEventListener('click',async()=>{
 try{if(document.fullscreenElement===screen)await document.exitFullscreen();else await screen.requestFullscreen();}
 catch{notice.textContent='Full screen is not available here. You can still use the enlarged view.';}
});
document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement===screen?'Exit full screen':'Full screen';});
close.addEventListener('click',()=>viewer.close());
viewer.addEventListener('close',()=>{
 if(document.fullscreenElement===screen)document.exitFullscreen().catch(()=>{});
 if(!active)return;
 const {source,origin,button}=active;active=null;
 origin.replaceWith(source);
 button.setAttribute('aria-expanded','false');requestAnimationFrame(()=>{if(!active)button.focus();});
});
})();
