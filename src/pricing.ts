/**
 * Grille tarifaire SANLE SECURITY en FCFA (XOF).
 * Module partagé entre le site (React) et le serveur (Express) : le serveur
 * recalcule toujours le montant à partir de la sélection, jamais du client.
 */

export type LicenseTier = 'PRO' | 'MAX' | 'ENT';
export type PlanAudience = 'consumer' | 'business';
export type PaymentMethodId = 'wave' | 'orange_money' | 'card';
export type PaymentProvider = 'wave' | 'hub2';
export type DurationYears = 1 | 2 | 3;

export const CURRENCY = 'XOF';
export const CURRENCY_LABEL = 'FCFA';

/**
 * Prix annuel de base en FCFA (TTC) : pour 3 appareils (particuliers) ou 15 postes (entreprises).
 * Équivalent arrondi au multiple de 500 FCFA de l'ancienne grille en euros (1 € = 655,957 FCFA),
 * avec SANLE Antivirus Plus à 15 500 FCFA (prix public de l'antivirus).
 */
export const PLAN_BASE_PRICES: Record<PlanAudience, Record<LicenseTier, number>> = {
  consumer: {
    PRO: 15500, // SANLE Antivirus Plus
    MAX: 29500, // SANLE Total Cyber Defense
    ENT: 52500, // SANLE Enterprise Ultimate
  },
  business: {
    PRO: 26500, // SANLE Business Core
    MAX: 39500, // SANLE Gravity Cyber Suite
    ENT: 59500, // SANLE Enterprise Ultimate (Entreprises)
  },
};

export const PLAN_NAMES: Record<PlanAudience, Record<LicenseTier, string>> = {
  consumer: {
    PRO: 'SANLE Antivirus Plus',
    MAX: 'SANLE Total Cyber Defense',
    ENT: 'SANLE Enterprise Ultimate',
  },
  business: {
    PRO: 'SANLE Business Core',
    MAX: 'SANLE Gravity Cyber Suite',
    ENT: 'SANLE Enterprise Ultimate',
  },
};

export const DEVICE_OPTIONS: Record<PlanAudience, number[]> = {
  consumer: [1, 3, 5, 10],
  business: [5, 15, 50, 100],
};

export const DEFAULT_DEVICES: Record<PlanAudience, number> = { consumer: 3, business: 15 };

/** Multiplicateurs par nombre d'appareils (particuliers) ou de postes (entreprises). */
export const DEVICE_MULTIPLIERS: Record<PlanAudience, Record<number, number>> = {
  consumer: { 1: 0.7, 3: 1, 5: 1.4, 10: 2.2 },
  business: { 5: 3.2, 15: 7.5, 50: 19.5, 100: 34 },
};

export const DURATION_MULTIPLIERS: Record<DurationYears, number> = { 1: 1, 2: 0.8, 3: 0.65 };
export const DURATION_DISCOUNTS: Record<DurationYears, string | undefined> = {
  1: undefined,
  2: '-20 %',
  3: '-35 %',
};

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  provider: PaymentProvider;
  label: string;
  /** Libellé court pour les boutons et les messages. */
  shortLabel: string;
  description: string;
  /** Instruction affichée pendant l'attente de confirmation. */
  waitingTitle: string;
  waitingHint: string;
  /** Libellé du lien vers la page de paiement (mode réel). */
  openLabel: string;
  /** Libellé du bouton de validation simulée (mode démonstration). */
  demoLabel: string;
}

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: 'wave',
    provider: 'wave',
    label: 'Wave',
    shortLabel: 'Wave',
    description: 'Paiement immédiat depuis votre application Wave.',
    waitingTitle: 'Validez le prélèvement dans votre application Wave',
    waitingHint:
      "Confirmez le paiement dans votre application Wave. Votre clé de licence s'affichera automatiquement dès la confirmation.",
    openLabel: 'Ouvrir la page de paiement Wave',
    demoLabel: 'Simuler la validation Wave',
  },
  {
    id: 'orange_money',
    provider: 'hub2',
    label: 'Orange Money',
    shortLabel: 'Orange Money',
    description: 'Paiement depuis votre téléphone via Orange Money.',
    waitingTitle: 'Validez le paiement Orange Money sur votre téléphone',
    waitingHint:
      "Confirmez le paiement Orange Money sur la page sécurisée. Votre clé de licence s'affichera automatiquement dès la confirmation.",
    openLabel: 'Ouvrir la page de paiement Orange Money',
    demoLabel: 'Simuler la validation Orange Money',
  },
  {
    id: 'card',
    provider: 'hub2',
    label: 'Carte Visa / Mastercard',
    shortLabel: 'Carte bancaire',
    description: 'Carte Wave, carte Djamo, carte Visa ou Mastercard.',
    waitingTitle: 'Réglez votre commande par carte bancaire',
    waitingHint:
      "Saisissez votre carte (carte Wave, Djamo, Visa ou Mastercard) sur la page de paiement sécurisée. Votre clé de licence s'affichera automatiquement dès la confirmation.",
    openLabel: 'Ouvrir la page de paiement par carte',
    demoLabel: 'Simuler la validation par carte',
  },
];

export function paymentMethodInfo(id: PaymentMethodId): PaymentMethodInfo {
  return PAYMENT_METHODS.find((method) => method.id === id) ?? PAYMENT_METHODS[0];
}

export function isPaymentMethodId(value: unknown): value is PaymentMethodId {
  return value === 'wave' || value === 'orange_money' || value === 'card';
}

export interface PlanSelection {
  tier: LicenseTier;
  audience: PlanAudience;
  devices: number;
  durationYears: DurationYears;
}

export interface PlanPrice {
  /** Prix annuel en FCFA (remise de durée incluse), arrondi au multiple de 5 FCFA. */
  annual: number;
  /** Montant total à payer en FCFA pour toute la durée. */
  total: number;
  /** Prix annuel de base (3 appareils / 15 postes) en FCFA. */
  base: number;
  devices: number;
  durationYears: DurationYears;
  discountLabel?: string;
  currency: typeof CURRENCY;
}

export interface PlanQuote extends PlanSelection {
  planName: string;
  price: PlanPrice;
}

export function isPlanAudience(value: unknown): value is PlanAudience {
  return value === 'consumer' || value === 'business';
}

export function isLicenseTier(value: unknown): value is LicenseTier {
  return value === 'PRO' || value === 'MAX' || value === 'ENT';
}

export function isDurationYears(value: unknown): value is DurationYears {
  return value === 1 || value === 2 || value === 3;
}

export function isDeviceOption(audience: PlanAudience, devices: unknown): boolean {
  return (
    typeof devices === 'number' &&
    Number.isInteger(devices) &&
    Object.prototype.hasOwnProperty.call(DEVICE_MULTIPLIERS[audience], String(devices))
  );
}

/** Arrondi au multiple de 5 FCFA (plus petite coupure en circulation). */
function roundTo5(value: number): number {
  return Math.round(value / 5) * 5;
}

export function computePlanPrice(selection: PlanSelection): PlanPrice {
  const base = PLAN_BASE_PRICES[selection.audience]?.[selection.tier] ?? PLAN_BASE_PRICES.consumer.PRO;
  const deviceMultiplier = DEVICE_MULTIPLIERS[selection.audience]?.[selection.devices] ?? 1;
  const durationMultiplier = DURATION_MULTIPLIERS[selection.durationYears] ?? 1;
  const annual = roundTo5(base * deviceMultiplier * durationMultiplier);
  return {
    annual,
    total: annual * selection.durationYears,
    base,
    devices: selection.devices,
    durationYears: selection.durationYears,
    discountLabel: DURATION_DISCOUNTS[selection.durationYears],
    currency: CURRENCY,
  };
}

/** Devis complet (nom de la formule + prix) pour une sélection. */
export function quotePlan(selection: PlanSelection): PlanQuote {
  return {
    ...selection,
    planName: PLAN_NAMES[selection.audience]?.[selection.tier] ?? PLAN_NAMES.consumer.PRO,
    price: computePlanPrice(selection),
  };
}

/** Formate un entier avec espaces insécables : 15500 -> "15 500". */
export function formatNumber(amount: number): string {
  const rounded = Math.round(amount);
  return String(rounded).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
}

/** Formate un montant en FCFA : 15500 -> "15 500 FCFA". */
export function formatFcfa(amount: number): string {
  return `${formatNumber(amount)} ${CURRENCY_LABEL}`;
}
