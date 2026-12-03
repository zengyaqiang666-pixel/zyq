import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.argv[2] || '_site');
const modules = [
  'agent', 'catalog', 'catalog-vegetables', 'catalog-meats', 'catalog-main', 'cooking-steps', 'family-recipes', 'festivals',
  'nutrition', 'pages-api', 'recipe-media', 'recipes',
];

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
