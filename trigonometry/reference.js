// The school page and the Bagrut data build use the same reference list.
export async function loadTrigReference(read) {
  const [theorems, sheet] = await Promise.all([read('theorems.json'), read('formula-sheet.json')]);
  return [...theorems, ...sheet.formulas.map(row => ({ ...row, source: sheet.source, status: 'formulaSheet' }))];
}
