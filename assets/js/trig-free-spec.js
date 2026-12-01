import { planeSpec } from './trig-free-plane.js?v=trig-alternatives-2';
import { functionSpec } from './trig-free-functions.js?v=trig-alternatives-2';
import { appliedSpec } from './trig-free-applied.js';
import { addAlternativeMethods } from './trig-free-additional-routes.js';

export function exerciseSpec(id,q) {
  const exercise=q.followUp ? {...q,steps:q.steps.slice(0,-2)} : q;
  const spec=planeSpec(id,exercise) || functionSpec(id,exercise) || appliedSpec(id,exercise);
  if(!spec)throw Error('No independent proof for '+id);
  if(q.followUp){
    const step=q.steps.length/2-1, claim=q.steps[2*step], choice=q.steps[2*step+1];
    const key='examResult';
    spec.facts.push({key,names:[claim.ask.he,claim.ask.en],step});
    spec.rules.push({to:key,reason:choice.options[choice.correct],needs:q.followUp.needs});
    if(spec.goalSets)spec.goalSets=spec.goalSets.map(goals=>[...goals,key]);
    spec.goals=[...spec.goals,key];
  }
  return addAlternativeMethods(id,spec);
}
