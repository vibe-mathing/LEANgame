import { modelSpec } from './trig-free-applied-models.js';
import { spaceSpec } from './trig-free-applied-space.js';
import { vectorSpec } from './trig-free-applied-vectors.js';
import { complexSpec } from './trig-free-applied-complex.js';

export function appliedSpec(id) {
  return modelSpec(id) || spaceSpec(id) || vectorSpec(id) || complexSpec(id);
}
