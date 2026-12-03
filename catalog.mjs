import { cardText as vegetables, ingredients } from './catalog-vegetables.mjs';
import { cardText as meats } from './catalog-meats.mjs';
import { cardText as mains } from './catalog-main.mjs';
import { howToCookPhoto } from './recipe-media.mjs';

// Source folders and photos in the published HowToCook archive.
const sources = `
vegetable_dish|blanched-choy-sum|白灼菜心|白灼菜心.jpg
vegetable_dish|spinach-eggs|菠菜炒鸡蛋|菠菜炒鸡蛋.jpg
vegetable_dish|garlic-water-spinach|蒜蓉空心菜|1.JPG
vegetable_dish|garlic-celery|蒜蓉炒芹菜|蒜蓉炒芹菜.jpg
vegetable_dish|smashed-peppers|虎皮青椒|虎皮青椒.jpg
vegetable_dish|hotpot-cauliflower|干锅花菜|干锅花菜.jpg
vegetable_dish|three-earth-delights|地三鲜|地三鲜.jpg
vegetable_dish|quick-lotus|小炒藕丁|小炒藕丁.jpg
vegetable_dish|sugar-tomatoes|糖拌西红柿|火山飘雪.jpg
vegetable_dish|cabbage-egg-vermicelli|包菜炒鸡蛋粉丝|1.jpg
vegetable_dish|soup-napa|上汤娃娃菜|上汤娃娃菜.png
vegetable_dish|sesame-napa|乾隆白菜|乾隆白菜.jpg
vegetable_dish|cold-celtuce|凉拌莴笋|1.jpeg
vegetable_dish|sugar-peas|话梅煮毛豆|1.jpeg
vegetable_dish|zucchini-eggs|西葫芦炒鸡蛋|西葫芦炒鸡蛋.jpeg
vegetable_dish|onion-eggs|洋葱炒鸡蛋|1.jpeg
vegetable_dish|roasted-garlic-eggplant|烤茄子|烤茄子.jpg
vegetable_dish|braised-wintermelon|红烧冬瓜|2.jpeg
vegetable_dish|oyster-mushrooms|蚝油三鲜菇|2.jpeg
vegetable_dish|tomato-tofu-soup|西红柿豆腐汤羹|1.jpeg
meat_dish|red-braised-pork|红烧肉|001.jpg
meat_dish|sweet-sour-ribs|糖醋排骨|2.jpeg
meat_dish|twice-cooked-pork|回锅肉|2.jpeg
meat_dish|cold-shredded-chicken|凉拌鸡丝|凉拌鸡丝.jpg
meat_dish|cantonese-brisket|广式萝卜牛腩|广式萝卜牛腩.webp
meat_dish|black-pepper-beef|黑椒牛柳|黑椒牛柳.jpg
meat_dish|spicy-sliced-beef-stir-fry|小炒黄牛肉|小炒黄牛肉.jpg
meat_dish|sweet-sour-crispy-pork|老式锅包肉|老式锅包肉.jpg
meat_dish|kou-shui-chicken|口水鸡|口水鸡.jpg
meat_dish|taiwan-pork-rice|台式卤肉饭|
meat_dish|big-plate-chicken|新疆大盘鸡|大盘鸡.jpeg
meat_dish|beer-duck|啤酒鸭|啤酒鸭.jpg
meat_dish|sichuan-garlic-eggplant|鱼香茄子|yxqz7.jpg
meat_dish|celery-tofu-pork|香干芹菜炒肉|香干芹菜炒肉.jpg
meat_dish|tomato-potato-beef|西红柿土豆炖牛肉|abaaba_1.png
meat_dish|snow-peas-sausage|荷兰豆炒腊肠|2.png
meat_dish|stuffed-green-peppers|青椒酿|成品.jpeg
meat_dish|braised-beef-shank|酱牛肉|酱牛肉.jpg
meat_dish|spicy-chicken-stir-fry|干煸仔鸡|干煸仔鸡成品.jpg
meat_dish|potato-braised-ribs|土豆炖排骨|排骨2.jpg
meat_dish|potato-pepper-pork|青椒土豆炒肉|青椒土豆炒肉.jpg
meat_dish|wintermelon-pork-rolls|冬瓜酿肉|冬瓜酿肉成品.jpg
meat_dish|farmhouse-pork-eggs|农家一碗香|农家一碗香成品.jpg
aquatic|oil-braised-shrimp|油焖大虾|油焖大虾.jpg
aquatic|butter-seared-shrimp|黄油煎虾|黄油煎虾.jpg
aquatic|scallion-mandarin-fish|葱油桂鱼|葱油桂鱼.jpg
aquatic|fish-tofu-stew|鳊鱼炖豆腐|鳊鱼炖豆腐.jpg
aquatic|razor-clam-omelet|蛏抱蛋|3.jpeg
aquatic|crucian-cabbage-stew|鲤鱼炖白菜|鲤鱼炖白菜.jpeg
aquatic|sweet-sour-carp|糖醋鲤鱼|成品.jpg
soup|tangerine-rib-soup|陈皮排骨汤|陈皮排骨汤.jpg
soup|lamb-soup|羊肉汤|羊肉汤.jpg
soup|lotus-tremella-congee|银耳莲子粥|银耳莲子粥.png
soup|shiitake-starch-soup|勾芡香菇汤|3.jpeg
staple|salmon-rice|电饭煲三文鱼炊饭|电饭煲三文鱼炊饭.webp
staple|korean-bibimbap|韩式拌饭|韩式拌饭.png
staple|scallion-oil-chili-noodles|陕西油泼面|成品.png
staple|ham-rice-balls|火腿饭团|饭团.png
staple|tomato-egg-noodle-soup|西红柿鸡蛋挂面|tomatoNoodle.jpg
staple|gyudon|日式肥牛丼饭|成品.png
staple|steamed-green-bean-noodles|河南蒸面条|河南蒸面条.png
staple|pan-flatbread|烙饼|成品.jpg
dessert|egg-tart|烤蛋挞|烤蛋挞.png
dessert|sugar-taro|反沙芋头|反沙芋头成品.jpg
dessert|marguerite-cookies|玛格丽特饼干|玛格丽特饼干.jpg
`;
const sourceById = Object.fromEntries(sources.trim().split('\n').map((line) => {
  const [category, id, title, file] = line.trim().split('|');
  return [id, { category, title, file }];
}));
const photoNotes = {
  'snow-peas-sausage': '原图右下方的成品局部。', 'soup-napa': '图中加了胡萝卜，可按喜好选用。',
  'sugar-peas': '实拍保留了豆荚。', 'cold-celtuce': '图中加了少量胡萝卜。',
  'oyster-mushrooms': '图中加了绿色配菜。', 'butter-seared-shrimp': '图中用的是带壳虾。',
  'oil-braised-shrimp': '图中用的是带壳虾。', 'korean-bibimbap': '实拍配料可按家里食材调整。',
};
const aliases = {
  'red-braised-pork': ['家常红烧肉'], 'quick-lotus': ['炒藕丁'], 'sweet-sour-crispy-pork': ['锅包肉'],
  'taiwan-pork-rice': ['卤肉饭', '台式卤肉饭'], 'tomato-potato-beef': ['番茄土豆炖牛肉'],
  'lotus-tremella-congee': ['银耳莲子汤', '银耳莲子羹'], 'egg-tart': ['蛋挞'],
  'scallion-oil-chili-noodles': ['油泼面'], 'tomato-egg-noodle-soup': ['番茄鸡蛋面', '西红柿鸡蛋面'],
  'cold-shredded-chicken': ['手撕鸡', '凉拌手撕鸡'], 'gyudon': ['肥牛饭'], 'steamed-green-bean-noodles': ['豆角蒸面'],
};
const seasonings = new Set('oil salt sugar soy vinegar garlic ginger scallion oyster sesameOil sesame beanPaste starch darkSoy cookingWine blackPepper rockSugar driedChili chiliOil chiliPowder starAnise'.split(' '));
const difficulties = {
  1: '按下锅顺序和熟度提示操作即可。',
  2: '留意下锅顺序，按步骤调火候。',
  3: '操作要分批进行，留意锅温和食材熟度。',
};
const sceneFor = (heat, gear) => {
  if (heat === '不开火') return 'prep';
  if (heat === '关火') return 'serve';
  if (gear.includes('蒸锅')) return 'steam';
  if (gear.includes('汤锅') || gear.includes('炖锅')) return 'simmer';
  return 'wok';
};
export const catalogFoods = Object.fromEntries(Object.entries(ingredients).map(([id, name]) => [id, [name]]));
Object.assign(catalogFoods, {
  belly: ['猪五花肉', '五花肉'], bean: ['四季豆', '豆角'], mandarinFish: ['鳜鱼', '桂鱼'],
  napa: ['娃娃菜', '大白菜'], duck: ['鸭肉块', '鸭肉', '鸭'],
  wheatNoodles: ['鲜面条', '湿面条', '手擀面', '面条'], stickyBeanPaste: ['柱候酱'], vermicelli: ['干粉丝', '粉丝'],
});
export const catalogPhotos = Object.fromEntries(Object.entries(sourceById).filter(([, { file }]) => file).map(([id, { category, title, file }]) => [
  id, howToCookPhoto(id, category, title, file, photoNotes[id]),
]));

export const catalogRecipes = [vegetables, meats, mains].flatMap((cards) => cards.trim().split(/\n\s*\n/)).map((card) => {
  const [header, quantities, ...instructions] = card.trim().split('\n');
  const [id, group, min, max, level, gear, summary] = header.split('|');
  const { title } = sourceById[id];
  const items = quantities.trim().split(/\s+/).map((quantity) => {
    const [ingredient, amount] = quantity.split('=');
    return { id: ingredient, qty: Number(amount), unit: ingredient === 'water' ? '毫升' : '克',
      staple: seasonings.has(ingredient), utility: ingredient === 'water' };
  });
  return {
    id, title, group, gear, summary, aliases: aliases[id] ?? [], items,
    minutes: [Number(min), Number(max)], difficulty: [Number(level), difficulties[level]],
    steps: instructions.map((instruction) => {
      const [title, heat, time, amounts, text] = instruction.split('|');
      return { title, heat, time, amounts: amounts.split(' '), text, cue: '', scene: sceneFor(heat, gear), seconds: 0 };
    }),
  };
});
