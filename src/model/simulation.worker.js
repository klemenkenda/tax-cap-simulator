import { monteCarlo } from './monteCarlo.js';
self.onmessage = ({ data }) => {
  try { self.postMessage({ result: monteCarlo(data.assumptions, data.options) }); }
  catch (error) { self.postMessage({ error: error.message }); }
};
