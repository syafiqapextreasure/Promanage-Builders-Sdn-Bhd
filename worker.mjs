import openNextWorker from './.open-next/worker.js';
import { serveVideo } from './lib/serve-video.mjs';
import { homepageAssetRequest, homepageAssetPath, mobileHomepageAssetPath } from './lib/homepage-asset.mjs';
export * from './.open-next/worker.js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === homepageAssetPath || url.pathname === mobileHomepageAssetPath) {
      return new Response('Not found', { status: 404 });
    }
    const homepage = homepageAssetRequest(request, url);
    if (homepage) {
      const asset = await env.ASSETS.fetch(homepage);
      if (asset.ok || asset.status === 304) {
        const response = new Response(asset.body, asset);
        response.headers.append('Vary', 'Sec-CH-UA-Mobile');
        return response;
      }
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
