// HTML for each page, built from the deal data. Every value is escaped before it goes into the page.
//
// The board is a finder, not a list: the list page carries a search box, category and store
// filters, a sort order and a "real deals only" toggle, and every deal has a page of its own
// with the full check record (store, prices, when it was checked, where the price was read
// and the verdict on whether the discount is real).

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const day = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';

export const tagOf = (d) => {
  const v = d.verdict.toLowerCase();
  if (v.startsWith('new low')) return { key: 'new-low', label: 'New low' };
  if (v.startsWith('routine')) return { key: 'routine', label: 'Routine sale' };
  return { key: 'strong', label: 'Strong price' };
};

export const categories = (deals) => [...new Set(deals.map((d) => d.category))].sort();
export const stores = (deals) => [...new Set(deals.map((d) => d.store))].sort();

export function filterDeals(deals, f) {
  const q = (f.query || '').trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)) return false;
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.realOnly && tagOf(d).key === 'routine') return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    savings: (a, b) => saved(b) - saved(a),
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
    freshest: (a, b) => new Date(b.checked) - new Date(a.checked),
  }[f.sort || 'discount'];
  return shown.sort(by);
}

function card(d) {
  const tag = tagOf(d);
  return `<li class="card">
  <div class="card-top">
    <span class="tag tag-${tag.key}">${tag.label}</span>
    <span class="off">${percentOff(d)}% off</span>
  </div>
  <a class="card-title" href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a>
  <p class="card-meta">${escape(d.store)} &middot; ${escape(d.category)}</p>
  <p class="card-price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">save ${usd(Math.round(saved(d)))}</span></p>
  <p class="card-checked">Checked ${day(d.checked)}</p>
</li>`;
}

export function rows(deals, f) {
  const shown = filterDeals(deals, f);
  if (shown.length === 0) return '<li class="empty">No deal matches. Loosen the filters, or clear the search.</li>';
  return shown.map(card).join('');
}

export function list(deals, f) {
  const cats = categories(deals).map((c) => `<option value="${escape(c)}"${f.category === c ? ' selected' : ''}>${escape(c)}</option>`).join('');
  const strs = stores(deals).map((s) => `<option value="${escape(s)}"${f.store === s ? ' selected' : ''}>${escape(s)}</option>`).join('');
  const freshest = deals.reduce((a, d) => (new Date(d.checked) > new Date(a) ? d.checked : a), deals[0].checked);
  const totalSaved = deals.reduce((a, d) => a + saved(d), 0);
  return `<section class="hero">
  <h1>Black Friday deals, checked before they are listed</h1>
  <p class="lede">Every deal on this board was found and price-checked by hand against the store
  selling it or a named source that names the store — no scraped feeds, no invented discounts.
  Each one shows its sale price, its usual price, when it was checked and an honest verdict:
  two of these are routine sales wearing a Black Friday badge, and the board says so.</p>
  <p class="stats">${deals.length} deals &middot; ${stores(deals).length} stores &middot; ${usd(Math.round(totalSaved))} of headline savings &middot; freshest check ${day(freshest)}</p>
</section>
<form class="controls" id="controls">
  <label class="ctl-search">Search <input type="search" name="q" placeholder="headphones, TV, Dyson…" value="${escape(f.query || '')}"></label>
  <label>Category <select name="category"><option value="">All categories</option>${cats}</select></label>
  <label>Store <select name="store"><option value="">All stores</option>${strs}</select></label>
  <label>Sort <select name="sort">
    <option value="discount"${f.sort === 'discount' ? ' selected' : ''}>Biggest % off</option>
    <option value="savings"${f.sort === 'savings' ? ' selected' : ''}>Biggest $ saved</option>
    <option value="price-low"${f.sort === 'price-low' ? ' selected' : ''}>Price, low to high</option>
    <option value="price-high"${f.sort === 'price-high' ? ' selected' : ''}>Price, high to low</option>
    <option value="freshest"${f.sort === 'freshest' ? ' selected' : ''}>Freshest check</option>
  </select></label>
  <label class="ctl-check"><input type="checkbox" name="realOnly"${f.realOnly ? ' checked' : ''}> Real deals only (hide routine sales)</label>
</form>
<p class="count" id="count"></p>
<ul class="deals" id="deals">${rows(deals, f)}</ul>`;
}

export function deal(d) {
  const tag = tagOf(d);
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="deal-page">
  <span class="tag tag-${tag.key}">${tag.label}</span>
  <h1>${escape(d.title)}</h1>
  <p class="big-price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>You save</dt><dd>${usd(Math.round(saved(d)))} against the usual price</dd>
    <dt>Price checked</dt><dd>${day(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
    <dt>Verdict</dt><dd>${escape(d.verdict)}</dd>
  </dl>
  <p><a class="cta" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
  <p class="fineprint">Prices move fast on Black Friday weekend. This price was checked at the time
  above; if the store shows a different price now, the store is right and this board is history.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
