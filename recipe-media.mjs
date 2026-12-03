const archive = 'https://github.com/Anduin2017/HowToCook';
const archiveRevision = '58c1b9af7900a9489c340bca39ef94a9a62314b1';
export function howToCookPhoto(id, category, title, file, note = '', localPrefix = 'catalog/') {
  const path = [category, title, file].map(encodeURIComponent).join('/');
  return {
    src: `/media/${localPrefix}${id}.webp`,
    href: `${archive}/blob/${archiveRevision}/dishes/${path}`,
    author: 'HowToCook 贡献者', license: 'Unlicense',
    licenseHref: `${archive}/blob/${archiveRevision}/LICENSE`, note,
  };
}

function commons(id, file, author, license, licensePath, note = '', localPrefix = '') {
  return {
    src: `/media/${localPrefix}${id}.webp`,
    href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`,
    author, license, note,
    licenseHref: licensePath ? `https://creativecommons.org/${licensePath}` : '',
  };
}

export const photos = {
  'luffa-ribs': {
    src: '/media/photo-luffa-ribs.webp',
    href: 'https://i2.chuimg.com/f8cbbc5a87af11e6b87c0242ac110003_751w_557h.jpg',
    author: 'Julodia（下厨房）',
  },
  'edamame-rice': commons('edamame-rice', '豆ご飯---2024-05-13.jpg', 'RuinDig/Yuki Uchida', 'CC BY 4.0', 'licenses/by/4.0/', '相近做法实拍：青豆焖饭。按本站做法用毛豆仁和胡萝卜。', 'photo-'),
  'corn-ribs': howToCookPhoto('corn-ribs', 'soup', '玉米排骨汤', '玉米排骨汤.jpeg', '', 'photo-'),
  'hand-torn-cabbage': howToCookPhoto('hand-torn-cabbage', 'vegetable_dish', '手撕包菜', '4.jpeg', '图中加了五花肉和辣椒。', 'photo-'),
  'shiitake-chicken': howToCookPhoto('shiitake-chicken', 'meat_dish', '香菇滑鸡', '香菇滑鸡.jpg', '', 'photo-'),
  'blanched-shrimp': howToCookPhoto('blanched-shrimp', 'aquatic', '白灼虾', '白灼虾.webp', '实拍为带壳白灼虾，站内用去壳虾仁。', 'photo-'),
  'cold-kelp': commons('cold-kelp', 'Dasima-salad.jpg', 'Hyeon-Jeong Suk', 'CC BY 2.0', 'licenses/by/2.0/', '图中是凉拌海带的另一种调味。', 'photo-'),
  'egg-fried-rice': commons('egg-fried-rice', 'Egg Fried Rice.jpg', 'Gaurav Dhwaj Khadka', 'CC BY-SA 4.0', 'licenses/by-sa/4.0/', '图中是鸡蛋炒饭的另一种调味。', 'photo-'),
  'garlic-broccoli': commons('garlic-broccoli', 'Stir-fried broccoli.jpg', 'Fumikas Sagisavas', 'CC0', 'publicdomain/zero/1.0/', '图中是清炒西兰花。', 'photo-'),
  'garlic-eggplant': commons('garlic-eggplant', 'Sichuan signature eggplant with garlic sauce.jpg', 'Coolli22', 'CC BY-SA 4.0', 'licenses/by-sa/4.0/', '图中是川式蒜香茄子。', 'photo-'),
  'laver-egg-soup': commons('laver-egg-soup', '5-Minute Egg Drop Soup-5 (32079790121).jpg', 'Sharon Chen', 'CC BY 2.0', 'licenses/by/2.0/', '图为蛋花汤实拍，站内做法另加紫菜。', 'photo-'),
  'oyster-lettuce': commons('oyster-lettuce', '202601 炸醬雲吞撈麵配蠔油生菜.jpg', 'Jonashtand', 'CC BY-SA 4.0', 'licenses/by-sa/4.0/', '裁切取原图的蚝油生菜。', 'photo-'),
  'pepper-pork': commons('pepper-pork', 'Chinjao Rosu (青椒肉絲) (6805698268).jpg', 'pelican', 'CC BY-SA 2.0', 'licenses/by-sa/2.0/', '图中加了笋丝。', 'photo-'),
  'red-bean-soup': commons('red-bean-soup', 'Redbeansoupdessert.jpg', 'stu_spivack', 'CC BY-SA 2.0', 'licenses/by-sa/2.0/', '', 'photo-'),
  'scallion-chicken-thigh': commons('scallion-chicken-thigh', 'Pan fried chicken thighs, quinoa and bean risotto, microgreens salad 鳥もも肉の焼き揚げ、キヌアと豆のリゾットもどき、マイクログリーンのサラダ.jpg', 'naotakem', 'CC BY 2.0', 'licenses/by/2.0/', '图为香煎鸡腿，站内做法另加葱段。', 'photo-'),
  'scallion-noodles': commons('scallion-noodles', 'Shanghai oil noodle.jpg', "HanWei's EXP", 'CC BY-SA 2.0', 'licenses/by-sa/2.0/', '', 'photo-'),
  'tofu-greens': commons('tofu-greens', "Song dynasty's 'patriotic soup' with tofu.jpg", 'NeoBatfreak', 'CC BY-SA 4.0', 'licenses/by-sa/4.0/', '图中青菜为切碎的做法。', 'photo-'),
  'wintermelon-shrimp-soup': commons('wintermelon-shrimp-soup', 'Winter melon soup in home.jpg', 'Peachyeung316', 'CC BY-SA 4.0', 'licenses/by-sa/4.0/', '图中用冬瓜盅盛汤，另有杂菜。', 'photo-'),
  'carrot-egg': commons('carrot-egg', 'Chicken and egg "oyako" donburi, pork and vegetable miso soup, and carrot and egg stir fry 親子丼、豚汁、ニンジンと卵の「しりしり」.jpg', 'naotakem', 'CC BY 2.0', 'licenses/by/2.0/', '裁切取原图的日式胡萝卜炒蛋。', 'photo-'),
  'tomato-beef-soup': commons('tomato-beef-soup', 'Beef and barley soup with tomatoes and ditalini pasta.jpg', 'jeffreyw', 'CC BY 2.0', 'licenses/by/2.0/', '图中加了麦粒和意面，站内是简版番茄牛肉汤。', 'photo-'),
  'taiwan-pork-rice': commons('taiwan-pork-rice', 'Lurou fan(Taiwanese cuisine).jpg', 'Jzest', 'CC BY-SA 2.5', 'licenses/by-sa/2.5/', '', 'photo-'),
  'carrot-ribs': {
    src: '/media/photo-carrot-ribs.webp',
    href: 'https://i2.chuimg.com/4aec33c4888d11e6a9a10242ac110002_640w_640h.jpg',
    author: '下厨房图片原址',
  },
  'fried-luffa': commons('fried-luffa', 'Phat buap.jpg', 'Takeaway', 'CC BY-SA 3.0', 'licenses/by-sa/3.0/', '图中是加鸡蛋的版本。'),
  'tomato-egg': commons('tomato-egg', 'Hunan cuisine, stir-fried tomato with eggs.jpg', 'Huangdan2060', 'CC BY 3.0', 'licenses/by/3.0/'),
  'potato-carrot': commons('potato-carrot', 'Spicy stir-fried potato and carrot (4105702396).jpg', 'pelican', 'CC BY-SA 2.0', 'licenses/by-sa/2.0/', '图中是切丁加辣椒的版本。'),
  cucumber: commons('cucumber', 'Pai huang gua.jpg', 'John', 'CC BY 2.0', 'licenses/by/2.0/'),
  'boiled-dumplings': commons('boiled-dumplings', 'Jiaozi-close-look.jpg', 'Prattflora', 'CC BY-SA 3.0', 'licenses/by-sa/3.0/'),
  'boiled-tangyuan': commons('boiled-tangyuan', 'Chinese Tangyuan.jpeg', 'Huihermit', 'CC0', 'publicdomain/zero/1.0/'),
  'steamed-zongzi': commons('steamed-zongzi', 'Yellowzongzi.jpg', 'Benjwong', '公有领域', ''),
  'steamed-fish': commons('steamed-fish', '清蒸鲈鱼.jpg', 'Walter Grassroot', 'CC BY-SA 3.0', 'licenses/by-sa/3.0/'),
  'lotus-ribs': commons('lotus-ribs', 'Lotus Root Soup.jpg', 'Zheng Zhou', 'CC BY-SA 4.0', 'licenses/by-sa/4.0/'),
  'mapo-tofu': commons('mapo-tofu', 'Chen Mapo Tofu.jpg', 'ZhengZhou', 'CC BY-SA 4.0', 'licenses/by-sa/4.0/', '', 'photo-'),
  'cola-wings': commons('cola-wings', 'Chicken Wings in Coca Cola Sauce.jpg', 'Alpha', 'CC BY-SA 2.0', 'licenses/by-sa/2.0/', '图中搭配了米饭。', 'photo-'),
  'kung-pao-chicken': commons('kung-pao-chicken', 'Kung Pao Chicken with white rice.jpg', 'Wheeler Cowperthwaite', 'CC BY 2.0', 'licenses/by/2.0/', '图中搭配了米饭和配菜。', 'photo-'),
  'steamed-egg': commons('steamed-egg', 'Chinese steamed eggs by Kanko.jpg', 'Kanko*', 'CC BY 2.0', 'licenses/by/2.0/', '图中是加土豆的版本。', 'photo-'),
  'broccoli-chicken': commons('broccoli-chicken', 'Chicken And Broccoli @ Bamboo Asian Cuisine.jpg', 'Discover Lehigh Valley, PA', 'CC BY 2.0', 'licenses/by/2.0/', '图中搭配了米饭。', 'photo-'),
};

export const creatorPosts = {
  'scallion-noodles': [{
    platform: '哔哩哔哩', author: '老饭骨', title: '在家做葱油拌面',
    href: 'https://www.bilibili.com/video/BV1vf4y1175G/',
  }],
  'tomato-egg': [{
    platform: '微博', author: '草莓味·牛奶', title: '番茄炒蛋的小技巧',
    href: 'https://m.weibo.cn/2/detail/5364475316405079',
  }],
  'fried-luffa': [{
    platform: '抖音', author: '小何的厨师（老董）', title: '清炒丝瓜实拍',
    href: 'https://www.douyin.com/video/7683443682503191247',
  }],
  'corn-ribs': [{
    platform: '抖音', author: 'ohhh', title: '家常胡萝卜玉米排骨汤',
    href: 'https://www.douyin.com/video/7681655074527893731',
  }],
  'steamed-fish': [{
    platform: '抖音', author: '美食作家王刚', title: '清蒸鲈鱼实拍',
    href: 'https://www.douyin.com/video/6999192322902625572',
  }],
  'lotus-ribs': [{
    platform: '抖音', author: '武汉园子', title: '湖北莲藕排骨汤实拍',
    href: 'https://www.douyin.com/video/7014773012318670087',
  }],
};
