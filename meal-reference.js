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
  // Aliases describe whole dishes. Substring matching would turn rice pudding
  // into rice, or an apple pie into a piece of fruit.
  const aliases = {
    'white-rice-cooked': ['white rice', 'steamed white rice', 'cooked white rice', 'plain cooked white rice', 'rice, white, cooked', 'plain white rice', 'plain steamed white rice', '白米饭', '白米飯', '熟白米饭', '蒸白米饭', '白飯', '白饭'],
    'pandan-waffle': ['pandan waffles', '斑斓华夫饼', '班兰华夫饼'],
    'char-siu-bao': ['steamed char siu bao', 'steamed cha siu bao', '蒸叉烧包', '蒸叉燒包'],
    'youtiao': ['you tiao', 'fried dough stick', 'chinese fried dough stick', '油条', '油條'],
    'kaya-butter-toast': ['kaya butter toast', '咖椰牛油吐司'],
    'steamed-white-bun': ['mantou', 'plain mantou', 'plain steamed wheat bun', '白馒头', '白饅頭', '馒头', '饅頭'],
    'red-bean-pau': ['steamed red bean bun', '豆沙包', '紅豆沙包'],
    'rice-idli': ['rice idli'],
    'rice-dosa': ['plain rice dosa'],
    'whole-grain-biscuit': ['plain whole grain biscuit', '原味全谷饼干'],
    'peanut-butter-biscuit': ['whole grain peanut butter biscuit', '全谷花生酱饼干'],
    'sugar-doughnut': ['sugar coated donut', 'sugar coated doughnut', '砂糖甜甜圈'],
    'seedless-grapes': ['seedless grapes', '无籽葡萄', '無籽葡萄'],
    'chinese-pear': ['chinese pear', 'fresh chinese pear', '中国梨', '中國梨'],
    'cantaloupe': ['cantaloupe', 'fresh cantaloupe', 'cantaloupe melon', '哈密瓜'],
    'watermelon': ['watermelon', 'fresh watermelon', '西瓜'],
    'carabao-mango': ['ripe carabao mango', '熟卡拉宝芒果'],
    'papaya': ['papaya', 'fresh papaya', '木瓜'],
    'red-apple': ['red apple', 'fresh red apple', 'red apples', '红苹果', '紅蘋果'],
    'pineapple': ['pineapple', 'fresh pineapple', '菠萝', '鳳梨', '凤梨'],
    'white-guava': ['white fleshed guava', '白肉番石榴'],
    'barbecue-pork-puff': ['baked char siu puff', '叉烧酥', '叉燒酥'],
    'yangzhou-fried-rice': ['yangzhou fried rice', 'yeung chow fried rice', '扬州炒饭', '揚州炒飯'],
    'ma-lai-cake': ['ma lai go', 'ma lai gao', '马拉糕', '馬拉糕'],
    'tuna-bun': ['hong kong tuna bun', '港式吞拿鱼包'],
    'lotus-leaf-sticky-rice': ['lotus leaf sticky rice', 'lo mai gai', '荷叶糯米鸡', '荷葉糯米雞'],
    'glutinous-rice-roll': ['steamed glutinous rice roll', '蒸糯米卷'],
    'pineapple-bun': ['pineapple bun', 'bolo bao', '菠萝包', '菠蘿包'],
    'peanut-butter-jam-toast': ['peanut butter and jam toast', '花生酱果酱吐司'],
    'beef-rice-noodles': ['beef chow fun', 'stir fried beef rice noodles', '干炒牛河', '乾炒牛河'],
    'hong-kong-egg-tart': ['hong kong egg tart', '港式蛋挞', '港式蛋撻'],
    'steamed-vermicelli-roll': ['plain cheung fun', 'plain rice noodle rolls', '斋肠粉', '齋腸粉'],
    'rice-congee': ['plain white rice congee', 'white rice congee', 'plain rice congee', 'plain rice porridge', 'plain white rice porridge', '白粥', '大米粥', '白米粥'],
    'foxtail-millet-porridge': ['plain foxtail millet porridge', 'foxtail millet porridge', '小米粥'],
    'cooked-foxtail-millet': ['plain cooked foxtail millet', 'cooked foxtail millet', '小米饭', '小米飯'],
    'singapore-fried-vermicelli': ['singapore fried rice vermicelli', 'singapore style fried rice vermicelli', '星洲炒米粉', '星洲炒米'],
    'raisins': ['raisins', '葡萄干', '葡萄乾'],
    'dried-apricots': ['dried apricot', 'dried apricots', '杏干', '杏乾'],
    'dried-jujubes': ['dried jujubes', 'dried red dates', '干红枣', '乾紅棗'],
    'dried-apples': ['dried apple', 'dried apples', '苹果干', '蘋果乾']
  };

  const choices = [
    [['rice', 'steamed rice', 'cooked rice', '米饭', '米飯', '蒸米饭', '蒸米飯'], ['white-rice-cooked', 'yangzhou-fried-rice', 'jasmine-rice', 'basmati-rice']],
    [['fried rice', '炒饭', '炒飯'], ['yangzhou-fried-rice']],
    [['congee', 'rice porridge', '粥', '稀饭', '稀飯', 'porridge'], ['rice-congee', 'foxtail-millet-porridge']],
    [['jasmine rice', '茉莉香米饭', '泰国香米饭'], ['jasmine-rice']],
    [['basmati rice', '印度香米饭'], ['basmati-rice']],
    [['red rice', '红米饭', '紅米飯'], ['thai-red-rice']],
    [['stir fried noodles', 'fried noodles', 'noodles', 'chinese noodles', '面条', '麵條', '炒面'], ['beef-rice-noodles', 'singapore-fried-vermicelli', 'steamed-vermicelli-roll']],
    [['rice noodles', 'vermicelli', '米粉', '米线', '河粉'], ['singapore-fried-vermicelli', 'beef-rice-noodles', 'steamed-vermicelli-roll']],
    [['cheung fun', '肠粉', '腸粉'], ['steamed-vermicelli-roll']],
    [['steamed bun', 'bun', 'bao', 'baozi', '包子'], ['steamed-white-bun', 'char-siu-bao', 'red-bean-pau']],
    [['char siu bao', 'cha siu bao', '叉烧包', '叉燒包'], ['char-siu-bao']],
    [['idli'], ['rice-idli']],
    [['dosa'], ['rice-dosa']],
    [['doughnut', 'donut', '甜甜圈'], ['sugar-doughnut']],
    [['apple', 'apples', '苹果', '蘋果'], ['red-apple']],
    [['mango', '芒果'], ['carabao-mango']],
    [['guava', '番石榴'], ['white-guava']],
    [['pear', '梨'], ['chinese-pear']],
    [['grapes', '葡萄'], ['seedless-grapes']],
    [['egg tart', '蛋挞', '蛋撻'], ['hong-kong-egg-tart']]
  ];

  const recognizedOnly = [
    ['Plain tofu', ['tofu', 'plain tofu', 'firm tofu', 'soft tofu', 'silken tofu', 'plain bean curd', '豆腐', '原味豆腐', '嫩豆腐', '老豆腐']],
    ['Bok choy', ['bok choy', 'bok choi', 'pak choi', 'pak choy', 'baby bok choy', '小白菜', '上海青', '青梗菜']],
    ['Chinese cabbage', ['chinese cabbage', 'napa cabbage', '白菜', '大白菜']]
  ];

  function normalize(name) {
    return String(name || '').normalize('NFKC').toLowerCase().trim()
      .replace(/[-‐‑–—_]/g, ' ').replace(/\s+/g, ' ')
      .replace(/^(?:(?:a|one|two|\d+) )?(?:bowls?|plates?|servings?) of /, '')
      .replace(/^(?:[一两兩二三四半]|\d+)\s*[碗盘盤份]\s*/, '');
  }

  function match(name, records, suggestedId) {
    const key = normalize(name);
    const result = {id:null, candidates:[], recognized:null};
    if (!key) return result;

    for (const row of records) {
      const labels = [row.name, ...(aliases[row.id] || []), ...(row.aliases || [])];
      if (labels.some(label => normalize(label) === key)) result.candidates.push(row.id);
    }
    if (result.candidates.length === 1) {
      result.id = result.candidates.pop();
      return result;
    }
    if (result.candidates.length > 1) return result;

    const known = recognizedOnly.find(([, labels]) => labels.includes(key));
    if (known) {
      result.recognized = known[0];
      return result;
    }
    const group = choices.find(([labels]) => labels.includes(key));
    if (group) {
      const available = new Set(records.map(row => row.id));
      result.candidates = group[1].filter(id => available.has(id));
      // A model hint may prioritize a plausible choice, never supply missing
      // recipe details or silently pick a GI for an ambiguous dish.
      if (result.candidates.includes(suggestedId)) {
        result.candidates = [suggestedId, ...result.candidates.filter(id => id !== suggestedId)];
      }
    }
    return result;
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
    const subtotal = covered ? entries.reduce((sum, entry) => sum + (entry.gl ?? 0), 0) : null;
    const total = covered === entries.length ? subtotal : null;
    return {entries, covered, total, subtotal};
  }
  window.GlanceReference = {list, estimate, match};
})();
