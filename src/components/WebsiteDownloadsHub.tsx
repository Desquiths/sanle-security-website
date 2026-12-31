import { useState } from 'react';
import {
  Download,
  Monitor,
  Terminal,
  Laptop,
  CheckCircle2,
  Shield,
  FileCode,
  Copy,
  Check,
} from 'lucide-react';
import { useWebsite } from '../context/WebsiteContext';

export function WebsiteDownloadsHub() {
  const { getDownloadUrl } = useWebsite();
  const [copiedSha, setCopiedSha] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedSha(id);
    setTimeout(() => setCopiedSha(null), 2500);
  };

  return (
    <section id="downloads" className="py-20 sm:py-28 border-t border-line bg-surface/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-text">
            Centre de Téléchargement
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Téléchargez SANLE SECURITY pour votre système
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Installateurs officiels compilés en version de production 2.4.2. Inclus : bouclier temps réel, pare-feu, détection USB et services d&apos;arrière-plan.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Windows */}
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-7 shadow-sm hover:border-line-strong transition-all">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500">
                <Monitor className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-ink">Windows</h3>
                <p className="text-xs text-ink-muted">Windows 10 &amp; 11 (64-bit)</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-ink-muted flex-1 leading-relaxed">
              Installateur officiel Windows avec script Inno Setup, services système <span className="font-mono">SanleRealtimeSvc</span> et <span className="font-mono">SanleUpdateSvc</span>, et intégration native au Bureau.
            </p>

            <div className="mt-6 space-y-2 text-xs text-ink-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Format : Exécutable .exe (Windows 64-bit)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Taille : ~135 Mo (Installeur complet sans bloatware)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Dossier : C:\Program Files\SANLE SECURITY</span>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-line">
              <a
                href={getDownloadUrl('SanleSecuritySetup-2.4.2-x64.exe')}
                download="SanleSecuritySetup-2.4.2-x64.exe"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#22d07a] py-3 text-xs font-bold text-[#08150f] shadow-md hover:bg-[#32df89] transition-all"
              >
                <Download className="h-4 w-4" />
                Télécharger pour Windows (.exe)
              </a>
            </div>
          </div>

          {/* Linux */}
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-7 shadow-sm hover:border-line-strong transition-all">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                <Terminal className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-ink">Linux</h3>
                <p className="text-xs text-ink-muted">Ubuntu, Debian, Kali, Mint, Fedora</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-ink-muted flex-1 leading-relaxed">
              Paquet Debian natif <span className="font-mono">.deb</span> et installateur universel <span className="font-mono">.run</span> avec intégration systemd, raccourci dans le menu des applications et pare-feu.
            </p>

            <div className="mt-6 space-y-2 text-xs text-ink-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Format : Paquet .deb (~2,2 Mo) &amp; .run (~2,5 Mo)</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface-2 px-2.5 py-1.5 font-mono text-[11px]">
                <span className="truncate">sudo apt install ./sanle-security_2.4.2_amd64.deb</span>
                <button
                  type="button"
                  onClick={() =>
                    copyToClipboard(
                      'sudo apt install ./sanle-security_2.4.2_amd64.deb',
                      'linux-apt'
                    )
                  }
                  aria-label="Copier la commande d'installation Linux"
                  className="flex items-center gap-1 shrink-0 font-sans text-[11px] font-semibold text-accent-text hover:underline cursor-pointer"
                >
                  {copiedSha === 'linux-apt' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copier</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Dossier : /opt/sanle-security</span>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-line space-y-2">
              <a
                href={getDownloadUrl('sanle-security_2.4.2_amd64.deb')}
                download="sanle-security_2.4.2_amd64.deb"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#22d07a] py-2.5 text-xs font-bold text-[#08150f] shadow-md hover:bg-[#32df89] transition-all"
              >
                <Download className="h-4 w-4" />
                Télécharger le Paquet .deb
              </a>
              <a
                href={getDownloadUrl('SanleSecuritySetup-2.4.2-linux-x86_64.run')}
                download="SanleSecuritySetup-2.4.2-linux-x86_64.run"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 py-2 text-xs font-semibold text-ink hover:bg-surface-hover transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Installateur universel (.run)
              </a>
            </div>
          </div>

          {/* macOS */}
          <div className="flex flex-col rounded-2xl border border-line bg-surface p-7 shadow-sm hover:border-line-strong transition-all">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400">
                <Laptop className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-ink">macOS / MacBook</h3>
                <p className="text-xs text-ink-muted">Apple Silicon (M1-M4) &amp; Intel</p>
              </div>
            </div>

            <p className="mt-4 text-xs text-ink-muted flex-1 leading-relaxed">
              Application bundle <span className="font-mono">SanleSecurity.app</span> prête à glisser dans <span className="font-mono">/Applications/</span> avec script d&apos;installation automatique en 1 clic (.command).
            </p>

            <div className="mt-6 space-y-2 text-xs text-ink-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Format : Bundle macOS (.app) &amp; Script .command</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Taille : ~7,8 Mo · macOS 10.15+ (Apple Silicon &amp; Intel)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                <span>Dossier : /Applications/SanleSecurity.app</span>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-line space-y-2">
              <a
                href={getDownloadUrl('SanleSecurity-2.4.2-macOS-universal.zip')}
                download="SanleSecurity-2.4.2-macOS-universal.zip"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#22d07a] py-2.5 text-xs font-bold text-[#08150f] shadow-md hover:bg-[#32df89] transition-all"
              >
                <Download className="h-4 w-4" />
                Télécharger pour Mac (.zip)
              </a>
              <a
                href={getDownloadUrl('SanleSecurity-2.4.2-macOS-universal.tar.gz')}
                download="SanleSecurity-2.4.2-macOS-universal.tar.gz"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 py-2 text-xs font-semibold text-ink hover:bg-surface-hover transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Archive macOS (.tar.gz)
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 rounded-xl border border-line bg-surface-2 p-5 text-xs text-ink-muted flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-emerald-500 shrink-0" />
            <div>
              <p className="font-semibold text-ink">Prérequis système recommandés</p>
              <p>Processeur 64-bit · 512 Mo de RAM libre · 250 Mo d&apos;espace disque disponible</p>
            </div>
          </div>
          <a
            href={getDownloadUrl('sanle-security-project-ready-for-exe.zip')}
            download="sanle-security-project-ready-for-exe.zip"
            className="flex items-center gap-1.5 font-semibold text-accent-text hover:underline"
          >
            <FileCode className="h-4 w-4" />
            Télécharger les sources pour compilation (.zip)
          </a>
        </div>
      </div>
    </section>
  );
}
