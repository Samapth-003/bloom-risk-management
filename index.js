// The same pure function runs in Node and the integrated Bloom dashboard.
(function () {
  "use strict";
  const metadata = {
    id: "08",
    name: "Risk Management",
    title: "Historical risk",
    repository: "bloom-risk-management",
    dependencies: ["01", "07"],
    inputs: ["quotes", "positions"],
    description:
      "Reconstruct fixed quantities on shared observation dates. Measure peak-to-trough drawdown, sample deviation of daily returns and the largest final weight. No annualization or forecast.",
  };
  function requireValue(ok, message) {
    if (!ok) throw new TypeError(message);
  }
  function rows(value, label) {
    requireValue(
      Array.isArray(value) &&
        value.every((x) => x && typeof x === "object" && !Array.isArray(x)),
      label + " must be an array of records",
    );
    return value;
  }
  function number(x, label, min = -Infinity) {
    requireValue(Number.isFinite(x) && x >= min, "Invalid " + label);
    return x;
  }
  function at(x) {
    const ms = Date.parse(x);
    requireValue(
      typeof x === "string" &&
        /(Z|[+-]\d\d:\d\d)$/.test(x) &&
        Number.isFinite(ms),
      "Use timestamps with a timezone",
    );
    return ms;
  }
  function day(x) {
    return new Date(at(x) + 19800000).toISOString().slice(0, 10);
  }
  function closes(quotes) {
    const byEntity = new Map();
    for (const r of rows(quotes, "quotes")) {
      requireValue(
        typeof r.entity === "string" && r.entity.length,
        "Missing quote identifier",
      );
      number(r.price, "price", Number.MIN_VALUE);
      const d = day(r.at);
      if (!byEntity.has(r.entity)) byEntity.set(r.entity, new Map());
      const series = byEntity.get(r.entity),
        prior = series.get(d);
      if (!prior || at(prior.at) < at(r.at)) series.set(d, r);
    }
    return new Map(
      [...byEntity].map(([id, s]) => [
        id,
        [...s.values()].sort((a, b) => at(a.at) - at(b.at)),
      ]),
    );
  }

  function run(data) {
    requireValue(
      data && typeof data === "object" && !Array.isArray(data),
      "Expected an input object",
    );
    const all = closes(data.quotes),
      positions = rows(data.positions, "positions");
    requireValue(
      positions.length &&
        new Set(positions.map((x) => x.entity)).size === positions.length,
      "Provide distinct positions from module 07",
    );
    const legs = positions.map(
      ({ entity, quantity }) =>
        new Map(
          (all.get(entity) || []).map((q) => [
            day(q.at),
            q.price * number(quantity, "quantity", Number.MIN_VALUE),
          ]),
        ),
    );
    const dates = [...legs[0].keys()].filter((d) =>
      legs.every((s) => s.has(d)),
    );
    requireValue(dates.length >= 2, "Need at least two shared sessions");
    let peak = 0,
      worst = 0,
      last = null,
      mean = 0,
      m2 = 0,
      largest = 0;
    const records = dates.map((date, i) => {
      const values = legs.map((s) => s.get(date)),
        value = values.reduce((a, b) => a + b, 0);
      peak = Math.max(peak, value);
      const drawdownPct = 100 * (value / peak - 1),
        returnPct = last === null ? null : 100 * (value / last - 1);
      worst = Math.min(worst, drawdownPct);
      largest = (100 * Math.max(...values)) / value;
      if (i) {
        let diff = returnPct - mean;
        mean += diff / i;
        m2 += diff * (returnPct - mean);
      }
      last = value;
      return { date, valueINR: value, returnPct, drawdownPct };
    });
    return {
      summary: {
        sessions: dates.length,
        maxDrawdownPct: worst,
        dailyStdDevPct:
          dates.length > 2 ? Math.sqrt(m2 / (dates.length - 2)) : null,
        largestWeightPct: largest,
      },
      records,
    };
  }

  const api = Object.freeze({ ...metadata, run });
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.BloomModules ??= {})[metadata.id] = api;
})();
