import { cookingTip, findRecipes, runAgent } from './agent.mjs';
import { detailedSteps } from './cooking-steps.mjs';
import { festivalMenus } from './festivals.mjs';
import { estimateNutrition } from './nutrition.mjs';
import { byId, foods, recipes, scaled } from './recipes.mjs';

const store = 'zaobian:pages:circle';
const seed = [{
  id: 'example-soup',
  author: '灶边笔记',
  title: '丝瓜最后下，汤里的丝瓜更完整',
  content: '这次先炖排骨和胡萝卜，等胡萝卜变软，再放丝瓜。下次我打算把丝瓜切得再厚一点，试试口感。',
  tag: '试做笔记',
  recipeId: 'luffa-ribs',
  image: '',
  example: true,
  comments: [],
}];

function readPosts() {
  try {
    const posts = JSON.parse(localStorage.getItem(store));
    if (Array.isArray(posts)) return posts;
  } catch {
    // Keep the sample available in browsers that restrict local storage.
  }
  return structuredClone(seed);
}

function savePosts(posts) {
  try {
    localStorage.setItem(store, JSON.stringify(posts));
  } catch {
    throw new Error('浏览器无法保存笔记。试试减少照片大小，或检查浏览器的存储设置。');
  }
}

const field = (value, max) => typeof value === 'string' ? value.trim().slice(0, max) : '';

function recipeDetail(id, params) {
  const recipe = byId(id);
  if (!recipe) throw new Error('找不到这道菜。');
  const requested = Math.round(Number(params.get('servings')) || 2);
  const servings = Math.max(recipe.limits[0], Math.min(recipe.limits[1], requested));
  return {
    ...recipe,
    servings,
    items: scaled(recipe, servings),
    steps: detailedSteps(recipe, servings).map((step) => ({
      ...step,
      amounts: step.amounts.map(({ id, name, amount }) => ({
        name: name ?? foods[id]?.[0] ?? '清水',
        amount,
      })),
    })),
    nutrition: estimateNutrition(recipe.items, recipe.servings, servings),
  };
}

export async function browserApi(request, data) {
  const url = new URL(request, location.origin);
  const path = url.pathname;
  if (path === '/api/recipes') {
    return { recipes: findRecipes(field(url.searchParams.get('q'), 120)), total: recipes.length };
  }
  if (path === '/api/festivals') return { festivals: festivalMenus() };
  if (path.startsWith('/api/recipes/')) {
    return recipeDetail(decodeURIComponent(path.slice('/api/recipes/'.length)), url.searchParams);
  }
  if (path === '/api/agent') {
    const text = field(data?.text, 600);
    if (!text) throw new Error('先输入菜名或手头的食材。');
    const result = runAgent(text, data.state || {});
    if (data.mode === 'sprite') result.deepseek = { status: 'browser' };
    return result;
  }
  if (path === '/api/tip') {
    const text = field(data?.text, 1500);
    if (!text) throw new Error('先写下做法和想调整的问题。');
    return { message: cookingTip(text) };
  }
  if (path === '/api/posts' && data === undefined) return { posts: readPosts() };
  if (path === '/api/posts') {
    const title = field(data?.title, 60);
    const content = field(data?.content, 1500);
    const author = field(data?.author, 24);
    if (!title || !content || !author) throw new Error('请填写昵称、标题和做法。');
    const image = data.image || '';
    if (image && (typeof image !== 'string' || image.length > 2_100_000
        || !/^data:image\/(?:jpe?g|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))) {
      throw new Error('请选择小于 1.5 MB 的 JPG、PNG 或 WebP 图片。');
    }
    const post = {
      id: crypto.randomUUID(), author, title, content, image,
      tag: ['试做笔记', '创新菜', '求建议'].includes(data.tag) ? data.tag : '试做笔记',
      recipeId: byId(data.recipeId)?.id ?? '', created: new Date().toISOString(), comments: [],
    };
    savePosts([post, ...readPosts()]);
    return post;
  }
  const comment = path.match(/^\/api\/posts\/([\w-]+)\/comments$/);
  if (comment && data) {
    const text = field(data.text, 600);
    const author = field(data.author, 24);
    if (!text || !author) throw new Error('请填写昵称和评论。');
    const posts = readPosts();
    const post = posts.find(({ id }) => id === comment[1]);
    if (!post) throw new Error('这篇帖子已找不到。');
    const reply = { id: crypto.randomUUID(), author, text, created: new Date().toISOString() };
    post.comments.push(reply);
    savePosts(posts);
    return reply;
  }
  throw new Error('找不到这个功能。');
}
