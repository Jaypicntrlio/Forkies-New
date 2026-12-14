import { useState, useEffect } from 'react';
import { UtensilsCrossed, ArrowUpRight, Menu, X } from 'lucide-react';
import { FORKIES_INFO } from '../data/menu';

interface NavbarProps {
  trayCount: number;
  onOpenTray: () => void;
}

const NAV_LINKS = [
  { label: 'CRAFT', href: '#craft' },
  { label: 'WINGS', href: '#wings' },
  { label: 'MENU', href: '#menu' },
  { label: 'REEL', href: '#reel' },
  { label: 'REVIEWS', href: '#feedback' },
  { label: 'VISIT', href: '#visit' },
];

export function Navbar({ trayCount, onOpenTray }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#F5EFE6]/10 bg-[#0B0908]/90 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-[#0B0908]/85 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        {/* Official Forkie's Logo Emblem + Wordmark */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-3 focus:outline-none"
          aria-label="Forkie's Home"
        >
          <img
            src="/assets/images/forkies-logo.png"
            alt="Forkie's Official Emblem"
            className="h-10 w-10 shrink-0 rounded-full object-contain shadow-[0_0_18px_rgba(242,184,75,0.28)] ring-1 ring-[#F2B84B]/45 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <span className="font-display text-2xl leading-none font-extrabold tracking-tight whitespace-nowrap text-[#F5EFE6] transition-colors group-hover:text-white sm:text-3xl">
                {FORKIES_INFO.brand}
              </span>
              <span
                className="mb-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E85D2A] shadow-[0_0_10px_#E85D2A]"
                aria-hidden="true"
              />
            </div>
            <span className="hidden font-mono text-[9px] tracking-[0.22em] whitespace-nowrap text-[#B8ADA0] uppercase sm:block">
              {FORKIES_INFO.tagline}
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav
          className="hidden items-center gap-5 lg:flex xl:gap-8"
          aria-label="Primary Navigation"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-medium tracking-[0.18em] whitespace-nowrap text-[#B8ADA0] transition-colors hover:text-[#F5EFE6] xl:tracking-[0.2em]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right Status + Order Action */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-[#E85D2A]/40 bg-[#E85D2A]/10 px-3 py-1.5 whitespace-nowrap sm:flex xl:px-3.5">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F2B84B] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F2B84B]" />
            </span>
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] whitespace-nowrap text-[#F2B84B]">
              OPEN TIL 2 AM
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenTray}
            aria-label={trayCount > 0 ? `Open your Order (${trayCount} items)` : 'Open Order'}
            className="group relative inline-flex shrink-0 cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border border-[#F2B84B]/60 bg-gradient-to-r from-[#E85D2A] via-[#F26D32] to-[#F2B84B] py-1.5 pr-4 pl-1.5 text-xs font-extrabold tracking-[0.16em] whitespace-nowrap text-[#0B0908] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_28px_rgba(232,93,42,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_12px_34px_rgba(242,184,75,0.45)] active:translate-y-0 active:scale-[0.98]"
          >
            {/* Subtle sweeping light sheen on hover */}
            <span
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
              aria-hidden="true"
            />

            {/* Recessed dark Forkie's emblem icon chip */}
            <span className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0908] text-[#F2B84B] shadow-inner transition-transform duration-300 group-hover:rotate-12">
              <UtensilsCrossed className="h-3.5 w-3.5" strokeWidth={2.2} />
            </span>

            <span className="relative z-10 font-display text-base leading-none tracking-[0.12em]">
              Order
            </span>

            {trayCount > 0 ? (
              <span className="relative z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#0B0908] px-1.5 font-mono text-[11px] font-bold text-[#F2B84B]">
                {trayCount}
              </span>
            ) : (
              <ArrowUpRight
                className="relative z-10 -ml-1 h-3.5 w-3.5 text-[#0B0908]/85 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={2.5}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#F5EFE6]/15 text-[#F5EFE6] lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-b border-[#F5EFE6]/10 bg-[#14110F]/95 px-5 py-4 backdrop-blur-md lg:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-sm font-medium tracking-[0.18em] text-[#F5EFE6]"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-1 flex items-center gap-2 border-t border-[#F5EFE6]/10 pt-3 font-mono text-xs text-[#F2B84B]">
              <span className="h-2 w-2 rounded-full bg-[#F2B84B]" />
              <span>DAILY · {FORKIES_INFO.hours} · BALAGTAS</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
