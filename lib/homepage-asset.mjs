export const homepageAssetPath = '/__promanage_home.html';

export function homepageAssetRequest(request, url) {
  if (url.protocol !== 'https:' || url.hostname !== 'promanagebuilders.com' || url.pathname !== '/' ||
      url.searchParams.has('_rsc') || !['GET', 'HEAD'].includes(request.method)) return null;

  // Keep Next.js navigation, prefetch and partial requests on the app worker.
  if (['rsc', 'next-router-state-tree', 'next-router-prefetch', 'next-router-segment-prefetch',
       'next-url', 'range', 'authorization'].some(name => request.headers.has(name))) return null;
  const accept = request.headers.get('accept');
  if (accept && !accept.includes('text/html') && !accept.includes('*/*')) return null;

  return new Request(new URL(homepageAssetPath, url), {
    method: request.method,
    headers: request.headers,
  });
}
