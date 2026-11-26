import { useCallback, useEffect, useState } from 'react';
import type { RefObject } from 'react';

const SIDEBAR_STORAGE_KEY = 'sidebar-collapsed';
const MOBILE_MEDIA_QUERY = '(max-width: 767.98px)';

function readInitialCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function readIsMobile(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

/**
 * Controla el estado colapsado en escritorio (persistido en localStorage)
 * y el drawer deslizable en móvil, replicando el comportamiento de _Layout.js.
 */
export function useSidebar(openButtonRef?: RefObject<HTMLButtonElement | null>) {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(readInitialCollapsed);
  const [isMobile, setIsMobile] = useState<boolean>(readIsMobile);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  const isDesktopCollapsed = !isMobile && isCollapsed;

  useEffect(() => {
    document.documentElement.classList.toggle('sidebar-collapsed', isCollapsed);
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, isCollapsed ? '1' : '0');
    } catch {
      // Ignorar errores de almacenamiento (modo privado o cuota excedida)
    }
  }, [isCollapsed]);

  useEffect(() => {
    document.body.classList.toggle('sidebar-open', isMobileOpen);
    return () => {
      document.body.classList.remove('sidebar-open');
    };
  }, [isMobileOpen]);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_MEDIA_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
      setIsMobileOpen(false);
    };

    setIsMobile(media.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!isMobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileOpen(false);
        openButtonRef?.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, openButtonRef]);

  const toggleCollapsed = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  const expandSidebar = useCallback(() => {
    setIsCollapsed(false);
  }, []);

  const openMobile = useCallback(() => {
    setIsMobileOpen(true);
  }, []);

  const closeMobile = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  return {
    isCollapsed,
    isDesktopCollapsed,
    isMobile,
    isMobileOpen,
    toggleCollapsed,
    expandSidebar,
    openMobile,
    closeMobile,
  };
}
