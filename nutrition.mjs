// USDA FoodData Central SR Legacy (April 2018). Values per 100 g edible portion:
// [kcal, protein g, carbohydrate g, fat g]. Numeric comments are FDC record IDs.
const per100g = {
  // Common generic food entries and representative package values (per 100 g).
  choySum: [20, 1.6, 3, 0.2], spinach: [23, 2.9, 3.6, 0.4], waterSpinach: [19, 2.6, 3.1, 0.2],
  celery: [14, 0.7, 3, 0.2], cauliflower: [25, 1.9, 5, 0.3], vermicelli: [351, 0.2, 86, 0.1],
  napa: [16, 1.2, 3.2, 0.2], sesamePaste: [595, 17, 21, 54], celtuce: [18, 0.9, 3.7, 0.3],
  ume: [200, 1, 49, 0.2], zucchini: [17, 1.2, 3.1, 0.3], onion: [40, 1.1, 9.3, 0.1],
  mushroom: [28, 2.8, 4.9, 0.3], belly: [518, 9.3, 0, 53], cookingWine: [46, 0, 1.5, 0],
  darkSoy: [60, 5, 10, 0], rockSugar: [387, 0, 100, 0], driedChili: [282, 13, 50, 14],
  leek: [32, 1.8, 7.3, 0.2], daikon: [18, 0.6, 4.1, 0.1], brisket: [240, 18, 0, 18],
  blackPepper: [251, 10.4, 64, 3.3], cilantro: [23, 2.1, 3.7, 0.5], stock: [10, 1, 0.6, 0.4],
  stickyBeanPaste: [175, 4, 30, 4], duck: [202, 18, 0, 14], beer: [43, 0.5, 3.6, 0],
  tofuSheet: [145, 16, 4, 7.5], snowPea: [42, 2.8, 7.6, 0.2], sausage: [415, 18, 10, 34],
  shank: [202, 21, 0, 13], starAnise: [337, 18, 50, 16], chiliOil: [884, 0, 0, 100],
  butter: [717, 0.9, 0.1, 81.1], mandarinFish: [97, 17.7, 0, 2.3], bream: [127, 18, 0, 5.6],
  clam: [74, 12.8, 2.6, 1], carp: [127, 17.8, 0, 5.6], tangerinePeel: [350, 5, 80, 2],
  lamb: [206, 20, 0, 14], tremella: [284, 10, 74, 1], lotusSeed: [332, 15.4, 64.5, 2],
  salmon: [208, 20.4, 0, 13.4], gochujang: [220, 4, 44, 3], wheatNoodles: [240, 8, 49, 1],
  ham: [145, 21, 1.5, 5.5], bean: [31, 1.8, 7, 0.2], flour: [364, 10.3, 76.3, 1],
  tartShell: [518, 7, 43, 36], cream: [340, 2.8, 2.8, 36], milk: [61, 3.2, 4.8, 3.3],
  taro: [112, 1.5, 26.5, 0.2], boiledYolk: [322, 15.9, 3.6, 26.5], powderSugar: [389, 0, 100, 0],
  lowGlutenFlour: [362, 8.2, 78, 0.9], sesameOil: [884, 0, 0, 100], sesame: [573, 17.7, 23.4, 49.7],
  chiliPowder: [282, 13.5, 50, 14.3], milletChili: [40, 1.9, 8.8, 0.4],
  carrot: [41, 0.93, 9.58, 0.24], // 170393
  luffa: [20, 1.2, 4.35, 0.2], // 168414
  ribs: [277, 15.47, 0, 23.4], // 167853
  egg: [143, 12.56, 0.72, 9.51], // 171287
  tomato: [18, 0.88, 3.89, 0.2], // 170457
  potato: [77, 2.05, 17.49, 0.09], // 170026
  cucumber: [15, 0.65, 3.63, 0.11], // 168409
  tofu: [144, 17.27, 2.78, 8.72], // 172475
  greens: [13, 1.5, 2.18, 0.2], // 170390
  corn: [86, 3.27, 18.7, 1.35], // 169998
  chicken: [120, 22.5, 0, 2.62], // 171077
  broccoli: [34, 2.82, 6.64, 0.37], // 170379
  oil: [884, 0, 0, 100], // 172336
  soy: [53, 8.14, 4.93, 0.57], // 174277
  vinegar: [21, 0, 0.93, 0], // 173469
  fish: [97, 17.73, 0, 2.33], // 171948, striped bass as a reference
  ginger: [80, 1.82, 17.77, 0.75], // 169231
  lotus: [74, 2.6, 17.23, 0.1], // 169250
  edamame: [109, 11.22, 7.61, 4.73], // 168410
  rice: [365, 7.13, 79.95, 0.66], // 169756
  garlic: [149, 6.4, 33.1, 0.5],
  cabbage: [25, 1.3, 5.8, 0.1],
  lettuce: [15, 1.4, 2.9, 0.2],
  oyster: [51, 1.4, 10.9, 0.3],
  scallion: [32, 1.8, 7.3, 0.2],
  thigh: [121, 19.7, 0, 4.1], // Boneless, skinless.
  wing: [191, 17.5, 0, 12.9], // Meat and skin.
  cola: [41, 0, 10.6, 0],
  peanut: [587, 24.4, 21.3, 49.7],
  pepper: [20, 0.9, 4.6, 0.2],
  shiitake: [34, 2.2, 6.8, 0.5],
  pork: [120, 20.7, 0, 3.5], // Tenderloin, lean only.
  eggplant: [25, 1, 5.9, 0.2],
  porkMince: [263, 16.9, 0, 21.2],
  beanPaste: [105, 5, 16, 2.5], // Typical broad bean chili paste label.
  shrimp: [85, 20.1, 0, 0.5],
  beef: [150, 21.6, 0, 6.3], // Lean steak reference.
  laver: [300, 40, 30, 4], // Typical plain dried laver label.
  wintermelon: [13, 0.4, 3, 0.2],
  kelp: [43, 1.7, 9.6, 0.6],
  cookedRice: [130, 2.7, 28.2, 0.3],
  noodle: [371, 13, 74.7, 1.5], // Dry wheat noodles.
  redBean: [329, 19.9, 62.9, 0.5],
  sugar: [387, 0, 100, 0],
  starch: [381, 0.3, 91.3, 0.1],
};

const ingredientDataUrl = 'https://fdc.nal.usda.gov/download-datasets/';
const packaged = {
  dumpling: {
    perItem: [176 / 6, 10 / 6, 23 / 6, 5 / 6],
    note: '按每个约 19 克的猪肉鸡肉水饺估算。',
    url: 'https://www.ajinomoto.com.ph/product/ajinomoto-gyoza-japanese-style-dumpling-pork-chicken/',
  },
  tangyuan: {
    perItem: [60, 1, 10, 2.25],
    note: '按每个约 20 克的黑芝麻汤圆估算。',
    url: 'https://www.weichuanusa.com/products/groceries/snacks-beverages/classic-rice-ball-with-black-sesame/',
  },
  zongzi: {
    perItem: [1081 / 4.184, 6.8, 40.3, 7.8],
    note: '按每个可食部分约 100 克的肉粽估算。',
    url: 'https://www.woolworths.com.au/shop/productdetails/804487/wufangzhai-rice-dumpling-with-pork',
  },
};
const gramsPerItem = { carrot: 61, luffa: 178, egg: 50, tomato: 123, potato: 213, cucumber: 301, corn: 102 };
const packagedEstimateIds = new Set('beanPaste laver ume vermicelli stock stickyBeanPaste sausage gochujang wheatNoodles ham tartShell cookingWine chiliOil'.split(' '));
const seasoningGramsForTwo = { oil: 10, soy: 10, vinegar: 5 };
const edibleFraction = { ribs: 0.6, fish: 0.6, wing: 0.6, mandarinFish: 0.6, bream: 0.6, carp: 0.6, duck: 0.6 };

function rounded([kcal, protein, carbs, fat], factor) {
  const grams = (value) => Math.round(value * factor * 10) / 10;
  return { kcal: Math.round(kcal * factor), protein: grams(protein), carbs: grams(carbs), fat: grams(fat) };
}

export function estimateNutrition(items, baseServings, servings = baseServings) {
  const sum = [0, 0, 0, 0];
  const assumptions = [];
  let source = { label: 'USDA FoodData Central', url: ingredientDataUrl };
  for (const { id, qty, unit, utility } of items) {
    if (utility || id === 'salt') continue;
    const product = packaged[id];
    if (product) {
      product.perItem.forEach((value, index) => { sum[index] += value * qty; });
      assumptions.push(product.note);
      source = { label: '包装营养资料', url: product.url };
      continue;
    }
    const data = per100g[id];
    if (!data) return null;
    const grams = qty === null
      ? seasoningGramsForTwo[id] * baseServings / 2
      : unit === '克' ? qty * (edibleFraction[id] ?? 1) : qty * gramsPerItem[id];
    if (!Number.isFinite(grams)) return null;
    data.forEach((value, index) => { sum[index] += value * grams / 100; });
  }
  const ratio = servings / baseServings;
  const oil = items.find(({ id }) => id === 'oil');
  if (oil) assumptions.push(`按用油 ${(oil.qty ?? seasoningGramsForTwo.oil * baseServings / 2) * ratio} 克计。`);
  if (items.some(({ id }) => Object.hasOwn(edibleFraction, id))) assumptions.push('带骨食材按约六成可食部分计算。');
  if (items.some(({ id }) => id === 'cola')) assumptions.push('按全部可乐和用油计入，实际热量会随剩余酱汁变化。');
  if (items.some(({ id }) => packagedEstimateIds.has(id))) {
    assumptions.push('加工食材、酱料和酒类按常见包装营养值估算。');
    source = { ...source, label: 'USDA FoodData Central 及常见包装营养值' };
  }
  if (items.some(({ id }) => Object.hasOwn(packaged, id))) assumptions.push('实际数值请参考手头的包装。');
  else assumptions.push('食材大小、用油量和实际吃下的份量会影响结果。');
  return { perServing: rounded(sum, 1 / baseServings), total: rounded(sum, ratio), assumptions, source };
}
