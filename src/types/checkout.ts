import {
  DEFAULT_DEVICES,
  formatFcfa,
  formatNumber,
  quotePlan,
  type DurationYears,
  type LicenseTier,
  type PlanAudience,
  type PlanSelection,
} from '../pricing';

export type { DurationYears, LicenseTier, PlanAudience } from '../pricing';

/** Formule sélectionnée transmise à la fenêtre de commande. */
export interface CheckoutPlan {
  tier: LicenseTier;
  audience: PlanAudience;
  name: string;
  /** Prix annuel en FCFA (remise de durée incluse). */
  annualPrice: number;
  /** Montant total à payer en FCFA pour la durée choisie. */
  totalPrice: number;
  devices: number;
  unitLabel: 'appareil' | 'poste';
  durationYears: DurationYears;
  /** Remise appliquée sur la durée (ex. "-20 %"). */
  discountLabel?: string;
}

/** Construit la formule à partir de la sélection (prix recalculés côté client, revérifiés côté serveur). */
export function createCheckoutPlan(selection: PlanSelection): CheckoutPlan {
  const quote = quotePlan(selection);
  return {
    tier: quote.tier,
    audience: quote.audience,
    name: quote.planName,
    annualPrice: quote.price.annual,
    totalPrice: quote.price.total,
    devices: quote.devices,
    unitLabel: quote.audience === 'consumer' ? 'appareil' : 'poste',
    durationYears: quote.durationYears,
    discountLabel: quote.price.discountLabel,
  };
}

/** Formule par défaut : SANLE Total Cyber Defense, 3 appareils, 1 an. */
export const DEFAULT_PLAN: CheckoutPlan = createCheckoutPlan({
  tier: 'MAX',
  audience: 'consumer',
  devices: DEFAULT_DEVICES.consumer,
  durationYears: 1,
});

/** Prix annuel en FCFA formaté sans devise (ex. "29 500"). */
export function formatPlanAnnual(plan: CheckoutPlan): string {
  return formatNumber(plan.annualPrice);
}

/** Montant total en FCFA formaté (ex. "29 500 FCFA"). */
export function formatPlanTotal(plan: CheckoutPlan): string {
  return formatFcfa(plan.totalPrice);
}

export function formatPlanDuration(plan: CheckoutPlan): string {
  const years = `${plan.durationYears} an${plan.durationYears > 1 ? 's' : ''}`;
  return plan.discountLabel ? `${years} (${plan.discountLabel})` : years;
}

export function formatPlanDevices(plan: CheckoutPlan): string {
  return `${plan.devices} ${plan.unitLabel}${plan.devices > 1 ? 's' : ''}`;
}
