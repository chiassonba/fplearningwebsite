
(() => {
  'use strict';
  const key = document.currentScript?.dataset.quiz;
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
    'button{color:#f4f8ff;background:#0b1729;border:1px solid #6683a5;border-radius:.55rem;padding:.5rem .8rem;min-height:44px}button:hover{border-color:#8be9cf}button:disabled{opacity:.55;cursor:default}',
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
  const launch = btn('Quiz mode');
  launch.setAttribute('aria-expanded','false');
  launch.id = 'launch';

  const panel = el('section', null, { id: 'quiz', 'aria-labelledby': 'quiz-title', hidden: '' });
  const heading = el('h2', 'QUIZ', { id: 'quiz-title' });
  const close = el('a', 'Back to lab tools', {href:'#fplq-lab-tools', class:'jump'});
  const top = el('div', null, { class: 'row top' });
  const hideQuiz = btn('Hide quiz');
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
  const given = el('div'), response = el('div');
  given.append(progress, prompt, formula); response.append(form, reveal); work.append(given, response);
  const note = el('p', 'Use the lab tools, then check your answer here. Reference material is below or beside the quiz.', { class: 'quiet tools-note' });
  panel.append(top, note, work, bottom); shadow.append(style, panel);
  const header = document.querySelector('main header, body > header, main > .hero');
  const primary = document.querySelector('main');
  const navHost = el('div');
  const nav = navHost.attachShadow({mode:'open'});
  nav.append(el('style', ':host{display:block;margin:.5rem 0 1rem}button{display:inline-block;border:0;cursor:pointer;color:#062821;background:#8be9cf;border-radius:.5rem;padding:.45rem .75rem;text-decoration:none;font-weight:750;font:700 1rem/1.4 system-ui}button:focus-visible{outline:3px solid #fbd279;outline-offset:3px}'), el('link',null,{rel:'stylesheet',href:'./fplab-assets/applet-toolbar.css?v=2'}), launch);
  if (header) header.after(navHost);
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
      "#triangle"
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
      ".plot"
    ],
    "twin-prime-gaps": [
      "figure.figure"
    ],
    "ulam-spiral": [
      "canvas#map"
    ],
    "vector-basics": [
      "#construction"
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
    "trigonometry-unit-circle": [
      "#compare-heading"
    ],
    "vector-basics": [
      "#measures-title"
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
    const visual = (visuals[key] || []).map(selector => selector.startsWith('@')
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
    explanation.textContent = '';
    prompt.textContent = t.prompt;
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
      const label = el('label', 'Your answer', { for: 'fplq-answer' });
      const input = el('input', null, { type: 'text', id: 'fplq-answer', name: 'answer', autocomplete: 'off' });
      input.value = s.value;
      fields.append(label, input);
      if (roundedTask(t)) {
        const help = el('p', roundingHint(t.decimalPlaces), {class:'quiet',id:'fplq-answer-help'});
        input.setAttribute('aria-describedby', help.id);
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
    if (!value) message = 'Enter or select an answer first.';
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
    if(reveal.open&&!panel.hidden&&!host.hidden)s.solutionRevealed=true;
    if(!message)globalThis.FPLTrackCheck?.('quiz',t.prompt,correct,{prompt:t.prompt+(t.choices?'\nOptions: '+t.choices.join(' / '):''),formula:t.formula||'',answer:t.choices?t.choices[Number(value)]:typeof t.answer==='number'?value:correct?String(t.answer):'[Free text not retained]',correctAnswer:answerText(t),solution:t.explanation,solutionRevealed:!!s.solutionRevealed});
    s.status = correct ? 'right' : 'retry';
    s.message = message || (correct ? 'Correct.' : (t.formula ? 'Not quite. Try again using the formula above.' : 'Not quite. Try again.'));
    updateFeedback();
  });
  reveal.addEventListener('toggle',()=>{if(reveal.open&&!panel.hidden&&!host.hidden)state[position].solutionRevealed=true;showWork();});
  prev.addEventListener('click', () => { if (position > 0) { position--; render(); useQuizGraph(); } });
  next.addEventListener('click', () => { if (position < tasks.length - 1) { position++; render(); useQuizGraph(); } });
  generate.addEventListener('click', () => { if (addTask()) { render(); useQuizGraph(); } });
  restart.addEventListener('click', () => { if (addTask(true)) { render(); useQuizGraph(); } });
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
  launch.addEventListener('click',()=>{
    if (!panel.hidden) { prompt.focus(); return; }
    if (!tasks.length && !addTask()) return;
    render(false); host.hidden=false; panel.hidden=false; launch.setAttribute('aria-expanded','true');
    useQuizGraph(); placeQuiz(); prompt.focus();
  });
  hideQuiz.addEventListener('click',()=>{panel.hidden=true; host.hidden=true; restoreReferences(); launch.setAttribute('aria-expanded','false'); launch.focus();});
  close.addEventListener('click',()=>tools.focus({preventScroll:true}));
  // Quiz content becomes visible only when selected; Explore is never blocked.
})();
