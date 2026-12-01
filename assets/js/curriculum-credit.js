export const release = 'curriculum-rows-1';
export const storageSlot = (group,n) => group.revised?.includes(n) ? n+'-exam2' : n;
export const progressKey = (group,n) => 'curriculum-'+(group.id || group)+'-'+storageSlot(group,n);
export const rowStamp = entries => JSON.stringify(entries.map(e=>[e.values,e.reason]));
export function proofStamp(key,entries,marks) {
  return JSON.stringify([release,key,rowStamp(entries),marks]);
}
function signedRows(key,state) {
  return Array.isArray(state?.entries) && state.entries.length>0 &&
    state.entries.every(e=>Array.isArray(e?.values) && e.values.length && e.values.every(v=>typeof v==='string') && typeof e.reason==='string') &&
    Array.isArray(state.marks) && state.marks.length===state.entries.length && state.marks.every(m=>typeof m==='boolean') &&
    state.kernelProof===proofStamp(key,state.entries,state.marks);
}
export function restored(key,rows,state) {
  return signedRows(key,state) && state.entries.length===rows.length &&
    rows.every((r,i)=>state.entries[i].values.length===(r.targets?.length||1));
}
export const completed=(key,rows,state)=>!!state?.solved && restored(key,rows,state) && state.marks.every(Boolean);
export const journeyCompleted=(key,state)=>!!state?.solved && signedRows(key,state) && state.marks.every(Boolean);
