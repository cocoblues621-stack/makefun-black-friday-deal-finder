// The deal finder: every deal and a page for each, on hash routes. The deals are in data.js,
// so the site needs no network to show them; each deal links out to its store.
//
//   #/            the board, with search, category / store filters, sorting and a
//                 "real deals only" toggle (the filters live in the query string,
//                 so a filtered view has an address of its own: #/?category=TV)
//   #/deal/<id>   one deal, with its full check record
//
// window.__shotReady is false while a page renders and true once it is on screen, so a
// screenshot script knows when to capture.

import { deals } from './data.js';
import { deal, filterDeals, list, missing, rows } from './views.js';

const app = document.getElementById('app');

function readFilters() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  return {
    query: q.get('q') || '',
    category: q.get('category') || '',
    store: q.get('store') || '',
    sort: q.get('sort') || 'discount',
    realOnly: q.get('real') === '1',
  };
}

function writeFilters(f, replace) {
  const q = new URLSearchParams();
  if (f.query) q.set('q', f.query);
  if (f.category) q.set('category', f.category);
  if (f.store) q.set('store', f.store);
  if (f.sort && f.sort !== 'discount') q.set('sort', f.sort);
  if (f.realOnly) q.set('real', '1');
  const s = q.toString();
  const url = s ? `#/?${s}` : '#/';
  if (replace) history.replaceState(null, '', url);
  else location.hash = url;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Checked Deals — Black Friday Finder`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    const f = readFilters();
    document.title = 'Checked Deals — Black Friday Finder';
    app.innerHTML = list(deals, f);
    const form = app.querySelector('#controls');
    const shown = app.querySelector('#deals');
    const count = app.querySelector('#count');
    const paint = () => {
      const now = readFilters();
      shown.innerHTML = rows(deals, now);
      const n = filterDeals(deals, now).length;
      count.textContent = `${n} of ${deals.length} deals shown`;
    };
    paint();
    form.addEventListener('input', () => {
      const data = new FormData(form);
      writeFilters({
        query: data.get('q') || '',
        category: data.get('category') || '',
        store: data.get('store') || '',
        sort: data.get('sort') || 'discount',
        realOnly: data.get('realOnly') === 'on',
      }, true);
      paint();
    });
    form.addEventListener('submit', (e) => e.preventDefault());
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
