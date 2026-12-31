import { useEffect, useState } from 'react';
import { X, Radar, ShieldCheck, Globe2, AlertTriangle, ExternalLink } from 'lucide-react';
import { useWebsite } from '../context/WebsiteContext';

interface CyberTelemetryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TelemetryTarget {
  countryCode: string;
  country: string;
  city: string;
  count: number;
}

interface TelemetryAlert {
  id: string;
  region: string;
  target: string;
  vector: string;
  severity: string;
  status: string;
}

export function CyberTelemetryModal({ isOpen, onClose }: CyberTelemetryModalProps) {
  const { antivirusAppUrl } = useWebsite();
  const [targets, setTargets] = useState<TelemetryTarget[]>([]);
  const [alerts, setAlerts] = useState<TelemetryAlert[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void fetch('/api/cybermap/snapshot')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.stats?.topTargetedCountries)) {
          setTargets(data.stats.topTargetedCountries);
        }
        if (Array.isArray(data.recentAlerts)) {
          setAlerts(data.recentAlerts);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs dark:bg-black/80"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="animate-sanle-in w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Radar className="h-5 w-5 text-emerald-500" />
            <div>
              <h3 className="text-base font-bold text-ink">
                Observatoire Cyberdéfense — Afrique &amp; Monde
              </h3>
              <p className="text-[11px] text-ink-muted">
                Flux en direct des menaces filtrées par les capteurs SANLE SECURITY
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="cursor-pointer rounded-lg p-1.5 text-ink-muted hover:bg-surface-hover hover:text-ink transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-accent-text mb-3 flex items-center gap-1.5">
              <Globe2 className="h-4 w-4" />
              Zones prioritaires surveillées
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {targets.map((t) => (
                <div
                  key={t.countryCode}
                  className="flex items-center justify-between rounded-xl border border-line bg-surface-2 px-4 py-3"
                >
                  <div>
                    <p className="text-xs font-bold text-ink">
                      {t.country} ({t.city})
                    </p>
                    <p className="text-[11px] text-ink-muted">Protection réseau active</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-emerald-500">
                    {t.count.toLocaleString('fr-FR')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-3 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Alertes récentes neutralisées
            </p>
            <div className="space-y-2.5">
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className="rounded-xl border border-line bg-surface-2 p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-ink">{a.target}</span>
                    <span className="text-[11px] font-semibold text-emerald-500 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {a.status}
                    </span>
                  </div>
                  <p className="text-ink-muted">{a.vector}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-2 px-6 py-4">
          <p className="text-[11px] text-ink-muted">
            Visualisation cartographique complète disponible dans l&apos;application desktop SANLE SECURITY.
          </p>
          <a
            href={antivirusAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl bg-[#22d07a] px-4 py-2 text-xs font-bold text-[#08150f] hover:bg-[#32df89] transition-colors"
          >
            Ouvrir la console antivirus
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
