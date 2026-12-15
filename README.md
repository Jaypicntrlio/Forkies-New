# FORKIE'S — Elevated Comfort Food (Batangas City)

Official frontend landing page for **Forkie's** (Unit C, Villa C Building, National Road, Brgy. Balagtas, Batangas City · Open Daily 10:00 AM – 2:00 AM · `043-984-7859` · `@forkiesph`).

Built with **React 19 + Vite 6 + TypeScript + Tailwind CSS v4 + Framer Motion**.

## Highlights

- **Interactive Hero Burger Stage:** 3D cursor-reactive tilt, scroll depth choreography, looping ambient ember video backdrop, and interactive anatomy callouts for the `Premium Cheese Burger (₱358)`.
- **Six-Glaze Wings Showcase:** Interactive selector for all 6 official Forkie's wing flavors (*Honey Sriracha*, *Soy Garlic*, *Garlic Parmesan*, *Spicy Buffalo*, *Honey BBQ*, *Honey Mustard*) with animated Heat / Sweet / Savory meters.
- **Full 11-Category Menu Explorer & Zoomable Menu Sheet:** All 60+ dishes across *Signature Steaks*, *Burgers & Sandwiches*, *Appetizers* (including *Pan-Seared Dumplings*), *Rice Plates*, *Everyday Favorites*, *Pasta*, *Seafood*, *Salad & Wrap*, *Breakfast & Brunch*, *Desserts*, and *Drinks*, plus the enhanced official Forkie's Full Menu board lightbox.
- **Inside The Kitchen Sizzle Reel:** Seamless 12-second 30fps `.mp4`/`.webm` culinary showcase featuring interactive 4-chapter seek controls.
- **Live Facebook Food Photo Sync (`Fresh from @forkiesph`):** Hybrid Meta Graph API endpoint (`/api/facebook-feed` in both local `vite.config.ts` and Vercel-ready `api/facebook-feed.ts`) that automatically displays new Facebook Page food photos in a dark photo grid + multi-photo lightbox, with an Official Facebook Page Embed as zero-setup fallback. See [`docs/FACEBOOK_SYNC_SETUP.md`](docs/FACEBOOK_SYNC_SETUP.md).
- **Live Visitor Counter & Real Visitor Feedback Guestbook:** Zero pre-filled reviews—tracks live site visits and persists real visitor feedback via local API middleware (`vite.config.ts` → `data/site-data.json`), ready to be swapped to a cloud database (Firebase Firestore / Supabase / PostgreSQL).
- **Order Drawer:** Build a group order list with live PHP subtotals, one-click summary copy, direct call (`043-984-7859`), and GrabFood / foodpanda links.

## Local Development

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

## Production Build

```bash
npm run build
npm run preview
```
