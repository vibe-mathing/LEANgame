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
    "count": 10
  }
];
export const analyticCount = analyticTopics.reduce((n, topic) => n + topic.count, 0);
export const workbookCount = 30;
