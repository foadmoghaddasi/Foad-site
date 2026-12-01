import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

// Use the existing TypeScript dependency, without adding a test runner or
// relying on Node's experimental native TypeScript loader.
const source = await readFile(new URL("../src/utils/fareAdjustment.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { fareDefaults, parseFareInput, validateFareSettings, buildFareTimeline, fareAtMinute, advanceFareSimulation } =
  await import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);

test("the example schedule reaches 160,000 at minute 8 and holds until expiry", () => {
  assert.deepEqual(buildFareTimeline(fareDefaults).map(({ minute, fare }) => [minute, fare]), [
    [0, 120000], [2, 130000], [4, 140000], [6, 150000], [8, 160000], [10, 160000],
  ]);
  assert.equal(buildFareTimeline(fareDefaults).at(-1).event, "expired");
});

test("an increase larger than the remaining allowance clamps to the cap and holds", () => {
  const settings = { ...fareDefaults, maximumFare: 135000 };
  const timeline = buildFareTimeline(settings);
  assert.deepEqual(timeline.map((entry) => entry.fare), [120000, 130000, 135000, 135000, 135000, 135000]);
  assert.equal(timeline[3].event, "hold");
  assert.equal(timeline.at(-1).minute, 10);
});

test("expiry wins over a coinciding adjustment, including short waits", () => {
  const settings = { ...fareDefaults, maximumWait: 4 };
  assert.deepEqual(buildFareTimeline(settings).map(({ minute, fare }) => [minute, fare]), [[0, 120000], [2, 130000], [4, 130000]]);
  assert.equal(fareAtMinute(settings, 99), 130000);
  assert.deepEqual(buildFareTimeline({ ...settings, maximumWait: 1 }).map((entry) => entry.fare), [120000, 120000]);
  assert.equal(buildFareTimeline({ ...settings, interval: 120 }).length, 2);
});

test("a simulated match stops the schedule, on or between adjustment boundaries", () => {
  assert.deepEqual(buildFareTimeline(fareDefaults, true, 3).map(({ minute, fare, event }) => [minute, fare, event]), [
    [0, 120000, "start"], [2, 130000, "increase"], [3, 130000, "matched"],
  ]);
  assert.equal(buildFareTimeline(fareDefaults, true, 4).at(-1).fare, 140000);
  assert.deepEqual(buildFareTimeline(fareDefaults, true, 0), [{ minute: 0, fare: 120000, event: "matched" }]);
  assert.equal(buildFareTimeline(fareDefaults, true, 10).at(-1).event, "expired");
});

test("turning automation off leaves every price at the initial fare", () => {
  assert.deepEqual(buildFareTimeline(fareDefaults, false).map((entry) => entry.fare), [120000, 120000]);
  for (const minute of [0, 2, 5, 10, 100]) assert.equal(fareAtMinute(fareDefaults, minute, false), 120000);
});

test("equal initial and maximum fares never increase", () => {
  const settings = { ...fareDefaults, maximumFare: fareDefaults.initialFare };
  assert.ok(buildFareTimeline(settings).every((entry) => entry.fare === 120000));
});

test("invalid and unsafe values produce errors, with no timeline", () => {
  for (const value of [0, -1, NaN, Infinity, 1.5, 121]) {
    const settings = { ...fareDefaults, maximumWait: value };
    assert.ok(validateFareSettings(settings).maximumWait);
    assert.deepEqual(buildFareTimeline(settings), []);
  }
  assert.equal(validateFareSettings({ ...fareDefaults, maximumFare: 100000 }).maximumFare, "belowInitial");
  assert.equal(validateFareSettings({ ...fareDefaults, interval: 0 }).interval, "range");
  assert.equal(validateFareSettings({ ...fareDefaults, increase: 1e12 }).increase, "range");
});

test("Persian, Arabic and Latin numbers parse consistently; malformed input is rejected", () => {
  for (const raw of ["۱۲۰٬۰۰۰", "١٢٠٬٠٠٠", "120,000", "120000"]) assert.equal(parseFareInput(raw), 120000);
  for (const raw of ["", " ", "1.5", "-2", "1e3", "12abc"]) assert.ok(Number.isNaN(parseFareInput(raw)));
});

test("the timer stops permanently after a match or expiry", () => {
  let run = { minute: 0, status: "running" };
  for (let tick = 0; tick < 20; tick++) run = advanceFareSimulation(run, 10);
  assert.deepEqual(run, { minute: 10, status: "expired" });
  run = { minute: 3, status: "matched" };
  for (let tick = 0; tick < 20; tick++) run = advanceFareSimulation(run, 10);
  assert.deepEqual(run, { minute: 3, status: "matched" });
  assert.deepEqual(advanceFareSimulation({ minute: 0, status: "ready" }, 10), { minute: 0, status: "ready" });
});

test("a range of allowed settings preserves the cap, time boundary and monotonic prices", () => {
  for (const maximumWait of [1, 7, 10, 120]) for (const interval of [1, 2, 120]) for (const increase of [1, 30000, 1000000000]) {
    const settings = { ...fareDefaults, maximumWait, interval, increase };
    const timeline = buildFareTimeline(settings);
    assert.equal(timeline.at(-1).minute, maximumWait);
    timeline.forEach((entry, index) => {
      assert.ok(entry.fare <= settings.maximumFare && entry.fare >= settings.initialFare);
      if (index) assert.ok(entry.fare >= timeline[index - 1].fare);
    });
  }
});
