import { factName, factText } from './trig-free-model.js?v=trig-alternatives-2';

function workedClaim(fact, lang) {
  const type = fact.step?.type;
  if (type === 'tuple' || type === 'set' || type === 'graph') {
    const name = fact.step.ask?.[lang] || factName(fact,lang);
    if (type === 'graph') {
      const points = [];
      for (let i=0; i<fact.values.length; i+=2) points.push('('+fact.values[i]+', '+fact.values[i+1]+')');
      return name+' = ['+points.join('; ')+']';
    }
    const values = fact.values.join(', ');
    return name+' = '+(type === 'set' ? '{'+values+'}' : '('+values+')');
  }
  const text = factText(fact,lang);
  const angle = fact.names.find(n => /^∠[A-Z]{3}$/.test(n));
  return fact.step && angle ? angle+text.slice(factName(fact,lang).length) : text;
}

// First find finite derivations, since a fact may have several rules and some
// of them use one another in reverse. Print each supporting fact only once.
export function workedProof(spec, lang, goals = spec.goals) {
  const costs = new Map(spec.givens.map(id => [id,1]));
  const routes = new Map();
  for (let pass = 0; pass < spec.facts.length; pass++) {
    let changed = false;
    for (const rule of spec.rules) {
      const cost = 1 + rule.needs.reduce((sum,id) => sum + (costs.get(id) ?? Infinity),0);
      if (cost < (costs.get(rule.to) ?? Infinity)) {
        costs.set(rule.to,cost);
        routes.set(rule.to,rule);
        changed = true;
      }
    }
    if (!changed) break;
  }
  if (!goals.every(id => costs.has(id))) {
    goals = spec.goalSets.find(set => set.length && set.every(id => costs.has(id)));
    if (!goals) return [];
  }

  // Prefer writing the theorem's formula and then substituting, when the
  // exercise explicitly supports both rows from the very same premises.
  for (const [id,direct] of routes) {
    if (direct.reason === 2 || !spec.facts[id-1].step) continue;
    const substitution = spec.rules.find(rule => rule.to === id && rule.reason === 2 &&
      rule.needs.some(form => {
        const formula = spec.facts[form-1], theorem = routes.get(form);
        if (formula.step || !formula.names.some(n => n.includes('=')) || theorem?.reason !== direct.reason) return false;
        const premises = new Set([...theorem.needs,...rule.needs.filter(n => n !== form)]);
        return premises.size === direct.needs.length && direct.needs.every(n => premises.has(n));
      }));
    if (substitution) routes.set(id,substitution);
  }
  const needed = new Set();
  function visit(id) {
    if (needed.has(id)) return;
    needed.add(id);
    routes.get(id)?.needs.forEach(visit);
  }
  goals.forEach(visit);
  const reasons = new Map([...spec.reasons.values()].map(r => [r.id,r.key]));
  const rows = [], positions = new Map();
  function write(id) {
    if (positions.has(id)) return positions.get(id);
    const rule = routes.get(id), fact = spec.facts[id-1];
    const refs = rule ? rule.needs.map(write).sort((a,b) => a-b) : [];
    const reason = rule ? (rule.reason === 2 ? 'algebra' : reasons.get(rule.reason)) : 'given';
    rows.push({text:workedClaim(fact,lang),reason,refs});
    positions.set(id,rows.length);
    return rows.length;
  }
  spec.givens.filter(id => needed.has(id)).forEach(write);
  goals.forEach(write);
  return rows;
}
