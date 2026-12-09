export const homepageAssetPath = '/__promanage_home.html';
export const mobileHomepageAssetPath = '/__promanage_home_mobile.html';

export function homepageAssetRequest(request, url) {
  if (url.protocol !== 'https:' || url.hostname !== 'promanagebuilders.com' || url.pathname !== '/' ||
      url.searchParams.has('_rsc') || !['GET', 'HEAD'].includes(request.method)) return null;

  // Keep Next.js navigation, prefetch and partial requests on the app worker.
  if (['rsc', 'next-router-state-tree', 'next-router-prefetch', 'next-router-segment-prefetch',
       'next-url', 'range', 'authorization'].some(name => request.headers.has(name))) return null;
  const accept = request.headers.get('accept');
  if (accept && !accept.includes('text/html') && !accept.includes('*/*')) return null;

  // On phones that advertise a mobile viewport, include the hero with the HTML.
  // Browsers without the hint still get the responsive picture and image preload.
  const assetPath = request.headers.get('sec-ch-ua-mobile') === '?1' ? mobileHomepageAssetPath : homepageAssetPath;
  return new Request(new URL(assetPath, url), {
    method: request.method,
    headers: request.headers,
  });
}
