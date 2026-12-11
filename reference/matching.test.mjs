import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {test} from 'node:test';

const browser = {window:{}};
runInNewContext(await readFile(new URL('../meal-reference.js', import.meta.url), 'utf8'), browser);
const {match, estimate} = browser.window.GlanceReference;
const rows = JSON.parse(await readFile(new URL('./foods.json', import.meta.url), 'utf8'));

test('English, Chinese and on-device food labels resolve to the same tested preparation', () => {
  for (const name of ['White rice', '  STEAMED WHITE  RICE ', 'a bowl of cooked white rice', '白米饭', '一碗白飯']) {
    assert.equal(match(name, rows).id, 'white-rice-cooked');
  }
  assert.equal(match('Yangzhou fried rice', rows).id, 'yangzhou-fried-rice');
  assert.equal(match('干炒牛河', rows).id, 'beef-rice-noodles');
});

test('uncertainty is preserved when only one candidate is available or a model guesses an ID', () => {
  const rice = match('rice', rows, 'yangzhou-fried-rice');
  assert.equal(rice.id, null);
  assert.equal(rice.candidates[0], 'yangzhou-fried-rice');
  const fried = match('炒饭', rows, 'white-rice-cooked');
  assert.equal(fried.id, null);
  assert.deepEqual([...fried.candidates], ['yangzhou-fried-rice']);
  for (const name of ['Rice pudding', 'Kimchi fried rice', 'red apple juice', '白米饭和鸡肉']) {
    const item = match(name, rows, 'white-rice-cooked');
    assert.equal(item.id, null);
    assert.equal(item.candidates.length, 0);
  }
});

test('tofu and bok choy are recognized without assigning a measured reference', () => {
  for (const [name, label] of [['豆腐','Plain tofu'],['pak choi','Bok choy'],['小白菜','Bok choy']]) {
    assert.equal(match(name, rows).recognized, label);
    assert.equal(match(name, rows).id, null);
  }
  assert.equal(match('Tofu skin roll', rows).recognized, null);
});

test('only full coverage yields a whole-meal GL; matched portions still have a subtotal', () => {
  const rice = {name:'White rice', referenceId:'white-rice-cooked', grams:150};
  const tofu = {name:'Tofu', grams:100};
  const greens = {name:'Bok choy', grams:60};
  const all = estimate([rice], rows);
  assert.equal(Math.round(all.total), 37);
  const partial = estimate([rice,tofu,greens], rows);
  assert.equal(partial.covered, 1);
  assert.equal(partial.subtotal, all.total);
  assert.equal(partial.total, null);
  assert.equal(estimate([tofu], rows).subtotal, null);
  assert.equal(estimate([], rows).total, null);
});
