
'use strict';
(() => {
  const root = document.getElementById('root');
  if (!root) return;
  const page = document.documentElement;
  let expanded = false;

  function sync(button) {
    button.textContent = expanded ? 'Restore graph' : 'Expand graph';
    button.setAttribute('aria-pressed', String(expanded));
  }

  function mount() {
    const card = root.querySelector('#function-explorer .lab-investigation .lab-graph-card');
    if (!card || card.querySelector('.iroc-graph-size-toggle')) return;
    const toolbar = document.createElement('div');
    toolbar.className = 'iroc-graph-size-tools';
    const button = document.createElement('button');
    button.className = 'iroc-graph-size-toggle';
    button.type = 'button';
    if (!card.id) card.id = 'iroc-graph-size-region';
    button.setAttribute('aria-controls', card.id);
    sync(button);
    button.addEventListener('click', () => {
      expanded = !expanded;
      page.classList.toggle('iroc-graph-expanded', expanded);
      sync(button);
      // Keep the expanded or restored graph in view. Its interactive controls stay mounted.
      requestAnimationFrame(() => card.scrollIntoView({ block: 'start', behavior: 'instant' }));
    });
    toolbar.append(button);
    card.prepend(toolbar);
  }

  new MutationObserver(mount).observe(root, { childList: true, subtree: true });
  mount();
})();
