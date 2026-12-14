import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, Copy, Check, ExternalLink, ShoppingBag, Phone } from 'lucide-react';
import { FORKIES_INFO, formatPhp } from '../data/menu';
import type { TrayItem } from '../App';

interface OrderTrayDrawerProps {
  open: boolean;
  items: TrayItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClear: () => void;
}

export function OrderTrayDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onClear,
}: OrderTrayDrawerProps) {
  const [copied, setCopied] = useState(false);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCopySummary = async () => {
    const lines = [
      "FORKIE'S BATANGAS CITY — ORDER TRAY",
      ...items.map((item) => `• ${item.quantity}x ${item.name} (${formatPhp(item.price * item.quantity)})`),
      `Estimated Subtotal: ${formatPhp(subtotal)}`,
      `Direct Orders / Reservations: ${FORKIES_INFO.phone}`,
      `Branch: ${FORKIES_INFO.addressLine1}, ${FORKIES_INFO.addressLine2}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Slide-over drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            role="dialog"
            aria-modal="true"
            aria-label="Forkie's Late-Night Order Tray"
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[#F5EFE6]/12 bg-[#110E0C] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#F5EFE6]/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/images/forkies-logo.png"
                  alt="Forkie's Logo"
                  className="h-10 w-10 rounded-full object-contain ring-1 ring-[#F2B84B]/40"
                />
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#E85D2A] uppercase">
                    Balagtas · Open Til 2 AM
                  </p>
                  <h2 className="font-display text-3xl leading-none font-extrabold tracking-wide text-[#F5EFE6] uppercase">
                    Your Order ({totalCount})
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close Order Tray"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F5EFE6]/14 text-[#B8ADA0] transition-colors hover:border-[#F5EFE6]/35 hover:text-[#F5EFE6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#F5EFE6]/12 bg-[#171310] text-[#E85D2A]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold text-[#F5EFE6] uppercase">
                    Your Order Is Empty
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#B8ADA0]">
                    Add the Angus Beef Cheese Burger, pick from 7 wing glazes, or build a group
                    order before jumping into GrabFood or foodpanda.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 rounded-xl border border-[#F5EFE6]/10 bg-[#171310] p-3"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="truncate text-sm font-semibold text-[#F5EFE6]">
                          {item.name}
                        </h4>
                        <p className="mt-0.5 font-mono text-xs text-[#F2B84B]">
                          {formatPhp(item.price * item.quantity)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#F5EFE6]/15 bg-[#0B0908] text-[#B8ADA0] hover:text-[#F5EFE6]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-semibold text-[#F5EFE6]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#F5EFE6]/15 bg-[#0B0908] text-[#B8ADA0] hover:text-[#F5EFE6]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={onClear}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-[#7D7369] transition-colors hover:text-[#E85D2A]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear Tray</span>
                  </button>
                </div>
              )}
            </div>

            {/* Checkout / Delivery Handoff Footer */}
            <div className="border-t border-[#F5EFE6]/10 bg-[#14110F] px-6 py-5">
              {items.length > 0 && (
                <div className="mb-4 flex items-baseline justify-between">
                  <span className="font-mono text-xs tracking-[0.14em] text-[#B8ADA0] uppercase">
                    Est. Subtotal
                  </span>
                  <span className="font-mono text-xl font-bold text-[#F2B84B]">
                    {formatPhp(subtotal)}
                  </span>
                </div>
              )}

              <a
                href={FORKIES_INFO.phoneHref}
                className="mb-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#F2B84B]/35 bg-[#F2B84B]/12 py-2.5 font-mono text-xs font-semibold tracking-[0.12em] text-[#F2B84B] uppercase transition-colors hover:bg-[#F2B84B] hover:text-[#0B0908]"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>Call {FORKIES_INFO.phone} · Pick-Up &amp; Delivery</span>
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={FORKIES_INFO.grabFoodUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E85D2A] px-4 py-3 text-xs font-semibold tracking-wider text-[#0B0908] uppercase transition-colors hover:bg-[#FF7438]"
                >
                  <span>GrabFood</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={FORKIES_INFO.foodpandaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F5EFE6]/20 bg-[#1D1815] px-4 py-3 text-xs font-semibold tracking-wider text-[#F5EFE6] uppercase transition-colors hover:border-[#F2B84B]/50"
                >
                  <span>foodpanda</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F5EFE6]/12 bg-[#0B0908] py-2.5 font-mono text-[11px] tracking-[0.12em] text-[#B8ADA0] uppercase transition-colors hover:border-[#F2B84B]/40 hover:text-[#F5EFE6]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#F2B84B]" />
                      <span className="text-[#F2B84B]">Copied Group Order Summary</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy Group Order List</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
