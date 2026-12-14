import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  AnimatePresence,
} from 'framer-motion';
import { ArrowRight, Plus, Flame, Sparkles } from 'lucide-react';
import { HERO_BURGER_LAYERS, FORKIES_INFO, type BurgerLayerHotspot } from '../data/menu';

interface HeroBurgerStageProps {
  onAddHeroBurger: () => void;
  onOpenDelivery: () => void;
}

export function HeroBurgerStage({ onAddHeroBurger, onOpenDelivery }: HeroBurgerStageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeLayer, setActiveLayer] = useState<BurgerLayerHotspot>(HERO_BURGER_LAYERS[3]);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Ensure muted autoplay reliably starts in every Chromium/Safari build
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  // Smooth cursor-reactive 3D tilt for the single hero object
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const springX = useSpring(pointerX, { stiffness: 120, damping: 20, mass: 0.5 });
  const springY = useSpring(pointerY, { stiffness: 120, damping: 20, mass: 0.5 });

  const rotateY = useTransform(springX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [7, -7]);
  const glowShiftX = useTransform(springX, [-0.5, 0.5], [-26, 26]);
  const glowShiftY = useTransform(springY, [-0.5, 0.5], [-20, 20]);

  // Subtle scroll choreography so the hero object glides with depth
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const burgerScrollY = useTransform(scrollYProgress, [0, 1], [0, -44]);
  const burgerScrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(normX);
    pointerY.set(normY);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const handleQuickAdd = () => {
    onAddHeroBurger();
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  const rightLayers = HERO_BURGER_LAYERS.filter((l) => l.side === 'right');

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-[#0B0908] pt-24 pb-16 lg:pt-20 lg:pb-12"
    >
      {/* Step 4 Agent-Generated Looping Ambient Ember Video Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          poster="/assets/videos/hero-ambient-poster.jpg"
          className="h-full w-full object-cover opacity-85"
        >
          <source src="/assets/videos/hero-ambient-embers.webm" type="video/webm" />
          <source src="/assets/videos/hero-ambient-embers.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0908] via-[#0B0908]/55 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0908] via-transparent to-[#0B0908]/70" />
        <div className="film-grain absolute inset-0 opacity-60" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:gap-4">
        {/* Left Column — Editorial Headline & Actions (first on mobile too for immediate brand clarity) */}
        <div className="flex flex-col items-start lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-4 inline-flex items-center gap-3"
          >
            <span className="h-[2px] w-8 bg-[#E85D2A]" />
            <span className="font-mono text-xs font-medium tracking-[0.22em] text-[#F2B84B] uppercase">
              Elevated Comfort Food · Balagtas, Batangas City
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-display text-[3rem] leading-[0.92] font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-[4rem] lg:text-[3.75rem] xl:text-[4.45rem]"
          >
            <span className="block lg:whitespace-nowrap">Heavy-Pan Angus.</span>
            <span className="block lg:whitespace-nowrap">
              <span className="text-[#F5EFE6]">Batangas </span>
              <span className="inline-block bg-gradient-to-r from-[#F5EFE6] via-[#F2B84B] to-[#E85D2A] bg-clip-text pr-1.5 text-transparent">
                Late Night.
              </span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="mt-5 max-w-lg text-base leading-relaxed text-[#B8ADA0] sm:text-lg"
          >
            Signature steaks, heavy-pan Angus burgers, 6-flavor wings, rice plates &amp; pasta
            seared to order along National Road, Brgy. Balagtas.{' '}
            <span className="font-medium text-[#F5EFE6]">{FORKIES_INFO.hoursShort} daily.</span>
          </motion.p>

          {/* Primary & Secondary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24 }}
            className="mt-7 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#menu"
              className="group inline-flex items-center gap-2.5 rounded-lg bg-[#E85D2A] px-6 py-3.5 text-sm font-semibold tracking-wide text-[#0B0908] shadow-[0_8px_32px_rgba(232,93,42,0.38)] transition-all hover:bg-[#FF7438] active:scale-[0.98]"
            >
              <span>Explore Menu</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>

            <button
              type="button"
              onClick={onOpenDelivery}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F5EFE6]/18 bg-[#14110F]/80 px-5 py-3.5 text-sm font-medium text-[#F5EFE6] backdrop-blur-sm transition-all hover:border-[#F2B84B]/50 hover:bg-[#1D1815]"
            >
              <span>GrabFood / foodpanda</span>
            </button>
          </motion.div>

          {/* Editorial Signature Micro-Card */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.36 }}
            className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#F5EFE6]/10 pt-5 font-mono text-[11px] tracking-[0.15em] text-[#7D7369] uppercase"
          >
            <span>BATANGAS CITY, PH</span>
            <span className="text-[#E85D2A]">•</span>
            <span>{FORKIES_INFO.phone}</span>
            <span className="text-[#E85D2A]">•</span>
            <span>{FORKIES_INFO.socialHandle.toUpperCase()}</span>
          </motion.div>
        </div>

        {/* Right Column — STEP 2: ONE HERO OBJECT DONE PROPERLY */}
        <div className="lg:col-span-6">
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            className="relative mx-auto flex w-full max-w-[640px] flex-col items-center lg:max-w-none"
            style={{ perspective: 1100 }}
          >
            {/* Cursor-tracking warm sear radial halo */}
            <motion.div
              style={{ x: glowShiftX, y: glowShiftY }}
              className="pointer-events-none absolute top-[44%] left-[44%] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(232,93,42,0.34)_0%,rgba(242,184,75,0.12)_42%,transparent_72%)] blur-2xl sm:h-[440px] sm:w-[440px]"
              aria-hidden="true"
            />

            {/* Interactive 3D Tilting Burger Container + Clean External Callout Gutter */}
            <motion.div
              style={{
                rotateX,
                rotateY,
                y: burgerScrollY,
                scale: burgerScrollScale,
                transformStyle: 'preserve-3d',
              }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[600px] sm:pr-36"
            >
              <div className="relative mx-auto aspect-square w-full max-w-[440px] sm:mx-0">
                {/* Single Bespoke Studio Hero Object — circular feathered mask eliminates any square edge */}
                <img
                  src="/assets/images/hero-angus-burger.jpg?v=2"
                  alt="Forkie's Signature Heavy-Pan Angus Beef Cheese Burger"
                  className="hero-burger-mask h-full w-full select-none object-contain"
                  draggable={false}
                />

                {/* Desktop Architectural SVG Hairline Callouts extending cleanly into right gutter */}
                <svg
                  viewBox="0 0 132 100"
                  className="pointer-events-none absolute inset-y-0 left-0 hidden h-full w-[132%] overflow-visible sm:block"
                  aria-hidden="true"
                >
                  {rightLayers.map((layer) => {
                    const isActive = activeLayer.id === layer.id;
                    return (
                      <g key={layer.id}>
                        <polyline
                          points={`${layer.dotX},${layer.dotY} 88,${layer.cardOffsetY} 99,${layer.cardOffsetY}`}
                          fill="none"
                          stroke={isActive ? '#F2B84B' : 'rgba(245, 239, 230, 0.34)'}
                          strokeWidth={isActive ? '0.5' : '0.28'}
                          className="transition-all duration-300"
                        />
                        <circle
                          cx="99"
                          cy={layer.cardOffsetY}
                          r={isActive ? '0.85' : '0.5'}
                          fill={isActive ? '#F2B84B' : 'rgba(245, 239, 230, 0.45)'}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* Interactive Glowing Hotspot Dots on the Burger */}
                {HERO_BURGER_LAYERS.map((layer) => {
                  const isActive = activeLayer.id === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayer(layer)}
                      onMouseEnter={() => setActiveLayer(layer)}
                      style={{ left: `${layer.dotX}%`, top: `${layer.dotY}%` }}
                      aria-label={`Inspect ${layer.label}`}
                      className="group absolute z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer p-2 focus:outline-none"
                    >
                      <span
                        className={`block h-3 w-3 rounded-full border transition-all duration-300 ${
                          isActive
                            ? 'scale-125 border-[#F2B84B] bg-[#E85D2A] shadow-[0_0_16px_#E85D2A]'
                            : 'border-[#F5EFE6]/75 bg-[#0B0908]/85 group-hover:scale-110 group-hover:border-[#F2B84B]'
                        }`}
                      />
                      {isActive && (
                        <span className="pointer-events-none absolute inset-1.5 animate-ping rounded-full bg-[#F2B84B]/45" />
                      )}
                    </button>
                  );
                })}

                {/* Right-Gutter Editorial Labels — zero overlap with burger or lines */}
                {rightLayers.map((layer) => {
                  const isActive = activeLayer.id === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayer(layer)}
                      onMouseEnter={() => setActiveLayer(layer)}
                      style={{ top: `${layer.cardOffsetY}%`, left: '101%' }}
                      className={`absolute z-20 hidden -translate-y-1/2 cursor-pointer rounded-md px-2.5 py-1 text-left font-mono text-[11px] tracking-wider whitespace-nowrap transition-all sm:block ${
                        isActive
                          ? 'bg-[#14110F]/95 font-semibold text-[#F2B84B] shadow-lg ring-1 ring-[#F2B84B]/45'
                          : 'bg-[#0B0908]/70 text-[#B8ADA0]/90 hover:text-[#F5EFE6]'
                      }`}
                    >
                      {layer.label}
                    </button>
                  );
                })}
              </div>
            </motion.div>

            {/* Active Layer Inspector + Quick Add Bar */}
            <div className="relative z-20 -mt-2 w-full max-w-[560px] rounded-xl border border-[#F5EFE6]/12 bg-[#14110F]/92 p-4 backdrop-blur-md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[#E85D2A] uppercase">
                    <Flame className="h-3.5 w-3.5 shrink-0" />
                    <span>Anatomy · Premium Cheese Burger</span>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeLayer.id}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="mt-1"
                    >
                      <p className="text-sm font-semibold text-[#F5EFE6]">{activeLayer.label}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#B8ADA0]">
                        {activeLayer.detail}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#F5EFE6]/10 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                  <span className="font-mono text-sm font-semibold text-[#F2B84B]">₱358</span>
                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      addedFeedback
                        ? 'bg-[#F2B84B] text-[#0B0908]'
                        : 'border border-[#E85D2A]/60 bg-[#E85D2A]/15 text-[#F5EFE6] hover:bg-[#E85D2A] hover:text-[#0B0908]'
                    }`}
                  >
                    {addedFeedback ? (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Added</span>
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

              {/* Clean noun-based layer switcher pills */}
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#F5EFE6]/8 pt-3">
                {HERO_BURGER_LAYERS.map((layer) => {
                  const isActive = activeLayer.id === layer.id;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      onClick={() => setActiveLayer(layer)}
                      className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] tracking-wide uppercase transition-colors ${
                        isActive
                          ? 'bg-[#E85D2A] font-semibold text-[#0B0908]'
                          : 'bg-[#1D1815] text-[#B8ADA0] hover:text-[#F5EFE6]'
                      }`}
                    >
                      {layer.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
