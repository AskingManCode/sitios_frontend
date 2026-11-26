import type { RefObject } from 'react';
import { TopbarUserMenu } from './TopbarUserMenu';

interface TopbarProps {
  userName?: string;
  avatarSrc: string;
  isMobileOpen: boolean;
  openButtonRef?: RefObject<HTMLButtonElement | null>;
  onOpenMobile: () => void;
  onLogout?: () => void;
}

export function Topbar({
  userName,
  avatarSrc,
  isMobileOpen,
  openButtonRef,
  onOpenMobile,
  onLogout,
}: TopbarProps) {
  return (
    <nav className="navbar navbar-expand navbar-light bg-white border-bottom shadow-sm sticky-top">
      <div className="container-fluid">
        <button
          ref={openButtonRef}
          type="button"
          className="btn btn-link text-secondary p-0 d-md-none"
          id="sidebarOpen"
          aria-label="Abrir menú"
          aria-controls="sidebar-wrapper"
          aria-expanded={isMobileOpen}
          onClick={onOpenMobile}
        >
          <i className="bi bi-list fs-4" aria-hidden="true" />
        </button>

        <TopbarUserMenu userName={userName} avatarSrc={avatarSrc} onLogout={onLogout} />
      </div>
    </nav>
  );
}
