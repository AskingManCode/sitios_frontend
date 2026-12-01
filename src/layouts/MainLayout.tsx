import { useEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import avatarDefaultImg from '../assets/avatar-default.png';
import logoImg from '../assets/logo.png';
import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';
import { Footer } from '../components/layout/Footer';
import {
  BRAND_NAME,
  SIDEBAR_NAVIGATION,
  getPageTitle,
} from '../components/layout/navigationConfig';
import { useSidebar } from '../hooks/useSidebar';

export function MainLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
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
    logout({ omitirAviso: true });
    navigate('/login', { replace: true });
  };

  const isWelcomeRoute = pathname === '/' || pathname === '';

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

      <div id="page-content-wrapper" className="d-flex flex-column">
        <Topbar
          userName={usuario?.nombreCompleto || usuario?.nombreUsuario || 'Usuario'}
          avatarSrc={avatarDefaultImg}
          isMobileOpen={isMobileOpen}
          openButtonRef={openButtonRef}
          onOpenMobile={openMobile}
          onLogout={handleLogout}
        />

        <main
          className={
            isWelcomeRoute
              ? 'flex-grow-1 d-flex flex-column p-0'
              : 'flex-grow-1 container-fluid px-4 py-4'
          }
        >
          <Outlet />
        </main>

        <Footer brandName={BRAND_NAME} />
      </div>
    </div>
  );
}
