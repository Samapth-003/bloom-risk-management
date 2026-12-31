const test = require("node:test"),
  assert = require("node:assert/strict");
const m = require("./index"),
  { run } = m,
  x = require("./example.json");
const bars = (a) =>
  a
    .map((price, i) => ({
      entity: "IN-0001",
      at: "2026-12-" + (10 + i) + "T10:00:00Z",
      price,
    }))
    .reverse();

test("independent example produces records", () => {
  const r = run(x);
  assert.ok(r.records.length > 0);
  assert.ok(Object.keys(r.summary).length);
});
test("deterministic without mutating input", () => {
  const copy = structuredClone(x);
  assert.deepEqual(run(x), run(x));
  assert.deepEqual(x, copy);
});
test("rejects missing input", () => {
  assert.throws(() => run(null));
  assert.throws(() => run({}));
});
test("drawdown uses prior high water mark", () => {
  const s = run({
    ...x,
    positions: x.positions.slice(0, 1),
    quotes: bars([80, 100, 75]),
  }).summary;
  assert.equal(s.maxDrawdownPct, -25);
  assert.ok(Math.abs(s.dailyStdDevPct - 50 / Math.sqrt(2)) < 1e-7);
});
test("edge cases", async () => {
  assert.throws(() => run({ ...x, quotes: bars([1]) }));
  assert.throws(() => run({ ...x, positions: [] }));
});
