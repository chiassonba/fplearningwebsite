
(() => {
  'use strict';
  const key = document.currentScript?.dataset.quiz;
  const firstCheckOnly = document.currentScript?.dataset.reportUntilFirstCheck === "true";
  const iroc=key==='iroc-first-principles';
  const startInQuiz=document.currentScript?.dataset.defaultMode==='quiz';
  const quizAnchor=document.currentScript?.dataset.quizAnchor;
  const useLabGraph=document.currentScript?.hasAttribute('data-quiz-use-lab-graph');
  const quizRevealSlot=document.getElementById(document.currentScript?.dataset.quizRevealSlot||'');
  const styleLink=(name,version=1)=>el('link',null,{rel:'stylesheet',href:'./fplab-assets/'+name+'?v='+version});
  const bank = globalThis.FPLQuizBank;
  const templates = key && bank && Object.hasOwn(bank, key) && Array.isArray(bank[key]) ? bank[key] : [];
  if (!templates.length || !document.body || document.getElementById('fplq-host')) return;
  const el = (tag, value, attrs = {}) => {
    const n = document.createElement(tag);
    if (value != null) n.textContent = value;
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return n;
  };
  const btn = (label, c = '') => el('button', label, { type: 'button', class: c });
  const host = el('div', null, { id: 'fplq-host', hidden: '' });
  const shadow = host.attachShadow({ mode: 'open' });
  const style = el('style', [
    ':host{all:initial;display:block;min-width:0;max-width:100%;container-type:inline-size;margin:.7rem 0 1rem;color-scheme:dark;font:1rem/1.52 system-ui,sans-serif;color:#f4f8ff}',
    ':host([hidden]){display:none!important}',
    '*{box-sizing:border-box}button,input,summary{font:inherit}button,summary{cursor:pointer}',
    ':focus-visible{outline:3px solid #fbd279;outline-offset:3px}',
    'button{color:#10251f;background:#8be5cf;border:1px solid #8be5cf;border-radius:.55rem;padding:.5rem .8rem;min-height:44px}button:hover:not(:disabled){background:#adf4e2;border-color:#adf4e2}button:disabled{opacity:1;background:#b2c9c2;color:#17231f;border-color:#b2c9c2;cursor:default}',
    '#launch,.primary{color:#062821;background:#8be9cf;border-color:#8be9cf;font-weight:750}',
    '#launch,.jump{display:inline-block;color:#062821;background:#8be9cf;border-radius:.5rem;padding:.45rem .75rem;font-weight:750;text-decoration:none}',
    '#quiz{color:#f4f8ff;background:#152437;border:1px solid #6683a5;border-radius:.8rem;max-width:100%;padding:clamp(.75rem,2vw,1.2rem);scroll-margin-top:1rem}',
    'h2,h3,p{margin:.25rem 0 .65rem}h2{font-size:1.5rem}h3{font-size:1.15rem;overflow-wrap:anywhere}',
    '.row{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem .75rem}.top{justify-content:space-between}.quiet{color:#c2d2e4;font-size:.91rem}',
    '.formula,details{background:#0d1b2e;border:1px solid #465e7c;border-radius:.55rem;padding:.65rem .75rem;overflow-wrap:anywhere}',
    '.formula{border-left:3px solid #8be9cf;white-space:pre-line}.formula strong{color:#8be9cf}details{margin:.6rem 0 1rem}summary{min-height:32px;font-weight:700}details p{white-space:pre-line}',
    'fieldset{min-width:0;border:0;margin:.3rem 0;padding:0}legend{margin-bottom:.35rem;font-weight:700}.choice{display:flex;align-items:center;min-height:44px;padding:.3rem .45rem;gap:.55rem;cursor:pointer}',
    'input{accent-color:#8be9cf}input[type=text]{display:block;width:min(100%,24rem);margin:.35rem 0 .65rem;padding:.55rem;color:inherit;background:#0b1729;border:1px solid #6683a5;border-radius:.4rem;min-height:44px}',
    '#feedback{min-height:1.5em;margin:.45rem 0;color:#c2d2e4}#feedback[data-kind=right]{color:#8be9cf}#feedback[data-kind=retry]{color:#fbd279}',
    '.work{display:grid;gap:.75rem;min-width:0}.work>*{min-width:0}@container (min-width:720px){.work{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);column-gap:1.6rem;align-items:start}}.tools-note{margin:.25rem 0 .55rem}',
    '[hidden]{display:none!important}'
  ].join('\n'));
  const launch = btn(document.currentScript?.dataset.quizLabel || 'Quiz mode');
  launch.setAttribute('aria-expanded','false');
  launch.id = 'launch';

  const panel = el('section', null, { id: 'quiz', 'aria-labelledby': 'quiz-title', hidden: '' });
  const heading = el('h2', 'QUIZ', { id: 'quiz-title' });
  const localToolsId=document.currentScript?.dataset.quizToolsTarget;
  const localTools=localToolsId&&document.getElementById(localToolsId);
  const close = el('a', localTools?.dataset.quizToolsLabel||'Back to lab tools', {href:'#'+(localTools?.id||'fplq-lab-tools'), class:'jump'});
  const top = el('div', null, { class: 'row top' });
  const hideQuiz = btn('Explore');
  const explore = btn('Explore'); explore.id='fplq-explore'; explore.setAttribute('aria-pressed','true');
  const actions = el('div', null, {class:'row'});
  actions.append(close, hideQuiz); top.append(heading, actions);
  const progress = el('p', null, { class: 'quiet' });
  const prompt = el('h3', null, { id: 'question', tabindex: '-1' });
  const formula = el('p', null, { class: 'formula' });
  const form = el('form', null, { 'aria-labelledby': 'question', novalidate: '' });
  const fields = el('div');
  const submit = el('button', 'Check answer', { type: 'submit', class: 'primary' });
  const feedback = el('p', null, { id: 'feedback', role: 'status' });
  const answerActions=el('div',null,{class:'row fpl-answer-actions'});
  const newByAnswer=el('button','New problem',{'type':'button','data-fpl-next-by-answer':'shared','data-generator':'[data-fpl-original-new]'});
  answerActions.append(submit,newByAnswer);
  form.append(fields, answerActions, feedback);
  const reveal = el('details');
  function updateCoordinateVisibility(){
    const root=document.documentElement;
    const next=host.hidden||panel.hidden?'explore':reveal.open?'shown':'hidden';
    if(root.dataset.fplQuizLab===key&&root.dataset.fplQuizAnswers===next)return;
    root.dataset.fplQuizLab=key;
    root.dataset.fplQuizAnswers=next;
    document.dispatchEvent(new CustomEvent('fpl-quiz-answer-visibility'));
  }
  const summary = el('summary', 'Show worked answer');
  const explanation = el('p');
  reveal.append(summary, explanation);
  const prev = btn('Previous');
  const next = btn('Next saved');
  const generate = btn('New problem', 'primary');
  generate.setAttribute('data-fpl-original-new','');
  newByAnswer.addEventListener('click',()=>generate.click());
  const restart = btn('Restart');
  const bottom = el('nav', null, { class: 'row', 'aria-label': 'Quiz questions' });
  bottom.append(generate, prev, next, restart);
  const work = el('div', null, { class: 'work' });
  const externalFigureSlot=document.getElementById(document.currentScript?.dataset.quizFigureSlot||'');
  const figureSlot = externalFigureSlot || el('div', null, { class: 'fplq-figure', hidden: '' });
  const figureStyle = el('style', '.fplq-figure{min-width:0;margin:.75rem 0}.fplq-figure[hidden]{display:none}.fplq-figure figure{margin:0;min-width:0}.fplq-figure svg{display:block;width:100%;height:auto;max-height:32rem}.fplq-figure img,.fplq-figure canvas{display:block;max-width:100%;height:auto}.fplq-figure figcaption{font-size:.91em;margin-top:.45rem}.fplq-figure>button{margin-top:.45rem}.fplq-figure-dialog{width:min(96vw,1320px);max-width:96vw;max-height:94vh;padding:clamp(.5rem,2vw,1rem);color:#f4f8ff;background:#0d1b2e;border:1px solid #6683a5;border-radius:.8rem}.fplq-figure-dialog::backdrop{background:#07101bea}.fplq-figure-dialog svg{max-height:78vh;max-width:100%!important}.fplq-figure-dialog>button{margin-bottom:.5rem}');
  const figureDialog = el('dialog', null, { class: 'fplq-figure-dialog', 'aria-label': 'Enlarged quiz diagram' });
  const closeFigure = btn('Close enlarged diagram');
  const largeFigure = el('div', null, { class:'fplq-figure' });
  figureDialog.append(closeFigure,largeFigure);
  closeFigure.addEventListener('click',()=>figureDialog.close());
  figureDialog.addEventListener('close',()=>{
    largeFigure.replaceChildren();
    if(externalFigureSlot)externalFigureSlot.querySelector('button')?.focus({preventScroll:true});
  });
  let renderedFigureTask=null, renderedWorkedState=null;
  function drawAssignedFigure(t, workedOpen){
    if(t===renderedFigureTask&&workedOpen===renderedWorkedState)return;
    renderedFigureTask=t; renderedWorkedState=workedOpen;
    figureSlot.replaceChildren(); figureSlot.hidden=true;
    if(useLabGraph||typeof t?.renderFigure!=='function')return;
    try{
      const node=t.renderFigure(workedOpen);
      if(node instanceof Element){
        figureSlot.append(node);figureSlot.hidden=false;
        if (typeof figureDialog.showModal==='function'&&!(node.matches('button,input,select,form,canvas,video')||node.querySelector('button,input,select,form,canvas,video'))){
          const enlarge=btn('Enlarge quiz diagram');
          enlarge.addEventListener('click',()=>{
            largeFigure.replaceChildren(node.cloneNode(true));
            figureDialog.showModal();
          });
          figureSlot.append(enlarge);
        }
      }
    }catch(error){console.error('Unable to draw the assigned quiz figure.',error);}
  }
  const given = el('div'), response = el('div');
  given.append(progress, prompt, formula);
  if(!externalFigureSlot)given.append(figureSlot);
  response.append(form);
  if(quizRevealSlot)quizRevealSlot.append(reveal);else response.append(reveal);
  work.append(given, response);
  const note = el('p', 'Read the question, use the diagram or lab tools if they help, then enter or choose your answer below.', { class: 'quiet tools-note' });
  panel.append(top, note, work, bottom); shadow.append(iroc?styleLink('iroc-quiz-panel.css'):style, figureStyle, panel, figureDialog);
  const header = document.querySelector('main header, body > header, main > .hero');
  const primary = document.querySelector('main');
  const navHost = el('div');
  const nav = navHost.attachShadow({mode:'open'});
  const quizBar = el('div', null, { class: 'quiz-bar' });
  const numberSlot = el('div', null, { class: 'number-slot' });
  quizBar.append(explore,launch,numberSlot);
  const mountNumber=()=>globalThis.FPLMountStudentNumber?.(numberSlot);
  if(document.readyState==='complete')mountNumber();
  else document.addEventListener('DOMContentLoaded',mountNumber,{once:true});
  nav.append(iroc?styleLink('iroc-quiz-toolbar.css',2):el('style', ':host{display:block;margin:.5rem 0 1rem}.quiz-bar{display:flex;align-items:flex-start;flex-wrap:wrap;gap:.5rem .85rem}.number-slot:empty{display:none}.number-slot{max-width:100%;min-width:0}.number-slot label{display:inline-flex;align-items:center;gap:.35rem;flex-wrap:wrap}.number-slot input{font:inherit}.number-slot button{margin-left:.4rem;padding:.2rem .45rem}button{display:inline-block;border:0;cursor:pointer;color:#062821;background:#8be9cf;border-radius:.5rem;padding:.45rem .75rem;text-decoration:none;font-weight:750;font:700 1rem/1.4 system-ui}button:focus-visible{outline:3px solid #fbd279;outline-offset:3px}button[hidden]{display:none!important}'), quizBar);
  nav.append(el('link',null,{rel:'stylesheet',href:'./fplab-assets/applet-toolbar.css?v=2'}));
  nav.append(el('style','#fplq-explore{display:inline-block;cursor:pointer;color:#062821;background:#8be9cf;border:0;border-radius:.5rem;padding:.45rem .75rem;font:700 1rem/1.4 system-ui} :host-context(html:not([data-fpl-view="mobile"])) #fplq-explore{font-size:12px;min-height:0;height:36.8px;box-sizing:border-box} @media(max-width:680px){#fplq-explore{font-size:1rem!important;height:auto!important;min-height:44px!important}} #fplq-explore[aria-pressed="true"],#launch[aria-expanded="true"]{box-shadow:inset 0 0 0 2px #205449}'));
  if (iroc && document.getElementById('iroc-quiz-toolbar')) document.getElementById('iroc-quiz-toolbar').append(navHost);
  else if (header && (!primary || primary.contains(header))) header.after(navHost);
  else if (primary) primary.prepend(navHost);
  else document.body.prepend(navHost);
  const tools = el('span', null, {id:'fplq-lab-tools', tabindex:'-1'});
  navHost.after(tools);
  const workspace = primary || document.body;
  // Store the intended visual per applet, not the first SVG (which may be decorative).
  const visuals = {
    "absolute-value": [
      "figure"
    ],
    "cellular-model": [
      "#orgList"
    ],
    "circuit-lab": [
      "#diagram-note"
    ],
    "collatz": [
      ".track"
    ],
    "complex-unit-circle": [
      ".layout"
    ],
    "conic-sections": [
      "#graphMode #probe",
      "#coneMode #orbit-tip",
      "#coneMode #cone"
    ],
    "divisor-sums": [
      ".pair"
    ],
    "egyptian-fractions": [
      "#selector"
    ],
    "electron-cloud": [
      "#sliceHead ~ .paired"
    ],
    "equation-balancer": [
      "#counts"
    ],
    "exponential-functions": [
      ".view"
    ],
    "fastest-slide": [
      "#plot"
    ],
    "fraction-lab": [
      "@#operation-title"
    ],
    "function-explorer": [
      ".tangent-box"
    ],
    "goldbach-conjecture": [
      "#exploreField"
    ],
    "iroc-first-principles": [
      ".lab-probe",
      "#iroc-graph-size-region"
    ],
    "letter-blends": [
      ".stage"
    ],
    "letter-sounds": [
      "#choices"
    ],
    "linear-systems": [
      ".chart"
    ],
    "missing-square": [
      "#board + .controls",
      "#board"
    ],
    "mitosis-lab": [
      "#phaseButtons"
    ],
    "molecule-builder": [
      "section[aria-label=\"Diagram\"]"
    ],
    "monty-hall": [
      "#doors + .controls",
      "#doors"
    ],
    "organic-namer": [
      "#choices"
    ],
    "pascal-binomial": [
      '.scroll[aria-label="Pascal’s triangle"]'
    ],
    "perfect-cuboid": [
      "figure"
    ],
    "power-words": [
      "#activityPane"
    ],
    "quadratics": [
      "#viewport"
    ],
    "rational-functions": [
      ".row.zoom"
    ],
    "ray-optics-bench": [
      "figure.chart"
    ],
    "seven-bridges": [
      ".puzzle-layout + .controls",
      ".puzzle-layout"
    ],
    "simpsons-paradox": [
      "#games"
    ],
    "stoichiometry-lab": [
      "#amount-form"
    ],
    "trigonometry-unit-circle": [
      ".board"
    ],
    "twin-prime-gaps": [
      "figure.figure"
    ],
    "ulam-spiral": [
      "canvas#map"
    ],
    "vector-basics": [
      ".grid-shell"
    ],
    "vsepr-shapes": [
      "figure"
    ],
    "word-builder": [
      ".audio"
    ]
  };
  const references = {
    "linear-systems": [
      "#solution-title"
    ],
    "absolute-value": [
      "#readout-title"
    ],
    "function-explorer": [
      "#feature-heading"
    ],
    "rational-functions": [
      ".facts"
    ],
    "perfect-cuboid": [
      "#readout-heading"
    ],
    "cellular-model": [
      "#learnPanel"
    ],
    "mitosis-lab": [
      "#phaseName",
      "#checkpointLab",
      "#quiz"
    ],
    "pascal-binomial": [
      "#expand"
    ],
    "ulam-spiral": [
      "#counts-title"
    ]
  };
  const parked = new Map();
  const footer = Array.from(workspace.children).find(child=>child.localName==='footer');
  function placeQuiz() {
    const visual = (quizAnchor && document.getElementById(quizAnchor)) ||
      (visuals[key] || []).map(selector => selector.startsWith('@')
        ? document.querySelector(selector.slice(1))?.closest('section') : document.querySelector(selector))
        .find(node => node && node.getClientRects().length);
    if (visual) { if (visual.nextElementSibling !== host) visual.after(host); }
    else if (!host.isConnected) { if (footer) footer.before(host); else workspace.append(host); }
    if (!visual || host.hidden) return;
    let last = host;
    for (const selector of references[key] || []) {
      const node = document.querySelector(selector)?.closest('section');
      if (!node || node.contains(host) || node.parentElement === host.parentElement && !parked.has(node)) continue;
      if (!parked.has(node)) { const slot = document.createComment('FPLab reference'); node.before(slot); parked.set(node, slot); }
      if (last.nextElementSibling !== node) last.after(node);
      last = node;
    }
  }
  function restoreReferences() { for (const [node, slot] of parked) slot.replaceWith(node); parked.clear(); }
  placeQuiz();
  if (key === 'conic-sections') {
    const watch = new MutationObserver(placeQuiz);
    for (const id of ['graphMode','coneMode']) watch.observe(document.getElementById(id), { attributes:true, attributeFilter:['hidden'] });
  }
  if (key === 'iroc-first-principles') {
    const root = document.getElementById('root');
    if (root) new MutationObserver(placeQuiz).observe(root, {childList:true,subtree:true});
  }

  let position = 0;
  let tasks = [], state = [];
  const attempt = () => ({ value: '', status: '', message: '' });
  // Only generated prompt text is retained here. Answers and student codes are not part of this history.
  const promptHistoryKey='fplab:quiz-prompts:v1:'+key;
  let promptHistory=[];
  function recentPrompts(){
    try{
      const saved=JSON.parse(localStorage.getItem(promptHistoryKey)||'null');
      if(Array.isArray(saved))return saved.filter(x=>typeof x==='string').slice(0,8);
    }catch{}
    return promptHistory;
  }
  function rememberPrompt(prompt){
    promptHistory=[prompt,...recentPrompts().filter(previous=>previous!==prompt)].slice(0,8);
    try{localStorage.setItem(promptHistoryKey,JSON.stringify(promptHistory));}catch{}
  }
  function newTask(previous = null) {
    const indices = templates.map((_, i) => i);
    const alternatives = indices.filter(i => i !== previous?.source);
    const recent=recentPrompts();
    const inRound=new Set(tasks.map(task=>task.prompt));
    let fallback, best=-Infinity;
    for (let n = 0; n < 96; n++) {
      const pool = n < 16 && alternatives.length ? alternatives : indices;
      const index = pool[Math.floor(Math.random() * pool.length)];
      try {
        const template = templates[index];
        const problem = typeof template === 'function' ? template() : template;
        if (!problem || typeof problem.prompt !== 'string' || problem.answer == null) continue;
        const item = { ...problem, source: index };
        const age=recent.indexOf(item.prompt), used=inRound.has(item.prompt);
        if(!used&&age<0)return item;
        // A finite bank may cycle, but prefer an older or not-yet-saved example over the last question.
        const score=(item.prompt===recent[0]||item.prompt===previous?.prompt?-64:0)+(used?0:16)+(age<0?8:age);
        if(score>best){fallback=item;best=score;}
      } catch {
        // A bad generator does not block other questions.
      }
    }
    return fallback;
  }
  function addTask(reset = false) {
    const item = newTask(tasks.at(-1));
    if (!item) return false;
    if (reset) { tasks = []; state = []; }
    position = tasks.length;
    tasks.push(item);
    rememberPrompt(item.prompt);
    state.push(attempt());
    return true;
  }
  const normal = s => String(s).normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-CA');
  function numerical(raw) {
    const s = raw.trim().replace(/\u2212/g, '-').replace(/\s*°\s*$/, '').trim();
    const p = s.match(/^([-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?)(?:\s*\/\s*([-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?))?$/i);
    return p ? Number(p[1]) / (p[2] == null ? 1 : Number(p[2])) : NaN;
  }
  function updateFeedback() {
    feedback.dataset.kind = state[position].status;
    feedback.textContent = state[position].message;
    const n = state.filter(q => q.status === 'right').length;
    progress.textContent = 'Problem ' + (position + 1) + ' · ' + n + ' correct';
  }
  function roundedTask(t) {
    return typeof t.answer === 'number' && !Array.isArray(t.choices)
      && globalThis.FPLAnswerRounding?.supports(t.decimalPlaces);
  }
  function answerText(t) {
    if (Array.isArray(t.choices)) return t.choices[t.answer];
    return roundedTask(t) ? FPLAnswerRounding.format(t.answer, t.decimalPlaces) : t.answer;
  }
  function roundingHint(places) {
    return places === 0 ? 'Round the final answer to the nearest whole number.'
      : places === 1 ? 'Round the final answer to one decimal place.'
      : 'Round the final answer to ' + places + ' decimal places.';
  }
  function showWork() {
    const t = tasks[position];
    const value = answerText(t);
    explanation.textContent = !reveal.open ? '' : 'Answer: ' + value + (t.explanation ? '\n' + t.explanation : '');
  }
  function render(moveFocus = true) {
    const t = tasks[position], s = state[position];
    reveal.open = false;
    updateCoordinateVisibility();
    explanation.textContent = '';
    prompt.textContent = t.prompt;
    drawAssignedFigure(t,false);
    formula.hidden = !t.formula;
    formula.replaceChildren();
    if (t.formula) formula.append(el('strong', 'Formula: '), document.createTextNode(t.formula));
    fields.replaceChildren();
    if (Array.isArray(t.choices)) {
      const group = el('fieldset');
      group.append(el('legend', 'Choose an answer'));
      t.choices.forEach((label, i) => {
        const option = el('input', null, { type: 'radio', name: 'answer', value: String(i) });
        option.checked = s.value === String(i);
        const row = el('label', null, { class: 'choice' });
        row.append(option, document.createTextNode(label));
        group.append(row);
      });
      fields.append(group);
    } else {
      const numeric = typeof t.answer === 'number';
      const label = el('label', numeric ? 'Enter your answer as a number' : 'Type your answer', { for: 'fplq-answer' });
      const input = el('input', null, { type: 'text', id: 'fplq-answer', name: 'answer', autocomplete: 'off' });
      input.value = s.value;
      fields.append(label, input);
      if(numeric){
        const help=el('p','Leave out units. A fraction such as 7/2 is fine. ' + (roundedTask(t) ? roundingHint(t.decimalPlaces) : t.tolerance === 0 ? 'Give the exact value.' : 'If rounding is needed, follow the question; otherwise round to the nearest hundredth.'),{class:'quiet',id:'fplq-answer-help'});
        input.setAttribute('aria-describedby',help.id);
        fields.append(help);
      }
    }
    prev.disabled = position === 0;
    next.disabled = position === tasks.length - 1;
    updateFeedback();
    if (moveFocus) prompt.focus();
  }
  form.addEventListener('input', () => {
    state[position].value = new FormData(form).get('answer') ?? '';
    state[position].status = '';
    state[position].message = '';
    updateFeedback();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const t = tasks[position], s = state[position], raw = new FormData(form).get('answer') ?? '';
    const value = raw.trim();
    s.value = raw;
    let correct = false, message;
    if (!value) message = Array.isArray(t.choices) ? 'Choose one answer before checking.' : 'Type an answer before checking.';
    else if (Array.isArray(t.choices)) correct = Number(value) === t.answer;
    else if (typeof t.answer === 'number') {
      const guess = numerical(value);
      if (!Number.isFinite(guess)) message = 'Enter a number, such as 3.5 or 7/2.';
      else if (roundedTask(t)) correct = FPLAnswerRounding.matches(guess, t.answer, t.decimalPlaces);
      else {
        const tol = typeof t.tolerance === 'number' && t.tolerance >= 0 ? t.tolerance : .005;
        correct = Math.abs(guess - t.answer) <= tol + 8 * Number.EPSILON * Math.max(Math.abs(t.answer), Math.abs(guess), 1);
      }
    } else correct = [t.answer, ...(t.aliases ?? [])].some(candidate => normal(candidate) === normal(value));
    if(reveal.open&&!panel.hidden&&!host.hidden&&(!firstCheckOnly||!s.reportChecked))s.solutionRevealed=true;
    if(!message)globalThis.FPLTrackCheck?.('quiz',t,correct,{prompt:t.prompt+(t.choices?'\nOptions: '+t.choices.join(' / '):''),formula:t.formula||'',answer:t.choices?t.choices[Number(value)]:typeof t.answer==='number'?value:correct?String(t.answer):'[Free text not retained]',correctAnswer:answerText(t),solution:t.explanation,solutionRevealed:!!s.solutionRevealed,diagram:reportDiagram(t)});
    if(!message)s.reportChecked=true;
    s.status = correct ? 'right' : 'retry';
    s.message = message || (correct ? 'Correct.' : (t.formula ? 'Not quite. Try again using the formula above.' : 'Not quite. Try again.'));
    updateFeedback();
  });
  reveal.addEventListener('toggle',()=>{if(reveal.open&&!panel.hidden&&!host.hidden&&(!firstCheckOnly||!state[position].reportChecked))state[position].solutionRevealed=true;showWork();drawAssignedFigure(tasks[position],reveal.open);updateCoordinateVisibility();});
  prev.addEventListener('click', () => { if (position > 0) { position--; render(); useQuizGraph(); } });
  next.addEventListener('click', () => { if (position < tasks.length - 1) { position++; render(); useQuizGraph(); } });
  generate.addEventListener('click', () => { if (addTask()) { render(); useQuizGraph(); } });
  restart.addEventListener('click', () => { if (addTask(true)) { render(); useQuizGraph(); } });

  function supplementalDiagram(t){
    const g=t.reportGeometry;
    if(!g)return;
    const line=(points,role='outline',closed=false)=>({points,role,closed});
    if(g.type==='poly'){
      const evaluate=x=>g.coefficients.reduceRight((sum,c)=>sum*x+c,0);
      return globalThis.FPLReportCurve?.({evaluate,points:g.xs.map(x=>[x,evaluate(x)])});
    }
    if(g.type==='circle'){
      const theta=g.degrees*Math.PI/180,p=[Math.cos(theta)*120,-Math.sin(theta)*120], circle=Array.from({length:96},(_,i)=>[120*Math.cos(i*Math.PI/48),120*Math.sin(i*Math.PI/48)]);
      return {kind:'chart',paths:[line([[-144,0],[144,0]]),line([[0,-144],[0,144]]),line(circle,'outline',true),line([[0,0],p],'accent'),line(Array.from({length:12},(_,i)=>[p[0]+4*Math.cos(i*Math.PI/6),p[1]+4*Math.sin(i*Math.PI/6)]),'accent',true)],labels:[{x:151,y:0,text:'x'},{x:0,y:-152,text:'y'},{x:p[0]*.49+(Math.sin(theta)>=0?13:-13),y:p[1]*.49-14,text:'θ'},{x:0,y:170,text:String(g.degrees)+'°'}]};
    }
    if(g.type==='pascal'){
      const choose=(n,k)=>{let c=1;for(let j=1;j<=k;j++)c=c*(n+1-j)/j;return Math.round(c);}, paths=[],labels=[];
      const middle=g.column-g.row/2;
      for(let n=Math.max(0,g.row-1);n<=g.row+1;n++){
        const y=(n-g.row)*52;
        labels.push({x:-212,y,text:'Row '+n});
        const shown=Array.from({length:n+1},(_,k)=>k).filter(k=>Math.abs(k-n/2-middle)<=2);
        for(const k of shown){
          const x=(k-n/2-middle)*70;
          const selected=n===g.row&&k===g.column;
          if(selected) paths.push(line([[x-30,y-19],[x+30,y-19],[x+30,y+19],[x-30,y+19]],'accent',true));
          labels.push({x,y,text:String(choose(n,k))});
        }
        if(shown[0]>0)labels.push({x:-174,y,text:'…'});
        if(shown.at(-1)<n)labels.push({x:174,y,text:'…'});
      }
      return {kind:'chart',paths,labels};
    }
  }

  function reportDiagram(t){
    try{
      return t.diagram??(key==="plate-interactions-lab"?globalThis.FPLCaptureReportFigure?.("plate-scene","figure"):key==='linear-systems'?globalThis.FPLLinearReportGraph?.(t.graph):globalThis.FPLQuizReportDiagram?.(t)??supplementalDiagram(t));
    }catch{return undefined;}
  }
  let restoreExplore=null;
  function useQuizGraph() {
    const graph = tasks[position]?.graph;
    if (!Array.isArray(graph)) return;
    const set=(id,value)=>{const input=document.getElementById(id);if(!input)return;input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));};
    const submit=id=>document.getElementById(id)?.requestSubmit();
    if(key==='linear-systems'){set('eq1',graph[0]);set('eq2',graph[1]);document.getElementById('fit')?.click();}
    else if(key==='quadratics'){set('expr',graph[0]);submit('equation');document.getElementById('fit')?.click();}
    else if(key==='exponential-functions'){set('equation',graph[0]);submit('typed');document.getElementById('fit')?.click();}
    else if(key==='absolute-value'){set('entry',graph[0]);document.getElementById('apply')?.click();document.getElementById('fit')?.click();}
    else if(key==='function-explorer'){set('source',graph[0]);submit('function-form');document.getElementById('fit')?.click();}
  }
  function openQuiz(focus){
    if (!panel.hidden) { if(focus)prompt.focus(); return; }
    if (!tasks.length && !addTask()) return;
    restoreExplore=globalThis.FPLCaptureExploreRestore?.()||null;
    mountNumber(); render(false); host.hidden=false; panel.hidden=false; updateCoordinateVisibility(); launch.setAttribute('aria-expanded','true'); explore.setAttribute('aria-pressed','false');
    useQuizGraph(); placeQuiz(); if(focus)prompt.focus();
  }
  function closeQuiz(){
    if(panel.hidden)return;
    panel.hidden=true; host.hidden=true; updateCoordinateVisibility(); restoreReferences();
    const restore=restoreExplore;restoreExplore=null;restore?.();
    launch.setAttribute('aria-expanded','false'); explore.setAttribute('aria-pressed','true'); explore.focus({preventScroll:true});
  }
  launch.addEventListener('click',()=>openQuiz(true));
  for(const b of [explore,hideQuiz])b.addEventListener('click',closeQuiz);
  close.addEventListener('click',event=>{
    if(!localTools){tools.focus({preventScroll:true});return;}
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    localTools.focus({preventScroll:true});
    localTools.scrollIntoView({block:'start'});
  });
  if(iroc && !startInQuiz)updateCoordinateVisibility();
  if(startInQuiz){
    if(document.readyState==='complete')openQuiz(false);
    else document.addEventListener('DOMContentLoaded',()=>openQuiz(false),{once:true});
  }
})();
