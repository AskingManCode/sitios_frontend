import type { NavEntry } from '../config/navigationConfig';
import { SidebarBrand } from './SidebarBrand';
import { SidebarNavGroup } from './SidebarNavGroup';
import { SidebarNavItem } from './SidebarNavItem';
import { SidebarToggleButton } from './SidebarToggleButton';

interface SidebarProps {
  items: NavEntry[];
  brandName: string;
  logoSrc: string;
  isCollapsed: boolean;
  isDesktopCollapsed: boolean;
  isMobileOpen: boolean;
  onToggleCollapsed: () => void;
  onExpandSidebar: () => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  items,
  brandName,
  logoSrc,
  isCollapsed,
  isDesktopCollapsed,
  isMobileOpen,
  onToggleCollapsed,
  onExpandSidebar,
  onCloseMobile,
}: SidebarProps) {
  return (
    <>
      <aside id="sidebar-wrapper" className="bg-sidebar">
        <SidebarBrand
          logoSrc={logoSrc}
          logoAlt={`Logo de ${brandName}`}
          brandName={brandName}
        />

        <nav className="list-group list-group-flush pt-2" aria-label="Menú principal">
          {items.map((entry) =>
            entry.type === 'group' ? (
              <SidebarNavGroup
                key={entry.id}
                id={entry.id}
                label={entry.label}
                icon={entry.icon}
                basePath={entry.basePath}
                items={entry.items}
                isDesktopCollapsed={isDesktopCollapsed}
                onExpandSidebar={onExpandSidebar}
                onNavigate={onCloseMobile}
              />
            ) : (
              <SidebarNavItem
                key={entry.to}
                to={entry.to}
                label={entry.label}
                icon={entry.icon}
                end={entry.end}
                isCollapsed={isDesktopCollapsed}
                onNavigate={onCloseMobile}
              />
            ),
          )}
        </nav>

        <SidebarToggleButton isCollapsed={isCollapsed} onToggle={onToggleCollapsed} />
      </aside>

      <div
        id="sidebarBackdrop"
        className="sidebar-backdrop"
        hidden={!isMobileOpen}
        onClick={onCloseMobile}
      />
    </>
  );
}
