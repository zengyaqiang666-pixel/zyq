const assets = new URL('./vision/', import.meta.url);
let modelPromise;

function loadModel() {
  modelPromise ??= (async () => {
    const [runtime, catalog] = await Promise.all([
      import(new URL('transformers.min.js', assets).href),
      fetch(new URL('food-labels.json', assets)).then((res) => {
        if (!res.ok) throw new Error('无法加载食材分类。');
        return res.json();
      }),
    ]);
    const { env, AutoProcessor, CLIPVisionModelWithProjection, RawImage, dot } = runtime;
    env.localModelPath = new URL('../', assets).pathname;
    env.allowLocalModels = true;
    env.allowRemoteModels = false;
    env.backends.onnx.wasm.wasmPaths = assets.href;
    env.backends.onnx.wasm.numThreads = 1;
    const options = { device: 'wasm', dtype: 'fp16', subfolder: '', local_files_only: true };
    const [processor, vision] = await Promise.all([
      AutoProcessor.from_pretrained('vision', options),
      CLIPVisionModelWithProjection.from_pretrained('vision', options),
    ]);
    return { processor, vision, RawImage, dot, names: catalog.labels, vectors: catalog.vectors };
  })().catch((error) => {
    modelPromise = undefined;
    throw error;
  });
  return modelPromise;
}

async function waitForModel(signal) {
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(90_000)]);
  deadline.throwIfAborted();
  let onAbort;
  try {
    return await Promise.race([
      loadModel(), new Promise((_, reject) => {
        onAbort = () => reject(deadline.reason);
        deadline.addEventListener('abort', onAbort, { once: true });
      }),
    ]);
  } finally {
    deadline.removeEventListener('abort', onAbort);
  }
}

async function recognize(image, update, signal) {
  const { processor, vision, RawImage, dot, names, vectors } = await waitForModel(signal);
  signal.throwIfAborted();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const matches = new Map();
  const areas = [[0, 0, 1], [0, 0, .58], [.42, 0, .58], [0, .42, .58], [.42, .42, .58]];
  for (const [index, [left, top, size]] of areas.entries()) {
    signal.throwIfAborted();
    update(`正在查看照片（${index + 1}/${areas.length}）…`);
    const width = image.naturalWidth * size;
    const height = image.naturalHeight * size;
    const scale = Math.min(1, 384 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    context.drawImage(image, image.naturalWidth * left, image.naturalHeight * top, width, height, 0, 0, canvas.width, canvas.height);
    const inputs = await processor(RawImage.fromCanvas(canvas));
    const { image_embeds } = await vision(inputs);
    const [vector] = image_embeds.normalize().tolist();
    const ranked = vectors.map((candidate, id) => ({ id, score: dot(vector, candidate) })).sort((a, b) => b.score - a.score);
    const winner = ranked[0];
    if (winner.id >= names.length || winner.score < .16 || winner.score - ranked[1].score < .012) continue;
    const name = names[winner.id];
    matches.set(name, Math.max(matches.get(name) ?? 0, winner.score));
  }
  return [...matches].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name]) => name);
}

export function setupPhotoInput(panel, question, { onUse } = {}) {
  const toggle = document.querySelector('#photo-toggle');
  const camera = panel.querySelector('#photo-camera');
  const gallery = panel.querySelector('#photo-gallery');
  const preview = panel.querySelector('#photo-preview');
  const status = panel.querySelector('#photo-status');
  const options = panel.querySelector('#photo-candidates');
  const use = panel.querySelector('#photo-use');
  let controller;
  let reader;

  function reset() {
    controller?.abort();
    if (reader?.readyState === FileReader.LOADING) reader.abort();
    reader = undefined;
    preview.removeAttribute('src');
    preview.hidden = true;
    options.replaceChildren();
    use.hidden = true;
    status.textContent = '';
  }

  function close() {
    reset();
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', () => {
    if (!panel.hidden) return close();
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    panel.querySelector('#take-photo').focus();
  });
  panel.querySelector('#photo-close').addEventListener('click', () => { close(); toggle.focus(); });
  panel.querySelector('#take-photo').addEventListener('click', () => camera.click());
  panel.querySelector('#choose-photo').addEventListener('click', () => gallery.click());
  question?.form?.addEventListener('submit', close);
  const observer = new MutationObserver(() => {
    if (panel.isConnected) return;
    reset();
    observer.disconnect();
  });
  observer.observe(document.querySelector('main'), { childList: true });

  async function handleFile(event) {
    const [file] = event.target.files;
    event.target.value = '';
    if (!file) return;
    reset();
    if (file.size > 20 * 1024 * 1024) {
      status.textContent = '请换一张小于 20 MB 的照片，或直接输入食材。';
      return;
    }
    controller = new AbortController();
    const { signal } = controller;
    try {
      reader = new FileReader();
      const imageData = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.onabort = () => reject(new DOMException('已取消', 'AbortError'));
        reader.readAsDataURL(file);
      });
      signal.throwIfAborted();
      preview.src = imageData;
      await preview.decode();
      signal.throwIfAborted();
    } catch {
      if (!signal.aborted) status.textContent = '这张照片打不开。试试 JPG、PNG 或 WebP，也可以直接输入食材。';
      return;
    }
    preview.hidden = false;
    status.textContent = '正在准备识别。首次使用要下载模型，可能需要一点时间…';
    try {
      const names = await recognize(preview, (text) => { status.textContent = text; }, signal);
      signal.throwIfAborted();
      status.textContent = names.length
        ? onUse ? '勾选识别正确的食材，下一步填写数量和保质期。' : '看看这些食材对不对，勾选后可在输入框补数量。'
        : '这张图里没有找到把握较大的食材。可以近一点再拍，或直接输入。';
      for (const name of names) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.value = name;
        input.checked = true;
        label.append(input, document.createTextNode(name));
        options.append(label);
      }
      use.hidden = names.length === 0;
      use.disabled = false;
    } catch {
      if (!signal.aborted) status.textContent = '识别模型暂时没能载入。可以稍后重试，也可以直接输入食材。';
    }
  }
  camera.addEventListener('change', handleFile);
  gallery.addEventListener('change', handleFile);
  options.addEventListener('change', () => { use.disabled = !options.querySelector(':checked'); });
  use.addEventListener('click', () => {
    const names = [...options.querySelectorAll(':checked')].map((input) => input.value);
    if (!names.length) return;
    if (onUse) {
      close();
      onUse(names);
      return;
    }
    const existing = question.value.trim();
    const extra = names.filter((name) => !existing.includes(name));
    question.value = [existing, extra.join('、')].filter(Boolean).join('、').slice(0, question.maxLength);
    question.dispatchEvent(new Event('input', { bubbles: true }));
    close();
    question.focus();
  });
}
