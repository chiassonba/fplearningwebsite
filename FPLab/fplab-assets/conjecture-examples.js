(() => {
  'use strict';
  const memory = new Map();
  // Remember only the example queue for this tab, never what was typed or submitted.
  function next(name, items, shown) {
    const key = 'fpl-conjecture-examples-v1:' + name;
    const source = [...new Set(items)];
    if (!source.length) return shown;
    const signature = JSON.stringify(source);
    let deck = memory.get(key);
    if (!deck) {
      try { deck = JSON.parse(sessionStorage.getItem(key)); } catch {}
    }
    if (!deck || deck.signature !== signature || !Array.isArray(deck.remaining)) {
      deck = {signature, remaining: [], last: null};
    }
    let remaining = [...new Set(deck.remaining.filter(item => source.includes(item)))];
    const previous = shown ?? deck.last;
    if (!remaining.some(item => item !== previous)) {
      // Defer the current card until at least one different card is shown.
      remaining = source.slice();
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
    }
    const i = remaining.findIndex(item => item !== previous);
    const value = remaining.splice(i < 0 ? 0 : i, 1)[0];
    const state = {signature, remaining, last: value};
    memory.set(key, state);
    try { sessionStorage.setItem(key, JSON.stringify(state)); } catch {}
    return value;
  }
  globalThis.FPLConjectureExamples = Object.freeze({next});
})();
