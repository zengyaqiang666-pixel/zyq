import { byId } from './recipes.mjs';

const menus = [
  { id: 'new-year', name: '元旦', month: 1, day: 1, description: '焖一锅饭，配一道快手菜和一碗热汤。', dishes: ['edamame-rice', 'tomato-egg', 'corn-ribs'] },
  { id: 'spring', name: '春节', aliases: ['过年', '除夕', '年夜饭'], lunar: true, month: 1, day: 1, description: '水饺配清蒸鱼，再加一道有汤有菜的家常菜。', dishes: ['boiled-dumplings', 'steamed-fish', 'lotus-ribs'] },
  { id: 'lantern', name: '元宵节', aliases: ['元宵'], lunar: true, month: 1, day: 15, description: '吃过家常菜，饭后再盛一碗热汤圆。', dishes: ['boiled-tangyuan', 'broccoli-chicken', 'tofu-greens'] },
  { id: 'dragon-boat', name: '端午节', aliases: ['端午'], lunar: true, month: 5, day: 5, description: '粽子搭配清爽小菜和一碗鲜汤。', dishes: ['steamed-zongzi', 'cucumber', 'luffa-ribs'] },
  { id: 'mid-autumn', name: '中秋节', aliases: ['中秋'], lunar: true, month: 8, day: 15, description: '清蒸鲈鱼、莲藕排骨汤和一道家常炒菜，适合一家人分享。', dishes: ['steamed-fish', 'lotus-ribs', 'carrot-egg'] },
  { id: 'national', name: '国庆节', aliases: ['国庆', '十一假期'], month: 10, day: 1, description: '把汤炖上，再做一荤一素。', dishes: ['corn-ribs', 'broccoli-chicken', 'potato-carrot'] },
];

const dateOptions = { timeZone: 'Asia/Shanghai', year: 'numeric', month: 'numeric', day: 'numeric' };
const gregorian = new Intl.DateTimeFormat('en-u-ca-gregory', dateOptions);
const lunar = new Intl.DateTimeFormat('en-u-ca-chinese', dateOptions);
const dayMs = 86_400_000;
const dateParts = (formatter, date) => Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]));

function dateKey(date) {
  const { year, month, day } = dateParts(gregorian, date);
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

export function festivalMenus(now = new Date()) {
  const dates = new Map();
  for (let offset = 0; dates.size < menus.length && offset < 400; offset += 1) {
    const date = new Date(now.getTime() + offset * dayMs);
    const solarParts = dateParts(gregorian, date);
    const lunarParts = dateParts(lunar, date);
    for (const menu of menus) {
      if (dates.has(menu.id)) continue;
      const { month, day } = menu.lunar ? lunarParts : solarParts;
      // The Chinese calendar marks a leap month with a suffix such as "6bis".
      if (Number(month) === menu.month && Number(day) === menu.day) dates.set(menu.id, dateKey(date));
    }
  }
  return menus.map(({ id, name, description, dishes }) => ({
    id, name, description, date: dates.get(id), recipes: dishes.map(byId),
  })).sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'));
}

export function matchFestival(text, now = new Date()) {
  const named = menus.find((menu) => [menu.name, ...(menu.aliases ?? [])].some((name) => text.includes(name)));
  if (!named && !/节日(?:菜单|菜谱|推荐)|最近的节日/.test(text)) return null;
  const upcoming = festivalMenus(now);
  return named ? upcoming.find((menu) => menu.id === named.id) : upcoming[0];
}
