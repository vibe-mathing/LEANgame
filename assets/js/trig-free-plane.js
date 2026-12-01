import {rightSpec} from './trig-free-plane-right.js?v=trig-alternatives-2';
import {applicationSpec} from './trig-free-plane-applications.js?v=trig-alternatives-2';
import {sinesSpec} from './trig-free-plane-sines.js?v=trig-alternatives-2';
import {cosinesSpec} from './trig-free-plane-cosines.js';
import {areaSpec} from './trig-free-plane-areas.js?v=trig-alternatives-2';
import {circleSpec} from './trig-free-plane-circles.js';

export function planeSpec(id,q) {
  const suffix=id.match(/-(\d+)$/);
  const n=suffix?Number(suffix[1]):1;
  return rightSpec(q.topic,n,q)??applicationSpec(q.topic,n,q)??sinesSpec(q.topic,n,q)??
    cosinesSpec(q.topic,n,q)??areaSpec(q.topic,n,q)??circleSpec(q.topic,n,q);
}
