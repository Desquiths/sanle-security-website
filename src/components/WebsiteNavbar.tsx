import { useState } from 'react';
import {
  Menu,
  X,
  Download,
  Sun,
  Moon,
  ChevronRight,
} from 'lucide-react';
import { SanleLogo } from './SanleLogo';
import { useWebsite } from '../context/WebsiteContext';
import { DEFAULT_PLAN, type CheckoutPlan } from '../types/checkout';

interface WebsiteNavbarProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenCheckout: (plan: CheckoutPlan) => void;
}

export function WebsiteNavbar({
  onNavigateSection,
  onOpenCheckout,
}: WebsiteNavbarProps) {
  const { theme, toggleTheme, signaturesVersion } = useWebsite();
  const isDark = theme !== 'light';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (sectionId: string) => {
    onNavigateSection(sectionId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-surface/95 backdrop-blur-md">
      {/* Top alert bar */}
      <div className="bg-emerald-950/90 border-b border-emerald-800/40 px-4 py-1.5 text-center text-xs text-emerald-200">
        <span className="font-semibold text-emerald-300">Alerte Cyberdéfense :</span>{' '}
        Nouvelles signatures de menaces actives en Afrique de l&apos;Ouest &amp; Monde déployées (v{signaturesVersion}).
        <button
          type="button"
          onClick={() => handleNavClick('solutions')}
          className="ml-2 font-semibold underline hover:text-white cursor-pointer"
        >
          Découvrir les offres &rarr;
        </button>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleNavClick('hero')}
            className="flex items-center gap-3 cursor-pointer text-left focus:outline-none"
          >
            <SanleLogo variant="mark" className="h-9 w-9 shrink-0" />
            <div>
              <span className="block text-base font-bold tracking-tight text-ink">
                SANLE SECURITY
              </span>
              <span className="block text-[10px] font-semibold tracking-wider text-accent-text uppercase">
                Advance Cyber Defense
              </span>
            </div>
          </button>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden items-center gap-6 lg:flex text-sm font-medium text-ink-2">
          <button
            type="button"
            onClick={() => handleNavClick('solutions')}
            className="hover:text-accent-text transition-colors cursor-pointer"
          >
            Solutions &amp; Tarifs
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('features')}
            className="hover:text-accent-text transition-colors cursor-pointer"
          >
            Fonctionnalités
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('threatmap')}
            className="hover:text-accent-text transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
            Menaces en direct
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('downloads')}
            className="hover:text-accent-text transition-colors cursor-pointer"
          >
            Téléchargements
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('comparison')}
            className="hover:text-accent-text transition-colors cursor-pointer"
          >
            Comparatif
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('faq')}
            className="hover:text-accent-text transition-colors cursor-pointer"
          >
            FAQ
          </button>
        </nav>

        {/* Action Buttons */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Mode jour' : 'Mode nuit'}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink-muted hover:text-ink transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('downloads')}
            className="flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-xs font-semibold text-ink hover:border-line-strong hover:bg-surface-hover transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4 text-emerald-500" />
            Télécharger (Win · Linux · Mac)
          </button>

          <button
            type="button"
            onClick={() => onOpenCheckout(DEFAULT_PLAN)}
            className="flex items-center gap-2 rounded-xl bg-[#22d07a] px-4 py-2 text-xs font-bold text-[#08150f] shadow-md hover:bg-[#32df89] transition-all cursor-pointer"
          >
            Acheter maintenant
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Thème"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-2 text-ink md:hidden"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-line bg-surface p-5 lg:hidden animate-sanle-in">
          <div className="flex flex-col space-y-3 text-sm font-medium">
            <button
              type="button"
              onClick={() => handleNavClick('solutions')}
              className="text-left text-ink hover:text-accent-text py-1"
            >
              Solutions &amp; Tarifs
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('features')}
              className="text-left text-ink hover:text-accent-text py-1"
            >
              Fonctionnalités
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('threatmap')}
              className="text-left text-ink hover:text-accent-text py-1"
            >
              Menaces en direct
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('downloads')}
              className="text-left text-ink hover:text-accent-text py-1"
            >
              Téléchargements (Win, Linux, Mac)
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('comparison')}
              className="text-left text-ink hover:text-accent-text py-1"
            >
              Tableau comparatif
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('faq')}
              className="text-left text-ink hover:text-accent-text py-1"
            >
              FAQ &amp; Support
            </button>

            <div className="pt-3 border-t border-line flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleNavClick('downloads')}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-line bg-surface-2 py-2.5 text-xs font-semibold text-ink"
              >
                <Download className="h-4 w-4 text-emerald-500" />
                Télécharger l&apos;Antivirus
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCheckout(DEFAULT_PLAN);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#22d07a] py-2.5 text-xs font-bold text-[#08150f]"
              >
                Acheter maintenant
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
