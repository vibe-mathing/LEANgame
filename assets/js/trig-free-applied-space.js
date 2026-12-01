import { eq, statement, answer, degrees, because, rule, proof, pyth, projection, linePlane, sin, cos, tan, calc, angleNames } from './trig-free-applied-common.js';

const rect = () => statement('box', 'התיבה ישרה ובסיסה מלבן', 'The solid is a right rectangular box');
const square = () => statement('pyramid', 'בסיס הפירמידה ריבוע והקודקוד מעל מרכזו', 'The apex is vertically above the centre of the square base');
const rightPrism = () => statement('prism', 'המנסרה ישרה', 'The prism is right');
const diagonal = ['אלכסון הבסיס','base diagonal','projection length','אורך ההיטל','AC','d'];
const height = ['גובה','height','h'];
const tangentNames = ['tan θ','tan α','tan(theta)','tan(alpha)','tan(∠EAC)'];
const prismVolume = because('נפח מנסרה ישרה הוא שטח הבסיס כפול הגובה', 'Right prism volume is base area times height');
const halfDiagonal = because('מרכז ריבוע חוצה את אלכסוניו', 'The centre of a square bisects its diagonals');
const diagonalAngle = because('פיתגורס בבסיס וטנגנס בחתך האנכי', 'Pythagoras in the base and tangent in the vertical section');
const inverseTangent = because('פונקציית הטנגנס ההפוכה', 'Inverse tangent');

function rectangularBox(id, a, b, h, oldQuestion = false) {
  const top = id.startsWith('core') ? 'E' : 'P';
  const projStatement = 'היטל אלכסון התיבה על הבסיס הוא אלכסון הבסיס';
  const length = Math.hypot(a,b);
  const tag = top === 'E' ? '∠EAC' : '∠PAC';
  const givens = [rect(),eq('a',['AB','צלע בסיס ראשונה','first base side','a'],a),
    eq('b',['BC','צלע בסיס שנייה','second base side','b'],b),eq('h',['C'+top,...height],h)];
  const facts = [
    oldQuestion ? answer('projection',0,['ההיטל','projection'],[projStatement,'ההיטל הוא אלכסון הבסיס','Projection is the base diagonal','AC is the projection']) :
      statement('projection',projStatement,'The projection is the base diagonal',`proj(A${top})=AC`),
    answer('d',oldQuestion?1:0,diagonal),
    eq('tan',tangentNames,`${h}/${length}`),
    eq('hyp',['אלכסון התיבה','space diagonal','A'+top],`sqrt(${a}^2+${b}^2+${h}^2)`),
    degrees(answer('angle',oldQuestion?2:1,[...angleNames,tag,'angle with the base','זווית עם הבסיס'])),
  ];
  return proof(givens,facts,oldQuestion?['projection','angle']:['d','angle'],[
    rule('projection',projection,'box'),rule('d',pyth,'box','a','b'),rule('d',pyth,'projection','a','b'),
    rule('tan',tan,'d','h','box'),rule('tan',tan,'d','h','projection'),
    rule('angle',inverseTangent,'tan'),rule('angle',linePlane,'box','d','h'),
    rule('angle',diagonalAngle,'box','a','b','h'),
    rule('hyp',pyth,'box','d','h'),rule('hyp',pyth,'box','a','b','h'),
    rule('angle',cos,'box','d','hyp'),rule('angle',sin,'box','h','hyp'),
  ]);
}

function squarePyramid(side,h) {
  return proof([square(),eq('side',['AB','צלע הבסיס','base side','a'],side),eq('h',['SO','OS',...height],h)],[
    eq('diag',['AC','BD','אלכסון הבסיס','base diagonal'],`${side}*sqrt(2)`),
    answer('r',0,['AO','OA','OB','OC','OD','מרחק מהמרכז לקודקוד','centre-to-vertex distance','r']),
    answer('edge',1,['SA','AS','SB','SC','SD','מקצוע צדדי','lateral edge']),
  ],['r','edge'],[
    rule('diag',pyth,'pyramid','side'),rule('r',halfDiagonal,'pyramid','diag'),
    rule('r',because('מחצית אלכסון ריבוע','Half the diagonal of a square'),'pyramid','side'),
    rule('edge',pyth,'pyramid','r','h'),rule('edge',because('משפט פיתגורס בבסיס ובחתך האנכי','Pythagoras in the base and vertical section'),'pyramid','side','h'),
  ]);
}

function prism(area, baseProjection, tangent) {
  return proof([rightPrism(),eq('area',['שטח הבסיס','base area','S'],area),
    eq('projection',diagonal,baseProjection),eq('tan',tangentNames,tangent)],
  [answer('h',0,height),answer('volume',1,['V','נפח','volume'])],['h','volume'],[
    rule('h',tan,'prism','projection','tan'),rule('volume',prismVolume,'prism','area','h'),
    rule('volume',because('הצבת הגובה מנוסחת הטנגנס בנוסחת הנפח','Substitute the tangent height into the volume formula'),'prism','area','projection','tan'),
  ]);
}

function pyramidFace() {
  const section = because('חתך מאונך לישר החיתוך של שני מישורים', 'Section perpendicular to the intersection of two planes');
  return proof([square(),eq('side',['צלע הבסיס','base side','a'],10),eq('h',['SO','OS',...height],12)],
    [answer('section',0,['החתך','section'],['החתך עובר דרך קודקוד הפירמידה, מרכז הבסיס ואמצע המקצוע','The section passes through the apex, base centre and edge midpoint','חתך SOM','section SOM']),
      eq('run',['OM','MO','מרחק המרכז מאמצע המקצוע','centre to edge midpoint'],5),
      eq('tan',tangentNames,'12/5'),degrees(answer('angle',1,[...angleNames,'∠SMO','זווית בין המישורים','angle between planes']))],
    ['angle'],[rule('section',section,'pyramid'),rule('run',because('מרכז הריבוע במרחק חצי צלע מכל צלע','Distance from square centre to side is half a side'),'pyramid','side'),
      rule('tan',tan,'section','run','h'),rule('angle',inverseTangent,'tan'),
      rule('angle',section,'pyramid','side','h'),rule('angle',tan,'section','run','h')]);
}

function cubeAngle() {
  const cube = statement('cube','הגוף קובייה שאורך מקצועה s','The solid is a cube of edge s');
  const projected = statement('projected','היטל אלכסון הקובייה על הפאה הוא אלכסון הפאה הנתון','The face diagonal is the projection of the space diagonal');
  const face = statement('face','אלכסון הפאה=s√2','face diagonal=s√2','d=s*sqrt(2)','d=a*sqrt(2)');
  const space = statement('space','אלכסון הקובייה=s√3','space diagonal=s√3','D=s*sqrt(3)','D=a*sqrt(3)');
  return proof([cube,projected],[face,space,
    answer('ratio',0,['cos θ','cos α','יחס האלכסונים','diagonal ratio'],['cos θ=(s√2)/(s√3)','cos α=(a√2)/(a√3)','cos(theta)=s*sqrt(2)/(s*sqrt(3))']),
    answer('cos',1,['cos θ','cos α','cos(theta)','cos(alpha)','קוסינוס הזווית','cosine']),
    statement('independent','הקוסינוס אינו תלוי באורך המקצוע','היחס אינו תלוי באורך המקצוע','The cosine is independent of edge length','The edge length cancels')],
  ['cos','independent'],[rule('face',pyth,'cube'),rule('space',pyth,'cube','face'),rule('space',pyth,'cube'),
    rule('ratio',cos,'projected','face','space'),rule('cos',calc,'ratio'),
    rule('cos',because('יחס היטל לאלכסון בקובייה','Projection to space diagonal ratio in a cube'),'cube','projected'),
    rule('independent',because('צמצום הגורם המשותף','Cancel the common factor'),'ratio'),
    rule('independent',because('הקוסינוס הוא קבוע מספרי','The cosine is a numerical constant'),'cos')]);
}

function tiltedDiagonal() {
  const spec = proof([rect(),eq('hyp',['AP','אלכסון התיבה','space diagonal'],20),
    degrees(eq('elevation',['∠PAC','α','angle with the base','זווית עם הבסיס'],30)),
    degrees(eq('azimuth',['∠CAB','β','angle in the base','זווית בבסיס'],60))],
    [answer('h',0,['CP','PC',...height]),eq('proj',diagonal,'10*sqrt(3)'),
      eq('a',['AB','צלע בסיס סמוכה','adjacent base side'],'5*sqrt(3)'),
      eq('b',['BC','צלע בסיס נגדית','opposite base side'],15),
      answer('sides',1,['(AB,BC)','צלעות הבסיס','base dimensions','(a,b)']),
      answer('volume',2,['V','נפח','volume'])],
    ['h','sides','volume'],[rule('h',sin,'box','hyp','elevation'),rule('h',pyth,'box','hyp','proj'),
      rule('proj',cos,'box','hyp','elevation'),rule('proj',pyth,'box','hyp','h'),
      rule('a',cos,'box','proj','azimuth'),rule('b',sin,'box','proj','azimuth'),
      rule('sides',calc,'a','b'),rule('sides',because('היטלים מאונכים של אלכסון הבסיס','Resolve the base diagonal into perpendicular components'),'box','proj','azimuth'),
      rule('volume',prismVolume,'box','sides','h'),rule('volume',prismVolume,'box','a','b','h')]);
  spec.goalSets=[spec.goals,['h','a','b','volume']];
  return spec;
}

function cables() {
  return proof([statement('vertical','התורן מאונך לקרקע','The mast is perpendicular to the ground'),
    eq('first',['אורך הכבל הראשון','first cable length','L1'],10),
    degrees(eq('inclination',['זווית הכבל הראשון לקרקע','first cable inclination','α'],30)),
    eq('projection',['היטל הכבל השני','second cable projection','d'],12)],
  [answer('h',0,height),answer('length',1,['אורך הכבל השני','second cable length','L2'])],['h','length'],
  [rule('h',sin,'vertical','first','inclination'),rule('length',pyth,'vertical','projection','h'),
    rule('length',because('סינוס בכבל הראשון ופיתגורס בכבל השני','Sine in the first cable triangle and Pythagoras in the second'),'vertical','first','inclination','projection')]);
}

export function spaceSpec(id) {
  const boxes = {'core-space':[9,12,15],'core-space-2':[3,4,5],'core-space-5':[5,12,6],'core-space-8':[8,15,7],
    'space-1':[6,8,5,true],'space-6':[7,24,8],'space-9':[20,21,9]};
  const pyramids = {'core-space-3':[6,4],'core-space-6':[8,5],'core-space-9':[10,6],'space-7':[12,7],'space-10':[14,8]};
  const prisms = {'core-space-4':[6,8,'4/8'],'core-space-7':[7,9,'5/9'],'space-8':[9,11,'7/11']};
  if (Object.hasOwn(boxes,id)) return rectangularBox(id,...boxes[id]);
  if (Object.hasOwn(pyramids,id)) return squarePyramid(...pyramids[id]);
  if (Object.hasOwn(prisms,id)) return prism(...prisms[id]);
  if (id==='space-2') return pyramidFace();
  if (id==='space-3') return cubeAngle();
  if (id==='space-5') return tiltedDiagonal();
  if (id==='core-space-10') return cables();
}
