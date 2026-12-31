import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CURRENCY,
  DEFAULT_DEVICES,
  DURATION_DISCOUNTS,
  PAYMENT_METHODS,
  formatFcfa,
  isDeviceOption,
  isDurationYears,
  isLicenseTier,
  isPaymentMethodId,
  isPlanAudience,
  paymentMethodInfo,
  quotePlan,
  type DurationYears,
  type LicenseTier,
  type PaymentMethodId,
  type PaymentProvider,
  type PlanAudience,
} from './src/pricing';

const MODULE_DIR =
  typeof __dirname !== 'undefined'
    ? __dirname
    : path.dirname(fileURLToPath(import.meta.url));

const rawPort = Number(process.env.PORT);
const PORT = Number.isInteger(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 3000;
const HOST = process.env.BIND_HOST || '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

type OrderStatus = 'pending' | 'paid' | 'expired' | 'failed';
type MethodMode = 'live' | 'demo' | 'unavailable';

interface Order {
  id: string;
  tier: LicenseTier;
  audience: PlanAudience;
  devices: number;
  durationYears: DurationYears;
  planName: string;
  fullName: string;
  email: string;
  /** Montant total à prélever en FCFA (chaîne d'entiers, ex. "29500"). */
  amount: string;
  currency: string;
  method: PaymentMethodId;
  provider: PaymentProvider;
  status: OrderStatus;
  createdAt: number;
  expiresAt: number;
  /** Identifiant de session Wave ou d'intention de paiement Hub2. */
  providerRef?: string;
  /** URL de paiement à ouvrir chez le fournisseur (wave_launch_url ou lien Hub2). */
  launchUrl?: string;
  transactionId?: string;
  licenseKey?: string;
  lastError?: string;
}

interface WaveCheckoutSession {
  id: string;
  amount?: string;
  currency?: string;
  checkout_status?: 'open' | 'complete' | 'expired' | string;
  payment_status?: 'processing' | 'cancelled' | 'succeeded' | 'failed' | string;
  transaction_id?: string;
  wave_launch_url?: string;
  when_expires?: string;
  last_payment_error?: { code?: string; message?: string } | null;
  message?: string;
}

interface Hub2PaymentAttempt {
  id?: string;
  status?: 'created' | 'failed' | 'pending' | 'successful' | string;
  amount?: number;
  currency?: string;
  provider?: string;
  method?: string;
}

interface Hub2PaymentLink {
  id: string;
  url?: string;
  status?: 'active' | 'completed' | 'expired' | 'closed' | string;
  purchaseReference?: string;
  amount?: number | null;
  currency?: string;
  currentSuccessCount?: number;
  expirationDate?: string;
  paymentAttempts?: Hub2PaymentAttempt[];
  code?: string;
  message?: string | string[];
}

class Hub2ApiError extends Error {
  readonly code?: string;
  readonly status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = 'Hub2ApiError';
    this.code = code;
    this.status = status;
  }
}

// --- Stockage et configuration ----------------------------------------------
const DATA_DIR = process.env.SANLE_DATA_DIR || path.resolve(MODULE_DIR, 'data');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const ORDER_TTL_MS = 30 * 60 * 1000;

/** Montant unique de test : s'il est défini, toutes les commandes sont facturées ce montant (FCFA). */
const rawPriceOverride = (process.env.SANLE_PRICE_OVERRIDE_XOF || '').trim();
const PRICE_OVERRIDE_XOF =
  /^[0-9]+$/.test(rawPriceOverride) && Number(rawPriceOverride) >= 500 ? String(Number(rawPriceOverride)) : null;

// Mode démonstration (paiement simulé, aucun débit) : jamais en production sans activation explicite.
const demoFlag = process.env.SANLE_PAYMENT_DEMO ?? process.env.WAVE_DEMO_MODE ?? '';
const DEMO_ALLOWED = !isProd || demoFlag === '1';

// Wave (Checkout API) — paiement direct par l'application Wave.
const WAVE_API_BASE = (process.env.WAVE_API_BASE_URL || 'https://api.wave.com').replace(/\/+$/, '');
const WAVE_API_KEY = (process.env.WAVE_API_KEY || '').trim();
const WAVE_SIGNING_SECRET = (process.env.WAVE_SIGNING_SECRET || '').trim();
const WAVE_WEBHOOK_SECRET = (process.env.WAVE_WEBHOOK_SECRET || '').trim();
const WAVE_LIVE = WAVE_API_KEY.length > 0;

// Hub2 (Payment Links) — Orange Money et cartes Visa / Mastercard (carte Wave, Djamo...).
const HUB2_API_BASE = (process.env.HUB2_API_BASE_URL || 'https://api.hub2.io').replace(/\/+$/, '');
const HUB2_API_KEY = (process.env.HUB2_API_KEY || '').trim();
const HUB2_MERCHANT_ID = (process.env.HUB2_MERCHANT_ID || '').trim();
const HUB2_ENVIRONMENT = (process.env.HUB2_ENVIRONMENT || 'sandbox').trim() === 'live' ? 'live' : 'sandbox';
const HUB2_WEBHOOK_SECRET = (process.env.HUB2_WEBHOOK_SECRET || '').trim();
const HUB2_COUNTRY = (process.env.HUB2_COUNTRY || 'CI').trim().toUpperCase().slice(0, 2) || 'CI';
const HUB2_ORANGE_PROVIDERS = (process.env.HUB2_ORANGE_PROVIDERS || 'orange')
  .split(',')
  .map((provider) => provider.trim())
  .filter((provider) => provider.length > 0);
const HUB2_LIVE = HUB2_API_KEY.length > 0 && HUB2_MERCHANT_ID.length > 0;

const METHOD_PROVIDER: Record<PaymentMethodId, PaymentProvider> = {
  wave: 'wave',
  orange_money: 'hub2',
  card: 'hub2',
};
const METHOD_LIVE: Record<PaymentMethodId, boolean> = {
  wave: WAVE_LIVE,
  orange_money: HUB2_LIVE,
  card: HUB2_LIVE,
};

function methodMode(method: PaymentMethodId): MethodMode {
  if (METHOD_LIVE[method]) return 'live';
  return DEMO_ALLOWED ? 'demo' : 'unavailable';
}

function methodModes(): Record<PaymentMethodId, MethodMode> {
  return {
    wave: methodMode('wave'),
    orange_money: methodMode('orange_money'),
    card: methodMode('card'),
  };
}

// --- Registre des commandes (mémoire + fichier JSON local) ------------------
const orders = new Map<string, Order>();
const issuingOrders = new Set<string>();
const lastProviderCheck = new Map<string, number>();

function loadOrders(): void {
  try {
    const raw = JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')) as unknown;
    if (!Array.isArray(raw)) return;
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const stored = item as Partial<Order> & { waveSessionId?: string; waveLaunchUrl?: string };
      if (typeof stored.id !== 'string') continue;
      const method: PaymentMethodId = isPaymentMethodId(stored.method) ? stored.method : 'wave';
      const order: Order = {
        ...(stored as Order),
        method,
        provider: stored.provider === 'hub2' || stored.provider === 'wave' ? stored.provider : METHOD_PROVIDER[method],
        audience: isPlanAudience(stored.audience) ? stored.audience : 'consumer',
        devices: typeof stored.devices === 'number' ? stored.devices : DEFAULT_DEVICES.consumer,
        durationYears: isDurationYears(stored.durationYears) ? stored.durationYears : 1,
      };
      // Migration des commandes Wave enregistrées avant le support multi-moyens.
      if (!order.providerRef && typeof stored.waveSessionId === 'string') order.providerRef = stored.waveSessionId;
      if (!order.launchUrl && typeof stored.waveLaunchUrl === 'string') order.launchUrl = stored.waveLaunchUrl;
      orders.set(order.id, order);
    }
  } catch {
    // Fichier absent ou illisible : on démarre avec un registre vide.
  }
}

function saveOrders(): void {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(ORDERS_FILE, JSON.stringify([...orders.values()], null, 2), { mode: 0o600 });
  } catch (error) {
    console.error('[orders] Impossible d’enregistrer les commandes :', error);
  }
}

loadOrders();

// --- Utilitaires ------------------------------------------------------------
function generateLicenseKey(tier: LicenseTier): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const block = () =>
    Array.from({ length: 4 }, () => alphabet[crypto.randomInt(0, alphabet.length)]).join('');
  return `SANLE-${tier}-${block()}-${block()}-${block()}`;
}

function publicBaseUrl(req: Request): string {
  const fromEnv = (process.env.PUBLIC_BASE_URL || process.env.RENDER_EXTERNAL_URL || '').trim();
  const base = fromEnv || `${req.protocol}://${req.get('host') || ''}`;
  return base.replace(/\/+$/, '');
}

/** Comparaison à temps constant d'une signature hexadécimale (minuscules). */
function signatureMatches(candidates: string[], expected: string): boolean {
  const expectedBuffer = Buffer.from(expected.toLowerCase(), 'utf8');
  return candidates.some((candidate) => {
    const supplied = Buffer.from(candidate.toLowerCase(), 'utf8');
    return supplied.length === expectedBuffer.length && crypto.timingSafeEqual(supplied, expectedBuffer);
  });
}

/** En-tête `t=..,v1=..` (Wave et Hub2) : signature HMAC-SHA256 hexadécimale, horodatage ±5 min. */
function verifySignedHeader(
  header: string | undefined,
  secret: string,
  rawBody: Buffer,
  signedPayload: (timestamp: string, body: string) => string
): boolean {
  if (!secret || !header) return false;
  const parts = header.split(',').map((part) => part.trim());
  const timestampPart = parts.find((part) => part.startsWith('t='));
  const signatures = parts.filter((part) => part.startsWith('v1=')).map((part) => part.slice(3));
  if (!timestampPart || signatures.length === 0) return false;
  const timestamp = timestampPart.slice(2);
  const ts = Number(timestamp);
  if (!Number.isFinite(ts)) return false;
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - ts) > 300) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(signedPayload(timestamp, rawBody.toString('utf8')))
    .digest('hex');
  return signatureMatches(signatures, expected);
}

/** Wave : `Wave-Signature: t=..,v1=HMAC_SHA256(secret, t + rawBody)`. */
function verifyWaveWebhook(rawBody: Buffer, header: string | undefined): boolean {
  return verifySignedHeader(header, WAVE_WEBHOOK_SECRET, rawBody, (timestamp, body) => `${timestamp}${body}`);
}

/** Hub2 : `Hub2-Signature-V2: t=..,v1=HMAC_SHA256(secret, t + "." + rawBody)`. */
function verifyHub2Webhook(rawBody: Buffer, header: string | undefined): boolean {
  return verifySignedHeader(header, HUB2_WEBHOOK_SECRET, rawBody, (timestamp, body) => `${timestamp}.${body}`);
}

// --- Wave (Checkout API) ----------------------------------------------------
function waveHeaders(body?: string): Record<string, string> {
  const headers: Record<string, string> = { Authorization: `Bearer ${WAVE_API_KEY}` };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (WAVE_SIGNING_SECRET) {
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = crypto
      .createHmac('sha256', WAVE_SIGNING_SECRET)
      .update(`${timestamp}${body ?? ''}`)
      .digest('hex');
    headers['Wave-Signature'] = `t=${timestamp},v1=${signature}`;
  }
  return headers;
}

async function createWaveSession(
  order: Order,
  successUrl: string,
  errorUrl: string
): Promise<WaveCheckoutSession> {
  const body = JSON.stringify({
    amount: order.amount,
    currency: order.currency,
    client_reference: order.id.slice(0, 255),
    success_url: successUrl,
    error_url: errorUrl,
  });
  const response = await fetch(`${WAVE_API_BASE}/v1/checkout/sessions`, {
    method: 'POST',
    headers: waveHeaders(body),
    body,
  });
  const data = (await response.json().catch(() => ({}))) as WaveCheckoutSession;
  if (!response.ok || !data.id) {
    throw new Error(data.message || `Wave API a répondu ${response.status}`);
  }
  return data;
}

async function retrieveWaveSession(sessionId: string): Promise<WaveCheckoutSession | null> {
  const response = await fetch(`${WAVE_API_BASE}/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'GET',
    headers: waveHeaders(),
  });
  if (!response.ok) return null;
  return (await response.json().catch(() => null)) as WaveCheckoutSession | null;
}

function findOrderForWaveSession(session: WaveCheckoutSession, clientReference?: string): Order | undefined {
  for (const order of orders.values()) {
    if (order.provider !== 'wave') continue;
    if (session.id && order.providerRef === session.id) return order;
    if (clientReference && order.id === clientReference) return order;
  }
  return undefined;
}

// --- Hub2 (Payment Links : Orange Money, cartes Visa / Mastercard) ----------
function hub2Headers(withBody: boolean): Record<string, string> {
  const headers: Record<string, string> = {
    ApiKey: HUB2_API_KEY,
    MerchantId: HUB2_MERCHANT_ID,
    Environment: HUB2_ENVIRONMENT,
  };
  if (withBody) headers['Content-Type'] = 'application/json';
  return headers;
}

function hub2ErrorDetail(message: string | string[] | undefined, status: number): string {
  if (Array.isArray(message)) return message.join(' ');
  return message || `Hub2 a répondu ${status}`;
}

async function createHub2PaymentLink(
  order: Order,
  successUrl: string,
  failureUrl: string
): Promise<Hub2PaymentLink> {
  const isCard = order.method === 'card';
  const payload: Record<string, unknown> = {
    purchaseReference: order.id,
    description: `Licence ${order.planName} — SANLE SECURITY`,
    amount: Number(order.amount),
    currency: order.currency,
    country: HUB2_COUNTRY,
    type: 'single_use',
    expirationDate: new Date(order.expiresAt).toISOString(),
    paymentMethods: [isCard ? 'credit_card' : 'mobile_money'],
    successUrl,
    failureUrl,
  };
  // Les cartes utilisent le fournisseur configuré sur le compte marchand : pas de champ `providers`.
  if (!isCard) payload.providers = HUB2_ORANGE_PROVIDERS;

  const response = await fetch(`${HUB2_API_BASE}/payment-links`, {
    method: 'POST',
    headers: hub2Headers(true),
    body: JSON.stringify(payload),
  });
  const data = (await response.json().catch(() => ({}))) as Hub2PaymentLink;
  if (!response.ok || !data.id || !data.url) {
    throw new Hub2ApiError(hub2ErrorDetail(data.message, response.status), data.code, response.status);
  }
  return data;
}

async function retrieveHub2PaymentLink(linkId: string): Promise<Hub2PaymentLink | null> {
  const response = await fetch(`${HUB2_API_BASE}/payment-links/${encodeURIComponent(linkId)}`, {
    method: 'GET',
    headers: hub2Headers(false),
  });
  if (!response.ok) return null;
  return (await response.json().catch(() => null)) as Hub2PaymentLink | null;
}

function hub2UserMessage(error: unknown): string {
  const code = error instanceof Hub2ApiError ? error.code : undefined;
  switch (code) {
    case 'credit_card_provider_not_configured':
    case 'credit_card_provider_unavailable':
    case 'credit_card_fees_not_supported':
      return "Le paiement par carte n'est pas encore activé sur le compte marchand. Choisissez Wave ou Orange Money.";
    case 'wrong_provider':
      return "Orange Money n'est pas disponible pour le moment. Choisissez Wave ou la carte bancaire.";
    case 'provider_check_unavailable':
      return 'Le service de paiement est momentanément indisponible. Réessayez dans quelques instants.';
    default:
      return 'Impossible de contacter le service de paiement pour le moment. Veuillez réessayer dans quelques instants.';
  }
}

/** Tentative réussie dont le montant et la devise correspondent exactement à la commande. */
function hub2SuccessfulAttempt(link: Hub2PaymentLink, order: Order): Hub2PaymentAttempt | undefined {
  return link.paymentAttempts?.find(
    (item) =>
      item.status === 'successful' &&
      (item.amount === undefined || Number(item.amount) === Number(order.amount)) &&
      (item.currency === undefined || item.currency === order.currency)
  );
}

function hub2LinkIsPaid(link: Hub2PaymentLink, order: Order): boolean {
  if (link.status !== 'completed' || Number(link.currentSuccessCount ?? 0) < 1) return false;
  if (Number(link.amount) !== Number(order.amount) || link.currency !== order.currency) return false;
  // Si Hub2 renvoie les tentatives de paiement, la tentative réussie doit porter le bon montant.
  if (Array.isArray(link.paymentAttempts) && link.paymentAttempts.length > 0) {
    return Boolean(hub2SuccessfulAttempt(link, order));
  }
  return true;
}

/** Vérifie une intention de paiement Hub2 auprès de l'API et émet la licence si elle est réglée. */
async function syncOrderFromHub2(order: Order): Promise<void> {
  if (!order.providerRef) return;
  const link = await retrieveHub2PaymentLink(order.providerRef);
  if (!link) return;
  if (hub2LinkIsPaid(link, order)) {
    const attempt = hub2SuccessfulAttempt(link, order);
    await completeOrder(order, attempt?.id || link.id);
    return;
  }
  if (link.status === 'expired' || link.status === 'closed') {
    order.status = 'expired';
    if (link.status === 'closed') {
      order.lastError = 'Paiement refusé ou lien de paiement fermé. Relancez la commande.';
    }
    saveOrders();
    return;
  }
  const failedAttempt = link.paymentAttempts?.find((item) => item.status === 'failed');
  if (failedAttempt && order.status === 'pending' && !order.lastError) {
    order.lastError = 'Paiement refusé. Vous pouvez réessayer sur la page de paiement ou choisir un autre moyen.';
    saveOrders();
  }
}

function findOrderForHub2Link(linkId?: string, purchaseReference?: string): Order | undefined {
  for (const order of orders.values()) {
    if (linkId && order.providerRef === linkId) return order;
    if (purchaseReference && order.id === purchaseReference) return order;
  }
  return undefined;
}

// --- Émission de la licence --------------------------------------------------
async function issueLicenseKey(order: Order): Promise<string> {
  const upstreamBase = process.env.VITE_ANTIVIRUS_SERVER_URL?.trim().replace(/\/+$/, '');
  if (upstreamBase) {
    try {
      const upstreamRes = await fetch(`${upstreamBase}/api/licenses/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tier: order.tier, fullName: order.fullName, email: order.email }),
      });
      if (upstreamRes.ok) {
        const data = (await upstreamRes.json()) as { key?: string };
        if (data.key) return data.key;
      }
    } catch {
      // Repli sur l'émission locale si le serveur amont est injoignable.
    }
  }
  return generateLicenseKey(order.tier);
}

async function completeOrder(order: Order, transactionId?: string): Promise<void> {
  if (order.status === 'paid' && order.licenseKey) return;
  if (issuingOrders.has(order.id)) return;
  issuingOrders.add(order.id);
  try {
    const key = await issueLicenseKey(order);
    order.status = 'paid';
    order.licenseKey = key;
    if (transactionId) order.transactionId = transactionId;
    order.lastError = undefined;
    saveOrders();
  } finally {
    issuingOrders.delete(order.id);
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // --- Webhooks (corps brut avant express.json, pour vérifier la signature) ---
  app.post(
    '/api/payments/wave/webhook',
    express.raw({ type: 'application/json', limit: '256kb' }),
    async (req: Request, res: Response) => {
      if (!WAVE_WEBHOOK_SECRET) {
        res.status(503).json({ error: 'webhook_not_configured' });
        return;
      }
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (!verifyWaveWebhook(rawBody, req.header('wave-signature'))) {
        res.status(401).json({ error: 'invalid_signature' });
        return;
      }
      let event: { id?: string; type?: string; data?: Record<string, unknown> };
      try {
        event = JSON.parse(rawBody.toString('utf8')) as typeof event;
      } catch {
        res.status(400).json({ error: 'invalid_json' });
        return;
      }

      try {
        const data = (event.data || {}) as unknown as WaveCheckoutSession & {
          client_reference?: string | null;
        };
        if (event.type === 'checkout.session.completed') {
          const order = findOrderForWaveSession(data, data.client_reference || undefined);
          const amountMatches = String(data.amount ?? '') === order?.amount;
          const currencyMatches = data.currency === order?.currency;
          if (order && order.provider === 'wave' && data.payment_status === 'succeeded' && amountMatches && currencyMatches) {
            await completeOrder(order, data.transaction_id);
          } else if (order) {
            console.warn(`[wave] Webhook ignoré pour ${order.id} (montant/devise/statut non conformes).`);
          }
        } else if (event.type === 'checkout.session.payment_failed') {
          const order = findOrderForWaveSession(data, data.client_reference || undefined);
          if (order && order.status === 'pending') {
            order.lastError = data.last_payment_error?.message || 'Paiement refusé par Wave.';
            saveOrders();
          }
        }
      } catch (error) {
        console.error('[wave] Erreur de traitement du webhook :', error);
        res.status(500).json({ error: 'webhook_processing_failed' });
        return;
      }
      res.status(200).json({ received: true });
    }
  );

  app.post(
    '/api/payments/hub2/webhook',
    express.raw({ type: 'application/json', limit: '256kb' }),
    async (req: Request, res: Response) => {
      if (!HUB2_WEBHOOK_SECRET) {
        res.status(503).json({ error: 'webhook_not_configured' });
        return;
      }
      const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
      if (!verifyHub2Webhook(rawBody, req.header('hub2-signature-v2'))) {
        res.status(401).json({ error: 'invalid_signature' });
        return;
      }
      let event: { id?: string; type?: string; data?: Record<string, unknown> };
      try {
        event = JSON.parse(rawBody.toString('utf8')) as typeof event;
      } catch {
        res.status(400).json({ error: 'invalid_json' });
        return;
      }

      try {
        const type = event.type || '';
        const data = (event.data || {}) as { id?: string; purchaseReference?: string };
        const order = findOrderForHub2Link(
          typeof data.id === 'string' ? data.id : undefined,
          typeof data.purchaseReference === 'string' ? data.purchaseReference : undefined
        );
        if (order && order.provider === 'hub2' && order.status === 'pending') {
          if (type === 'payment_links.paid' || type === 'payment_links.completed') {
            // Ne jamais faire confiance au seul contenu du webhook : on revérifie l'intention auprès de Hub2.
            const linkId = order.providerRef || (typeof data.id === 'string' ? data.id : undefined);
            const link = linkId ? await retrieveHub2PaymentLink(linkId) : null;
            if (!link) {
              res.status(502).json({ error: 'hub2_verification_failed' });
              return;
            }
            if (hub2LinkIsPaid(link, order)) {
              const attempt = hub2SuccessfulAttempt(link, order);
              await completeOrder(order, attempt?.id || link.id);
            }
          } else if (type === 'payment_links.expired' || type === 'payment_links.closed') {
            order.status = 'expired';
            saveOrders();
          }
        }
      } catch (error) {
        console.error('[hub2] Erreur de traitement du webhook :', error);
        res.status(500).json({ error: 'webhook_processing_failed' });
        return;
      }
      res.status(200).json({ received: true });
    }
  );

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'sanle-security-website', version: '2.4.2' });
  });

  // Moyens de paiement et mode disponibles (live / demo / unavailable) pour chaque moyen.
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      currency: CURRENCY,
      methods: methodModes(),
      methodsMeta: PAYMENT_METHODS.map((method) => ({
        id: method.id,
        label: method.label,
        provider: method.provider,
      })),
    });
  });

  // Crée une commande en attente et, en mode réel, la session de paiement du fournisseur choisi.
  app.post('/api/licenses/checkout', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;

    const methodRaw = body.method;
    if (methodRaw !== undefined && !isPaymentMethodId(methodRaw)) {
      res.status(400).json({ error: 'Moyen de paiement invalide.' });
      return;
    }
    const method: PaymentMethodId = isPaymentMethodId(methodRaw) ? methodRaw : 'wave';

    const tier: LicenseTier = isLicenseTier(body.tier) ? body.tier : 'MAX';
    const audience: PlanAudience = isPlanAudience(body.audience) ? body.audience : 'consumer';
    const devices = body.devices === undefined || body.devices === null ? DEFAULT_DEVICES[audience] : body.devices;
    if (!isDeviceOption(audience, devices)) {
      res.status(400).json({ error: 'Nombre d’appareils ou de postes invalide.' });
      return;
    }
    const durationYears: DurationYears = body.durationYears === undefined ? 1 : (body.durationYears as DurationYears);
    if (!isDurationYears(durationYears)) {
      res.status(400).json({ error: 'Durée d’abonnement invalide.' });
      return;
    }

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    if (fullName.length < 2 || !email.includes('@') || email.length < 5) {
      res.status(400).json({
        error: 'Veuillez renseigner un nom complet et une adresse e-mail valide.',
      });
      return;
    }

    // Le montant est toujours recalculé côté serveur à partir de la grille FCFA.
    const quote = quotePlan({ tier, audience, devices: devices as number, durationYears });
    const amount = PRICE_OVERRIDE_XOF ?? String(quote.price.total);
    const mode = methodMode(method);
    if (mode === 'unavailable') {
      res.status(503).json({
        error: `Le paiement ${paymentMethodInfo(method).shortLabel} n'est pas encore configuré sur ce serveur. Veuillez réessayer ultérieurement ou choisir un autre moyen de paiement.`,
      });
      return;
    }

    const now = Date.now();
    const order: Order = {
      id: `ord_${crypto.randomBytes(16).toString('hex')}`,
      tier,
      audience,
      devices: devices as number,
      durationYears,
      planName: quote.planName,
      fullName,
      email,
      amount,
      currency: CURRENCY,
      method,
      provider: METHOD_PROVIDER[method],
      status: 'pending',
      createdAt: now,
      expiresAt: now + ORDER_TTL_MS,
    };

    if (mode === 'live') {
      const base = publicBaseUrl(req);
      if (!base.startsWith('https://')) {
        res.status(503).json({
          error:
            "Le paiement en ligne nécessite une URL publique HTTPS (variables PUBLIC_BASE_URL ou RENDER_EXTERNAL_URL).",
        });
        return;
      }
      const successUrl = `${base}/?payment=success&order=${encodeURIComponent(order.id)}`;
      const errorUrl = `${base}/?payment=error&order=${encodeURIComponent(order.id)}`;
      try {
        if (order.provider === 'wave') {
          const session = await createWaveSession(order, successUrl, errorUrl);
          order.providerRef = session.id;
          order.launchUrl = session.wave_launch_url;
          if (session.when_expires) {
            const expires = Date.parse(session.when_expires);
            if (Number.isFinite(expires)) order.expiresAt = expires;
          }
        } else {
          const link = await createHub2PaymentLink(order, successUrl, errorUrl);
          order.providerRef = link.id;
          order.launchUrl = link.url;
        }
      } catch (error) {
        console.error(`[${order.provider}] Création de session impossible :`, error);
        res.status(502).json({
          error:
            order.provider === 'hub2'
              ? hub2UserMessage(error)
              : 'Impossible de contacter Wave pour le moment. Veuillez réessayer dans quelques instants.',
        });
        return;
      }
    }

    orders.set(order.id, order);
    saveOrders();

    res.status(200).json({
      orderId: order.id,
      mode,
      method: order.method,
      provider: order.provider,
      amount: order.amount,
      currency: order.currency,
      launchUrl: order.launchUrl,
      planName: order.planName,
    });
  });

  // Mode démonstration uniquement (moyen de paiement sans clés API) : simule la validation.
  const demoConfirmHandler = async (req: Request, res: Response) => {
    // Aucun moyen de paiement en démonstration sur ce serveur : la route est close.
    if (!DEMO_ALLOWED) {
      res.status(403).json({ error: 'demo_disabled' });
      return;
    }
    const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId : '';
    const order = orders.get(orderId);
    if (!order) {
      res.status(404).json({ error: 'order_not_found' });
      return;
    }
    if (methodMode(order.method) !== 'demo') {
      res.status(403).json({ error: 'demo_disabled' });
      return;
    }
    if (order.status === 'paid') {
      res.json({ status: order.status });
      return;
    }
    if (order.status === 'expired' || Date.now() > order.expiresAt) {
      order.status = 'expired';
      saveOrders();
      res.status(410).json({ error: 'order_expired' });
      return;
    }
    await completeOrder(order, `DEMO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`);
    res.json({ status: order.status });
  };
  app.post('/api/payments/demo-confirm', demoConfirmHandler);
  app.post('/api/payments/wave/demo-confirm', demoConfirmHandler);

  const statusHandler = async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const orderId = typeof req.query.order === 'string' ? req.query.order : '';
    const order = orders.get(orderId);
    if (!order) {
      res.status(404).json({ error: 'order_not_found' });
      return;
    }
    const mode = methodMode(order.method);

    if (order.status === 'pending' && mode === 'live' && order.providerRef) {
      const last = lastProviderCheck.get(order.id) || 0;
      // Hub2 limite GET /payment-links/{id} à 1 requête/seconde ; Wave est interrogé toutes les 3 s.
      const minInterval = order.provider === 'hub2' ? 2000 : 3000;
      if (Date.now() - last > minInterval) {
        lastProviderCheck.set(order.id, Date.now());
        try {
          if (order.provider === 'wave') {
            const session = await retrieveWaveSession(order.providerRef);
            if (session) {
              if (
                session.payment_status === 'succeeded' &&
                String(session.amount ?? '') === order.amount &&
                session.currency === order.currency
              ) {
                await completeOrder(order, session.transaction_id);
              } else if (session.checkout_status === 'expired') {
                order.status = 'expired';
                saveOrders();
              } else if (session.last_payment_error?.message) {
                order.lastError = session.last_payment_error.message;
                saveOrders();
              }
            }
          } else {
            await syncOrderFromHub2(order);
          }
        } catch (error) {
          console.warn(`[${order.provider}] Vérification différée impossible :`, error);
        }
      }
    }

    if (order.status === 'pending' && Date.now() > order.expiresAt) {
      order.status = 'expired';
      saveOrders();
    }

    res.json({
      status: order.status,
      orderId: order.id,
      method: order.method,
      provider: order.provider,
      tier: order.tier,
      audience: order.audience,
      devices: order.devices,
      durationYears: order.durationYears,
      discountLabel: DURATION_DISCOUNTS[order.durationYears],
      planName: order.planName,
      amount: order.amount,
      currency: order.currency,
      mode,
      launchUrl: order.status === 'pending' ? order.launchUrl : undefined,
      key: order.status === 'paid' ? order.licenseKey : undefined,
      transactionId: order.status === 'paid' ? order.transactionId : undefined,
      error: order.lastError,
    });
  };
  app.get('/api/payments/status', statusHandler);
  // Alias conservé pour les clients qui interrogeaient l'ancienne route dédiée à Wave.
  app.get('/api/payments/wave/status', statusHandler);

  app.get('/api/cybermap/snapshot', (_req: Request, res: Response) => {
    const minuteJitter = Math.floor((Date.now() / 15000) % 45);
    const totalDetected = 14820 + minuteJitter * 3;
    const totalMitigated = totalDetected - 136;

    res.setHeader('Cache-Control', 'no-store');
    res.json({
      stats: {
        totalDetected,
        totalMitigated,
        eventsPerMinute: 46 + (minuteJitter % 14),
        topTargetedCountries: [
          { countryCode: 'CI', country: "Côte d'Ivoire", city: 'Abidjan', count: 1680 + minuteJitter },
          { countryCode: 'SN', country: 'Sénégal', city: 'Dakar', count: 940 + Math.floor(minuteJitter / 2) },
          { countryCode: 'NG', country: 'Nigeria', city: 'Lagos', count: 1420 + minuteJitter },
          { countryCode: 'FR', country: 'France', city: 'Paris', count: 1890 + minuteJitter },
          { countryCode: 'US', country: 'États-Unis', city: 'New York', count: 2310 + minuteJitter },
        ],
      },
      recentAlerts: [
        {
          id: 'al-ci-1',
          region: 'Afrique de l’Ouest',
          target: "Côte d'Ivoire (Abidjan)",
          vector: 'Phishing Mobile Money & Usurpation Bancaire',
          severity: 'high',
          status: 'Bloqué par Bouclier Web SANLE',
        },
        {
          id: 'al-wa-2',
          region: 'Afrique de l’Ouest',
          target: 'Sénégal & Nigeria',
          vector: 'Ransomware par clé USB & Bruteforce RDP',
          severity: 'critical',
          status: 'Neutralisé (Heuristique v2.4.2)',
        },
        {
          id: 'al-intl-3',
          region: 'International',
          target: 'Europe & Amérique du Nord',
          vector: 'Botnets C2 & Exploitation Edge Gateways',
          severity: 'high',
          status: 'Filtré par Pare-feu L7',
        },
      ],
    });
  });

  // Filet de sécurité : erreurs des routes API (JSON invalide, corps trop volumineux, exception).
  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      next(error);
      return;
    }
    const status = (error as { status?: unknown } | null)?.status;
    if (typeof status === 'number' && status >= 400 && status < 500) {
      res.status(status).json({ error: 'invalid_request' });
      return;
    }
    console.error('[server] Erreur non gérée :', error);
    res.status(500).json({ error: 'internal_error' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(MODULE_DIR, 'dist');
    const indexHtml = path.resolve(distDir, 'index.html');
    app.use(express.static(distDir, { dotfiles: 'deny', index: 'index.html' }));
    app.get('*', (_req: Request, res: Response) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`SANLE SECURITY Website server listening on http://${HOST}:${PORT}`);
    const modes = methodModes();
    for (const method of PAYMENT_METHODS) {
      const mode = modes[method.id];
      console.log(
        `[paiement] ${method.label} : ${
          mode === 'live'
            ? `LIVE${method.provider === 'hub2' ? ` (Hub2 ${HUB2_ENVIRONMENT})` : ''}`
            : mode === 'demo'
              ? 'DÉMO (clés API absentes — paiement simulé)'
              : 'INDISPONIBLE (clés API absentes en production)'
        }`
      );
    }
    console.log(
      `[paiement] Grille FCFA active${
        PRICE_OVERRIDE_XOF ? ` · MONTANT FORCÉ À ${formatFcfa(Number(PRICE_OVERRIDE_XOF))} (SANLE_PRICE_OVERRIDE_XOF)` : ''
      }`
    );
  });
}

void startServer();
