const sorted = (s) => [...s].sort().join('');
function polygonKey(s) {
  return [s, [...s].reverse().join('')]
    .flatMap((order) => [...order].map((_, i) => order.slice(i) + order.slice(0, i)))
    .sort()[0];
}
// Separate a triangle's vertices from a specified point or center. The
// circumcircle notation has a meaning only for a noncollinear triple.
const forms = [
  ['unique', 'דרך ABC עובר מעגל יחיד', 'There is a unique circle through ABC'],
  ['circum', 'אפשר לחסום את המשולש ABC במעגל', 'Triangle ABC has a circumcircle'],
  ['incircle', 'במשולש ABC אפשר לחסום מעגל', 'Triangle ABC has an incircle'],
  ['medians', 'התיכונים של △ABC נחתכים בנקודה אחת', 'The medians of △ABC are concurrent'],
  [
    'bisectors',
    'חוצי הזוויות של △ABC נחתכים במרכז המעגל החסום',
    'The angle bisectors of △ABC meet at its incenter',
  ],
  [
    'perpBis',
    'האנכים האמצעיים של △ABC נחתכים במרכז המעגל החוסם',
    'The perpendicular bisectors of △ABC meet at its circumcenter',
  ],
  ['altitudes', 'הגבהים של △ABC נחתכים בנקודה אחת', 'The altitudes of △ABC are concurrent'],
  ['member', 'D על המעגל החוסם את המשולש ABC', 'D lies on the circumcircle of ABC'],
  ['onLine', 'D על הישר AB', 'D lies on line AB'],
  ['perpBisMember', 'D על האנך האמצעי לקטע AB', 'D lies on the perpendicular bisector of AB'],
  ['circumcenter', 'O מרכז המעגל החוסם את המשולש ABC', 'O is the circumcenter of ABC'],
  ['incenter', 'O מרכז המעגל החסום במשולש ABC', 'O is the incenter of ABC'],
  ['regular', 'המצולע ABCD משוכלל', 'ABCD is a regular polygon'],
  ['polyCircum', 'אפשר לחסום את המצולע ABCD במעגל', 'Polygon ABCD has a circumcircle'],
  ['polyIn', 'אפשר לחסום מעגל במצולע ABCD', 'Polygon ABCD has an incircle'],
];
const compact = (s) => s.replace(/\s+/g, '').toUpperCase();
const patterns = forms.flatMap(([kind, he, en]) =>
  [he, en].map((template) => {
    const parts = template.split(/(ABCD|ABC|AB|(?<![A-Za-z])[DO](?![A-Za-z]))/);
    const re = parts
      .map((p, i) => (i % 2 ? (p === 'ABCD' ? '([A-Z]{3,26})' : '([A-Z]{' + p.length + '})') : compact(p)))
      .join('');
    return { kind, he, en, regex: new RegExp('^' + re + '$') };
  }),
);
const circleCenter = (o, a, b, c) => `len ${o} ${a} = len ${o} ${b} ∧ len ${o} ${b} = len ${o} ${c}`;
const incenter = (o, a, b, c) =>
  `InsideTriangle ${o} ${a} ${b} ${c} ∧ distLine ${o} ${a} ${b} = distLine ${o} ${b} ${c} ∧ distLine ${o} ${b} ${c} = distLine ${o} ${c} ${a}`;
function lean(kind, vertices, point) {
  const [a, b, c] = vertices,
    poly = `(![${[...vertices].join(', ')}])`;
  const center = circleCenter('o', a, b, c);
  switch (kind) {
    case 'onLine':
      return `${point} ∈ line[ℝ, ${a}, ${b}]`;
    case 'perpBisMember':
      return `OnPerpBisector ${point} ${a} ${b}`;
    case 'member':
      return `∀ o, (${center}) → len o ${point} = len o ${a}`;
    case 'circumcenter':
      return circleCenter(point, a, b, c);
    case 'incenter':
      return incenter(point, a, b, c);
    case 'unique':
      return `∃! o, ${center}`;
    case 'circum':
    case 'perpBis':
      return `∃ o, ${center}`;
    case 'incircle':
    case 'bisectors':
      return `∃ o, ${incenter('o', a, b, c)}`;
    case 'regular':
      return `IsRegularPolygon ${poly}`;
    case 'polyCircum':
      return `∃ o r, ∀ i, len o (${poly} i) = r`;
    case 'polyIn':
      return `∃ o, ∀ i, distLine o (${poly} i) (${poly} (i+1)) = distLine o (${poly} 0) (${poly} 1)`;
    case 'medians':
      return (
        '∃ g : Point, ' +
        [
          [a, b, c],
          [b, c, a],
          [c, a, b],
        ]
          .map(([v, x, y]) => `g ∈ line[ℝ, ${v}, midpoint ℝ ${x} ${y}]`)
          .join(' ∧ ')
      );
    case 'altitudes':
      return (
        '∃ h : Point, ' +
        [
          [a, b, c],
          [b, c, a],
          [c, a, b],
        ]
          .map(([v, x, y]) => `inner ℝ (h - ${v}) (${x} - ${y}) = 0`)
          .join(' ∧ ')
      );
  }
}
export function listedClaim(s, ctx, api) {
  if (!ctx?.points) return null;
  s = s
    .replace(
      /^([A-Z])(?:נמצאת|נמצא|שייכת|שייך)?(?:על|ל)המעגלהחוסם(?:את)?(?:המשולש|△)?([A-Z]{3})$/,
      '$1עלהמעגלהחוסםאתהמשולש$2',
    )
    .replace(
      /^דרך(?:שלוש)?(?:הנקודות)?([A-Z]),?([A-Z]),?ו?([A-Z])עוברמעגל(?:אחדו)?יחיד$/,
      'דרך$1$2$3עוברמעגליחיד',
    );
  if (s.includes('P_') && s.includes('/')) {
    const sides = s.split('=');
    for (const [i, side] of sides.entries()) {
      const per = /^P_([A-Z]{3,})\/P_([A-Z]{3,})$/.exec(side);
      const ratio = /^([A-Z]{2})\/([A-Z]{2})$/.exec(sides[1 - i] || '');
      if (sides.length !== 2 || !per || !ratio) continue;
      if (per.slice(1).some((v) => new Set(v).size !== v.length) || ratio.slice(1).some((v) => v[0] === v[1]))
        break;
      const times = (v, k) => [...v].map((a, i) => a + v[(i + 1) % v.length] + '*' + k).join('+');
      return api.parseClaim(times(per[1], ratio[2]) + '=' + times(per[2], ratio[1]), ctx);
    }
  }
  let membership = /^המעגלהחוסם(?:את)?(?:המשולש|△)?([A-Z]{3})חוסם(?:גם)?(?:את)?(?:המרובע|□)?([A-Z]{4})$/.exec(
    s,
  );
  if (!membership)
    membership =
      /^THECIRCUMCIRCLEOF(?:TRIANGLE)?([A-Z]{3})(?:ALSO)?CIRCUMSCRIBES(?:QUADRILATERAL)?([A-Z]{4})$/.exec(s);
  if (membership) {
    const [, tri, quad] = membership,
      fourth = [...quad].find((p) => !tri.includes(p));
    if (!fourth || new Set(quad).size !== 4 || ![...tri].every((p) => quad.includes(p)))
      return { ok: false, error: { key: 'badQuad' } };
    s = fourth + 'עלהמעגלהחוסםאתהמשולש' + tri;
  }
  const d =
    /^(?:הקטע)?([A-Z]{2})(?:הוא|ISA|IS)?(?:קוטר(?:במעגלשמרכזו|שלמעגלשמרכזו)?|DIAMETER(?:OFTHECIRCLEWITHCENTER|OFCIRCLE)?)([A-Z])?$/.exec(
      s,
    );
  if (d) {
    const [a, b] = d[1],
      hits = (ctx.config || []).filter(
        (c) => c.type === 'circle' && (!d[2] || c.o === d[2]) && c.on.includes(a) && c.on.includes(b),
      );
    if (a === b || hits.length !== 1) return { ok: false, error: { key: 'unknownTerm', vars: { t: d[1] } } };
    const o = hits[0].o,
      parsed = api.parseClaim(`${a}${b}=2${o}${a}`, ctx);
    if (parsed.ok)
      Object.assign(parsed.claim, {
        diameter: { a, b, o },
        extStr: api.english() ? `${a}${b} is a diameter of circle ${o}` : `${a}${b} קוטר במעגל שמרכזו ${o}`,
      });
    return parsed;
  }
  if (!/[א-ת]|[A-Z]{5}/.test(s)) return null;
  for (const { kind, regex, he, en } of patterns) {
    const m = regex.exec(s);
    if (!m) continue;
    const vertices = m[m.length - 1],
      point = m.length === 3 ? m[1] : '';
    if (
      new Set(vertices).size !== vertices.length ||
      ![...vertices, ...point].every((x) => ctx.pointNames.includes(x))
    )
      return { ok: false, error: { key: 'unknownTerm', vars: { t: s } } };
    const poly = ['regular', 'polyCircum', 'polyIn'].includes(kind);
    if (!poly && vertices.length === 3 && api.degenerate(ctx, [...vertices]))
      return { ok: false, error: { key: 'unknownTerm', vars: { t: s } } };
    const template = api.english() ? en : he;
    return {
      ok: true,
      claim: {
        type: 'listed',
        kind,
        vertices,
        point,
        P: [...vertices, ...point],
        extStr: template.replace(/ABCD|ABC|AB|(?<![A-Za-z])[DO](?![A-Za-z])/g, (x) =>
          x.length > 1 ? vertices : point,
        ),
        extKey: `listed:${kind}:${point}:${poly ? polygonKey(vertices) : sorted(vertices)}`,
        extLean: lean(kind, vertices, point),
      },
    };
  }
  return null;
}
