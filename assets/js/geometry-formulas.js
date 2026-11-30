const chapter = 'https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/yod5.pdf#page=14';
const similarity = {
  he: 'שני המצולעים דומים. k הוא היחס בין אורך צלע במצולע הראשון לאורך הצלע המתאימה במצולע השני.',
  en: 'The polygons are similar. The scale factor k is a side length of the first polygon divided by the corresponding side length of the second.',
};

export const geometryFormulas = [
  { id: 'similar_polygon_perimeters', title: {he:'יחס ההיקפים במצולעים דומים', en:'Perimeter ratio of similar polygons'},
    formula: 'P₁ / P₂ = k', condition: similarity, units: [5], source: chapter },
  { id: 'similar_polygon_areas', title: {he:'יחס השטחים במצולעים דומים', en:'Area ratio of similar polygons'},
    formula: 'S₁ / S₂ = k²', condition: similarity, units: [5], source: chapter },
  { id: 'perpendicular_diagonals_area', title: {he:'שטח מרובע שאלכסוניו מאונכים', en:'Area of a quadrilateral with perpendicular diagonals'},
    formula: 'S = d₁ · d₂ / 2', units: [4, 5],
    condition: {he:'d₁ ו־d₂ הם אורכי האלכסונים של המרובע, והאלכסונים מאונכים זה לזה.',
      en:'The diagonals of the quadrilateral have lengths d₁ and d₂ and are perpendicular to one another.'},
    source: 'https://meyda.education.gov.il/files/Mazkirut_Pedagogit/matematika/geometria.pdf#page=4' },
];
