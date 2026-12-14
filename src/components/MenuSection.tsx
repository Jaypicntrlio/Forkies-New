import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Check,
  Flame,
  Star,
  FileImage,
  Maximize2,
  Download,
  X,
  Phone,
  Sparkles,
} from 'lucide-react';
import {
  FEATURED_DISHES,
  FULL_MENU_CATEGORIES,
  OFFICIAL_FULL_MENU,
  STEAK_SIDES,
  FORKIES_INFO,
  type FullMenuCategory,
} from '../data/menu';

interface AddableMenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
}

interface MenuSectionProps {
  onAddMenuItem: (item: AddableMenuItem) => void;
}

export function MenuSection({ onAddMenuItem }: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<FullMenuCategory>('Signature Steaks');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [sheetModalOpen, setSheetModalOpen] = useState(false);

  const categoryItems = OFFICIAL_FULL_MENU.filter((item) => item.category === activeCategory);

  const handleAdd = (item: AddableMenuItem) => {
    onAddMenuItem(item);
    setAddedId(item.id);
    window.setTimeout(() => setAddedId((cur) => (cur === item.id ? null : cur)), 1100);
  };

  // Group items when subGroups exist (e.g. Appetizers -> Sharing Plates / Bar Bites, Drinks -> Specials / Refreshers / Coffee / Beer)
  const groupedItems = categoryItems.reduce<Record<string, typeof categoryItems>>((acc, item) => {
    const key = item.subGroup || 'Menu Selection';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <section id="menu" className="relative bg-[#0B0908] py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Part 1: Visual Kitchen Highlights */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#E85D2A]" />
              <span className="font-mono text-xs tracking-[0.2em] text-[#B8ADA0] uppercase">
                Forkie&apos;s Full Menu · Elevated Comfort Food
              </span>
            </div>
            <h2 className="font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-6xl">
              Kitchen Highlights
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setSheetModalOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F2B84B]/45 bg-[#F2B84B]/10 px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.12em] text-[#F2B84B] uppercase transition-all hover:bg-[#F2B84B] hover:text-[#0B0908]"
            >
              <FileImage className="h-4 w-4" />
              <span>View Official Menu Sheet</span>
            </button>
            <a
              href={FORKIES_INFO.phoneHref}
              className="inline-flex items-center gap-2 rounded-lg border border-[#F5EFE6]/16 bg-[#14110F] px-4 py-2.5 font-mono text-xs tracking-[0.12em] text-[#F5EFE6] uppercase transition-colors hover:border-[#E85D2A]"
            >
              <Phone className="h-3.5 w-3.5 text-[#E85D2A]" />
              <span>{FORKIES_INFO.phone}</span>
            </a>
          </div>
        </div>

        {/* 4-Column Featured Visual Dish Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_DISHES.map((item) => {
            const activeVariant = item.variants?.length
              ? item.variants.find((v) => v.id === selectedVariants[item.id]) ?? item.variants[0]
              : undefined;
            const addTargetId = activeVariant ? `${item.id}-${activeVariant.id}` : item.id;
            const addTargetName = activeVariant ? `${item.name} (${activeVariant.label})` : item.name;
            const isJustAdded = addedId === addTargetId;
            return (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#F5EFE6]/10 bg-[#14110F] transition-all duration-300 hover:-translate-y-1 hover:border-[#E85D2A]/45 hover:shadow-[0_18px_48px_rgba(0,0,0,0.65)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#0B0908]">
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110F] via-transparent to-transparent opacity-80" />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    {item.badge && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#F5EFE6]/15 bg-[#0B0908]/85 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#F2B84B] uppercase backdrop-blur-sm">
                        <Star className="h-2.5 w-2.5 fill-[#F2B84B] text-[#F2B84B]" />
                        {item.badge}
                      </span>
                    )}
                    {item.spicy && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E85D2A] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#0B0908] uppercase">
                        <Flame className="h-2.5 w-2.5" />
                        Hot
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-2xl leading-tight font-bold tracking-wide text-[#F5EFE6] uppercase">
                      {item.name}
                    </h3>
                    <span className="shrink-0 font-mono text-sm font-semibold text-[#F2B84B]">
                      {item.priceDisplay}
                    </span>
                  </div>

                  <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[#B8ADA0]">
                    {item.description}
                  </p>

                  {item.variants && item.variants.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={`Choose ${item.name} style`}>
                      {item.variants.map((variant) => {
                        const isSelected = activeVariant?.id === variant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() =>
                              setSelectedVariants((prev) => ({ ...prev, [item.id]: variant.id }))
                            }
                            aria-pressed={isSelected}
                            className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.06em] uppercase transition-colors ${
                              isSelected
                                ? 'bg-[#E85D2A] font-semibold text-[#0B0908]'
                                : 'border border-[#F5EFE6]/14 bg-[#1D1815] text-[#B8ADA0] hover:border-[#F2B84B]/45 hover:text-[#F5EFE6]'
                            }`}
                          >
                            {variant.label}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-5 flex items-center justify-between border-t border-[#F5EFE6]/8 pt-4">
                    <span className="font-mono text-[10px] tracking-[0.12em] text-[#7D7369] uppercase">
                      {item.category}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleAdd({
                          id: addTargetId,
                          name: addTargetName,
                          price: item.price,
                          image: item.image,
                        })
                      }
                      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold tracking-wider uppercase transition-all ${
                        isJustAdded
                          ? 'bg-[#F2B84B] text-[#0B0908]'
                          : 'border border-[#F5EFE6]/18 bg-[#1D1815] text-[#F5EFE6] hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0908]'
                      }`}
                    >
                      {isJustAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Part 2: Complete 11-Category Official Menu Explorer + Uploaded Menu Image Board */}
        <div
          id="full-menu"
          className="mt-20 rounded-3xl border border-[#F5EFE6]/12 bg-[#110E0C] p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left 8 Columns: Interactive 11-Category Menu Explorer */}
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.2em] text-[#E85D2A] uppercase">
                    Complete Lineup · 11 Categories
                  </p>
                  <h3 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-5xl">
                    Browse The Full Menu
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F2B84B]/30 bg-[#F2B84B]/10 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F2B84B] uppercase">
                  <Star className="h-3 w-3 fill-[#F2B84B] text-[#F2B84B]" />
                  <span>Star = House Bestseller</span>
                </span>
              </div>

              {/* 11 Category Tabs */}
              <div
                className="mt-6 flex flex-wrap gap-2"
                role="tablist"
                aria-label="Official Forkie's Full Menu Categories"
              >
                {FULL_MENU_CATEGORIES.map((category) => {
                  const isActive = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(category)}
                      className={`relative cursor-pointer rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.06em] uppercase transition-colors ${
                        isActive
                          ? 'font-semibold text-[#0B0908]'
                          : 'border border-[#F5EFE6]/12 bg-[#171310] text-[#B8ADA0] hover:border-[#F2B84B]/45 hover:text-[#F5EFE6]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="full-menu-tab-pill"
                          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-[#E85D2A]"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Category Dish List */}
              <div className="mt-7 space-y-6">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCategory}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-6"
                  >
                    {activeCategory === 'Signature Steaks' && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E85D2A]/35 bg-gradient-to-r from-[#E85D2A]/18 via-[#1A1310] to-[#171310] px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <Sparkles className="h-4 w-4 shrink-0 text-[#F2B84B]" />
                          <p className="text-xs text-[#F5EFE6]">
                            <strong className="font-semibold text-[#F2B84B] uppercase">
                              Premium Steak Cuts:
                            </strong>{' '}
                            Ask our staff for today&apos;s available premium steak cuts.
                          </p>
                        </div>
                        <span className="font-mono text-[10px] tracking-[0.14em] text-[#B8ADA0] uppercase">
                          Pick-Up &amp; Delivery
                        </span>
                      </div>
                    )}

                    {Object.entries(groupedItems).map(([groupName, items]) => (
                      <div key={groupName}>
                        {Object.keys(groupedItems).length > 1 && (
                          <h4 className="mb-3 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#F2B84B] uppercase">
                            {groupName}
                          </h4>
                        )}

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {items.map((item) => {
                            const isJustAdded = addedId === item.id;
                            return (
                              <div
                                key={item.id}
                                className="flex items-center justify-between gap-3 rounded-xl border border-[#F5EFE6]/10 bg-[#171310] px-4 py-3.5 transition-colors hover:border-[#E85D2A]/40"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5">
                                    {item.bestseller && (
                                      <Star
                                        className="h-3.5 w-3.5 shrink-0 fill-[#F2B84B] text-[#F2B84B]"
                                        aria-label="House Bestseller"
                                      />
                                    )}
                                    {item.spicy && (
                                      <Flame
                                        className="h-3.5 w-3.5 shrink-0 text-[#E85D2A]"
                                        aria-label="Spicy"
                                      />
                                    )}
                                    <p className="truncate text-sm font-semibold text-[#F5EFE6]">
                                      {item.name}
                                    </p>
                                  </div>
                                  {item.note && (
                                    <p className="mt-0.5 line-clamp-2 text-[11px] text-[#7D7369]">
                                      {item.note}
                                    </p>
                                  )}
                                </div>

                                <div className="flex shrink-0 items-center gap-2.5">
                                  <span className="font-mono text-xs font-semibold text-[#F2B84B]">
                                    {item.priceDisplay}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleAdd({
                                        id: item.id,
                                        name: item.name,
                                        price: item.price,
                                        image: item.image || '/assets/images/hero-angus-burger.jpg?v=2',
                                      })
                                    }
                                    aria-label={`Add ${item.name} to Order Tray`}
                                    className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-all ${
                                      isJustAdded
                                        ? 'bg-[#F2B84B] text-[#0B0908]'
                                        : 'border border-[#F5EFE6]/16 bg-[#0B0908] text-[#F5EFE6] hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0908]'
                                    }`}
                                  >
                                    {isJustAdded ? (
                                      <Check className="h-3.5 w-3.5" />
                                    ) : (
                                      <Plus className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    {activeCategory === 'Signature Steaks' && (
                      <div className="rounded-xl border border-[#F5EFE6]/10 bg-[#14110F] p-4">
                        <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#B8ADA0] uppercase">
                          Steak Sides &amp; Add-Ons
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {STEAK_SIDES.map((side) => (
                            <button
                              key={side.name}
                              type="button"
                              onClick={() =>
                                handleAdd({
                                  id: `side-${side.name.toLowerCase().replace(/\s+/g, '-')}`,
                                  name: `${side.name} (Side)`,
                                  price: side.price,
                                  image: '/assets/images/angus-ribeye-steak.jpg?v=2',
                                })
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#F5EFE6]/14 bg-[#1B1613] px-3 py-1 font-mono text-[11px] text-[#F5EFE6] transition-colors hover:border-[#E85D2A] hover:text-[#F2B84B]"
                            >
                              <span>{side.name}</span>
                              <span className="text-[#F2B84B]">₱{side.price}</span>
                              <Plus className="h-3 w-3 text-[#E85D2A]" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right 4 Columns: Embedded Official Uploaded Menu Picture Card */}
            <div className="flex flex-col lg:col-span-4">
              <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-[#F2B84B]/28 bg-[#171310] p-4 shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] text-[#F2B84B] uppercase">
                      Official Menu Board
                    </p>
                    <h4 className="font-display text-2xl font-bold tracking-wide text-[#F5EFE6] uppercase">
                      Forkie&apos;s Full Menu
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSheetModalOpen(true)}
                    aria-label="Zoom official Forkie's full menu sheet"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F5EFE6]/16 bg-[#0B0908] text-[#F5EFE6] transition-colors hover:border-[#F2B84B] hover:text-[#F2B84B]"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Clickable Official Menu Image Uploaded by the User */}
                <button
                  type="button"
                  onClick={() => setSheetModalOpen(true)}
                  className="group relative flex-1 cursor-pointer overflow-hidden rounded-xl border border-[#F5EFE6]/12 bg-[#0B0908] focus:outline-none focus:ring-2 focus:ring-[#F2B84B]"
                >
                  <img
                    src="/assets/images/forkies-full-menu.jpg?v=2"
                    alt="Official Forkie's Full Menu — Elevated Comfort Food with prices across all 11 categories"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-t from-[#0B0908]/95 via-[#0B0908]/60 to-transparent pt-10 pb-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#E85D2A] px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-[#0B0908] uppercase shadow-lg transition-transform group-hover:scale-105">
                      <Maximize2 className="h-3.5 w-3.5" />
                      <span>Tap To Zoom Full Menu</span>
                    </span>
                  </div>
                </button>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <a
                    href="/assets/images/forkies-full-menu.jpg"
                    download="Forkies-Full-Menu.jpg"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#F5EFE6]/16 bg-[#0B0908] px-3 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[#F5EFE6] uppercase transition-colors hover:border-[#F2B84B]/50 hover:text-[#F2B84B]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Save Menu Image</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen Zoom Lightbox Modal for the Official Menu Sheet */}
      <AnimatePresence>
        {sheetModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSheetModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Official Forkie's Full Menu Sheet"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#F5EFE6]/16 bg-[#14110F] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#F5EFE6]/10 px-5 py-3.5">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#F2B84B] uppercase">
                    Forkie&apos;s · Elevated Comfort Food
                  </p>
                  <p className="font-display text-xl font-bold tracking-wide text-[#F5EFE6] uppercase">
                    Official Full Menu Sheet
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href="/assets/images/forkies-full-menu.jpg"
                    download="Forkies-Full-Menu.jpg"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5EFE6]/18 bg-[#1D1815] px-3 py-1.5 font-mono text-[11px] text-[#F5EFE6] uppercase hover:border-[#F2B84B]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Save</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSheetModalOpen(false)}
                    aria-label="Close Menu Sheet"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#F5EFE6]/18 text-[#B8ADA0] hover:text-[#F5EFE6]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="overflow-y-auto bg-[#0B0908] p-3 sm:p-5">
                <img
                  src="/assets/images/forkies-full-menu.jpg?v=2"
                  alt="Official Forkie's Full Menu Sheet"
                  className="mx-auto w-full max-w-2xl rounded-lg shadow-2xl"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
