import { MapPin, Clock, ExternalLink, Navigation, Phone, Users } from 'lucide-react';
import { FORKIES_INFO } from '../data/menu';

interface LocationFooterProps {
  onOpenTray: () => void;
  visitorCount: number;
}

export function LocationFooter({ onOpenTray, visitorCount }: LocationFooterProps) {
  return (
    <footer
      id="visit"
      className="relative overflow-hidden border-t border-[#F5EFE6]/10 bg-[#0B0908] pt-20 pb-8"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Nighttime Balagtas Storefront Feature Card */}
        <div className="overflow-hidden rounded-2xl border border-[#F5EFE6]/12 bg-[#14110F] shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
          <div className="relative h-64 w-full overflow-hidden sm:h-84 lg:h-[460px]">
            <img
              src="/assets/images/balagtas-diner-night.jpg?v=3"
              alt="Actual dusk/night storefront of Forkie's Batangas City along National Road, Brgy. Balagtas"
              className="h-full w-full object-cover object-[50%_58%]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110F] via-[#14110F]/15 to-transparent" />
            <div className="absolute top-4 left-5 inline-flex items-center gap-2 rounded-full border border-[#F2B84B]/40 bg-[#0B0908]/80 px-3.5 py-1 font-mono text-[11px] tracking-[0.16em] text-[#F2B84B] uppercase backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#F2B84B]" />
              <span>Dine-In · Takeout · Late-Night Delivery</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-4">
                <img
                  src="/assets/images/forkies-logo.png"
                  alt="Forkie's Official Logo"
                  className="h-14 w-14 shrink-0 rounded-full object-contain shadow-[0_0_24px_rgba(242,184,75,0.25)] ring-1 ring-[#F2B84B]/45"
                />
                <div>
                  <p className="font-mono text-xs tracking-[0.2em] text-[#E85D2A] uppercase">
                    Visit Us In Batangas City
                  </p>
                  <h2 className="mt-1 font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-5xl">
                    Balagtas, Batangas City
                  </h2>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#E85D2A]" />
                  <div>
                    <p className="text-sm font-semibold text-[#F5EFE6]">
                      {FORKIES_INFO.addressLine1}
                    </p>
                    <p className="mt-0.5 text-xs text-[#B8ADA0]">{FORKIES_INFO.addressLine2}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#F2B84B]" />
                  <div>
                    <p className="text-sm font-semibold text-[#F5EFE6]">Open Daily</p>
                    <p className="mt-0.5 font-mono text-xs text-[#F2B84B]">
                      {FORKIES_INFO.hours}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#E85D2A]" />
                  <div>
                    <p className="text-sm font-semibold text-[#F5EFE6]">Orders &amp; Events</p>
                    <a
                      href={FORKIES_INFO.phoneHref}
                      className="mt-0.5 block font-mono text-xs text-[#F2B84B] hover:underline"
                    >
                      {FORKIES_INFO.phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Action Buttons */}
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <a
                href={FORKIES_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-[#E85D2A] px-5 py-3 text-xs font-semibold tracking-wider text-[#0B0908] uppercase transition-colors hover:bg-[#FF7438]"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span>Get Directions</span>
              </a>

              <a
                href={FORKIES_INFO.grabFoodUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#F5EFE6]/18 bg-[#1D1815] px-4 py-3 text-xs font-semibold tracking-wider text-[#F5EFE6] uppercase transition-colors hover:border-[#F2B84B]/50"
              >
                <span>GrabFood</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <a
                href={FORKIES_INFO.foodpandaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#F5EFE6]/18 bg-[#1D1815] px-4 py-3 text-xs font-semibold tracking-wider text-[#F5EFE6] uppercase transition-colors hover:border-[#F2B84B]/50"
              >
                <span>foodpanda</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Giant Outlined Editorial Watermark (faithful to Step 1 Storyboard) */}
        <div
          className="pointer-events-none mt-12 overflow-hidden text-center select-none"
          aria-hidden="true"
        >
          <p className="watermark-outline font-display text-[22vw] leading-[0.82] font-extrabold tracking-tight uppercase sm:text-[18vw] lg:text-[14rem]">
            {FORKIES_INFO.brand}
          </p>
        </div>

        {/* Bottom Legal & Nav Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 border-t border-[#F5EFE6]/10 pt-6 font-mono text-[11px] tracking-[0.12em] text-[#7D7369] uppercase sm:flex-row">
          <div className="flex flex-wrap items-center gap-3">
            <p>
              © {new Date().getFullYear()} {FORKIES_INFO.brand} · {FORKIES_INFO.tagline} ·{' '}
              {FORKIES_INFO.socialHandle}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5EFE6]/12 bg-[#14110F] px-2.5 py-0.5 text-[10px] text-[#B8ADA0]">
              <Users className="h-3 w-3 text-[#E85D2A]" />
              <span>
                {visitorCount.toLocaleString()} {visitorCount === 1 ? 'Visitor' : 'Visitors'}
              </span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#top" className="transition-colors hover:text-[#F5EFE6]">
              Top
            </a>
            <a href="#wings" className="transition-colors hover:text-[#F5EFE6]">
              6-Flavor Wings
            </a>
            <a href="#full-menu" className="transition-colors hover:text-[#F5EFE6]">
              Full Menu
            </a>
            <a href="#facebook-feed" className="transition-colors hover:text-[#F5EFE6]">
              FB Photos
            </a>
            <a href="#feedback" className="transition-colors hover:text-[#F5EFE6]">
              Reviews
            </a>
            <button
              type="button"
              onClick={onOpenTray}
              className="cursor-pointer uppercase transition-colors hover:text-[#F2B84B]"
            >
              Order
            </button>
            <a
              href={FORKIES_INFO.facebookUrl}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-[#F5EFE6]"
            >
              {FORKIES_INFO.socialHandle}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
