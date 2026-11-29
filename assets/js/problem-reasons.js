import { REASONS } from './data.js';

// A question can lend a reason without unlocking the student's general toolbox.
export function problemReasons(problem, earned, unrestricted = false) {
  if (unrestricted) return Object.keys(REASONS);
  const reasons = new Set((problem.allowedAll || problem.allowed).filter(earned));
  const required = [
    ...(problem.requiredReasons || []),
    ...(problem.solution || []).map(row => row.reason),
    ...problem.givens.flatMap(given => given.also || []),
  ];
  for (const id of required) {
    if (id !== problem.proves && Object.hasOwn(REASONS, id)) reasons.add(id);
  }
  return [...reasons];
}
