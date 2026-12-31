import React, { useEffect, useState } from 'react';
import {
  X,
  ShieldCheck,
  Copy,
  Check,
  CreditCard,
  Lock,
  AlertCircle,
  Download,
  Smartphone,
  Waves,
  RefreshCw,
  ExternalLink,
  Loader2,
  FlaskConical,
} from 'lucide-react';
import { useWebsite } from '../context/WebsiteContext';
import {
  createCheckoutPlan,
  formatPlanDevices,
  formatPlanDuration,
  type CheckoutPlan,
} from '../types/checkout';
import {
  PAYMENT_METHODS,
  formatFcfa,
  isDeviceOption,
  isDurationYears,
  isLicenseTier,
  isPaymentMethodId,
  isPlanAudience,
  paymentMethodInfo,
  type PaymentMethodId,
} from '../pricing';

/** Retour de la page de paiement (redirection success_url / failure_url) ou commande en attente. */
export interface PaymentResume {
  orderId: string;
  outcome: 'success' | 'error' | 'resume';
  /** Formule enregistrée à la création de la commande (pour réafficher le bon récapitulatif). */
  plan?: CheckoutPlan;
}

export interface PendingOrder {
  orderId: string;
  plan?: CheckoutPlan;
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: CheckoutPlan;
  resume?: PaymentResume | null;
  onGoToDownloads: () => void;
}

type Step = 'form' | 'waiting' | 'success';
type MethodMode = 'live' | 'demo' | 'unavailable';
type MethodModes = Record<PaymentMethodId, MethodMode>;

const PENDING_ORDER_KEY = 'sanle_payment_order';
/** Ancienne clé (commandes Wave uniquement) conservée pour la reprise des sessions déjà ouvertes. */
const LEGACY_PENDING_ORDER_KEY = 'sanle_wave_order';
const POLL_INTERVAL_MS = 2500;

const METHOD_ICONS: Record<PaymentMethodId, React.ComponentType<{ className?: string }>> = {
  wave: Waves,
  orange_money: Smartphone,
  card: CreditCard,
};

function clearPendingOrder() {
  try {
    window.sessionStorage.removeItem(PENDING_ORDER_KEY);
    window.sessionStorage.removeItem(LEGACY_PENDING_ORDER_KEY);
  } catch {
    // Stockage indisponible : ignorer.
  }
}

function rememberPendingOrder(orderId: string, plan: CheckoutPlan) {
  try {
    window.sessionStorage.setItem(PENDING_ORDER_KEY, JSON.stringify({ orderId, plan }));
  } catch {
    // Stockage indisponible : ignorer.
  }
}

/** Ne fait jamais confiance au stockage : la formule est reconstruite depuis la grille FCFA. */
function sanitizePlan(raw: unknown): CheckoutPlan | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const candidate = raw as Partial<CheckoutPlan>;
  if (
    !isLicenseTier(candidate.tier) ||
    !isPlanAudience(candidate.audience) ||
    !isDurationYears(candidate.durationYears) ||
    !isDeviceOption(candidate.audience, candidate.devices)
  ) {
    return undefined;
  }
  return createCheckoutPlan({
    tier: candidate.tier,
    audience: candidate.audience,
    devices: candidate.devices as number,
    durationYears: candidate.durationYears,
  });
}

export function readPendingOrder(): PendingOrder | null {
  try {
    const raw =
      window.sessionStorage.getItem(PENDING_ORDER_KEY) ??
      window.sessionStorage.getItem(LEGACY_PENDING_ORDER_KEY);
    if (!raw) return null;
    if (raw.startsWith('{')) {
      const parsed = JSON.parse(raw) as { orderId?: unknown; plan?: unknown };
      return typeof parsed.orderId === 'string'
        ? { orderId: parsed.orderId, plan: sanitizePlan(parsed.plan) }
        : null;
    }
    // Ancien format : identifiant seul.
    return { orderId: raw };
  } catch {
    return null;
  }
}

/**
 * Ouvre la page de paiement du fournisseur dans le navigateur du client (jamais dans une webview) :
 * - mobile : navigation dans l'onglet courant (le lien universel Wave ouvre l'application Wave,
 *   les pages Orange Money / carte s'affichent dans le navigateur) ;
 * - ordinateur : nouvel onglet vers la page de paiement (QR code / formulaire carte).
 */
function openPaymentPage(url: string) {
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  if (isMobile) {
    window.location.assign(url);
    return;
  }
  const win = window.open(url, '_blank');
  if (win) {
    try {
      win.opener = null;
    } catch {
      // Ignorer.
    }
  } else {
    // Popup bloquée : on ouvre dans l'onglet courant.
    window.location.assign(url);
  }
}

function redirectTarget(method: PaymentMethodId): string {
  if (method === 'wave') return 'vers Wave';
  if (method === 'orange_money') return 'vers la page de paiement Orange Money';
  return 'vers la page de paiement sécurisée par carte';
}

function providerConfigLabel(method: PaymentMethodId): string {
  return paymentMethodInfo(method).provider === 'wave'
    ? "la clé API Wave n'est pas configurée"
    : "les clés API Hub2 (Orange Money / cartes) ne sont pas configurées";
}

export function CheckoutModal({
  isOpen,
  onClose,
  plan,
  resume,
  onGoToDownloads,
}: CheckoutModalProps) {
  const { pushToast } = useWebsite();
  const [step, setStep] = useState<Step>('form');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [generatedKey, setGeneratedKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [planLabel, setPlanLabel] = useState(plan.name);
  const [launchUrl, setLaunchUrl] = useState<string | null>(null);
  const [method, setMethod] = useState<PaymentMethodId>('wave');
  const [methodModes, setMethodModes] = useState<MethodModes | null>(null);
  const [orderMethod, setOrderMethod] = useState<PaymentMethodId>('wave');
  const [orderMode, setOrderMode] = useState<MethodMode>('live');
  const [amount, setAmount] = useState<string | null>(null);
  /** Récapitulatif (durée · appareils/postes · moyen) fourni par le serveur, pour les reprises sans stockage local. */
  const [orderPlanLine, setOrderPlanLine] = useState<string | null>(null);
  const [pollTick, setPollTick] = useState(0);

  // Réinitialisation à l'ouverture (ou reprise d'une commande au retour de la page de paiement).
  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setInfo(null);
    setGeneratedKey('');
    setCopied(false);
    setLoading(false);
    setDemoLoading(false);
    setLaunchUrl(null);
    setPollTick(0);
    setPlanLabel(plan.name);
    setAmount(null);
    setOrderPlanLine(null);
    setOrderMethod('wave');
    setOrderMode('live');

    if (resume?.orderId) {
      setOrderId(resume.orderId);
      setStep('waiting');
      if (resume.outcome === 'error') {
        setInfo(
          "Le paiement n'a pas abouti. Vous pouvez réessayer sur la page de paiement ou fermer cette fenêtre."
        );
      }
    } else {
      setOrderId(null);
      setStep('form');
    }

    let active = true;
    void fetch('/api/payments/config', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg: { methods?: Partial<Record<PaymentMethodId, MethodMode>> } | null) => {
        if (!active || !cfg || !cfg.methods) return;
        const modes: MethodModes = {
          wave: cfg.methods.wave ?? 'unavailable',
          orange_money: cfg.methods.orange_money ?? 'unavailable',
          card: cfg.methods.card ?? 'unavailable',
        };
        setMethodModes(modes);
        setMethod((current) => {
          if (modes[current] !== 'unavailable') return current;
          return PAYMENT_METHODS.find((m) => modes[m.id] !== 'unavailable')?.id ?? current;
        });
      })
      .catch(() => {
        // Configuration indisponible : les moyens restent affichés « indisponibles ».
      });
    return () => {
      active = false;
    };
  }, [isOpen, plan, resume]);

  // Suivi du statut de la commande tant que le paiement est en attente.
  useEffect(() => {
    if (!isOpen || step !== 'waiting' || !orderId) return;
    let cancelled = false;
    let timer: number | undefined;

    const check = async () => {
      try {
        const res = await fetch(`/api/payments/status?order=${encodeURIComponent(orderId)}`, {
          cache: 'no-store',
        });
        const data = (await res.json().catch(() => ({}))) as {
          status?: string;
          key?: string;
          error?: string;
          mode?: MethodMode;
          method?: string;
          amount?: string;
          launchUrl?: string;
          planName?: string;
          audience?: string;
          devices?: number;
          durationYears?: number;
          discountLabel?: string;
        };
        if (cancelled) return;

        if (res.ok && data.status === 'paid' && data.key) {
          clearPendingOrder();
          setGeneratedKey(data.key);
          if (data.amount) setAmount(data.amount);
          if (data.mode) setOrderMode(data.mode);
          if (isPaymentMethodId(data.method)) setOrderMethod(data.method);
          const label = data.planName || plan.name;
          setPlanLabel(label);
          setStep('success');
          pushToast({
            type: 'success',
            title: 'Paiement confirmé — licence émise',
            description: `Votre clé ${label} est prête à être activée dans l'antivirus.`,
          });
          return;
        }
        if (res.status === 410 || data.status === 'expired') {
          clearPendingOrder();
          setError(
            'Le délai de paiement a expiré. Relancez la commande pour ouvrir une nouvelle session de paiement.'
          );
          setStep('form');
          return;
        }
        if (res.status === 404) {
          clearPendingOrder();
          setError('Commande introuvable ou expirée. Relancez la commande.');
          setStep('form');
          return;
        }
        if (res.ok) {
          const confirmedMethod = data.method && isPaymentMethodId(data.method) ? data.method : null;
          if (confirmedMethod) setOrderMethod(confirmedMethod);
          if (data.mode) setOrderMode(data.mode);
          if (data.launchUrl) setLaunchUrl(data.launchUrl);
          if (data.planName) setPlanLabel(data.planName);
          if (data.error) setInfo(data.error);
          if (data.amount) setAmount(data.amount);
          if (
            typeof data.durationYears === 'number' &&
            typeof data.devices === 'number' &&
            (data.audience === 'consumer' || data.audience === 'business')
          ) {
            const unit = data.audience === 'business' ? 'poste' : 'appareil';
            const years = `${data.durationYears} an${data.durationYears > 1 ? 's' : ''}${
              data.discountLabel ? ` (${data.discountLabel})` : ''
            }`;
            const methodLabel = paymentMethodInfo(confirmedMethod ?? 'wave').label;
            setOrderPlanLine(
              `${years} · ${data.devices} ${unit}${data.devices > 1 ? 's' : ''} · ${methodLabel}`
            );
          }
        }
      } catch {
        // Réseau momentanément indisponible : nouvel essai automatique.
      }
      if (!cancelled) {
        timer = window.setTimeout(() => void check(), POLL_INTERVAL_MS);
      }
    };

    void check();
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [isOpen, step, orderId, pollTick, pushToast, plan.name]);

  if (!isOpen) return null;

  const amountNumber = amount !== null && Number.isFinite(Number(amount)) ? Number(amount) : plan.totalPrice;
  const formattedAmount = formatFcfa(amountNumber);

  const selectedInfo = paymentMethodInfo(method);
  const selectedMode: MethodMode = methodModes ? methodModes[method] : 'unavailable';
  const anyMethodAvailable = methodModes
    ? PAYMENT_METHODS.some((m) => methodModes[m.id] !== 'unavailable')
    : true;

  const orderInfo = paymentMethodInfo(orderMethod);
  const OrderIcon = METHOD_ICONS[orderMethod];

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const checkoutRes = await fetch('/api/licenses/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method,
          tier: plan.tier,
          audience: plan.audience,
          devices: plan.devices,
          durationYears: plan.durationYears,
          fullName: fullName.trim(),
          email: email.trim(),
        }),
      });

      const checkoutData = (await checkoutRes.json().catch(() => ({}))) as {
        orderId?: string;
        mode?: MethodMode;
        method?: string;
        amount?: string;
        launchUrl?: string;
        error?: string;
      };

      if (!checkoutRes.ok || !checkoutData.orderId) {
        setError(checkoutData.error || 'Impossible de créer la commande pour le moment.');
        setLoading(false);
        return;
      }

      setOrderId(checkoutData.orderId);
      rememberPendingOrder(checkoutData.orderId, plan);
      setOrderMethod(isPaymentMethodId(checkoutData.method) ? checkoutData.method : method);
      if (checkoutData.mode) setOrderMode(checkoutData.mode);
      if (checkoutData.amount) setAmount(String(checkoutData.amount));
      setLaunchUrl(checkoutData.launchUrl || null);
      setInfo(null);
      setLoading(false);
      setStep('waiting');

      if (checkoutData.mode === 'live' && checkoutData.launchUrl) {
        openPaymentPage(checkoutData.launchUrl);
      }
    } catch {
      setError('Erreur réseau lors de la commande. Veuillez réessayer.');
      setLoading(false);
    }
  };

  const handleDemoConfirm = async () => {
    if (!orderId) return;
    setDemoLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/payments/demo-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setDemoLoading(false);
      if (!res.ok) {
        if (data.error === 'order_expired' || res.status === 410) {
          clearPendingOrder();
          setError('Le délai de paiement a expiré. Relancez la commande.');
          setStep('form');
          return;
        }
        setError(
          data.error === 'demo_disabled'
            ? 'Le mode démonstration est désactivé sur ce serveur.'
            : data.error || 'La validation simulée du paiement a échoué.'
        );
        return;
      }
      // Relance immédiate de la vérification du statut pour afficher la clé.
      setPollTick((t) => t + 1);
    } catch {
      setDemoLoading(false);
      setError('Erreur réseau lors de la validation simulée.');
    }
  };

  const handleClose = () => {
    clearPendingOrder();
    onClose();
  };

  const copyKey = () => {
    navigator.clipboard?.writeText(generatedKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const title =
    step === 'form'
      ? 'Commande de Licence SANLE'
      : step === 'waiting'
        ? `Paiement ${orderInfo.shortLabel}`
        : 'Commande Confirmée !';

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs dark:bg-black/80"
      role="dialog"
      aria-modal="true"
      onClick={handleClose}
    >
      <div
        className="animate-sanle-in max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-line bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-500" />
            <h3 className="text-base font-bold text-ink">{title}</h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fermer"
            className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-surface-hover hover:text-ink transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {step === 'form' && (
          <form onSubmit={handleOrder} className="p-6 space-y-4">
            <div className="rounded-xl border border-line bg-surface-2 p-3.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-ink">{plan.name}</span>
                <span className="font-bold text-emerald-500 whitespace-nowrap">
                  {formattedAmount}
                </span>
              </div>
              <p className="text-[11px] text-ink-muted mt-0.5">
                {formatPlanDuration(plan)} · {formatPlanDevices(plan)} · Paiement unique en FCFA
              </p>
              <p className="text-[11px] text-ink-muted mt-0.5">
                Montant à prélever : {formattedAmount} · Garantie 30 jours
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Nom complet</label>
              <input
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex. Christian Kouamé"
                className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-[#22d07a] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Adresse e-mail</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@exemple.com"
                className="w-full rounded-xl border border-line bg-surface px-3.5 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-[#22d07a] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-ink">Moyen de paiement</span>
              <div className="space-y-2" role="group" aria-label="Moyen de paiement">
                {PAYMENT_METHODS.map((option) => {
                  const mode = methodModes ? methodModes[option.id] : 'unavailable';
                  const available = mode !== 'unavailable';
                  const selected = method === option.id;
                  const Icon = METHOD_ICONS[option.id];
                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={!available}
                      aria-pressed={selected}
                      onClick={() => setMethod(option.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                        selected
                          ? 'border-[#22d07a] bg-emerald-500/5 ring-1 ring-[#22d07a]/40'
                          : 'border-line bg-surface hover:bg-surface-hover'
                      } ${available ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          selected ? 'bg-emerald-500/15 text-emerald-500' : 'bg-surface-2 text-ink-muted'
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-xs font-bold text-ink">
                          {option.label}
                          {mode === 'demo' && (
                            <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-600 dark:text-amber-400">
                              Démo
                            </span>
                          )}
                        </span>
                        <span className="block text-[11px] text-ink-muted">
                          {available ? option.description : 'Indisponible sur ce serveur pour le moment.'}
                        </span>
                      </span>
                      <span
                        className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                          selected ? 'border-[#22d07a] bg-[#22d07a]' : 'border-line-strong'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-[11px] text-red-500">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {!methodModes ? (
              <div className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 p-3 text-[11px] text-ink-muted">
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                <span>Vérification des moyens de paiement…</span>
              </div>
            ) : !anyMethodAvailable ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-700 dark:text-amber-400">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  Le paiement en ligne n&apos;est pas encore activé sur ce serveur (clés API manquantes).
                </span>
              </div>
            ) : selectedMode === 'unavailable' ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-700 dark:text-amber-400">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Choisissez un moyen de paiement disponible pour continuer.</span>
              </div>
            ) : selectedMode === 'demo' ? (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-700 dark:text-amber-400">
                <FlaskConical className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Mode démonstration</strong> ({selectedInfo.label}) : aucun montant n&apos;est
                  réellement débité. En production, vous êtes redirigé {redirectTarget(method)} pour
                  confirmer le prélèvement de {formattedAmount}.
                </span>
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-[11px] text-emerald-700 dark:text-emerald-400">
                En validant, vous êtes redirigé {redirectTarget(method)} pour confirmer le prélèvement de{' '}
                {formattedAmount}. Votre clé de licence s&apos;affiche automatiquement dès que le
                paiement est accepté.
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !methodModes || !anyMethodAvailable || selectedMode === 'unavailable'}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#22d07a] py-3 text-xs font-bold text-[#08150f] shadow-lg hover:bg-[#32df89] disabled:opacity-60 transition-all cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Ouverture du paiement...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Valider &amp; payer {formattedAmount} avec {selectedInfo.shortLabel}
                </>
              )}
            </button>
          </form>
        )}

        {step === 'waiting' && (
          <div className="p-6 space-y-4">
            <div className="rounded-xl border border-line bg-surface-2 p-3.5">
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="font-semibold text-ink">{planLabel}</span>
                <span className="font-bold text-ink whitespace-nowrap">{formattedAmount}</span>
              </div>
              <p className="text-[11px] text-ink-muted mt-0.5">
                {orderPlanLine ??
                  `${formatPlanDuration(plan)} · ${formatPlanDevices(plan)} · ${orderInfo.label}`}
              </p>
            </div>

            {orderMode === 'live' && (
              <>
                <div className="flex flex-col items-center gap-3 py-2 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-500/10 text-sky-500">
                    <OrderIcon className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-ink">{orderInfo.waitingTitle}</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Montant à régler : <strong className="text-ink">{formattedAmount}</strong>
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">{orderInfo.waitingHint}</p>
                  </div>
                </div>

                {launchUrl && (
                  <a
                    href={launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 py-2.5 text-xs font-semibold text-ink hover:bg-surface-hover transition-colors"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {orderInfo.openLabel}
                  </a>
                )}

                {info && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-700 dark:text-amber-400">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{info}</span>
                  </div>
                )}

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-[11px] text-red-500">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <p className="flex items-center justify-center gap-2 text-[11px] text-ink-subtle">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  En attente de la confirmation du paiement…
                </p>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setPollTick((t) => t + 1)}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#22d07a] py-3 text-xs font-bold text-[#08150f] hover:bg-[#32df89] transition-all cursor-pointer"
                  >
                    <RefreshCw className="h-4 w-4" />
                    J&apos;ai payé — actualiser le statut
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full py-2 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                  >
                    Annuler le paiement
                  </button>
                </div>
              </>
            )}

            {orderMode === 'demo' && (
              <>
                <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-700 dark:text-amber-400">
                  <FlaskConical className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    <strong>Mode démonstration</strong> ({orderInfo.label}) :{' '}
                    {providerConfigLabel(orderMethod)} sur ce serveur, aucun montant n&apos;est
                    réellement débité. En production, cette étape redirige le client{' '}
                    {redirectTarget(orderMethod)} pour valider le prélèvement de {formattedAmount}.
                  </span>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-[11px] text-red-500">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleDemoConfirm}
                  disabled={demoLoading}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#22d07a] py-3 text-xs font-bold text-[#08150f] shadow-lg hover:bg-[#32df89] disabled:opacity-60 transition-all cursor-pointer"
                >
                  {demoLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Validation en cours...
                    </>
                  ) : (
                    <>
                      <Smartphone className="h-4 w-4" />
                      {orderInfo.demoLabel} ({formattedAmount})
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  Annuler
                </button>
              </>
            )}

            {orderMode === 'unavailable' && (
              <div className="text-center space-y-3">
                <p className="text-xs text-ink-muted">
                  Le paiement {orderInfo.label} n&apos;est pas configuré sur ce serveur.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'success' && (
          <div className="p-6 space-y-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
              <ShieldCheck className="h-8 w-8" />
            </div>

            <div>
              <h4 className="text-lg font-bold text-ink">
                Félicitations, {fullName || 'cher client'} !
              </h4>
              <p className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                {orderMode === 'live'
                  ? `Paiement de ${formattedAmount} confirmé via ${orderInfo.label}`
                  : `Paiement simulé de ${formattedAmount} (mode démonstration)`}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Copiez cette clé et collez-la dans l&apos;application SANLE SECURITY (menu Licence /
                Agent &amp; compte).
              </p>
            </div>

            <div className="rounded-xl border border-line bg-surface-2 p-3.5 text-left space-y-2">
              <p className="text-[11px] font-semibold text-ink-muted">Votre clé de licence unique :</p>
              <div className="flex items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 border border-line">
                <span className="font-mono text-xs font-bold text-emerald-500 tracking-wide break-all">
                  {generatedKey}
                </span>
                <button
                  type="button"
                  onClick={copyKey}
                  className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-ink-muted hover:text-ink cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? 'Copié' : 'Copier'}
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onGoToDownloads();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#22d07a] py-3 text-xs font-bold text-[#08150f] hover:bg-[#32df89] transition-all cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Télécharger l&apos;installateur (Win, Linux, Mac)
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="w-full py-2 text-xs font-semibold text-ink-muted hover:text-ink cursor-pointer"
              >
                Fermer cette fenêtre
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
