/**
 * Converts a Meta User Access Token in `.env.local` into a never-expiring Facebook Page Access Token.
 * NEVER prints any access token or app secret to stdout/stderr.
 *
 * Usage:
 *   node scripts/make-fb-token-permanent.mjs
 *
 * Supports two flows:
 *   1. If FB_APP_ID and FB_APP_SECRET are set in `.env.local`:
 *      Exchanges the short-lived User Token -> 60-day User Token -> Never-expiring Page Access Token,
 *      verifies `expires_at === 0` via `/debug_token`, and updates `.env.local`.
 *   2. If FB_APP_ID / FB_APP_SECRET are not set (after extending the User Token in Meta Access Token Debugger):
 *      Calls `/me/accounts` with the extended User Token to extract the never-expiring Page Access Token
 *      and writes `FB_PAGE_ID` + `FB_PAGE_ACCESS_TOKEN` into `.env.local`.
 */

import fs from 'node:fs';
import path from 'node:path';

const ENV_PATH = path.resolve(process.cwd(), '.env.local');
const GRAPH_VERSION = 'v22.0';

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error('.env.local not found.');
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  const map = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const eq = trimmed.indexOf('=');
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    map[key] = val;
  }
  return { raw, map };
}

function upsertEnvKeys(rawContent, updates) {
  const lines = rawContent.split(/\r?\n/);
  const remaining = new Map(Object.entries(updates));
  const out = lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) return line;
    const eq = line.indexOf('=');
    const key = line.slice(0, eq).trim();
    if (remaining.has(key)) {
      const nextVal = remaining.get(key);
      remaining.delete(key);
      return `${key}=${nextVal}`;
    }
    return line;
  });

  for (const [key, val] of remaining.entries()) {
    out.push(`${key}=${val}`);
  }
  return out.join('\n');
}

async function graphJson(url) {
  const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
  const body = await res.json();
  return { ok: res.ok, status: res.status, body };
}

async function main() {
  const { raw, map } = parseEnvFile(ENV_PATH);
  const currentToken = (map.FB_PAGE_ACCESS_TOKEN || '').trim();
  const appId = (map.FB_APP_ID || '').trim();
  const appSecret = (map.FB_APP_SECRET || '').trim();
  const configuredPageId = (map.FB_PAGE_ID || '').trim();

  if (!currentToken) {
    console.error('ERROR: FB_PAGE_ACCESS_TOKEN is empty in .env.local.');
    process.exit(1);
  }

  let userTokenForAccounts = currentToken;

  if (appId && appSecret) {
    console.log('1/3 Exchanging User Token for 60-day Long-Lived User Token...');
    const exchangeUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/oauth/access_token`);
    exchangeUrl.searchParams.set('grant_type', 'fb_exchange_token');
    exchangeUrl.searchParams.set('client_id', appId);
    exchangeUrl.searchParams.set('client_secret', appSecret);
    exchangeUrl.searchParams.set('fb_exchange_token', currentToken);

    const exchanged = await graphJson(exchangeUrl);
    if (!exchanged.ok || !exchanged.body?.access_token) {
      const errMsg = exchanged.body?.error?.message || `HTTP ${exchanged.status}`;
      console.error(`ERROR: Long-lived exchange failed: ${errMsg}`);
      process.exit(1);
    }
    userTokenForAccounts = exchanged.body.access_token;
    console.log('    OK: Obtained 60-day Long-Lived User Token.');
  } else {
    console.log('1/3 No FB_APP_ID / FB_APP_SECRET set — using current token directly with /me/accounts...');
  }

  console.log('2/3 Fetching managed Facebook Page Access Token via /me/accounts...');
  const accountsUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/me/accounts`);
  accountsUrl.searchParams.set('fields', 'id,name,access_token,link');
  accountsUrl.searchParams.set('access_token', userTokenForAccounts);

  const accountsRes = await graphJson(accountsUrl);
  if (!accountsRes.ok || !Array.isArray(accountsRes.body?.data) || accountsRes.body.data.length === 0) {
    const errMsg = accountsRes.body?.error?.message || 'No managed Pages found for this token.';
    console.error(`ERROR: Could not fetch managed Page: ${errMsg}`);
    process.exit(1);
  }

  const page =
    (configuredPageId && configuredPageId !== 'me'
      ? accountsRes.body.data.find((p) => p.id === configuredPageId)
      : undefined) ?? accountsRes.body.data[0];

  if (!page?.id || !page?.access_token) {
    console.error('ERROR: Matched Page did not include an access_token.');
    process.exit(1);
  }

  const pageToken = page.access_token;
  console.log(`    OK: Found Page "${page.name}" (ID: ${page.id}).`);

  if (appId && appSecret) {
    console.log('3/3 Verifying expiration via Meta /debug_token...');
    const debugUrl = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/debug_token`);
    debugUrl.searchParams.set('input_token', pageToken);
    debugUrl.searchParams.set('access_token', `${appId}|${appSecret}`);
    const debugRes = await graphJson(debugUrl);
    const info = debugRes.body?.data;
    if (info) {
      const expLabel =
        info.expires_at === 0
          ? 'NEVER (permanent Page Access Token)'
          : new Date(info.expires_at * 1000).toISOString();
      console.log(
        `    Verified -> type: ${info.type}, is_valid: ${info.is_valid}, expires_at: ${expLabel}`
      );
    }
  } else {
    console.log('3/3 Saved Page Access Token (verify "Expires: Never" in Meta Access Token Debugger).');
  }

  const updates = {
    FB_PAGE_ID: page.id,
    FB_PAGE_ACCESS_TOKEN: pageToken,
  };
  if (page.link) {
    updates.FB_PAGE_URL = page.link;
  }

  const updatedEnv = upsertEnvKeys(raw, updates);
  fs.writeFileSync(ENV_PATH, updatedEnv, 'utf8');

  // Remove stale local feed cache so the next request uses the permanent Page Token immediately
  const cachePath = path.resolve(process.cwd(), 'data/facebook-feed-cache.json');
  if (fs.existsSync(cachePath)) {
    fs.unlinkSync(cachePath);
  }

  console.log('DONE: Updated .env.local with your permanent Page Access Token & Page ID.');
}

main().catch((err) => {
  console.error('ERROR:', err instanceof Error ? err.message : String(err));
  process.exit(1);
});
