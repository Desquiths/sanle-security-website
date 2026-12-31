import { useState } from 'react';
import {
  Shield,
  Usb,
  Lock,
  Globe2,
  Radio,
  Flame,
  CheckCircle2,
} from 'lucide-react';

export function WebsiteFeatures() {
  const [activeTab, setActiveTab] = useState<number>(0);

  const features = [
    {
      id: 'heuristic',
      icon: Shield,
      title: 'Moteur Heuristique Multicouche',
      kicker: 'Détection comportementale proactive',
      description:
        'Contrairement aux antivirus conventionnels qui attendent qu’un virus soit répertorié, SANLE SECURITY analyse le comportement du code en temps réel (entropie, appels système suspects, obfuscation de scripts) et bloque les attaques zero-day dès la première tentative.',
      points: [
        'Analyse statique et dynamique sans ralentir le processeur',
        'Inspection fine des binaires PE (Windows), ELF (Linux) et Mach-O (macOS)',
        'Validation cryptographique SHA-256 permanente de l’intégrité système',
      ],
      badge: '99,98 % de précision',
    },
    {
      id: 'usb',
      icon: Usb,
      title: 'Bouclier Clés USB & Supports Amovibles',
      kicker: 'Neutralisation instantanée à l’insertion',
      description:
        'En Afrique et dans les environnements professionnels, les clés USB et disques externes constituent le premier vecteur de dissémination des malwares et rançongiciels. Dès qu’un support est inséré, SANLE SECURITY analyse ses secteurs, détruit les autoruns masqués et isole les charges malveillantes en quarantaine.',
      points: [
        'Détection automatique de tout volume amovible branché',
        'Désarmement immédiat des fichiers autorun.inf et raccourcis .lnk corrompus',
        'Contrôle approfondi des clés formatées FAT32, NTFS et exFAT',
      ],
      badge: 'Spécialisé supports physiques',
    },
    {
      id: 'ransomware',
      icon: Lock,
      title: 'Défense Anti-Ransomware Immuable',
      kicker: 'Protection inviolable de vos dossiers précieux',
      description:
        'Le bouclier anti-ransomware verrouille vos répertoires personnels et professionnels contre tout processus non autorisé tentant de chiffrer vos fichiers. Même si un ransomware tente de s’exécuter, vos documents demeurent intouchables.',
      points: [
        'Dossiers protégés inviolables avec contrôle strict d’accès',
        'Détection instantanée des pics d’entropie caractéristiques du chiffrement',
        'Maintien d’empreintes de référence pour restauration immédiate',
      ],
      badge: 'Zéro perte de données',
    },
    {
      id: 'network',
      icon: Flame,
      title: 'Pare-feu L7 & Filtrage Réseau IDS/IPS',
      kicker: 'Bouclier anti-intrusion bidirectionnel',
      description:
        'Surveille chaque flux réseau entrant et sortant. Bloque les balises de commande et contrôle (C2), le hameçonnage financier, les injections SQL et les tentatives d’intrusions par force brute sur vos ports exposés.',
      points: [
        'Filtrage DNS intelligent contre les domaines malveillants',
        'Détection des balises de botnets et des communications C2 clandestines',
        'Règles personnalisables et journal d’audit en temps réel',
      ],
      badge: 'Filtrage de niveau entreprise',
    },
    {
      id: 'vpn',
      icon: Globe2,
      title: 'Double VPN Militaire Haute Vitesse',
      kicker: 'Confidentialité totale et contournement des censures',
      description:
        'Chiffrez l’intégralité de votre trafic internet à travers des tunnels WireGuard et OpenVPN optimisés. Grâce au routage Double VPN multi-sauts (Abidjan, Paris, Francfort, New York, Tokyo), votre adresse IP réelle est strictement masquée sans compromettre votre débit.',
      points: [
        'Serveurs ultra-rapides 10 Gbps avec latence réduite',
        'Politique stricte No-Log certifiée (aucun historique conservé)',
        'Protection contre les fuites DNS, WebRTC et IPv6',
      ],
      badge: 'Chiffrement AES-256-GCM',
    },
    {
      id: 'vocal',
      icon: Radio,
      title: 'Renseignement Cyber Vocal & Priorité Afrique',
      kicker: 'Veille stratégique en temps réel',
      description:
        'Dès qu’une connexion Internet est établie, SANLE SECURITY interroge son flux de renseignement sur les menaces et énonce vocalement le point de situation en direct, avec une priorité accordée aux cyberattaques en Afrique (Abidjan, Dakar, Lagos) suivie du flash international.',
      points: [
        'Synthèse vocale naturelle et claire en français',
        'Surveillance des alertes émises par l’ARTCI et le CI-CERT',
        'Bulletin consultable et réécoutable à tout moment dans l’application',
      ],
      badge: 'Exclusivité SANLE SECURITY',
    },
  ];

  const current = features[activeTab];
  const IconComp = current.icon;

  return (
    <section id="features" className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-text">
            Technologies de pointe
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            L&apos;architecture de sécurité qui redéfinit la protection
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Découvrez pourquoi les experts et utilisateurs font confiance aux technologies de cyberdéfense proactive de SANLE SECURITY.
          </p>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-center gap-2">
          {features.map((feat, index) => {
            const FIcon = feat.icon;
            const isSel = activeTab === index;
            return (
              <button
                key={feat.id}
                type="button"
                onClick={() => setActiveTab(index)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${
                  isSel
                    ? 'border border-[#22d07a] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shadow-sm'
                    : 'border border-line bg-surface-2 text-ink-muted hover:text-ink hover:border-line-strong'
                }`}
              >
                <FIcon className={`h-4 w-4 ${isSel ? 'text-emerald-500' : 'text-ink-subtle'}`} />
                <span>{feat.title}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-surface p-8 sm:p-12 shadow-xl">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <IconComp className="h-4 w-4" />
                <span>{current.badge}</span>
              </div>

              <h3 className="mt-4 text-2xl font-bold text-ink sm:text-3xl">
                {current.title}
              </h3>
              <p className="mt-1 text-xs font-semibold text-accent-text uppercase tracking-wider">
                {current.kicker}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-ink-muted sm:text-base">
                {current.description}
              </p>

              <div className="mt-6 space-y-2.5 border-t border-line pt-6">
                {current.points.map((pt, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-ink-2 font-medium">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-xl border border-line bg-surface-2 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-line pb-3">
                  <span className="text-xs font-bold text-ink flex items-center gap-2">
                    <IconComp className="h-4 w-4 text-emerald-500" />
                    Module Actif &amp; Supervisé
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    Niveau Maximal
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-ink-muted">
                    <span>Statut de protection</span>
                    <span className="text-emerald-500 font-semibold">Opérationnel</span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>Moteur heuristique</span>
                    <span className="text-ink font-mono">v2.4.2</span>
                  </div>
                  <div className="flex justify-between text-ink-muted">
                    <span>Couverture OS</span>
                    <span className="text-ink">Windows · Linux · macOS</span>
                  </div>
                </div>

                <div className="rounded-lg bg-surface p-3 font-mono text-[11px] text-ink-muted border border-line">
                  <span className="text-emerald-500 font-bold">&gt;</span> SANLE_ENGINE::STATUS_VERIFIED
                  <br />
                  <span className="text-ink-subtle">Tamper-Guard: LOCKED · Zero-Tamper Guard Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
