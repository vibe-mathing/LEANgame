import { planeSpec } from './trig-free-plane.js';
import { functionSpec } from './trig-free-functions.js';
import { appliedSpec } from './trig-free-applied.js';

export function exerciseSpec(id,q) {
  const spec=planeSpec(id,q) || functionSpec(id,q) || appliedSpec(id,q);
  if(!spec)throw Error('No independent proof for '+id);
  return spec;
}
