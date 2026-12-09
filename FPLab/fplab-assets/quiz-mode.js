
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
  const host = el('div', null, { id: 'fplq-host' });
  const shadow = host.attachShadow({ mode: 'open' });
  const style = el('style', [
    ':host{all:initial;color-scheme:dark;font:1rem/1.52 system-ui,sans-serif;color:#f4f8ff}',
    '*{box-sizing:border-box}button,input,summary{font:inherit}button,summary{cursor:pointer}',
    ':focus-visible{outline:3px solid #fbd279;outline-offset:3px}',
    'button{color:#f4f8ff;background:#0b1729;border:1px solid #6683a5;border-radius:.55rem;padding:.5rem .8rem;min-height:44px}button:hover{border-color:#8be9cf}button:disabled{opacity:.55;cursor:default}',
    '#launch,.primary{color:#062821;background:#8be9cf;border-color:#8be9cf;font-weight:750}',
    '#launch{position:fixed;z-index:800;bottom:max(.75rem,env(safe-area-inset-bottom));right:max(.75rem,env(safe-area-inset-right));box-shadow:0 4px 14px #0007}',
    'dialog{color:#f4f8ff;background:#152437;border:1px solid #6683a5;border-radius:1rem;width:min(44rem,calc(100% - 1.5rem));max-height:calc(100% - 1.5rem);padding:clamp(.85rem,4vw,1.65rem);overflow:auto}',
    'dialog::backdrop{background:#060e1bd5}h2,h3,p{margin:.25rem 0 .65rem}h2{font-size:1.5rem}h3{font-size:1.15rem;overflow-wrap:anywhere}',
    '.row{display:flex;align-items:center;flex-wrap:wrap;gap:.5rem .75rem}.top{justify-content:space-between}.quiet{color:#c2d2e4;font-size:.91rem}',
    '.formula,details{background:#0d1b2e;border:1px solid #465e7c;border-radius:.55rem;padding:.65rem .75rem;overflow-wrap:anywhere}',
    '.formula{border-left:3px solid #8be9cf;white-space:pre-line}.formula strong{color:#8be9cf}details{margin:.6rem 0 1rem}summary{min-height:32px;font-weight:700}details p{white-space:pre-line}',
    'fieldset{min-width:0;border:0;margin:.3rem 0;padding:0}legend{margin-bottom:.35rem;font-weight:700}.choice{display:flex;align-items:center;min-height:44px;padding:.3rem .45rem;gap:.55rem;cursor:pointer}',
    'input{accent-color:#8be9cf}input[type=text]{display:block;width:min(100%,24rem);margin:.35rem 0 .65rem;padding:.55rem;color:inherit;background:#0b1729;border:1px solid #6683a5;border-radius:.4rem;min-height:44px}',
    '#feedback{min-height:1.5em;margin:.45rem 0;color:#c2d2e4}#feedback[data-kind=right]{color:#8be9cf}#feedback[data-kind=retry]{color:#fbd279}',
    '[hidden]{display:none!important}'
  ].join('\n'));
  const launch = btn('Quiz mode');
  launch.id = 'launch';
  launch.setAttribute('aria-haspopup', 'dialog');
  launch.setAttribute('aria-controls', 'quiz');
  const modal = el('dialog', null, { id: 'quiz', 'aria-labelledby': 'quiz-title' });
  const heading = el('h2', 'Quiz mode', { id: 'quiz-title' });
  const close = btn('Back to lab');
  const top = el('div', null, { class: 'row top' });
  top.append(heading, close);
  const progress = el('p', null, { class: 'quiet' });
  const prompt = el('h3', null, { id: 'question', tabindex: '-1' });
  const formula = el('p', null, { class: 'formula' });
  const form = el('form', null, { 'aria-labelledby': 'question', novalidate: '' });
  const fields = el('div');
  const submit = el('button', 'Check answer', { type: 'submit', class: 'primary' });
  const feedback = el('p', null, { id: 'feedback', role: 'status' });
  form.append(fields, submit, feedback);
  const reveal = el('details');
  const summary = el('summary', 'Show worked answer');
  const explanation = el('p');
  reveal.append(summary, explanation);
  const prev = btn('Previous');
  const next = btn('Next saved');
  const generate = btn('New problem', 'primary');
  const restart = btn('Restart');
  const bottom = el('nav', null, { class: 'row', 'aria-label': 'Quiz questions' });
  bottom.append(generate, prev, next, restart);
  modal.append(top, progress, prompt, formula, form, reveal, bottom);
  shadow.append(style, launch, modal);
  document.body.append(host);

  let position = 0;
  let tasks = [], state = [];
  const attempt = () => ({ value: '', status: '', message: '' });
  function newTask(previous = null) {
    const indices = templates.map((_, i) => i);
    // Pick an alternate factory first; retry if factories overlap.
    const alternatives = indices.filter(i => i !== previous?.source);
    let fallback;
    for (let n = 0; n < 96; n++) {
      const pool = n < 24 && alternatives.length ? alternatives : indices;
      const index = pool[Math.floor(Math.random() * pool.length)];
      try {
        const template = templates[index];
        const problem = typeof template === 'function' ? template() : template;
        if (!problem || typeof problem.prompt !== 'string' || problem.answer == null) continue;
        const item = { ...problem, source: index };
        if (!fallback) fallback = item;
        if (!tasks.some(t => t.prompt === item.prompt)) return item;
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
  function answerText(t) {
    return t.choices ? t.choices[t.answer] : t.answer;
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
      else {
        const tol = typeof t.tolerance === 'number' && t.tolerance >= 0 ? t.tolerance : .005;
        correct = Math.abs(guess - t.answer) <= tol + 8 * Number.EPSILON * Math.max(Math.abs(t.answer), Math.abs(guess), 1);
      }
    } else correct = [t.answer, ...(t.aliases ?? [])].some(candidate => normal(candidate) === normal(value));
    if(!message)globalThis.FPLTrackCheck?.('quiz',t.prompt,correct,{prompt:t.prompt+(t.choices?'\nOptions: '+t.choices.join(' / '):''),formula:t.formula||'',answer:t.choices?t.choices[Number(value)]:typeof t.answer==='number'?value:correct?String(t.answer):'[Free text not retained]',correctAnswer:answerText(t),solution:t.explanation});
    s.status = correct ? 'right' : 'retry';
    s.message = message || (correct ? 'Correct.' : (t.formula ? 'Not quite. Try again using the formula above.' : 'Not quite. Try again.'));
    updateFeedback();
  });
  reveal.addEventListener('toggle', showWork);
  prev.addEventListener('click', () => { if (position > 0) { position--; render(); } });
  next.addEventListener('click', () => { if (position < tasks.length - 1) { position++; render(); } });
  generate.addEventListener('click', () => { if (addTask()) render(); });
  restart.addEventListener('click', () => { if (addTask(true)) render(); });
  launch.addEventListener('click', () => {
    if (modal.open || (!tasks.length && !addTask())) return;
    render(false);
    modal.showModal();
    prompt.focus();
  });
  close.addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => { reveal.open = false; explanation.textContent = ''; launch.focus(); });
})();
