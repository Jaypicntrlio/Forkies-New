import fs from 'node:fs';
import path from 'node:path';

export interface FacebookPhotoPost {
  id: string;
  title: string;
  badge: 'Gallery' | 'Update' | 'New Drop';
  caption: string;
  imageUrl: string;
  galleryImages: string[];
  permalinkUrl: string;
  createdTime: string;
  photoCount: number;
}

export interface FacebookFeedResponse {
  mode: 'live' | 'embed-fallback';
  configured: boolean;
  pageUrl: string;
  pageHandle: string;
  pageName?: string;
  syncedAt: string | null;
  cacheTtlSeconds: number;
  posts: FacebookPhotoPost[];
  warning?: string;
}

interface GraphAccountNode {
  id?: string;
  name?: string;
  access_token?: string;
  link?: string;
}

interface GraphAccountsPayload {
  data?: GraphAccountNode[];
  error?: {
    message?: string;
    code?: number;
    type?: string;
  };
}

interface GraphMedia {
  image?: {
    src?: string;
  };
}

interface GraphAttachmentNode {
  media_type?: string;
  type?: string;
  media?: GraphMedia;
  subattachments?: {
    data?: GraphAttachmentNode[];
  };
}

interface GraphPostNode {
  id?: string;
  message?: string;
  story?: string;
  created_time?: string;
  permalink_url?: string;
  full_picture?: string;
  attachments?: {
    data?: GraphAttachmentNode[];
  };
}

interface GraphPostsPayload {
  data?: GraphPostNode[];
  error?: {
    message?: string;
    code?: number;
    type?: string;
  };
}

interface CachedFeed {
  fetchedAtMs: number;
  response: FacebookFeedResponse;
}

const DEFAULT_PAGE_URL = 'https://www.facebook.com/forkiesph';
const DEFAULT_PAGE_HANDLE = '@forkiesph';
const DEFAULT_GRAPH_VERSION = 'v22.0';
const DEFAULT_CACHE_TTL_SECONDS = 300;
const MIN_MANUAL_REFRESH_INTERVAL_MS = 30_000;

let memoryCache: CachedFeed | null = null;
let lastForcedRefreshMs = 0;

function extractAttachmentPhotos(nodes?: GraphAttachmentNode[]): string[] {
  if (!Array.isArray(nodes)) return [];
  const urls: string[] = [];

  for (const node of nodes) {
    if (node.subattachments?.data?.length) {
      for (const sub of node.subattachments.data) {
        const subType = (sub.media_type || sub.type || '').toLowerCase();
        if ((!subType || subType === 'photo' || subType.includes('photo')) && sub.media?.image?.src) {
          urls.push(sub.media.image.src);
        }
      }
      continue;
    }

    const mediaType = (node.media_type || node.type || '').toLowerCase();
    const isPhotoLike =
      !mediaType ||
      mediaType === 'photo' ||
      mediaType === 'album' ||
      mediaType === 'share' ||
      mediaType.includes('photo');

    if (isPhotoLike && node.media?.image?.src) {
      urls.push(node.media.image.src);
    }
  }

  return urls;
}

function derivePostTitleAndBody(caption: string, pageLabel: string): { title: string; body: string } {
  const cleaned = caption.replace(/\r\n/g, '\n').trim();
  const fallbackBody = `Freshly posted on ${pageLabel}—tap to view the full food photo.`;

  if (!cleaned) {
    return {
      title: `Fresh From ${pageLabel}`,
      body: fallbackBody,
    };
  }

  const lines = cleaned
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const firstLine = lines[0] || cleaned;
  if (firstLine.length <= 44) {
    const cleanTitle = firstLine.replace(/[#*]+/g, '').trim() || `Fresh From ${pageLabel}`;
    const rest = lines.slice(1).join(' ').trim();
    return {
      title: cleanTitle,
      body: rest || fallbackBody,
    };
  }

  const sentenceMatch = cleaned.match(/^(.{8,48}?)[.!?](\s|$)/);
  if (sentenceMatch) {
    const title = sentenceMatch[1].replace(/[#*]+/g, '').trim();
    const rest = cleaned.slice(sentenceMatch[0].length).trim();
    return { title, body: rest || cleaned };
  }

  const words = cleaned.replace(/[#*]+/g, '').trim().split(/\s+/);
  const title = words.slice(0, 5).join(' ').slice(0, 42);
  return { title, body: cleaned };
}

function derivePostBadge(caption: string, photoCount: number): 'Gallery' | 'Update' | 'New Drop' {
  if (photoCount > 1) return 'Gallery';
  const lower = caption.toLowerCase();
  if (/\b(new|introducing|just dropped|launch|now serving|limited)\b/.test(lower)) {
    return 'New Drop';
  }
  return 'Update';
}

function normalizeGraphPosts(
  rawPosts: GraphPostNode[],
  pageUrl: string,
  pageLabel: string,
  requiredHashtag?: string
): FacebookPhotoPost[] {
  const hashtagNeedle = requiredHashtag?.trim().toLowerCase() || '';
  const normalized: FacebookPhotoPost[] = [];

  for (const post of rawPosts) {
    if (!post.id) continue;

    const attachmentPhotos = extractAttachmentPhotos(post.attachments?.data);
    const rawPhotos =
      attachmentPhotos.length > 0
        ? attachmentPhotos
        : post.full_picture
          ? [post.full_picture]
          : [];
    const dedupedPhotos = Array.from(
      new Set(rawPhotos.filter((u): u is string => typeof u === 'string' && u.startsWith('http')))
    );

    if (dedupedPhotos.length === 0) continue;

    const rawCaption = (post.message || post.story || '').trim();
    if (hashtagNeedle && !rawCaption.toLowerCase().includes(hashtagNeedle)) {
      continue;
    }

    const { title, body } = derivePostTitleAndBody(rawCaption, pageLabel);
    const badge = derivePostBadge(rawCaption, dedupedPhotos.length);

    normalized.push({
      id: post.id,
      title,
      badge,
      caption: body,
      imageUrl: dedupedPhotos[0],
      galleryImages: dedupedPhotos,
      permalinkUrl: post.permalink_url || pageUrl,
      createdTime: post.created_time || new Date().toISOString(),
      photoCount: dedupedPhotos.length,
    });
  }

  return normalized.slice(0, 18);
}

async function resolvePageCredentials(
  graphVersion: string,
  configuredPageId: string,
  rawToken: string,
  defaultPageUrl: string
): Promise<{
  pageId: string;
  pageToken: string;
  pageName?: string;
  pageUrl: string;
}> {
  // If the user pasted a User Access Token with pages_show_list, automatically exchange it via /me/accounts
  // to get the managed Page ID and Page Access Token. If it's already a Page Access Token, /me/accounts returns
  // an error and we safely proceed with the token directly.
  try {
    const accountsUrl = new URL(
      `https://graph.facebook.com/${encodeURIComponent(graphVersion)}/me/accounts`
    );
    accountsUrl.searchParams.set('fields', 'id,name,access_token,link');
    accountsUrl.searchParams.set('access_token', rawToken);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(accountsUrl.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    if (res.ok) {
      const payload = (await res.json()) as GraphAccountsPayload;
      const pages = Array.isArray(payload.data) ? payload.data : [];
      if (pages.length > 0) {
        const matched =
          (configuredPageId && configuredPageId !== 'me'
            ? pages.find((p) => p.id === configuredPageId)
            : undefined) ?? pages[0];

        if (matched?.id && matched?.access_token) {
          return {
            pageId: matched.id,
            pageToken: matched.access_token,
            pageName: matched.name,
            pageUrl: matched.link || defaultPageUrl,
          };
        }
      }
    }
  } catch {
    // Ignore and fall back to using rawToken directly as a Page Access Token
  }

  return {
    pageId: configuredPageId || 'me',
    pageToken: rawToken,
    pageUrl: defaultPageUrl,
  };
}

function readDiskCache(cacheFilePath?: string): CachedFeed | null {
  if (!cacheFilePath) return null;
  try {
    if (!fs.existsSync(cacheFilePath)) return null;
    const raw = fs.readFileSync(cacheFilePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CachedFeed>;
    if (typeof parsed.fetchedAtMs === 'number' && parsed.response && Array.isArray(parsed.response.posts)) {
      return parsed as CachedFeed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeDiskCache(cacheFilePath: string | undefined, cache: CachedFeed): void {
  if (!cacheFilePath) return;
  try {
    fs.mkdirSync(path.dirname(cacheFilePath), { recursive: true });
    fs.writeFileSync(cacheFilePath, JSON.stringify(cache, null, 2), 'utf8');
  } catch {
    // Ignore read-only filesystem errors (e.g. serverless environments)
  }
}

export async function fetchFacebookFeed(
  env: Record<string, string | undefined>,
  options?: {
    forceRefresh?: boolean;
    cacheFilePath?: string;
  }
): Promise<FacebookFeedResponse> {
  const accessToken = (env.FB_PAGE_ACCESS_TOKEN || '').trim();
  // With a Page Access Token, Meta Graph API accepts "me" if FB_PAGE_ID is omitted
  const pageId = (env.FB_PAGE_ID || '').trim() || (accessToken ? 'me' : '');
  const pageUrl = (env.FB_PAGE_URL || DEFAULT_PAGE_URL).trim();
  const pageHandle = (env.FB_PAGE_HANDLE || DEFAULT_PAGE_HANDLE).trim();
  const graphVersion = (env.FB_GRAPH_API_VERSION || DEFAULT_GRAPH_VERSION).trim();
  const requiredHashtag = (env.FB_FOOD_HASHTAG || '').trim();
  const rawTtl = Number(env.FB_FEED_CACHE_SECONDS || DEFAULT_CACHE_TTL_SECONDS);
  const cacheTtlSeconds = Number.isFinite(rawTtl) && rawTtl >= 30 ? Math.min(3600, Math.round(rawTtl)) : DEFAULT_CACHE_TTL_SECONDS;
  const cacheTtlMs = cacheTtlSeconds * 1000;

  if (!accessToken) {
    return {
      mode: 'embed-fallback',
      configured: false,
      pageUrl,
      pageHandle,
      syncedAt: null,
      cacheTtlSeconds,
      posts: [],
    };
  }

  const now = Date.now();
  const activeCache = memoryCache ?? readDiskCache(options?.cacheFilePath);
  const allowForceRefresh =
    Boolean(options?.forceRefresh) && now - lastForcedRefreshMs >= MIN_MANUAL_REFRESH_INTERVAL_MS;

  if (
    activeCache &&
    activeCache.response.posts.length > 0 &&
    !allowForceRefresh &&
    now - activeCache.fetchedAtMs < cacheTtlMs
  ) {
    memoryCache = activeCache;
    return activeCache.response;
  }

  if (allowForceRefresh) {
    lastForcedRefreshMs = now;
  }

  const fields = [
    'id',
    'message',
    'story',
    'created_time',
    'permalink_url',
    'full_picture',
    'attachments{media_type,type,media{image{src}},subattachments{media_type,type,media{image{src}}}}',
  ].join(',');

  try {
    const resolved = await resolvePageCredentials(graphVersion, pageId, accessToken, pageUrl);
    const endpoint = new URL(
      `https://graph.facebook.com/${encodeURIComponent(graphVersion)}/${encodeURIComponent(resolved.pageId)}/posts`
    );
    endpoint.searchParams.set('fields', fields);
    endpoint.searchParams.set('limit', '24');
    endpoint.searchParams.set('access_token', resolved.pageToken);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    const payload = (await res.json()) as GraphPostsPayload;

    if (!res.ok || payload.error) {
      throw new Error(payload.error?.type || `HTTP_${res.status}`);
    }

    const pageLabel = resolved.pageName || pageHandle;
    const posts = normalizeGraphPosts(payload.data || [], resolved.pageUrl, pageLabel, requiredHashtag);
    const response: FacebookFeedResponse = {
      mode: posts.length > 0 ? 'live' : 'embed-fallback',
      configured: true,
      pageUrl: resolved.pageUrl,
      pageHandle,
      pageName: resolved.pageName,
      syncedAt: new Date(now).toISOString(),
      cacheTtlSeconds,
      posts,
      ...(posts.length === 0
        ? { warning: 'Connected to Facebook, but no public photo posts matched yet.' }
        : {}),
    };

    if (posts.length > 0) {
      const nextCache: CachedFeed = { fetchedAtMs: now, response };
      memoryCache = nextCache;
      writeDiskCache(options?.cacheFilePath, nextCache);
    }
    return response;
  } catch {
    if (activeCache && activeCache.response.posts.length > 0) {
      return {
        ...activeCache.response,
        warning: 'Showing last synced Facebook photos while reconnecting to Meta Graph API.',
      };
    }

    return {
      mode: 'embed-fallback',
      configured: true,
      pageUrl,
      pageHandle,
      syncedAt: null,
      cacheTtlSeconds,
      posts: [],
      warning: 'Could not reach Meta Graph API with current credentials—showing official Facebook page embed.',
    };
  }
}
