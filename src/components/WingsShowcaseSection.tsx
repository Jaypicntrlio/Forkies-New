import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check } from 'lucide-react';
import { WING_FLAVORS, type WingFlavor } from '../data/menu';

interface WingsShowcaseSectionProps {
  onAddWings: (flavor: WingFlavor) => void;
}

export function WingsShowcaseSection({ onAddWings }: WingsShowcaseSectionProps) {
  const [selected, setSelected] = useState<WingFlavor>(WING_FLAVORS[0]);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleAdd = () => {
    onAddWings(selected);
    setJustAddedId(selected.id);
    window.setTimeout(() => setJustAddedId(null), 1300);
  };

  const meters = [
    { label: 'HEAT', value: selected.heat, barColor: '#E85D2A', textColor: '#E85D2A' },
    { label: 'SWEET', value: selected.sweet, barColor: '#E89B2A', textColor: '#F2B84B' },
    { label: 'SAVORY', value: selected.savory, barColor: '#E6C26E', textColor: '#E6C26E' },
  ];

  return (
    <section
      id="wings"
      className="relative overflow-hidden border-y border-[#F5EFE6]/8 bg-[#110E0C] py-20 lg:py-28"
    >
      {/* Subtle dynamic flavor-matched ambient glow behind right photograph */}
      <div
        className="pointer-events-none absolute top-1/2 right-[-8%] h-[520px] w-[520px] -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${selected.accentHex}29 0%, transparent 70%)`,
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Title, 7 Glaze Pills, Intensity Meters & Quick Add (faithful to Blueprint #3) */}
          <div className="lg:col-span-6">
            <div className="mb-4 inline-flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#E85D2A]" />
              <span className="font-mono text-xs tracking-[0.2em] text-[#B8ADA0] uppercase">
                Signature Flavors
              </span>
            </div>

            <h2 className="font-display text-5xl leading-[0.92] font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-6xl">
              Six Glazes.
              <br />
              Zero Compromise.
            </h2>

            {/* 6 Official Glaze Selector Pills */}
            <div
              className="mt-7 flex flex-wrap gap-2.5"
              role="tablist"
              aria-label="Forkie's 6 Official Chicken Wing Flavors"
            >
              {WING_FLAVORS.map((flavor) => {
                const isActive = flavor.id === selected.id;
                return (
                  <button
                    key={flavor.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelected(flavor)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-medium tracking-[0.1em] uppercase transition-all ${
                      isActive
                        ? 'bg-[#E85D2A] font-semibold text-[#0B0908] shadow-[0_0_24px_rgba(232,93,42,0.42)]'
                        : 'border border-[#F5EFE6]/16 bg-[#171310] text-[#B8ADA0] hover:border-[#F2B84B]/45 hover:text-[#F5EFE6]'
                    }`}
                  >
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#0B0908]" />}
                    <span>{flavor.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Glaze Editorial Notes */}
            <div className="mt-7 min-h-[84px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-bold text-[#F5EFE6]">{selected.tagline}</h3>
                    {selected.badge && (
                      <span className="rounded-full border border-[#F2B84B]/35 bg-[#F2B84B]/12 px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-[#F2B84B] uppercase">
                        {selected.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#B8ADA0]">
                    {selected.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Graduated Flavor Intensity Bars */}
            <div className="mt-6 space-y-3.5">
              {meters.map((meter) => (
                <div key={meter.label} className="grid grid-cols-[64px_1fr_42px] items-center gap-3">
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[#B8ADA0]">
                    {meter.label}
                  </span>
                  <div className="h-2 overflow-hidden rounded-full bg-[#241E1A]">
                    <motion.div
                      initial={false}
                      animate={{ width: `${meter.value}%` }}
                      transition={{ type: 'spring', stiffness: 130, damping: 20 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: meter.barColor }}
                    />
                  </div>
                  <span
                    className="text-right font-mono text-xs font-medium"
                    style={{ color: meter.textColor }}
                  >
                    {meter.value}%
                  </span>
                </div>
              ))}
            </div>

            {/* Footer Price & Add-to-Order Strip */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5EFE6]/10 pt-5">
              <div className="font-mono text-xs tracking-[0.14em] text-[#B8ADA0] uppercase">
                <span className="font-semibold text-[#F5EFE6]">6 PCS</span>
                <span className="mx-2 text-[#E85D2A]">·</span>
                <span className="font-semibold text-[#F2B84B]">₱{selected.price6pc}</span>
                <span className="mx-2 text-[#7D7369]">·</span>
                <span>BAR BITES BESTSELLER</span>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-semibold tracking-[0.14em] uppercase transition-all ${
                  justAddedId === selected.id
                    ? 'bg-[#F2B84B] text-[#0B0908]'
                    : 'border border-[#F5EFE6]/25 bg-[#171310] text-[#F5EFE6] hover:border-[#E85D2A] hover:bg-[#E85D2A] hover:text-[#0B0908]'
                }`}
              >
                {justAddedId === selected.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Added 6pcs</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add to Order</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Moody Slate Wings Studio Frame */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#F5EFE6]/12 bg-[#14110F] shadow-[0_28px_80px_rgba(0,0,0,0.7)]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={selected.image + selected.id}
                  src={selected.image}
                  alt={`Forkie's ${selected.name} Crispy Chicken Wings served with cucumber sticks and creamy ranch`}
                  initial={{ opacity: 0.45, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.45, scale: 0.99 }}
                  transition={{ duration: 0.35 }}
                  className="aspect-[4/3] w-full object-cover"
                />
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0908]/75 via-transparent to-transparent" />

              <div className="absolute right-5 bottom-4 left-5 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.16em] text-[#F2B84B] uppercase">
                    Tossed Piping Hot to Order
                  </p>
                  <p className="font-display text-2xl font-bold tracking-wide text-[#F5EFE6] uppercase">
                    {selected.name}
                  </p>
                </div>
                <span className="rounded-full border border-[#F5EFE6]/20 bg-[#0B0908]/75 px-3 py-1 font-mono text-[11px] text-[#F5EFE6] backdrop-blur-sm">
                  + Cool Ranch &amp; Cucumber
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
