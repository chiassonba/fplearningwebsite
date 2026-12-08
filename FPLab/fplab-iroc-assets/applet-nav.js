'use strict';
const back=document.getElementById('iroc-index-back');
const update=()=>{const wordmark=document.querySelector('#root a.wordmark');if(!wordmark)return;wordmark.href=back.href;wordmark.setAttribute('aria-label','FPLaboratory applet index');};
new MutationObserver(update).observe(document.getElementById('root'),{childList:true,subtree:true}); update();