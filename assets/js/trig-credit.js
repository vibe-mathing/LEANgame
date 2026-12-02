import {mixedCertified} from './collection-credit.js';
export const release='trig-kernel-1';
// Only the first five mixed questions in each topic changed their assessed reasons.
// Certificates for unchanged curriculum questions and free proofs remain valid.
const converted = /^(?:right-triangles|surveying|slopes|sine-rule|cosine-rule|areas|circles|unit-circle|identities|equations|graphs|models|derivatives|integrals|space|complex)-[1-5]$/;
const examRevision = key => /^core-.*-(?:8|9|10)$/.test(key) || /^(?:right-triangles|surveying|slopes|sine-rule|cosine-rule|areas|circles|unit-circle|identities|equations|graphs|models|derivatives|integrals|space|complex)-(?:9|10)$/.test(key);
export const stamp=(key,answers)=>JSON.stringify([examRevision(key)?'trig-exam-1':converted.test(key)?'trig-paired-2':release,key,answers]);
export const certified=(key,s)=>!!s?.solved && Array.isArray(s.answers) && s.kernelProof===stamp(key,s.answers);
export const proofRelease='trig-alternatives-2';
export const independentStamp=(key,rows,marks)=>JSON.stringify([examRevision(key)?proofRelease+"-exam-1":proofRelease,key,rows.map(r=>[r.text,r.reason,r.refs]),marks]);
export const independentCertified=(key,s)=>!!s?.solved && Array.isArray(s.independentRows) && s.independentRows.length>0 &&
  s.independentProof===independentStamp(key,s.independentRows,Array(s.independentRows.length+1).fill(true));
export const freeStamp=(key,rows)=>JSON.stringify(['trig-explicit-refs-1',key,rows.map(r=>[r?.text,r?.reason||null,r?.refs||[],r?.cons||null])]);
export const freeCertified=(key,s)=>!!s?.solved && Array.isArray(s.rows) && s.kernelProof===freeStamp(key,s.rows);
export function earned(key,record){
  if(!record?.solved)return false;
  if(/^mixed-\d+$/.test(key))return mixedCertified(key.slice(6),record);
  if(/^L11-(?:[1-9]|10)$/.test(key))return freeCertified(key,record);
  if(!key.startsWith('trig-'))return true;
  return Array.isArray(record.rows)?freeCertified(key,record):independentCertified(key.slice(5),record);
}
