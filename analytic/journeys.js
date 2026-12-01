// IDs belong to the original questions. The lists give their teaching order for
// each level, including a few earlier-level prerequisites for a sparse stage.
// The last number selects a multipart problem in the mixed workbook.
const stages = {
  segments: {
    3: ['3-3 3-11 3-23 3-18 3-25 3-29',4],
    4: ['4-1 4-13 4-30',11],
    5: ['4-1 5-1 4-13 4-30',31],
  },
  distance: {
    3: ['3-2 3-13 extra-2 3-16 extra-1 3-30',6],
    4: ['extra-1 3-30 4-22',19],
    5: ['5-21 5-11 5-22',27],
  },
  slope: {
    3: ['3-1 extra-1 3-14 3-8 extra-2 extra-3 3-21 extra-4 extra-5',3],
    4: ['extra-4 3-21 4-21',15],
  },
  lines: {
    3: ['3-4 extra-2 3-12 extra-1 extra-4 extra-3 extra-5 extra-6',8],
    4: ['extra-4 4-11 4-12',14],
    5: ['extra-5 4-11 4-12',28],
  },
  relations: {
    3: ['3-5 3-6 3-7 3-22 3-24 3-15 3-20',2],
    4: ['4-2 bisector 4-16 4-23',16],
    5: ['4-2 4-16 5-12 4-23',33],
  },
  polygons: {
    3: ['3-9 3-10 3-17 3-27 3-26 3-28',5],
    4: ['4-4 4-5 4-6 4-15 4-14 4-24 4-26',20],
    5: ['4-6 5-3 4-24 4-26',26],
  },
  circles: {
    4: ['4-7 extra-1 4-17 4-10 extra-2 4-19 4-25 4-28 4-29',13],
    5: ['4-17 5-4 4-25 4-28',24],
  },
  chords: {
    4: ['4-8 4-9 extra-1 4-18 4-27 4-20',12],
    5: ['4-9 5-14 5-5 5-23 5-15',32],
  },
  parabolas: {5:['5-7 extra-4 extra-1 extra-2 extra-6 extra-7 extra-3 extra-5 5-20 5-25',21]},
  ellipses: {5:['extra-1 extra-2 5-8 extra-3 extra-4 extra-5 5-18 5-19 5-26 5-29',22]},
  hyperbolas: {5:['extra-1 extra-3 extra-6 5-9 extra-2 extra-4 extra-5 5-17 5-27 5-28',23]},
  loci: {
    3: ['meeting-1 3-19',9],
    4: ['3-19 extra-3 5-2',17],
    5: ['extra-1 extra-3 5-2 extra-2 5-6 5-16 5-24 5-10 5-30',25],
  },
  mixed: {
    3: ['2 7 3 1 5 4 12 9 6 10 13 8 14 11 15',10],
    4: ['17 16 18 22 19 21 25 20 27 23 24 28 31 29 26 33 30 32',18],
    5: ['34 35 40 42 36 43 39 37 41 44 45 38 47 46 49 48 50',30],
  },
};
export function unitJourney(topic,unit){
  const plan=stages[topic]?.[unit];
  if(!plan)return null;
  const ids=plan[0].split(' ').map(id=>topic==='mixed'?'mix-'+id:id);
  return {ids,final:plan[1]};
}
export function stageUnits(topic){return Object.keys(stages[topic]);}
