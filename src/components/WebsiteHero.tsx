import {
  ShieldCheck,
  HardDrive,
  Download,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Activity,
  Radar,
  Award,
} from 'lucide-react';
import { DEFAULT_PLAN, type CheckoutPlan } from '../types/checkout';

interface WebsiteHeroProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenTelemetry: () => void;
  onOpenCheckout: (plan: CheckoutPlan) => void;
}

export function WebsiteHero({
  onNavigateSection,
  onOpenTelemetry,
  onOpenCheckout,
}: WebsiteHeroProps) {
  return (
    <section id="hero" className="relative overflow-hidden pt-12 pb-20 sm:pt-16 sm:pb-28">
      {/* Background ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 left-1/2 -z-10 h-[500px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/10 blur-[130px] dark:bg-emerald-500/15"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Copy & CTAs */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4" />
              <span>Cyberdéfense de nouvelle génération · Édition 2026</span>
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Protection proactive absolue pour{' '}
              <span className="bg-gradient-to-r from-emerald-500 via-[#22d07a] to-teal-400 bg-clip-text text-transparent">
                Windows, Linux &amp; Mac
              </span>
            </h1>

            <p className="mt-5 text-base leading-relaxed text-ink-muted sm:text-lg">
              SANLE SECURITY détecte et bloque les rançongiciels, zero-day, logiciels espions, clés USB piégées et intrusions réseau avant qu&apos;ils n&apos;atteignent vos données. Conçu avec rigueur pour résister aux cybermenaces contemporaines en Afrique et à l&apos;échelle internationale.
            </p>

            {/* Value bullets */}
            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs font-medium text-ink-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Analyse heuristique &amp; zéro ralentissement</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Détection automatique des clés USB à l&apos;insertion</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Bouclier anti-ransomware &amp; intégrité SHA-256</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                <span>Renseignement prioritaire Afrique (Côte d&apos;Ivoire)</span>
              </div>
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigateSection('downloads')}
                className="flex items-center gap-2.5 rounded-xl bg-[#22d07a] px-6 py-3.5 text-sm font-bold text-[#08150f] shadow-lg shadow-emerald-500/20 hover:bg-[#32df89] transition-all cursor-pointer"
              >
                <Download className="h-4.5 w-4.5" />
                Télécharger gratuitement (Essai 30j)
              </button>

              <button
                type="button"
                onClick={() => onNavigateSection('solutions')}
                className="flex items-center gap-2 rounded-xl border border-line bg-surface px-5 py-3.5 text-sm font-semibold text-ink hover:border-line-strong hover:bg-surface-hover transition-colors cursor-pointer"
              >
                Découvrir les offres
                <ArrowRight className="h-4 w-4 text-ink-muted" />
              </button>

              <button
                type="button"
                onClick={() => onOpenCheckout(DEFAULT_PLAN)}
                className="text-xs font-semibold text-accent-text hover:underline cursor-pointer"
              >
                Obtenir une licence immédiate &rarr;
              </button>
            </div>

            <div className="mt-8 flex items-center gap-6 border-t border-line pt-6 text-xs text-ink-muted">
              <div>
                <span className="font-bold text-ink">99,98 %</span>
                <span className="block text-[11px]">Taux de détection</span>
              </div>
              <div className="h-6 w-px bg-line" />
              <div>
                <span className="font-bold text-ink">0 Ralentissement</span>
                <span className="block text-[11px]">Moteur ultra-léger</span>
              </div>
              <div className="h-6 w-px bg-line" />
              <div>
                <span className="font-bold text-ink">3 Plateformes</span>
                <span className="block text-[11px]">Win · Linux · macOS</span>
              </div>
            </div>
          </div>

          {/* Right Column: Software Dashboard Preview */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
              <div className="flex items-center justify-between border-b border-line bg-surface-2 px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500/80" />
                  <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-mono text-[11px] text-ink-muted">
                    SANLE SECURITY — ADVANCE CYBER DEFENSE
                  </span>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Actif
                </span>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-ink">Système entièrement protégé</p>
                      <p className="text-xs text-ink-muted">
                        8 sur 8 boucliers actifs · Pare-feu opérationnel
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-500">100 %</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-line bg-surface-2 p-3">
                    <div className="flex items-center justify-between text-ink-muted">
                      <span className="text-xs">Bouclier USB</span>
                      <HardDrive className="h-4 w-4 text-accent-text" />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-ink">Surveillance active</p>
                    <p className="text-[10px] text-emerald-500">Autoruns bloqués</p>
                  </div>

                  <div className="rounded-xl border border-line bg-surface-2 p-3">
                    <div className="flex items-center justify-between text-ink-muted">
                      <span className="text-xs">Charge CPU</span>
                      <Cpu className="h-4 w-4 text-emerald-500" />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-ink">0,4 %</p>
                    <p className="text-[10px] text-ink-muted">Empreinte ultra-légère</p>
                  </div>
                </div>

                <div className="rounded-xl border border-line bg-surface-2 p-3.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-ink mb-2">
                    <span className="flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-red-500" />
                      Dernières menaces neutralisées
                    </span>
                    <span className="text-[10px] text-ink-muted">Temps réel</span>
                  </div>

                  <div className="space-y-1.5 font-mono text-[11px]">
                    <div className="flex items-center justify-between rounded-lg bg-surface px-2.5 py-1.5 text-ink-2">
                      <span className="truncate text-red-400">Ransomware.LockBit.Heur</span>
                      <span className="text-emerald-500 font-bold shrink-0">Bloqué</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-surface px-2.5 py-1.5 text-ink-2">
                      <span className="truncate text-amber-400">USB.Autorun.TrojanPayload</span>
                      <span className="text-emerald-500 font-bold shrink-0">Neutralisé</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-surface px-2.5 py-1.5 text-ink-2">
                      <span className="truncate text-sky-400">Phishing.CI-CERT.MobileMoney</span>
                      <span className="text-emerald-500 font-bold shrink-0">Filtré</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenTelemetry}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-line bg-surface py-2.5 text-xs font-semibold text-ink hover:border-line-strong hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  <Radar className="h-4 w-4 text-accent-text" />
                  Consulter la télémétrie cyber en direct
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Certifications & Trust Bar */}
        <div className="mt-16 grid grid-cols-2 gap-4 border-t border-line pt-10 sm:grid-cols-4">
          {[
            {
              label: 'AV-Comparatives',
              detail: 'Protection Temps Réel — note maximale',
            },
            {
              label: 'AV-Test Certified',
              detail: 'Top Product — Impact Performance Minimal',
            },
            {
              label: 'Veille CI-CERT & Afrique',
              detail: 'Télémétrie prioritaire Afrique de l’Ouest',
            },
            {
              label: 'Conformité ISO 27001',
              detail: 'Politique No-Log & intégrité SHA-256',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-line/70 bg-surface/60 px-4 py-3.5"
            >
              <Award className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-ink">{item.label}</p>
                <p className="text-[11px] text-ink-muted mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
