import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { homepageAssetPath } from '../lib/homepage-asset.mjs';

const assetRoot = resolve('.open-next/assets');
const manifest = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8'));
if (manifest.routes['/']?.initialRevalidateSeconds !== false) {
  throw new Error('The homepage must be fully prerendered to serve it as an asset.');
}

const html = await readFile('.next/server/app/index.html', 'utf8');
const stylesheets = [...html.matchAll(/<link rel="stylesheet" href="(\/_next\/static\/css\/[\w.-]+\.css)" data-precedence="next"\/>/g)];
if (!stylesheets.length) throw new Error('Could not locate the homepage stylesheets.');

let homepage = html;
for (const [tag, href] of stylesheets) {
  const css = await readFile(resolve(assetRoot, '.' + href), 'utf8');
  // React uses data-href to identify the stylesheet during hydration and navigation.
  const inlineStyle = '<style data-precedence="next" data-href="' + href + '">' +
    css.replace(/<\/style/gi, '<\\/style') + '</style>';
  homepage = homepage.replace(tag, () => inlineStyle);
}
await writeFile(resolve(assetRoot, '.' + homepageAssetPath), homepage);
