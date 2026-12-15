import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroBurgerStage } from './components/HeroBurgerStage';
import { CraftStorySection } from './components/CraftStorySection';
import { WingsShowcaseSection } from './components/WingsShowcaseSection';
import { MenuSection } from './components/MenuSection';
import { SizzleReelSection } from './components/SizzleReelSection';
import { FacebookFeedSection } from './components/FacebookFeedSection';
import {
  CustomerFeedbackSection,
  type NewFeedbackInput,
} from './components/CustomerFeedbackSection';
import { LocationFooter } from './components/LocationFooter';
import { OrderTrayDrawer } from './components/OrderTrayDrawer';
import { FEATURED_DISHES, type CustomerFeedback, type WingFlavor } from './data/menu';

export interface TrayItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

const LOCAL_FEEDBACK_KEY = 'forkies_visitor_feedback_live_v1';
const LOCAL_VISITOR_KEY = 'forkies_visitor_count_live_v1';
const SESSION_VISIT_FLAG = 'forkies_visit_recorded_v1';

export default function App() {
  const [tray, setTray] = useState<TrayItem[]>([]);
  const [trayOpen, setTrayOpen] = useState(false);

  const [reviews, setReviews] = useState<CustomerFeedback[]>([]);
  const [visitorCount, setVisitorCount] = useState<number>(0);
  const [feedbackLoading, setFeedbackLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function syncLiveVisitorAndFeedback() {
      const alreadyCountedThisSession = window.sessionStorage.getItem(SESSION_VISIT_FLAG) === '1';

      try {
        // Record 1 visit per browser session via server persistence API
        if (!alreadyCountedThisSession) {
          window.sessionStorage.setItem(SESSION_VISIT_FLAG, '1');
          await fetch('/api/visitors', { method: 'POST' });
        }

        const res = await fetch('/api/site-data', { cache: 'no-store' });
        if (!res.ok) throw new Error('API unavailable');
        const data = (await res.json()) as {
          visitors: number;
          feedback: CustomerFeedback[];
        };

        if (!active) return;
        setVisitorCount(data.visitors);
        setReviews(Array.isArray(data.feedback) ? data.feedback : []);
      } catch {
        // Static-host graceful fallback using localStorage (still zero pre-filled reviews)
        if (!active) return;
        let localVisitors = Number(window.localStorage.getItem(LOCAL_VISITOR_KEY) || '0');
        if (!alreadyCountedThisSession) {
          window.sessionStorage.setItem(SESSION_VISIT_FLAG, '1');
          localVisitors += 1;
          window.localStorage.setItem(LOCAL_VISITOR_KEY, String(localVisitors));
        }
        setVisitorCount(Math.max(1, localVisitors));

        try {
          const saved = window.localStorage.getItem(LOCAL_FEEDBACK_KEY);
          setReviews(saved ? (JSON.parse(saved) as CustomerFeedback[]) : []);
        } catch {
          setReviews([]);
        }
      } finally {
        if (active) setFeedbackLoading(false);
      }
    }

    syncLiveVisitorAndFeedback();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmitFeedback = async (input: NewFeedbackInput) => {
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error('API save failed');
      const data = (await res.json()) as { feedback: CustomerFeedback[] };
      setReviews(data.feedback);
    } catch {
      const entry: CustomerFeedback = {
        ...input,
        id: `visitor-${Date.now()}`,
        dateLabel: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };
      setReviews((prev) => {
        const next = [entry, ...prev];
        try {
          window.localStorage.setItem(LOCAL_FEEDBACK_KEY, JSON.stringify(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    }
  };

  const addItem = (item: Omit<TrayItem, 'quantity'>) => {
    setTray((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setTray((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleAddWings = (flavor: WingFlavor) => {
    addItem({
      id: `wings-${flavor.id}`,
      name: `${flavor.name} Wings (6 pcs)`,
      price: flavor.price6pc,
      image: flavor.image,
    });
  };

  const heroBurger = FEATURED_DISHES[0];
  const trayCount = tray.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#0B0908] text-[#F5EFE6]">
      <Navbar trayCount={trayCount} onOpenTray={() => setTrayOpen(true)} />

      <main>
        <HeroBurgerStage
          onAddHeroBurger={() =>
            addItem({
              id: heroBurger.id,
              name: heroBurger.name,
              price: heroBurger.price,
              image: heroBurger.image,
            })
          }
          onOpenDelivery={() => setTrayOpen(true)}
        />
        <CraftStorySection />
        <WingsShowcaseSection onAddWings={handleAddWings} />
        <MenuSection onAddMenuItem={addItem} />
        <SizzleReelSection />
        <FacebookFeedSection />
        <CustomerFeedbackSection
          reviews={reviews}
          visitorCount={visitorCount}
          loading={feedbackLoading}
          onSubmitFeedback={handleSubmitFeedback}
        />
      </main>

      <LocationFooter onOpenTray={() => setTrayOpen(true)} visitorCount={visitorCount} />

      <OrderTrayDrawer
        open={trayOpen}
        items={tray}
        onClose={() => setTrayOpen(false)}
        onUpdateQty={updateQty}
        onClear={() => setTray([])}
      />
    </div>
  );
}
