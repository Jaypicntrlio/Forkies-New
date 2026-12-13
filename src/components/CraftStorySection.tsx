import { motion } from 'framer-motion';
import { Flame, Clock, Award } from 'lucide-react';

const CRAFT_PILLARS = [
  {
    icon: Flame,
    title: 'Heavy-Pan Cast-Iron Sear',
    copy: 'No conveyor belts or dry heat lamps. Every patty hits ripping-hot iron to lock in juices under a dark, lacy crust.',
  },
  {
    icon: Award,
    title: 'Fresh-Ground Imported Angus',
    copy: 'Seasoned cleanly and layered with melted American cheese, caramelized onion medley, and our house burger dressing.',
  },
  {
    icon: Clock,
    title: 'Built for 2:00 AM Cravings',
    copy: 'From lunch rush to post-shift hunger along National Road, the fryer and cast-iron stay firing until 2:00 AM daily.',
  },
];

export function CraftStorySection() {
  return (
    <section id="craft" className="relative border-t border-[#F5EFE6]/8 bg-[#0B0908]">
      {/* Editorial Heavy-Pan Craft Split */}
      <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Cast-Iron Heavy-Pan Sear Photography */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
            className="relative lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl border border-[#F5EFE6]/12 bg-[#14110F] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
              <img
                src="/assets/images/angus-ribeye-steak.jpg?v=2"
                alt="Forkie's Angus Beef Ribeye Steak seared to order with melting butter, roasted garlic, fries, and gravy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0908]/80 via-transparent to-transparent" />
              <div className="absolute right-5 bottom-4 left-5 flex items-center justify-between font-mono text-[11px] tracking-[0.14em] text-[#F5EFE6]/90 uppercase">
                <span>ANGUS BEEF RIBEYE STEAK · SEARED TO ORDER</span>
                <span className="rounded bg-[#E85D2A] px-2 py-0.5 font-semibold text-[#0B0908]">
                  BALAGTAS
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right: Editorial Narrative + 3 Craft Pillars */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="mb-4 inline-flex items-center gap-3">
              <span className="h-[2px] w-7 bg-[#E85D2A]" />
              <span className="font-mono text-xs tracking-[0.2em] text-[#B8ADA0] uppercase">
                Our Craft · Formerly Brand X Burgers
              </span>
            </div>

            <h2 className="font-display text-4xl leading-[0.94] font-extrabold tracking-tight text-[#F5EFE6] uppercase sm:text-5xl lg:text-6xl">
              Real Iron. Real Angus.
              <br />
              <span className="text-[#F2B84B]">Batangas Comfort Done Right.</span>
            </h2>

            <p className="mt-5 text-base leading-relaxed text-[#B8ADA0]">
              What started as local legend <span className="text-[#F5EFE6]">Brand X Burgers</span>{' '}
              evolved into <span className="text-[#F5EFE6]">Forkie&apos;s — Elevated Comfort Food</span>:
              Batangas City&apos;s go-to kitchen for cast-iron Wagyu &amp; Brazilian steaks,
              heavy-pan Angus burgers, six-glaze wings, crispy Filipino rice plates, and pasta along
              National Road in Balagtas.
            </p>

            <div className="mt-8 space-y-4">
              {CRAFT_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="flex items-start gap-4 rounded-xl border border-[#F5EFE6]/8 bg-[#14110F]/80 p-4 transition-colors hover:border-[#E85D2A]/35"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E85D2A]/15 text-[#E85D2A]">
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold tracking-wide text-[#F5EFE6]">
                        {pillar.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#B8ADA0]">{pillar.copy}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
