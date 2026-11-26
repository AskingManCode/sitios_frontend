import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import avatarDefaultImg from '../assets/avatar-default.png';
import logoImg from '../assets/logo.png';
import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';
import {
  BRAND_NAME,
  SIDEBAR_NAVIGATION,
  getPageTitle,
} from '../components/layout/navigationConfig';
import { useSidebar } from '../hooks/useSidebar';

export function MainLayout() {
  const { pathname } = useLocation();
  const openButtonRef = useRef<HTMLButtonElement | null>(null);
  const {
    isCollapsed,
    isDesktopCollapsed,
    isMobileOpen,
    toggleCollapsed,
    expandSidebar,
    openMobile,
    closeMobile,
  } = useSidebar(openButtonRef);

  useEffect(() => {
    document.title = getPageTitle(pathname);
  }, [pathname]);

  const handleLogout = () => {
    // Botón de cierre de sesión preservado de USR3; se conectará con AuthContext/API en USR1.
  };

  return (
    <div className="d-flex" id="wrapper">
      <Sidebar
        items={SIDEBAR_NAVIGATION}
        brandName={BRAND_NAME}
        logoSrc={logoImg}
        isCollapsed={isCollapsed}
        isDesktopCollapsed={isDesktopCollapsed}
        isMobileOpen={isMobileOpen}
        onToggleCollapsed={toggleCollapsed}
        onExpandSidebar={expandSidebar}
        onCloseMobile={closeMobile}
      />

      <div id="page-content-wrapper">
        <Topbar
          userName="Usuario"
          avatarSrc={avatarDefaultImg}
          isMobileOpen={isMobileOpen}
          openButtonRef={openButtonRef}
          onOpenMobile={openMobile}
          onLogout={handleLogout}
        />

        <main className="container-fluid px-4 py-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
