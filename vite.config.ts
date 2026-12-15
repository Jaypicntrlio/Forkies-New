import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fetchFacebookFeed } from './server/facebookFeed';

interface StoredFeedback {
  id: string;
  author: string;
  location: string;
  visitType: 'Dine-In' | 'Pick-Up' | 'Delivery';
  rating: number;
  dishOrdered: string;
  tag: string;
  comment: string;
  dateLabel: string;
}

interface SiteData {
  visitors: number;
  feedback: StoredFeedback[];
}

const DATA_FILE = path.resolve(__dirname, 'data/site-data.json');
const FB_CACHE_FILE = path.resolve(__dirname, 'data/facebook-feed-cache.json');

function readSiteData(): SiteData {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      const initial: SiteData = { visitors: 0, feedback: [] };
      fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    return {
      visitors: typeof parsed.visitors === 'number' && parsed.visitors >= 0 ? parsed.visitors : 0,
      feedback: Array.isArray(parsed.feedback) ? parsed.feedback : [],
    };
  } catch {
    return { visitors: 0, feedback: [] };
  }
}

function writeSiteData(data: SiteData): void {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
      if (body.length > 32_768) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? (JSON.parse(body) as Record<string, unknown>) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function createForkiesApiMiddleware(mode: string) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const parsedUrl = new URL(req.url || '/', 'http://127.0.0.1');
    const urlPath = parsedUrl.pathname;

    if (urlPath === '/api/facebook-feed' && req.method === 'GET') {
      const forceRefresh = parsedUrl.searchParams.get('refresh') === '1';
      // Re-read .env / .env.local on request so adding FB credentials takes effect immediately without restart
      const freshEnv = loadEnv(mode, process.cwd(), '');
      const feed = await fetchFacebookFeed(
        { ...process.env, ...freshEnv },
        { forceRefresh, cacheFilePath: FB_CACHE_FILE }
      );
      sendJson(res, 200, feed);
      return;
    }

    if (urlPath === '/api/site-data' && req.method === 'GET') {
      sendJson(res, 200, readSiteData());
      return;
    }

    if (urlPath === '/api/visitors' && req.method === 'POST') {
      const data = readSiteData();
      data.visitors += 1;
      writeSiteData(data);
      sendJson(res, 200, { visitors: data.visitors });
      return;
    }

    if (urlPath === '/api/feedback' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const author = String(body.author || '').trim().slice(0, 40);
        const comment = String(body.comment || '').trim().slice(0, 320);
        if (!author || !comment) {
          sendJson(res, 400, { error: 'Name and feedback are required.' });
          return;
        }
        const location = String(body.location || 'Batangas City').trim().slice(0, 45) || 'Batangas City';
        const rawVisit = String(body.visitType || 'Dine-In');
        const visitType: 'Dine-In' | 'Pick-Up' | 'Delivery' =
          rawVisit === 'Pick-Up' || rawVisit === 'Delivery' ? rawVisit : 'Dine-In';
        const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating) || 5)));
        const dishOrdered = String(body.dishOrdered || 'Premium Cheese Burger (₱358)').trim().slice(0, 80);
        const tag = String(body.tag || 'Dine-In').trim().slice(0, 30);

        const dateLabel = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        const entry: StoredFeedback = {
          id: `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          author,
          location,
          visitType,
          rating,
          dishOrdered,
          tag,
          comment,
          dateLabel,
        };

        const data = readSiteData();
        data.feedback = [entry, ...data.feedback].slice(0, 200);
        writeSiteData(data);
        sendJson(res, 201, { entry, feedback: data.feedback });
      } catch {
        sendJson(res, 400, { error: 'Invalid feedback payload.' });
      }
      return;
    }

    next();
  };
}

function forkiesPersistencePlugin(mode: string): Plugin {
  return {
    name: 'forkies-visitor-feedback-api',
    configureServer(server) {
      server.middlewares.use(createForkiesApiMiddleware(mode));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createForkiesApiMiddleware(mode));
    },
  };
}

export default defineConfig(({ mode }) => {
  return {
    plugins: [react(), tailwindcss(), forkiesPersistencePlugin(mode)],
    server: {
      host: '127.0.0.1',
      port: 5173,
      strictPort: true,
    },
  };
});
