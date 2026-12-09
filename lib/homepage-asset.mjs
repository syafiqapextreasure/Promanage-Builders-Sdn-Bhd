export function isHomepageDocumentRequest(request, url) {
  if (url.protocol !== 'https:' || url.hostname !== 'promanagebuilders.com' || url.pathname !== '/' ||
      url.searchParams.has('_rsc') || !['GET', 'HEAD'].includes(request.method)) return false;

  // Keep Next.js navigation, prefetch and partial requests on the app worker.
  if (['rsc', 'next-router-state-tree', 'next-router-prefetch', 'next-router-segment-prefetch',
       'next-url', 'range', 'authorization'].some(name => request.headers.has(name))) return false;
  const accept = request.headers.get('accept');
  return !accept || accept.includes('text/html') || accept.includes('*/*');
}
