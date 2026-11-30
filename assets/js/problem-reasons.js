import { REASONS } from './data.js';

// A question can lend a reason without unlocking the student's general toolbox.
export function problemReasons(problem, earned, unrestricted = false) {
  const current = id => Object.hasOwn(REASONS, id);
  if (unrestricted) return Object.keys(REASONS);
  const reasons = new Set((problem.allowedAll || problem.allowed).filter(id => current(id) && earned(id)));
  const required = [
    ...(problem.requiredReasons || []),
    ...(problem.solution || []).map(row => row.reason),
    ...problem.givens.flatMap(given => given.also || []),
  ];
  for (const id of required) {
    if (id !== problem.proves && current(id)) reasons.add(id);
  }
  return [...reasons];
}
