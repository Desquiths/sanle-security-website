import { useState } from 'react';
import { X, CheckCircle2 } from 'lucide-react';
import { WebsiteProvider, useWebsite } from './context/WebsiteContext';
import { WebsiteNavbar } from './components/WebsiteNavbar';
import { WebsiteHero } from './components/WebsiteHero';
import { WebsiteSolutions } from './components/WebsiteSolutions';
import { WebsiteFeatures } from './components/WebsiteFeatures';
import { WebsiteLiveThreatsSection } from './components/WebsiteLiveThreatsSection';
import { WebsiteComparison } from './components/WebsiteComparison';
import { WebsiteDownloadsHub } from './components/WebsiteDownloadsHub';
import { WebsiteTestimonials } from './components/WebsiteTestimonials';
import { WebsiteFaq } from './components/WebsiteFaq';
import { WebsiteFooter } from './components/WebsiteFooter';
import { CheckoutModal, readPendingOrder, type PaymentResume } from './components/CheckoutModal';
import { CyberTelemetryModal } from './components/CyberTelemetryModal';
import { DEFAULT_PLAN, type CheckoutPlan } from './types/checkout';

/**
 * Retour de la page de paiement (?payment=success|error&order=..., ancien paramètre ?wave=...)
 * ou commande laissée en attente (rechargement de page / retour sur le site).
 */
function readPaymentResume(): PaymentResume | null {
  const params = new URLSearchParams(window.location.search);
  const outcome = params.get('payment') ?? params.get('wave');
  const order = params.get('order');
  const pending = readPendingOrder();
  if (order && (outcome === 'success' || outcome === 'error')) {
    return {
      orderId: order,
      outcome,
      plan: pending && pending.orderId === order ? pending.plan : undefined,
    };
  }
  return pending ? { orderId: pending.orderId, outcome: 'resume', plan: pending.plan } : null;
}

function WebsiteShell() {
  const { toasts, dismissToast } = useWebsite();
  const [paymentResume, setPaymentResume] = useState<PaymentResume | null>(() => readPaymentResume());
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(() => paymentResume !== null);
  const [telemetryOpen, setTelemetryOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<CheckoutPlan>(() => paymentResume?.plan ?? DEFAULT_PLAN);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenCheckout = (plan: CheckoutPlan) => {
    setPaymentResume(null);
    setCheckoutPlan(plan);
    setCheckoutModalOpen(true);
  };

  const handleCloseCheckout = () => {
    setCheckoutModalOpen(false);
    setPaymentResume(null);
    // Nettoie l'URL après le retour de la page de paiement.
    if (window.location.search) {
      window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`);
    }
  };

  return (
    <div className="min-h-screen w-full bg-canvas text-ink flex flex-col font-sans">
      <WebsiteNavbar
        onNavigateSection={scrollToSection}
        onOpenCheckout={handleOpenCheckout}
      />

      <main className="flex-1">
        <WebsiteHero
          onNavigateSection={scrollToSection}
          onOpenTelemetry={() => setTelemetryOpen(true)}
          onOpenCheckout={handleOpenCheckout}
        />

        <WebsiteSolutions onOpenCheckout={handleOpenCheckout} />

        <WebsiteFeatures />

        <WebsiteLiveThreatsSection onOpenLiveMap={() => setTelemetryOpen(true)} />

        <WebsiteComparison onOpenCheckout={handleOpenCheckout} />

        <WebsiteDownloadsHub />

        <WebsiteTestimonials />

        <WebsiteFaq />
      </main>

      <WebsiteFooter
        onNavigateSection={scrollToSection}
        onOpenTelemetry={() => setTelemetryOpen(true)}
      />

      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={handleCloseCheckout}
        plan={checkoutPlan}
        resume={paymentResume}
        onGoToDownloads={() => scrollToSection('downloads')}
      />

      <CyberTelemetryModal
        isOpen={telemetryOpen}
        onClose={() => setTelemetryOpen(false)}
      />

      {toasts.length > 0 && (
        <div className="fixed right-4 bottom-4 z-[95] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="animate-sanle-in flex items-start gap-2.5 rounded-xl border border-line bg-surface p-3.5 shadow-xl text-xs"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-ink">{t.title}</p>
                {t.description && (
                  <p className="text-ink-muted mt-0.5">{t.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Fermer"
                className="text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <WebsiteProvider>
      <WebsiteShell />
    </WebsiteProvider>
  );
}
