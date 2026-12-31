import React from 'react';
import { Check, Minus } from 'lucide-react';
import { createCheckoutPlan, type CheckoutPlan } from '../types/checkout';
import { formatNumber } from '../pricing';

interface WebsiteComparisonProps {
  onOpenCheckout: (plan: CheckoutPlan) => void;
}

/** Formules particuliers (3 appareils, 1 an) ; les prix sont recalculés depuis la grille FCFA. */
const COMPARISON_PLANS: Record<'PRO' | 'MAX' | 'ENT', CheckoutPlan> = {
  PRO: createCheckoutPlan({ tier: 'PRO', audience: 'consumer', devices: 3, durationYears: 1 }),
  MAX: createCheckoutPlan({ tier: 'MAX', audience: 'consumer', devices: 3, durationYears: 1 }),
  ENT: createCheckoutPlan({ tier: 'ENT', audience: 'consumer', devices: 3, durationYears: 1 }),
};

function PlanPriceNote({ plan }: { plan: CheckoutPlan }) {
  return (
    <div className="mt-0.5 text-[11px] font-medium text-ink-muted">
      {formatNumber(plan.annualPrice)} FCFA / an
    </div>
  );
}

export function WebsiteComparison({ onOpenCheckout }: WebsiteComparisonProps) {
  const rows = [
    {
      category: 'Protection Antivirus & Détection',
      items: [
        { name: 'Analyse antivirus en temps réel & heuristique', pro: true, max: true, ent: true },
        { name: 'Détection et désarmement automatique des clés USB', pro: true, max: true, ent: true },
        { name: 'Inspection des autoruns et charges malveillantes', pro: true, max: true, ent: true },
        { name: 'Protection anti-phishing bancaire & Mobile Money', pro: true, max: true, ent: true },
        { name: 'Contrôle d’intégrité SHA-256 des fichiers système', pro: true, max: true, ent: true },
      ],
    },
    {
      category: 'Sécurité Avancée & Anti-Ransomware',
      items: [
        { name: 'Bouclier anti-ransomware avec dossiers immuables', pro: false, max: true, ent: true },
        { name: 'Pare-feu bidirectionnel applicatif L7', pro: 'Base', max: true, ent: true },
        { name: 'Système de détection & prévention d’intrusions (IDS/IPS)', pro: false, max: true, ent: true },
        { name: 'Filtrage DNS & protection contre les botnets C2', pro: false, max: true, ent: true },
        { name: 'Verrouillage anti-tamper (anti-falsification du logiciel)', pro: true, max: true, ent: true },
      ],
    },
    {
      category: 'Réseau, VPN & Confidentialité',
      items: [
        { name: 'VPN sécurisé haute vitesse', pro: false, max: 'Inclus (Standard)', ent: 'Illimité' },
        { name: 'Double VPN militaire multi-sauts (No-Log certifié)', pro: false, max: false, ent: true },
        { name: 'Protection de la webcam et du microphone', pro: false, max: true, ent: true },
        { name: 'Annonces vocales de cyberattaques à la connexion Internet', pro: false, max: true, ent: true },
      ],
    },
    {
      category: 'Plateformes & Support Technique',
      items: [
        { name: 'Compatibilité Windows 10 & 11 (64-bit)', pro: true, max: true, ent: true },
        { name: 'Compatibilité Linux (Ubuntu, Debian, Kali, Mint, Fedora)', pro: true, max: true, ent: true },
        { name: 'Compatibilité macOS / MacBook (Apple Silicon & Intel)', pro: true, max: true, ent: true },
        { name: 'Support technique dédié par des ingénieurs cyber', pro: 'Standard', max: 'Prioritaire', ent: '24/7 Dédié' },
      ],
    },
  ];

  return (
    <section id="comparison" className="border-t border-line bg-surface/50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-text">
            Comparatif Détaillé
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Tableau comparatif des fonctionnalités
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Comparez en détail les capacités défensives de chaque formule SANLE SECURITY.
          </p>
        </div>

        <div className="mt-12 overflow-x-auto rounded-2xl border border-line bg-surface shadow-md">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-line bg-surface-2 text-xs font-semibold text-ink">
                <th className="py-4 px-6 font-bold text-sm w-2/5">Fonctionnalités</th>
                <th className="py-4 px-4 text-center w-1/5">
                  <div className="font-bold text-ink">Antivirus Plus</div>
                  <PlanPriceNote plan={COMPARISON_PLANS.PRO} />
                  <button
                    type="button"
                    onClick={() => onOpenCheckout(COMPARISON_PLANS.PRO)}
                    className="mt-1.5 text-[11px] font-semibold text-accent-text hover:underline cursor-pointer"
                  >
                    Choisir
                  </button>
                </th>
                <th className="py-4 px-4 text-center w-1/5 bg-emerald-500/10 border-x border-emerald-500/20">
                  <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-[#08150f] uppercase">
                    Recommandé
                  </span>
                  <div className="mt-1 font-bold text-ink">Total Cyber Defense</div>
                  <PlanPriceNote plan={COMPARISON_PLANS.MAX} />
                  <button
                    type="button"
                    onClick={() => onOpenCheckout(COMPARISON_PLANS.MAX)}
                    className="mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                  >
                    Commander
                  </button>
                </th>
                <th className="py-4 px-4 text-center w-1/5">
                  <div className="font-bold text-ink">Enterprise Ultimate</div>
                  <PlanPriceNote plan={COMPARISON_PLANS.ENT} />
                  <button
                    type="button"
                    onClick={() => onOpenCheckout(COMPARISON_PLANS.ENT)}
                    className="mt-1.5 text-[11px] font-semibold text-accent-text hover:underline cursor-pointer"
                  >
                    Choisir
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-xs">
              {rows.map((group, gIdx) => (
                <React.Fragment key={gIdx}>
                  <tr className="bg-surface-2/60">
                    <td colSpan={4} className="py-3 px-6 font-bold uppercase tracking-wider text-accent-text text-[11px]">
                      {group.category}
                    </td>
                  </tr>
                  {group.items.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-surface-hover transition-colors">
                      <td className="py-3 px-6 text-ink-2 font-medium">{row.name}</td>
                      <td className="py-3 px-4 text-center">
                        {typeof row.pro === 'boolean' ? (
                          row.pro ? (
                            <Check className="h-4 w-4 text-emerald-500 mx-auto" />
                          ) : (
                            <Minus className="h-4 w-4 text-ink-subtle mx-auto" />
                          )
                        ) : (
                          <span className="font-semibold text-ink-muted">{row.pro}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center bg-emerald-500/5 border-x border-emerald-500/15">
                        {typeof row.max === 'boolean' ? (
                          row.max ? (
                            <Check className="h-4.5 w-4.5 text-emerald-500 font-bold mx-auto" />
                          ) : (
                            <Minus className="h-4 w-4 text-ink-subtle mx-auto" />
                          )
                        ) : (
                          <span className="font-bold text-emerald-600 dark:text-emerald-400">{row.max}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {typeof row.ent === 'boolean' ? (
                          row.ent ? (
                            <Check className="h-4 w-4 text-emerald-500 mx-auto" />
                          ) : (
                            <Minus className="h-4 w-4 text-ink-subtle mx-auto" />
                          )
                        ) : (
                          <span className="font-semibold text-sky-500">{row.ent}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
