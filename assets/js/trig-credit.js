export const release='trig-kernel-1';
export const stamp=(key,answers)=>JSON.stringify([release,key,answers]);
export const certified=(key,s)=>!!s?.solved && Array.isArray(s.answers) && s.kernelProof===stamp(key,s.answers);
export const freeStamp=(key,rows)=>stamp(key,rows.map(r=>[r?.text,r?.reason||null,r?.refs||[],r?.cons||null]));
export const freeCertified=(key,s)=>!!s?.solved && Array.isArray(s.rows) && s.kernelProof===freeStamp(key,s.rows);
export function earned(key,record){
  if(!record?.solved)return false;
  if(/^L11-(?:[1-9]|10)$/.test(key))return freeCertified(key,record);
  if(!key.startsWith('trig-'))return true;
  return Array.isArray(record.rows)?freeCertified(key,record):certified(key.slice(5),record);
}
