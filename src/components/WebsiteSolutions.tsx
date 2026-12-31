import { useState } from 'react';
import { Check, ShieldCheck, Users, Building, CreditCard } from 'lucide-react';
import { createCheckoutPlan, type CheckoutPlan } from '../types/checkout';
import {
  computePlanPrice,
  formatNumber,
  type DurationYears,
  type LicenseTier,
  type PlanAudience,
} from '../pricing';

interface WebsiteSolutionsProps {
  onOpenCheckout: (plan: CheckoutPlan) => void;
}

export function WebsiteSolutions({ onOpenCheckout }: WebsiteSolutionsProps) {
  const [audience, setAudience] = useState<PlanAudience>('consumer');
  const [duration, setDuration] = useState<DurationYears>(1);
  const [deviceCount, setDeviceCount] = useState<number>(3);

  const handleAudienceChange = (next: PlanAudience) => {
    setAudience(next);
    setDeviceCount(next === 'consumer' ? 3 : 15);
  };

  const deviceOptions = audience === 'consumer' ? [1, 3, 5, 10] : [5, 15, 50, 100];

  /** Prix annuel en FCFA pour la sélection courante (remise de durée incluse). */
  const getAnnualPrice = (tier: LicenseTier) =>
    computePlanPrice({ tier, audience, devices: deviceCount, durationYears: duration }).annual;

  const plans =
    audience === 'consumer'
      ? {
          pro: {
            kicker: 'Essentiel',
            name: 'SANLE Antivirus Plus',
            desc: 'Protection solide et légère contre les menaces courantes, le phishing et les malwares USB.',
            features: [
              'Analyse antivirus en temps réel & heuristique',
              'Bouclier USB & blocage des autoruns',
              'Protection anti-phishing & contre-mesures Web',
              "Contrôle d'intégrité SHA-256 des fichiers",
              'Compatible Windows, Linux & macOS',
            ],
            cta: 'Choisir cette formule',
          },
          max: {
            badge: 'Recommandé · Meilleure vente',
            kicker: 'Protection Complète 360°',
            name: 'SANLE Total Cyber Defense',
            desc: 'La suite complète multi-plateformes avec anti-ransomware immuable, pare-feu avancé et VPN.',
            features: [
              'Tout ce qui est inclus dans Antivirus Plus',
              'Bouclier Anti-Ransomware & dossiers immuables',
              'Pare-feu bidirectionnel L7 & filtrage réseau IDS/IPS',
              'VPN sécurisé haute vitesse inclus (Abidjan, Paris, NY)',
              'Annonces vocales & veille cyber Afrique / Monde en direct',
              'Protection de la vie privée, caméra et micro',
            ],
            cta: 'Commander maintenant',
          },
          ent: {
            kicker: 'Power Users & Familles XL',
            name: 'SANLE Enterprise Ultimate',
            desc: 'Protection maximale pour postes exigeants avec chiffrement Double VPN militaire et audit avancé.',
            features: [
              'Tout ce qui est inclus dans Total Cyber Defense',
              'Double VPN militaire multi-sauts (No-Log garanti)',
              'Protection renforcée Linux CLI & environnement macOS',
              'Renseignement sur les menaces CI-CERT & alertes en direct',
              'Support prioritaire par ingénieurs cybersécurité 24/7',
            ],
            cta: 'Choisir Ultimate',
          },
        }
      : {
          pro: {
            kicker: 'PME & Bureaux',
            name: 'SANLE Business Core',
            desc: 'Défense des postes de travail Windows, Linux et Mac contre les rançongiciels et clés USB infectées.',
            features: [
              'Déploiement rapide sur postes Windows, Linux (.deb) & Mac',
              'Contrôle strict des ports USB & périphériques externes',
              'Protection contre la fraude bancaire & Mobile Money',
              "Vérification d'intégrité SHA-256 & quarantaine centralisée",
              'Support technique entreprise heures ouvrées',
            ],
            cta: 'Choisir Business Core',
          },
          max: {
            badge: 'Recommandé · Flottes & Serveurs',
            kicker: 'Défense Entreprise 360°',
            name: 'SANLE Gravity Cyber Suite',
            desc: 'La protection professionnelle complète pour PME, banques, fintechs et opérateurs multisites.',
            features: [
              'Tout ce qui est inclus dans Business Core',
              'Bouclier Anti-Ransomware immuable sur dossiers critiques',
              'Pare-feu bidirectionnel L7 & détection IDS/IPS temps réel',
              'Passerelle VPN chiffrée WireGuard pour équipes distantes',
              'Veille vocale & carte des cyberattaques Afrique / CI-CERT',
              'Audit des vulnérabilités et journaux exportables',
            ],
            cta: 'Déployer Gravity Suite',
          },
          ent: {
            kicker: 'Infrastructures Critiques & SOC',
            name: 'SANLE Enterprise Ultimate',
            desc: 'Pour flottes étendues, datacenters Linux et gouvernements exigeant une résilience maximale.',
            features: [
              'Tout ce qui est inclus dans Gravity Cyber Suite',
              'Double VPN militaire multi-sauts & isolation réseau',
              'Protection serveurs Linux (systemd / CLI) & Windows Server',
              'Flux de renseignement CI-CERT, ARTCI & menaces APT',
              'Ingénieurs cybersécurité dédiés 24/7 avec SLA garanti',
            ],
            cta: 'Choisir Enterprise',
          },
        };

  const unitLabel: CheckoutPlan['unitLabel'] = audience === 'consumer' ? 'appareil' : 'poste';

  const selectPlan = (tier: LicenseTier) => {
    onOpenCheckout(
      createCheckoutPlan({
        tier,
        audience,
        devices: deviceCount,
        durationYears: duration,
      })
    );
  };

  return (
    <section id="solutions" className="border-t border-line bg-surface/50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-text">
            Offres &amp; Abonnements
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Choisissez la cyberdéfense adaptée à vos besoins
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Des formules conçues pour les particuliers exigeants, les familles et les entreprises soucieuses de leur sécurité. Essai gratuit de 30 jours, sans engagement.
          </p>

          <div className="mt-8 inline-flex items-center rounded-xl border border-line bg-surface-2 p-1">
            <button
              type="button"
              onClick={() => handleAudienceChange('consumer')}
              className={`flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                audience === 'consumer'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Users className="h-4 w-4 text-emerald-500" />
              Particuliers &amp; Familles
            </button>
            <button
              type="button"
              onClick={() => handleAudienceChange('business')}
              className={`flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                audience === 'business'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Building className="h-4 w-4 text-sky-500" />
              PME &amp; Entreprises
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-ink-muted">
            <div className="flex items-center gap-2">
              <span className="font-medium text-ink">Durée :</span>
              <div className="inline-flex rounded-lg border border-line bg-surface p-0.5">
                {[1, 2, 3].map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setDuration(yr as DurationYears)}
                    className={`rounded-md px-3 py-1 font-semibold cursor-pointer ${
                      duration === yr
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {yr} an{yr > 1 ? 's' : ''} {yr === 2 && '(-20%)'} {yr === 3 && '(-35%)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-medium text-ink">
                {audience === 'consumer' ? 'Appareils :' : 'Postes :'}
              </span>
              <div className="inline-flex rounded-lg border border-line bg-surface p-0.5">
                {deviceOptions.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setDeviceCount(count)}
                    className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                      deviceCount === count
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Tier 1 */}
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-7 shadow-sm hover:border-line-strong transition-all">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                {plans.pro.kicker}
              </span>
              <h3 className="mt-1 text-xl font-bold text-ink">{plans.pro.name}</h3>
              <p className="mt-2 text-xs text-ink-muted">{plans.pro.desc}</p>
            </div>

            <div className="mt-6 flex items-baseline gap-1 border-y border-line py-4">
              <span className="text-3xl font-extrabold text-ink">
                {formatNumber(getAnnualPrice('PRO'))}{' '}
                <span className="text-sm font-bold">FCFA</span>
              </span>
              <span className="text-xs text-ink-muted">
                / an ({deviceCount} {unitLabel}
                {deviceCount > 1 ? 's' : ''})
              </span>
            </div>

            <ul className="mt-6 space-y-3 text-xs text-ink-2 flex-1">
              {plans.pro.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => selectPlan('PRO')}
              className="mt-8 w-full rounded-xl border border-line bg-surface-2 py-3 text-xs font-bold text-ink hover:border-line-strong hover:bg-surface-hover transition-colors cursor-pointer"
            >
              {plans.pro.cta}
            </button>
          </div>

          {/* Tier 2 */}
          <div className="relative flex flex-col rounded-2xl border-2 border-[#22d07a] bg-surface p-7 shadow-xl shadow-emerald-500/10 lg:scale-[1.03] z-10">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#22d07a] px-3.5 py-1 text-[11px] font-bold text-[#08150f] uppercase tracking-wide">
              {plans.max.badge}
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-accent-text">
                {plans.max.kicker}
              </span>
              <h3 className="mt-1 text-2xl font-bold text-ink">{plans.max.name}</h3>
              <p className="mt-2 text-xs text-ink-muted">{plans.max.desc}</p>
            </div>

            <div className="mt-6 flex items-baseline gap-1 border-y border-line py-4">
              <span className="text-4xl font-extrabold text-ink">
                {formatNumber(getAnnualPrice('MAX'))}{' '}
                <span className="text-base font-bold">FCFA</span>
              </span>
              <span className="text-xs text-ink-muted">
                / an ({deviceCount} {unitLabel}
                {deviceCount > 1 ? 's' : ''})
              </span>
            </div>

            <ul className="mt-6 space-y-3 text-xs text-ink flex-1">
              {plans.max.features.map((feat, idx) => (
                <li key={idx} className={`flex items-start gap-2.5 ${idx === 0 ? 'font-medium' : ''}`}>
                  <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span
                    className={
                      idx === 1 ? 'font-semibold text-emerald-600 dark:text-emerald-400' : ''
                    }
                  >
                    {feat}
                  </span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => selectPlan('MAX')}
              className="mt-8 w-full rounded-xl bg-[#22d07a] py-3.5 text-xs font-bold text-[#08150f] shadow-lg hover:bg-[#32df89] transition-all cursor-pointer"
            >
              {plans.max.cta}
            </button>
          </div>

          {/* Tier 3 */}
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-7 shadow-sm hover:border-line-strong transition-all">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                {plans.ent.kicker}
              </span>
              <h3 className="mt-1 text-xl font-bold text-ink">{plans.ent.name}</h3>
              <p className="mt-2 text-xs text-ink-muted">{plans.ent.desc}</p>
            </div>

            <div className="mt-6 flex items-baseline gap-1 border-y border-line py-4">
              <span className="text-3xl font-extrabold text-ink">
                {formatNumber(getAnnualPrice('ENT'))}{' '}
                <span className="text-sm font-bold">FCFA</span>
              </span>
              <span className="text-xs text-ink-muted">
                / an ({deviceCount} {unitLabel}
                {deviceCount > 1 ? 's' : ''})
              </span>
            </div>

            <ul className="mt-6 space-y-3 text-xs text-ink-2 flex-1">
              {plans.ent.features.map((feat, idx) => (
                <li key={idx} className={`flex items-start gap-2.5 ${idx === 0 ? 'font-medium' : ''}`}>
                  <Check className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => selectPlan('ENT')}
              className="mt-8 w-full rounded-xl border border-line bg-surface-2 py-3 text-xs font-bold text-ink hover:border-line-strong hover:bg-surface-hover transition-colors cursor-pointer"
            >
              {plans.ent.cta}
            </button>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-2 text-center text-xs text-ink-muted">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            Garantie « Satisfait ou remboursé » pendant 30 jours · Installation en 2 minutes
          </span>
          <span className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-500" />
            Paiement sécurisé en FCFA : Wave, Orange Money, carte Visa / Mastercard (carte Wave, Djamo)
          </span>
        </div>
      </div>
    </section>
  );
}
