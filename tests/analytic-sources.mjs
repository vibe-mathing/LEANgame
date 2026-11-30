import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = path => JSON.parse(readFileSync(new URL('../analytic/' + path, import.meta.url), 'utf8'));
const topics = new Map();
const players = new Map();
for (const unit of [3, 4, 5]) {
  const originals = json('originals/' + unit + '.json');
  assert.deepEqual(originals.map(q => q.n), Array.from({length:30}, (_, i) => i + 1));
  for (const q of originals) {
    const id = unit + '.' + q.n;
    for (const field of ['title', 'given', 'goal', 'worked']) {
      for (const lang of ['he', 'en']) assert.ok(q[field][lang]?.trim(), id + ' ' + field + ' ' + lang);
    }
    if (q.topic === 'bisector') {
      assert.equal(id, '4.3');
      assert.deepEqual(json('bisector.json').title, q.title);
      continue;
    }
    if (!topics.has(q.topic)) topics.set(q.topic, json('topics/' + q.topic + '.json'));
    const exercise = topics.get(q.topic).find(entry => entry.id === q.exercise);
    assert.ok(exercise, id + ' must open an existing question');
    if (id === '5.13' && exercise.source === '4.9') {
      assert.deepEqual(exercise.steps.map(s => s.answer), ['25', '3x+4y=20']);
    } else {
      assert.equal(exercise.source, id);
      assert.deepEqual(exercise.title, q.title);
    }
    const key = q.topic + '/' + q.exercise;
    players.set(key, [...(players.get(key) || []), id]);
  }
}
assert.deepEqual([...players.values()].filter(ids => ids.length > 1), [['4.9', '5.13']]);
console.log('90 bilingual source numbers, original goals, worked solutions and canonical exercise links verified.');
