import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/utils/rideSimulation.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { createRideState, rideDefaults, rideReducer: reduce, validRideSettings } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const tick = (state, times = 1) => { for (let i = 0; i < times; i++) state = reduce(state, { type: 'tick' }); return state; };
const configured = (settings = {}, scenario = 'none') => reduce(createRideState(scenario), { type: 'save', settings: { ...rideDefaults, ...settings } });
const start = (state) => reduce(state, { type: 'start' });

test('default automated path raises the fare at 2, 4, 6, 8 minutes then holds to timeout', () => {
  let state = start(configured());
  const fares = [state.fare];
  for (let i = 0; i < 5; i++) { state = tick(state, 2); fares.push(state.fare); }
  assert.deepEqual(fares, [1280000, 1380000, 1480000, 1580000, 1680000, 1680000]);
  assert.equal(state.status, 'timeout');
  assert.equal(state.increases, 4);
  assert.deepEqual(tick(state, 20), state);
});

test('scripted driver accepts at minute six regardless of automation, and all ticks stop', () => {
  for (const state of [configured({}, 'found'), createRideState('found')]) {
    const result = tick(start(state), 6);
    assert.equal(result.status, 'accepted');
    assert.equal(result.elapsed, 6);
    assert.equal(result.fare, state.enabled ? 1580000 : 1280000);
    assert.equal(result.increases, state.enabled ? 3 : 0);
    assert.deepEqual(tick(result, 30), result);
  }
});

test('manual slider updates the base and preserves relative automation headroom', () => {
  let state = reduce(configured(), { type: 'manual', fare: 1480000 });
  assert.equal(state.fare, 1480000);
  assert.equal(state.settings.initialFare, 1480000);
  assert.equal(state.settings.maximumFare, 1880000);
  state = reduce(state, { type: 'manual', fare: 1280000 });
  assert.equal(state.settings.maximumFare, 1680000);
  assert.deepEqual(reduce(state, { type: 'manual', fare: 1280001 }), state);
  const searching = start(state);
  assert.deepEqual(reduce(searching, { type: 'manual', fare: 1380000 }), searching);
});

test('clamps a step larger than remaining headroom; stops raising but continues searching', () => {
  const state = tick(start(configured({ maximumFare: 1430000, increase: 100000 })), 8);
  assert.equal(state.fare, 1430000);
  assert.equal(state.increases, 2);
  assert.equal(state.status, 'searching');
  assert.equal(state.nextAt, null);
});

test('timeout takes priority over an increase at the same minute', () => {
  const state = tick(start(configured({ maximumWait: 5, interval: 1 })), 5);
  assert.equal(state.status, 'timeout');
  assert.equal(state.increases, 4);
  assert.equal(state.elapsed, 5);
});

test('stopping automation keeps the search alive at its current fare', () => {
  let state = tick(start(configured()), 3);
  state = reduce(state, { type: 'stop' });
  const fare = state.fare;
  state = tick(state, 4);
  assert.equal(state.status, 'searching');
  assert.equal(state.fare, fare);
  assert.equal(state.enabled, false);
});

test('editing during a search affects future steps without recomputing previous prices', () => {
  let state = tick(start(configured()), 3);
  state = reduce(state, { type: 'save', settings: { ...state.settings, interval: 3, increase: 150000, maximumFare: 1880000 } });
  assert.equal(state.fare, 1380000);
  assert.equal(state.nextAt, 6);
  state = tick(state, 2);
  assert.equal(state.fare, 1380000);
  state = tick(state);
  assert.equal(state.fare, 1530000);
  assert.equal(state.increases, 2);
});

test('rejects ceilings below current fare, elapsed search windows, off-grid or invalid values', () => {
  const state = tick(start(configured()), 6);
  for (const settings of [
    { maximumFare: 1380000 }, { maximumWait: 5 }, { maximumFare: NaN },
    { maximumFare: 1680001 }, { interval: 0 }, { increase: -100000 }, { initialFare: 1380000 },
  ]) assert.deepEqual(reduce(state, { type: 'save', settings: { ...state.settings, ...settings } }), state);
  assert.equal(validRideSettings({ ...rideDefaults, maximumWait: 100 }), false);
});

test('cancel freezes the simulation and replay clears all request state', () => {
  let state = tick(start(configured()), 3);
  state = reduce(state, { type: 'cancel' });
  assert.equal(state.status, 'cancelled');
  assert.deepEqual(tick(state, 30), state);
  assert.deepEqual(reduce(state, { type: 'reset' }), createRideState('none'));
});

test('continuation requires an explicit action and retains the fare and increase count', () => {
  let state = tick(start(configured()), 10);
  assert.equal(state.status, 'timeout');
  const before = state;
  state = reduce(state, { type: 'continue' });
  assert.equal(state.status, 'searching');
  assert.equal(state.deadline, 20);
  assert.equal(state.searchStartedAt, 10);
  assert.equal(state.fare, before.fare);
  assert.equal(state.increases, before.increases);
  state = tick(state, 10);
  assert.equal(state.status, 'timeout');
  assert.equal(state.fare, before.fare);
});

test('scenario cannot change mid-search and short successful scenario can be continued', () => {
  let state = start(configured({ maximumWait: 5 }, 'found'));
  assert.deepEqual(reduce(state, { type: 'scenario', scenario: 'none' }), state);
  state = tick(state, 5);
  assert.equal(state.status, 'timeout');
  state = tick(reduce(state, { type: 'continue' }));
  assert.equal(state.status, 'accepted');
});

test('all allowed settings respect cap, monotonic fare, and terminal-state invariants', () => {
  for (const maximumWait of [5, 10, 15]) for (const interval of [1, 2, 3]) for (const increase of [50000, 100000, 150000]) for (const maximumFare of [1280000, 1330000, 1680000, 2280000]) {
    let state = start(configured({ maximumWait, interval, increase, maximumFare }));
    for (let i = 0; i < 20; i++) {
      const previous = state;
      state = tick(state);
      assert.ok(state.fare <= maximumFare && state.fare >= previous.fare);
      assert.ok(state.elapsed <= maximumWait);
      if (previous.status !== 'searching') assert.deepEqual(state, previous);
    }
    assert.equal(state.status, 'timeout');
  }
});
