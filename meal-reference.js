(() => {
  let catalog;
  function list() {
    if (!catalog) {
      catalog = fetch('reference/foods.json').then(async response => {
        if (!response.ok) throw Error('Reference unavailable');
        const rows = await response.json();
        const ids = new Set();
        for (const row of rows) {
          if (typeof row.id !== 'string' || ids.has(row.id) || !row.name ||
              !Number.isFinite(row.gi) || row.gi <= 0 ||
              !Number.isFinite(row.carbPer100) || row.carbPer100 <= 0 || row.carbPer100 > 100 ||
              typeof row.source !== 'string' || !/^https:\/\//.test(row.source)) {
            throw Error('Invalid food reference');
          }
          ids.add(row.id);
        }
        return rows;
      }).catch(error => { catalog = null; throw error; });
    }
    return catalog;
  }
  function estimate(foods, records) {
    const entries = foods.map(food => {
      const reference = records.find(row => row.id === food.referenceId);
      const grams = food.grams;
      if (!reference || !Number.isFinite(grams) || grams <= 0) {
        return {food, reference:null, gl:null};
      }
      return {food, reference, gl:reference.gi * reference.carbPer100 * grams / 10000};
    });
    const covered = entries.filter(entry => entry.gl !== null).length;
    const total = covered && covered === entries.length ?
      entries.reduce((sum, entry) => sum + entry.gl, 0) : null;
    return {entries, covered, total};
  }
  window.GlanceReference = {list, estimate};
})();
