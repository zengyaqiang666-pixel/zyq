import { createServer } from 'node:http';
import { createReadStream, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve, sep } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { byId, foods, recipes, scaled } from './recipes.mjs';
import { cookingTip, findRecipes, runAgent } from './agent.mjs';
import { festivalMenus } from './festivals.mjs';
import { estimateNutrition } from './nutrition.mjs';
import { replyWithDeepSeek } from './deepseek.mjs';
import { detailedSteps } from './cooking-steps.mjs';

try {
  process.loadEnvFile(fileURLToPath(new URL('./.env', import.meta.url)));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const root = fileURLToPath(new URL('./public/', import.meta.url));
const dataPath = process.env.ZAOBIAN_DATA || fileURLToPath(new URL('./data/', import.meta.url));
const database = join(dataPath, 'circle.json');
const usagePath = join(dataPath, 'deepseek-usage.json');
const seed = [{
  id: 'example-soup', author: '灶边笔记', title: '丝瓜最后下，汤里的丝瓜更完整',
  content: '这次先炖排骨和胡萝卜，等胡萝卜变软，再放丝瓜。下次我打算把丝瓜切得再厚一点，试试口感。',
  tag: '试做笔记', recipeId: 'luffa-ribs', image: '', example: true, comments: [],
}];
const fileTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.wasm': 'application/wasm', '.onnx': 'application/octet-stream', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webm': 'video/webm', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };
const model = process.env.ZAOBIAN_MODEL;
const modelEndpoint = process.env.ZAOBIAN_MODEL_ENDPOINT;
const modelEnabled = Boolean(model && modelEndpoint);
const deepSeekKey = process.env.DEEPSEEK_API_KEY?.trim();
const dailyDeepSeekLimit = Number(process.env.ZAOBIAN_DEEPSEEK_DAILY_LIMIT ?? (process.env.PORT ? 60 : 0));
if (!Number.isSafeInteger(dailyDeepSeekLimit) || dailyDeepSeekLimit < 0) {
  throw new Error('ZAOBIAN_DEEPSEEK_DAILY_LIMIT must be a non-negative integer.');
}

function writeData(file, data) {
  mkdirSync(dataPath, { recursive: true });
  const temporary = `${file}.next`;
  writeFileSync(temporary, JSON.stringify(data, null, 2), 'utf8');
  renameSync(temporary, file);
}

function reserveDeepSeekCall() {
  if (!dailyDeepSeekLimit) return true;
  const date = new Date().toISOString().slice(0, 10);
  let used = 0;
  try {
    const usage = JSON.parse(readFileSync(usagePath, 'utf8'));
    if (usage.date === date) used = usage.count;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (used >= dailyDeepSeekLimit) return false;
  writeData(usagePath, { date, count: used + 1 });
  return true;
}

function readPosts() {
  try { return JSON.parse(readFileSync(database, 'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return structuredClone(seed);
  }
}

function changePosts(callback) {
  const posts = readPosts();
  const result = callback(posts);
  writeData(database, posts);
  return result;
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

function problem(status, message) { return Object.assign(new Error(message), { status }); }
function field(value, max) { return typeof value === 'string' ? value.trim().slice(0, max) : ''; }

async function body(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) throw problem(415, '请使用 JSON 提交。');
  let size = 0;
  const buffers = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 2_250_000) throw problem(413, '图片太大，请选择小于 1.5 MB 的图片。');
    buffers.push(chunk);
  }
  try {
    const parsed = JSON.parse(Buffer.concat(buffers).toString('utf8'));
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error();
    return parsed;
  } catch {
    throw problem(400, '提交的数据格式有误。');
  }
}

function validImage(value) {
  if (!value) return '';
  if (typeof value !== 'string' || value.length > 2_100_000 || !/^data:image\/(?:jpe?g|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)) {
    throw problem(400, '请选择小于 1.5 MB 的 JPG、PNG 或 WebP 图片。');
  }
  return value;
}

async function modelTip(text) {
  if (!modelEnabled) return cookingTip(text);
  try {
    const apiUrl = new URL(modelEndpoint);
    if (!['https:', 'http:'].includes(apiUrl.protocol)) return cookingTip(text);
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.ZAOBIAN_MODEL_KEY) headers.Authorization = `Bearer ${process.env.ZAOBIAN_MODEL_KEY}`;
    const response = await fetch(apiUrl, {
      method: 'POST', headers, signal: AbortSignal.timeout(9000),
      body: JSON.stringify({ model, messages: [
        { role: 'system', content: '你是灶边搭子。针对用户给出的家常菜、用量、步骤或成品问题，给出一到两条下次能验证的调整，中文，120字以内。缺少关键细节时提一个问题。不要提供不存在的视频链接，不确定时说明。' },
        { role: 'user', content: text },
      ] }),
    });
    if (response.ok) {
      const generated = field((await response.json()).choices?.[0]?.message?.content, 450);
      if (generated) return generated;
    }
  } catch {
    // The local advice remains available if the configured model is unreachable.
  }
  return cookingTip(text);
}

const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; media-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'");
  try {
    const url = new URL(req.url, 'http://localhost');
    const path = url.pathname;
    if (req.method === 'POST' && req.headers.origin) {
      const origin = new URL(req.headers.origin);
      if (origin.host !== req.headers.host) throw problem(403, '请在灶边搭子页面内提交。');
    }
    if (req.method === 'GET' && path === '/api/health') {
      return json(res, 200, { status: 'ok' });
    }
    if (req.method === 'GET' && path === '/api/recipes') {
      const list = findRecipes(field(url.searchParams.get('q'), 120));
      return json(res, 200, { recipes: list, total: recipes.length });
    }
    if (req.method === 'GET' && path === '/api/festivals') {
      return json(res, 200, { festivals: festivalMenus() });
    }
    if (req.method === 'GET' && path.startsWith('/api/recipes/')) {
      const recipe = byId(basename(path));
      if (!recipe) throw problem(404, '找不到这道菜。');
      const servings = Math.max(recipe.limits[0], Math.min(recipe.limits[1], Math.round(Number(url.searchParams.get('servings')) || 2)));
      return json(res, 200, {
        ...recipe, servings,
        items: scaled(recipe, servings),
        steps: detailedSteps(recipe, servings).map((step) => ({
          ...step,
          amounts: step.amounts.map(({ id, name, amount }) => ({
            name: name ?? foods[id]?.[0] ?? '清水',
            amount,
          })),
        })),
        nutrition: estimateNutrition(recipe.items, recipe.servings, servings),
      });
    }
    if (req.method === 'POST' && path === '/api/agent') {
      const input = await body(req);
      const text = field(input.text, 600);
      if (!text) throw problem(400, '先输入菜名或手头的食材。');
      const result = runAgent(text, input.state && typeof input.state === 'object' && !Array.isArray(input.state) ? input.state : {});
      if (input.mode === 'sprite') {
        const names = result.recipes?.map(({ title }) => title)
          ?? result.options?.[0]?.dishes.map(({ title }) => title) ?? [];
        const local = names.length ? `${result.message} 相关菜谱：${names.join('、')}。` : '';
        result.deepseek = deepSeekKey && !reserveDeepSeekCall()
          ? { status: 'limited' }
          : await replyWithDeepSeek({ text, history: input.history, local }, deepSeekKey);
        if (!local && result.deepseek.status === 'ok') result.message = '';
      } else if (result.kind === 'tip' && modelEnabled) {
        result.message = await modelTip(text);
      }
      return json(res, 200, result);
    }
    if (req.method === 'POST' && path === '/api/tip') {
      const input = await body(req);
      const text = field(input.text, 1500);
      if (!text) throw problem(400, '先写下做法和想调整的问题。');
      return json(res, 200, { message: await modelTip(text) });
    }
    if (path === '/api/posts' && req.method === 'GET') return json(res, 200, { posts: readPosts() });
    if (path === '/api/posts' && req.method === 'POST') {
      const input = await body(req);
      const title = field(input.title, 60);
      const content = field(input.content, 1500);
      const author = field(input.author, 24);
      if (!title || !content || !author) throw problem(400, '请填写昵称、标题和做法。');
      const item = {
        id: randomUUID(), title, content, author, image: validImage(input.image),
        tag: ['试做笔记', '创新菜', '求建议'].includes(input.tag) ? input.tag : '试做笔记',
        recipeId: byId(input.recipeId)?.id ?? '', created: new Date().toISOString(), comments: [],
      };
      changePosts((posts) => posts.unshift(item));
      return json(res, 201, item);
    }
    const commentPath = path.match(/^\/api\/posts\/([\w-]+)\/comments$/);
    if (commentPath && req.method === 'POST') {
      const input = await body(req);
      const text = field(input.text, 600);
      const author = field(input.author, 24);
      if (!text || !author) throw problem(400, '请填写昵称和评论。');
      const reply = { id: randomUUID(), author, text, created: new Date().toISOString() };
      const item = changePosts((posts) => {
        const post = posts.find(({ id }) => id === commentPath[1]);
        if (!post) throw problem(404, '这篇帖子已找不到。');
        post.comments.push(reply);
        return post;
      });
      return json(res, 201, item);
    }
    if (path.startsWith('/api/')) throw problem(404, '找不到这个功能。');
    if (!['GET', 'HEAD'].includes(req.method)) throw problem(405, '请求方式不支持。');
    const relative = path === '/' ? 'index.html' : decodeURIComponent(path).replace(/^\/+/, '');
    const target = resolve(root, relative);
    const type = fileTypes[extname(target)];
    if (!type || !target.startsWith(resolve(root) + sep)) throw problem(404, '文件不存在。');
    let stats;
    try { stats = statSync(target); } catch (error) { if (error.code !== 'ENOENT') throw error; }
    if (!stats?.isFile()) throw problem(404, '文件不存在。');
    const headers = { 'Content-Type': type, 'Content-Length': stats.size, 'Cache-Control': 'no-cache' };
    const isVideo = type.startsWith('video/');
    if (isVideo) headers['Accept-Ranges'] = 'bytes';
    if (isVideo && req.headers.range) {
      const range = req.headers.range.match(/^bytes=(\d+)-(\d*)$/);
      const start = Number(range?.[1]);
      const end = range?.[2] ? Math.min(Number(range[2]), stats.size - 1) : stats.size - 1;
      if (!range || start >= stats.size || end < start) return res.writeHead(416, { 'Content-Range': `bytes */${stats.size}` }).end();
      res.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${stats.size}`, 'Content-Length': end - start + 1 });
      return req.method === 'HEAD' ? res.end() : createReadStream(target, { start, end }).pipe(res);
    }
    res.writeHead(200, headers);
    return req.method === 'HEAD' ? res.end() : createReadStream(target).pipe(res);
  } catch (error) {
    if (!error.status) console.error(error);
    if (!res.headersSent) json(res, error.status || 500, { error: error.status ? error.message : '服务暂时出错了，稍后再试。' });
    else res.end();
  }
});

const port = Number(process.env.ZAOBIAN_PORT || process.env.PORT || 4317);
const host = process.env.ZAOBIAN_HOST || (process.env.PORT ? '0.0.0.0' : '127.0.0.1');
server.listen(port, host, () => console.log(`灶边搭子 http://127.0.0.1:${server.address().port}`));
