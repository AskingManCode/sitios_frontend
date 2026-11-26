interface SidebarToggleButtonProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export function SidebarToggleButton({ isCollapsed, onToggle }: SidebarToggleButtonProps) {
  return (
    <div className="sidebar-footer text-center py-3">
      <button
        type="button"
        className="btn btn-sm btn-light rounded-circle"
        id="sidebarToggle"
        aria-label="Ocultar o mostrar menú"
        aria-controls="sidebar-wrapper"
        aria-expanded={!isCollapsed}
        onClick={onToggle}
      >
        <i
          className={`bi ${isCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}
          id="sidebarToggleIcon"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
