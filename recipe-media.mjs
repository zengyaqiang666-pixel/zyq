function commons(id, file, author, license, licensePath, note = '', localPrefix = '') {
  return {
    src: `/media/${localPrefix}${id}.webp`,
    href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`,
    author, license, note,
    licenseHref: licensePath ? `https://creativecommons.org/${licensePath}` : '',
  };
}

export const photos = {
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
