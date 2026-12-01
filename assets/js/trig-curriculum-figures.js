import {planeStages} from './trig-curriculum-figures-plane.js';
import {circleStages} from './trig-curriculum-figures-scenes.js';
import {graphStages} from './trig-curriculum-figures-graphs.js';
import {spaceStages} from './trig-curriculum-figures-space.js';

const stages={...planeStages,...circleStages,...graphStages,...spaceStages};
export const curriculumFigures=Object.fromEntries(
  Object.entries(stages).flatMap(([stage,figures])=>figures.map((figure,i)=>[
    'core-'+stage+(i===0?'':'-'+(i+1)),figure
  ]))
);
