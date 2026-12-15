import type { IncomingMessage, ServerResponse } from 'node:http';
import { fetchFacebookFeed } from '../server/facebookFeed';

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const parsedUrl = new URL(req.url || '/api/facebook-feed', 'http://localhost');
  const forceRefresh = parsedUrl.searchParams.get('refresh') === '1';

  const feed = await fetchFacebookFeed(process.env, { forceRefresh });

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    forceRefresh || feed.mode !== 'live'
      ? 'no-store'
      : `public, s-maxage=${feed.cacheTtlSeconds}, stale-while-revalidate=${feed.cacheTtlSeconds * 2}`
  );
  res.end(JSON.stringify(feed));
}
