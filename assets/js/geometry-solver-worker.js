import { solveGeometry } from './geometry-solver.js';

self.onmessage = ({ data }) => {
  try {
    self.postMessage(solveGeometry(data));
  } catch {
    self.postMessage({ status: 'unsupported', rows: [] });
  }
};
