import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface WebsiteToast {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

interface WebsiteContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  signaturesVersion: string;
  antivirusAppUrl: string;
  getDownloadUrl: (filename: string) => string;
  toasts: WebsiteToast[];
  pushToast: (toast: Omit<WebsiteToast, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_ANTIVIRUS_URL =
  import.meta.env.VITE_ANTIVIRUS_SERVER_URL?.trim().replace(/\/+$/, '') ||
  'https://ais-dev-a7h3wu7v7gp7nzcd7z4mni-130966733358.europe-west3.run.app';

// Les installateurs sont servis par ce site (/downloads/*) sauf si une base
// d'hébergement externe est explicitement configurée au build.
const DOWNLOADS_BASE_URL =
  import.meta.env.VITE_DOWNLOADS_BASE_URL?.trim().replace(/\/+$/, '') || '';

// L'exécutable Windows (~135 Mo) dépasse la limite GitHub de 100 Mo par fichier :
// il est hébergé hors du dépôt (GitHub Releases). Si cette URL est définie au build,
// elle remplace le lien /downloads/... pour ce seul fichier.
const WINDOWS_SETUP_FILE = 'SanleSecuritySetup-2.4.2-x64.exe';
const WINDOWS_DOWNLOAD_URL = import.meta.env.VITE_WINDOWS_DOWNLOAD_URL?.trim() || '';

const WebsiteContext = createContext<WebsiteContextValue | null>(null);

export function WebsiteProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    if (typeof window === 'undefined') return 'dark';
    return window.localStorage.getItem('sanle_website_theme') === 'light' ? 'light' : 'dark';
  });
  const [toasts, setToasts] = useState<WebsiteToast[]>([]);

  useEffect(() => {
    const isDark = theme !== 'light';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    try {
      window.localStorage.setItem('sanle_website_theme', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<WebsiteToast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const getDownloadUrl = useCallback((filename: string) => {
    const clean = filename.replace(/^\/+/, '');
    if (clean === WINDOWS_SETUP_FILE && WINDOWS_DOWNLOAD_URL) return WINDOWS_DOWNLOAD_URL;
    return `${DOWNLOADS_BASE_URL}/downloads/${clean}`;
  }, []);

  const now = new Date();
  const signaturesVersion = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

  return (
    <WebsiteContext.Provider
      value={{
        theme,
        toggleTheme,
        signaturesVersion,
        antivirusAppUrl: DEFAULT_ANTIVIRUS_URL,
        getDownloadUrl,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </WebsiteContext.Provider>
  );
}

export function useWebsite() {
  const ctx = useContext(WebsiteContext);
  if (!ctx) throw new Error('useWebsite must be used inside WebsiteProvider');
  return ctx;
}
