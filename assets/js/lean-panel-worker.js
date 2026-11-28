// The search behind the Lean panel (lean-panel.js), off the page's thread: which facts only the
// picture shows (a side of a line, a triangle) the question's statement needs to be true.
// Message in: { id, question: { points, segments, config, givens, goal } }.
// Message out: { id, facts: { props, triangles, sides, open } } or { id, error }.

import { pictureFacts } from './leanconv.js';

self.onmessage = ({ data }) => {
  const { id, question } = data || {};
  try {
    self.postMessage({ id, facts: pictureFacts(question) });
  } catch (e) {
    self.postMessage({ id, error: String((e && e.message) || e) });
  }
};
