# Auto-Syncing Facebook Food Photos (`@forkiesph`)

Every time your Facebook Page posts new food photos, the **Fresh from @forkiesph** section (`#facebook-feed`) automatically reflects them on the website.

## How Hybrid Mode Works

| Mode | When Active | Experience |
| --- | --- | --- |
| **Live Meta Graph API Grid** | `FB_PAGE_ID` + `FB_PAGE_ACCESS_TOKEN` are set | Custom Forkie's dark 3-column photo grid, multi-photo album lightbox, captions, timestamps, 5-minute server cache + background auto-refresh. |
| **Official Facebook Embed (Fallback)** | Before credentials are added (zero setup) | Official Meta Page Plugin timeline streaming public posts from `facebook.com/forkiesph`, paired with Forkie's newest kitchen drops. |

> **Security:** `FB_PAGE_ACCESS_TOKEN` is read strictly on the server (`vite.config.ts` locally, `api/facebook-feed.ts` on Vercel). Never prefix it with `VITE_` and never commit `.env.local` to Git.

---

## Step 1 — Get Your Facebook Page ID & Page Access Token

1. Go to [Meta for Developers](https://developers.facebook.com/) and create (or open) an app (Type: **Business**).
2. Open **Tools → Graph API Explorer**:
   - Select your app.
   - Click **Generate Access Token** (User Token) and grant `pages_show_list` and `pages_read_engagement`.
   - Query `me/accounts` to get your **Forkie's Page ID** (`id`) and **Page Access Token** (`access_token`).
3. **Make the Page Token Long-Lived (recommended):**
   - Exchange your short-lived User Token for a 60-day User Token via Meta's **Access Token Debugger** (`Extend Access Token`), then query `me/accounts` with that extended User Token — the returned **Page Access Token** does not expire unless you revoke the app or change permissions.

---

## Step 2 — Connect Locally (`.env.local`)

1. Copy `.env.example` to `.env.local` in the project root:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in `FB_PAGE_ID` and `FB_PAGE_ACCESS_TOKEN`:
   ```env
   FB_PAGE_ID=123456789012345
   FB_PAGE_ACCESS_TOKEN=EAA...your_long_lived_page_token...
   ```
3. Restart `npm run dev` (or click **Refresh Feed** on the page).
4. Verify `http://127.0.0.1:5173/api/facebook-feed` returns `"mode": "live"` and your latest photo posts.

---

## Step 3 — Connect on Vercel (Production)

1. Push this repo to GitHub and import it into [Vercel](https://vercel.com/).
2. Open **Project Settings → Environment Variables** and add:
   - `FB_PAGE_ID`
   - `FB_PAGE_ACCESS_TOKEN`
   - *(Optional)* `FB_FOOD_HASHTAG` (e.g. `#forkiesfood` if you only want to sync tagged food posts; leave unset to sync every photo post)
3. Redeploy — Vercel automatically serves `api/facebook-feed.ts` at `/api/facebook-feed` with edge caching (`s-maxage=300`).
