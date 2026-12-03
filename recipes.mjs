import { creatorPosts, photos } from './recipe-media.mjs';
import { estimateNutrition } from './nutrition.mjs';
import { familyFoods, familyRecipes } from './family-recipes.mjs';
import { catalogFoods, catalogPhotos, catalogRecipes } from './catalog.mjs';

export const foods = {
  carrot: ['胡萝卜', '红萝卜'], luffa: ['丝瓜'], ribs: ['排骨', '猪肋排', '肋排', '小排'],
  egg: ['鸡蛋', '蛋'], tomato: ['番茄', '西红柿'], potato: ['土豆', '马铃薯', '洋芋'],
  cucumber: ['黄瓜', '青瓜'], tofu: ['豆腐', '嫩豆腐', '老豆腐'], greens: ['青菜', '小白菜', '上海青', '油菜', '小青菜'],
  corn: ['玉米'], chicken: ['鸡胸肉', '鸡胸', '鸡肉'], broccoli: ['西兰花', '绿花椰菜'],
  salt: ['盐', '食盐'], oil: ['油', '食用油', '植物油'], soy: ['生抽', '酱油'], vinegar: ['醋', '米醋'],
  dumpling: ['速冻饺子', '水饺', '饺子'], tangyuan: ['速冻汤圆', '汤圆', '元宵'],
  zongzi: ['熟粽子', '粽子'], fish: ['鲈鱼', '海鲈鱼'], ginger: ['生姜', '姜片', '姜'],
  lotus: ['莲藕', '藕'], edamame: ['毛豆仁', '毛豆'], rice: ['大米', '米'],
  ...familyFoods,
  ...catalogFoods,
};

const ingredient = (id, qty, unit, note = '', staple = false) => ({ id, qty, unit, note, staple });
const g = (id, qty) => ingredient(id, qty, '克');
const bit = (id, qty, unit) => ingredient(id, qty, unit);
const salt = ingredient('salt', null, '', '少许', true);
const oil = ingredient('oil', null, '', '适量', true);
const soy = ingredient('soy', null, '', '适量', true);
const vinegar = ingredient('vinegar', null, '', '少许', true);
const water = (qty) => ({ id: 'water', qty, unit: '毫升', note: '', utility: true });
const step = (title, text, cue, seconds = 0, video = null) => ({ title, text, cue, seconds, video });
const heat = { src: '/media/simmer.webm', title: '看火候 · 沸腾与微沸', kind: '动画示意' };
const luffaVideo = { href: 'https://www.bilibili.com/video/BV1vM4y1K7G7/', title: '参考实拍：丝瓜滑肉汤中的丝瓜处理', source: '哔哩哔哩', author: '倔强的南溪' };
const tomatoVideo = { href: 'https://www.bilibili.com/video/BV13p411d7oQ/', title: '看王刚的番茄炒鸡蛋实拍教程', source: '哔哩哔哩', author: '美食作家王刚R' };
const blanch = step('给排骨焯水', '排骨冷水下锅，煮开后撇去浮沫。捞出排骨，倒掉焯水。', '浮沫撇干净就捞出。');
const simmer = step('小火慢炖', '换清水煮开后转小火。保持微沸，先炖约 40 分钟，再检查排骨的软硬。', '汤面时不时冒小泡，排骨能用筷子较轻松扎入。', 2400, heat);
const prepRibs = step('备好排骨和配菜', '确认排骨已切成入锅的小段。胡萝卜洗净切块。', '胡萝卜块大小尽量相近。');

// 按切配、下锅顺序和火候的要求分级，炖煮等待时间单独显示。
const difficultyRatings = {
  'luffa-ribs': [2, '排骨先焯再炖，两种蔬菜要分开下锅。'],
  'carrot-ribs': [2, '排骨先焯水，再保持汤面微沸，炖到软烂。'],
  'fried-luffa': [1, '一种主料，用中火炒软就可以出锅。'],
  'tomato-egg': [1, '鸡蛋炒至凝固先盛出，番茄出汁后再合炒。'],
  'carrot-egg': [2, '胡萝卜要切成粗细均匀的丝，鸡蛋分开炒。'],
  'potato-carrot': [2, '两种蔬菜要切成相近的细丝，再按顺序下锅。'],
  cucumber: [1, '拍裂切段后拌匀即可，全程不用开火。'],
  'tofu-greens': [1, '豆腐用微沸的水煮，青菜最后下锅。'],
  'corn-ribs': [2, '排骨先焯水，玉米切段后与胡萝卜同炖。'],
  'broccoli-chicken': [3, '西兰花要先焯水，鸡肉要切匀并确认熟透，再快速合炒。'],
  'boiled-dumplings': [1, '用现成的饺子，按包装时间煮熟。'],
  'boiled-tangyuan': [1, '下锅后保持小滚，按包装时间煮熟。'],
  'steamed-zongzi': [1, '用现成熟粽子，水开后蒸到中心热透。'],
  'steamed-fish': [3, '蒸的时间要按鱼的厚薄调整，并检查最厚处是否熟透。'],
  'lotus-ribs': [2, '排骨要焯水，炖好后要检查莲藕和排骨是否都变软。'],
  'edamame-rice': [1, '米和配菜加好后，用电饭锅的白米程序完成。'],
};

const dish = (id, title, aliases, group, min, max, summary, items, steps, gear = '汤锅', limits = [1, 6]) => ({
  id, title, aliases, group, min, max, summary, items, steps, gear, limits, servings: 2,
  difficulty: difficultyRatings[id][0],
  difficultyNote: difficultyRatings[id][1],
  photo: photos[id] ?? null,
  nutrition: estimateNutrition(items, 2),
  references: [
    ...steps.flatMap(({ video }) => video?.href && video.author ? [{
      platform: video.source, title: video.title, author: video.author, href: video.href,
    }] : []),
    ...(creatorPosts[id] ?? []),
  ],
});

export const recipes = [
  dish('luffa-ribs', '丝瓜胡萝卜排骨汤', ['丝瓜排骨汤', '丝瓜排骨', '胡萝卜丝瓜汤'], '煲汤', 60, 85,
    '先炖出排骨汤，再把丝瓜最后下锅。', [g('ribs', 350), bit('carrot', 1, '根'), bit('luffa', 1, '根'), salt, water(1000)], [
      step('准备食材', '胡萝卜切块，丝瓜去皮后放一旁，临下锅再切。确认排骨已切成小段。', '胡萝卜大小均匀，排骨可以放进锅里。', 0, luffaVideo),
      blanch, simmer,
      step('加胡萝卜', '倒入胡萝卜块，继续保持微沸，煮约 10–15 分钟。', '筷子能轻松扎透胡萝卜。', 600),
      step('最后下丝瓜', '丝瓜现切滚刀块，入锅煮约 2–4 分钟，变软后关火，加盐调味。', '丝瓜刚变软，仍能夹起整块。', 120),
    ]),
  dish('carrot-ribs', '胡萝卜排骨汤', ['排骨汤', '胡萝卜炖排骨'], '煲汤', 55, 75,
    '胡萝卜炖软后带出自然甜味。', [g('ribs', 350), bit('carrot', 1, '根'), salt, water(1000)], [
      prepRibs, blanch, simmer,
      step('加胡萝卜并调味', '加胡萝卜煮约 10–15 分钟，变软后加盐调味。', '胡萝卜能轻松扎透。', 600),
    ]),
  dish('fried-luffa', '清炒丝瓜', ['炒丝瓜', '素炒丝瓜'], '快手炒菜', 8, 12,
    '丝瓜临炒再切，趁热端上桌。', [bit('luffa', 1, '根'), oil, salt], [
      step('切丝瓜', '削皮后切成大小相近的滚刀块。', '切好后就准备下锅。'),
      step('翻炒', '热锅下少量油，倒入丝瓜，中火翻炒约 2–3 分钟。锅干时加一两勺水。', '边缘变软，锅底还有少量水分。', 120),
      step('调味出锅', '丝瓜软熟后加盐翻匀，马上出锅。', '丝瓜仍能夹起完整的一块。'),
    ], '炒锅'),
  dish('tomato-egg', '番茄炒蛋', ['西红柿炒鸡蛋', '番茄炒鸡蛋', '西红柿炒蛋'], '快手炒菜', 12, 15,
    '鸡蛋先炒盛出，番茄出汁后再合炒。', [bit('tomato', 2, '个'), bit('egg', 3, '个'), oil, salt], [
      step('切番茄和打蛋', '番茄切小块。鸡蛋打散，加一小撮盐。', '蛋液没有明显的蛋白条纹。'),
      step('先炒鸡蛋', '热锅下油，把蛋液炒至凝固后盛出。', '锅中没有流动的蛋液。', 0, tomatoVideo),
      step('炒出番茄汁', '倒入番茄，中火翻炒至软烂出汁。', '用锅铲轻压，能压出汁。', 120),
      step('合炒调味', '倒回鸡蛋，裹上番茄汁，尝味后补盐。', '鸡蛋沾上汤汁即可出锅。'),
    ], '炒锅'),
  dish('carrot-egg', '胡萝卜炒蛋', ['鸡蛋炒胡萝卜', '胡萝卜炒鸡蛋'], '快手炒菜', 12, 18,
    '胡萝卜切细丝，和松软的炒蛋拌在一起。', [bit('carrot', 1, '根'), bit('egg', 2, '个'), oil, salt], [
      step('切丝打蛋', '胡萝卜切细丝，鸡蛋打匀。', '胡萝卜丝尽量粗细均匀。'),
      step('炒蛋盛出', '热锅下油，将蛋液炒至凝固，盛出备用。', '锅中没有流动的蛋液。'),
      step('合炒', '炒软胡萝卜丝后倒回鸡蛋，加盐翻匀。', '胡萝卜丝轻弯不断，鸡蛋均匀分布。', 180),
    ], '炒锅'),
  dish('potato-carrot', '土豆炒胡萝卜', ['胡萝卜土豆丝', '炒土豆丝', '素炒胡萝卜'], '快手炒菜', 15, 20,
    '两样根茎切同样粗细，更容易一起炒熟。', [bit('potato', 2, '个'), bit('carrot', 1, '根'), oil, salt], [
      step('切好土豆和胡萝卜', '都切成细丝。土豆丝清水过一遍，沥干。', '下锅前土豆丝不滴水。'),
      step('炒软胡萝卜', '热锅下油，先炒胡萝卜约 1–2 分钟。', '胡萝卜丝略微软下来。', 60),
      step('加土豆炒熟', '倒入土豆丝一起炒，锅干时淋少量清水，熟后加盐。', '土豆丝能轻轻夹断，尝起来没有生味。', 180),
    ], '炒锅'),
  dish('cucumber', '家常拍黄瓜', ['拍黄瓜', '凉拌黄瓜'], '凉菜', 8, 10,
    '拍出裂口，让调味汁拌进黄瓜里。', [bit('cucumber', 2, '根'), salt, vinegar], [
      step('处理黄瓜', '黄瓜洗净沥干，用刀背轻拍裂开，再切段。', '每段黄瓜至少有一面裂口。'),
      step('拌匀', '放少许盐和醋，拌匀后稍静置。', '尝到合适的咸酸度即可上桌。'),
    ], '菜刀和拌碗'),
  dish('tofu-greens', '青菜豆腐汤', ['白菜豆腐汤', '豆腐汤'], '煲汤', 15, 20,
    '青菜最后下，汤清味鲜。', [g('tofu', 250), g('greens', 180), salt, water(750)], [
      step('备菜', '豆腐切块，青菜逐片洗净，菜梗与叶子分别放。', '豆腐块能用汤勺轻松舀起。'),
      step('煮豆腐', '水烧开后加豆腐，转微沸，煮约 5 分钟。', '豆腐完整，没有被水滚碎。', 300, heat),
      step('下青菜', '菜梗先下，略煮后放菜叶，加盐调味。', '菜梗熟透，叶片仍有光泽。'),
    ]),
  dish('corn-ribs', '玉米排骨汤', ['玉米胡萝卜排骨汤', '玉米炖排骨'], '煲汤', 60, 80,
    '玉米和胡萝卜炖出清甜。', [g('ribs', 350), bit('corn', 1, '根'), bit('carrot', 1, '根'), salt, water(1100)], [
      step('处理配菜', '玉米切短段，胡萝卜切块。', '玉米段和胡萝卜块容易舀取。'),
      blanch, simmer,
      step('加玉米和胡萝卜', '加入玉米和胡萝卜，再煮至软熟后加盐。', '胡萝卜能扎透，玉米熟而多汁。', 900),
    ]),
  dish('broccoli-chicken', '西兰花炒鸡肉', ['鸡胸肉炒西兰花', '西兰花鸡胸'], '快手炒菜', 18, 25,
    '西兰花先焯，和鸡肉合炒时容易掌握火候。', [g('chicken', 220), g('broccoli', 250), oil, soy], [
      step('备菜', '鸡肉切成薄片，用少许生抽拌一下。西兰花洗净切小朵。', '鸡肉片厚薄均匀。'),
      step('焯西兰花', '西兰花下沸水，稍煮后捞出沥水。', '颜色变得更鲜亮。', 60),
      step('炒鸡肉并合炒', '热锅下油，炒熟鸡肉后加入西兰花，快速翻匀。', '用食品温度计确认鸡肉最厚处达到 74°C。'),
    ], '炒锅'),
  dish('boiled-dumplings', '水煮饺子', ['煮饺子', '煮水饺', '水饺', '饺子'], '主食', 12, 18,
    '用现成的速冻饺子，适合团圆饭。', [
      bit('dumpling', 16, '个'), water(1800),
    ], [
      step('烧水下饺子', '锅里的水烧开后，按包装说明放入饺子，轻轻推开，避免粘底。', '饺子散开，水能重新煮开。'),
      step('煮熟盛盘', '水再次煮开后调节火力，按包装说明把饺子煮熟，再用漏勺捞出。', '饺子皮柔软，最大的一只剖开检查馅心已熟透。'),
    ]),
  dish('boiled-tangyuan', '水煮汤圆', ['煮汤圆', '汤圆', '煮元宵'], '甜品', 10, 18,
    '保持小滚，汤圆皮不容易煮破。', [bit('tangyuan', 10, '个'), water(1000)], [
      step('下汤圆', '烧开水，按包装说明放入汤圆，轻推几下防止粘锅。', '汤圆彼此分开，水重新煮开。'),
      step('转小火煮熟', '让水保持小滚，根据包装说明煮够时间后盛出。', '汤圆皮软糯，馅料已经热透。', 0, heat),
    ]),
  dish('steamed-zongzi', '蒸热粽子', ['蒸粽子', '熟粽子加热', '粽子'], '主食', 15, 30,
    '现成熟粽子连叶蒸热，避免糯米表面变干。', [bit('zongzi', 2, '个'), water(700)], [
      step('放进蒸屉', '蒸锅加水，熟粽子拆掉外包装，带着粽叶放在蒸屉上。', '水位低于蒸屉，粽子之间留有空隙。'),
      step('蒸到中心热透', '盖上锅盖，水沸后按包装指引加热。夹出后稍晾，再剥粽叶。', '剖开一只粽子检查，中心也已热透。'),
    ], '蒸锅'),
  dish('steamed-fish', '姜丝蒸鲈鱼', ['清蒸鲈鱼', '蒸鲈鱼', '清蒸鱼'], '蒸菜', 20, 30,
    '用姜和生抽调味，适合与清淡的配菜一起上桌。', [
      g('fish', 450), g('ginger', 15), soy,
    ], [
      step('准备鱼和姜', '用处理好的鲈鱼，在鱼身两面各划两刀，摆在耐热盘里，上面放姜丝。', '鱼平放在盘里，蒸锅能盖严。'),
      step('上锅蒸鱼', '蒸锅水开后放入鱼盘。鱼的厚薄不同，约蒸 8–12 分钟后检查。', '最厚处能用叉子拨散，中心鱼肉不透明。', 480),
      step('调味', '取出时用隔热夹，倒去部分盘中水，淋少量生抽。', '把调味汁浇到鱼肉上即可。'),
    ], '蒸锅'),
  dish('lotus-ribs', '莲藕排骨汤', ['莲藕汤', '排骨炖藕', '藕汤'], '煲汤', 65, 85,
    '想要粉糯口感，可以选适合炖汤的莲藕。', [g('ribs', 350), g('lotus', 300), salt, water(1100)], [
      step('切好莲藕', '莲藕洗净削皮，切成大小相近的厚块。', '每块能用汤勺轻松舀起。'),
      blanch,
      step('一起炖', '排骨、莲藕加清水煮开，再转小火保持微沸，炖到莲藕和排骨都变软。', '筷子能扎进莲藕和排骨，汤面只冒小泡。', 2700, heat),
      step('尝味', '出锅前少量加盐，搅匀后尝味。', '保留莲藕和排骨的原味。'),
    ]),
  dish('edamame-rice', '胡萝卜毛豆焖饭', ['毛豆饭', '胡萝卜焖饭'], '主食', 35, 50,
    '米饭和配菜一锅蒸熟，适合多人分着吃。', [g('rice', 160), g('edamame', 100), bit('carrot', 1, '根'), salt], [
      step('准备米和菜', '米淘洗干净，胡萝卜切小丁，毛豆仁洗净。', '胡萝卜丁和毛豆大小接近。'),
      step('一起焖饭', '按电饭锅的白米用水量加水，铺上毛豆和胡萝卜，运行完整的白米程序。', '按程序煮完后，确认毛豆仁已熟软。'),
      step('拌匀', '开盖后把米饭和配菜翻拌均匀，尝味后可加少许盐。', '饭粒松散，毛豆和胡萝卜均匀分布。'),
    ], '电饭锅'),
  ...[...familyRecipes, ...catalogRecipes].map(({ minutes, difficulty, items, ...recipe }) => ({
    ...recipe,
    items,
    min: minutes[0],
    max: minutes[1],
    difficulty: difficulty[0],
    difficultyNote: difficulty[1],
    limits: [1, 6],
    servings: 2,
    photo: photos[recipe.id] ?? catalogPhotos[recipe.id] ?? null,
    nutrition: estimateNutrition(items, 2),
    references: creatorPosts[recipe.id] ?? [],
  })),
];

export function byId(id) { return recipes.find((recipe) => recipe.id === id); }

export function scaled(recipe, servings) {
  return recipe.items.map((item) => ({
    ...item,
    qty: item.qty === null ? null : Math.round(item.qty * servings / recipe.servings * 10) / 10,
    name: foods[item.id]?.[0] ?? '清水',
  }));
}
