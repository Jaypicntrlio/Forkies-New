import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Quote, Send, CheckCircle2, MessageSquareHeart, Users, Sparkles } from 'lucide-react';
import {
  FEEDBACK_DISH_OPTIONS,
  type CustomerFeedback,
  type FeedbackTag,
} from '../data/menu';

const FILTER_TAGS: ('All' | FeedbackTag)[] = [
  'All',
  'Burgers',
  'Wings',
  'Steaks',
  'Rice Plates',
  'Dine-In',
];

const RATING_LABELS: Record<number, string> = {
  1: 'Needs Work',
  2: 'Okay',
  3: 'Good Comfort',
  4: 'Loved It',
  5: 'Craving Again!',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'FK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export interface NewFeedbackInput {
  author: string;
  location: string;
  visitType: 'Dine-In' | 'Pick-Up' | 'Delivery';
  rating: number;
  dishOrdered: string;
  tag: FeedbackTag;
  comment: string;
}

interface CustomerFeedbackSectionProps {
  reviews: CustomerFeedback[];
  visitorCount: number;
  loading: boolean;
  onSubmitFeedback: (input: NewFeedbackInput) => Promise<void>;
}

export function CustomerFeedbackSection({
  reviews,
  visitorCount,
  loading,
  onSubmitFeedback,
}: CustomerFeedbackSectionProps) {
  const [activeTag, setActiveTag] = useState<'All' | FeedbackTag>('All');

  // Interactive Feedback Form State
  const [author, setAuthor] = useState('');
  const [location, setLocation] = useState('Batangas City');
  const [visitType, setVisitType] = useState<'Dine-In' | 'Pick-Up' | 'Delivery'>('Dine-In');
  const [selectedDishIdx, setSelectedDishIdx] = useState(0);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const hasReviews = reviews.length > 0;
  const avgRating = hasReviews
    ? (reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length).toFixed(1)
    : null;

  const visibleReviews =
    activeTag === 'All' ? reviews : reviews.filter((r) => r.tag === activeTag);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAuthor = author.trim();
    const cleanComment = comment.trim();
    if (!cleanAuthor || !cleanComment || submitting) return;

    const dishMeta = FEEDBACK_DISH_OPTIONS[selectedDishIdx] || FEEDBACK_DISH_OPTIONS[0];
    setSubmitting(true);
    try {
      await onSubmitFeedback({
        author: cleanAuthor,
        location: location.trim() || 'Batangas City',
        visitType,
        rating,
        dishOrdered: dishMeta.label,
        tag: dishMeta.tag,
        comment: cleanComment,
      });
      setActiveTag('All');
      setAuthor('');
      setComment('');
      setRating(5);
      setJustSubmitted(true);
      window.setTimeout(() => setJustSubmitted(false), 3200);
    } finally {
      setSubmitting(false);
    }
  };

  const displayStar = hoverRating ?? rating;

  return (
    <section
      id="feedback"
      className="relative overflow-hidden border-t border-[#F5EFE6]/8 bg-[#0B0908] py-20 lg:py-28"
    >
      {/* Subtle warm radial ember glow behind header */}
      <div
        className="pointer-events-none absolute top-0 left-1/4 h-[420px] w-[620px] -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(242,184,75,0.10)_0%,rgba(232,93,42,0.06)_45%,transparent_70%)] blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Header + Live Visitor Counter & Real Review Metric */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#E85D2A]" />
              <span className="font-mono text-xs tracking-[0.2em] text-[#B8ADA0] uppercase">
                Real Visitor Guestbook · Batangas City
              </span>
            </div>
            <h2 className="font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-6xl">
              Visitor Feedback.
            </h2>
          </div>

          {/* Live Metrics Strip: Real Site Visitors + Real Visitor Rating */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Live Website Visitor Counter */}
            <div className="flex items-center gap-3.5 rounded-2xl border border-[#E85D2A]/30 bg-[#14110F] px-5 py-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E85D2A]/15 text-[#E85D2A]">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-3xl leading-none font-extrabold text-[#F5EFE6]">
                    {visitorCount.toLocaleString()}
                  </span>
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[#B8ADA0] uppercase">
                  Website {visitorCount === 1 ? 'Visitor' : 'Visitors'}
                </p>
              </div>
            </div>

            {/* Real Visitor Reviews Summary */}
            <div className="flex items-center gap-4 rounded-2xl border border-[#F2B84B]/25 bg-[#14110F] px-5 py-3.5">
              {hasReviews && avgRating ? (
                <>
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-3xl leading-none font-extrabold text-[#F2B84B]">
                      {avgRating}
                    </span>
                    <span className="font-mono text-xs text-[#7D7369]">/ 5.0</span>
                  </div>
                  <div className="h-8 w-px bg-[#F5EFE6]/10" aria-hidden="true" />
                  <div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= Math.round(Number(avgRating))
                              ? 'fill-[#F2B84B] text-[#F2B84B]'
                              : 'text-[#3A322C]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[#B8ADA0] uppercase">
                      {reviews.length} Visitor {reviews.length === 1 ? 'Review' : 'Reviews'}
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <Star className="h-5 w-5 text-[#F2B84B]" />
                  <div>
                    <p className="font-display text-xl leading-none font-bold text-[#F5EFE6] uppercase">
                      0 Reviews Yet
                    </p>
                    <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-[#B8ADA0] uppercase">
                      100% Real Visitor Feedback
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Category Filter Chips (shown only once real reviews exist) */}
        {hasReviews && (
          <div
            className="mt-8 flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter visitor reviews"
          >
            {FILTER_TAGS.map((tag) => {
              const isActive = activeTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTag(tag)}
                  className={`cursor-pointer rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.1em] uppercase transition-all ${
                    isActive
                      ? 'bg-[#E85D2A] font-semibold text-[#0B0908]'
                      : 'border border-[#F5EFE6]/14 bg-[#14110F] text-[#B8ADA0] hover:border-[#F2B84B]/45 hover:text-[#F5EFE6]'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        )}

        {/* Main 12-Col Layout: 8 Cols Real Visitor Reviews Wall + 4 Cols Interactive Composer */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left 8 Columns: Real Visitor Reviews or Clean Empty State */}
          <div className="lg:col-span-8">
            {loading ? (
              <div className="flex min-h-[320px] items-center justify-center rounded-2xl border border-[#F5EFE6]/10 bg-[#14110F] p-10 text-center">
                <p className="font-mono text-xs tracking-[0.16em] text-[#B8ADA0] uppercase">
                  Loading visitor feedback...
                </p>
              </div>
            ) : !hasReviews ? (
              <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#F5EFE6]/16 bg-[#14110F]/80 p-10 text-center">
                <img
                  src="/assets/images/forkies-logo.png"
                  alt="Forkie's Emblem"
                  className="h-16 w-16 rounded-full object-contain shadow-[0_0_24px_rgba(242,184,75,0.25)] ring-1 ring-[#F2B84B]/40"
                />
                <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#F2B84B]/30 bg-[#F2B84B]/10 px-3.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F2B84B] uppercase">
                  <Sparkles className="h-3 w-3" />
                  <span>Verified Guestbook · Zero Fake Reviews</span>
                </div>
                <h3 className="mt-4 font-display text-3xl font-extrabold tracking-wide text-[#F5EFE6] uppercase sm:text-4xl">
                  Be The First Visitor To Review Forkie&apos;s
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#B8ADA0]">
                  We only publish genuine feedback directly from visitors. Dined in at Balagtas,
                  picked up, or ordered via GrabFood / foodpanda? Share your honest experience using
                  the form and it will appear live right here.
                </p>
              </div>
            ) : visibleReviews.length === 0 ? (
              <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[#F5EFE6]/10 bg-[#14110F] p-8 text-center">
                <p className="font-display text-2xl font-bold text-[#F5EFE6] uppercase">
                  No reviews under &ldquo;{activeTag}&rdquo; yet
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTag('All')}
                  className="mt-3 cursor-pointer font-mono text-xs text-[#F2B84B] underline"
                >
                  Show all {reviews.length} visitor {reviews.length === 1 ? 'review' : 'reviews'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <AnimatePresence mode="popLayout">
                  {visibleReviews.map((review) => (
                    <motion.article
                      layout
                      key={review.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.28 }}
                      className="relative flex flex-col justify-between rounded-2xl border border-[#F5EFE6]/12 bg-[#14110F] p-6 transition-colors hover:border-[#F2B84B]/40"
                    >
                      <div>
                        {/* Stars + Visit Type Badge */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((starIdx) => (
                              <Star
                                key={starIdx}
                                className={`h-3.5 w-3.5 ${
                                  starIdx <= review.rating
                                    ? 'fill-[#F2B84B] text-[#F2B84B]'
                                    : 'text-[#3A322C]'
                                }`}
                              />
                            ))}
                          </div>

                          <span className="rounded-full border border-[#F2B84B]/30 bg-[#F2B84B]/12 px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-[#F2B84B] uppercase">
                            {review.visitType}
                          </span>
                        </div>

                        {/* Quote */}
                        <div className="relative mt-4">
                          <Quote
                            className="mb-2 h-4 w-4 text-[#E85D2A]/55"
                            aria-hidden="true"
                          />
                          <p className="text-sm leading-relaxed text-[#E7DFD5]">
                            &ldquo;{review.comment}&rdquo;
                          </p>
                        </div>
                      </div>

                      {/* Dish Tag + Reviewer Meta */}
                      <div className="mt-5 border-t border-[#F5EFE6]/8 pt-4">
                        <p className="font-mono text-[10px] tracking-[0.12em] text-[#F2B84B] uppercase">
                          Ordered: {review.dishOrdered}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E85D2A]/40 bg-[#E85D2A]/15 font-mono text-[11px] font-bold text-[#F2B84B]">
                              {getInitials(review.author)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#F5EFE6]">
                                {review.author}
                              </p>
                              <p className="truncate text-[11px] text-[#7D7369]">
                                {review.location}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] text-[#7D7369]">
                            {review.dateLabel}
                          </span>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Right 4 Columns: Interactive Live Visitor Feedback Form */}
          <div className="lg:sticky lg:top-24 lg:col-span-4">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#F5EFE6]/12 bg-[#14110F] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.55)]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E85D2A]/15 text-[#E85D2A]">
                  <MessageSquareHeart className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#F2B84B] uppercase">
                    Dined With Us?
                  </p>
                  <h3 className="font-display text-2xl leading-none font-extrabold tracking-wide text-[#F5EFE6] uppercase">
                    Leave Your Feedback
                  </h3>
                </div>
              </div>

              {/* Interactive Star Rating Selector */}
              <div className="mt-5 rounded-xl border border-[#F5EFE6]/10 bg-[#0B0908] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#B8ADA0] uppercase">
                    Your Rating
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-[#F2B84B]">
                    {RATING_LABELS[displayStar]}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      onMouseEnter={() => setHoverRating(n)}
                      onMouseLeave={() => setHoverRating(null)}
                      aria-label={`Rate ${n} out of 5 stars`}
                      className="cursor-pointer p-1 transition-transform hover:scale-115 focus:outline-none"
                    >
                      <Star
                        className={`h-6 w-6 transition-colors ${
                          n <= displayStar
                            ? 'fill-[#F2B84B] text-[#F2B84B]'
                            : 'text-[#3A322C]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Area */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div>
                  <label
                    htmlFor="fb-author"
                    className="mb-1.5 block font-mono text-[10px] tracking-[0.15em] text-[#B8ADA0] uppercase"
                  >
                    Your Name
                  </label>
                  <input
                    id="fb-author"
                    type="text"
                    required
                    maxLength={40}
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g., Juan D."
                    className="w-full rounded-lg border border-[#F5EFE6]/14 bg-[#0B0908] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder-[#615850] focus:border-[#E85D2A] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="fb-location"
                    className="mb-1.5 block font-mono text-[10px] tracking-[0.15em] text-[#B8ADA0] uppercase"
                  >
                    Area / Barangay
                  </label>
                  <input
                    id="fb-location"
                    type="text"
                    maxLength={45}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Brgy. Balagtas, Batangas City"
                    className="w-full rounded-lg border border-[#F5EFE6]/14 bg-[#0B0908] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder-[#615850] focus:border-[#E85D2A] focus:outline-none"
                  />
                </div>
              </div>

              {/* Dish Selector & Visit Type */}
              <div className="mt-3.5">
                <label
                  htmlFor="fb-dish"
                  className="mb-1.5 block font-mono text-[10px] tracking-[0.15em] text-[#B8ADA0] uppercase"
                >
                  Favorite Dish Ordered
                </label>
                <select
                  id="fb-dish"
                  value={selectedDishIdx}
                  onChange={(e) => setSelectedDishIdx(Number(e.target.value))}
                  className="w-full cursor-pointer rounded-lg border border-[#F5EFE6]/14 bg-[#0B0908] px-3 py-2.5 text-sm text-[#F5EFE6] focus:border-[#E85D2A] focus:outline-none"
                >
                  {FEEDBACK_DISH_OPTIONS.map((opt, idx) => (
                    <option key={opt.label} value={idx} className="bg-[#14110F] text-[#F5EFE6]">
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-3.5">
                <span className="mb-1.5 block font-mono text-[10px] tracking-[0.15em] text-[#B8ADA0] uppercase">
                  How Did You Order?
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Dine-In', 'Pick-Up', 'Delivery'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setVisitType(type)}
                      className={`cursor-pointer rounded-lg py-2 font-mono text-[11px] uppercase transition-colors ${
                        visitType === type
                          ? 'bg-[#F2B84B] font-semibold text-[#0B0908]'
                          : 'border border-[#F5EFE6]/14 bg-[#0B0908] text-[#B8ADA0] hover:text-[#F5EFE6]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Review Textarea */}
              <div className="mt-3.5">
                <label
                  htmlFor="fb-comment"
                  className="mb-1.5 block font-mono text-[10px] tracking-[0.15em] text-[#B8ADA0] uppercase"
                >
                  Your Feedback
                </label>
                <textarea
                  id="fb-comment"
                  required
                  rows={3}
                  maxLength={320}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell fellow Batangueños what you loved most..."
                  className="w-full resize-none rounded-lg border border-[#F5EFE6]/14 bg-[#0B0908] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder-[#615850] focus:border-[#E85D2A] focus:outline-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#E85D2A] px-5 py-3 text-xs font-semibold tracking-[0.14em] text-[#0B0908] uppercase shadow-[0_8px_24px_rgba(232,93,42,0.35)] transition-all hover:bg-[#FF7438] active:scale-[0.98] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{submitting ? 'Posting...' : 'Post Customer Feedback'}</span>
              </button>

              {justSubmitted && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 flex items-center gap-2 rounded-lg border border-[#F2B84B]/40 bg-[#F2B84B]/12 px-3 py-2 text-xs text-[#F2B84B]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Thank you! Your review is now live on the site.</span>
                </motion.div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
