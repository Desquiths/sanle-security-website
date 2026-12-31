import { ShieldCheck } from 'lucide-react';
import { SanleLogo } from './SanleLogo';
import { useWebsite } from '../context/WebsiteContext';

interface WebsiteFooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenTelemetry: () => void;
}

export function WebsiteFooter({ onNavigateSection, onOpenTelemetry }: WebsiteFooterProps) {
  const { getDownloadUrl } = useWebsite();

  return (
    <footer className="border-t border-line bg-surface-2 text-ink-muted text-xs">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <SanleLogo variant="mark" className="h-8 w-8" />
              <div>
                <span className="block text-sm font-bold tracking-tight text-ink">
                  SANLE SECURITY
                </span>
                <span className="block text-[9px] font-semibold tracking-wider text-accent-text uppercase">
                  Advance Cyber Defense
                </span>
              </div>
            </div>

            <p className="text-xs leading-relaxed max-w-sm">
              Solutions de cyberdéfense avancée, détection heuristique proactive et protection multicouche pour particuliers, organisations et infrastructures critiques.
            </p>

            <div className="flex items-center gap-2 pt-2 text-[11px] text-emerald-500 font-semibold">
              <ShieldCheck className="h-4 w-4" />
              <span>Conforme aux standards AV-Comparatives &amp; ISO 27001</span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-ink uppercase text-[11px] tracking-wider">Solutions</p>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('solutions')}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  SANLE Antivirus Plus
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('solutions')}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  SANLE Total Cyber Defense
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('solutions')}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  SANLE Enterprise Ultimate
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenTelemetry}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  Observatoire Cyberattaques Live
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-ink uppercase text-[11px] tracking-wider">Téléchargements</p>
            <ul className="space-y-2">
              <li>
                <a
                  href={getDownloadUrl('SanleSecuritySetup-2.4.2-x64.exe')}
                  download="SanleSecuritySetup-2.4.2-x64.exe"
                  className="hover:text-ink transition-colors"
                >
                  Windows 10 / 11 (.exe)
                </a>
              </li>
              <li>
                <a
                  href={getDownloadUrl('sanle-security_2.4.2_amd64.deb')}
                  download="sanle-security_2.4.2_amd64.deb"
                  className="hover:text-ink transition-colors"
                >
                  Linux Debian / Ubuntu (.deb)
                </a>
              </li>
              <li>
                <a
                  href={getDownloadUrl('SanleSecuritySetup-2.4.2-linux-x86_64.run')}
                  download="SanleSecuritySetup-2.4.2-linux-x86_64.run"
                  className="hover:text-ink transition-colors"
                >
                  Linux Universel (.run)
                </a>
              </li>
              <li>
                <a
                  href={getDownloadUrl('SanleSecurity-2.4.2-macOS-universal.zip')}
                  download="SanleSecurity-2.4.2-macOS-universal.zip"
                  className="hover:text-ink transition-colors"
                >
                  macOS / MacBook (.app)
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-bold text-ink uppercase text-[11px] tracking-wider">Ressources</p>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('downloads')}
                  className="font-semibold text-accent-text hover:underline cursor-pointer"
                >
                  Centre de téléchargement &rarr;
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('features')}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  Architecture &amp; Moteur Heuristique
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('faq')}
                  className="hover:text-ink transition-colors cursor-pointer"
                >
                  Centre d&apos;aide &amp; FAQ
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-line pt-8 flex flex-wrap items-center justify-between gap-4 text-[11px] text-ink-subtle">
          <p>© {new Date().getFullYear()} SANLE SECURITY. Tous droits réservés.</p>
          <div className="flex items-center gap-4">
            <span>Protection des données personnelles (RGPD)</span>
            <span>·</span>
            <span>Conditions générales de service</span>
            <span>·</span>
            <span>Politique No-Log certifiée</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
