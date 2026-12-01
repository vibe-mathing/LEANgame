import { planeSpec } from './trig-free-plane.js?v=trig-alternatives-2';
import { functionSpec } from './trig-free-functions.js?v=trig-alternatives-2';
import { appliedSpec } from './trig-free-applied.js';
import { addAlternativeMethods } from './trig-free-additional-routes.js';

export function exerciseSpec(id,q) {
  const spec=planeSpec(id,q) || functionSpec(id,q) || appliedSpec(id,q);
  if(!spec)throw Error('No independent proof for '+id);
  return addAlternativeMethods(id,spec);
}
