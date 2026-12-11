import { setupPhotoInput } from './photo-ingredients.js';

const main = document.querySelector('main');
const pagesMode = document.documentElement.dataset.runtime === 'pages';
const mediaURL = (path) => new URL(path.replace(/^\//, ''), import.meta.url).href;
const itemText = (item) => item.qty === null ? `${item.name}${item.note || ''}` : `${item.qty} ${item.unit}${item.name}`;
const listText = (items) => items.map(itemText).join('、');
const escape = (text = '') => String(text).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const example = '我家有三根胡萝卜、一个丝瓜、一个排骨，可以做什么菜？';
const skeleton = (count = 6) => `<div class="shelf skeleton-shelf" role="status" aria-label="正在载入菜谱">${Array.from({ length: count }, () => '<div class="skeleton-card" aria-hidden="true"><div></div><span></span><span></span></div>').join('')}</div>`;
const status = (text, error = false) => `<p class="status${error ? ' error' : ''}" role="${error ? 'alert' : 'status'}">${escape(text)}</p>`;
const duration = (recipe) => `${recipe.min}–${recipe.max} 分钟`;
const difficultyLabels = { 1: '入门', 2: '中等', 3: '进阶' };
const difficultyText = (level) => `${difficultyLabels[level]} ${level}/3`;
const recipeURL = (id, servings = 2, section = '') =>
  `#recipe/${encodeURIComponent(id)}?servings=${servings}${section ? `&section=${encodeURIComponent(section)}` : ''}`;
const festivalURL = (id) => `#recipes?view=festivals${id ? `&menu=${encodeURIComponent(id)}` : ''}`;
const menuDate = (date) => {
  if (!date) return '';
  const [, month, day] = date.split('-');
  return `${Number(month)}月${Number(day)}日`;
};

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(`zaobian:${key}`)) ?? fallback; }
  catch { return fallback; }
}

function save(key, value) {
  try {
    localStorage.setItem(`zaobian:${key}`, JSON.stringify(value));
    if (key === 'fridge-alert-days') updateFridgeBadge();
    return true;
  } catch {
    return false;
  }
}

async function api(path, data) {
  if (pagesMode) {
    const { browserApi } = await import('./pages/pages-api.js');
    return browserApi(path, data);
  }
  const response = await fetch(path, data === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const content = await response.json();
  if (!response.ok) throw new Error(content.error || '请求失败，请再试一次。');
  return content;
}

let routeRevision = 0;
let currentRoute = '';
let agentState = {};
let turns = [];
let promptDraft = '';
let asking = false;
let session = load('session', null);
let kitchenState = legacyKitchenState();
let kitchenDatabase;
const kitchenChannel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('zaobian:kitchen') : null;
let shareDraft = null;
let timerInterval;
let favorites = readFavorites();

const route = () => location.hash.slice(1) || 'home';

function readFavorites() {
  const saved = load('favorites', {});
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
}

function readFridge() {
  return validFridgeItems(kitchenState.fridge);
}

function validFridgeItems(saved) {
  return Array.isArray(saved) ? saved.filter((item) => item && typeof item.id === 'string'
    && typeof item.name === 'string' && item.name.trim() && Number.isFinite(Number(item.qty))
    && Number(item.qty) >= 0 && typeof item.unit === 'string' && item.unit.trim()) : [];
}

function legacyKitchenState() {
  return { fridge: validFridgeItems(load('fridge', [])), session: load('session', null) };
}

function openKitchenDatabase() {
  kitchenDatabase ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('zaobian-kitchen', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('state');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  }).catch((error) => {
    kitchenDatabase = undefined;
    throw error;
  });
  return kitchenDatabase;
}

function applyKitchenState(value) {
  kitchenState = value;
  session = value.session;
  updateFridgeBadge();
  updateResume();
}

async function readKitchenState() {
  const database = await openKitchenDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction('state').objectStore('state').get('current');
    request.onsuccess = () => resolve(request.result ?? legacyKitchenState());
    request.onerror = () => reject(request.error);
  });
}

function kitchenFeedback(message) {
  const target = document.querySelector('#fridge-feedback, #pantry-feedback, #cooking-feedback') ?? document.querySelector('#saved-status');
  target.textContent = message;
}

async function changeKitchen(change) {
  try {
    const database = await openKitchenDatabase();
    const next = await new Promise((resolve, reject) => {
      const transaction = database.transaction('state', 'readwrite');
      const store = transaction.objectStore('state');
      const request = store.get('current');
      let value;
      let failure;
      request.onsuccess = () => {
        try {
          value = change(request.result ?? legacyKitchenState());
          store.put(value, 'current');
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
      transaction.oncomplete = () => resolve(value);
      transaction.onabort = () => reject(failure ?? transaction.error);
      transaction.onerror = () => { failure ??= transaction.error; };
    });
    applyKitchenState(next);
    kitchenChannel?.postMessage('updated');
    return true;
  } catch (error) {
    kitchenFeedback(['会话已更新，请重新打开当前菜谱。', '库存单位已修改，请先恢复原单位再撤销。'].includes(error?.message)
      ? error.message : '浏览器暂时无法保存，请检查存储空间和网站存储权限后重试。');
    return false;
  }
}

function updateFridgeBadge() {
  const badge = document.querySelector('[data-fridge-badge]');
  if (!badge) return;
  const threshold = Number(load('fridge-alert-days', 3)) || 3;
  const count = readFridge().filter((item) => Number(item.qty) > 0
    && fridgeDayOffset(item.expiresAt) !== null && fridgeDayOffset(item.expiresAt) <= threshold).length;
  badge.hidden = count === 0;
  badge.textContent = count > 9 ? '9+' : String(count);
}

function favoriteButton(recipe, compact = false) {
  const selected = Object.hasOwn(favorites, recipe.id);
  return `<button type="button" class="favorite-button${compact ? ' favorite-compact' : ' btn secondary'}"
    data-favorite="${escape(recipe.id)}" data-title="${escape(recipe.title)}" aria-pressed="${selected}"
    aria-label="${escape(`收藏${recipe.title}`)}">
    <span class="nav-icon icon-heart" aria-hidden="true"></span>
    ${compact ? '' : `<span class="favorite-label">${selected ? '已收藏' : '收藏'}</span>`}
  </button>`;
}

function updateFavoriteButtons() {
  main.querySelectorAll('[data-favorite]').forEach((button) => {
    const selected = Object.hasOwn(favorites, button.dataset.favorite);
    button.setAttribute('aria-pressed', String(selected));
    const label = button.querySelector('.favorite-label');
    if (label) label.textContent = selected ? '已收藏' : '收藏';
  });
}

main.addEventListener('click', (event) => {
  const button = event.target.closest('[data-favorite]');
  if (!button) return;
  const { favorite: id, title } = button.dataset;
  const selected = Object.hasOwn(favorites, id);
  const next = { ...favorites };
  if (selected) delete next[id];
  else next[id] = Date.now();
  const alert = document.querySelector('#saved-status');
  if (!save('favorites', next)) {
    alert.textContent = '无法保存收藏，请检查浏览器是否允许本地存储。';
    button.title = alert.textContent;
    return;
  }
  favorites = next;
  alert.textContent = selected ? `已取消收藏${title}` : `已收藏${title}`;
  updateFavoriteButtons();
  const list = document.querySelector('#favorite-results');
  if (list && selected) {
    const card = button.closest('.recipe-card');
    const focusTarget = card.nextElementSibling ?? card.previousElementSibling;
    card.remove();
    if (focusTarget) focusTarget.querySelector('[data-favorite]')?.focus();
    else {
      list.innerHTML = favoriteEmpty();
      list.querySelector('a')?.focus();
    }
  }
});

window.addEventListener('storage', (event) => {
  if (event.key === 'zaobian:favorites' || event.key === null) {
    favorites = readFavorites();
    if (route() === 'favorites') render();
    else updateFavoriteButtons();
  }
  if (event.key === 'zaobian:fridge-alert-days' || event.key === null) {
    if (route() === 'fridge') showFridge();
    updateFridgeBadge();
  }
});

async function refreshKitchen() {
  try {
    const value = await readKitchenState();
    const changed = JSON.stringify(value) !== JSON.stringify(kitchenState);
    applyKitchenState(value);
    const page = route().split(/[/?]/)[0];
    if (changed && (page === 'fridge' || page === 'cook')) render();
  } catch {
    kitchenFeedback('暂时无法读取冰箱，请检查网站存储权限后刷新。');
  }
}
kitchenChannel?.addEventListener('message', refreshKitchen);
window.addEventListener('focus', refreshKitchen);
let fridgeCalendarDay = new Date().toDateString();
setInterval(() => {
  const today = new Date().toDateString();
  if (today === fridgeCalendarDay) return;
  fridgeCalendarDay = today;
  updateFridgeBadge();
  if (route() === 'fridge') showFridge();
}, 60_000);

document.querySelector('.skip').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

function updateResume() {
  const resume = document.querySelector('#resume');
  resume.hidden = !session || session.done;
  if (!resume.hidden) resume.href = `#cook/${session.id}`;
}

function photoFrame(recipe, className, eager = false) {
  if (!recipe.photo) return '';
  return `<div class="dish-photo ${className}"><img src="${escape(mediaURL(recipe.photo.src))}"
    alt="${escape(`成品参考：${recipe.title}${recipe.photo.note ? `，${recipe.photo.note}` : ''}`)}" ${eager ? '' : 'loading="lazy"'} decoding="async"></div>`;
}

function sourceLabels(recipe) {
  const labels = (recipe.references || []).map(({ platform, author }) => `${platform} · ${author}`);
  return [...new Set(labels)].join(' / ');
}

const platforms = {
  小红书: { id: 'xiaohongshu', search: (q) => `https://www.xiaohongshu.com/search_result?keyword=${q}` },
  抖音: { id: 'douyin', search: (q) => `https://www.douyin.com/search/${q}` },
  哔哩哔哩: { id: 'bilibili', search: (q) => `https://search.bilibili.com/all?keyword=${q}` },
  快手: { id: 'kuaishou', search: (q) => `https://www.kuaishou.com/search/video?searchKey=${q}` },
  微博: { id: 'weibo', search: (q) => `https://s.weibo.com/weibo?q=${q}` },
};
const platformIcon = (name) => Object.hasOwn(platforms, name)
  ? `<img class="platform-icon" src="${mediaURL(`/media/platforms/${platforms[name].id}.png`)}" width="20" height="20" alt="">`
  : '';
const platformBadge = (name) => `<span class="platform-badge ${Object.hasOwn(platforms, name) ? platforms[name].id : ''}">${platformIcon(name)}${escape(name)}</span>`;

function platformLinks(query) {
  const keyword = encodeURIComponent(`${query} 做法`);
  return `<ul class="platform-links">${Object.entries(platforms).map(([name, { id, search }]) =>
    `<li><a class="platform-badge ${id}" href="${search(keyword)}" target="_blank" rel="noopener noreferrer" aria-label="在${name}搜索${escape(query)}的做法">${platformIcon(name)}${name} <span aria-hidden="true">↗</span></a></li>`
  ).join('')}</ul>`;
}

const calories = (nutrition) => nutrition ? `约 ${nutrition.perServing.kcal} 千卡/份` : '';

function tile(recipe, servings = recipe.servings, eager = false) {
  const source = sourceLabels(recipe);
  return `<article class="recipe-card${recipe.photo ? ' has-photo' : ''}"><a class="recipe-tile" href="${recipeURL(recipe.id, servings)}">
    ${photoFrame(recipe, 'tile-photo', eager)}
    <div class="tile-body">
      <span class="tag">${escape(recipe.group)}</span>
      <h3>${escape(recipe.title)}</h3>
      <span class="tile-meta"><span>${duration(recipe)}</span><span>${servings} 人份</span>${recipe.steps.some((step) => step.video) ? '<span>含视频</span>' : ''}</span>
      <span class="tile-highlights">
        <span class="tile-difficulty level-${recipe.difficulty}">
          <span>难度</span>
          <span class="difficulty-bars" aria-hidden="true"><i></i><i></i><i></i></span>
          <strong>${difficultyText(recipe.difficulty)}</strong>
        </span>
        ${recipe.nutrition ? `<span class="tile-energy"><span>每份约</span><strong>${recipe.nutrition.perServing.kcal}</strong><span>千卡</span></span>` : ''}
      </span>
      ${source ? `<span class="tile-source">${escape(source)}</span>` : ''}
    </div>
  </a>${favoriteButton(recipe, true)}</article>`;
}

function optionCard(option) {
  const descriptions = {
    ready: '食材够用',
    check: '需要核对',
    missing: '还缺食材',
  };
  const details = [
    option.used.length && `用 ${listText(option.used)}`,
    option.missing.length && `缺 ${listText(option.missing)}`,
    option.uncertain.length && `核对 ${option.uncertain.map((item) => `${item.name}是否够 ${item.qty} ${item.unit}`).join('、')}`,
    option.staples.length && `另需 ${option.staples.join('、')}`,
    option.remaining.length && `剩 ${listText(option.remaining)}`,
  ].filter(Boolean);
  const pictured = option.dishes.filter((dish) => dish.photo);
  const sources = [...new Set(option.dishes.map(sourceLabels).filter(Boolean))];
  const nutrition = option.dishes.filter((dish) => dish.nutrition);
  return `<article class="option">
    ${pictured.length ? `<div class="option-photos">${pictured.map((dish) => `<a href="${recipeURL(dish.id, option.servings)}" aria-label="${escape(`查看${dish.title}的做法`)}">${photoFrame(dish, 'option-photo')}</a>`).join('')}</div>` : ''}
    <span class="tag ${option.status === 'ready' ? '' : 'caution'}">${descriptions[option.status]}</span>
    <h3>${escape(option.dishes.map(({ title }) => title).join('＋'))}</h3>
    <p class="label-dim">${option.servings} 人份${nutrition.length === 1 && option.dishes.length === 1 ? ` · <span class="tile-calories">${calories(nutrition[0].nutrition)}</span>` : ''}</p>
    ${option.dishes.length > 1 ? nutrition.map((dish) => `<p class="info-row">${escape(dish.title)} · <span class="tile-calories">${calories(dish.nutrition)}</span></p>`).join('') : ''}
    ${details.map((line) => `<p class="info-row">${escape(line)}</p>`).join('')}
    ${sources.length ? `<p class="tile-source">${escape(sources.join(' / '))}</p>` : ''}
    <div class="inline-actions">${option.dishes.map((dish, index) => `<a class="btn ${index ? 'secondary' : ''}" href="${recipeURL(dish.id, option.servings)}">${option.dishes.length === 1 ? '看做法' : `看${escape(dish.title)}`}</a>`).join('')}</div>
    ${option.dishes.length === 1 ? `<a class="text-link option-reference" href="${recipeURL(option.dishes[0].id, option.servings, 'references')}">看博主做法</a>` : ''}
  </article>`;
}

function spriteReply(deepseek) {
  if (!deepseek) return '';
  if (deepseek.status === 'ok') return `<div class="sprite-reply"><p class="label-dim">灶边搭子 · DeepSeek</p><p class="model-answer">${escape(deepseek.message)}</p></div>`;
  const messages = {
    unconfigured: '小精灵还没配置 DeepSeek，先显示站内结果。',
    limited: '小精灵今天的 DeepSeek 次数已用完，还可以查菜谱和搭配食材。',
    browser: '网页试用版使用内置菜谱和食材搭配规则。',
  };
  const message = messages[deepseek.status] ?? 'DeepSeek 暂时连不上，先显示站内结果。';
  return `<p class="label-dim sprite-reply">${message}</p>`;
}

function chatResults(items, title, renderCard, open = false) {
  if (!items?.length) return '';
  return `<details class="chat-results" ${open || items.length === 1 ? 'open' : ''}>
    <summary>${title} <span>${items.length}</span></summary>
    <div class="shelf">${items.map((item) => renderCard(item)).join('')}</div>
  </details>`;
}

function updateChat() {
  const chat = document.querySelector('#chat');
  if (!chat) return;
  chat.hidden = !turns.length;
  document.querySelector('#fresh').hidden = Boolean(turns.length);
  const send = document.querySelector('#send');
  if (send) send.disabled = asking;
  if (!turns.length) {
    chat.replaceChildren();
    return;
  }
  if (!chat.firstElementChild) {
    chat.innerHTML = `<header class="chat-header"><h2>和搭子聊做饭</h2><button class="chat-reset" id="reset" type="button">重新开始</button></header>
      <div class="chat-log" role="log" aria-label="对话记录" tabindex="0"></div>
      <form class="follow" id="follow-form">
        <label class="sr-only" for="follow-input">继续对话</label>
        <input id="follow-input" name="message" maxlength="600" placeholder="说说你想怎么做…" enterkeyhint="send" required>
        <button class="btn">继续问</button>
      </form>`;
    const followForm = chat.querySelector('#follow-form');
    followForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const input = followForm.elements.message;
      if (asking || !input.value.trim()) return;
      ask(input.value);
      input.value = '';
      input.focus({ preventScroll: true });
    });
    chat.querySelector('#reset').addEventListener('click', () => {
      agentState = {};
      turns = [];
      promptDraft = '';
      document.querySelector('#question').value = '';
      updateChat();
      document.querySelector('#question').focus();
    });
  }
  const log = chat.querySelector('.chat-log');
  while (log.children.length && log.firstElementChild.turn !== turns[0]) log.firstElementChild.remove();
  for (const [index, turn] of turns.entries()) {
    const { text, reply, error, mode } = turn;
    let entry = log.children[index];
    if (!entry) {
      entry = document.createElement('article');
      entry.className = 'turn';
      entry.turn = turn;
      entry.innerHTML = `<p class="you chat-bubble"><span class="sr-only">你说：</span>${escape(text)}</p>
        <div class="chat-message">
          <img class="chat-avatar" src="${mediaURL('/media/kitchen-sprite.png')}" width="34" height="34" alt="">
          <div class="agent-answer"><p class="chat-speaker">灶边搭子</p><div class="chat-response"></div></div>
        </div>`;
      log.append(entry);
    }
    const response = entry.querySelector('.chat-response');
    const value = error || reply;
    if (response.hasChildNodes() && entry.responseValue === value) continue;
    entry.responseValue = value;
    response.innerHTML = `<div class="chat-bubble${error ? ' chat-error' : ''}">
      ${error ? `<p>${escape(error)}</p>` : reply ? `
        ${reply.flavor ? `<p class="chat-taste"><span class="tag">${escape(reply.flavor)}</span></p>` : ''}
        ${reply.message ? `<p>${escape(reply.message)}</p>` : ''}
        ${chatResults(reply.options, '查看配菜建议', optionCard, Boolean(reply.flavor))}
        ${chatResults(reply.recipes, '查看菜谱', tile, Boolean(reply.flavor))}
        ${reply.festivalId ? `<a class="text-link chat-menu-link" href="${festivalURL(reply.festivalId)}">查看节日菜单 ↗</a>` : ''}
        ${pagesMode && reply.deepseek?.status === 'browser' ? '' : spriteReply(reply.deepseek)}
      ` : `<p class="chat-pending"><span aria-hidden="true"></span>正在查看菜谱和用量…</p>`}
    </div>`;
  }
  chat.querySelector('#follow-input').placeholder = agentState.pending ? '补充用量，也可以换个口味' : '补充食材、人数，或换个口味';
  chat.querySelector('#follow-form button').disabled = asking;
  chat.querySelector('#reset').disabled = asking;
  const latest = log.lastElementChild;
  log.scrollTop = Math.min(log.scrollHeight, log.scrollTop + latest.getBoundingClientRect().top - log.getBoundingClientRect().top - 16);
}

async function ask(raw) {
  const text = String(raw).trim();
  if (!text || asking) return;
  asking = true;
  promptDraft = '';
  const question = document.querySelector('#question');
  if (question) question.value = '';
  const mode = 'sprite';
  const history = turns.filter((entry) => entry.reply).slice(-3).flatMap((entry) => [
    { role: 'user', content: entry.text },
    { role: 'assistant', content: [entry.reply.message, entry.reply.deepseek?.status === 'ok' && entry.reply.deepseek.message].filter(Boolean).join('\n\n') },
  ]);
  const turn = { text, mode };
  turns.push(turn);
  if (turns.length > 8) turns.shift();
  updateChat();
  document.querySelector('#chat')?.scrollIntoView({ block: 'nearest' });
  try {
    turn.reply = await api('/api/agent', { text, state: agentState, mode, history });
    agentState = turn.reply.state || {};
  } catch (error) {
    turn.error = error.message;
  } finally {
    asking = false;
    updateChat();
  }
}

function setupSprite() {
  const sprite = document.querySelector('#sprite');
  const handle = sprite.querySelector('summary');
  const dock = document.querySelector('.dock');
  const header = document.querySelector('.top');
  const inset = 12;
  let savedPosition = load('sprite-position', null);
  let gesture = null;
  let wasDragged = false;

  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  function bounds() {
    const limit = getComputedStyle(dock).position === 'fixed' ? dock.getBoundingClientRect().top : window.innerHeight;
    const left = getComputedStyle(header).position === 'fixed' ? header.getBoundingClientRect().right + inset : inset;
    return {
      left,
      right: Math.max(left, document.documentElement.clientWidth - handle.offsetWidth - inset),
      bottom: Math.max(inset, limit - handle.offsetHeight - inset),
    };
  }

  function place(left, top) {
    const limits = bounds();
    sprite.style.left = `${clamp(left, limits.left, limits.right)}px`;
    sprite.style.top = `${clamp(top, inset, limits.bottom)}px`;
  }

  function restore() {
    if (gesture) return;
    const { left: minLeft, right, bottom } = bounds();
    const x = savedPosition && Number.isFinite(savedPosition.x) ? savedPosition.x : 0;
    const y = savedPosition && Number.isFinite(savedPosition.y) ? savedPosition.y : 0.35;
    const left = minLeft + x * (right - minLeft);
    let top = inset + y * (bottom - inset);
    if (!savedPosition) {
      const footer = document.querySelector('.follow')?.getBoundingClientRect();
      const browse = document.querySelector('#fresh:not([hidden]) .section-head a')?.getBoundingClientRect();
      for (const control of [footer, browse]) {
        if (control && control.right > left && control.left < left + handle.offsetWidth
            && control.bottom > top && control.top < top + handle.offsetHeight) {
          top = control.top - handle.offsetHeight - 7;
        }
      }
    }
    place(left, top);
  }

  function remember() {
    const { left, right, bottom } = bounds();
    const rectangle = handle.getBoundingClientRect();
    savedPosition = {
      x: right > left ? (rectangle.left - left) / (right - left) : 1,
      y: bottom > inset ? (rectangle.top - inset) / (bottom - inset) : 1,
    };
    save('sprite-position', savedPosition);
  }

  handle.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    const rectangle = handle.getBoundingClientRect();
    gesture = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      left: rectangle.left, top: rectangle.top,
    };
    wasDragged = false;
  });
  window.addEventListener('pointermove', (event) => {
    if (!gesture || event.pointerId !== gesture.id) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!wasDragged) {
      if (Math.hypot(dx, dy) < 7) return;
      wasDragged = true;
      sprite.open = false;
      sprite.classList.add('dragging');
      handle.setPointerCapture(event.pointerId);
    }
    place(gesture.left + dx, gesture.top + dy);
  });
  function endDrag(event) {
    if (!gesture || event.pointerId !== gesture.id) return;
    gesture = null;
    sprite.classList.remove('dragging');
    if (wasDragged) remember();
    else if (event.type === 'pointerup' && event.pointerType === 'touch' && handle.contains(event.target)) {
      openConversation();
    }
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  handle.addEventListener('lostpointercapture', endDrag);
  function focusConversation() {
    const target = document.querySelector('#follow-input') || document.querySelector('#question');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
  function openConversation() {
    if (route().split('?')[0] !== 'home') {
      location.hash = '#home';
      window.addEventListener('hashchange', focusConversation, { once: true });
    } else focusConversation();
  }
  handle.addEventListener('click', (event) => {
    event.preventDefault();
    if (event.detail !== 0 && (wasDragged || event.pointerType === 'touch' || event.sourceCapabilities?.firesTouchEvents)) return;
    openConversation();
  });

  sprite.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && sprite.open) {
      sprite.open = false;
      handle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (sprite.open && !sprite.contains(event.target)) sprite.open = false;
  });
  sprite.hidden = false;
  restore();
  window.addEventListener('resize', restore);
  let positionFrame = 0;
  function schedulePosition() {
    if (savedPosition || positionFrame) return;
    positionFrame = requestAnimationFrame(() => {
      positionFrame = 0;
      restore();
    });
  }
  window.addEventListener('scroll', schedulePosition, { passive: true });
  new ResizeObserver(schedulePosition).observe(main);
}

function showHome(revision) {
  main.innerHTML = `<section class="hero" aria-labelledby="home-title">
    <div class="workbench">
      <h1 id="home-title">今天做什么？</h1>
      <p class="lede" id="pantry-help">说说冰箱里有什么、今天想吃什么口味。也可以直接问一道菜的做法。</p>
      <form class="ask" id="ask">
        <div class="composer">
          <label class="composer-label" for="question">手头食材与口味</label>
          <textarea id="question" name="message" rows="2" maxlength="600" required aria-describedby="pantry-help" placeholder="例如，有鸡腿和土豆，想吃香辣咸口的菜">${escape(promptDraft)}</textarea>
          <div class="taste-shortcuts" role="group" aria-label="添加口味到输入框">
            <button class="example" type="button" data-taste="清淡一点"><span>清淡</span></button>
            <button class="example" type="button" data-taste="辣一点"><span>香辣</span></button>
            <button class="example" type="button" data-taste="咸香一点"><span>咸香</span></button>
            <button class="example" type="button" data-taste="酸甜口"><span>酸甜</span></button>
            <button class="example" type="button" data-taste="蒜香一点"><span>蒜香</span></button>
          </div>
          <div class="composer-actions">
            <button id="photo-toggle" class="photo-toggle" type="button" aria-controls="pantry-photo" aria-expanded="false"><span aria-hidden="true" class="photo-camera-icon"></span>拍照识别</button>
            <button id="send" class="btn">问搭子</button>
          </div>
        </div>
        <section id="pantry-photo" class="pantry-photo" aria-label="拍照识别食材" hidden>
          <div class="photo-controls">
            <div class="photo-actions"><button type="button" class="example" id="take-photo">拍一张</button><button type="button" class="example" id="choose-photo">选照片</button></div>
            <button id="photo-close" class="photo-close" type="button" aria-label="关闭拍照识别">×</button>
          </div>
          <input type="file" id="photo-camera" accept="image/*" capture="environment" hidden>
          <input type="file" id="photo-gallery" accept="image/*" hidden>
          <img id="photo-preview" alt="待识别的食材照片" hidden>
          <p class="photo-status" id="photo-status" role="status"></p>
          <div id="photo-candidates" class="photo-candidates"></div>
          <button id="photo-use" type="button" class="btn" hidden>填入输入框</button>
        </section>
      </form>
      <div class="examples">
        <button class="example" type="button" data-example="pantry">试试冰箱配菜</button>
        <button class="example" type="button" data-example="search">番茄炒蛋怎么做？</button>
        ${session && !session.done ? `<a class="example resume-inline" href="#cook/${encodeURIComponent(session.id)}">继续跟做 ↗</a>` : ''}
      </div>
    </div>
    <a class="feature" id="daily-feature" href="${recipeURL('oil-braised-shrimp')}">
      <div class="feature-photo">
        <img src="${mediaURL('/media/catalog/oil-braised-shrimp.webp')}" alt="" width="960" height="720" fetchpriority="high">
        <span class="feature-caption">今日推荐</span>
      </div>
      <div class="feature-label">
        <div><h2>油焖大虾</h2><p>16–23 分钟 <span aria-hidden="true">·</span> 焖炖</p></div>
        <span class="feature-action">看做法</span>
      </div>
    </a>
  </section>
  <section class="chat" id="chat" aria-label="与搭子对话" hidden></section>
  <section class="section" id="fresh">
    <div class="section-head"><h2>下饭硬菜</h2><a class="text-link" href="#recipes">查看全部菜谱</a></div>
    <div id="spotlight">${skeleton(3)}</div>
  </section>`;
  const question = document.querySelector('#question');
  question.addEventListener('input', () => { promptDraft = question.value; });
  document.querySelectorAll('[data-taste]').forEach((button) => button.addEventListener('click', () => {
    const text = question.value.trimEnd();
    const taste = button.dataset.taste;
    const separator = text && !/[，。；、,\n]$/.test(text) ? '，' : '';
    if (!text.endsWith(taste) && text.length + separator.length + taste.length <= question.maxLength) {
      question.value = promptDraft = `${text}${separator}${taste}`;
    }
    question.focus();
  }));
  document.querySelector('#ask').addEventListener('submit', (event) => {
    event.preventDefault();
    ask(question.value);
  });
  setupPhotoInput(document.querySelector('#pantry-photo'), question);
  document.querySelectorAll('[data-example]').forEach((button) => button.addEventListener('click', () => {
    ask(button.dataset.example === 'pantry' ? example : '番茄炒蛋怎么做？');
  }));
  updateChat();
  Promise.all([api('/api/recipes'), api('/api/festivals')]).then(([{ recipes }, { festivals }]) => {
    if (revision !== routeRevision) return;
    const now = new Date();
    const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000);
    const upcoming = festivals[0];
    const daysUntil = upcoming?.date ? Math.round((Date.parse(`${upcoming.date}T00:00:00`) - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000) : 99;
    const dailyIds = ['oil-braised-shrimp', 'sweet-sour-ribs', 'big-plate-chicken', 'steamed-fish', 'lotus-ribs', 'mapo-tofu'];
    const festivalSoon = daysUntil >= 0 && daysUntil <= 7;
    const choices = festivalSoon ? upcoming.recipes.filter((item) => item?.photo) : dailyIds.map((id) => recipes.find((item) => item.id === id)).filter(Boolean);
    const recommendation = choices[day % choices.length];
    if (recommendation?.photo) {
      const feature = document.querySelector('#daily-feature');
      feature.href = recipeURL(recommendation.id);
      feature.querySelector('img').src = mediaURL(recommendation.photo.src);
      feature.querySelector('.feature-caption').textContent = festivalSoon ? `${upcoming.name}推荐` : '今日推荐';
      feature.querySelector('h2').textContent = recommendation.title;
      feature.querySelector('.feature-label p').textContent = `${duration(recommendation)} · ${recommendation.group}`;
    }
    const featured = ['mapo-tofu', 'oil-braised-shrimp', 'kou-shui-chicken'];
    document.querySelector('#spotlight').className = 'shelf';
    document.querySelector('#spotlight').innerHTML = featured.flatMap((id) => {
      const recipe = recipes.find((item) => item.id === id);
      return recipe ? [tile(recipe, recipe.servings, true)] : [];
    }).join('');
  }).catch((error) => {
    if (revision === routeRevision) document.querySelector('#spotlight').innerHTML = status(error.message, true);
  });
}

async function showRecipes(params, revision) {
  const isFestival = params.get('view') === 'festivals';
  main.innerHTML = `<header class="page-heading"><h1 class="page-title">查菜谱</h1><p>用菜名、别名或一种主料找做法。</p></header>
    <nav class="recipe-views" aria-label="菜谱分类">
      <a href="#recipes"${isFestival ? '' : ' aria-current="true"'}>全部菜谱</a>
      <a href="${festivalURL()}"${isFestival ? ' aria-current="true"' : ''}><span class="nav-icon icon-calendar" aria-hidden="true"></span>节日菜单</a>
    </nav>
    <section id="recipe-view"></section>`;
  const view = document.querySelector('#recipe-view');
  if (isFestival) return showFestivals(view, params, revision);

  const query = (params.get('q') || '').trim().slice(0, 120);
  const selected = params.get('group') || '';
  const requestedDifficulty = params.get('difficulty') || '';
  const difficulty = Object.hasOwn(difficultyLabels, requestedDifficulty) ? requestedDifficulty : '';
  const groups = ['', '快手炒菜', '焖炖', '煲汤', '蒸菜', '白灼', '凉菜', '主食', '甜品'];
  function searchURL(value, group, level) {
    const next = new URLSearchParams();
    if (value) next.set('q', value);
    if (group) next.set('group', group);
    if (level) next.set('difficulty', level);
    return `#recipes${next.size ? `?${next}` : ''}`;
  }
  view.innerHTML = `<div class="recipe-tools">
      <form class="search" id="search"><label class="sr-only" for="q">菜名或主料</label><input id="q" type="search" name="q" maxlength="120" placeholder="例如：西红柿炒鸡蛋" value="${escape(query)}" enterkeyhint="search"><button class="btn">搜索菜谱</button></form>
      <div class="refine-recipes">
        <div class="filters" role="group" aria-label="按菜谱类型筛选">${groups.map((group) => `<button class="filter" data-group="${group}" aria-pressed="${selected === group}">${group || '全部'}</button>`).join('')}</div>
        <div class="difficulty-filter">
          <label for="difficulty">难度指数</label>
          <select id="difficulty">
            <option value="">不限难度</option>
            ${Object.keys(difficultyLabels).map((level) => `<option value="${level}"${level === difficulty ? ' selected' : ''}>${difficultyText(level)}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>
    <div id="recipe-results">${skeleton()}</div>`;
  const input = document.querySelector('#q');
  const difficultyInput = view.querySelector('#difficulty');
  document.querySelector('#search').addEventListener('submit', (event) => {
    event.preventDefault();
    location.hash = searchURL(input.value.trim(), selected, difficulty);
  });
  view.querySelectorAll('[data-group]').forEach((button) => button.addEventListener('click', () => {
    location.hash = searchURL(input.value.trim(), button.dataset.group, difficulty);
  }));
  difficultyInput.addEventListener('change', () => {
    location.hash = searchURL(input.value.trim(), selected, difficultyInput.value);
  });
  try {
    const result = await api(`/api/recipes?q=${encodeURIComponent(query)}`);
    if (revision !== routeRevision) return;
    const visible = result.recipes.filter((recipe) =>
      (!selected || selected === recipe.group) && (!difficulty || Number(difficulty) === recipe.difficulty));
    const container = document.querySelector('#recipe-results');
    const shelf = visible.length ? `<div class="shelf" id="recipe-shelf"></div><div class="load-more-wrap"><button type="button" class="btn secondary" id="load-more">加载更多</button></div>`
      : `<div class="panel"><h2>没有找到匹配的菜</h2><p>${difficulty ? `<a class="text-link" href="${searchURL(query, selected, '')}">不限难度再找找</a>，或者` : '换成菜名简称或主料，也可以'}<a class="text-link" href="#recipes">查看全部菜谱</a>。</p></div>`;
    const external = query ? `<section class="recipe-platform-search"><h2>去平台找「${escape(query)}」的做法</h2>${platformLinks(query)}</section>` : '';
    container.innerHTML = (visible.length ? `<p class="recipe-count label-dim">${visible.length === result.total ? `共 ${result.total} 道菜谱` : `找到 ${visible.length} 道菜谱`}</p>` : '') + shelf + external;
    if (visible.length) {
      let shown = 0;
      const button = container.querySelector('#load-more');
      const grid = container.querySelector('#recipe-shelf');
      function loadMore() {
        grid.insertAdjacentHTML('beforeend', visible.slice(shown, shown + 12).map((recipe) => tile(recipe)).join(''));
        shown = Math.min(shown + 12, visible.length);
        button.hidden = shown >= visible.length;
        if (!button.hidden) button.textContent = `加载更多（还剩 ${visible.length - shown} 道）`;
      }
      button.addEventListener('click', loadMore);
      loadMore();
    }
  } catch (error) {
    if (revision === routeRevision) document.querySelector('#recipe-results').innerHTML = status(error.message, true);
  }
}

function favoriteEmpty() {
  return '<div class="panel empty-panel"><h2>还没有收藏的菜谱</h2><p>在菜谱卡片或做法页点一下爱心，就能在这里找到。</p><a class="btn" href="#recipes">去看菜谱</a></div>';
}

async function showFavorites(revision) {
  main.innerHTML = `<header class="page-heading"><h1 class="page-title">我的收藏</h1><p>保存喜欢的菜，下次做饭时再翻出来。</p></header>
    <section id="favorite-results" aria-label="已收藏的菜谱">${Object.keys(favorites).length ? status('正在载入收藏…') : favoriteEmpty()}</section>`;
  if (!Object.keys(favorites).length) return;
  const { recipes } = await api('/api/recipes');
  if (revision !== routeRevision) return;
  const available = recipes.filter(({ id }) => Object.hasOwn(favorites, id)).sort((a, b) => favorites[b.id] - favorites[a.id]);
  document.querySelector('#favorite-results').innerHTML = available.length
    ? `<div class="shelf">${available.map((recipe) => tile(recipe)).join('')}</div>`
    : favoriteEmpty();
}

function fridgeDayOffset(date) {
  if (!date) return null;
  const target = new Date(`${date}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / 86_400_000);
}

function stagedStockRow(name, index) {
  return `<div class="fridge-staged-row">
    <label>食材<input required name="name-${index}" value="${escape(name)}" maxlength="40"></label>
    <label>数量<input required name="qty-${index}" type="number" min="0.01" step="any" inputmode="decimal" placeholder="填数量"></label>
    <label>单位<select name="unit-${index}"><option>克</option><option>千克</option><option>斤</option><option>个</option><option>根</option><option>把</option><option>袋</option><option>盒</option><option>毫升</option><option>升</option></select></label>
    <label>保质期至<input name="expiry-${index}" type="date"></label>
    <button class="photo-close" type="button" data-remove-staged="${index}" aria-label="${escape(`移除${name}`)}">×</button>
  </div>`;
}

function fridgeStockCard(item, threshold) {
  const days = fridgeDayOffset(item.expiresAt);
  const expired = Number(item.qty) > 0 && days !== null && days < 0;
  const soon = Number(item.qty) > 0 && days !== null && days >= 0 && days <= threshold;
  const expiry = days === null ? '未设置保质期'
    : expired ? `已过期 ${Math.abs(days)} 天`
      : days === 0 ? '今天到期'
        : soon ? `${days} 天后到期`
          : `${item.expiresAt} 到期`;
  return `<article class="fridge-stock-card${expired ? ' is-expired' : soon ? ' is-soon' : ''}"
    data-expired="${expired}" data-soon="${soon}">
    <div class="fridge-stock-main">
      <div><h3>${escape(item.name)}</h3><p>${escape(item.location)} · ${escape(expiry)}</p></div>
      <strong class="fridge-quantity">${Number(item.qty)} <span>${escape(item.unit)}</span></strong>
    </div>
    <details class="fridge-edit"><summary>修改库存信息</summary>
      <form class="fridge-edit-form" data-stock-id="${escape(item.id)}">
        <label>数量<input name="qty" type="number" min="0" step="any" value="${Number(item.qty)}" required></label>
        <label>单位<input name="unit" maxlength="12" value="${escape(item.unit)}" required></label>
        <label>存放位置<select name="location"><option ${item.location === '冷藏' ? 'selected' : ''}>冷藏</option><option ${item.location === '冷冻' ? 'selected' : ''}>冷冻</option><option ${item.location === '常温' ? 'selected' : ''}>常温</option></select></label>
        <label>保质期至<input name="expiresAt" type="date" value="${escape(item.expiresAt || '')}"></label>
        <div class="fridge-edit-actions"><button class="btn secondary">保存</button><button class="text-button" type="button" data-delete-stock="${escape(item.id)}">移出冰箱</button></div>
      </form>
    </details>
  </article>`;
}

function showFridge() {
  const stock = readFridge();
  const threshold = Number(load('fridge-alert-days', 3)) || 3;
  const soonCount = stock.filter((item) => {
    const days = fridgeDayOffset(item.expiresAt);
    return days !== null && days >= 0 && days <= threshold && Number(item.qty) > 0;
  }).length;
  const expiredCount = stock.filter((item) => fridgeDayOffset(item.expiresAt) !== null
    && fridgeDayOffset(item.expiresAt) < 0 && Number(item.qty) > 0).length;
  const labels = ['胡萝卜', '丝瓜', '排骨', '鸡蛋', '番茄', '土豆', '黄瓜', '豆腐', '小白菜', '玉米', '西兰花', '莲藕', '毛豆', '包菜', '生菜', '鸡腿', '鸡翅', '青椒', '香菇', '茄子', '虾仁', '牛肉', '猪五花肉', '冬瓜', '米饭', '菠菜', '芹菜', '洋葱', '大蒜', '白萝卜', '西葫芦', '鲈鱼', '四季豆'];
  main.innerHTML = `<header class="page-heading"><h1 class="page-title">我的冰箱</h1><p>记下食材和保质期，做菜时自动扣减库存。</p></header>
    <div class="fridge-overview">
      <div class="fridge-count"><strong>${stock.filter((item) => Number(item.qty) > 0).length}</strong><span>份食材</span></div>
      <p>${expiredCount ? `<span class="expiry-warning">${expiredCount} 项已过期</span>` : '食材状态一目了然'}${soonCount ? `<span class="expiry-soon">${soonCount} 项即将到期</span>` : ''}</p>
    </div>
    <section class="panel fridge-intake">
      <div class="panel-header"><h2>添加食材</h2><button id="photo-toggle" class="photo-toggle" type="button" aria-controls="pantry-photo" aria-expanded="false"><span aria-hidden="true" class="photo-camera-icon"></span>拍照识别入库</button></div>
      <p class="label-dim">拍照识别后，核对名称并补充数量和保质期。</p>
      <section id="pantry-photo" class="pantry-photo" aria-label="拍照识别食材" hidden>
          <div class="photo-controls"><div class="photo-actions"><button type="button" class="example" id="take-photo">拍一张</button><button type="button" class="example" id="choose-photo">选照片</button></div><button id="photo-close" class="photo-close" type="button" aria-label="关闭拍照识别">×</button></div>
          <input type="file" id="photo-camera" accept="image/*" capture="environment" hidden><input type="file" id="photo-gallery" accept="image/*" hidden>
          <img id="photo-preview" alt="待识别的食材照片" hidden><p class="photo-status" id="photo-status" role="status"></p>
          <div id="photo-candidates" class="photo-candidates"></div><button id="photo-use" type="button" class="btn secondary" hidden>核对并填写入库信息</button>
      </section>
      <div id="fridge-staged" class="fridge-staged" hidden><div class="fridge-staged-head"><h3>核对识别结果</h3><p>数量和保质期以包装标注为准</p></div>
        <form id="fridge-staged-form"><div id="fridge-staged-list"></div><div class="fridge-form-actions"><label>存放位置<select name="location"><option>冷藏</option><option>冷冻</option><option>常温</option></select></label><button class="btn">加入冰箱</button></div></form>
      </div>
      <form id="fridge-manual-form" class="fridge-manual-form">
        <label>食材名称<input name="name" required maxlength="40" list="fridge-food-list" placeholder="例如：番茄"></label>
        <datalist id="fridge-food-list">${labels.map((name) => `<option value="${name}">`).join('')}</datalist>
        <label>数量<input name="qty" type="number" min="0.01" step="any" inputmode="decimal" required placeholder="例如：500"></label>
        <label>单位<select name="unit"><option>克</option><option>千克</option><option>斤</option><option>个</option><option>根</option><option>把</option><option>袋</option><option>盒</option><option>毫升</option><option>升</option></select></label>
        <label>存放位置<select name="location"><option>冷藏</option><option>冷冻</option><option>常温</option></select></label>
        <label>保质期至<input name="expiresAt" type="date"></label>
        <button class="btn">加入冰箱</button>
      </form>
      <p id="fridge-feedback" class="photo-status" role="status"></p>
      <p class="fridge-storage-note">库存保存在当前设备的浏览器中。到期提醒会显示在这里和底部冰箱角标。</p>
    </section>
    <section class="section fridge-list" aria-labelledby="fridge-list-title">
      <div class="section-head"><h2 id="fridge-list-title">冰箱库存</h2><label class="fridge-alert-setting">提前提醒<select id="fridge-alert-days">${[1, 3, 5, 7].map((days) => `<option value="${days}" ${days === threshold ? 'selected' : ''}>${days} 天</option>`).join('')}</select></label></div>
      <nav class="filters fridge-filters" aria-label="筛选冰箱食材"><button class="filter" type="button" data-fridge-filter="all" aria-pressed="true">全部</button><button class="filter" type="button" data-fridge-filter="soon" aria-pressed="false">即将到期</button><button class="filter" type="button" data-fridge-filter="expired" aria-pressed="false">已过期</button></nav>
      <div id="fridge-stock-list" class="fridge-stock-list">${stock.length ? stock.map((item) => fridgeStockCard(item, threshold)).join('') : '<div class="panel fridge-empty"><h3>冰箱还是空的</h3><p>手动添加食材，或拍张照片识别后入库。</p></div>'}</div>
      <p id="fridge-filter-empty" class="fridge-empty label-dim" hidden>当前分类没有食材，可以切回“全部”查看库存。</p>
    </section>`;

  setupPhotoInput(document.querySelector('#pantry-photo'), null, {
    onUse(names) {
      document.querySelector('#fridge-staged-list').innerHTML = names.map(stagedStockRow).join('');
      document.querySelector('#fridge-staged').hidden = false;
      document.querySelector('#fridge-staged').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    },
  });

  async function addStock(entries) {
    if (entries.some((entry) => !entry.name.trim() || !entry.unit.trim()
      || !Number.isFinite(Number(entry.qty)) || Number(entry.qty) <= 0)) {
      kitchenFeedback('请填写食材名称、有效数量和单位。');
      return false;
    }
    const additions = entries.map((entry) => ({
      id: crypto.randomUUID(),
      name: entry.name.trim(),
      qty: Number(entry.qty),
      unit: entry.unit.trim(),
      location: entry.location,
      expiresAt: entry.expiresAt || '',
      addedAt: new Date().toISOString(),
    }));
    if (!await changeKitchen((current) => ({ ...current, fridge: [...current.fridge, ...additions] }))) return false;
    if (route() === 'fridge') showFridge();
    return true;
  }

  document.querySelector('#fridge-manual-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = event.currentTarget.querySelector('button');
    if (submit.disabled) return;
    submit.disabled = true;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (await addStock([values]) && route() === 'fridge') kitchenFeedback('食材已加入冰箱。');
    submit.disabled = false;
  });
  document.querySelector('#fridge-staged-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const rows = [...form.querySelectorAll('.fridge-staged-row')];
    if (!rows.length) return;
    const entries = rows.map((row) => ({
      name: row.querySelector('[name^="name-"]')?.value || '',
      qty: row.querySelector('[name^="qty-"]')?.value || '',
      unit: row.querySelector('[name^="unit-"]')?.value || '',
      expiresAt: row.querySelector('[name^="expiry-"]')?.value || '',
      location: new FormData(form).get('location'),
    }));
    if (entries.some((item) => !item.name?.trim() || !(Number(item.qty) > 0))) {
      document.querySelector('#fridge-feedback').textContent = '请为每种识别到的食材填写数量。';
      return;
    }
    const submit = form.querySelector('.btn');
    if (submit.disabled) return;
    submit.disabled = true;
    if (await addStock(entries) && route() === 'fridge') kitchenFeedback('识别到的食材已加入冰箱。');
    submit.disabled = false;
  });
  document.querySelector('#fridge-staged-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove-staged]');
    if (!button) return;
    button.closest('.fridge-staged-row').remove();
    if (!document.querySelector('.fridge-staged-row')) document.querySelector('#fridge-staged').hidden = true;
  });
  document.querySelector('#fridge-alert-days').addEventListener('change', (event) => {
    if (!save('fridge-alert-days', Number(event.target.value))) {
      kitchenFeedback('提醒天数保存失败，请检查浏览器存储空间后重试。');
      return;
    }
    showFridge();
  });
  document.querySelector('#fridge-stock-list').addEventListener('submit', async (event) => {
    const form = event.target.closest('.fridge-edit-form');
    if (!form) return;
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.unit.trim() || !Number.isFinite(Number(data.qty)) || Number(data.qty) < 0) {
      kitchenFeedback('请填写有效数量和单位。');
      return;
    }
    const success = await changeKitchen((current) => ({
      ...current,
      fridge: current.fridge.map((item) => item.id === form.dataset.stockId ? {
        ...item, qty: Number(data.qty), unit: data.unit.trim(), location: data.location, expiresAt: data.expiresAt,
      } : item),
    }));
    if (success && route() === 'fridge') showFridge();
  });
  document.querySelector('#fridge-stock-list').addEventListener('click', async (event) => {
    const button = event.target.closest('[data-delete-stock]');
    if (!button) return;
    if (await changeKitchen((current) => ({
      ...current, fridge: current.fridge.filter((item) => item.id !== button.dataset.deleteStock),
    })) && route() === 'fridge') showFridge();
  });
  document.querySelector('.fridge-filters').addEventListener('click', (event) => {
    const button = event.target.closest('[data-fridge-filter]');
    if (!button) return;
    document.querySelectorAll('[data-fridge-filter]').forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
    const activeFilter = button.dataset.fridgeFilter;
    document.querySelectorAll('.fridge-stock-card').forEach((card) => {
      card.hidden = activeFilter === 'soon' ? card.dataset.soon !== 'true'
        : activeFilter === 'expired' ? card.dataset.expired !== 'true' : false;
    });
    document.querySelector('#fridge-filter-empty').hidden = !stock.length
      || Boolean(document.querySelector('.fridge-stock-card:not([hidden])'));
  });
}

const ingredientKey = (name) => String(name).replace(/[\s·、，,]/g, '');

const unitScale = new Map([['克', ['mass', 1]], ['g', ['mass', 1]], ['千克', ['mass', 1000]], ['公斤', ['mass', 1000]], ['kg', ['mass', 1000]], ['斤', ['mass', 500]], ['毫升', ['volume', 1]], ['ml', ['volume', 1]], ['升', ['volume', 1000]], ['l', ['volume', 1000]]]);

function compatibleUnitRatio(from, to) {
  if (from === to) return 1;
  const source = unitScale.get(from);
  const target = unitScale.get(to);
  return source && target && source[0] === target[0] ? source[1] / target[1] : null;
}

function deductFridge(stock, items, foods) {
  stock = stock.map((item) => ({ ...item }));
  const changes = [];
  const notes = [];
  for (const item of items.filter((entry) => !entry.utility && entry.qty !== null && Number(entry.qty) > 0)) {
    let remaining = Number(item.qty);
    const names = new Set([item.name, ...(foods[item.id] ?? [])].map(ingredientKey));
    const eligible = stock.filter((entry) => Number(entry.qty) > 0
      && (fridgeDayOffset(entry.expiresAt) === null || fridgeDayOffset(entry.expiresAt) >= 0)
      && names.has(ingredientKey(entry.name)))
      .map((entry) => ({ entry, ratio: compatibleUnitRatio(item.unit, entry.unit) }))
      .filter(({ ratio }) => ratio !== null)
      .sort((a, b) => (a.entry.expiresAt || '9999-12-31').localeCompare(b.entry.expiresAt || '9999-12-31'));
    for (const { entry, ratio } of eligible) {
      if (remaining <= 0) break;
      const before = { ...entry };
      const used = Math.min(Number(entry.qty), remaining * ratio);
      entry.qty = Math.max(0, Number((Number(entry.qty) - used).toFixed(6)));
      remaining -= used / ratio;
      changes.push({ id: entry.id, used, item: before });
    }
    const usedTotal = Number(item.qty) - remaining;
    if (usedTotal) notes.push(`${item.name} ${Math.round(usedTotal * 100) / 100}${item.unit}`);
    if (remaining > .001) notes.push(`${item.name}还缺${Math.round(remaining * 100) / 100}${item.unit}`);
  }
  return {
    stock,
    deduction: {
      changes,
      message: changes.length ? `已更新冰箱库存：${notes.join('、')}`
        : '冰箱里没有匹配到可扣减的食材，可核对名称、单位和保质期。',
    },
  };
}

function restoreFridgeDeduction(stock, changes) {
  stock = stock.map((item) => ({ ...item }));
  for (const change of changes) {
    const current = stock.find((item) => item.id === change.id);
    if (current) {
      const ratio = compatibleUnitRatio(change.item.unit, current.unit);
      if (ratio === null) throw new Error('库存单位已修改，请先恢复原单位再撤销。');
      current.qty = Number((Number(current.qty) + change.used * ratio).toFixed(6));
    } else stock.push({ ...change.item, qty: change.used });
  }
  return stock;
}

async function showFestivals(view, params, revision) {
  view.innerHTML = status('正在载入节日菜单…');
  try {
    const { festivals } = await api('/api/festivals');
    if (revision !== routeRevision) return;
    const current = festivals.find(({ id }) => id === params.get('menu')) ?? festivals[0];
    if (!current) {
      view.innerHTML = status('暂时没有可查看的节日菜单。');
      return;
    }
    view.innerHTML = `<nav class="filters holiday-filters" aria-label="按节日筛选">
      ${festivals.map((festival) => `<a class="filter" href="${festivalURL(festival.id)}"${festival.id === current.id ? ' aria-current="true"' : ''}>${escape(festival.name)}</a>`).join('')}
      </nav>
      <div class="holiday-heading">
        <div><h2>${escape(current.name)}菜单</h2><p>${escape(current.description)}</p></div>
        ${current.date ? `<time datetime="${escape(current.date)}">${escape(menuDate(current.date))}</time>` : ''}
      </div>
      <div class="shelf">${current.recipes.map((recipe) => tile(recipe)).join('')}</div>`;
  } catch (error) {
    if (revision !== routeRevision) return;
    view.innerHTML = `${status(error.message, true)}<button class="btn secondary retry-view">重新载入</button>`;
    view.querySelector('.retry-view').addEventListener('click', () => showFestivals(view, params, revision));
  }
}

function video(step) {
  if (!step.video) return '';
  if (step.video.href) return `<p class="video"><a class="text-link" href="${escape(step.video.href)}" target="_blank" rel="noopener noreferrer">${escape(step.video.title)}（${escape(step.video.source)}） ↗</a></p>`;
  return `<details class="video">
    <summary>${escape(step.video.title)}${step.video.kind ? `（${escape(step.video.kind)}）` : ''}</summary>
    <video controls playsinline preload="none" src="${escape(mediaURL(step.video.src))}" aria-label="${escape(step.video.title)}" data-start="${Number(step.video.start) || 0}" data-end="${Number(step.video.end) || 0}"></video>
    <p class="label-dim video-error" hidden>视频暂时无法播放，可以继续看上面的文字步骤。</p>
  </details>`;
}

function bindVideo() {
  main.querySelectorAll('video').forEach((element) => {
    element.addEventListener('error', () => {
      element.hidden = true;
      element.nextElementSibling.hidden = false;
    });
    const start = Number(element.dataset.start);
    const end = Number(element.dataset.end);
    if (start > 0) element.addEventListener('loadedmetadata', () => { element.currentTime = start; });
    if (end > start) {
      element.addEventListener('timeupdate', () => { if (element.currentTime >= end) element.pause(); });
      element.addEventListener('play', () => { if (element.currentTime >= end || element.currentTime < start) element.currentTime = start; });
    }
  });
}

async function updateSession(patch) {
  const expected = session;
  return changeKitchen((current) => {
    if (current.session?.id !== expected?.id || current.session?.runId !== expected?.runId) {
      throw new Error('会话已更新，请重新打开当前菜谱。');
    }
    return { ...current, session: { ...current.session, ...patch } };
  });
}

function recipeReferences(recipe) {
  const items = recipe.references.map(({ platform, title, author, href }) => `<li>
    <a class="text-link" href="${escape(href)}" target="_blank" rel="noopener noreferrer">
      ${escape(title)} <span aria-hidden="true">↗</span>
    </a>
    <div class="reference-source">${platformBadge(platform)}<span class="label-dim">${escape(author)}</span></div>
  </li>`).join('');
  return `<section class="panel recipe-references" aria-labelledby="references-title">
    <h2 id="references-title" tabindex="-1">博主做法</h2>
    ${items ? `<ul class="source-list">${items}</ul>` : ''}
    ${platformLinks(recipe.title)}
    <p class="label-dim">平台可能要求登录。食材用量以你选的做法为准。</p>
  </section>`;
}

function imageCredit(recipe) {
  if (!recipe.photo) return '';
  const { author, href, license, licenseHref, note } = recipe.photo;
  const link = (label, url) => `<a class="text-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
  const licenseText = licenseHref ? link(license, licenseHref) : escape(license);
  const credit = [link(author, href), licenseText, '已调整尺寸或格式'].filter(Boolean).join(' · ');
  return `<p class="photo-credit label-dim">参考配图 ${credit}${note ? `。${escape(note)}` : ''}</p>`;
}

function nutritionPanel(recipe) {
  if (!recipe.nutrition) return '';
  const { perServing, total, assumptions, source } = recipe.nutrition;
  return `<section class="panel nutrition-panel" aria-labelledby="nutrition-title">
    <h2 id="nutrition-title">营养估算</h2>
    <table class="nutrients">
      <thead><tr><th scope="col"><span class="sr-only">项目</span></th><th scope="col">每份</th><th scope="col">整道菜</th></tr></thead>
      <tbody>
        <tr><th scope="row">热量</th><td>${perServing.kcal} 千卡</td><td>${total.kcal} 千卡</td></tr>
        <tr><th scope="row">蛋白质</th><td>${perServing.protein} 克</td><td>${total.protein} 克</td></tr>
        <tr><th scope="row">碳水</th><td>${perServing.carbs} 克</td><td>${total.carbs} 克</td></tr>
        <tr><th scope="row">脂肪</th><td>${perServing.fat} 克</td><td>${total.fat} 克</td></tr>
      </tbody>
    </table>
    <p class="label-dim">${escape(assumptions.join(' '))}</p>
    <a class="text-link" href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)} <span aria-hidden="true">↗</span></a>
  </section>`;
}

function stepInstructions(step) {
  const { heat, time, amounts = [] } = step;
  return `<div class="step-guidance${step.image ? ' has-image' : ''}">
    <div class="step-directions">
      ${heat ? `<dl class="step-settings">
        <div class="${/不开火|^关火/.test(heat) ? 'heat-off' : 'heat-on'}"><dt>火候</dt><dd>${escape(heat)}</dd></div>
        <div class="step-time"><dt>时间</dt><dd>${escape(time)}</dd></div>
      </dl>` : ''}
      ${amounts.length ? `<ul class="step-amounts" aria-label="本步用量">${amounts.map(({ name, amount }) =>
        `<li>${escape(name)} <strong>${escape(amount)}</strong></li>`
      ).join('')}</ul>` : ''}
      <p class="step-body">${escape(step.text)}</p>
      ${step.cue ? `<p class="cue"><strong>完成判断</strong> ${escape(step.cue)}</p>` : ''}
    </div>
    ${step.image ? `<figure class="step-figure"><img class="step-image" src="${mediaURL(step.image)}" alt="${escape(step.title)}示意" loading="lazy" decoding="async"><figcaption>步骤示意</figcaption></figure>` : ''}
  </div>`;
}

async function showRecipe(id, params, revision) {
  const recipe = await api(`/api/recipes/${encodeURIComponent(id)}?servings=${encodeURIComponent(params.get('servings') || 2)}`);
  if (revision !== routeRevision) return;
  document.title = `${recipe.title}｜灶边搭子`;
  main.innerHTML = `<a class="crumb" href="#recipes">← 查菜谱</a>
    <header class="page-heading recipe-heading${recipe.photo ? ' has-photo' : ''}">
      <div class="recipe-intro"><h1 class="page-title">${escape(recipe.title)}</h1>
        <p class="recipe-summary">${escape(recipe.summary)}</p>
        <dl class="recipe-facts">
          <div><dt>时间</dt><dd>${duration(recipe)}</dd></div>
          <div><dt>难度</dt><dd>${difficultyText(recipe.difficulty)}</dd></div>
          ${recipe.nutrition ? `<div class="fact-energy"><dt>每份热量</dt><dd>约 ${recipe.nutrition.perServing.kcal} 千卡</dd></div>` : ''}
        </dl>
        <p class="recipe-hint">${escape(recipe.gear)} <span aria-hidden="true">·</span> ${escape(recipe.difficultyNote)}</p>
        <div class="recipe-save">${favoriteButton(recipe)}<a class="text-link" href="#references-title" data-reference-jump>看博主做法 <span aria-hidden="true">↓</span></a></div>
      </div>
      ${recipe.photo ? `<figure class="recipe-figure">${photoFrame(recipe, 'detail-photo', true)}${recipe.photo.note ? `<figcaption class="dish-photo-note label-dim">${escape(recipe.photo.note)}</figcaption>` : ''}</figure>` : ''}
    </header>
    <div class="detail-grid">
      <section class="panel ingredient-panel">
        <div class="panel-header"><h2>准备食材</h2>
          <label><span class="sr-only">份数</span><select id="servings">${Array.from({ length: 6 }, (_, index) => `<option value="${index + 1}" ${recipe.servings === index + 1 ? 'selected' : ''}>${index + 1} 人份</option>`).join('')}</select></label>
        </div>
        <p class="ingredient-count label-dim" role="status">已准备 0 / ${recipe.items.length} 项</p>
        ${recipe.items.map((item) => `<label class="ingredient"><span><input type="checkbox">${escape(item.name)}</span><span class="qty">${item.qty === null ? escape(item.note) : `${item.qty} ${item.unit}`}</span></label>`).join('')}
      </section>
      <section class="panel method-panel"><div class="panel-header"><div><h2>做法</h2><p class="label-dim">${recipe.steps.length} 个步骤</p></div><button id="start" class="btn">${session?.id === id && session.servings === recipe.servings && !session.done ? '继续跟做' : '开始跟做'}</button></div>
        <p class="label-dim">开始跟做时，按人数扣减冰箱中名称和单位匹配的食材。优先使用临期批次，并支持撤销。</p><p id="cooking-feedback" role="status"></p>
        <ol class="steps" role="list">${recipe.steps.map((step, index) => `<li><h3><span class="step-index" aria-label="第 ${index + 1} 步">${index + 1}</span>${escape(step.title)}</h3>${stepInstructions(step)}${video(step)}</li>`).join('')}</ol>
        <a class="text-link" href="#circle?recipe=${encodeURIComponent(recipe.id)}">看这道菜的试做笔记</a>
      </section>
      ${nutritionPanel(recipe)}
    </div>
    ${recipeReferences(recipe)}${imageCredit(recipe)}`;
  function showReferences() {
    const heading = document.querySelector('#references-title');
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start' });
  }
  document.querySelector('[data-reference-jump]').addEventListener('click', (event) => {
    event.preventDefault();
    showReferences();
  });
  if (params.get('section') === 'references') showReferences();
  document.querySelector('#servings').addEventListener('change', (event) => {
    location.hash = recipeURL(id, Number(event.target.value));
  });
  const ingredients = main.querySelector('.ingredient-panel');
  ingredients.addEventListener('change', (event) => {
    if (event.target.type !== 'checkbox') return;
    const checked = ingredients.querySelectorAll('input:checked').length;
    ingredients.querySelector('.ingredient-count').textContent = `已准备 ${checked} / ${recipe.items.length} 项`;
  });
  document.querySelector('#start').addEventListener('click', async (event) => {
    const button = event.currentTarget;
    if (button.disabled) return;
    button.disabled = true;
    try {
      const { foods } = await api('/api/ingredients');
      if (!button.isConnected) return;
      const success = await changeKitchen((current) => {
        if (current.session?.id === id && current.session.servings === recipe.servings && !current.session.done) return current;
        const { stock, deduction } = deductFridge(current.fridge, recipe.items, foods);
        return {
          fridge: stock,
          session: {
            id, servings: recipe.servings, runId: crypto.randomUUID(), step: 0, timer: null, done: false,
            pantryDeduction: deduction,
          },
        };
      });
      if (success && button.isConnected) location.hash = `#cook/${id}`;
    } catch {
      kitchenFeedback('食材信息暂时没能加载，请稍后重试。');
    } finally {
      button.disabled = false;
    }
  });
  bindVideo();
}

function clockText(seconds) {
  const min = Math.floor(seconds / 60);
  return `${String(min).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

async function showCook(id, revision) {
  if (session?.id !== id) { location.replace(recipeURL(id)); return; }
  const recipe = await api(`/api/recipes/${encodeURIComponent(id)}?servings=${session.servings}`);
  if (revision !== routeRevision) return;
  document.title = `跟做${recipe.title}｜灶边搭子`;
  function draw() {
    clearInterval(timerInterval);
    const step = recipe.steps[session.step];
    main.innerHTML = `<div class="cook"><a class="crumb" href="${recipeURL(id, recipe.servings)}">← 查看整道菜</a>
    <header class="page-heading"><h1 class="page-title">${escape(recipe.title)}</h1><p>${recipe.servings} 人份</p></header>
    <section class="panel">
      ${session.pantryDeduction ? `<div class="pantry-deduction" role="status"><p>${escape(session.pantryDeduction.message)}</p>${session.pantryDeduction.changes.length ? '<button type="button" class="text-button" id="undo-pantry-deduction">撤销扣减</button>' : ''}</div>` : ''}
      <p id="pantry-feedback" role="status"></p>
      ${session.done ? `<h2>这道菜做好了</h2><p class="step-body">记下实际用量和你改过的步骤，下次做时可以翻回来看看。</p>
        <div class="cook-actions"><a class="btn secondary" href="#home">回到首页</a><button class="btn" id="share">写试做笔记</button></div>` :
      `<p class="step-count">第 ${session.step + 1} 步，共 ${recipe.steps.length} 步</p>
      <h2>${escape(step.title)}</h2><progress class="progress" value="${session.step + 1}" max="${recipe.steps.length}">步骤进度</progress>
      <details class="cook-ingredients"><summary>查看食材与用量 · ${recipe.servings} 人份</summary><p>${escape(listText(recipe.items))}</p></details>
      ${stepInstructions(step)}
      ${video(step)}
      <div class="timer" ${(step.seconds || session.timer) ? '' : 'hidden'}>
        <button class="btn secondary" id="timer">${session.timer ? '取消计时' : `计时 ${Math.ceil(step.seconds / 60)} 分钟`}</button>
        <span class="clock" id="clock"></span><span id="timer-note" role="status" class="label-dim"></span>
      </div>
      <div class="cook-actions"><button id="back" class="btn secondary" ${session.step === 0 ? 'disabled' : ''}>上一步</button>
      <button class="btn" id="next">${session.step === recipe.steps.length - 1 ? '完成这道菜' : '下一步'}</button></div>`}
    </section></div>`;
    document.querySelector('#undo-pantry-deduction')?.addEventListener('click', async (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      const expected = session;
      const success = await changeKitchen((current) => {
        if (current.session?.id !== expected.id || current.session?.runId !== expected.runId) {
          throw new Error('会话已更新，请重新打开当前菜谱。');
        }
        if (!current.session.pantryDeduction?.changes.length) return current;
        return {
          fridge: restoreFridgeDeduction(current.fridge, current.session.pantryDeduction.changes),
          session: { ...current.session, pantryDeduction: null },
        };
      });
      if (success) draw();
      else button.disabled = false;
    });
    if (session.done) {
      document.querySelector('#share').addEventListener('click', () => {
        shareDraft = { recipeId: id, title: `我做的${recipe.title}`, content: `实际用量：${listText(recipe.items.filter(({ utility }) => !utility))}\n\n我改动的步骤和效果：`, tag: '试做笔记' };
        location.hash = '#circle';
      });
      return;
    }
    const clock = document.querySelector('#clock');
    const note = document.querySelector('#timer-note');
    const timer = document.querySelector('#timer');
    function tick() {
      if (!session.timer) return;
      const remaining = Math.max(0, Math.ceil((session.timer.end - Date.now()) / 1000));
      clock.textContent = clockText(remaining);
      if (!remaining) {
        note.textContent = `「${session.timer.title}」计时结束，请检查火候。`;
        timer.textContent = '清除计时';
        clearInterval(timerInterval);
      }
    }
    if (session.timer) {
      timerInterval = setInterval(tick, 500);
      tick();
    }
    timer.addEventListener('click', async () => {
      if (!await updateSession({
        timer: session.timer ? null : { title: step.title, end: Date.now() + step.seconds * 1000 },
      })) return;
      draw();
      document.querySelector('#timer')?.focus();
    });
    async function move(delta) {
      const next = session.step + delta;
      const done = next >= recipe.steps.length;
      if (!await updateSession({ step: done ? session.step : next, done, timer: done ? null : session.timer })) return;
      draw();
      const heading = main.querySelector('h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    document.querySelector('#back').addEventListener('click', () => move(-1));
    document.querySelector('#next').addEventListener('click', () => move(1));
    bindVideo();
  }
  draw();
}

function postCard(post) {
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const exampleAnswer = post.example && comments.find((comment) => comment.id === `${post.id}-answer`);
  return `<article class="panel post" id="post-${escape(post.id)}">
    <div class="post-head"><span class="tag">${escape(post.tag)}</span><span class="label-dim">${escape(post.author)}${post.example ? ' · 示例帖' : ''}</span></div>
    <h3>${escape(post.title)}</h3><p>${escape(post.content)}</p>
    ${post.image ? `<figure class="post-figure"><img class="post-image" src="${escape(post.example && !post.image.startsWith('data:') ? mediaURL(post.image) : post.image)}" alt="${post.example ? '菜谱成品参考图' : '发帖者的成品照片'}" loading="lazy" decoding="async">${post.example ? '<figcaption>菜谱成品参考图</figcaption>' : ''}</figure>` : ''}
    ${exampleAnswer ? `<div class="post-answer"><span>做饭问答 · 示例</span><p>${escape(exampleAnswer.text)}</p></div>` : ''}
    ${post.recipeId ? `<div class="inline-actions"><a class="text-link" href="${recipeURL(post.recipeId)}">看原菜谱</a></div>` : ''}
    <details class="comments"><summary>评论（${comments.length}）</summary>
      <div class="thread">${comments.map((comment) => `<p class="comment"><strong>${escape(comment.author)}</strong> ${escape(comment.text)}</p>`).join('')}</div>
      <form class="fields reply" data-id="${escape(post.id)}">
        <label>昵称<input required name="author" maxlength="24" value="${escape(load('name', ''))}"></label>
        <label>评论<input required name="text" maxlength="600" placeholder="说说你会怎么做"></label>
        <div class="inline-actions"><button class="btn secondary">发表评论</button></div><div class="reply-status"></div>
      </form>
    </details>
  </article>`;
}

function readPhoto(file) {
  if (!file?.size) return Promise.resolve('');
  if (file.size > 1_500_000 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return Promise.reject(new Error('请选择小于 1.5 MB 的 JPG、PNG 或 WebP 图片。'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('照片读取失败，请重新选择。'));
    reader.readAsDataURL(file);
  });
}

async function showCreatorRecipes(revision) {
  const section = document.querySelector('#creator-recipes');
  try {
    const { recipes } = await api('/api/recipes');
    if (revision !== routeRevision) return;
    const featured = ['tomato-egg', 'scallion-noodles', 'steamed-fish', 'fried-luffa', 'lotus-ribs', 'corn-ribs'];
    const picks = featured.flatMap((id) => {
      const recipe = recipes.find((entry) => entry.id === id);
      const reference = recipe?.references?.[0];
      return reference ? [{ recipe, reference }] : [];
    });
    if (!picks.length) return;
    section.querySelector('.creator-list').innerHTML = picks.map(({ recipe, reference }) => `
      <li class="creator-card">
        ${photoFrame(recipe, 'creator-photo')}
        <div class="creator-copy">
        <div class="creator-byline">${platformBadge(reference.platform)}<span>${escape(reference.author)}</span></div>
        <h3>${escape(reference.title)}</h3>
        <div class="inline-actions">
          <a class="text-link" href="${escape(reference.href)}" target="_blank" rel="noopener noreferrer">看原帖 <span aria-hidden="true">↗</span><span class="sr-only">，${escape(reference.title)}（新窗口）</span></a>
          <a class="text-link" href="${recipeURL(recipe.id)}">看站内做法<span class="sr-only">，${escape(recipe.title)}</span></a>
        </div>
        </div>
      </li>`).join('');
    section.hidden = false;
  } catch {
    // Keep the main circle usable if the recipe catalog is temporarily unavailable.
  }
}

function showCircle(params, revision) {
  const related = params.get('recipe') || '';
  const draft = shareDraft || { recipeId: related };
  const kinds = ['试做笔记', '创新菜', '求建议'];
  main.innerHTML = `<div class="circle-grid">
    <header class="page-heading circle-heading"><div><h1 class="page-title">灶边小圈</h1><p>晒晒成品，记下下次还想用的做法。</p>${related ? '<a class="text-link" href="#circle">查看全部帖子</a>' : ''}</div><button class="btn" id="write-note" type="button">写笔记 <span aria-hidden="true">↓</span></button></header>
    ${related ? '' : `<details class="creator-section" id="creator-recipes">
      <summary class="creator-heading"><span id="creator-title">探索博主做法</span></summary><ul class="creator-list"></ul>
      <div class="creator-platforms"><p>去其他平台找灵感</p>${platformLinks('家常菜')}</div>
    </details>`}
    <section class="notes-section" aria-labelledby="notes-title"><h2 id="notes-title">小圈笔记</h2><div class="feed" id="feed">${status('正在载入帖子…')}</div></section>
    <details class="panel compose"${shareDraft ? ' open' : ''}><summary class="compose-summary">发布一篇笔记</summary>
      ${pagesMode ? '<p class="label-dim compose-note">笔记和评论保存在当前浏览器。</p>' : ''}
      <form class="fields" id="post-form">
        <label>昵称<input required name="author" maxlength="24" value="${escape(load('name', ''))}"></label>
        <label>类型<select name="tag">${kinds.map((kind) => `<option${draft.tag === kind ? ' selected' : ''}>${kind}</option>`).join('')}</select></label>
        <label>标题<input required name="title" maxlength="60" value="${escape(draft.title)}" placeholder="给你的菜起个标题"></label>
        <label>做法或想改进的地方<textarea required name="content" maxlength="1500" placeholder="写下用量、改过的步骤或成品口感">${escape(draft.content)}</textarea></label>
        <label>成品照片（可选）<input name="image" type="file" accept="image/jpeg,image/png,image/webp"></label>
        <div class="inline-actions"><button class="btn">发布到小圈</button><button class="btn secondary" type="button" id="advice">请搭子提建议</button></div>
        <div id="post-status" aria-live="polite"></div>
      </form>
    </details></div>`;
  const form = document.querySelector('#post-form');
  const feed = document.querySelector('#feed');
  const feedback = document.querySelector('#post-status');
  document.querySelector('#write-note').addEventListener('click', () => {
    form.closest('.compose').open = true;
    const field = form.elements.author.value ? form.elements.title : form.elements.author;
    field.focus({ preventScroll: true });
    form.closest('.compose').scrollIntoView({ block: 'start' });
  });
  if (!related) showCreatorRecipes(revision);
  async function refresh(openId = '') {
    try {
      const { posts } = await api('/api/posts');
      if (revision !== routeRevision) return;
      const visible = posts.filter((post) => !related || post.recipeId === related);
      feed.innerHTML = visible.length ? visible.map(postCard).join('') : status('这道菜还没有试做笔记。可以先分享你的做法。');
      feed.querySelectorAll('.reply').forEach((reply) => reply.addEventListener('submit', async (event) => {
        event.preventDefault();
        const fields = new FormData(reply);
        const submit = reply.querySelector('button');
        submit.disabled = true;
        try {
          await api(`/api/posts/${encodeURIComponent(reply.dataset.id)}/comments`, Object.fromEntries(fields));
          save('name', fields.get('author'));
          await refresh(reply.dataset.id);
        } catch (error) {
          reply.querySelector('.reply-status').innerHTML = status(error.message, true);
        } finally { submit.disabled = false; }
      }));
      if (openId) {
        const details = document.getElementById(`post-${openId}`)?.querySelector('details');
        if (details) details.open = true;
      }
    } catch (error) {
      if (revision === routeRevision) feed.innerHTML = `${status(error.message, true)}<button class="btn secondary" id="retry-feed">重新载入</button>`;
      feed.querySelector('#retry-feed')?.addEventListener('click', () => refresh());
    }
  }
  document.querySelector('#advice').addEventListener('click', async (event) => {
    const button = event.target;
    const text = `${form.elements.title.value} ${form.elements.content.value}`.trim();
    if (!text) { feedback.innerHTML = status('先写下你做的菜和遇到的问题。', true); return; }
    button.disabled = true;
    feedback.innerHTML = status('正在看你的做法…');
    try {
      const result = await api('/api/tip', { text });
      feedback.innerHTML = status(result.message);
    } catch (error) { feedback.innerHTML = status(error.message, true); }
    finally { button.disabled = false; }
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const fields = new FormData(form);
    const submit = form.querySelector('button');
    submit.disabled = true;
    feedback.innerHTML = status('正在发布…');
    try {
      const image = await readPhoto(fields.get('image'));
      await api('/api/posts', { ...Object.fromEntries(fields), image, recipeId: draft.recipeId });
      save('name', fields.get('author'));
      shareDraft = null;
      draft.recipeId = related;
      form.elements.title.value = '';
      form.elements.content.value = '';
      form.elements.image.value = '';
      feedback.innerHTML = status('已发布到小圈。');
      await refresh();
    } catch (error) { feedback.innerHTML = status(error.message, true); }
    finally { submit.disabled = false; }
  });
  refresh();
}

async function render() {
  let nextRoute = route();
  if (nextRoute === 'festivals' || nextRoute.startsWith('festivals?')) {
    const legacyParams = new URLSearchParams(nextRoute.split('?')[1]);
    const target = festivalURL(legacyParams.get('menu'));
    history.replaceState(null, '', target);
    nextRoute = target.slice(1);
  }
  const revision = ++routeRevision;
  const [path, query = ''] = nextRoute.split('?');
  const [page, id] = path.split('/');
  const params = new URLSearchParams(query);
  const titles = { home: '今天做什么', recipes: '查菜谱', fridge: '我的冰箱', favorites: '我的收藏', circle: '灶边小圈', recipe: '菜谱详情', cook: '跟着做菜' };
  document.title = `${titles[page] || titles.home}｜灶边搭子`;
  clearInterval(timerInterval);
  document.querySelector('#sprite').open = false;
  if (currentRoute.split('?')[0] !== path) window.scrollTo(0, 0);
  currentRoute = nextRoute;
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const section = ['recipe', 'cook'].includes(page) ? 'recipes' : page;
    if (link.dataset.nav === section) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  updateFridgeBadge();
  updateResume();
  try {
    if (page === 'recipes') return await showRecipes(params, revision);
    if (page === 'fridge') return showFridge();
    if (page === 'favorites') return await showFavorites(revision);
    if (page === 'circle') return showCircle(params, revision);
    if (page === 'recipe' || page === 'cook') {
      main.innerHTML = status('正在载入菜谱…');
      if (page === 'cook') return await showCook(id, revision);
      return await showRecipe(id, params, revision);
    }
    showHome(revision);
  } catch (error) {
    if (revision === routeRevision) {
      main.innerHTML = `${status(error.message, true)}<button class="btn secondary retry-view">重新载入</button>`;
      main.querySelector('.retry-view').addEventListener('click', render);
    }
  }
}

window.addEventListener('hashchange', render);
setupSprite();
try {
  applyKitchenState(await readKitchenState());
} catch {
  // Keep recipe browsing available when the browser restricts IndexedDB.
}
render();
