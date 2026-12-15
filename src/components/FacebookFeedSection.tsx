import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  ExternalLink,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Images,
  Radio,
} from 'lucide-react';
import { FORKIES_INFO } from '../data/menu';

interface FacebookPhotoPost {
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

interface FacebookFeedPayload {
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

const DEFAULT_FEED_STATE: FacebookFeedPayload = {
  mode: 'embed-fallback',
  configured: false,
  pageUrl: FORKIES_INFO.facebookUrl,
  pageHandle: FORKIES_INFO.socialHandle,
  syncedAt: null,
  cacheTtlSeconds: 300,
  posts: [],
};

// Showcase posts rendered in the exact same swipeable 3-card carousel until FB_PAGE_ID + FB_PAGE_ACCESS_TOKEN are configured
const SHOWCASE_POSTS: FacebookPhotoPost[] = [
  {
    id: 'showcase-surf-n-turf',
    title: 'Surf N Turf Burger',
    badge: 'New Drop',
    caption:
      'Heavy-pan seared Angus patty stacked with plump seasoned shrimp, 2 crisp cucumber slices, white onion, fresh diced pico & house burger dressing.',
    imageUrl: '/assets/images/surf-n-turf-burger.jpg',
    galleryImages: ['/assets/images/surf-n-turf-burger.jpg'],
    permalinkUrl: FORKIES_INFO.facebookUrl,
    createdTime: '2026-12-14T14:00:00+08:00',
    photoCount: 1,
  },
  {
    id: 'showcase-braised-beef-noodles',
    title: 'Braised Beef Noodles: Small & Big',
    badge: 'Gallery',
    caption:
      'Slow-braised beef chunks in rich chili-kissed amber broth with bok choy, fresh scallions & signature noodles—available in Small Bowl (₱209) and Big Bowl (₱349).',
    imageUrl: '/assets/images/braised-beef-noodles-small.jpg?v=3',
    galleryImages: [
      '/assets/images/braised-beef-noodles-small.jpg?v=3',
      '/assets/images/braised-beef-noodles-big.jpg?v=3',
    ],
    permalinkUrl: FORKIES_INFO.facebookUrl,
    createdTime: '2026-12-14T15:20:00+08:00',
    photoCount: 2,
  },
  {
    id: 'showcase-boneless-chicken',
    title: 'Boneless Fried Chicken Plate',
    badge: 'Update',
    caption:
      'Extra-crispy herb-dusted boneless fried chicken fillet served piping hot with steamed white rice, creamy coleslaw & house gravy for ₱348.',
    imageUrl: '/assets/images/boneless-fried-chicken.jpg',
    galleryImages: ['/assets/images/boneless-fried-chicken.jpg'],
    permalinkUrl: FORKIES_INFO.facebookUrl,
    createdTime: '2026-12-14T14:58:00+08:00',
    photoCount: 1,
  },
  {
    id: 'showcase-ribeye-steak',
    title: 'Angus Ribeye · ₱5.49 / Gram',
    badge: 'Update',
    caption:
      'Choose your exact slab weight on the cast iron—marbled Angus Ribeye seared to order with garlic butter, golden fries & gravy.',
    imageUrl: '/assets/images/angus-ribeye-steak.jpg?v=2',
    galleryImages: ['/assets/images/angus-ribeye-steak.jpg?v=2'],
    permalinkUrl: FORKIES_INFO.facebookUrl,
    createdTime: '2026-12-14T14:48:00+08:00',
    photoCount: 1,
  },
  {
    id: 'showcase-dumplings',
    title: 'Pan-Seared Dumplings',
    badge: 'Gallery',
    caption:
      'Eight crisp golden-bottomed dumplings finished with fresh scallions and served hot with house soy-chili dipping sauce.',
    imageUrl: '/assets/images/pan-seared-dumplings.jpg',
    galleryImages: ['/assets/images/pan-seared-dumplings.jpg'],
    permalinkUrl: FORKIES_INFO.facebookUrl,
    createdTime: '2026-12-14T05:10:00+08:00',
    photoCount: 1,
  },
  {
    id: 'showcase-wings',
    title: 'Six-Glaze Wings Night',
    badge: 'Gallery',
    caption:
      'Double-crunch wings tossed hot in Honey Sriracha, Soy Garlic, Garlic Parmesan, Spicy Buffalo, Honey BBQ, or Honey Mustard until 2:00 AM.',
    imageUrl: '/assets/images/wings-honey-sriracha.jpg',
    galleryImages: [
      '/assets/images/wings-honey-sriracha.jpg',
      '/assets/images/wings-salted-egg-garlic.jpg',
    ],
    permalinkUrl: FORKIES_INFO.facebookUrl,
    createdTime: '2026-12-13T22:00:00+08:00',
    photoCount: 2,
  },
];

function formatPostDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Recent';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getBadgeStyle(badge: FacebookPhotoPost['badge']): string {
  if (badge === 'New Drop') {
    return 'bg-[#E85D2A] text-[#0B0908]';
  }
  if (badge === 'Update') {
    return 'bg-[#F2B84B] text-[#0B0908]';
  }
  return 'bg-[#F5EFE6] text-[#0B0908]';
}

export function FacebookFeedSection() {
  const [feed, setFeed] = useState<FacebookFeedPayload>(DEFAULT_FEED_STATE);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [visibleCount, setVisibleCount] = useState(3);
  const [lightboxPost, setLightboxPost] = useState<FacebookPhotoPost | null>(null);
  const [lightboxSlideIdx, setLightboxSlideIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);

  const loadFeed = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    }
    try {
      const endpoint = forceRefresh ? '/api/facebook-feed?refresh=1' : '/api/facebook-feed';
      const res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) throw new Error('Feed API unavailable');
      const data = (await res.json()) as Partial<FacebookFeedPayload>;
      setFeed({
        mode:
          data.mode === 'live' && Array.isArray(data.posts) && data.posts.length > 0
            ? 'live'
            : 'embed-fallback',
        configured: Boolean(data.configured),
        pageUrl: data.pageUrl || FORKIES_INFO.facebookUrl,
        pageHandle: data.pageHandle || FORKIES_INFO.socialHandle,
        pageName: data.pageName,
        syncedAt: data.syncedAt ?? null,
        cacheTtlSeconds: typeof data.cacheTtlSeconds === 'number' ? data.cacheTtlSeconds : 300,
        posts: Array.isArray(data.posts) ? data.posts : [],
        warning: data.warning,
      });
    } catch {
      setFeed(DEFAULT_FEED_STATE);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadFeed(false);
  }, [loadFeed]);

  // Background auto-refresh while visible
  useEffect(() => {
    const intervalMs = Math.max(60, feed.cacheTtlSeconds) * 1000;
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadFeed(false);
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [feed.cacheTtlSeconds, loadFeed]);

  const isLive = feed.mode === 'live' && feed.posts.length > 0;
  const posts = isLive ? feed.posts : SHOWCASE_POSTS;

  // Responsive card count for exact pagination dot calculation
  useEffect(() => {
    const updateVisibleCount = () => {
      const w = window.innerWidth;
      if (w >= 1024) setVisibleCount(3);
      else if (w >= 640) setVisibleCount(2);
      else setVisibleCount(1);
    };
    updateVisibleCount();
    window.addEventListener('resize', updateVisibleCount);
    return () => window.removeEventListener('resize', updateVisibleCount);
  }, []);

  const maxIndex = Math.max(0, posts.length - visibleCount);
  const dotCount = maxIndex + 1;

  // Sync active pagination dot when the user swipes or scrolls the track
  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el || maxIndex === 0) {
      setActiveIndex(0);
      return;
    }
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    if (maxScrollLeft <= 0) {
      setActiveIndex(0);
      return;
    }
    const progress = el.scrollLeft / maxScrollLeft;
    const nextIdx = Math.round(progress * maxIndex);
    setActiveIndex(Math.min(maxIndex, Math.max(0, nextIdx)));
  };

  const scrollToIndex = (targetIdx: number) => {
    const el = trackRef.current;
    if (!el) return;
    const clamped = Math.min(maxIndex, Math.max(0, targetIdx));
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    const targetLeft = maxIndex > 0 ? (clamped / maxIndex) * maxScrollLeft : 0;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  // Keyboard shortcuts for fullscreen lightbox
  useEffect(() => {
    if (!lightboxPost) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPost(null);
      } else if (e.key === 'ArrowRight' && lightboxPost.galleryImages.length > 1) {
        setLightboxSlideIdx((prev) => (prev + 1) % lightboxPost.galleryImages.length);
      } else if (e.key === 'ArrowLeft' && lightboxPost.galleryImages.length > 1) {
        setLightboxSlideIdx(
          (prev) => (prev - 1 + lightboxPost.galleryImages.length) % lightboxPost.galleryImages.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxPost]);

  const openLightbox = (post: FacebookPhotoPost) => {
    setLightboxPost(post);
    setLightboxSlideIdx(0);
  };

  return (
    <section
      id="facebook-feed"
      className="relative overflow-hidden border-t border-[#F5EFE6]/8 bg-[#0E0B0A] py-20 lg:py-28"
    >
      {/* Subtle warm radial glow */}
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-[480px] w-[760px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,93,42,0.14)_0%,rgba(242,184,75,0.05)_45%,transparent_72%)] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Section Intro */}
        <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2.5 rounded-full border border-[#E85D2A]/35 bg-[#E85D2A]/10 px-3.5 py-1 font-mono text-[11px] tracking-[0.18em] text-[#F2B84B] uppercase">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F2B84B] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F2B84B]" />
              </span>
              <span>
                {isLive ? `Live Facebook Sync · ${feed.pageHandle}` : `Fresh From Facebook · ${feed.pageHandle}`}
              </span>
            </div>

            <h2 className="font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-6xl">
              Fresh From <span className="text-[#F2B84B]">{feed.pageHandle}</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => loadFeed(true)}
              disabled={refreshing}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F5EFE6]/16 bg-[#14110F] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.12em] text-[#F5EFE6] uppercase transition-colors hover:border-[#F2B84B]/55 hover:text-[#F2B84B] disabled:cursor-wait disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#E85D2A] ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>
            <a
              href={feed.pageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#0B0908] uppercase transition-colors hover:bg-[#FF7438]"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Follow {feed.pageHandle}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Rounded Editorial Carousel Shell (inspired by the clean 3-card swipeable layout) */}
        <div className="rounded-3xl border border-[#F5EFE6]/12 bg-[#14110F]/95 p-5 shadow-[0_28px_80px_rgba(0,0,0,0.65)] sm:p-7">
          {/* Carousel Header + Circular Arrow Controls */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold tracking-tight text-[#F5EFE6] sm:text-lg">
                Latest posts
              </h3>
              <p className="mt-0.5 text-xs text-[#9C9184] sm:text-[13px]">
                Swipe on mobile, or use the arrows to explore.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex - 1)}
                disabled={activeIndex <= 0}
                aria-label="Previous posts"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#F5EFE6]/16 bg-[#0B0908]/80 text-[#F5EFE6] transition-all hover:border-[#F2B84B]/60 hover:text-[#F2B84B] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={() => scrollToIndex(activeIndex + 1)}
                disabled={activeIndex >= maxIndex}
                aria-label="Next posts"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#F5EFE6]/16 bg-[#0B0908]/80 text-[#F5EFE6] transition-all hover:border-[#F2B84B]/60 hover:text-[#F2B84B] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>

          {feed.warning && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#F2B84B]/25 bg-[#0B0908]/75 px-3.5 py-2.5 text-xs text-[#B8ADA0]">
              <Radio className="h-3.5 w-3.5 shrink-0 text-[#F2B84B]" />
              <span>{feed.warning}</span>
            </div>
          )}

          {/* Horizontal 3-Card Swipeable Track */}
          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-[#F5EFE6]/10 bg-[#1B1613]"
                >
                  <div className="aspect-[4/4.5] animate-pulse bg-[#241E1A]" />
                  <div className="space-y-2.5 p-5">
                    <div className="h-3.5 w-full animate-pulse rounded bg-[#241E1A]" />
                    <div className="h-3.5 w-3/4 animate-pulse rounded bg-[#241E1A]" />
                    <div className="mt-3 h-3 w-20 animate-pulse rounded bg-[#241E1A]" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={trackRef}
              onScroll={handleTrackScroll}
              className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-1"
              role="region"
              aria-label="Latest Facebook food posts carousel"
            >
              {posts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => openLightbox(post)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openLightbox(post);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View post: ${post.title}`}
                  className="group flex w-[84%] shrink-0 cursor-pointer snap-start flex-col overflow-hidden rounded-2xl border border-[#F5EFE6]/10 bg-[#1B1613] shadow-[0_14px_38px_rgba(0,0,0,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E85D2A]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B84B] sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]"
                >
                  {/* Tall Portrait-Editorial Photo with Bottom-Left Pill, Date & Title Overlay */}
                  <div className="relative aspect-[4/4.35] w-full overflow-hidden bg-[#0B0908]">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0908]/95 via-[#0B0908]/28 to-transparent" />

                    {post.photoCount > 1 && (
                      <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 rounded-full border border-[#F5EFE6]/20 bg-[#0B0908]/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#F5EFE6] backdrop-blur-sm">
                        <Images className="h-3 w-3 text-[#F2B84B]" />
                        <span>{post.photoCount}</span>
                      </span>
                    )}

                    {/* Bottom-Left Overlaid Metadata matching Reference Layout */}
                    <div className="absolute right-4 bottom-4 left-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm ${getBadgeStyle(post.badge)}`}
                        >
                          {post.badge}
                        </span>
                        <span className="text-[11px] font-medium text-[#F5EFE6]/90 drop-shadow">
                          {formatPostDate(post.createdTime)}
                        </span>
                      </div>
                      <h4 className="mt-2 line-clamp-1 text-base font-bold tracking-tight text-white drop-shadow sm:text-[17px]">
                        {post.title}
                      </h4>
                    </div>
                  </div>

                  {/* Clean Card Body: 2-Line Excerpt + "Tap to view →" */}
                  <div className="flex flex-1 flex-col justify-between px-5 py-4">
                    <p className="line-clamp-2 text-[13px] leading-relaxed text-[#CFC6BB]">
                      {post.caption}
                    </p>
                    <div className="mt-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F2B84B] transition-colors group-hover:text-[#FF7438]">
                        <span>Tap to view</span>
                        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                          →
                        </span>
                      </span>
                      {isLive && (
                        <span className="font-mono text-[10px] tracking-wider text-[#7D7369] uppercase">
                          Facebook
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Bottom Centered Elongated-Pill + Dots Pagination */}
          {!loading && dotCount > 1 && (
            <div
              className="mt-6 flex items-center justify-center gap-2"
              role="tablist"
              aria-label="Carousel slide pagination"
            >
              {Array.from({ length: dotCount }).map((_, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show slide ${idx + 1}`}
                    onClick={() => scrollToIndex(idx)}
                    className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-7 bg-[#E85D2A]'
                        : 'w-2 bg-[#F5EFE6]/22 hover:bg-[#F5EFE6]/45'
                    }`}
                  />
                );
              })}
            </div>
          )}

          {/* Subtle Auto-Sync Footer Bar */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#F5EFE6]/8 pt-4 text-[11px] text-[#8E8377]">
            <span>
              {isLive ? (
                <>
                  Auto-synced live from{' '}
                  <a
                    href={feed.pageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-[#F2B84B] hover:underline"
                  >
                    {feed.pageName || feed.pageHandle}
                  </a>{' '}
                  ({posts.length} {posts.length === 1 ? 'post' : 'posts'}) via Meta Graph API.
                </>
              ) : feed.configured ? (
                <>
                  Connected to Facebook — post a new food photo on your page and tap{' '}
                  <strong className="font-medium text-[#F5EFE6]">Refresh</strong> to sync.
                </>
              ) : (
                <>
                  Showing Forkie&apos;s featured drops. Add{' '}
                  <code className="rounded bg-[#0B0908] px-1.5 py-0.5 font-mono text-[10px] text-[#F2B84B]">
                    FB_PAGE_ID
                  </code>{' '}
                  &amp;{' '}
                  <code className="rounded bg-[#0B0908] px-1.5 py-0.5 font-mono text-[10px] text-[#F2B84B]">
                    FB_PAGE_ACCESS_TOKEN
                  </code>{' '}
                  to auto-pull every new Facebook food photo into these cards.
                </>
              )}
            </span>
            <a
              href={feed.pageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.12em] text-[#B8ADA0] uppercase transition-colors hover:text-[#F2B84B]"
            >
              <span>facebook.com/forkiesph</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Fullscreen Photo & Multi-Photo Lightbox */}
      <AnimatePresence>
        {lightboxPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxPost(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxPost.title}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#F2B84B]/30 bg-[#14110F] shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#F5EFE6]/10 px-5 py-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getBadgeStyle(lightboxPost.badge)}`}
                  >
                    {lightboxPost.badge}
                  </span>
                  <span className="font-mono text-xs tracking-[0.12em] text-[#F2B84B] uppercase">
                    {formatPostDate(lightboxPost.createdTime)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={lightboxPost.permalinkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E85D2A] px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#0B0908] uppercase transition-colors hover:bg-[#FF7438]"
                  >
                    <span>Open on Facebook</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setLightboxPost(null)}
                    aria-label="Close photo lightbox"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#F5EFE6]/16 bg-[#0B0908] text-[#F5EFE6] hover:border-[#E85D2A] hover:text-[#E85D2A]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#0B0908] p-3 sm:p-5">
                <img
                  src={lightboxPost.galleryImages[lightboxSlideIdx] || lightboxPost.imageUrl}
                  alt={lightboxPost.title}
                  className="max-h-[60vh] w-auto max-w-full rounded-xl object-contain"
                />

                {lightboxPost.galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxSlideIdx(
                          (prev) =>
                            (prev - 1 + lightboxPost.galleryImages.length) %
                            lightboxPost.galleryImages.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute top-1/2 left-4 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#F5EFE6]/20 bg-[#0B0908]/85 text-[#F5EFE6] backdrop-blur-sm transition-colors hover:border-[#F2B84B] hover:text-[#F2B84B]"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxSlideIdx(
                          (prev) => (prev + 1) % lightboxPost.galleryImages.length
                        )
                      }
                      aria-label="Next photo"
                      className="absolute top-1/2 right-4 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#F5EFE6]/20 bg-[#0B0908]/85 text-[#F5EFE6] backdrop-blur-sm transition-colors hover:border-[#F2B84B] hover:text-[#F2B84B]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute right-4 bottom-4 rounded-full border border-[#F5EFE6]/15 bg-[#0B0908]/85 px-3 py-1 font-mono text-[11px] text-[#F2B84B] backdrop-blur-sm">
                      {lightboxSlideIdx + 1} / {lightboxPost.galleryImages.length}
                    </span>
                  </>
                )}
              </div>

              <div className="border-t border-[#F5EFE6]/10 bg-[#14110F] px-5 py-4">
                <h4 className="font-display text-2xl font-bold tracking-wide text-[#F5EFE6] uppercase">
                  {lightboxPost.title}
                </h4>
                <p className="mt-1 max-h-28 overflow-y-auto text-xs leading-relaxed whitespace-pre-line text-[#D7CEC3]">
                  {lightboxPost.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
