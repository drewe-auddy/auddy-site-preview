'use strict';
function initAnswers(signal) {
  const form = document.querySelector('.auddy-answer-search');
  if (!form) return;
  const input = form.querySelector('input');
  const clear = form.querySelector('.auddy-clear-search');
  const empty = document.querySelector('.auddy-no-results');
  const status = document.querySelector('.auddy-search-feedback');
  const groups = Array.from(document.querySelectorAll('.auddy-answer-group'));
  const items = Array.from(document.querySelectorAll('.auddy-answer-item'));
  const normalise = (value) =>
    value
      .toLowerCase()
      .replace(/’/g, "'")
      .replace(/[^a-z0-9%]+/g, ' ')
      .trim();
  const content = items.map((item) =>
    normalise(
      [
        item.closest('section').querySelector('h2').textContent,
        item.querySelector('h3').textContent,
        item.querySelector('p').textContent,
        item.dataset.terms,
        item.querySelector('.auddy-links').innerText,
      ].join(' '),
    ),
  );
  const skip = new Set([
    'the',
    'to',
    'a',
    'an',
    'can',
    'my',
    'do',
    'it',
    'how',
    'is',
    'i',
    'and',
    'we',
    'of',
    'does',
    'auddy',
    'your',
    'our',
    'for',
    'on',
    'what',
    'in',
    'much',
    'who',
    'about',
    'will',
    'that',
    'me',
    'you',
    'there',
    's',
  ]);
  function apply() {
    const query = normalise(input.value);
    let parts = query.split(' ').filter((w) => w && !skip.has(w));
    if (query.includes('how much') && (!parts.length || parts.join(' ') === 'podcast')) parts = ['cost'];
    if (query.includes('who listened')) parts = ['listened'];
    if (/host ?read/.test(query)) parts = ['host', 'read'];
    if (query.includes('private hosting')) parts = ['private', 'hosting'];
    if (query.includes('how much') && query.includes('cost')) parts = ['cost'];
    const terms = parts.length ? parts : query ? [query] : [];
    const phrase = terms.join(' ');
    // When a phrase occurs in a question, show those matches without tangential results.
    const direct = items.map((item) => normalise(item.querySelector('h3').textContent).includes(phrase));
    const exact = terms.length > 1 && direct.some(Boolean);
    let count = 0;
    items.forEach((item, i) => {
      const words = content[i].split(' ');
      item.hidden = exact
        ? !direct[i]
        : !terms.every((term) => {
            const stem = term.length > 4 && term.endsWith('s') ? term.slice(0, -1) : term;
            return words.some((word) => word === term || (stem.length > 2 && word.startsWith(stem)));
          });
      if (!item.hidden) count++;
    });
    groups.forEach((group) => {
      group.hidden = !group.querySelector('.auddy-answer-item:not([hidden])');
    });
    empty.hidden = count > 0;
    clear.hidden = !input.value;
    document
      .querySelector('.auddy-answer-layout')
      .classList.toggle('auddy-filtering', Boolean(input.value.trim()));
    status.textContent = query ? count + ' of ' + items.length + ' answers' : '';
  }
  function reset() {
    input.value = '';
    apply();
  }
  function startOver() {
    reset();
    input.focus();
  }
  form.hidden = false;
  input.addEventListener('input', apply);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result =
      document.querySelector('.auddy-answer-item:not([hidden]) h3 :is(a,button)') ||
      empty.querySelector('.auddy-all-answers');
    result.focus({ preventScroll: true });
    result.closest('article,.auddy-no-results').scrollIntoView({ block: 'start' });
  });
  clear.addEventListener('click', startOver);
  empty.querySelector('button').addEventListener('click', startOver);
  document.querySelector('.auddy-answer-side nav').addEventListener(
    'click',
    (e) => {
      if (e.target.closest('a')) reset();
    },
    true,
  );
  window.addEventListener(
    'hashchange',
    () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.closest('[hidden]')) {
        reset();
        target.scrollIntoView();
      }
    },
    { signal },
  );
  apply();
}
