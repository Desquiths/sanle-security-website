import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export function WebsiteFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Pourquoi choisir SANLE SECURITY plutôt qu’un antivirus traditionnel ?',
      a: 'SANLE SECURITY a été conçu dès l’origine pour combiner analyse heuristique locale de pointe, détection physique des clés USB piégées et renseignement sur les menaces géolocalisées (notamment en Afrique de l’Ouest et à l’international). Son empreinte mémoire est minimale (moins de 0,5 % de CPU en veille), sans publicité ni revente de données personnelles.',
    },
    {
      q: 'Comment fonctionne la protection des clés USB et supports amovibles ?',
      a: 'Dès qu’une clé USB, un disque dur externe ou une carte SD est branché, SANLE SECURITY intercepte l’événement matériel au niveau de l’OS, analyse le secteur d’amorçage, neutralise les autoruns cachés et bloque l’exécution automatique de scripts malveillants avant que vous n’ouvriez le moindre dossier.',
    },
    {
      q: 'SANLE SECURITY est-il compatible avec Windows 11, Linux et les MacBook M1/M2/M3 ?',
      a: 'Oui, à 100 %. Des installateurs de production dédiés sont fournis pour Windows 10/11 (64-bit), Linux (paquet .deb pour Debian/Ubuntu/Kali et .run universel pour Fedora/Arch/CentOS) et macOS (bundle SanleSecurity.app compatible Intel et Apple Silicon M1, M2, M3 et M4).',
    },
    {
      q: 'L’antivirus ralentit-il l’ordinateur lors des analyses ?',
      a: 'Non. Notre moteur analyse les fichiers avec un algorithme d’évitement de goulot d’étranglement I/O. L’analyse rapide prend seulement quelques secondes pour vérifier la mémoire et les zones critiques, tandis que l’analyse complète travaille en priorité basse en arrière-plan sans perturber votre travail ou vos jeux.',
    },
    {
      q: 'En quoi consiste le bulletin d’actualité cyber vocal lors de la connexion Internet ?',
      a: 'Dès que votre ordinateur se connecte à Internet, SANLE SECURITY interroge son flux de veille et énonce vocalement en français une synthèse claire des cyberattaques en cours, en accordant la priorité à la Côte d’Ivoire (alertes CI-CERT, phishing Mobile Money) et à l’Afrique, avant d’aborder les menaces mondiales.',
    },
    {
      q: 'Mes fichiers ou mes données privées sont-ils envoyés sur des serveurs distants ?',
      a: 'Non. L’ensemble des analyses de fichiers, le calcul des empreintes SHA-256 et le contrôle d’entropie s’exécutent à 100 % localement sur votre processeur. Aucun document privé ni fichier personnel ne quitte votre machine. Le VPN applique une politique stricte d’absence de journaux (No-Log).',
    },
    {
      q: 'Comment activer ma licence après l’achat sur ce site ?',
      a: 'Dès votre commande validée, une clé de licence unique (ex. SANLE-MAX-XXXX-XXXX-XXXX) vous est délivrée. Copiez-la puis collez-la dans votre application SANLE SECURITY installée sur Windows, Linux ou macOS pour déverrouiller instantanément votre suite.',
    },
  ];

  return (
    <section id="faq" className="py-20 sm:py-28 border-t border-line bg-surface/50">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-text">
            Foire Aux Questions
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Questions fréquemment posées
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Tout ce que vous devez savoir sur le fonctionnement, les licences et l&apos;installation de SANLE SECURITY.
          </p>
        </div>

        <div className="mt-12 space-y-3.5">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-line bg-surface transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between p-5 text-left text-sm font-bold text-ink hover:text-accent-text transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-accent-text ml-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-ink-muted ml-4" />
                  )}
                </button>
                {isOpen && (
                  <div className="border-t border-line/60 bg-surface-2/40 px-5 py-4 text-xs leading-relaxed text-ink-muted">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
