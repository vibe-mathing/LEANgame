import {publishedMixed} from './collection-versions.js';

// Bump when Derivation.lean or the student-row translation changes meaning.
// Each exercise also carries its own wording, rules and mathematics digest.
const release='mixed-derivation-1';
export function mixedStamp(n,rows){
  if(!publishedMixed[n] || !Array.isArray(rows) || !rows.length ||
    !rows.every(r=>r && typeof r.text==='string' && typeof r.reason==='string' && Array.isArray(r.refs)))return null;
  return JSON.stringify([release,publishedMixed[n],rows.map(r=>[r.text,r.reason,r.refs])]);
}
export function mixedCertified(n,record){
  return !!record?.solved && typeof record.kernelProof==='string' && record.kernelProof===mixedStamp(n,record.rows);
}
