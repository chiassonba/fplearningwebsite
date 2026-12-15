// Shared grading rule for questions that explicitly ask for decimal places.
// Keep full precision through the calculation; format the final result once.
(() => {
  'use strict';
  const formatters = new Map(), significantFormatters = new Map();
  const supports = places => Number.isInteger(places) && places >= 0 && places <= 12;
  function format(value, places) {
    if (!Number.isFinite(value) || !supports(places)) return '';
    if (!formatters.has(places)) {
      formatters.set(places, new Intl.NumberFormat('en-CA', {
        useGrouping: false,
        minimumFractionDigits: places,
        maximumFractionDigits: places
      }));
    }
    const text = formatters.get(places).format(value);
    // A negative value that rounds to zero counts as the same answer as zero.
    return /^-0(?:\.0+)?$/.test(text) ? text.slice(1) : text;
  }
  function matches(input, exact, places) {
    const expected = format(exact, places);
    return expected !== '' && format(input, places) === expected;
  }
  function formatSignificant(value, figures) {
    if (!Number.isFinite(value) || !Number.isInteger(figures) || figures < 1 || figures > 12) return '';
    if (!significantFormatters.has(figures)) {
      significantFormatters.set(figures, new Intl.NumberFormat('en-CA', {
        useGrouping: false,
        minimumSignificantDigits: figures,
        maximumSignificantDigits: figures
      }));
    }
    return significantFormatters.get(figures).format(value === 0 ? 0 : value);
  }
  function matchesSignificant(input, exact, figures) {
    const expected = formatSignificant(exact, figures);
    return expected !== '' && formatSignificant(input, figures) === expected;
  }
  globalThis.FPLAnswerRounding = Object.freeze({ format, matches, supports, formatSignificant, matchesSignificant });
})();
