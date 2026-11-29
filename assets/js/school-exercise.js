// Original LEANgame exercises. The drawing coordinates witness the givens in each question.
// The solution uses the proof editor's row format, with one-based references.
export const H = (he, en) => ({ he, en });
export const row = (text, reason, refs = []) => ({ text, reason, refs });
export const right = (ang) => ({ type: 'right', ang });
export const arc = (ang, label) => ({ type: 'arc', ang, r: 25, label });
export const between = (a, o, b) => ({
  type: 'between', a, o, b, lean: `Sbtw ℝ ${a} ${o} ${b}`,
  text: H(`$${o}$ נמצאת בין $${a}$ ל-$${b}$`, `$${o}$ lies between $${a}$ and $${b}$`),
});

export function problem({ givens, steps, ...data }) {
  return {
    segments: ['AB', 'BC', 'CA'], config: [], marks: [],
    source: H('תרגיל מקורי של LEANgame', 'Original LEANgame exercise'),
    ...data,
    givens: givens.map((claim) => ({ claim })),
    goal: steps.at(-1).text,
    solution: [...givens.map((claim) => row(claim, 'given')), ...steps],
  };
}

export const circle = (o, pts) => ({
  type: 'circle', o, on: pts, lean: pts.map((p) => `len ${o} ${p} = r`).join(' ∧ '),
  text: { he: `$${pts.join('$, $')}$ על המעגל שמרכזו $${o}$`, en: `$${pts.join('$, $')}$ lie on the circle with center $${o}$` },
});
export const tangent = (p, t, o) => ({
  type: 'tangent', p, t, o, lean: `IsTangent ${p} ${t} ${o} r`,
  text: { he: `$${p}${t}$ משיק למעגל בנקודה $${t}$`, en: `$${p}${t}$ is tangent to the circle at $${t}$` },
});
