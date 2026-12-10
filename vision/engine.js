/* Glance photo recognition. Google AIY Food V1 uses 192 × 192 RGB bytes. */
(() => {
  function makeRunner(runtime, modelBytes, labels) {
    const address = runtime._malloc(modelBytes.length);
    runtime.HEAPU8.set(modelBytes, address);
    const status = runtime.TFLiteWebModelRunner.CreateFromBufferAndOptions(address, modelBytes.length, {
      numThreads: 1, enableProfiling: false, maxProfilingBufferEntries: 0
    });
    if (!status.ok()) {
      const message = status.errorMessage();
      runtime._free(address);
      status.delete();
      throw new Error(message);
    }
    const runner = status.value();
    const input = runner.GetInputs().get(0);
    const output = runner.GetOutputs().get(0);
    if (input.shape !== '1,192,192,3' || output.data().length !== labels.length) {
      throw new Error('Unexpected food model configuration.');
    }
    return (rgb) => {
      if (rgb.length !== 192 * 192 * 3) throw new Error('Invalid RGB frame.');
      input.data().set(rgb);
      if (!runner.Infer()) throw new Error('Image inference failed.');
      // Scores are uint8 probabilities with a quantization scale of 1/256.
      const scores = output.data();
      let first = -1, nextScore = -1;
      for (let i = 0; i < scores.length; i++) {
        if (first < 0 || scores[i] > scores[first]) {
          if (first >= 0) nextScore = scores[first];
          first = i;
        } else if (scores[i] > nextScore) {
          nextScore = scores[i];
        }
      }
      const score = scores[first] / 256;
      const name = labels[first];
      if (!first || score < 0.28 || (scores[first] - nextScore)/256 < 0.06 || !name || name.startsWith('/')) return [];
      return [{name,score}];
    };
  }
  globalThis.GlanceEngine = {makeRunner};
})();
