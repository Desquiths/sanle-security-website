import { useEffect, useState } from 'react';
import {
  Radar,
  Activity,
  Globe2,
  ShieldCheck,
  ArrowRight,
  Zap,
} from 'lucide-react';

interface WebsiteLiveThreatsSectionProps {
  onOpenLiveMap: () => void;
}

export function WebsiteLiveThreatsSection({ onOpenLiveMap }: WebsiteLiveThreatsSectionProps) {
  const [stats, setStats] = useState({
    detected: 14820,
    mitigated: 14684,
    intensity: 48,
    ciEvents: 1680,
  });

  const efficacy = stats.detected > 0 ? ((stats.mitigated / stats.detected) * 100).toFixed(1).replace('.', ',') : '—';

  useEffect(() => {
    let active = true;
    void fetch('/api/cybermap/snapshot')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.stats) return;
        setStats({
          detected: data.stats.totalDetected,
          mitigated: data.stats.totalMitigated,
          intensity: data.stats.eventsPerMinute,
          ciEvents:
            data.stats.topTargetedCountries?.find(
              (c: { countryCode: string }) => c.countryCode === 'CI'
            )?.count ?? 1680,
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="threatmap" className="py-20 sm:py-28 relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-line bg-gradient-to-br from-surface via-surface-2 to-surface p-8 sm:p-12 shadow-2xl">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-500">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
                <span>Télémétrie Mondiale &amp; Renseignement en Temps Réel</span>
              </div>

              <h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Surveillance active des cyberattaques en direct
              </h2>

              <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
                Les capteurs mondiaux de SANLE SECURITY interceptent en continu les flux hostiles, botnets et attaques volumétriques. Notre centre de veille accorde une attention particulière aux menaces ciblant l&apos;Afrique de l&apos;Ouest (Côte d&apos;Ivoire, Sénégal, Nigeria) et les principales capitales économiques mondiales.
              </p>

              <div className="pt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenLiveMap}
                  className="flex items-center gap-2 rounded-xl bg-[#22d07a] px-5 py-3 text-xs font-bold text-[#08150f] shadow-lg hover:bg-[#32df89] transition-all cursor-pointer"
                >
                  <Radar className="h-4 w-4" />
                  Ouvrir l&apos;Observatoire des Cyberattaques
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>Menaces neutralisées</span>
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                </div>
                <p className="mt-2 text-2xl font-mono font-bold text-emerald-500 sm:text-3xl">
                  {stats.mitigated.toLocaleString('fr-FR')}
                </p>
                <p className="mt-1 text-[11px] text-ink-subtle">{efficacy} % d&apos;efficacité</p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>Vecteurs bloqués (CI)</span>
                  <Zap className="h-4 w-4 text-amber-500" />
                </div>
                <p className="mt-2 text-2xl font-mono font-bold text-ink sm:text-3xl">
                  {stats.ciEvents.toLocaleString('fr-FR')}
                </p>
                <p className="mt-1 text-[11px] text-ink-subtle">Abidjan &amp; Régions</p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>Fréquence d&apos;impact</span>
                  <Activity className="h-4 w-4 text-red-500" />
                </div>
                <p className="mt-2 text-2xl font-mono font-bold text-ink sm:text-3xl">
                  ~{stats.intensity}
                  <span className="text-sm font-normal text-ink-muted ml-1">/min</span>
                </p>
                <p className="mt-1 text-[11px] text-ink-subtle">Flux continu filtré</p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>Hubs surveillés</span>
                  <Globe2 className="h-4 w-4 text-sky-500" />
                </div>
                <p className="mt-2 text-2xl font-mono font-bold text-ink sm:text-3xl">
                  22
                </p>
                <p className="mt-1 text-[11px] text-ink-subtle">Afrique &amp; International</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
