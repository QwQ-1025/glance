/* global tflite_web_api_ModuleFactory, GlanceEngine */
let pendingRunner;
async function readAsset(url, mode) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Could not load an app resource.');
  return mode === 'json' ? response.json() : new Uint8Array(await response.arrayBuffer());
}
async function loadRunner(packed) {
  if (!self.GLANCE_BUNDLED) importScripts('lite.js', 'engine.js');
  const [model, wasm, labels] = packed ?
    [new Uint8Array(packed.model), new Uint8Array(packed.wasm), packed.labels] :
    await Promise.all([readAsset('food.tflite'), readAsset('lite.wasm'), readAsset('labels.json', 'json')]);
  const runtime = await tflite_web_api_ModuleFactory({wasmBinary: wasm});
  return GlanceEngine.makeRunner(runtime, model, labels);
}
self.onmessage = async ({data}) => {
  try {
    if (!pendingRunner) {
      self.postMessage({id:data.id, status:'Loading food recognition on this device…'});
      pendingRunner = loadRunner(data.packed).catch(error => { pendingRunner = null; throw error; });
    }
    const predict = await pendingRunner;
    self.postMessage({id:data.id, status:'Checking the dish in your photo…'});
    self.postMessage({id:data.id, matches:predict(new Uint8Array(data.rgb))});
  } catch (error) {
    self.postMessage({id:data.id, error:'Recognition could not finish on this device.'});
  }
};
