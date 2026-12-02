import { useEffect, useState } from 'react';
import { Collapse } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import type { NavLeafItem } from '../config/navigationConfig';
import { SidebarNavItem } from './SidebarNavItem';

interface SidebarNavGroupProps {
  id: string;
  label: string;
  icon: string;
  basePath: string;
  items: NavLeafItem[];
  isDesktopCollapsed: boolean;
  onExpandSidebar: () => void;
  onNavigate: () => void;
}

export function SidebarNavGroup({
  id,
  label,
  icon,
  basePath,
  items,
  isDesktopCollapsed,
  onExpandSidebar,
  onNavigate,
}: SidebarNavGroupProps) {
  const { pathname } = useLocation();
  const isGroupActive = pathname === basePath || pathname.startsWith(`${basePath}/`);
  const [isOpen, setIsOpen] = useState<boolean>(isGroupActive);

  useEffect(() => {
    if (isGroupActive) {
      setIsOpen(true);
    }
  }, [isGroupActive]);

  const handleToggle = () => {
    if (isDesktopCollapsed) {
      onExpandSidebar();
      setIsOpen(true);
      return;
    }
    setIsOpen((prev) => !prev);
  };

  const expanded = isOpen && !isDesktopCollapsed;

  return (
    <>
      <button
        type="button"
        id={`${id}Toggle`}
        data-label={label}
        title={isDesktopCollapsed ? label : undefined}
        aria-expanded={expanded}
        aria-controls={id}
        onClick={handleToggle}
        className={[
          'list-group-item list-group-item-action bg-sidebar text-white d-flex justify-content-between align-items-center',
          isGroupActive ? 'is-active-group' : '',
          !expanded ? 'collapsed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <span className="sidebar-group-label">
          <i className={`bi ${icon} sidebar-icon`} aria-hidden="true" />
          <span className="sidebar-text">{label}</span>
        </span>
        <i
          className="bi bi-chevron-down small sidebar-text sidebar-chevron"
          aria-hidden="true"
        />
      </button>

      <Collapse in={expanded}>
        <div id={id}>
          {items.map((item) => (
            <SidebarNavItem
              key={item.to}
              to={item.to}
              label={item.label}
              end={item.end}
              isSubitem
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </Collapse>
    </>
  );
}
