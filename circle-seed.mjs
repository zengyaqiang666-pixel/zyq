import { byId } from './recipes.mjs';

const examples = [
  {
    id: 'example-soup', author: '灶边笔记', title: '丝瓜最后下，汤里的丝瓜更完整',
    content: '先炖排骨和胡萝卜，等胡萝卜变软，再放切厚一点的丝瓜。想让丝瓜保持清甜，什么时候下锅比较合适？',
    tag: '试做笔记', recipeId: 'luffa-ribs',
    answer: '排骨和胡萝卜炖软后再放丝瓜，煮至丝瓜变软即可。切块大小不同，可以边煮边观察。',
  },
  {
    id: 'example-tomato-egg', author: '灶边小厨', title: '番茄炒蛋怎么炒出浓浓的汁？',
    content: '喜欢用汤汁拌饭，番茄炒蛋总觉得不够多汁。切番茄和下锅时有什么小技巧？',
    tag: '求建议', recipeId: 'tomato-egg',
    answer: '番茄切小块，中火炒到软烂出汁，再放回炒好的鸡蛋。觉得太干时可以少量加水。',
  },
  {
    id: 'example-steamed-fish', author: '灶边小厨', title: '蒸鱼鲜嫩的小细节',
    content: '姜丝蒸鲈鱼清爽又适合一家人吃。鱼的大小不一样，怎么判断蒸熟了没有？',
    tag: '求建议', recipeId: 'steamed-fish',
    answer: '时间要随鱼的厚度调整。用筷子检查最厚处，鱼肉能轻松分开、内部熟透就可以出锅。',
  },
  {
    id: 'example-lotus-ribs', author: '灶边笔记', title: '莲藕排骨汤，周末慢慢炖',
    content: '排骨焯水后和莲藕一起炖，汤清清甜甜。想吃粉糯的莲藕，有什么挑选思路？',
    tag: '试做笔记', recipeId: 'lotus-ribs',
    answer: '可以挑适合炖汤的粉藕。炖的时间受品种和块头影响，用筷子试到喜欢的软硬即可。',
  },
  {
    id: 'example-broccoli-chicken', author: '灶边灵感', title: '给鸡肉和西兰花加一点柠檬香',
    content: '西兰花炒鸡肉出锅前试着挤几滴柠檬汁，清爽又开胃。鸡肉怎样炒得更嫩？',
    tag: '创新菜', recipeId: 'broccoli-chicken',
    answer: '鸡肉切成厚薄相近的小块，炒到中心完全熟透后及时出锅，避免长时间反复翻炒。',
  },
  {
    id: 'example-fried-luffa', author: '灶边灵感', title: '清炒丝瓜也可以很鲜甜',
    content: '试试在清炒丝瓜里加一点蒜末提香。丝瓜容易变色，切好后应该怎么处理？',
    tag: '创新菜', recipeId: 'fried-luffa',
    answer: '丝瓜尽量在下锅前再切，备好调味后及时翻炒，炒软即可。',
  },
  {
    id: 'example-scallion-noodles', author: '灶边笔记', title: '一碗葱油拌面，香气从小火开始',
    content: '葱油拌面做起来简单，关键是葱香。熬葱油时怎么避免葱一下子变焦？',
    tag: '试做笔记', recipeId: 'scallion-noodles',
    answer: '用小火慢慢加热，留意葱的颜色和香气，颜色变金黄时及时关火。',
  },
];

const seed = examples.map(({ answer, ...post }) => ({
  ...post,
  image: byId(post.recipeId)?.photo?.src || '',
  example: true,
  comments: [{ id: `${post.id}-answer`, author: '灶边搭子 · 示例回答', text: answer }],
}));

export function withCircleExamples(posts = []) {
  const merged = structuredClone(Array.isArray(posts) ? posts : []);
  for (const example of seed) {
    const existing = merged.find((post) => post.id === example.id && post.example);
    if (!existing) {
      if (!merged.some((post) => post.id === example.id)) merged.push(structuredClone(example));
      continue;
    }
    if (!existing.image) existing.image = example.image;
    if (!Array.isArray(existing.comments)) existing.comments = [];
    for (const comment of example.comments) {
      if (!existing.comments.some((item) => item.id === comment.id)) existing.comments.unshift(structuredClone(comment));
    }
  }
  return merged;
}
