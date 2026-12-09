import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import postcss from 'postcss';
import { homepageAssetPath, mobileHomepageAssetPath } from '../lib/homepage-asset.mjs';

const assetRoot = resolve('.open-next/assets');
const manifest = JSON.parse(await readFile('.next/prerender-manifest.json', 'utf8'));
if (manifest.routes['/']?.initialRevalidateSeconds !== false) {
  throw new Error('The homepage must be fully prerendered to serve it as an asset.');
}

const html = await readFile('.next/server/app/index.html', 'utf8');
const [logo, portrait, controls] = await Promise.all([
  readFile(resolve(assetRoot, 'images/promanage-logo-emblem-small.webp')),
  readFile(resolve(assetRoot, 'images/hero/living-room-sharp-portrait.avif')),
  readFile(resolve(assetRoot, 'homepage-controls.js'), 'utf8'),
]);
const stylesheets = [...html.matchAll(/<link rel="stylesheet" href="(\/_next\/static\/css\/[\w.-]+\.css)" data-precedence="next"\/>/g)];
if (!stylesheets.length) throw new Error('Could not locate the homepage stylesheets.');

let homepage = html;
// Serve the same prerendered markup with native document navigation and small,
// homepage-specific controls. The Next.js worker still handles app navigation.
homepage = homepage
  .replace(/<link\b[^>]*as="script"[^>]*href="\/_next\/static\/chunks\/[^>]*>/g, '')
  .replace(/<script\b[^>]*src="\/_next\/static\/chunks\/[^>]*><\/script>/g, '')
  .replace(/<script>(?:\(self\.__next_f\s*=|self\.__next_f\.push)[\s\S]*?<\/script>/g, '')
  .replace(/(<video\b[^>]*\bloading="lazy"[^>]*?)\bposter="([^"]+)"/g, '$1data-poster="$2"')
  .replace(/<link rel="preload" href="\/images\/promanage-logo-emblem\.webp" as="image"\/>/, '')
  .replaceAll('src="/images/promanage-logo-emblem.webp"', `src="data:image/webp;base64,${logo.toString('base64')}"`)
  .replace('<div class="site-shell">', '<div class="site-shell homepage-document">')
  .replace('</body>', () => `<script type="module" data-homepage-controls>${controls.replace(/<\/script/gi, '<\\/script')}</script></body>`);

// The global Tailwind build also includes utilities used across the Next app.
// Keep only matching utilities in this inlined homepage stylesheet.
const homepageClasses = new Set([...homepage.matchAll(/\bclass="([^"]*)"/g)]
  .flatMap(([, classes]) => classes.split(/\s+/)));
for (const [tag, href] of stylesheets) {
  const css = postcss.parse(await readFile(resolve(assetRoot, '.' + href), 'utf8'));
  css.walkAtRules('layer', layer => {
    if (layer.params !== 'utilities') return;
    // Tailwind emits a utility's class first, escaping punctuation in variants.
    layer.walkRules(rule => {
      const classNames = rule.selectors.map(selector => /^\.((?:\\.|[\w-])+)/.exec(selector)?.[1]);
      if (classNames.every(name => name && !homepageClasses.has(name.replace(/\\(.)/g, '$1')))) rule.remove();
    });
  });
  const inlineStyle = '<style data-homepage-css>' + css.toString().replace(/<\/style/gi, '<\\/style') + '</style>';
  homepage = homepage.replace(tag, () => inlineStyle);
}

const portraitSource = /(<source media="\(max-width: 530px\)" type="image\/avif") [^>]*>/;
const mobileHomepage = homepage.replace(portraitSource, `$1 srcSet="data:image/avif;base64,${portrait.toString('base64')}"/>`);
const defaultHomepage = homepage
  .replace(/(<img class="hero-image")/, '$1 decoding="async"')
  .replace('<head>', `<head><link rel="preload" as="image" imagesrcset="/images/hero/living-room-sharp-portrait-425.avif 425w, /images/hero/living-room-sharp-portrait.avif 658w" imagesizes="100vw" type="image/avif" media="(max-width: 530px)" fetchpriority="high"/>`);
if (homepage.includes('self.__next_f') || !homepage.includes('id="featured-project-data"') || !homepage.includes('id="mobile-navigation"') || mobileHomepage === homepage) {
  throw new Error('Unexpected homepage markup. Check the progressive enhancement hooks.');
}
await Promise.all([
  writeFile(resolve(assetRoot, '.' + homepageAssetPath), defaultHomepage),
  writeFile(resolve(assetRoot, '.' + mobileHomepageAssetPath), mobileHomepage),
]);
