import { Star } from 'lucide-react';

export function WebsiteTestimonials() {
  const reviews = [
    {
      name: 'Amadou Koné',
      role: 'Responsable Sécurité des SI',
      org: 'Banque d’Investissement (Abidjan, Côte d’Ivoire)',
      quote:
        'Le bouclier USB et la surveillance proactive des flux de phishing ont immédiatement permis d’endiguer les tentatives d’infection par supports amovibles sur nos 180 postes.',
      rating: 5,
    },
    {
      name: 'Julien Mercier',
      role: 'Administrateur Systèmes & Réseaux',
      org: 'Groupe Logistique (Lyon, France)',
      quote:
        'L’absence totale de ralentissement CPU et la compatibilité transparente avec nos serveurs Debian et postes Windows 11 en font notre solution antivirus de référence.',
      rating: 5,
    },
    {
      name: 'Fatou Diop',
      role: 'Directrice Technique',
      org: 'Opérateur Télécoms & Fintech (Dakar, Sénégal)',
      quote:
        'Les annonces vocales en direct et l’intégration de la télémétrie des menaces en Afrique de l’Ouest apportent une visibilité qu’aucun antivirus américain ou européen ne proposait.',
      rating: 5,
    },
  ];

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-wider text-accent-text">
            Témoignages &amp; Retours d&apos;expérience
          </span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Reconnu par les professionnels de la cybersécurité
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Des milliers d&apos;utilisateurs et d&apos;entreprises protègent quotidiennement leurs infrastructures avec SANLE SECURITY.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-7 shadow-sm hover:border-line-strong transition-all"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-400 mb-4">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs italic text-ink-2 leading-relaxed">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-line">
                <p className="text-sm font-bold text-ink">{rev.name}</p>
                <p className="text-xs text-accent-text">{rev.role}</p>
                <p className="text-[11px] text-ink-muted">{rev.org}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
