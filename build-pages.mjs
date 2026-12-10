import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { recipes } from './recipes.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.argv[2] || '_site');
const modules = [
  'agent', 'catalog', 'catalog-vegetables', 'catalog-meats', 'catalog-main', 'circle-seed', 'cooking-steps', 'family-recipes', 'festivals',
  'nutrition', 'pages-api', 'recipe-media', 'recipes',
];

const photoOwners = new Map();
for (const recipe of recipes) {
  if (!recipe.photo?.src) throw new Error(`${recipe.title} 缺少成品图`);
  const photo = await readFile(join(root, 'public', recipe.photo.src));
  const fingerprint = createHash('sha256').update(photo).digest('hex');
  const owner = photoOwners.get(fingerprint);
  if (owner) throw new Error(`${owner} 和 ${recipe.title} 共用同一张成品图`);
  photoOwners.set(fingerprint, recipe.title);
}

await mkdir(join(output, 'pages'), { recursive: true });
await cp(join(root, 'public'), output, { recursive: true });
const index = await readFile(join(root, 'public', 'index.html'), 'utf8');
await writeFile(join(output, 'index.html'), index.replace('<html ', '<html data-runtime="pages" '));
await writeFile(join(output, '.nojekyll'), '');

for (const module of modules) {
  const source = await readFile(join(root, `${module}.mjs`), 'utf8');
  const browserSource = source.replace(/from '\.\/([\w-]+)\.mjs'/g, "from './$1.js'");
  await writeFile(join(output, 'pages', `${module}.js`), browserSource);
}
