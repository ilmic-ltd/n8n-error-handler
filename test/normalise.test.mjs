// Runs the code inside the "Normalise & classify" node with fake n8n inputs.
// Usage (Node 20+): node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const wf = JSON.parse(readFileSync(new URL('../workflows/error-handler.json', import.meta.url)));
const code = wf.nodes.find((n) => n.name === 'Normalise & classify').parameters.jsCode;

function run(payload, store = {}) {
  const fn = new Function('$input', '$getWorkflowStaticData', code);
  return fn({ first: () => ({ json: payload }) }, () => store);
}

const sample = (overrides = {}) => ({
  workflow: { id: 'wf123', name: 'Lead intake from web form' },
  execution: {
    id: '981',
    url: 'https://n8n.example.com/workflow/wf123/executions/981',
    mode: 'trigger',
    lastNodeExecuted: 'Create lead row',
    error: { message: 'Request failed for jane.doe@example.com, phone +44 7700 900123', node: { name: 'Create lead row' } },
  },
  ...overrides,
});

test('removes emails and phone numbers', () => {
  const [out] = run(sample());
  assert.match(out.json.message, /\[email\]/);
  assert.match(out.json.message, /\[phone\]/);
  assert.doesNotMatch(out.json.message, /jane|7700/);
});

test('removes tokens and long secrets', () => {
  const p = sample();
  p.execution.error.message = 'Authorization: Bearer abc123 failed; api_key=fake_0123456789abcdefghijklmnopqrstuvwxyz';
  const [out] = run(p);
  assert.doesNotMatch(out.json.message, /abc123|fake_0123/);
});

test('classifies intake workflows as critical and alerts', () => {
  const [out] = run(sample());
  assert.equal(out.json.severity, 'critical');
  assert.equal(out.json.alert, true);
});

test('unmatched workflows are low and do not alert', () => {
  const [out] = run(sample({ workflow: { id: 'w2', name: 'Weekly tidy-up' } }));
  assert.equal(out.json.severity, 'low');
  assert.equal(out.json.alert, false);
});

test('a [low] tag in the name overrides the rules', () => {
  const [out] = run(sample({ workflow: { id: 'w3', name: 'Payment report [low]' } }));
  assert.equal(out.json.severity, 'low');
});

test('the same error within the window is grouped into one', () => {
  const store = {};
  assert.equal(run(sample(), store).length, 1);
  assert.equal(run(sample(), store).length, 0);
  assert.equal(run(sample(), store).length, 0);
  const key = Object.keys(store.seen)[0];
  assert.equal(store.seen[key].count, 3);
});

test('after the window, it alerts again and reports the grouped count', () => {
  const store = {};
  run(sample(), store);
  run(sample(), store);
  const key = Object.keys(store.seen)[0];
  store.seen[key].first -= 61 * 60 * 1000;
  const [out] = run(sample(), store);
  assert.equal(out.json.repeatsBefore, 1);
  assert.match(out.json.telegramText, /\+1 similar/);
});

test('trigger errors (workflow never started) are handled', () => {
  const [out] = run({ workflow: { id: 'w4', name: 'Stripe webhook' }, trigger: { mode: 'trigger', error: { message: 'Authentication failed' } } });
  assert.equal(out.json.nodeName, 'Trigger');
  assert.equal(out.json.severity, 'critical');
});

test('Telegram text is HTML-safe', () => {
  const p = sample();
  p.execution.error.message = 'Unexpected <tag> & stuff';
  const [out] = run(p);
  assert.match(out.json.telegramText, /&lt;tag&gt; &amp; stuff/);
});

test('removes personal data from workflow and node names too', () => {
  const p = sample({ workflow: { id: 'w5', name: 'Lead intake for jane.doe@example.com' } });
  p.execution.error.node = { name: 'Call +44 7700 900123' };
  const [out] = run(p);
  for (const field of [out.json.workflowName, out.json.nodeName, out.json.title, out.json.telegramText]) {
    assert.doesNotMatch(field, /jane|7700/);
  }
  assert.equal(out.json.severity, 'critical');
});

test('removes token values in query strings', () => {
  const p = sample();
  p.execution.error.message = 'GET https://api.example.com/v1?access_token=abc123short&x=1 failed';
  const [out] = run(p);
  assert.doesNotMatch(out.json.message, /abc123short/);
});
