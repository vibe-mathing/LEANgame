import {rightSpec} from './trig-free-plane-right.js';
import {applicationSpec} from './trig-free-plane-applications.js';
import {sinesSpec} from './trig-free-plane-sines.js';
import {cosinesSpec} from './trig-free-plane-cosines.js';
import {areaSpec} from './trig-free-plane-areas.js';
import {circleSpec} from './trig-free-plane-circles.js';

export function planeSpec(id,q) {
  const suffix=id.match(/-(\d+)$/);
  const n=suffix?Number(suffix[1]):1;
  return rightSpec(q.topic,n,q)??applicationSpec(q.topic,n,q)??sinesSpec(q.topic,n,q)??
    cosinesSpec(q.topic,n,q)??areaSpec(q.topic,n,q)??circleSpec(q.topic,n,q);
}
