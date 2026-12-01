export const analyticTopics = [
  {
    "id": "segments",
    "name": {
      "he": "אמצע קטע וחלוקת קטע",
      "en": "Midpoints and division of segments"
    },
    "count": 10
  },
  {
    "id": "distance",
    "name": {
      "he": "מרחקים ושיקופים",
      "en": "Distances and reflections"
    },
    "count": 10
  },
  {
    "id": "slope",
    "name": {
      "he": "שיפוע וקולינאריות",
      "en": "Slope and collinearity"
    },
    "count": 10
  },
  {
    "id": "lines",
    "name": {
      "he": "משוואת ישר וחיתוך עם הצירים",
      "en": "Line equations and intercepts"
    },
    "count": 10
  },
  {
    "id": "relations",
    "name": {
      "he": "חיתוך, מקבילות ומאונכות",
      "en": "Intersections, parallel and perpendicular lines"
    },
    "count": 12
  },
  {
    "id": "polygons",
    "name": {
      "he": "משולשים, מרובעים ושטחים",
      "en": "Triangles, quadrilaterals and areas"
    },
    "count": 14
  },
  {
    "id": "circles",
    "name": {
      "he": "משוואת מעגל ומרכזו",
      "en": "Circle equations and centres"
    },
    "count": 10
  },
  {
    "id": "chords",
    "name": {
      "he": "מיתרים, משיקים ומפגשי מעגלים",
      "en": "Chords, tangents and circle intersections"
    },
    "count": 10
  },
  {
    "id": "parabolas",
    "name": {
      "he": "פרבולה",
      "en": "Parabolas"
    },
    "count": 10
  },
  {
    "id": "ellipses",
    "name": {
      "he": "אליפסה",
      "en": "Ellipses"
    },
    "count": 10
  },
  {
    "id": "hyperbolas",
    "name": {
      "he": "היפרבולה",
      "en": "Hyperbolas"
    },
    "count": 10
  },
  {
    "id": "loci",
    "name": {
      "he": "מקומות גאומטריים",
      "en": "Loci"
    },
    "count": 11
  }
];
export const analyticStages = [
  ...analyticTopics,
  {
    "id": "mixed",
    "name": {
      "he": "שאלות משולבות",
      "en": "Mixed questions"
    },
    "count": 50
  }
];
export const analyticCount = analyticStages.reduce((n, stage) => n + stage.count, 0);
export const workbookCount = 33;
