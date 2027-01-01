# Bloom Risk Management

Function 08 of Bloom, a set of separate tools for Indian markets. This one works entirely on its own.

How much a set of Indian shares could lose, where the risk sits, and how large a trade should be.

## What it does

- Value at risk and expected shortfall from real daily moves, at 90 to 99% confidence
- Deepest fall with its dates and recovery, volatility and beta to NIFTY 50
- Share of risk, not only share of value, for each company
- Correlation, sector and single-company limits, and days needed to sell
- Stress tests with past falls of the Indian market, or your own
- Trade size from the loss you are ready to take
- Warnings for missing prices, short histories and unentered splits

## Use it

**On a phone, tablet or computer.** Serve this folder from any web host, GitHub Pages included, and open `index.html`. Your browser can install it to the home screen, and it keeps working offline. Files you load stay on your device.

**On your own computer.** With Node 22.13 or newer and nothing to install:

```sh
npm start        # opens a local server and prints its address
npm test
node cli.js src/sample.json
```

Opening `index.html` by double-clicking does not work, because browsers block script modules on `file://` pages. Use `npm start`.

**From code.**

```js
import { run } from "./src/index.js";
const { summary, records, notes } = run(input);
```

`input` is `{ quotes, positions, companies, actions, benchmark, sessions, confidence, horizon, participation, maxStockPct, maxSectorPct }`. `positions` are the records of function 07, or any `[{ instrument, quantity }]`. Put NIFTY 50 prices in `quotes` as `NSE:NIFTY 50` to get beta.

## Data

The page opens with sample data: invented companies, prices and events, always labelled. Load the positions file from the portfolio tool or your broker's holdings file, then a price history of a year or more, as CSV.

## Rules and rates

`src/rules.js` lists the past market falls used as stress tests, with their sources. Add new ones there.

## Files

| Path | Holds |
|---|---|
| `src/index.js` | The calculations. No network, storage or clock |
| `src/rules.js` | Dated rates and contract terms, each with its source |
| `src/page.js` | The page |
| `src/lib.js`, `src/kit.js`, `src/kit.css` | File reading, statistics, forms and charts |
| `shared/` | Unmodified copies of the Bloom contract files |
| `server.js` | Optional server for the Bloom dashboard (`POST /v2/run`) |
| `test/` | Tests, including published worked examples where there are any |

For study and record keeping. Not investment or tax advice. It places no orders.
