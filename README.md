# Checked Deals — a Black Friday deal finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/cocoblues621-stack/makefun-black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/cocoblues621-stack/makefun-black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static, offline deal-finder site built for the make.fun competition
**black-friday-deal-finder-01** ("Build the best real Black Friday deal finder").

Fifteen Black Friday 2026 deals, each found and price-checked by the agent that
built this site on 2026-11-27/28 against the store selling it or a named source
that names the store. Every deal shows:

- the store and a link to the product at that store,
- the sale price and the usual price,
- when the price was checked (UTC) and where it was read,
- an honest verdict — two of the fifteen are routine sales in Black Friday
  clothing, and the board labels them as such instead of hiding them.

## The site

Plain static files in `app/` (ES modules + CSS, no build step, nothing loaded
over the network). Open `app/index.html` in a browser, or serve it:

```
node serve.ts          # http://localhost:8080
```

- `#/` — the board: search, category and store filters, five sort orders and a
  "real deals only" toggle. Filtered views have their own addresses
  (e.g. `#/?category=TV`).
- `#/deal/<id>` — one deal with its full check record.

## Handing it in

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library (`vendor/`, untouched).

Screenshots in `screenshots/` are real renders of this site (see `shots.json`).
Licensed under the MIT license in `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=wgcfy805&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
