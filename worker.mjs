import openNextWorker from './.open-next/worker.js';
import { serveVideo } from './lib/serve-video.mjs';
import { isHomepageDocumentRequest } from './lib/homepage-asset.mjs';
import { html as homepage, etag as homepageETag } from './.open-next/homepage-document.mjs';
export * from './.open-next/worker.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (isHomepageDocumentRequest(request, url)) {
      const headers = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', etag: homepageETag,
        vary: 'Accept, RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch, Next-Url' };
      const validators = request.headers.get('if-none-match')?.split(',').map(value => value.trim().replace(/^W\//, ''));
      if (validators?.some(value => value === '*' || value === homepageETag.slice(2))) {
        return new Response(null, { status: 304, headers });
      }
      return new Response(request.method === 'HEAD' ? null : homepage, { headers });
    }
    if (url.pathname !== '/media/building-maintenance.mp4' && url.pathname !== '/media/project-tour.mp4') {
      return openNextWorker.fetch(request, env, ctx);
    }
    if (url.protocol === 'http:' || url.hostname === 'www.promanagebuilders.com' ||
        url.hostname === 'promanage-builders.mail-82f.workers.dev') {
      url.protocol = 'https:';
      url.hostname = 'promanagebuilders.com';
      url.port = '';
      return Response.redirect(url.href, 308);
    }
    return serveVideo(request, env.ASSETS);
  },
};
