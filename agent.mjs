import { byId, foods, recipes, scaled } from './recipes.mjs';
import { matchFestival } from './festivals.mjs';
import { detailedSteps } from './cooking-steps.mjs';

const labels = Object.fromEntries(Object.entries(foods).map(([id, names]) => [id, names[0]]));
const aliases = new Map(Object.entries(foods).flatMap(([id, names]) => names.map((name) => [name, id])));
const foodPattern = [...aliases.keys()].sort((a, b) => b.length - a.length).join('|');
const numeric = '[0-9]+(?:\\.[0-9]+)?|[零一二两三四五六七八九十百半]+';
const units = '公斤|千克|斤|克|kg|g|小块|小袋|袋|根|条|枚|颗|个|块|盒|把|棵|片';
const amount = `(${numeric})\\s*(${units})(?!个人)`;
const clause = /[，。！？、,;；\n]/;
const missingPrefix = /(?:没有|没|缺|不放|不要|过敏|不吃|不能吃|忌口)(?:任何|一点|食用)?\s*$/;

function number(text) {
  if (!text) return null;
  if (/^\d+(?:\.\d+)?$/.test(text)) return Number(text);
  if (text === '半') return .5;
  const digits = '零一二三四五六七八九';
  const normal = text.replaceAll('两', '二');
  if (normal.includes('百')) {
    const [first, tail] = normal.split('百');
    return (number(first) ?? 1) * 100 + (number(tail.replace(/^零/, '')) ?? 0);
  }
  if (normal.includes('十')) {
    const [first, last] = normal.split('十');
    return (number(first) ?? 1) * 10 + (number(last) ?? 0);
  }
  return normal.length === 1 && digits.includes(normal) ? digits.indexOf(normal) : null;
}

function measure(rawQty, rawUnit) {
  const qty = number(rawQty);
  if (qty === null || qty > 10000) return { qty: null, unit: '' };
  if (['kg', '千克', '公斤'].includes(rawUnit)) return { qty: qty * 1000, unit: '克' };
  if (rawUnit === '斤') return { qty: qty * 500, unit: '克' };
  if (rawUnit === 'g') return { qty, unit: '克' };
  if (['枚', '颗'].includes(rawUnit)) return { qty, unit: '个' };
  if (rawUnit === '条') return { qty, unit: '根' };
  return { qty, unit: rawUnit };
}

function parse(text) {
  const items = {};
  const matches = [...text.matchAll(new RegExp(foodPattern, 'g'))];
  for (const [i, match] of matches.entries()) {
    const aliasesId = aliases.get(match[0]);
    const end = match.index + match[0].length;
    const before = text.slice(i ? matches[i - 1].index + matches[i - 1][0].length : 0, match.index).split(clause).at(-1);
    const after = text.slice(end, matches[i + 1]?.index ?? text.length).split(clause)[0];
    const prefix = before.match(new RegExp(`${amount}\\s*$`, 'i'));
    const suffix = after.match(new RegExp(`^\\s*(?:(?:还有|大概|约有|约|有|剩下|剩|:|：)\\s*)?${amount}`, 'i'));
    const afterIsNextPrefix = suffix && matches[i + 1]?.index === end + after.length && after.slice(suffix[0].length).trim() === '';
    const preferred = suffix?.[2].toLowerCase().match(/^(?:克|g|kg|斤|公斤|千克)$/) && !afterIsNextPrefix ? suffix : prefix ?? (!afterIsNextPrefix && suffix);
    const negative = missingPrefix.test(before) || /^\s*(?:过敏|不能吃)/.test(after)
      || missingPrefix.test(before.replace(new RegExp(`${amount}\\s*$`), ''));
    const existing = items[aliasesId];
    if (!existing || preferred || negative) {
      items[aliasesId] = { id: aliasesId, name: labels[aliasesId], ...(preferred ? measure(preferred[1], preferred[2].toLowerCase()) : { qty: null, unit: '' }), excluded: negative };
    }
  }
  return items;
}

export function findRecipes(query = '') {
  const clean = query.trim().replace(/[\s？?。！!]/g, '');
  if (!clean) return recipes;
  const simplified = clean.replace(/^(?:我想做|我想学|帮我查|教我做|如何做|怎么做|做一道)/, '').replace(/(?:的做法|怎么做|怎样做|如何做|怎么烧|怎么炒|的菜谱)$/, '');
  return recipes
    .map((recipe) => {
      const names = [recipe.title, ...recipe.aliases];
      const exact = names.some((name) => name === simplified);
      const substring = simplified.length > 1 && names.some((name) => name.includes(simplified) || simplified.includes(name));
      const ingredient = recipe.items.some((item) => foods[item.id]?.some((name) => name === simplified));
      return { recipe, rank: exact ? 3 : substring ? 2 : ingredient ? 1 : 0 };
    })
    .filter((result) => result.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map(({ recipe }) => recipe);
}

function evaluate(dishes, pantry, servings) {
  const required = new Map();
  for (const dish of dishes) {
    for (const item of scaled(dish, servings)) {
      if (item.utility) continue;
      const previous = required.get(item.id);
      if (previous && previous.unit !== item.unit) return null;
      required.set(item.id, { ...item, qty: item.qty === null ? null : (previous?.qty ?? 0) + item.qty });
    }
  }
  const missing = [], uncertain = [], staples = [], remaining = [], used = [];
  for (const item of required.values()) {
    const available = pantry[item.id];
    if (available?.excluded) return null;
    if (item.staple) {
      if (!available) staples.push(item.name);
      continue;
    }
    used.push(item);
    if (!available) { missing.push(item); continue; }
    const unit = available.unit === '个' && ['luffa', 'carrot', 'cucumber', 'corn'].includes(item.id) ? '根' : available.unit;
    if (available.qty === null || unit !== item.unit) { uncertain.push(item); continue; }
    if (available.qty < item.qty) {
      missing.push({ ...item, qty: Math.round((item.qty - available.qty) * 10) / 10 });
    } else if (available.qty > item.qty) {
      remaining.push({ name: item.name, qty: Math.round((available.qty - item.qty) * 10) / 10, unit: item.unit });
    }
  }
  for (const item of Object.values(pantry)) {
    if (!item.excluded && !required.has(item.id) && item.qty > 0 && !['salt', 'oil', 'soy', 'vinegar'].includes(item.id)) {
      remaining.push({ name: item.name, qty: item.qty, unit: item.unit });
    }
  }
  const status = missing.length ? 'missing' : uncertain.length || staples.length ? 'check' : 'ready';
  const score = (used.length - missing.length) * 14 - missing.length * 24 - uncertain.length * 4 - staples.length;
  return {
    dishes: dishes.map(({ id, title, photo, references, nutrition }) => ({
      id, title, photo, references, nutrition,
    })),
    servings, status, score, used, missing, uncertain, staples, remaining,
  };
}

function recommendations(pantry, servings, maxMinutes) {
  const pool = recipes.filter((recipe) => recipe.min <= maxMinutes && recipe.items.some((item) => !item.staple && pantry[item.id] && !pantry[item.id].excluded));
  const singles = pool.map((recipe) => evaluate([recipe], pantry, servings)).filter(Boolean).sort((a, b) => b.score - a.score);
  const combos = [];
  for (const [index, dish] of pool.entries()) {
    for (const second of pool.slice(index + 1)) {
      if (dish.group === second.group || dish.min + second.min > maxMinutes) continue;
      const combo = evaluate([dish, second], pantry, servings);
      if (combo && !combo.missing.length) combos.push(combo);
    }
  }
  combos.sort((a, b) => b.score - a.score);
  const result = singles.slice(0, 3);
  if (!result.length) return result;
  if (combos.length && combos[0].score >= result[0].score - 2) result.splice(1, 0, combos[0]);
  const best = result[0];
  if (servings > 1 && result.every((entry) => entry.status === 'missing')) {
    const smaller = pool.map((recipe) => evaluate([recipe], pantry, 1)).filter((entry) => entry && !entry.missing.length).sort((a, b) => b.score - a.score)[0];
    if (smaller) result.unshift(smaller);
  }
  return result.slice(0, 4);
}

const fixes = [
  [/丝瓜.*(?:软|烂|出水)|(?:太软|煮烂).*丝瓜/, '下次把丝瓜留到出锅前再切，等排骨和胡萝卜都软了才下丝瓜。先煮约 2 分钟，再试夹一块，能夹得住且已变软就关火。'],
  [/排骨.*(?:硬|柴)|(?:硬|柴).*排骨/, '等汤重新煮开，再转成微沸。每隔 10 分钟用筷子试一下排骨，能较轻松地扎入再加剩余配菜。'],
  [/咸|盐放多/, '如果还在锅里，可以分次补不加盐的水或原汤，每次煮匀后尝一下。下次把加盐留到最后，分两次加。'],
  [/鸡蛋.*(?:老|硬|柴)/, '下次把鸡蛋炒到刚凝固时先盛出，等配菜炒好再倒回，拌匀即可。'],
  [/没味|太淡|不入味/, '在出锅前尝一口，再少量补盐并拌匀。要是食材块很大，下次切小一点，对比中心的味道。'],
];
export function cookingTip(text) {
  return fixes.find(([pattern]) => pattern.test(text))?.[1] ?? '说一下菜名、哪一步做了调整，以及成品哪里想改。我可以根据具体的用量、火候或时间给建议。';
}

export function runAgent(text, previous = {}) {
  const clean = text.trim().replace(/[０-９]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 65248));
  if (/推荐.*快手|快手菜.*推荐/.test(clean)) {
    const quick = recipes.filter((recipe) => recipe.group === '快手炒菜').sort((a, b) => a.max - b.max).slice(0, 3);
    return { kind: 'search', message: '这三道菜都能在约 20 分钟内做好，点开看看手边的食材够不够。', recipes: quick, state: previous };
  }
  const lookup = /怎么做|如何做|怎样做|的做法|菜谱|想学|教我做|怎么炒|怎么烧/.test(clean) && !/可以做什么|能做什么|想用|家里有/.test(clean);
  const direct = findRecipes(clean);
  const asksForAdvice = /太软|太咸|太淡|太硬|出水|不好吃|煮烂|改进|怎么调整|不入味|没味|鸡蛋.*老|排骨.*柴/.test(clean);
  const asksAboutSteps = /火候|[大中小]火|多大火|煮多久|蒸多久|炒多久|炖多久|多长时间|要多久|第[一二三四五六1-6]步|多少克|食材用量/.test(clean);
  const recipe = direct[0] || byId(previous.recipeId);
  if (recipe && asksAboutSteps && !asksForAdvice && !previous.pending && !/家里有|可以做什么|能做什么/.test(clean)) {
    const servings = Math.min(recipe.limits[1], Math.max(recipe.limits[0], Number(previous.servings) || 2));
    const steps = detailedSteps(recipe, servings);
    const stepNumber = clean.match(/第([一二三四五六1-6])步/)?.[1];
    const index = stepNumber ? (Number(stepNumber) || '一二三四五六'.indexOf(stepNumber) + 1) - 1 : null;
    let message;
    if (index !== null) {
      const step = steps[index];
      message = step ? `${step.title}：${step.heat}，${step.time}。${step.text}`
        : `「${recipe.title}」共有 ${steps.length} 步，你想问哪一步？`;
    } else if (/多少克|食材用量/.test(clean)) {
      const items = scaled(recipe, servings).filter((item) => !item.utility && item.qty !== null);
      message = `「${recipe.title}」${servings} 人份用 ${items.map((item) => `${item.name} ${item.qty} ${item.unit}`).join('、')}。`;
    } else {
      message = `「${recipe.title}」的火候和时间：\n${steps.filter((step) => step.heat !== '不开火')
        .map((step) => `${step.title}：${step.heat}，${step.time}。`).join('\n')}`;
    }
    return { kind: 'search', message, recipes: [recipe], state: { ...previous, recipeId: recipe.id } };
  }
  if (!asksForAdvice && !(lookup && direct.length)) {
    const festival = matchFestival(clean);
    if (festival) return {
      kind: 'festival', festivalId: festival.id, message: `「${festival.name}」菜单。${festival.description}`,
      recipes: festival.recipes, state: previous,
    };
  }
  if ((lookup || (direct[0]?.title === clean && !previous.pending)) && !/太软|太咸|太硬|改进|出水/.test(clean)) {
    return direct.length
      ? { kind: 'search', message: `找到「${direct[0].title}」。点开可以核对用量并逐步跟做。`, recipes: direct.slice(0, 4), state: { ...previous, recipeId: direct[0].id } }
      : { kind: 'search', message: '内置菜谱里暂时没找到这道菜。试试菜名简称，或输入主料查相关菜谱。', recipes: [], state: previous };
  }
  if (asksForAdvice) {
    return { kind: 'tip', message: cookingTip(clean), state: previous };
  }
  const incoming = parse(clean);
  const newList = /(?:家里|手头|冰箱里|我)(?:只|还有)?有|^重来/.test(clean)
    || (Object.keys(incoming).length > 1 && /能做什么|可以做什么/.test(clean));
  const pantry = { ...(newList ? {} : previous.pantry) };
  for (const [id, item] of Object.entries(incoming)) {
    if (item.qty !== null || !pantry[id] || item.excluded || pantry[id].excluded) pantry[id] = item;
  }
  if (previous.pending && !newList) {
    const metric = clean.match(new RegExp(`(${numeric})\\s*(公斤|千克|斤|克|kg|g)(?![a-z])`, 'i'));
    const pendingId = previous.pending;
    if (metric && !incoming[pendingId]?.qty && !Object.values(incoming).some((item) => item.unit === '克')) {
      pantry[pendingId] = { id: pendingId, name: labels[pendingId], ...measure(metric[1], metric[2].toLowerCase()), excluded: false };
    }
  }
  const people = clean.match(new RegExp(`(${numeric})\\s*(?:个人|人份|人吃|人用|人\\b|位|份)(?!钟)`));
  const time = clean.match(new RegExp(`(${numeric})\\s*分钟(?:内|以内|之内|搞定|左右|$)`));
  const servings = Math.max(1, Math.min(6, Math.round(number(people?.[1]) ?? (newList ? 2 : previous.servings) ?? 2)));
  const maxMinutes = (time ? number(time[1]) : null) ?? (newList ? 180 : previous.maxMinutes ?? 180);
  const options = recommendations(pantry, servings, maxMinutes);
  const active = Object.values(pantry).filter((item) => !item.excluded && !['salt', 'oil', 'soy', 'vinegar'].includes(item.id));
  const top = options[0];
  const pending = top?.uncertain[0]?.id ?? null;
  const state = { pantry, servings, maxMinutes, pending, recipeId: top?.dishes[0]?.id ?? (newList ? undefined : previous.recipeId) };
  const message = !active.length ? '告诉我手头的食材和数量，例如「两颗番茄、三个鸡蛋」。有几个人吃，也可以一起说。'
    : !top ? '当前的菜谱没有匹配到这些食材和时间。补充一种主料，或放宽做饭时间再试试。'
      : pending ? `先给你列出能搭配的做法。${labels[pending]}现在是${pantry[pending]?.qty === null ? '多少量' : '按件记的'}，可以补充${top.uncertain[0].unit === '克' ? '大概多少克' : `大概有几${top.uncertain[0].unit}`}吗？`
        : top.status === 'missing' ? '找到了用得上的菜谱。可以补齐卡片列出的食材，或把人数改小再看看。'
          : `按 ${top.servings} 人份，我会先考虑「${top.dishes.map((dish) => dish.title).join('＋')}」。${top.staples.length ? '调味料还需要你核对一下。' : '现有食材的量够用。'}`;
  return { kind: 'pantry', message, state, options };
}
