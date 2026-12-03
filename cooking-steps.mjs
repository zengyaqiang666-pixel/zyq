// Quantities are for two servings. String entries use the recipe's ingredient quantity.
// An explicit quantity may be followed by a displayed name and a flag to keep it fixed.
const rinseRibs = [
  '大火煮开', '煮开后约 2–3 分钟', ['ribs', ['water', 1500, '焯水用的清水', true]],
  '排骨冷水下锅，水盖过排骨约 2 厘米。开大火煮到水面翻滚，撇去浮沫，再用漏勺捞出，倒掉焯水。锅小就分批焯。',
  'blanch',
];
const stewRibs = [
  '大火煮开，再转小火', '小火约 40 分钟', ['ribs', 'water'],
  '把焯过的排骨和清水放入净锅。先开大火，整面汤都冒泡后转小火，锅盖留一条缝。保持汤面只间歇冒小泡。做多份时用较大的锅，开锅后从 40 分钟起检查软硬。',
  'simmer',
];
const carrotPrep = [
  '不开火', '约 5 分钟', ['ribs', 'carrot'],
  '排骨准备成约 4–5 厘米的小段。胡萝卜洗净、去皮，切成约 2 厘米的滚刀块。切过生排骨的刀和砧板清洗后再用。',
  'prep',
];

const details = {
  'luffa-ribs': [
    ['不开火', '约 5 分钟', ['ribs', 'carrot', 'luffa'], '排骨准备成约 4–5 厘米的小段。胡萝卜切约 2 厘米的块，丝瓜去皮后先放一边，等快下锅时再切。切过生肉的刀和砧板要清洗后再用。', 'prep'],
    rinseRibs, stewRibs,
    ['小火保持微沸', '约 10–15 分钟', ['carrot'], '排骨炖软后倒进胡萝卜块。若倒入后完全不冒泡，先转中火煮回微沸，再调小火。用筷子试扎最大的一块胡萝卜。', 'simmer'],
    ['小火煮熟，再关火', '约 2–4 分钟', ['luffa', ['salt', 2]], '把丝瓜切成约 3 厘米的滚刀块，下进微沸的汤里。从第 2 分钟开始试夹，变软且仍能整块夹起就关火。先加大半份盐，尝汤后再决定要不要加完。', 'simmer'],
  ],
  'carrot-ribs': [
    carrotPrep, rinseRibs, stewRibs,
    ['小火保持微沸', '约 10–15 分钟', ['carrot', ['salt', 2]], '倒入胡萝卜块，等汤重新微沸再开始计时。保持小火，最大的一块胡萝卜扎透后关火。先加大半份盐，尝味后再决定是否加完。', 'simmer'],
  ],
  'fried-luffa': [
    ['不开火', '约 3 分钟', ['luffa'], '丝瓜现削皮，去掉两端，切成约 2–3 厘米的滚刀块。把表面的水沥掉再下锅。', 'prep'],
    ['中火', '约 2–3 分钟', ['luffa', ['oil', 10], ['water', 15, '锅干时可加清水']], '中火温锅，加油转一下锅。油变得容易流动时倒入丝瓜，每隔几秒翻一次。锅底发干才沿锅边加水。', 'wok'],
    ['中火翻匀，再关火', '约 15–30 秒', [['salt', 1]], '丝瓜变软后把盐均匀撒进锅里，翻几下就关火，马上盛出。', 'serve'],
  ],
  'tomato-egg': [
    ['不开火', '约 4 分钟', ['tomato', 'egg', ['salt', 1]], '番茄去蒂后切约 2 厘米的小块。鸡蛋磕入碗里，加盐打散，打到看不见明显的蛋白条纹。', 'prep'],
    ['中火温锅，转中小火', '约 1–2 分钟', ['egg', ['oil', 6]], '中火温锅，下油转匀，油能轻松流动时倒入蛋液。调到中小火，从锅边往中间推，等没有流动的蛋液时盛出。', 'egg'],
    ['中火', '约 2–3 分钟', ['tomato', ['oil', 4]], '锅里加剩下的油和番茄。先翻炒约 1 分钟，再用锅铲轻压几块，让汁水出来。保持中火炒到能看到锅底的红色汤汁。', 'wok'],
    ['中小火合炒，再关火', '约 30–60 秒', ['egg', ['salt', 1, '按口味补盐']], '把炒好的鸡蛋倒回锅，用锅铲切成大块，轻翻几下让鸡蛋裹住番茄汁。尝过味道再少量补盐，关火盛出。', 'serve'],
  ],
  'carrot-egg': [
    ['不开火', '约 5 分钟', ['carrot', 'egg'], '胡萝卜切成约 2 毫米的细丝。鸡蛋打散到颜色均匀，看不到成团的蛋白。', 'prep'],
    ['中火温锅，转中小火', '约 1–2 分钟', ['egg', ['oil', 6]], '中火温锅下油，倒入蛋液后转中小火，从锅边慢慢往中间推。看不到流动的蛋液时盛出。', 'egg'],
    ['中火', '约 3–4 分钟', ['carrot', ['oil', 4], ['salt', 1]], '加剩余的油，把胡萝卜丝摊开炒约 2–3 分钟。夹起一根能弯曲时倒回鸡蛋，加盐翻约 30 秒就关火。', 'wok'],
  ],
  'potato-carrot': [
    ['不开火', '约 6 分钟', ['potato', 'carrot'], '土豆和胡萝卜切成约 2 毫米的细丝。土豆丝用凉水快速冲洗，沥干再下锅。', 'prep'],
    ['中火', '约 1–2 分钟', ['carrot', ['oil', 10]], '中火温锅倒油，油变得容易流动时加胡萝卜丝，摊开翻炒，炒到略微变软。', 'wok'],
    ['中火', '约 3–4 分钟', ['potato', ['salt', 2], ['water', 15, '锅干时可加清水']], '把土豆丝倒进去，保持中火不停翻动。锅干时沿边淋少量水，炒到土豆丝夹得断再放盐。份量大时分批炒。', 'wok'],
  ],
  cucumber: [
    ['不开火', '约 4 分钟', ['cucumber'], '洗净黄瓜并擦干。刀面平放，轻拍出裂口，再切约 3 厘米的小段。去掉太多的碎籽。', 'prep'],
    ['不开火', '静置约 3 分钟', [['salt', 2], ['vinegar', 5]], '把黄瓜放进拌碗，倒入醋，加大半份盐拌匀。静置后尝一下，按口味补盐即可。', 'mix'],
  ],
  'tofu-greens': [
    ['不开火', '约 5 分钟', ['tofu', 'greens'], '豆腐切成约 2 厘米的方块。青菜掰开洗净，把较厚的菜梗和菜叶分开放。', 'prep'],
    ['大火煮开，再转小火', '小火约 5 分钟', ['water', 'tofu'], '清水大火烧开，下豆腐，再转小火让水面间歇冒小泡。别用铲子来回翻，轻晃锅就能让豆腐分开。', 'simmer'],
    ['中小火', '约 1–2 分钟', ['greens', ['salt', 2]], '先下菜梗，继续小滚约 1 分钟，再放菜叶煮约 30 秒。菜梗熟透、叶子刚软时，关火加盐。', 'simmer'],
  ],
  'corn-ribs': [
    ['不开火', '约 5 分钟', ['ribs', 'corn', 'carrot'], '准备约 4–5 厘米的排骨段。玉米切成约 3–4 厘米的短段，胡萝卜切成约 2 厘米的块。玉米难切时请在买菜时切好。', 'prep'],
    rinseRibs, stewRibs,
    ['中火煮回微沸，再转小火', '约 15–20 分钟', ['corn', 'carrot', ['salt', 2]], '把玉米和胡萝卜倒进去，中火煮回微沸后转小火。胡萝卜能被筷子扎透、玉米熟透后关火，尝味加盐。', 'simmer'],
  ],
  'broccoli-chicken': [
    ['不开火', '约 5 分钟', ['chicken', 'broccoli', ['soy', 10]], '鸡肉顺着薄的一面切成约 4 毫米的片，拌入生抽。西兰花洗净切成约 3 厘米的小朵。鸡肉和蔬菜分开备菜。', 'prep'],
    ['大火烧开', '约 45–60 秒', ['broccoli', ['water', 1000, '焯水用的清水', true]], '先烧到水面整锅翻滚，再放西兰花。水重新煮开后稍煮，颜色亮绿就捞出，彻底沥水。', 'blanch'],
    ['中火炒鸡肉，再合炒', '约 4–6 分钟', ['chicken', 'broccoli', ['oil', 10]], '中火把油热到能轻松流动，鸡肉片平铺下锅，翻面炒熟。最厚处达到 74°C 后，加西兰花翻约 30 秒。鸡肉多时分批炒。', 'wok'],
  ],
  'boiled-dumplings': [
    ['大火', '下锅后煮回沸腾', ['water', 'dumpling'], '烧水到持续翻滚，按包装要求下饺子。用漏勺背轻轻推开，等水重新沸腾。锅小就分批，饺子别挤在一起。', 'blanch'],
    ['中火保持小滚', '按包装标注的时间', ['dumpling'], '调到中火，让锅里有连续小气泡。按照包装说明煮足时间。若是生禽肉馅，确认最大一只的馅心达到 74°C，再用漏勺捞出。', 'serve'],
  ],
  'boiled-tangyuan': [
    ['大火烧开', '下锅后煮回沸腾', ['water', 'tangyuan'], '把清水烧到连续翻滚，再按包装要求下汤圆，轻轻推一圈防粘锅。避免用力搅拌。', 'blanch'],
    ['中小火保持小滚', '按包装标注的时间', ['tangyuan'], '水重新煮开就降到中小火。汤圆浮起后继续按包装要求煮到馅心热透，别让水激烈翻滚。用漏勺轻轻捞出。', 'simmer'],
  ],
  'steamed-zongzi': [
    ['不开火', '约 2 分钟', ['zongzi', ['water', 700, '蒸锅清水', true]], '取下熟粽子的外包装，粽叶留着，排进蒸屉，中间留空隙。向锅中加水，确保水面低于蒸屉。', 'prep'],
    ['大火烧开，再用中火续蒸', '按包装标注的时间', ['zongzi'], '从蒸锅持续出汽开始计时，转中火，让蒸汽保持稳定。按包装指引蒸到中心热透，夹出后稍晾再剥叶。', 'steam'],
  ],
  'steamed-fish': [
    ['不开火', '约 5 分钟', ['fish', 'ginger'], '用已去鳞、去内脏的鲈鱼。擦干鱼身，两侧各浅划两刀，姜切细丝，一部分铺盘底，一部分放鱼身。', 'prep'],
    ['大火上汽，保持中大火', '450 克鱼约 8–12 分钟', ['fish', ['water', 800, '蒸锅清水', true]], '蒸锅水沸、持续出汽后再放鱼盘。盖上盖保持中大火，从 8 分钟起检查厚处。鱼较大时按熟度延长，可用温度计确认最厚处达到 63°C。', 'steam'],
    ['关火', '约 1 分钟', [['soy', 10]], '用隔热夹取盘，倒掉部分蒸鱼水。把生抽沿着鱼身淋匀即可。', 'serve'],
  ],
  'lotus-ribs': [
    ['不开火', '约 6 分钟', ['lotus', 'ribs'], '莲藕去皮洗净，切成约 3 厘米的厚块。准备约 4–5 厘米的排骨段。', 'prep'],
    rinseRibs,
    ['大火煮开，再转小火', '小火约 45–60 分钟', ['ribs', 'lotus', 'water'], '把焯好的排骨、莲藕和清水一起放干净的锅里。大火煮开后转小火，锅盖留缝，保持汤面间歇冒小泡。45 分钟后检查莲藕和排骨是否变软。', 'simmer'],
    ['关火', '约 1 分钟', [['salt', 2]], '关火后先加入大部分盐，搅匀尝一口。用筷子扎最大的莲藕块，检查熟软程度，再决定是否补完剩下的盐。', 'serve'],
  ],
  'edamame-rice': [
    ['不开火', '约 5 分钟', ['rice', 'carrot', 'edamame'], '大米淘洗后沥干。胡萝卜切约 0.5 厘米的小丁，毛豆仁洗净。', 'prep'],
    ['电饭锅白米程序', '完成完整程序', ['rice', 'carrot', 'edamame', ['water', 190, '清水参考量，优先用白米水位线']], '大米放入内胆，加到对应的白米水位。把毛豆仁和胡萝卜丁铺在米上，运行完整的白米程序。检查毛豆仁熟软后再吃。', 'steam'],
    ['程序结束', '约 2 分钟', [['salt', 1, '按口味加盐']], '饭熟后用饭勺把米饭从底部翻起来，轻轻翻到毛豆和胡萝卜均匀分布。尝过再加盐。', 'mix'],
  ],
};

const measures = {
  carrot: [61, '根'], luffa: [178, '根'], egg: [50, '个'], tomato: [123, '个'],
  potato: [213, '个'], cucumber: [301, '根'], corn: [102, '根'],
  dumpling: [19, '个'], tangyuan: [20, '个'], zongzi: [100, '个'],
};
const number = (value) => Math.round(value * 10) / 10;
const countOnly = new Set(['dumpling', 'tangyuan', 'zongzi']);
const illustratedRecipes = new Set([
  'blanched-shrimp', 'boiled-dumplings', 'boiled-tangyuan', 'broccoli-chicken', 'carrot-egg', 'carrot-ribs',
  'cola-wings', 'cold-kelp', 'corn-ribs', 'cucumber', 'edamame-rice', 'egg-fried-rice', 'fried-luffa',
  'garlic-broccoli', 'garlic-eggplant', 'hand-torn-cabbage', 'kung-pao-chicken', 'laver-egg-soup', 'lotus-ribs',
  'luffa-ribs', 'mapo-tofu', 'oyster-lettuce', 'pepper-pork', 'potato-carrot', 'red-bean-soup',
  'scallion-chicken-thigh', 'scallion-noodles', 'shiitake-chicken', 'steamed-egg', 'steamed-fish',
  'steamed-zongzi', 'tofu-greens', 'tomato-beef-soup', 'tomato-egg', 'wintermelon-shrimp-soup',
]);

export function detailedSteps(recipe, servings = recipe.servings) {
  const ratio = servings / recipe.servings;
  const items = Object.fromEntries(recipe.items.map((item) => [item.id, item]));
  return recipe.steps.map((step, index) => {
    const [heat, time, ingredients, text, scene] = details[recipe.id]?.[index]
      ?? [step.heat, step.time, step.amounts, step.text, step.scene];
    const amounts = ingredients.map((entry) => {
      const [id, grams, name, fixed] = Array.isArray(entry) ? entry : [entry];
      const item = items[id];
      if (grams !== undefined) return {
        id, name, amount: `${number(grams * (fixed ? 1 : ratio))} ${id === 'water' ? '毫升' : '克'}`,
      };
      const scaledQty = item.qty * ratio;
      const measure = measures[id];
      if (!measure || item.unit === '克') return { id, amount: `${number(scaledQty)} ${item.unit}` };
      const count = number(scaledQty);
      const approximate = `约 ${Math.round(scaledQty * measure[0])} 克`;
      return { id, amount: countOnly.has(id) ? `${count} ${measure[1]}（${approximate}）`
        : `${approximate}（${count} ${measure[1]}）` };
    });
    return {
      ...step, text, heat, time, amounts, scene,
      image: illustratedRecipes.has(recipe.id) ? `/media/steps/${recipe.id}-${index + 1}.webp` : null,
    };
  });
}
