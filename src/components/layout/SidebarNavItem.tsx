import { NavLink } from 'react-router-dom';

interface SidebarNavItemProps {
  to: string;
  label: string;
  icon?: string;
  end?: boolean;
  isSubitem?: boolean;
  isCollapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarNavItem({
  to,
  label,
  icon,
  end = false,
  isSubitem = false,
  isCollapsed = false,
  onNavigate,
}: SidebarNavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      data-label={isSubitem ? undefined : label}
      title={!isSubitem && isCollapsed ? label : undefined}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          'list-group-item list-group-item-action bg-sidebar text-white',
          isSubitem ? 'sidebar-subitem' : '',
          isActive ? 'is-active' : '',
        ]
          .filter(Boolean)
          .join(' ')
      }
    >
      {icon && <i className={`bi ${icon} sidebar-icon`} aria-hidden="true" />}
      <span className="sidebar-text">{label}</span>
    </NavLink>
  );
}
