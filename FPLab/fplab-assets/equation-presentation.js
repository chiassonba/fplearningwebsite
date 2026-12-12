(() => {
'use strict';
// Display only: keep the source characters, grading inputs, and report text unchanged.
const skip='svg, math, .katex, mjx-container, input, select, textarea, button, label, script, style, noscript, pre, code, [contenteditable], .fpl-motto, .fpl-equation, .fpl-equation-existing, [role="status"], .iroc-applet-frame #root';
const scope='main, header, section, article, aside, figure, .formula, .work, [role="region"]';
const formulaZone='.formula,.formula-line,[id="formula"],[id*="-formula"],[id*="-reference"],[class*="-reference"],.kin-equations,.kin-formula-list,.kin-components,.kin-derived,.mt-formulas,[id$="-work"],[id$="-steps"],[id$="-worked"],[id="work"],[id="worked"],.kin-worked,[data-fpl-fractions],.formulae,.equation';
const workedZone='[id*="work"],[id*="solution"],[id$="-steps"],[id="steps"],[class*="worked"],[class*="solution"],.equation-step,#elimination,#substitution,#addition,.principle .math';
const pretty={css:`
.fpl-equation{font-family:"Cambria Math","STIX Two Math","DejaVu Serif",serif!important;font-size:max(1.2rem,1em)!important;font-variant-numeric:lining-nums tabular-nums;font-weight:600;color:inherit!important;line-height:1.48;overflow-wrap:anywhere}
.fpl-equation.var,.fpl-equation .var{font-style:italic}
.fpl-equation.fpl-equality-chain{display:block;padding-inline-start:.05em;margin-block:.12em .28em}
.fpl-equality-chain .fpl-equality-row{display:block;text-align:start;min-width:0}
.fpl-equation sup,.fpl-equation sub{font-size:.72em;line-height:0}
.fpl-equation .fpl-script-marker{display:none}
.fpl-equation .fpl-ratio{display:inline-grid;vertical-align:middle;grid-template-rows:auto auto;line-height:1.07;text-align:center;padding-inline:.12em}
.fpl-ratio>span:first-child{border-bottom:1px solid currentColor;padding:0 .12em .05em}
.fpl-ratio>span:last-child{padding:.05em .12em 0}
.fpl-equation-existing{font-size:max(1.2rem,1em)!important;overflow-wrap:anywhere;line-height:1.5}
.fpl-equation-existing var{font-family:"Cambria Math","STIX Two Math","DejaVu Serif",serif}
math:not(svg math),.katex{font-size:max(1.2rem,1em)}
`};
const lit=new Set(('abs sin cos tan arcsin arccos arctan atan ln log exp min max lim deg rad sq sqrt gcd lcm mod det atan2 atan sincos dy dx dt dv df int cm mm km nm mL kg mg J N Pa Hz mol N·m sum mean median mode range area volume length width height radius diameter perimeter distance time speed velocity acceleration mass force friction weight tension pressure current voltage power resistance energy drive reaction frequency period phase slope rise run base offset total average equivalent net diagonal roots intercept component surface lateral angle side initial final ending endingposition percent ratio spread Pythagorean px deg read log₂ sin⁻¹ cos⁻¹ tan⁻¹'.split(' ')));
const stop=new Set('a an as at by do go if in is it no of on or so to up we be he me my am us oh and the for are was you has had not per'.split(' '));
const syms=/[=≈≠≤≥<>∝↔→±÷√²³⁰¹⁴⁵⁶⁷⁸⁹]/u;
const relations=/[=≈≠≤≥<>∝↔→]/u;
const hasMotion=/[+−*/×·÷√±^²³⁴⁵⁶⁷⁸⁹]|\d\s*%/u;
const tokenPattern=/\p{L}[\p{L}\p{M}]*(?:_[\p{L}\p{N}]+)?|\d+(?:\.\d+)?(?:[eE][+−-]?\d+)?|[ \t]+|[^\p{L}\p{N}]|[\p{N}]/gu;
const nonAscii=/[ΔδθαβγσωπμφλΩΣ∠]/u;
function block(t,next,prev){
 if(/^[\n\r]$/.test(t)||/^[;:.!?]$/.test(t))return true;
 if(!/^\p{L}/u.test(t))return !/^[0-9\p{N} \t]|^[+−–\-×÷=*/.^·⋅√±≤≥<>≈≠∝↔→←∠(){}\[\]|°%_,′″'′″𝜋∞]$/u.test(t);
 if(lit.has(t)||nonAscii.test(t)||t.includes('_')||/[ₐ-ₜᵃ-ᶻ]/u.test(t))return false;
 if(/^[A-Z][a-z]?(?:[A-Z][a-z]?)*$/.test(t))return false;
 if(/^[a-z]{1,4}[A-Z][a-z]{0,4}$/.test(t)&&(/[=+−*/÷·]/.test(prev)||/[=+−*/÷·]/.test(next)))return false;
 if(/^[A-Za-z]{1,2}$/.test(t)&&(!stop.has(t.toLowerCase())||t.length===1&&relations.test(next)||/^[_²³⁰¹⁴⁵⁶⁷⁸⁹^]$/.test(next)||(/[=≈+−×*/÷]/.test(prev)&&/[=≈+−×*/÷]/.test(next))))return false;
 return !(/^[a-z]{3}$/.test(t)&&/[=≈+−√(/]/.test(prev)&&/^[²³^0-9)\]]$/.test(next));
}
function ranges(source,inZone){
 if(!syms.test(source)&&!(inZone&&hasMotion.test(source)))return [];
 const tokens=[...source.matchAll(tokenPattern)], groups=[];
 let start=0,pEnd=0,depth=0;
 const prev=i=>{for(let j=i-1;j>=0;j--)if(tokens[j][0].trim())return tokens[j][0];return ''};
 const next=i=>{for(let j=i+1;j<tokens.length;j++)if(tokens[j][0].trim())return tokens[j][0];return ''};
 const accept=(a,b)=>{
  while(a<b&&/[\s,.:;]/.test(source[a]))a++;
  while(b>a&&/[\s,.:;]/.test(source[b-1]))b--;
  if(source[b-1]==="("||source[b-1]==="[")b--;
  const candidate=source.slice(a,b);
  if(candidate.length<3)return;
  if(relations.test(candidate)){
   const i=candidate.search(relations);
   if(i===0||i===candidate.length-1)return;
   if(!/[\p{L}\d\p{N}]/u.test(candidate.slice(0,i))||!/[\p{L}\d\p{N}]/u.test(candidate.slice(i+1)))return;
  }else if(!(inZone||/[√÷²³⁴⁵⁶⁷⁸⁹]/u.test(candidate))||!hasMotion.test(candidate)||!/[\p{L}0-9]/u.test(candidate))return;

  // A scientific unit or single dimension in prose is not an equation.
  if(!relations.test(candidate)&&!/\d.*[+−×÷√^]|[a-zA-Zα-ω)]\s*[+−×÷√*/^].*[a-zA-Zα-ω0-9]|√[ (\p{L}0-9]/u.test(candidate))return;
  groups.push([a,b]);
 };
 for(let i=0;i<tokens.length;i++){
  const m=tokens[i], t=m[0];
  if(t==="("||t==="[")depth++;
  if(t===")"||t==="]")depth=Math.max(0,depth-1);
  if(block(t,next(i),prev(i))||(t===","&&depth===0&&tokens[i+1]?.[0].startsWith(" "))){
   if(pEnd>start)accept(start,pEnd);
   start=m.index+t.length;depth=0;
  }
  pEnd=m.index+t.length;
 }
 if(start<pEnd)accept(start,pEnd);
 // Some formula cards use descriptive terms (for example total makes ÷ total attempts).
 // Format that complete relation without turning neighbouring instructions into math.
 if(!groups.length&&(inZone||/\b(?:minus|plus|divided by|times)\b/i.test(source))){
  for(const phrase of source.matchAll(/(?:^|[.;] )([^;]+?)(?=\.(?:\s+[A-Z]|$)|;|$)/g)){
   const body=phrase[1].trim();
   if(body.length>0&&body.length<=135&&/^.{1,45}(?:=|≈|≤|≥|∝).{1,90}$/.test(body)){
    const a=phrase.index+phrase[0].indexOf(body);groups.push([a,a+body.length]);
   }
  }
 }
 return groups;
}
function plainTokens(source,span){
 const raw=/([\p{L}])_((?:applied|start|final|initial|total|avg|max|min|net|eq|out|in|\d+|\p{L}))|\^([−+-]?\d+)|\p{L}|[^\p{L}^_]+|[\^_]/gu;
 let i=0;
 for(const m of source.matchAll(raw)){
  if(m.index>i)span.append(source.slice(i,m.index));
  if(m[1]||m[3]){
   if(m[1]){const v=document.createElement('var');v.textContent=m[1];span.append(v)}
   const marker=document.createElement('span');marker.className='fpl-script-marker';marker.textContent=m[1]?'_':'^';
   const script=document.createElement(m[1]?'sub':'sup');script.textContent=m[2]||m[3];span.append(marker,script);
  }else if(/^\p{L}$/u.test(m[0])&&!/^[A-Za-z]$/.test(source[m.index-1]||'')&&!/^[A-Za-z]$/.test(source[m.index+1]||'')){
   const v=document.createElement('var');v.textContent=m[0];span.append(v);
  }else span.append(m[0]);
  i=m.index+m[0].length;
 }
 if(i<source.length)span.append(source.slice(i));
}
// Units are read as unit symbols, not as a second algebraic operation.
const unit=/^(?:[kMmcµn]?(?:m|s|g|J|W|A|V|Pa|N|Hz|L|F|C)|h|min|mol|rad|atm|Ω|°C|person|cycle)(?:[²³⁻¹⁴0-9]+)?$/u;
const fun=/^(?:sin|cos|tan|arcsin|arccos|arctan|atan2?|sqrt|log|ln|exp|abs|ceil|floor|min|max)(?:⁻¹)?$/;
const atom=/^(?:\d[\d,]*(?:\.\d+)?(?:[eE][+−-]?\d+)?|\.\d+|[\p{L}∞][\p{L}\p{M}_₀-₉ₐ-ₜ′″]*\d*|°[CF]?|[%])$/u;
const postfix=/^(?:[²³⁰¹⁴⁵⁶⁷⁸⁹⁺⁻]+|\^[+−-]?\d+)$/u;
const opening='([{⌊⌈', closing=')]}⌋⌉';
const notation=/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?(?:[eE][+−-]?\d+)?|\.\d+|[\p{L}∞][\p{L}\p{M}_₀-₉ₐ-ₜ′″]*\d*(?:⁻¹(?=\s*\())?|[²³⁰¹⁴⁵⁶⁷⁸⁹⁺⁻]+|\^[+−-]?\d+|°[CF]?|divided by|[^\s]/gu;
function divisionRanges(source,context){
 if(!/[\/÷∕⁄]|divided by/.test(source))return [];
 const tokens=[...source.matchAll(notation)], t=i=>tokens[i]?.[0]||'';
 const end=i=>tokens[i].index+t(i).length, adjacent=(a,b)=>end(a)===tokens[b].index;
 const operandEnd=i=>{
  if(opening.includes(t(i))&&t(i)){
   const close=closing[opening.indexOf(t(i))];let depth=1;
   for(let j=i+1;j<tokens.length;j++){
    if(t(j)===t(i))depth++;
    if(t(j)===close&&!--depth)return j;
   }
   return -1;
  }
  if(t(i)==='√')return operandEnd(i+1);
  if(!atom.test(t(i))&&!fun.test(t(i)))return -1;
  if(fun.test(t(i))&&t(i+1)&&opening.includes(t(i+1)))return operandEnd(i+1);
  if(/^(?:sin|cos|tan)$/.test(t(i))&&(/^(?:[A-Za-zθφ]|Δ[xyz]|∠)$/.test(t(i+1))||/^\d/.test(t(i+1))))return i+1;
  return i;
 };
 const operandStart=i=>{
  if(closing.includes(t(i))&&t(i)){
   const open=opening[closing.indexOf(t(i))];let depth=1;
   for(let j=i-1;j>=0;j--){
    if(t(j)===t(i))depth++;
    if(t(j)===open&&!--depth)return fun.test(t(j-1))||t(j-1)==='√'?j-1:j;
   }
   return -1;
  }
  return atom.test(t(i))?i:-1;
 };
 const pairs=[];
 for(let j=0;j<tokens.length;j++){
  const symbol=t(j);
  if(!/^(?:[\/÷∕⁄]|divided by)$/.test(symbol))continue;
  let q=j-1;
  while(q>=0&&postfix.test(t(q)))q--;
  let a=operandStart(q), d=j+1;
  if(t(a-1)&&/^(?:sin|cos|tan)$/.test(t(a-1))&&(/^[A-Za-zθφ]$/.test(t(a))||/^\d/.test(t(a))))a--;
  if(/^(?:sin|cos|tan)$/.test(t(a))&&(/^(?:[A-Za-z]|\d+(?:\.\d+)?)$/.test(t(a-1))))a--;
  if(/^total$/i.test(t(a-1))&&/^Δ/u.test(t(a)))a--;
  if(t(a-1)==='√')a--;
  if(a<0)continue;
  if(/^[+−-]$/.test(t(d)))d++;
  let b=operandEnd(d);
  if(b<0)continue;
  // Horizontal unit labels and keyboard input examples are intentionally unchanged.
  const numerator=t(q)+(/^[²³⁻¹⁴]+$/.test(t(q+1))?t(q+1):'');
  if(symbol==='/'&&(unit.test(numerator)&&unit.test(t(d))||unit.test(numerator)&&/^[([]$/.test(t(d))&&unit.test(t(d+1))))continue;
  if(symbol==='/'&&/^(?:[a-z]{3,})$/i.test(t(q))&&/^(?:[a-z]{3,})$/i.test(t(d))&&!relations.test(source)&&!context)continue;
  if(symbol==='/'&&((t(q)==='AM'&&t(d)==='PM')||(t(q)==='input'&&t(d)==='output')))continue;
  // Numeric values with their units and tightly joined monomial factors.
  if(a>0&&atom.test(t(a-1))&&((unit.test(t(a))&&/^\d/.test(t(a-1)))||(adjacent(a-1,a)&&/^\d/.test(t(a-1)))))a--;
  while(a>0&&adjacent(a-1,a)&&(closing.includes(t(a-1))||postfix.test(t(a-1))||(/^\d/.test(t(a-1))&&opening.includes(t(a))))){let z=a-1;while(z>=0&&postfix.test(t(z)))z--;const prior=operandStart(z);if(prior<0)break;a=prior;}
  while(postfix.test(t(b+1)))b++;
  if(/^[\d.]/.test(t(d))&&t(b+1)&&((unit.test(t(b+1)))||(adjacent(b,b+1)&&(atom.test(t(b+1))||opening.includes(t(b+1)))))){
   let following=operandEnd(b+1);if(following>=0)b=following;
   while(t(b+1)&&adjacent(b,b+1)&&opening.includes(t(b+1))){following=operandEnd(b+1);if(following<0)break;b=following;}
  }
  while(postfix.test(t(b+1)))b++;
  // Don't consume a word immediately following an exponent as a denominator.
  if(!relations.test(source)&&!context&&symbol==='/'&&t(q).length>2&&t(d).length>2)continue;
  const start=tokens[a].index, stop=end(b);
  // A later outer operator can enclose already discovered numerator quotients.
  while(pairs.length&&pairs.at(-1).start>=start&&pairs.at(-1).stop<=tokens[j].index)pairs.pop();
  const previous=pairs.at(-1);
  if(previous&&previous.stop>start){
   if(stop<=previous.stop)continue; // Nested quotient inside a grouped denominator.
   if(previous.stop<=tokens[j].index&&previous.start<=start){pairs.pop();pairs.push({start:previous.start,numEnd:previous.stop,denStart:tokens[j+1].index,stop});}
   continue;
  }
  pairs.push({start,numEnd:end(j-1),denStart:tokens[j+1].index,stop});
 }
 return pairs;
}
function mathTokens(source,span,depth=0,context=true){
 let i=0;
 if(depth<12)for(const q of divisionRanges(source,context)){
  plainTokens(source.slice(i,q.start),span);
  const ratio=document.createElement('span');ratio.className='fpl-ratio';
  const numerator=document.createElement('span'), denominator=document.createElement('span');
  const slash=document.createElement('span');slash.className='fpl-script-marker';slash.textContent=source.slice(q.numEnd,q.denStart);
  mathTokens(source.slice(q.start,q.numEnd),numerator,depth+1,context);
  mathTokens(source.slice(q.denStart,q.stop),denominator,depth+1,context);
  ratio.append(numerator,slash,denominator);span.append(ratio);i=q.stop;
 }
 if(i<source.length)plainTokens(source.slice(i),span);
}
function topRelations(source){
 let depth=0;
 const positions=[];
 for(let i=0;i<source.length;i++){
  const ch=source[i];
  if('([{'.includes(ch))depth++;
  else if(')]}'.includes(ch))depth=Math.max(0,depth-1);
  else if(depth===0&&(ch==='='||ch==='≈'))positions.push(i);
 }
 return positions;
}
function chainContext(p){
 if(p.closest(workedZone)||p.closest(formulaZone))return true;
 const d=p.closest('details');
 if(d&&d.querySelector(':scope > summary')?.textContent.match(/work|solution|explanation/i))return true;
 return false;
}
function render(source,stack){
 const span=document.createElement('span');
 span.className='fpl-equation';
 span.setAttribute('role','math');span.setAttribute('aria-label',source);
 const cuts=stack?topRelations(source):[];
 if(cuts.length>1){
  span.classList.add('fpl-equality-chain');
  const offsets=[0,...cuts.slice(1),source.length];
  for(let i=0;i<offsets.length-1;i++){
   const line=document.createElement('span');
   line.className='fpl-equality-row';
   mathTokens(source.slice(offsets[i],offsets[i+1]),line);
   span.append(line);
  }
 }else mathTokens(source,span);
 // Keep the worked-solution source text unchanged for reports and copying.
 return span.textContent===source?span:document.createTextNode(source);
}
function textNode(node){
 const p=node.parentElement;if(!p||p.closest(skip)||p.closest('#root')&&location.pathname.endsWith('/iroc-first-principles.html')||(!p.closest(scope)&&!(p.getRootNode() instanceof ShadowRoot)))return;
 if(p.isContentEditable)return;
 const source=node.nodeValue||'';if(!source.trim())return;
 const context=!!p.closest(formulaZone)||chainContext(p);
 const parts=ranges(source,context);
 // Include isolated quotients outside the main ranges, but never input instructions.
 if((context||(/[=≈≤≥÷]/.test(source)&&!p.closest('[role="button"]')))&&!p.matches('.fplq-answer-help')&&!/fraction such as|type .*\/|format [^:]*\//i.test(source)){
  for(const q of divisionRanges(source,context)){
   let start=q.start,end=q.stop;
   const overlaps=parts.filter(([a,b])=>a<end&&b>start);
   if(overlaps.length===1&&overlaps[0][0]<=start&&overlaps[0][1]>=end)continue;
   for(const pair of overlaps){start=Math.min(start,pair[0]);end=Math.max(end,pair[1]);parts.splice(parts.indexOf(pair),1)}
   parts.push([start,end]);
  }
  parts.sort((a,b)=>a[0]-b[0]);
 }
 if(!parts.length)return;
 const frag=document.createDocumentFragment();let last=0;
 const stack=chainContext(p);
 for(const [a,b] of parts){
  const chain=stack&&topRelations(source.slice(a,b)).length>1;
  const end=chain&&/[.,;!?]/.test(source[b]||'')?b+1:b;
  frag.append(source.slice(last,a),render(source.slice(a,end),chain));last=end;
 }
 frag.append(source.slice(last));node.replaceWith(frag);
}
function existing(root){
 if(!root.querySelectorAll)return;
 for(const e of root.querySelectorAll('p,li,dd,strong,span')){
  if(!e.matches('p,li,dd,strong,span')||e.closest(skip)||!e.querySelector(':scope > var,:scope > sup,:scope > sub'))continue;
  const s=e.textContent;
  if(s.length>180||!relations.test(s)||!e.closest(formulaZone)&&!e.matches('.math,.formula,.equation,.formula-line,strong'))continue;
  if([...e.children].every(c=>c.matches('var,sub,sup,span,b,em,i,strong')))e.classList.add('fpl-equation-existing');
 }
}
const observed=new WeakSet();
function scan(root){
 if(!root||root.nodeType===3){if(root)textNode(root);return;}
 if(root.nodeType===1&&root.closest(skip))return;
 existing(root);
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const list=[];
 while(w.nextNode())list.push(w.currentNode);
 for(const n of list)textNode(n);
 if(root.shadowRoot)watch(root.shadowRoot);
 if(root.querySelectorAll)for(const e of root.querySelectorAll('*'))if(e.shadowRoot)watch(e.shadowRoot);
}
function watch(root){
 if(observed.has(root))return;
 observed.add(root);
 const css=document.createElement('style');css.textContent=pretty.css;
 if(root===document.body)document.head.append(css);else root.append(css);
 scan(root);
 const observer=new MutationObserver(changes=>{
  for(const change of changes){
   if(change.type==='characterData'){textNode(change.target);continue;}
   for(const node of change.addedNodes)scan(node);
  }
 });
 observer.observe(root,{childList:true,characterData:true,subtree:true});
}
watch(document.body);
})();
